import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { useTheme } from '../context/ThemeContext';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const getBaseOpts = (tokens, horizontal = false) => ({
  responsive: true, maintainAspectRatio: false,
  indexAxis: horizontal ? 'y' : 'x',
  plugins: {
    legend: { labels: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' } } },
    tooltip: {
      backgroundColor: tokens.tooltipBg, borderColor: tokens.borderColor, borderWidth: 1,
      titleColor: tokens.tooltipTitle, bodyColor: tokens.tooltipBody,
      titleFont: { family: 'Plus Jakarta Sans', weight: '700' },
      bodyFont: { family: 'Plus Jakarta Sans', weight: '600' },
      padding: 10, cornerRadius: 8,
      callbacks: { label: ctx => ` ₹${ctx.parsed[horizontal ? 'x' : 'y'].toFixed(2)}` },
    },
  },
  scales: {
    x: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }, maxRotation: 0 }, grid: { color: horizontal ? tokens.gridColor : 'transparent', display: horizontal } },
    y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, callback: horizontal ? undefined : v => `₹${v}` }, grid: { color: horizontal ? 'transparent' : tokens.gridColor, display: !horizontal } },
  },
});

const PALETTE = ['rgba(246,173,85,0.85)','rgba(79,209,197,0.85)','rgba(159,122,234,0.85)','rgba(99,179,237,0.85)','rgba(104,211,145,0.85)','rgba(252,129,129,0.85)'];

export function YearlyTrend({ data, fuel = 'petrol', height = 240 }) {
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  if (!data?.years?.length) return null;
  const color = fuel === 'petrol' ? 'rgba(246,173,85,0.85)' : 'rgba(79,209,197,0.85)';
  const border = fuel === 'petrol' ? '#f6ad55' : '#4fd1c5';
  return (
    <div style={{ height }}>
      <Bar
        data={{ labels: data.years.map(String), datasets: [{ label: 'Yearly Avg Price', data: data.prices, backgroundColor: color, borderColor: border, borderWidth: 1.5, borderRadius: 6 }] }}
        options={{ ...getBaseOpts(tokens), scales: { ...getBaseOpts(tokens).scales, y: { ...getBaseOpts(tokens).scales.y, min: 75 } } }}
      />
    </div>
  );
}

export function CityComparison({ data = [], height = 260 }) {
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  if (!data.length) return null;
  return (
    <div style={{ height }}>
      <Bar
        data={{
          labels: data.map(d => d.city),
          datasets: [{
            label: 'Avg Forecast Price', data: data.map(d => d.avg_price),
            backgroundColor: PALETTE, borderRadius: 8, borderSkipped: false,
          }],
        }}
        options={{ ...getBaseOpts(tokens, true), scales: { ...getBaseOpts(tokens, true).scales, x: { ...getBaseOpts(tokens, true).scales.x, min: 75, ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '600' }, callback: v => `₹${v}` } }, y: { ticks: { color: tokens.textColor, font: { family: 'Plus Jakarta Sans', weight: '700' } }, grid: { display: false } } } }}
      />
    </div>
  );
}

export function FuelComparison({ data, height = 240 }) {
  const { getChartTheme } = useTheme();
  const tokens = getChartTheme();

  if (!data?.dates?.length) return null;
  const step = Math.max(1, Math.floor(data.dates.length / 20));
  const labels  = data.dates.filter((_, i) => i % step === 0);
  const petrol  = data.petrol.filter((_, i) => i % step === 0);
  const diesel  = data.diesel.filter((_, i) => i % step === 0);
  return (
    <div style={{ height }}>
      <Bar
        data={{
          labels,
          datasets: [
            { label: 'Petrol', data: petrol, backgroundColor: 'rgba(246,173,85,0.8)', borderColor: '#f6ad55', borderWidth: 1.5, borderRadius: 5 },
            { label: 'Diesel', data: diesel, backgroundColor: 'rgba(79,209,197,0.75)', borderColor: '#4fd1c5', borderWidth: 1.5, borderRadius: 5 },
          ],
        }}
        options={getBaseOpts(tokens)}
      />
    </div>
  );
}
