import os
import pandas as pd
import numpy as np

# __file__ = backend/utils/data_loader.py
# 3 dirname calls → fuel-price-forecast/ (project root)
BASE        = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATASET_DIR = os.path.join(BASE, "dataset")

_cache = {}

def _load(name, path, **kwargs):
    if name not in _cache:
        _cache[name] = pd.read_csv(path, **kwargs)
    return _cache[name]

def get_forecast_df():
    df = _load("forecast", os.path.join(DATASET_DIR, "All_City_Forecast.csv"), parse_dates=["ds"])
    df["city"] = df["city"].str.strip()
    df["fuel"] = df["fuel"].str.strip().str.lower()
    return df

def get_hist_df():
    df = _load("hist", os.path.join(DATASET_DIR, "fuel_prices.csv"), parse_dates=["date"])
    df["city"] = df["city"].str.strip()
    df["fuel"] = df["fuel"].str.strip().str.lower()
    return df

def get_cities():
    return sorted(get_forecast_df()["city"].unique().tolist())

def get_fuels():
    return sorted(get_forecast_df()["fuel"].unique().tolist())

def safe_float(v):
    if v is None or (isinstance(v, float) and np.isnan(v)):
        return None
    return round(float(v), 4)

def get_future_rows(city, fuel, days):
    """Return the next `days` forecast rows beyond the last historical date."""
    fc  = get_forecast_df()
    hist = get_hist_df()
    sub  = fc[(fc["city"] == city) & (fc["fuel"] == fuel)].sort_values("ds")
    hist_sub = hist[(hist["city"] == city) & (hist["fuel"] == fuel)]
    last_hist = hist_sub["date"].max() if not hist_sub.empty else pd.Timestamp("2000-01-01")
    future = sub[sub["ds"] > last_hist].head(days)
    if future.empty:
        future = sub.tail(days)
    return future
