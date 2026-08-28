import { useEffect, useState } from 'react';
import { apiService } from '../../services/api.service';
import Loader from '../../components/Loader';
import DownloadMenu from '../../components/DownloadMenu';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { Building2, Fuel, Droplet, Calendar, TrendingUp } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const ALL_CITIES = ['Delhi', 'Mumbai', 'Chennai', 'Bengaluru', 'Kolkata', 'Lucknow'];
const PALETTE    = ['#f6ad55','#4fd1c5','#9f7aea','#63b3ed','#68d391','#fc8181'];

export function ComparisonPage() {
  const [selected, setSelected] = useState(['Delhi', 'Mumbai', 'Chennai', 'Bengaluru']);
  const [fuel,     setFuel]     = useState('petrol');
  const [days,     setDays]     = useState(30);
  const [data,     setData]     = useState([]);
  const [loading,  setLoading]  = useState(false);
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  useEffect(() => { load(); }, [selected, fuel, days]);

  const load = async () => {
    if (!selected.length) return;
    setLoading(true);
    try { setData(await apiService.getMultiCityComparison(selected, fuel, days)); }
    finally { setLoading(false); }
  };

  const toggleCity = city => setSelected(prev =>
    prev.includes(city) ? (prev.length > 1 ? prev.filter(c => c !== city) : prev) : [...prev, city]
  );

  const fmt = v => v != null ? `₹${v.toFixed(2)}` : '—';

  const overviewData = {
    labels: data[0]?.dates || [],
    datasets: data.map((d, i) => ({
      label: d.city, data: d.prices,
      borderColor: PALETTE[i % PALETTE.length], borderWidth: 2.5, pointRadius: 0, fill: false, tension: 0.3,
    })),
  };

  const lineOpts = {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { 
        backgroundColor: tokens.tooltipBg, borderColor: tokens.borderColor, borderWidth: 1, 
        titleColor: tokens.tooltipTitle, bodyColor: tokens.tooltipBody,
        titleFont: { family: 'Plus Jakarta Sans', weight: '700' },
        bodyFont: { family: 'Plus Jakarta Sans', weight: '600' },
        padding: 10, cornerRadius: 8,
        callbacks: { label: ctx => ` ₹${ctx.parsed.y.toFixed(2)}` } 
      },
    },
    scales: {
      x: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, maxTicksLimit: 8, maxRotation: 0 }, grid: { display: false } },
      y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, callback: v => `₹${v}` }, grid: { color: tokens.gridColor } },
    },
  };

  return (
    <div>
      {/* Controls */}
      <div className="card card-pad section-gap">
        <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>Multi-City Simulation Matrix</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 18, fontWeight: 600 }}>
          Select up to 6 major Indian metros for side-by-side time-series forecast comparisons
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          {/* City checkboxes */}
          <div className="form-group">
            <label className="form-label"><Building2 size={14} /> Select Target Cities</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {ALL_CITIES.map((c, i) => (
                <div
                  key={c}
                  onClick={() => toggleCity(c)}
                  style={{
                    padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                    transition: 'all .2s', userSelect: 'none',
                    background: selected.includes(c) ? `${PALETTE[i % PALETTE.length]}20` : 'var(--pill-bg)',
                    border: `1px solid ${selected.includes(c) ? PALETTE[i % PALETTE.length] : 'var(--border)'}`,
                    color: selected.includes(c) ? PALETTE[i % PALETTE.length] : 'var(--text-muted)',
                  }}
                >{c}</div>
              ))}
            </div>
          </div>
          {/* Fuel */}
          <div className="form-group" style={{ minWidth: 140 }}>
            <label className="form-label"><Fuel size={14} /> Fuel Type</label>
            <div className="fuel-toggle">
              <div className={`fuel-btn ${fuel === 'petrol' ? 'active' : ''}`} onClick={() => setFuel('petrol')}>
                <Fuel size={14} /> Petrol
              </div>
              <div className={`fuel-btn diesel ${fuel === 'diesel' ? 'active' : ''}`} onClick={() => setFuel('diesel')}>
                <Droplet size={14} /> Diesel
              </div>
            </div>
          </div>
          {/* Days */}
          <div className="form-group">
            <label className="form-label"><Calendar size={14} /> Horizon</label>
            <div className="period-pills">
              {[30, 60, 90].map(d => (
                <div key={d} className={`period-pill ${days === d ? 'active' : ''}`} onClick={() => setDays(d)}>{d}d</div>
              ))}
            </div>
          </div>
          {/* Download */}
          <DownloadMenu
            reportTitle={`FuelCast_Compare_${fuel}_${days}d`}
            onCSV={() => window.location.href = `/api/reports/comparison/csv?fuel=${fuel}&days=${days}&${selected.map(c => `cities=${c}`).join('&')}`}
          />
        </div>
      </div>

      {loading && <Loader text="Executing multi-city Prophet comparative matrix…" />}

      {!loading && data.length > 0 && (
        <>
          {/* Overlaid comparison chart */}
          <div className="card card-pad section-gap" id="report-area">
            <div className="card-header">
              <div>
                <div className="card-title">
                  <TrendingUp size={18} style={{ color: 'var(--accent-orange)' }} />
                  <span>Forecast Trajectory Overlay — Selected Metros</span>
                </div>
                <div className="card-sub">{fuel.charAt(0).toUpperCase() + fuel.slice(1)} · {days}-day simulated trajectory</div>
              </div>
              {/* Legend */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {data.map((d, i) => (
                  <div key={d.city} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: PALETTE[i % PALETTE.length] }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{d.city}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ height: 320 }}>
              <Line data={overviewData} options={lineOpts} />
            </div>
          </div>

          {/* Individual city cards */}
          <div className="compare-grid section-gap">
            {data.map((d, i) => {
              const color = PALETTE[i % PALETTE.length];
              return (
                <div className="compare-city-card" key={d.city}>
                  <div className="ccc-header">
                    <div className="ccc-city" style={{ color }}>
                      <Building2 size={18} /> {d.city}
                    </div>
                    <div className="ccc-stats" style={{ marginTop: 10 }}>
                      <div className="ccc-stat">
                        <div className="ccc-stat-label">Avg Price</div>
                        <div className="ccc-stat-value avg">{fmt(d.avg_price)}</div>
                      </div>
                      <div className="ccc-stat" style={{ marginLeft: 16 }}>
                        <div className="ccc-stat-label">Peak Price</div>
                        <div className="ccc-stat-value hi">{fmt(d.peak_price)}</div>
                      </div>
                      <div className="ccc-stat" style={{ marginLeft: 16 }}>
                        <div className="ccc-stat-label">Low Price</div>
                        <div className="ccc-stat-value lo">{fmt(d.low_price)}</div>
                      </div>
                      <div className="ccc-stat" style={{ marginLeft: 16 }}>
                        <div className="ccc-stat-label">80% CI Band</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 700 }}>
                          {fmt(d.ci_lower)}–{fmt(d.ci_upper)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="ccc-chart">
                    <div style={{ height: 160 }}>
                      <Line
                        data={{
                          labels: d.dates,
                          datasets: [
                            { label: 'Upper', data: d.upper_band, borderColor: 'transparent', fill: '+1', backgroundColor: `${color}18`, pointRadius: 0, tension: 0.3 },
                            { label: d.city, data: d.prices, borderColor: color, borderWidth: 2, pointRadius: 0, fill: false, tension: 0.3 },
                            { label: 'Lower', data: d.lower_band, borderColor: 'transparent', fill: '-1', backgroundColor: `${color}18`, pointRadius: 0, tension: 0.3 },
                          ],
                        }}
                        options={{
                          ...lineOpts,
                          plugins: { ...lineOpts.plugins, legend: { display: false } },
                          scales: {
                            x: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, maxTicksLimit: 5, maxRotation: 0 }, grid: { display: false } },
                            y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600', size: 10 }, callback: v => `₹${v}` }, grid: { color: tokens.gridColor } },
                          },
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default ComparisonPage;
