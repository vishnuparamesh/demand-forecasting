import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
  getChartTheme: () => ({}),
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('fuelcast_theme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('fuelcast_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light-theme');
      document.documentElement.classList.remove('dark-theme');
    } else {
      document.documentElement.classList.add('dark-theme');
      document.documentElement.classList.remove('light-theme');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const getChartTheme = () => {
    const isLight = theme === 'light';
    return {
      textColor: isLight ? '#475569' : '#a0aec0',
      gridColor: isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.04)',
      tooltipBg: isLight ? '#0f172a' : '#111827',
      tooltipTitle: isLight ? '#f8fafc' : '#f7fafc',
      tooltipBody: isLight ? '#cbd5e1' : '#a0aec0',
      borderColor: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.1)',
    };
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, getChartTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
export default ThemeContext;
