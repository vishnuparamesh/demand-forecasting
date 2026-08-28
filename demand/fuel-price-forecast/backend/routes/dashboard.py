from flask import Blueprint, jsonify
from utils.data_loader import get_forecast_df, get_hist_df, get_cities, get_fuels, safe_float
import numpy as np

bp = Blueprint("dashboard", __name__)

@bp.route("/api/dashboard")
def dashboard():
    fc   = get_forecast_df()
    hist = get_hist_df()

    last_date = fc["ds"].max()
    latest    = fc[fc["ds"] == last_date]

    avg_price  = safe_float(latest["yhat"].mean())
    high_price = safe_float(latest["yhat"].max())
    low_price  = safe_float(latest["yhat"].min())

    merged = fc.merge(
        hist[["date","city","fuel","price_inr_per_litre"]],
        left_on=["ds","city","fuel"], right_on=["date","city","fuel"], how="inner"
    )
    if len(merged) > 0:
        mae      = (merged["yhat"] - merged["price_inr_per_litre"]).abs().mean()
        avg_act  = merged["price_inr_per_litre"].mean()
        accuracy = round(max(0, (1 - mae / avg_act)) * 100, 1)
    else:
        accuracy = None

    last_hist   = hist["date"].max()
    horizon     = int((last_date - last_hist).days)

    city_latest = (
        latest.groupby(["city","fuel"])["yhat"]
        .mean().reset_index()
        .rename(columns={"yhat":"price"})
    )

    return jsonify({
        "avg_price":    avg_price,
        "high_price":   high_price,
        "low_price":    low_price,
        "accuracy":     accuracy,
        "horizon_days": horizon,
        "last_updated": str(last_date.date()),
        "cities":       get_cities(),
        "fuels":        get_fuels(),
        "city_chart":   city_latest.to_dict(orient="records"),
    })
