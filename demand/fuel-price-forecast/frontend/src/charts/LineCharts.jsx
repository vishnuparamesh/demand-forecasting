import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { useTheme } from '../context/ThemeContext';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const getBaseOpts = (tokens, yLabel = '₹/L') => ({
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
      callbacks: { label: ctx => ` ₹${ctx.parsed.y.toFixed(2)}` },
    },
  },
  scales: {
    x: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }, maxTicksLimit: 10, maxRotation: 0 }, grid: { display: false } },
    y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, callback: v => `₹${v}` }, grid: { color: tokens.gridColor } },
  },
});

export function HistoricalTrend({ data, fuel = 'petrol', height = 240 }) {
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  if (!data?.dates?.length) return null;
  const color = fuel === 'petrol' ? '#f6ad55' : '#4fd1c5';
  const dataset = {
    label: 'Historical Price', data: data.prices, borderColor: color, borderWidth: 2.5,
    pointRadius: 0, fill: true, tension: 0.3,
    backgroundColor: (ctx) => {
      const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, fuel === 'petrol' ? 'rgba(246,173,85,0.35)' : 'rgba(79,209,197,0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      return g;
    },
  };
  return (
    <div style={{ height }}>
      <Line data={{ labels: data.dates, datasets: [dataset] }} options={getBaseOpts(tokens)} />
    </div>
  );
}

export function FutureForecast({ data, fuel = 'petrol', height = 280, chartRef }) {
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  if (!data?.dates?.length) return null;
  const color = fuel === 'petrol' ? '#f6ad55' : '#4fd1c5';
  const areaColor = fuel === 'petrol' ? 'rgba(246,173,85,0.14)' : 'rgba(79,209,197,0.14)';
  return (
    <div style={{ height }}>
      <Line
        ref={chartRef}
        data={{
          labels: data.dates,
          datasets: [
            { label: 'Upper CI', data: data.upper, borderColor: 'transparent', pointRadius: 0, fill: '+1', backgroundColor: areaColor, tension: 0.3 },
            { label: 'Forecast', data: data.prices, borderColor: color, borderWidth: 2.5, pointRadius: 0, fill: false, tension: 0.3 },
            { label: 'Lower CI', data: data.lower, borderColor: 'transparent', pointRadius: 0, fill: '-1', backgroundColor: areaColor, tension: 0.3 },
          ],
        }}
        options={{ ...getBaseOpts(tokens), plugins: { ...getBaseOpts(tokens).plugins, legend: { labels: { color: tokens.textColor, filter: i => i.text === 'Forecast' } } } }}
      />
    </div>
  );
}

export function MonthlyTrend({ data, fuel = 'petrol', height = 240 }) {
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  if (!data?.months?.length) return null;
  const color = fuel === 'petrol' ? 'rgba(246,173,85,0.8)' : 'rgba(79,209,197,0.8)';
  const border = fuel === 'petrol' ? '#f6ad55' : '#4fd1c5';
  return (
    <div style={{ height }}>
      <Line
        data={{ labels: data.months, datasets: [{ label: 'Monthly Avg', data: data.prices, borderColor: border, borderWidth: 2.5, backgroundColor: color, pointRadius: 4, pointBackgroundColor: border, fill: false, tension: 0.4 }] }}
        options={getBaseOpts(tokens)}
      />
    </div>
  );
}
