import { useEffect, useState, useRef } from 'react';
import { apiService } from '../../services/api.service';
import Loader from '../../components/Loader';
import ForecastTable from '../../components/ForecastTable';
import DownloadMenu from '../../components/DownloadMenu';
import { FutureForecast } from '../../charts/LineCharts';
import { 
  Building2, 
  Fuel, 
  Calendar, 
  Sparkles, 
  MapPin, 
  BarChart3, 
  Target, 
  ClipboardList, 
  Loader2 
} from 'lucide-react';

export function ForecastPage() {
  const [cities,  setCities]   = useState([]);
  const [city,    setCity]     = useState('Delhi');
  const [fuel,    setFuel]     = useState('petrol');
  const [days,    setDays]     = useState(30);
  const [result,  setResult]   = useState(null);
  const [loading, setLoading]  = useState(false);
  const [initLoad,setInitLoad] = useState(true);
  const chartRef = useRef(null);

  useEffect(() => {
    apiService.getDashboard().then(d => { 
      setCities(d.cities || []); 
      setCity(d.cities?.[0] || 'Delhi'); 
      setInitLoad(false); 
    });
  }, []);

  const fmt = v => v != null ? `₹${v.toFixed(2)}` : '—';

  const predict = async () => {
    setLoading(true);
    try {
      const d = await apiService.getForecast(city, fuel, days);
      setResult(d);
    } finally { setLoading(false); }
  };

  const handleDownloadCSV = () => {
    window.location.href = `/api/reports/forecast/csv?city=${encodeURIComponent(city)}&fuel=${encodeURIComponent(fuel)}&days=${days}`;
  };

  if (initLoad) return <Loader text="Initialising forecast engine…" />;

  return (
    <div>
      {/* Config card */}
      <div className="card card-pad section-gap">
        <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>Configure Forecast Model</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, fontWeight: 600 }}>Select target city, fuel type and prediction horizon to run AI-powered simulations</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 16, alignItems: 'end' }}>
          <div className="form-group">
            <label className="form-label"><Building2 size={14} /> City</label>
            <select className="form-select" value={city} onChange={e => setCity(e.target.value)}>
              {cities.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label"><Fuel size={14} /> Fuel Type</label>
            <select className="form-select" value={fuel} onChange={e => setFuel(e.target.value)}>
              <option value="petrol">Petrol (MS)</option>
              <option value="diesel">Diesel (HSD)</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label"><Calendar size={14} /> Forecast Horizon</label>
            <div className="period-pills">
              {[30, 60, 90].map(d => (
                <div key={d} className={`period-pill ${days === d ? 'active' : ''}`} onClick={() => setDays(d)}>{d} Days</div>
              ))}
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={predict}
            disabled={loading}
            style={{ height: 42, padding: '0 24px', fontWeight: 800 }}
          >
            {loading ? <Loader2 size={16} className="spinner-icon" style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
            <span>{loading ? 'Predicting…' : 'Run Predict'}</span>
          </button>
        </div>
      </div>

      {/* Results */}
      {loading && <Loader text="Executing Prophet time-series forecast simulations…" />}

      {!loading && result && (
        <div id="report-area">
          {/* Summary strip */}
          <div className="result-strip">
            <div className="result-box primary">
              <div className="rb-label"><MapPin size={15} style={{ color: 'var(--accent-orange)' }} /> Predicted Avg. Price</div>
              <div className="rb-value">{fmt(result.predicted_price)}</div>
              <div className="rb-sub">₹ per litre average over {days} days</div>
            </div>
            <div className="result-box secondary">
              <div className="rb-label"><BarChart3 size={15} style={{ color: 'var(--accent-blue)' }} /> Confidence Interval</div>
              <div className="rb-value" style={{ fontSize: 22 }}>{fmt(result.ci_lower)} – {fmt(result.ci_upper)}</div>
              <div className="rb-sub">80% statistical confidence boundaries</div>
            </div>
            <div className="result-box tertiary">
              <div className="rb-label"><Target size={15} style={{ color: 'var(--accent-green)' }} /> Peak / Trough Extremes</div>
              <div className="rb-value" style={{ fontSize: 22 }}>{fmt(result.peak_price)} / {fmt(result.low_price)}</div>
              <div className="rb-sub">Highest and lowest predicted point</div>
            </div>
          </div>

          {/* Forecast chart */}
          <div className="card card-pad section-gap">
            <div className="card-header">
              <div>
                <div className="card-title">
                  <Sparkles size={18} style={{ color: 'var(--accent-orange)' }} />
                  <span>{city} · {fuel.charAt(0).toUpperCase() + fuel.slice(1)} — {days}-Day Prediction Curve</span>
                </div>
                <div className="card-sub">Prophet AI trajectory with 80% confidence interval shaded band</div>
              </div>
              <DownloadMenu
                chartRef={chartRef}
                reportTitle={`FuelCast_${city}_${fuel}_${days}d`}
                onCSV={handleDownloadCSV}
              />
            </div>
            <FutureForecast
              chartRef={chartRef}
              data={{ dates: result.table.map(r => r.date), prices: result.table.map(r => r.predicted), lower: result.table.map(r => r.lower), upper: result.table.map(r => r.upper) }}
              fuel={fuel}
              height={320}
            />
          </div>

          {/* Table */}
          <div className="card section-gap">
            <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title">
                <ClipboardList size={18} style={{ color: 'var(--accent-blue)' }} />
                <span>Daily Forecast Breakdown Table</span>
              </div>
              <span className="chip">{result.table.length} days</span>
            </div>
            <ForecastTable rows={result.table} />
          </div>
        </div>
      )}

      {!loading && !result && (
        <div className="empty-wrap card card-pad section-gap">
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--pill-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)', margin: '0 auto' }}>
            <Sparkles size={28} />
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' }}>Ready to Forecast</div>
          <div style={{ fontSize: 13, maxWidth: 420 }}>Select your parameters above and click "Run Predict" to generate an instant AI-powered price trajectory with confidence boundaries.</div>
        </div>
      )}
    </div>
  );
}

export default ForecastPage;
