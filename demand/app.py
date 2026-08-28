import os
import pandas as pd
import numpy as np
from flask import Flask, jsonify, request, send_from_directory, Response
from flask_cors import CORS

app = Flask(__name__, static_folder="static", static_url_path="/static")
CORS(app)

# ─── Load Data ────────────────────────────────────────────────────────────────
BASE = os.path.dirname(os.path.abspath(__file__))

forecast_df = pd.read_csv(os.path.join(BASE, "All_City_Forecast.csv"), parse_dates=["ds"])
hist_df     = pd.read_csv(os.path.join(BASE, "daily prices", "fuel_prices.csv"), parse_dates=["date"])

forecast_df["city"] = forecast_df["city"].str.strip()
forecast_df["fuel"] = forecast_df["fuel"].str.strip().str.lower()
hist_df["city"]     = hist_df["city"].str.strip()
hist_df["fuel"]     = hist_df["fuel"].str.strip().str.lower()

CITIES = sorted(forecast_df["city"].unique().tolist())
FUELS  = sorted(forecast_df["fuel"].unique().tolist())

def safe_float(v):
    if v is None or (isinstance(v, float) and np.isnan(v)):
        return None
    return round(float(v), 4)

# ─── Routes ───────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return send_from_directory("templates", "index.html")

@app.route("/api/dashboard")
def dashboard():
    last_date = forecast_df["ds"].max()
    latest    = forecast_df[forecast_df["ds"] == last_date]

    avg_price  = safe_float(latest["yhat"].mean())
    high_price = safe_float(latest["yhat"].max())
    low_price  = safe_float(latest["yhat"].min())

    merged = forecast_df.merge(
        hist_df[["date","city","fuel","price_inr_per_litre"]],
        left_on=["ds","city","fuel"], right_on=["date","city","fuel"], how="inner"
    )
    if len(merged) > 0:
        mae = (merged["yhat"] - merged["price_inr_per_litre"]).abs().mean()
        avg_act = merged["price_inr_per_litre"].mean()
        accuracy = round(max(0, (1 - mae / avg_act)) * 100, 1)
    else:
        accuracy = None

    last_hist = hist_df["date"].max()
    horizon   = int((last_date - last_hist).days)

    city_latest = (
        latest.groupby(["city","fuel"])["yhat"]
        .mean().reset_index()
        .rename(columns={"yhat":"price"})
    )
    city_data = city_latest.to_dict(orient="records")

    return jsonify({
        "avg_price":    avg_price,
        "high_price":   high_price,
        "low_price":    low_price,
        "accuracy":     accuracy,
        "horizon_days": horizon,
        "last_updated": str(last_date.date()),
        "cities":       CITIES,
        "fuels":        FUELS,
        "city_chart":   city_data,
    })

@app.route("/api/history")
def history():
    city = request.args.get("city", CITIES[0])
    fuel = request.args.get("fuel", FUELS[0]).lower()
    sub  = hist_df[(hist_df["city"] == city) & (hist_df["fuel"] == fuel)].sort_values("date")
    data = sub[["date","price_inr_per_litre"]].tail(365)
    return jsonify({
        "dates":  data["date"].dt.strftime("%Y-%m-%d").tolist(),
        "prices": [safe_float(v) for v in data["price_inr_per_litre"]],
    })

@app.route("/api/forecast")
def forecast():
    city    = request.args.get("city", CITIES[0])
    fuel    = request.args.get("fuel", FUELS[0]).lower()
    horizon = int(request.args.get("days", 30))

    sub = forecast_df[
        (forecast_df["city"] == city) & (forecast_df["fuel"] == fuel)
    ].sort_values("ds")

    if sub.empty:
        return jsonify({"error": f"No forecast found for {city} / {fuel}"}), 404

    last_hist_date = hist_df[
        (hist_df["city"] == city) & (hist_df["fuel"] == fuel)
    ]["date"].max()

    future = sub[sub["ds"] > last_hist_date].head(horizon)
    if future.empty:
        future = sub.tail(horizon)

    rows = []
    for _, r in future.iterrows():
        rows.append({
            "date":      r["ds"].strftime("%Y-%m-%d"),
            "predicted": safe_float(r["yhat"]),
            "lower":     safe_float(r["yhat_lower"]),
            "upper":     safe_float(r["yhat_upper"]),
        })

    predicted_vals = [r["predicted"] for r in rows]
    return jsonify({
        "city":            city,
        "fuel":            fuel,
        "horizon":         horizon,
        "predicted_price": safe_float(float(np.mean(predicted_vals))),
        "peak_price":      safe_float(float(np.max(predicted_vals))),
        "low_price":       safe_float(float(np.min(predicted_vals))),
        "ci_lower":        safe_float(float(future["yhat_lower"].mean())),
        "ci_upper":        safe_float(float(future["yhat_upper"].mean())),
        "table":           rows,
    })

@app.route("/api/forecast/download")
def forecast_download():
    city    = request.args.get("city", CITIES[0])
    fuel    = request.args.get("fuel", FUELS[0]).lower()
    horizon = int(request.args.get("days", 30))

    sub = forecast_df[
        (forecast_df["city"] == city) & (forecast_df["fuel"] == fuel)
    ].sort_values("ds")

    last_hist_date = hist_df[
        (hist_df["city"] == city) & (hist_df["fuel"] == fuel)
    ]["date"].max()

    future = sub[sub["ds"] > last_hist_date].head(horizon)
    if future.empty:
        future = sub.tail(horizon)

    out = future[["ds","yhat","yhat_lower","yhat_upper"]].copy()
    out.columns = ["Date","Predicted_Price","Lower_Bound","Upper_Bound"]
    out["City"] = city
    out["Fuel"] = fuel.capitalize()

    csv_str = out.to_csv(index=False)
    return Response(
        csv_str,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment;filename=forecast_{city}_{fuel}_{horizon}d.csv"}
    )

@app.route("/api/city_overview")
def city_overview():
    fuel = request.args.get("fuel", "petrol").lower()
    days = int(request.args.get("days", 30))

    results = []
    for city in CITIES:
        sub = forecast_df[
            (forecast_df["city"] == city) & (forecast_df["fuel"] == fuel)
        ].sort_values("ds")

        last_hist_date = hist_df[
            (hist_df["city"] == city) & (hist_df["fuel"] == fuel)
        ]["date"].max()

        future = sub[sub["ds"] > last_hist_date].head(days)
        if future.empty:
            future = sub.tail(days)

        if not future.empty:
            results.append({
                "city":      city,
                "avg_price": safe_float(float(future["yhat"].mean())),
                "min_price": safe_float(float(future["yhat"].min())),
                "max_price": safe_float(float(future["yhat"].max())),
            })

    return jsonify(results)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
