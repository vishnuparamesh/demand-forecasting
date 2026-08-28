# ⛽ FuelCast AI — India Fuel Price Forecasting

AI-powered fuel price forecasting platform for major Indian cities using Prophet + Random Forest models.

## 🗂️ Project Structure

```
fuel-price-forecast/
├── frontend/          ← React 18 + Vite SPA
│   └── src/
│       ├── components/    # KPICard, Sidebar, DownloadMenu, ForecastTable, Loader
│       ├── charts/        # LineCharts.jsx, BarCharts.jsx
│       ├── pages/         # Dashboard, Forecast, Analytics, Comparison
│       ├── services/api.js
│       ├── App.jsx
│       └── main.jsx
├── backend/           ← Flask REST API
│   ├── routes/        # dashboard, forecast, analytics, comparison, reports
│   ├── utils/         # data_loader.py
│   ├── app.py
│   └── requirements.txt
├── dataset/           ← All_City_Forecast.csv, fuel_prices.csv
├── saved_models/      ← fuel_rf_model.joblib, encoders
└── README.md
```

## 🚀 Getting Started

### 1. Start the Flask Backend
```powershell
cd fuel-price-forecast/backend
python app.py
# Runs on http://127.0.0.1:5000
```

### 2. Start the React Frontend
```powershell
cd fuel-price-forecast/frontend
npm run dev
# Runs on http://localhost:5173
```

## 📄 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | KPI stats + city chart data |
| GET | `/api/forecast?city=Delhi&fuel=petrol&days=30` | AI prediction |
| GET | `/api/analytics/history` | Historical daily prices |
| GET | `/api/analytics/future` | Future forecast series |
| GET | `/api/analytics/monthly` | Monthly avg prices |
| GET | `/api/analytics/yearly` | Yearly avg prices |
| GET | `/api/analytics/fuel_comparison` | Petrol vs Diesel |
| GET | `/api/analytics/city_comparison` | All-city forecast overlay |
| GET | `/api/comparison?cities=Delhi&cities=Mumbai&fuel=petrol&days=30` | Multi-city comparison |
| GET | `/api/reports/forecast/csv` | Download forecast CSV |
| GET | `/api/reports/comparison/csv` | Download comparison CSV |

## 🎯 Features

- **Dashboard** — 6 KPI cards, city bar chart, historical trend sparkline
- **Forecast** — City/fuel/days prediction with CI chart, full table, download CSV/PDF/PNG
- **Analytics** — 6 interactive chart views (historical, future, monthly, yearly, city compare, fuel compare)
- **City Comparison** — Side-by-side forecast for up to 6 cities with overlay + individual mini charts
- **Downloads** — CSV (Flask API), PDF (html2canvas + jsPDF), PNG (Chart.js export)
