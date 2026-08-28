from flask import Blueprint, jsonify, request
from utils.data_loader import get_future_rows, get_hist_df, safe_float
import numpy as np

bp = Blueprint("comparison", __name__)

DEFAULT_CITIES = ["Delhi", "Mumbai", "Chennai", "Bengaluru"]

@bp.route("/api/comparison")
def comparison():
    cities = request.args.getlist("cities") or DEFAULT_CITIES
    fuel   = request.args.get("fuel", "petrol").lower()
    days   = int(request.args.get("days", 30))

    result = []
    for city in cities:
        future = get_future_rows(city, fuel, days)
        if future.empty:
            continue
        rows = [
            {
                "date":      r["ds"].strftime("%Y-%m-%d"),
                "predicted": safe_float(r["yhat"]),
                "lower":     safe_float(r["yhat_lower"]),
                "upper":     safe_float(r["yhat_upper"]),
            }
            for _, r in future.iterrows()
        ]
        pv = [r["predicted"] for r in rows]
        result.append({
            "city":        city,
            "fuel":        fuel,
            "avg_price":   safe_float(float(np.mean(pv))),
            "peak_price":  safe_float(float(np.max(pv))),
            "low_price":   safe_float(float(np.min(pv))),
            "ci_lower":    safe_float(float(future["yhat_lower"].mean())),
            "ci_upper":    safe_float(float(future["yhat_upper"].mean())),
            "dates":       [r["date"]      for r in rows],
            "prices":      [r["predicted"] for r in rows],
            "upper_band":  [r["upper"]     for r in rows],
            "lower_band":  [r["lower"]     for r in rows],
        })
    return jsonify(result)
