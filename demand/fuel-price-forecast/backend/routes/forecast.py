from flask import Blueprint, jsonify, request
from utils.data_loader import get_future_rows, get_cities, get_fuels, safe_float
import numpy as np

bp = Blueprint("forecast", __name__)

@bp.route("/api/forecast")
def forecast():
    city    = request.args.get("city", get_cities()[0])
    fuel    = request.args.get("fuel", "petrol").lower()
    horizon = int(request.args.get("days", 30))

    future = get_future_rows(city, fuel, horizon)
    if future.empty:
        return jsonify({"error": f"No forecast for {city}/{fuel}"}), 404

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
    return jsonify({
        "city":            city,
        "fuel":            fuel,
        "horizon":         horizon,
        "predicted_price": safe_float(float(np.mean(pv))),
        "peak_price":      safe_float(float(np.max(pv))),
        "low_price":       safe_float(float(np.min(pv))),
        "ci_lower":        safe_float(float(future["yhat_lower"].mean())),
        "ci_upper":        safe_float(float(future["yhat_upper"].mean())),
        "table":           rows,
    })
