from flask import Blueprint, request, Response
from utils.data_loader import get_future_rows, get_cities

bp = Blueprint("reports", __name__)

@bp.route("/api/reports/forecast/csv")
def forecast_csv():
    city  = request.args.get("city", get_cities()[0])
    fuel  = request.args.get("fuel", "petrol").lower()
    days  = int(request.args.get("days", 30))
    future = get_future_rows(city, fuel, days)
    out = future[["ds","yhat","yhat_lower","yhat_upper"]].copy()
    out.columns = ["Date","Predicted_Price","Lower_Bound","Upper_Bound"]
    out["City"] = city
    out["Fuel"] = fuel.capitalize()
    csv_str = out.to_csv(index=False)
    return Response(
        csv_str,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment;filename=forecast_{city}_{fuel}_{days}d.csv"}
    )

@bp.route("/api/reports/comparison/csv")
def comparison_csv():
    from utils.data_loader import get_future_rows
    import io, csv
    cities = request.args.getlist("cities") or ["Delhi", "Mumbai", "Chennai", "Bengaluru"]
    fuel   = request.args.get("fuel", "petrol").lower()
    days   = int(request.args.get("days", 30))

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["City","Date","Predicted_Price","Lower_Bound","Upper_Bound","Fuel"])
    for city in cities:
        future = get_future_rows(city, fuel, days)
        for _, r in future.iterrows():
            writer.writerow([city, r["ds"].strftime("%Y-%m-%d"),
                             round(r["yhat"],4), round(r["yhat_lower"],4),
                             round(r["yhat_upper"],4), fuel.capitalize()])
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment;filename=comparison_{fuel}_{days}d.csv"}
    )
