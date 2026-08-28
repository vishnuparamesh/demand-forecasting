import React from 'react';
import { Loader2 } from 'lucide-react';

export function Loader({ text = 'Loading fuel intelligence data…' }) {
  return (
    <div className="loader-wrap">
      <Loader2 size={36} className="spinner-icon" style={{ color: 'var(--accent-blue)', animation: 'spin 1s linear infinite' }} />
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{text}</span>
    </div>
  );
}

export default Loader;
