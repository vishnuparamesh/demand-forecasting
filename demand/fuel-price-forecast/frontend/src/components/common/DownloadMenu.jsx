import { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Download, ChevronDown, FileSpreadsheet, FileText, Image } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function DownloadMenu({ onCSV, chartRef, reportTitle = 'FuelCast_Report' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const handler = e => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePNG = () => {
    if (!chartRef?.current) return;
    const canvas = chartRef.current.canvas ?? chartRef.current;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url; a.download = `${reportTitle}.png`; a.click();
    setOpen(false);
  };

  const handlePDF = async () => {
    const target = document.getElementById('report-area') || document.body;
    const bgColor = theme === 'light' ? '#ffffff' : '#060b18';
    const canvas = await html2canvas(target, {
      backgroundColor: bgColor, scale: 1.5, useCORS: true,
      ignoreElements: el => el.classList?.contains('no-print') || el.classList?.contains('dl-menu'),
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 1.5, canvas.height / 1.5] });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 1.5, canvas.height / 1.5);
    pdf.save(`${reportTitle}.pdf`);
    setOpen(false);
  };

  return (
    <div className="dl-menu-wrap no-print" ref={wrapRef}>
      <button className="btn btn-ghost" onClick={() => setOpen(o => !o)}>
        <Download size={15} strokeWidth={2.2} /> 
        <span>Download</span> 
        <ChevronDown size={14} style={{ opacity: 0.7 }} />
      </button>
      <div className={`dl-menu ${open ? 'open' : ''}`}>
        <div className="dl-item" onClick={() => { onCSV?.(); setOpen(false); }}>
          <FileSpreadsheet size={16} style={{ color: 'var(--accent-green)' }} /> Forecast CSV
        </div>
        <div className="dl-item" onClick={handlePDF}>
          <FileText size={16} style={{ color: 'var(--accent-orange)' }} /> Report PDF
        </div>
        <div className="dl-item" onClick={handlePNG}>
          <Image size={16} style={{ color: 'var(--accent-blue)' }} /> Chart PNG
        </div>
      </div>
    </div>
  );
}

export default DownloadMenu;
