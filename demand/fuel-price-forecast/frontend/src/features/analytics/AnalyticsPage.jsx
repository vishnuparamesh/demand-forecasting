import { useEffect, useState, useRef } from 'react';
import { apiService } from '../../services/api.service';
import Loader from '../../components/Loader';
import DownloadMenu from '../../components/DownloadMenu';
import { HistoricalTrend, FutureForecast, MonthlyTrend } from '../../charts/LineCharts';
import { YearlyTrend, FuelComparison } from '../../charts/BarCharts';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { 
  TrendingDown, 
  Sparkles, 
  Calendar, 
  CalendarDays, 
  Building2, 
  Fuel, 
  BarChart3 
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const TABS = [
  { id: 'history',      icon: TrendingDown, label: 'Historical Trend',  desc: 'Daily price history for selected city & fuel' },
  { id: 'future',       icon: Sparkles,     label: 'Future Forecast',   desc: 'Predicted prices with 80% confidence intervals' },
  { id: 'monthly',      icon: Calendar,     label: 'Monthly Trend',     desc: 'Average predicted & historical price per month' },
  { id: 'yearly',       icon: CalendarDays, label: 'Yearly Trend',      desc: 'Year-over-year average fuel price comparisons' },
  { id: 'city_compare', icon: Building2,    label: 'City Comparison',   desc: 'Overlaid multi-line forecast across all cities' },
  { id: 'fuel_compare', icon: Fuel,         label: 'Fuel Comparison',   desc: 'Petrol vs Diesel price trajectory comparison' },
];

export function AnalyticsPage() {
  const [tab,     setTab]     = useState('history');
  const [cities,  setCities]  = useState([]);
  const [city,    setCity]    = useState('Delhi');
  const [fuel,    setFuel]    = useState('petrol');
  const [days,    setDays]    = useState(90);
  const [data,    setData]    = useState({});
  const [loading, setLoading] = useState(false);
  const chartRef = useRef(null);
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  useEffect(() => {
    apiService.getDashboard().then(d => { setCities(d.cities || []); setCity(d.cities?.[0] || 'Delhi'); });
  }, []);

  useEffect(() => { loadTab(); }, [tab, city, fuel, days]);

  const loadTab = async () => {
    setLoading(true);
    try {
      let d;
      if (tab === 'history')      d = await apiService.getHistoricalTrend(city, fuel);
      else if (tab === 'future')  d = await apiService.getFutureForecast(city, fuel, days);
      else if (tab === 'monthly') d = await apiService.getMonthlyTrend(city, fuel);
      else if (tab === 'yearly')  d = await apiService.getYearlyTrend(city, fuel);
      else if (tab === 'city_compare') {
        const raw = await apiService.getCityComparison(fuel, days);
        const cityList = Object.keys(raw);
        const COLORS = ['#f6ad55','#4fd1c5','#9f7aea','#63b3ed','#68d391','#fc8181'];
        d = {
          type: 'multiline',
          labels: raw[cityList[0]]?.dates || [],
          datasets: cityList.map((c, i) => ({
            label: c, data: raw[c].prices, borderColor: COLORS[i % COLORS.length],
            borderWidth: 2.2, pointRadius: 0, fill: false, tension: 0.3,
          })),
        };
      }
      else if (tab === 'fuel_compare') d = await apiService.getFuelComparison(city);
      setData(prev => ({ ...prev, [tab]: d }));
    } finally { setLoading(false); }
  };

  const currentData = data[tab];
  const activeTab   = TABS.find(t => t.id === tab);
  const needsCityFuel = !['city_compare'].includes(tab);
  const needsDays     = ['future','city_compare'].includes(tab);

  const renderChart = () => {
    if (loading) return <Loader text="Loading analytical data series…" />;
    if (!currentData) return <div className="empty-wrap"><BarChart3 size={28} /><div>No data series found</div></div>;
    const h = 330;
    if (tab === 'history')      return <HistoricalTrend data={currentData} fuel={fuel} height={h} />;
    if (tab === 'future')       return <FutureForecast  data={currentData} fuel={fuel} height={h} chartRef={chartRef} />;
    if (tab === 'monthly')      return <MonthlyTrend    data={currentData} fuel={fuel} height={h} />;
    if (tab === 'yearly')       return <YearlyTrend     data={currentData} fuel={fuel} height={h} />;
    if (tab === 'fuel_compare') return <FuelComparison  data={currentData} height={h} />;
    if (tab === 'city_compare') return (
      <div style={{ height: h }}>
        <Line
          ref={chartRef}
          data={{ labels: currentData.labels, datasets: currentData.datasets }}
          options={{
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { labels: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' } } },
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
              x: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, maxTicksLimit: 10, maxRotation: 0 }, grid: { display: false } },
              y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, callback: v => `₹${v}` }, grid: { color: tokens.gridColor } },
            },
          }}
        />
      </div>
    );
  };

  return (
    <div>
      {/* Filter bar */}
      <div className="card card-pad section-gap">
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          {needsCityFuel && (
            <>
              <div className="form-group" style={{ minWidth: 160 }}>
                <label className="form-label"><Building2 size={14} /> City</label>
                <select className="form-select" value={city} onChange={e => setCity(e.target.value)}>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ minWidth: 140 }}>
                <label className="form-label"><Fuel size={14} /> Fuel</label>
                <select className="form-select" value={fuel} onChange={e => setFuel(e.target.value)}>
                  <option value="petrol">Petrol (MS)</option>
                  <option value="diesel">Diesel (HSD)</option>
                </select>
              </div>
            </>
          )}
          {!needsCityFuel && (
            <div className="form-group" style={{ minWidth: 140 }}>
              <label className="form-label"><Fuel size={14} /> Fuel</label>
              <select className="form-select" value={fuel} onChange={e => setFuel(e.target.value)}>
                <option value="petrol">Petrol (MS)</option>
                <option value="diesel">Diesel (HSD)</option>
              </select>
            </div>
          )}
          {needsDays && (
            <div className="form-group">
              <label className="form-label"><Calendar size={14} /> Horizon</label>
              <div className="period-pills">
                {[30, 60, 90].map(d => (
                  <div key={d} className={`period-pill ${days === d ? 'active' : ''}`} onClick={() => setDays(d)}>{d}d</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="analytics-tabs">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <div key={t.id} className={`an-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              <Icon size={16} strokeWidth={2.2} />
              <span>{t.label}</span>
            </div>
          );
        })}
      </div>

      {/* Chart card */}
      <div className="card card-pad" id="report-area">
        <div className="card-header">
          <div>
            <div className="card-title">
              {activeTab && <activeTab.icon size={18} style={{ color: 'var(--accent-blue)' }} />}
              <span>{activeTab?.label}</span>
            </div>
            <div className="card-sub">{activeTab?.desc}</div>
          </div>
          <DownloadMenu chartRef={chartRef} reportTitle={`FuelCast_Analytics_${tab}`} onCSV={() => {}} />
        </div>
        {renderChart()}
      </div>
    </div>
  );
}

export default AnalyticsPage;
