import { useEffect, useState } from 'react';
import { apiService } from '../../services/api.service';
import KPICard from '../../components/KPICard';
import Loader from '../../components/Loader';
import { HistoricalTrend } from '../../charts/LineCharts';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { IndianRupee, TrendingUp, TrendingDown, Target, Calendar, Clock, BarChart3 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export function DashboardPage() {
  const [dash,     setDash]     = useState(null);
  const [hist,     setHist]     = useState(null);
  const [histCity, setHistCity] = useState('Delhi');
  const [histFuel, setHistFuel] = useState('petrol');
  const [loading,  setLoading]  = useState(true);
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  useEffect(() => {
    apiService.getDashboard().then(d => {
      setDash(d);
      setHistCity(d.cities?.[0] || 'Delhi');
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (histCity) apiService.getHistoricalTrend(histCity, histFuel).then(setHist);
  }, [histCity, histFuel]);

  if (loading) return <Loader text="Loading live fuel intelligence dashboard…" />;

  const cityChart = dash?.city_chart || [];
  const cities    = [...new Set(cityChart.map(d => d.city))];
  const petrolPx  = cities.map(c => cityChart.find(d => d.city === c && d.fuel === 'petrol')?.price ?? null);
  const dieselPx  = cities.map(c => cityChart.find(d => d.city === c && d.fuel === 'diesel')?.price ?? null);

  const fmt = v => v != null ? `₹${v.toFixed(2)}` : '—';

  return (
    <div id="report-area">
      <div className="kpi-grid">
        <KPICard icon={IndianRupee}  label="Avg Fuel Price"    value={fmt(dash?.avg_price)}   sub="latest forecast · all cities" colorClass="blue" />
        <KPICard icon={TrendingUp}   label="Highest Price"     value={fmt(dash?.high_price)}  sub="peak across all cities"       colorClass="orange" />
        <KPICard icon={TrendingDown} label="Lowest Price"      value={fmt(dash?.low_price)}   sub="trough across all cities"     colorClass="cyan" />
        <KPICard icon={Target}       label="Forecast Accuracy" value={dash?.accuracy != null ? `${dash.accuracy}%` : '—'} sub="vs actual historical" colorClass="green" />
        <KPICard icon={Calendar}     label="Forecast Horizon"  value={`${dash?.horizon_days}d`} sub="days beyond last actuals"  colorClass="purple" />
        <KPICard icon={Clock}        label="Last Updated"      value={dash?.last_updated}     sub="model forecast date"          colorClass="red" />
      </div>

      <div className="chart-grid">
        {/* City bar chart */}
        <div className="card card-pad">
          <div className="card-header">
            <div>
              <div className="card-title">
                <BarChart3 size={18} style={{ color: 'var(--accent-blue)' }} /> 
                <span>City-wise Latest Prices</span>
              </div>
              <div className="card-sub">Petrol &amp; Diesel predicted prices</div>
            </div>
          </div>
          <div className="chart-wrap" style={{ height: 260 }}>
            <Bar
              data={{
                labels: cities,
                datasets: [
                  { label: 'Petrol', data: petrolPx, backgroundColor: 'rgba(246,173,85,0.85)', borderColor: '#f6ad55', borderWidth: 1.5, borderRadius: 6 },
                  { label: 'Diesel', data: dieselPx, backgroundColor: 'rgba(79,209,197,0.8)', borderColor: '#4fd1c5', borderWidth: 1.5, borderRadius: 6 },
                ],
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: { 
                  legend: { labels: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' } } }, 
                  tooltip: { 
                    backgroundColor: tokens.tooltipBg, borderColor: tokens.borderColor, borderWidth: 1, 
                    titleColor: tokens.tooltipTitle, bodyColor: tokens.tooltipBody,
                    titleFont: { family: 'Plus Jakarta Sans', weight: '700' },
                    bodyFont: { family: 'Plus Jakarta Sans', weight: '600' },
                    padding: 10, cornerRadius: 8,
                    callbacks: { label: ctx => ` ₹${ctx.parsed.y.toFixed(2)}` } 
                  } 
                },
                scales: {
                  x: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' } }, grid: { display: false } },
                  y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, callback: v => `₹${v}` }, grid: { color: tokens.gridColor }, min: 75 },
                },
              }}
            />
          </div>
        </div>

        {/* Historical trend */}
        <div className="card card-pad">
          <div className="card-header">
            <div>
              <div className="card-title">
                <TrendingDown size={18} style={{ color: 'var(--accent-cyan)' }} /> 
                <span>Historical Price Trend</span>
              </div>
              <div className="card-sub">Last 12 months daily prices</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <select className="form-select" value={histCity} onChange={e => setHistCity(e.target.value)}>
              {(dash?.cities || []).map(c => <option key={c}>{c}</option>)}
            </select>
            <select className="form-select" value={histFuel} onChange={e => setHistFuel(e.target.value)}>
              <option value="petrol">Petrol</option>
              <option value="diesel">Diesel</option>
            </select>
          </div>
          <div className="chart-wrap">
            {hist ? <HistoricalTrend data={hist} fuel={histFuel} height={260} /> : <Loader text="Loading historical trend…" />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
