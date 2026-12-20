import os
import json
import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps
from tensorflow.keras.models import load_model
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

# ================= PATHS =================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model.h5")
CLASS_INDEX_PATH = os.path.join(BASE_DIR, "class_indices.json")
EMBEDDINGS_DIR = os.path.join(BASE_DIR, "embeddings")
IMAGENET_LABELS_PATH = os.path.join(BASE_DIR, "imagenet_labels.json")

# ================= SETTINGS =================
ALLOWED_CLASSES = ("car", "bike", "electronics", "furniture")

CONFIDENCE_THRESHOLD = 0.72
CONFIDENCE_GAP_THRESHOLD = 0.25
ENTROPY_THRESHOLD = 0.85
MAX_INVALID_PROB = 0.15

MIN_SIM_BY_CLASS = {
    "bike": 0.62,
    "car": 0.56,
    "electronics": 0.46,
    "furniture": 0.46,
}

IMG_SIZE = 224

# Explicit non-auction ImageNet-1k label substrings (people, animals, food, buildings, landscapes, screenshots)
NON_AUCTION_IMAGENET_KEYWORDS = (
    # People & apparel
    "suit", "jersey", "lab coat", "abaya", "cloak", "pajama", "bikini", "maillot",
    "swimming trunks", "sarong", "sweatshirt", "jean", "miniskirt", "kimono",
    "academic gown", "trench coat", "fur coat", "bulletproof vest", "wig", "bonnet",
    "groom", "scuba diver", "diaper", "neck brace", "band aid", "mask",
    # Buildings, places, landscapes, plants
    "monastery", "palace", "castle", "church", "mosque", "cinema", "library",
    "prison", "barn", "boathouse", "tile roof", "bell cote", "dome", "viaduct",
    "lakeside", "seashore", "valley", "alp", "cliff", "volcano", "coral reef",
    "rapeseed", "daisy", "broccoli", "mushroom", "strawberry", "banana", "orange",
    "lemon", "pineapple", "pizza", "cheeseburger", "hotdog", "ice cream",
    "guacamole", "burrito", "pretzel", "bagel", "soup bowl", "cup", "coffee mug",
    "pot", "vase", "totem pole", "crane", "dock", "pier", "solar dish",
    # Screenshots, comics, puzzles, documents
    "web site", "comic book", "jigsaw puzzle", "crossword puzzle", "menu", "envelope",
    "book jacket", "binder",
)
NON_AUCTION_EXACT_LABELS = {"espresso"}

# ================= LOAD MODELS & EMBEDDINGS =================
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")
if not os.path.exists(CLASS_INDEX_PATH):
    raise FileNotFoundError(f"Class index file not found: {CLASS_INDEX_PATH}")

model = load_model(MODEL_PATH, compile=False)
with open(CLASS_INDEX_PATH, "r", encoding="utf-8") as f:
    class_indices = json.load(f)

INDEX_TO_CLASS = {int(v): k.lower() for k, v in class_indices.items()}
INVALID_IDX = class_indices.get("invalid", None)

feat_extractor = MobileNetV2(
    weights="imagenet",
    include_top=False,
    pooling="avg",
    input_shape=(IMG_SIZE, IMG_SIZE, 3),
)

CLASS_EMBEDDINGS = {}
for cat in ALLOWED_CLASSES:
    emb_path = os.path.join(EMBEDDINGS_DIR, f"{cat}_embeddings.npy")
    if os.path.exists(emb_path):
        arr = np.load(emb_path)
        norms = np.linalg.norm(arr, axis=1, keepdims=True)
        if np.any(norms > 0):
            CLASS_EMBEDDINGS[cat] = arr / (norms + 1e-9)

imagenet_model = None
IMAGENET_LABELS = None
if os.path.exists(os.path.join(BASE_DIR, "saved_model.pb")) and os.path.exists(IMAGENET_LABELS_PATH):
    try:
        imagenet_model = tf.saved_model.load(BASE_DIR)
        with open(IMAGENET_LABELS_PATH, "r", encoding="utf-8") as f:
            IMAGENET_LABELS = json.load(f)
    except Exception as e:
        print("Warning: ImageNet gate unavailable:", e)
        imagenet_model = None

print("Visual search initialized with MobileNetV2 + OOD rejection (database-only mode)")


# ================= PREPROCESSING & HELPERS =================
def preprocess_image(path):
    """
    Load an image safely with PIL (supporting JPEG, PNG, WEBP, AVIF, EXIF orientation),
    validate non-degenerate visual content, and return both MobileNetV2 [-1,1] and [0,1] tensors.
    """
    if not path or not os.path.exists(path):
        return None, None, "Image file not found"

    try:
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            w, h = im.size
            if min(w, h) < 32:
                return None, None, "Invalid image: image resolution is too small"
            im_resized = im.resize((IMG_SIZE, IMG_SIZE), Image.BILINEAR)
            rgb = np.array(im_resized, dtype=np.float32)
    except Exception:
        return None, None, "Invalid or unreadable image file"

    if float(np.std(rgb)) < 8.0:
        return None, None, "Invalid image: blank or uniform image"

    rgb_uint8 = rgb.astype(np.uint8)
    unique_colors = len(np.unique(rgb_uint8.reshape(-1, 3), axis=0))
    if unique_colors < 220:
        return None, None, "Invalid image: screenshot, graphic, or low-detail image"

    x_mobilenet = preprocess_input(rgb.copy())
    x_zero_one = rgb / 255.0
    return np.expand_dims(x_mobilenet, axis=0), np.expand_dims(x_zero_one, axis=0), None


def softmax_entropy(p):
    p = np.clip(np.asarray(p, dtype=np.float64), 1e-9, 1.0)
    return float(-np.sum(p * np.log(p)))


def topk_embedding_similarity(emb_vec, ref_matrix, k=5):
    if ref_matrix is None or len(ref_matrix) == 0:
        return 1.0
    sims = ref_matrix @ emb_vec
    k = min(k, len(sims))
    top_k = np.sort(sims)[-k:]
    return float(np.mean(top_k))


def is_imagenet_non_auction(x_zero_one):
    """
    Check if ImageNet-1k MobileNetV2 confidently classifies the image as a known
    non-auction domain (animal, person, food, building, landscape, screenshot, etc.).
    """
    if imagenet_model is None or IMAGENET_LABELS is None:
        return False, None, 0.0

    logits = imagenet_model(x_zero_one).numpy()[0]
    probs = tf.nn.softmax(logits).numpy()
    top_idx = int(np.argmax(probs))
    top_prob = float(probs[top_idx])
    top_label = IMAGENET_LABELS[top_idx].lower() if top_idx < len(IMAGENET_LABELS) else ""

    # ImageNet classes 1..397 are exclusively animals (fish, birds, reptiles, mammals, insects)
    is_animal_range = 1 <= top_idx <= 397
    is_keyword_match = (top_label in NON_AUCTION_EXACT_LABELS) or any(
        kw in top_label for kw in NON_AUCTION_IMAGENET_KEYWORDS
    )

    if top_prob >= 0.25 and (is_animal_range or is_keyword_match):
        return True, top_label, top_prob
    return False, top_label, top_prob


def invalid(msg, confidence=0.0):
    return {
        "success": False,
        "status": "invalid",
        "category": "invalid",
        "confidence": round(float(confidence), 3),
        "message": msg,
    }


# ================= VISUAL SEARCH (CLASSIFICATION ONLY) =================
def visual_search(image_path):
    try:
        x_mb, x_01, err = preprocess_image(image_path)
        if err is not None:
            return invalid(err)

        preds = np.asarray(model.predict(x_mb, verbose=0)[0], dtype=np.float64)
        if len(preds) != len(INDEX_TO_CLASS) or not np.all(np.isfinite(preds)):
            return invalid("Invalid model output")

        order = np.argsort(preds)[::-1]
        top1, top2 = int(order[0]), int(order[1])
        conf1, conf2 = float(preds[top1]), float(preds[top2])
        entropy = softmax_entropy(preds)
        predicted = INDEX_TO_CLASS.get(top1, "invalid")
        p_invalid = float(preds[INVALID_IDX]) if INVALID_IDX is not None else 0.0

        # Stage 1: 5-class softmax + uncertainty checks
        if predicted not in ALLOWED_CLASSES:
            return invalid("Invalid image: please upload a Car, Bike, Electronics, or Furniture image.", conf1)

        if p_invalid >= MAX_INVALID_PROB:
            return invalid("Invalid image: unrelated or non-auction object detected.", conf1)

        if conf1 < CONFIDENCE_THRESHOLD:
            return invalid("Invalid image: unable to confidently identify a supported auction category.", conf1)

        if (conf1 - conf2) < CONFIDENCE_GAP_THRESHOLD:
            return invalid("Invalid image: unclear object.", conf1)

        if entropy > ENTROPY_THRESHOLD:
            return invalid("Invalid image: uncertain or noisy visual content.", conf1)

        # Stage 2: MobileNetV2 1280-d embedding cosine-similarity OOD check
        emb = feat_extractor.predict(x_mb, verbose=0)[0]
        emb = emb / (np.linalg.norm(emb) + 1e-9)

        sims_by_cat = {
            cat: topk_embedding_similarity(emb, CLASS_EMBEDDINGS.get(cat), k=5)
            for cat in ALLOWED_CLASSES
        }
        sim_pred = sims_by_cat[predicted]
        sim_best_other = max(v for c, v in sims_by_cat.items() if c != predicted)

        if sim_pred < MIN_SIM_BY_CLASS[predicted]:
            return invalid(
                "Invalid image: does not match Car, Bike, Electronics, or Furniture items.",
                conf1,
            )

        if sim_best_other > sim_pred + 0.05:
            return invalid("Invalid image: ambiguous visual match.", conf1)

        # Stage 3: ImageNet-1k negative-domain sanity check
        is_non_auction, im_label, im_prob = is_imagenet_non_auction(x_01)
        if is_non_auction and sim_pred < 0.68:
            return invalid(
                f"Invalid image: detected unsupported object ({im_label}). Please upload a Car, Bike, Electronics, or Furniture image.",
                conf1,
            )

        return {
            "success": True,
            "status": "success",
            "category": predicted,
            "confidence": round(conf1, 3),
            "similarity": round(sim_pred, 3),
        }

    except Exception as e:
        return invalid(f"Visual search error: {e}")
