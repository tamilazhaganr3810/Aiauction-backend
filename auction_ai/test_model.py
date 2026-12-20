import os
import pickle
import numpy as np
from numpy.linalg import norm

from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input
from tensorflow.keras.preprocessing import image

# ===============================
# LOAD TRAINED MODEL
# ===============================
MODEL_PATH = "visual_search_model.pkl"

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError("❌ visual_search_model.pkl not found")

with open(MODEL_PATH, "rb") as f:
    data = pickle.load(f)

features = np.array(data["features"])
metadata = data["metadata"]
allowed_categories = data.get("allowed_categories", [])
similarity_threshold = data.get("similarity_threshold", 0.55)

print("✅ Model loaded")
print("📦 Total trained images:", len(features))
print("📂 Allowed categories:", allowed_categories)
print("🎯 Similarity threshold:", similarity_threshold)

# ===============================
# LOAD RESNET
# ===============================
base_model = ResNet50(
    weights="imagenet",
    include_top=False,
    pooling="avg"
)

# ===============================
# FEATURE EXTRACTION
# ===============================
def extract_feature(img_path):
    img = image.load_img(img_path, target_size=(224, 224))
    img = image.img_to_array(img)
    img = np.expand_dims(img, axis=0)
    img = preprocess_input(img)

    feat = base_model.predict(img, verbose=0)
    feat = feat / norm(feat)
    return feat.flatten()

# ===============================
# TEST IMAGE (CHANGE ONLY THIS)
# ===============================
# test_image_path = "test_images/test_bike.jpg"
# test_image_path = "test_images/test_car.jpg"
# test_image_path = "test_images/test_furniture.jpg"
test_image_path = "test_images/test_electronics.jpg"
# test_image_path = "test_images/random_image.jpg"  # ❌ invalid test

if not os.path.exists(test_image_path):
    raise FileNotFoundError("❌ Test image not found")

print("\n🖼️ Testing image:", test_image_path)

# ===============================
# SIMILARITY SEARCH (GLOBAL)
# ===============================
query_feat = extract_feature(test_image_path)

scores = np.dot(features, query_feat)

best_idx = int(np.argmax(scores))
best_score = float(scores[best_idx])

# ===============================
# INVALID IMAGE CHECK
# ===============================
if best_score < similarity_threshold:
    print("\n❌ INVALID IMAGE")
    print("⚠️ Please upload car, bike, electronics or furniture image only")
    print("🔻 Max similarity score:", round(best_score, 3))
    exit()

# ===============================
# DETECT CATEGORY
# ===============================
detected_category = metadata[best_idx]["category"]

print("\n✅ VALID IMAGE DETECTED")
print("📌 Detected category:", detected_category)
print("🔺 Max similarity score:", round(best_score, 3))

# ===============================
# FILTER BY CATEGORY
# ===============================
filtered_features = []
filtered_metadata = []

for f, m in zip(features, metadata):
    if m["category"] == detected_category:
        filtered_features.append(f)
        filtered_metadata.append(m)

filtered_features = np.array(filtered_features)

# ===============================
# TOP-K SIMILARITY
# ===============================
scores = np.dot(filtered_features, query_feat)

top_k = 5
top_idx = np.argsort(scores)[::-1][:top_k]

# ===============================
# OUTPUT
# ===============================
print("\n🔵 Top Matching Auctions:\n")

for i in top_idx:
    item = filtered_metadata[i]

    print("Category :", item.get("category", "-"))
    print("Image    :", item.get("image_path", "-"))

    for k, v in item.items():
        if k not in ["category", "image_path"]:
            print(f"{k.capitalize()} :", v)

    print("-" * 50)
