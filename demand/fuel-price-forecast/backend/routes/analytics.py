from flask import Blueprint, jsonify, request
from utils.data_loader import get_forecast_df, get_hist_df, get_cities, get_future_rows, safe_float
import numpy as np

bp = Blueprint("analytics", __name__)

@bp.route("/api/analytics/history")
def history():
    city = request.args.get("city", get_cities()[0])
    fuel = request.args.get("fuel", "petrol").lower()
    hist = get_hist_df()
    sub  = hist[(hist["city"] == city) & (hist["fuel"] == fuel)].sort_values("date").tail(365)
    return jsonify({
        "dates":  sub["date"].dt.strftime("%Y-%m-%d").tolist(),
        "prices": [safe_float(v) for v in sub["price_inr_per_litre"]],
    })

@bp.route("/api/analytics/future")
def future_series():
    city = request.args.get("city", get_cities()[0])
    fuel = request.args.get("fuel", "petrol").lower()
    days = int(request.args.get("days", 90))
    future = get_future_rows(city, fuel, days)
    return jsonify({
        "dates":  future["ds"].dt.strftime("%Y-%m-%d").tolist(),
        "prices": [safe_float(v) for v in future["yhat"]],
        "lower":  [safe_float(v) for v in future["yhat_lower"]],
        "upper":  [safe_float(v) for v in future["yhat_upper"]],
    })

@bp.route("/api/analytics/monthly")
def monthly():
    city = request.args.get("city", get_cities()[0])
    fuel = request.args.get("fuel", "petrol").lower()
    hist = get_hist_df()
    sub  = hist[(hist["city"] == city) & (hist["fuel"] == fuel)].copy()
    sub["month"] = sub["date"].dt.to_period("M")
    monthly = sub.groupby("month")["price_inr_per_litre"].mean().reset_index()
    monthly["month"] = monthly["month"].astype(str)
    return jsonify({
        "months": monthly["month"].tolist(),
        "prices": [safe_float(v) for v in monthly["price_inr_per_litre"]],
    })

@bp.route("/api/analytics/yearly")
def yearly():
    city = request.args.get("city", get_cities()[0])
    fuel = request.args.get("fuel", "petrol").lower()
    hist = get_hist_df()
    sub  = hist[(hist["city"] == city) & (hist["fuel"] == fuel)].copy()
    sub["year"] = sub["date"].dt.year
    yearly = sub.groupby("year")["price_inr_per_litre"].mean().reset_index()
    return jsonify({
        "years":  yearly["year"].tolist(),
        "prices": [safe_float(v) for v in yearly["price_inr_per_litre"]],
    })

@bp.route("/api/analytics/fuel_comparison")
def fuel_comparison():
    city = request.args.get("city", get_cities()[0])
    hist = get_hist_df()
    sub  = hist[hist["city"] == city].copy().sort_values("date")
    petrol = sub[sub["fuel"] == "petrol"].set_index("date")["price_inr_per_litre"]
    diesel = sub[sub["fuel"] == "diesel"].set_index("date")["price_inr_per_litre"]
    common = petrol.index.intersection(diesel.index)
    petrol = petrol.loc[common].tail(365)
    diesel = diesel.loc[common].tail(365)
    return jsonify({
        "dates":   [d.strftime("%Y-%m-%d") for d in petrol.index],
        "petrol":  [safe_float(v) for v in petrol.values],
        "diesel":  [safe_float(v) for v in diesel.values],
    })

@bp.route("/api/analytics/city_comparison")
def city_comparison_chart():
    fuel = request.args.get("fuel", "petrol").lower()
    days = int(request.args.get("days", 30))
    cities = get_cities()
    result = {}
    for city in cities:
        future = get_future_rows(city, fuel, days)
        if not future.empty:
            result[city] = {
                "dates":  future["ds"].dt.strftime("%Y-%m-%d").tolist(),
                "prices": [safe_float(v) for v in future["yhat"]],
            }
    return jsonify(result)
