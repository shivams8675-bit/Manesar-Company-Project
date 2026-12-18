import { useEffect, useRef } from 'react';
import Chart, { ChartConfiguration, ChartType } from 'chart.js/auto';
import { Download } from 'lucide-react';

interface ChartCanvasProps {
  title: string;
  subtitle?: string;
  config: ChartConfiguration<ChartType, number[], string>;
  heightClass?: string;
  downloadName?: string;
}

export function ChartCanvas({
  title,
  subtitle,
  config,
  heightClass = 'h-72',
  downloadName,
}: ChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    Chart.defaults.font.family = '"DM Sans", system-ui, -apple-system, sans-serif';
    Chart.defaults.color = '#64748B';

    chartRef.current = new Chart(ctx, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [config]);

  const handleDownload = () => {
    if (!chartRef.current) return;
    const url = chartRef.current.toBase64Image('image/png', 1);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (downloadName || title).toLowerCase().replace(/[^a-z0-9]+/g, '_');
    a.download = `${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-[#1E293B] leading-snug">{title}</h3>
          {subtitle && (
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={handleDownload}
          title="Download chart as PNG"
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">PNG</span>
        </button>
      </div>
      <div className={`relative w-full ${heightClass}`}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
