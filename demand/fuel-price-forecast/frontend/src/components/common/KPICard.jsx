import React from 'react';

export function KPICard({ icon: IconOrElement, label, value, sub, colorClass = 'blue' }) {
  const isComponent = typeof IconOrElement === 'function' || (typeof IconOrElement === 'object' && IconOrElement?.type);

  return (
    <div className={`kpi-card ${colorClass}`}>
      <div className="kpi-icon">
        {isComponent ? (
          typeof IconOrElement === 'function' ? <IconOrElement size={20} strokeWidth={2.2} /> : IconOrElement
        ) : (
          IconOrElement
        )}
      </div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value ?? '—'}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

export default KPICard;
