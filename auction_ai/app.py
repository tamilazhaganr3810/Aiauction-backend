import os
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

from visual_search import visual_search
from text_search import text_search

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "avif"}


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "success": True,
        "message": "Auction AI backend running"
    })


# ---------- TEXT SEARCH (MySQL-backed via PHP) ----------
@app.route("/text-search", methods=["POST"])
def text_search_api():
    try:
        data = request.get_json(silent=True) or {}
        query = data.get("query") or request.form.get("query")
        if not query:
            return jsonify({"success": False, "message": "Query required", "results": []}), 400

        return jsonify(text_search(query))

    except Exception as e:
        print("TEXT SEARCH ERROR:", str(e))
        return jsonify({"success": False, "message": str(e), "results": []}), 500


# ---------- VISUAL SEARCH (Classification + Rejection Only) ----------
@app.route("/visual-search", methods=["POST"])
def visual_search_api():
    image_path = None
    try:
        if "image" not in request.files:
            return jsonify({
                "success": False,
                "status": "invalid",
                "category": "invalid",
                "message": "Image required"
            }), 400

        image = request.files["image"]
        if not image or image.filename == "" or not allowed_file(image.filename):
            return jsonify({
                "success": False,
                "status": "invalid",
                "category": "invalid",
                "message": "Invalid file type. Please upload JPG, PNG, or WEBP image."
            }), 400

        safe_name = secure_filename(image.filename) or "upload.jpg"
        unique_name = f"{uuid.uuid4().hex}_{safe_name}"
        image_path = os.path.join(UPLOAD_FOLDER, unique_name)
        image.save(image_path)

        result = visual_search(image_path)
        return jsonify(result)

    except Exception as e:
        print("VISUAL SEARCH ERROR:", str(e))
        return jsonify({
            "success": False,
            "status": "error",
            "category": "invalid",
            "message": str(e)
        }), 500
    finally:
        if image_path and os.path.exists(image_path):
            try:
                os.remove(image_path)
            except OSError:
                pass


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
