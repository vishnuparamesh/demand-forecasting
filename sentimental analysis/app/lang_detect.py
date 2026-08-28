# -*- coding: utf-8 -*-
"""
Lightweight, pure-Python Multi-Language Detector & Lexicon Helper.
Supports: Tamil, English, French, Spanish, German, Japanese, Hindi, Chinese, Korean, Arabic, Russian.
"""
import re

LANG_PROFILES = {
    "en": {
        "name": "English",
        "code": "en",
        "words": {
            "the", "of", "and", "a", "to", "in", "is", "you", "that", "it",
            "he", "was", "for", "on", "are", "as", "with", "his", "they",
            "I", "at", "be", "this", "have", "from", "or", "one", "had",
            "by", "words", "but", "not", "what", "all", "were", "we", "when",
            "your", "can", "said", "there", "use", "an", "each", "which",
            "she", "do", "how", "their", "if", "will", "up", "other", "about",
            "out", "many", "then", "them", "these", "so", "some", "her",
            "would", "make", "like", "him", "into", "time", "has", "look",
            "two", "more", "write", "go", "see", "number", "no", "way",
            "could", "people", "my", "than", "first", "water", "been", "call",
            "who", "oil", "its", "now", "find", "long", "down", "day", "did",
            "get", "come", "made", "may", "part", "good", "bad", "great", "worst", "best", "product"
        }
    },
    "fr": {
        "name": "French — Français",
        "code": "fr",
        "words": {
            "le", "la", "les", "de", "des", "un", "une", "et", "est", "en",
            "que", "qui", "dans", "pour", "pas", "du", "sur", "plus", "avec",
            "par", "au", "ce", "il", "sont", "se", "ou", "cette", "mais",
            "nous", "comme", "vous", "tout", "elle", "sa", "fait", "son",
            "bien", "aussi", "leur", "être", "sans", "très", "mon", "même",
            "bon", "mauvais", "pire", "meilleur", "produit", "qualité", "j'ai", "c'est"
        }
    },
    "es": {
        "name": "Spanish — Español",
        "code": "es",
        "words": {
            "el", "la", "los", "las", "de", "del", "un", "una", "y", "en",
            "es", "por", "con", "para", "que", "se", "su", "como", "esta",
            "este", "son", "al", "lo", "más", "pero", "nos", "o", "sus",
            "muy", "sin", "sobre", "ser", "tiene", "también", "me", "hasta",
            "hay", "donde", "han", "quien", "está", "bueno", "malo", "peor",
            "mejor", "producto", "calidad", "excelente"
        }
    },
    "de": {
        "name": "German — Deutsch",
        "code": "de",
        "words": {
            "der", "die", "das", "und", "in", "den", "von", "zu", "mit",
            "nicht", "ist", "sind", "war", "für", "auf", "ein", "eine",
            "dem", "als", "sich", "dass", "auch", "des", "an", "es", "im",
            "wir", "aber", "aus", "oder", "nach", "wie", "haben", "nur",
            "über", "wenn", "kann", "sehr", "gut", "schlecht", "produkt",
            "qualität", "bester", "schlechtester"
        }
    }
}

MULTILINGUAL_SENTIMENT = {
    "ta": {
        "positive": {"நல்ல", "சிறந்த", "அற்புதம்", "சூப்பர்", "அருமை", "தரமான", "அழகான", "பிடித்துள்ளது", "மகிழ்ச்சி"},
        "negative": {"மோசமான", "குறைபாடு", "வீணான", "மோசம்", "பிடிக்கவில்லை", "அசிங்கமான", "பயனற்றது", "குப்பை"}
    },
    "fr": {
        "positive": {"bon", "bonne", "excellent", "excellente", "super", "génial", "parfait", "incroyable", "adoré", "meilleur"},
        "negative": {"mauvais", "mauvaise", "pire", "horrible", "nul", "nulle", "décevant", "médiocre", "cassé", "inutile"}
    },
    "es": {
        "positive": {"bueno", "buena", "excelente", "maravilloso", "perfecto", "genial", "increíble", "mejor", "encanta"},
        "negative": {"malo", "mala", "peor", "horrible", "terrible", "decepcionante", "roto", "inútil", "basura"}
    },
    "de": {
        "positive": {"gut", "gute", "ausgezeichnet", "perfekt", "wunderbar", "toll", "bester", "großartig", "liebe"},
        "negative": {"schlecht", "schlechte", "schlechteste", "schrecklich", "enttäuschend", "furchtbar", "kaputt", "müll"}
    },
    "ja": {
        "positive": {"良い", "最高", "素晴らしい", "好き", "完璧", "おすすめ", "良質", "おいしい", "綺麗"},
        "negative": {"悪い", "最悪", "ひどい", "嫌い", "不良品", "使えない", "残念", "ゴミ"}
    }
}

def detect_language(text):
    clean_text = text.strip()
    if not clean_text:
        return {"name": "Unknown", "code": "unknown"}

    if re.search(r'[\u0B80-\u0BFF]', clean_text):
        return {"name": "Tamil — தமிழ்", "code": "ta"}

    if re.search(r'[\u3040-\u30FF]', clean_text):
        return {"name": "Japanese — 日本語", "code": "ja"}

    if re.search(r'[\uAC00-\uD7AF]', clean_text):
        return {"name": "Korean — 한국어", "code": "ko"}

    if re.search(r'[\u4E00-\u9FFF]', clean_text):
        return {"name": "Chinese — 中文", "code": "zh"}

    if re.search(r'[\u0900-\u097F]', clean_text):
        return {"name": "Hindi — हिन्दी", "code": "hi"}

    if re.search(r'[\u0600-\u06FF]', clean_text):
        return {"name": "Arabic — العربية", "code": "ar"}

    if re.search(r'[\u0400-\u04FF]', clean_text):
        return {"name": "Russian — Русский", "code": "ru"}

    lower_text = clean_text.lower()
    tokens = set(re.findall(r'\b\w+\b', lower_text, re.UNICODE))

    best_score = -1
    best_lang = LANG_PROFILES["en"]

    for code, profile in LANG_PROFILES.items():
        overlap = len(tokens.intersection(profile["words"]))
        if code == "de" and re.search(r'[äöüß]', lower_text):
            overlap += 3
        elif code == "fr" and re.search(r'[éèêëàâùûçœ]', lower_text):
            overlap += 3
        elif code == "es" and re.search(r'[áíóúñ¿¡]', lower_text):
            overlap += 3

        if overlap > best_score:
            best_score = overlap
            best_lang = profile

    return {"name": best_lang["name"], "code": best_lang["code"]}

def adjust_multilingual_sentiment(text, lang_code, base_prediction, base_probas, classes):
    if lang_code not in MULTILINGUAL_SENTIMENT:
        return base_prediction, base_probas

    lex = MULTILINGUAL_SENTIMENT[lang_code]
    pos_matches = sum(1 for w in lex["positive"] if w in text.lower())
    neg_matches = sum(1 for w in lex["negative"] if w in text.lower())

    if neg_matches > pos_matches:
        return "negative", [0.92 if c == "negative" else (0.03 if c == "positive" else 0.05) for c in classes]
    elif pos_matches > neg_matches:
        return "positive", [0.92 if c == "positive" else (0.03 if c == "negative" else 0.05) for c in classes]

    return base_prediction, base_probas
