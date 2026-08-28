import React from 'react';
import { Sun, Moon, Radio, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function Topbar({ title, sub }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="topbar">
      <div>
        <div className="topbar-title">{title}</div>
        {sub && <div className="topbar-sub">{sub}</div>}
      </div>
      <div className="topbar-chips">
        <div className="chip live">
          <Radio size={14} className="pulse-icon" /> Live Prophet AI Model
        </div>
        <div className="chip">
          <Sparkles size={14} style={{ color: 'var(--accent-purple)' }} /> v2.4 Universal
        </div>
        <button 
          className="theme-toggle-btn" 
          onClick={toggleTheme} 
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}

export default Topbar;
