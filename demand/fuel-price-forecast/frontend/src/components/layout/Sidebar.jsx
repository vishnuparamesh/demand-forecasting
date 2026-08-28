import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  TrendingUp, 
  BarChart3, 
  Globe, 
  Fuel, 
  Sun, 
  Moon,
  Zap
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const navItems = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/forecast',   icon: TrendingUp,      label: 'Forecast', badge: 'AI' },
  { to: '/analytics',  icon: BarChart3,       label: 'Analytics'   },
  { to: '/comparison', icon: Globe,           label: 'City Compare' },
];

export function Sidebar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: 'var(--sidebar-w)',
      background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 100, padding: '0',
      transition: 'background-color 0.3s ease, border-color 0.3s ease'
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 22px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 11,
            background: 'linear-gradient(135deg,#f6ad55,#ed8936)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#060b18', flexShrink: 0,
            boxShadow: '0 0 20px rgba(246,173,85,0.4)',
          }}>
            <Fuel size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.5px' }}>
              Fuel<span style={{ color: 'var(--accent-orange)' }}>Cast</span>
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '.5px', fontWeight: 700 }}>AI FORECASTING</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to} to={item.to} end={item.to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 14px', borderRadius: 10, cursor: 'pointer',
                color: isActive ? 'var(--accent-blue)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(99,179,237,0.12)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(99,179,237,0.25)' : 'transparent'}`,
                fontSize: 13, fontWeight: 600, textDecoration: 'none',
                transition: 'all .2s',
              })}
            >
              <Icon size={18} strokeWidth={2} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{
                  background: 'var(--accent-blue)', color: '#ffffff',
                  fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 20,
                  display: 'flex', alignItems: 'center', gap: 3
                }}>
                  <Zap size={10} fill="currentColor" /> {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Theme Toggle Strip inside Sidebar */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={toggleTheme}
          style={{
            width: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 14px', borderRadius: 'var(--radius-sm)',
            background: 'var(--pill-bg)', border: '1px solid var(--border)',
            color: 'var(--text-primary)', cursor: 'pointer',
            fontSize: 13, fontWeight: 700, transition: 'all 0.2s ease'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {theme === 'dark' ? <Moon size={16} style={{ color: 'var(--accent-blue)' }} /> : <Sun size={16} style={{ color: 'var(--accent-orange)' }} />}
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Toggle</span>
        </button>
      </div>

      {/* Footer */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block', animation: 'pulse 2s infinite' }}/>
          Model Online
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5, fontWeight: 600 }}>
          Prophet · Random Forest
        </div>
      </div>

      <style>{`
        nav a:hover:not([aria-current]) { background: var(--bg-card-hover) !important; color: var(--text-primary) !important; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>
    </aside>
  );
}

export default Sidebar;
