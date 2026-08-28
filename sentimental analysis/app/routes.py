from flask import render_template, request, jsonify
from flask import current_app as app
import joblib
import os
try:
    from .lang_detect import detect_language, adjust_multilingual_sentiment
except ImportError:
    from app.lang_detect import detect_language, adjust_multilingual_sentiment

# ── Load Models ──────────────────────────────────────────────────────────────
models_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models')
sentiment_tfidf = joblib.load(os.path.join(models_dir, "sentiment_tfidf.joblib"))
sentiment_model = joblib.load(os.path.join(models_dir, "sentiment_model.joblib"))

toxic_tfidf = joblib.load(os.path.join(models_dir, "toxic_tfidf.joblib"))
toxic_model = joblib.load(os.path.join(models_dir, "toxic_model.joblib"))

TOXIC_LABELS = ["toxic", "severe_toxic", "obscene", "threat", "insult", "identity_hate"]

# ── Routes ───────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/sentiment", methods=["POST"])
def predict_sentiment():
    data = request.get_json(force=True)
    text = data.get("text", "").strip()
    if not text:
        return jsonify({"error": "No text provided"}), 400

    lang_info = detect_language(text)
    vec = sentiment_tfidf.transform([text])
    prediction = sentiment_model.predict(vec)[0]
    probas = sentiment_model.predict_proba(vec)[0]

    prediction, probas = adjust_multilingual_sentiment(
        text, lang_info["code"], prediction, probas, sentiment_model.classes_
    )
    confidence = float(max(probas)) * 100

    return jsonify({
        "prediction": prediction,
        "confidence": round(confidence, 1),
        "language": lang_info["name"],
        "lang_code": lang_info["code"],
        "probabilities": {
            cls: round(float(p) * 100, 1)
            for cls, p in zip(sentiment_model.classes_, probas)
        },
    })

@app.route("/api/toxic", methods=["POST"])
def predict_toxic():
    data = request.get_json(force=True)
    text = data.get("text", "").strip()
    if not text:
        return jsonify({"error": "No text provided"}), 400

    lang_info = detect_language(text)
    vec = toxic_tfidf.transform([text])
    prediction = toxic_model.predict(vec)[0]

    try:
        proba_matrix = toxic_model.predict_proba(vec)
        probas = [float(proba_matrix[0][i]) for i in range(len(TOXIC_LABELS))]
    except Exception:
        probas = [float(p) for p in prediction]

    results = {}
    flagged = []
    for label, pred, prob in zip(TOXIC_LABELS, prediction, probas):
        results[label] = {
            "flagged": bool(pred),
            "confidence": round(prob * 100, 1),
        }
        if pred:
            flagged.append(label)

    is_clean = len(flagged) == 0

    return jsonify({
        "is_clean": is_clean,
        "flagged": flagged,
        "language": lang_info["name"],
        "lang_code": lang_info["code"],
        "results": results,
    })
