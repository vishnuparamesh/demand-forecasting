export const APP_CONFIG = {
  NAME: 'FuelCast AI',
  TAGLINE: 'AI-Powered Fuel Price Intelligence for Major Indian Cities',
  API_BASE_URL: '/api',
};

export const CITIES = [
  'Delhi',
  'Mumbai',
  'Chennai',
  'Bengaluru',
  'Kolkata',
  'Lucknow',
];

export const FUEL_TYPES = [
  { id: 'petrol', label: 'Petrol', colorDark: '#f6ad55', colorLight: '#d97706' },
  { id: 'diesel', label: 'Diesel', colorDark: '#4fd1c5', colorLight: '#0d9488' },
];

export const HORIZONS = [30, 60, 90];

export const ANALYTICS_TABS = [
  { id: 'history',      label: 'Historical Trend',  desc: 'Daily price history for selected city & fuel' },
  { id: 'future',       label: 'Future Forecast',   desc: 'Predicted prices with 80% confidence intervals' },
  { id: 'monthly',      label: 'Monthly Trend',     desc: 'Average predicted & historical price per month' },
  { id: 'yearly',       label: 'Yearly Trend',      desc: 'Year-over-year average fuel price comparisons' },
  { id: 'city_compare', label: 'City Comparison',   desc: 'Overlaid multi-line forecast across all cities' },
  { id: 'fuel_compare', label: 'Fuel Comparison',   desc: 'Petrol vs Diesel price trajectory comparison' },
];

export const CITY_PALETTE = [
  '#f6ad55',
  '#4fd1c5',
  '#9f7aea',
  '#63b3ed',
  '#68d391',
  '#fc8181',
];
