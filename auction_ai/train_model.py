import os
import json
import random
import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps
from sklearn.utils.class_weight import compute_class_weight
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D, RandomFlip, RandomRotation, RandomZoom
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau

# ================= PATHS =================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASETS_DIR = os.path.join(BASE_DIR, "DATASETS")
EMBEDDINGS_DIR = os.path.join(BASE_DIR, "embeddings")
os.makedirs(EMBEDDINGS_DIR, exist_ok=True)

CATEGORIES = {
    "bike": os.path.join(DATASETS_DIR, "bike_dataset", "dataset", "bike"),
    "car": os.path.join(DATASETS_DIR, "car_dataset", "dataset", "car"),
    "electronics": os.path.join(DATASETS_DIR, "electronics_dataset", "dataset", "electronics"),
    "furniture": os.path.join(DATASETS_DIR, "furniture_dataset", "dataset", "furniture"),
    "invalid": os.path.join(DATASETS_DIR, "invalid_dataset", "dataset", "invalid"),
}

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS_HEAD = 10
EPOCHS_FINE = 6
SEED = 42

random.seed(SEED)
np.random.seed(SEED)
tf.random.set_seed(SEED)

# ================= SAVE IMAGENET LABELS (LOCAL CACHE) =================
try:
    import torchvision
    imagenet_cats = list(torchvision.models.MobileNet_V2_Weights.IMAGENET1K_V1.meta["categories"])
    with open(os.path.join(BASE_DIR, "imagenet_labels.json"), "w", encoding="utf-8") as f:
        json.dump(["__background__"] + imagenet_cats, f)
    print("Saved imagenet_labels.json")
except Exception as e:
    print("Note: could not export imagenet_labels.json:", e)

# ================= LOAD & STRATIFIED SPLIT =================
class_indices = {label: idx for idx, label in enumerate(CATEGORIES.keys())}
with open(os.path.join(BASE_DIR, "class_indices.json"), "w", encoding="utf-8") as f:
    json.dump(class_indices, f)

print("CLASS INDICES:", class_indices)

train_items = []
val_items = []
all_valid_by_cat = {}

for label, folder in CATEGORIES.items():
    idx = class_indices[label]
    if not os.path.isdir(folder):
        raise FileNotFoundError(f"Dataset folder missing: {folder}")

    files = sorted([
        os.path.join(folder, fname)
        for fname in os.listdir(folder)
        if fname.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
    ])
    random.Random(SEED).shuffle(files)

    split_at = max(1, int(0.8 * len(files)))
    for p in files[:split_at]:
        train_items.append((p, idx))
    for p in files[split_at:]:
        val_items.append((p, idx))

    if label != "invalid":
        all_valid_by_cat[label] = files

    print(f"Category '{label}': {len(files)} total ({split_at} train, {len(files) - split_at} val)")

random.shuffle(train_items)
random.shuffle(val_items)

def load_images_to_arrays(items):
    xs, ys = [], []
    for path, label_idx in items:
        try:
            with Image.open(path) as im:
                im = ImageOps.exif_transpose(im).convert("RGB").resize(IMG_SIZE)
                arr = np.array(im, dtype=np.float32)
            xs.append(preprocess_input(arr))
            ys.append(label_idx)
        except Exception as e:
            print(f"Skipping unreadable image {path}: {e}")
    return np.stack(xs), np.array(ys, dtype=np.int32)

print("Loading training and validation images...")
X_train, y_train_idx = load_images_to_arrays(train_items)
X_val, y_val_idx = load_images_to_arrays(val_items)

num_classes = len(CATEGORIES)
y_train = tf.keras.utils.to_categorical(y_train_idx, num_classes=num_classes)
y_val = tf.keras.utils.to_categorical(y_val_idx, num_classes=num_classes)

# Compute balanced class weights (important because invalid_dataset has 50 vs 500 per valid class)
weights = compute_class_weight(
    class_weight="balanced",
    classes=np.arange(num_classes),
    y=y_train_idx
)
class_weight_dict = {i: float(w) for i, w in enumerate(weights)}
print("Class weights:", class_weight_dict)

# ================= MODEL =================
data_augmentation = tf.keras.Sequential([
    RandomFlip("horizontal"),
    RandomRotation(0.08),
    RandomZoom(0.1),
], name="augmentation")

base_model = MobileNetV2(
    weights="imagenet",
    include_top=False,
    input_shape=(224, 224, 3)
)
base_model.trainable = False

inputs = tf.keras.Input(shape=(224, 224, 3))
x = data_augmentation(inputs)
x = base_model(x, training=False)
x = GlobalAveragePooling2D()(x)
x = Dropout(0.3)(x)
x = Dense(256, activation="relu")(x)
x = Dropout(0.25)(x)
outputs = Dense(num_classes, activation="softmax")(x)

model = Model(inputs=inputs, outputs=outputs)

model.compile(
    optimizer=Adam(learning_rate=1e-3),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

callbacks = [
    EarlyStopping(monitor="val_loss", patience=3, restore_best_weights=True),
    ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=2, min_lr=1e-6),
]

print("\n=== Phase 1: Training classification head ===")
model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=EPOCHS_HEAD,
    batch_size=BATCH_SIZE,
    class_weight=class_weight_dict,
    callbacks=callbacks,
    verbose=2
)

# Phase 2: Fine-tune top layers of MobileNetV2
base_model.trainable = True
for layer in base_model.layers[:-30]:
    layer.trainable = False

model.compile(
    optimizer=Adam(learning_rate=1e-4),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

print("\n=== Phase 2: Fine-tuning top MobileNetV2 layers ===")
model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=EPOCHS_FINE,
    batch_size=BATCH_SIZE,
    class_weight=class_weight_dict,
    callbacks=callbacks,
    verbose=2
)

# ================= SAVE MODEL =================
model_out = os.path.join(BASE_DIR, "model.h5")
model.save(model_out)
print("Saved trained MobileNetV2 model to:", model_out)

# Evaluate validation accuracy per class
val_preds = model.predict(X_val, batch_size=32, verbose=0)
val_pred_cls = np.argmax(val_preds, axis=1)
inv_map = {v: k for k, v in class_indices.items()}
print("\n=== Validation Accuracy Summary ===")
for i in range(num_classes):
    mask = (y_val_idx == i)
    acc = float((val_pred_cls[mask] == i).mean()) if mask.any() else 0.0
    print(f"  {inv_map[i]:12s}: {acc:.4f} ({int((val_pred_cls[mask] == i).sum())}/{int(mask.sum())})")

# ================= COMPUTE & SAVE REAL OOD EMBEDDINGS =================
print("\nComputing L2-normalized MobileNetV2 feature embeddings for OOD verification...")
feat_extractor = MobileNetV2(
    weights="imagenet",
    include_top=False,
    pooling="avg",
    input_shape=(224, 224, 3)
)

for label, files in all_valid_by_cat.items():
    xs = []
    for p in files:
        try:
            with Image.open(p) as im:
                im = ImageOps.exif_transpose(im).convert("RGB").resize(IMG_SIZE)
                arr = np.array(im, dtype=np.float32)
            xs.append(preprocess_input(arr))
        except Exception:
            pass
    batch = np.stack(xs)
    emb = feat_extractor.predict(batch, batch_size=64, verbose=0)
    emb = emb / (np.linalg.norm(emb, axis=1, keepdims=True) + 1e-9)
    out_npy = os.path.join(EMBEDDINGS_DIR, f"{label}_embeddings.npy")
    np.save(out_npy, emb.astype(np.float32))
    print(f"  Saved {out_npy}: shape={emb.shape}")

print("Training and embedding generation complete.")
