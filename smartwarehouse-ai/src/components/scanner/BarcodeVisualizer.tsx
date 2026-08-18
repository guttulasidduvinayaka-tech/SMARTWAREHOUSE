import React, { useMemo } from 'react';

interface BarcodeVisualizerProps {
  value: string;
  sku?: string;
  className?: string;
  width?: number;
  height?: number;
  showText?: boolean;
}

export const BarcodeVisualizer: React.FC<BarcodeVisualizerProps> = ({
  value,
  sku,
  className = '',
  height = 54,
  showText = true,
}) => {
  const bars = useMemo(() => {
    const cleanStr = (value || '000000000000').toUpperCase();
    const pattern: { width: number; isSpace: boolean }[] = [];

    // Quiet zone start
    pattern.push({ width: 3, isSpace: true });
    // Guard bar start (101)
    pattern.push({ width: 2, isSpace: false });
    pattern.push({ width: 1.5, isSpace: true });
    pattern.push({ width: 2, isSpace: false });
    pattern.push({ width: 1.5, isSpace: true });

    let hash = 0;
    for (let i = 0; i < cleanStr.length; i++) {
      hash = (hash * 31 + cleanStr.charCodeAt(i)) >>> 0;
      const charCode = cleanStr.charCodeAt(i);
      
      const w1 = ((charCode ^ hash) % 3) + 1.2;
      const s1 = (((charCode >> 1) ^ (hash >> 2)) % 3) + 1.2;
      const w2 = (((charCode >> 2) ^ (hash >> 4)) % 3) + 1.5;
      const s2 = (((charCode >> 3) ^ (hash >> 6)) % 2) + 1.0;

      pattern.push({ width: w1, isSpace: false });
      pattern.push({ width: s1, isSpace: true });
      pattern.push({ width: w2, isSpace: false });
      pattern.push({ width: s2, isSpace: true });
    }

    // Center divider guard
    pattern.push({ width: 2, isSpace: false });
    pattern.push({ width: 1.5, isSpace: true });
    pattern.push({ width: 2, isSpace: false });
    pattern.push({ width: 1.5, isSpace: true });

    // Guard bar end (101)
    pattern.push({ width: 2, isSpace: false });
    pattern.push({ width: 1.5, isSpace: true });
    pattern.push({ width: 2, isSpace: false });
    pattern.push({ width: 3, isSpace: true });

    return pattern;
  }, [value]);

  const totalWidth = bars.reduce((acc, b) => acc + b.width, 0);

  let currentX = 0;

  return (
    <div className={`inline-flex flex-col items-center bg-white p-3 rounded-xl border border-slate-200 shadow-2xs ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full h-auto max-h-16 overflow-visible"
        preserveAspectRatio="none"
      >
        {bars.map((bar, i) => {
          const x = currentX;
          currentX += bar.width;
          if (bar.isSpace) return null;
          return (
            <rect
              key={`bar-${i}`}
              x={x}
              y={0}
              width={bar.width}
              height={height}
              fill="#0f172a"
              rx={0.3}
            />
          );
        })}
      </svg>
      {showText && (
        <div className="w-full flex items-center justify-between text-[11px] font-mono tracking-widest text-slate-700 mt-1 font-bold">
          <span>{value}</span>
          {sku && <span className="text-[10px] text-slate-400 font-sans tracking-normal">{sku}</span>}
        </div>
      )}
    </div>
  );
};
