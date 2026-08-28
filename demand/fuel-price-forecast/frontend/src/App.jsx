import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/layout/Topbar';
import Dashboard from './pages/Dashboard';
import ForecastPage from './pages/Forecast';
import Analytics from './pages/Analytics';
import Comparison from './pages/Comparison';

const PAGE_META = {
  '/':           { title: 'Dashboard',    sub: 'Real-time AI fuel price intelligence across major metros' },
  '/forecast':   { title: 'Forecast',     sub: 'Prophet time-series predictions with 80% confidence intervals' },
  '/analytics':  { title: 'Analytics',    sub: '6 deep-dive chart views — historical, monthly, yearly & comparisons' },
  '/comparison': { title: 'City Compare', sub: 'Multi-city comparative matrix for Delhi, Mumbai, Bengaluru & more' },
};

function LayoutContent() {
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar title={meta.title} sub={meta.sub} />
        <main className="page-content">
          <Routes>
            <Route path="/"           element={<Dashboard />}    />
            <Route path="/forecast"   element={<ForecastPage />} />
            <Route path="/analytics"  element={<Analytics />}    />
            <Route path="/comparison" element={<Comparison />}   />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LayoutContent />
      </BrowserRouter>
    </ThemeProvider>
  );
}
