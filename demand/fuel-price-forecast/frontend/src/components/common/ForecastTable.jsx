import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function ForecastTable({ rows = [] }) {
  if (!rows.length) return null;
  const fmt = v => v != null ? `₹${v.toFixed(2)}` : '—';

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Date</th>
            <th>Predicted (₹/L)</th>
            <th>Lower Bound</th>
            <th>Upper Bound</th>
            <th>Trend Direction</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const prev = rows[i - 1];
            const isUp = prev && r.predicted > prev.predicted;
            const isDown = prev && r.predicted < prev.predicted;
            const tColor = isUp ? 'var(--accent-orange)' : isDown ? 'var(--accent-cyan)' : 'var(--text-muted)';
            
            return (
              <tr key={r.date}>
                <td style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>{i + 1}</td>
                <td style={{ fontSize: 13, fontWeight: 600 }}>{r.date}</td>
                <td style={{ color: 'var(--accent-orange)', fontWeight: 800 }}>{fmt(r.predicted)}</td>
                <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{fmt(r.lower)}</td>
                <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{fmt(r.upper)}</td>
                <td style={{ color: tColor, fontWeight: 700 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {isUp ? <TrendingUp size={16} strokeWidth={2.5} /> : isDown ? <TrendingDown size={16} strokeWidth={2.5} /> : <Minus size={16} strokeWidth={2.5} />}
                    <span style={{ fontSize: 12 }}>{isUp ? 'Rising' : isDown ? 'Falling' : 'Stable'}</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ForecastTable;
