from __future__ import annotations

from pathlib import Path

from flask import Flask, jsonify, render_template, request
from pypdf import PdfReader

from reader_utils import chunk_text

BASE_DIR = Path(__file__).resolve().parent
app = Flask(__name__, template_folder=str(BASE_DIR / "templates"), static_folder=str(BASE_DIR / "static"))


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/extract-pdf")
def extract_pdf():
    uploaded = request.files.get("pdf")
    if not uploaded or uploaded.filename == "":
        return jsonify({"error": "PDF 파일을 선택해 주세요."}), 400

    try:
        reader = PdfReader(uploaded.stream)
        pages = [page.extract_text() or "" for page in reader.pages]
        text = "\n".join(pages).strip()
    except Exception as exc:  # pylint: disable=broad-except
        return jsonify({"error": f"PDF를 읽을 수 없습니다: {exc}"}), 400

    if not text:
        return jsonify({"error": "PDF에서 텍스트를 찾지 못했습니다."}), 400

    return jsonify({"text": text})


@app.post("/tokenize")
def tokenize():
    payload = request.get_json(silent=True) or {}
    text = (payload.get("text") or "").strip()
    chunk_size = int(payload.get("chunk_size") or 1)

    if not text:
        return jsonify({"error": "텍스트를 입력해 주세요."}), 400

    tokens = chunk_text(text, chunk_size=chunk_size)
    return jsonify({"tokens": tokens, "count": len(tokens)})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
