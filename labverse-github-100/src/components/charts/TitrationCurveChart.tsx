// src/components/charts/TitrationCurveChart.tsx
import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';

interface TitrationCurveChartProps {
  currentVolume: number; // mL NaOH added
  currentPh: number;
}

export const TitrationCurveChart: React.FC<TitrationCurveChartProps> = ({
  currentVolume,
  currentPh,
}) => {
  // Pre-generate standard titration curve points: 25mL 0.1M HCl titrated with 0.1M NaOH
  const curvePoints = useMemo(() => {
    const points: { v: number; ph: number }[] = [];
    const vAcid = 25.0;
    const cAcid = 0.1;
    const cBase = 0.1;

    // Use finer sampling near equivalence point (24.0 to 26.0) for sharp vertical S-curve jump
    const volumes: number[] = [];
    for (let v = 0; v < 24.0; v += 0.5) volumes.push(v);
    for (let v = 24.0; v < 24.8; v += 0.1) volumes.push(v);
    for (let v = 24.8; v <= 25.2; v += 0.02) volumes.push(Number(v.toFixed(3)));
    for (let v = 25.2; v <= 26.0; v += 0.1) volumes.push(v);
    for (let v = 26.5; v <= 50.0; v += 0.5) volumes.push(v);

    for (const v of volumes) {
      let ph = 7.0;
      if (v < vAcid) {
        const molH = cAcid * (vAcid / 1000) - cBase * (v / 1000);
        const concH = molH / ((vAcid + v) / 1000);
        ph = -Math.log10(Math.max(concH, 1e-7));
      } else if (v > vAcid) {
        const molOH = cBase * (v / 1000) - cAcid * (vAcid / 1000);
        const concOH = molOH / ((vAcid + v) / 1000);
        const pOH = -Math.log10(Math.max(concOH, 1e-7));
        ph = 14.0 - pOH;
      }
      points.push({ v, ph: Math.min(13.8, Math.max(1.0, ph)) });
    }
    return points;
  }, []);

  // SVG dimensions
  const width = 360;
  const height = 180;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;

  const chartWidth = width - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;

  const getX = (v: number) => padLeft + (v / 50) * chartWidth;
  const getY = (ph: number) => padTop + chartHeight - (ph / 14) * chartHeight;

  // Path string for the full theoretical curve
  const pathD = useMemo(() => {
    return curvePoints.reduce((acc, pt, idx) => {
      const x = getX(pt.v);
      const y = getY(pt.ph);
      return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
    }, '');
  }, [curvePoints]);

  const currentX = getX(Math.min(50, Math.max(0, currentVolume)));
  const currentY = getY(Math.min(14, Math.max(0, currentPh)));

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-1.5 font-bold uppercase tracking-wider text-slate-500">
          <TrendingUp className="w-3.5 h-3.5 text-cyan-600" />
          <span>Đường Cong Chuẩn Độ pH theo V(NaOH)</span>
        </div>
        <div className="font-mono text-cyan-700 font-bold">
          pH = {currentPh.toFixed(2)} | V = {currentVolume.toFixed(1)} mL
        </div>
      </div>

      <div className="relative w-full overflow-hidden flex justify-center">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-48 select-none">
          {/* Phenolphthalein Transition Range Band (pH 8.2 to 10.0) */}
          <rect
            x={padLeft}
            y={getY(10)}
            width={chartWidth}
            height={getY(8.2) - getY(10)}
            fill="rgba(244, 63, 94, 0.12)"
            stroke="rgba(244, 63, 94, 0.3)"
            strokeDasharray="2 2"
          />
          <text
            x={width - padRight - 4}
            y={getY(9.1) + 3}
            fill="#e11d48"
            fontSize="8"
            textAnchor="end"
            fontFamily="monospace"
          >
            Đổi màu Phenolphthalein (8.2 - 10.0)
          </text>

          {/* Grid lines */}
          {[0, 3.5, 7, 10.5, 14].map(ph => (
            <g key={ph}>
              <line
                x1={padLeft}
                y1={getY(ph)}
                x2={width - padRight}
                y2={getY(ph)}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padLeft - 6}
                y={getY(ph) + 3}
                fill="#64748b"
                fontSize="8"
                textAnchor="end"
                fontFamily="monospace"
              >
                {ph}
              </text>
            </g>
          ))}

          {/* V Axis ticks */}
          {[0, 10, 20, 25, 30, 40, 50].map(v => (
            <g key={v}>
              <line
                x1={getX(v)}
                y1={padTop}
                x2={getX(v)}
                y2={padTop + chartHeight}
                stroke={v === 25 ? 'rgba(6, 182, 212, 0.4)' : '#e2e8f0'}
                strokeWidth={v === 25 ? '1.5' : '1'}
                strokeDasharray={v === 25 ? '3 3' : undefined}
              />
              <text
                x={getX(v)}
                y={height - padBottom + 12}
                fill={v === 25 ? '#0284c7' : '#64748b'}
                fontSize="8"
                fontWeight={v === 25 ? 'bold' : 'normal'}
                textAnchor="middle"
                fontFamily="monospace"
              >
                {v}
              </text>
            </g>
          ))}

          {/* Equivalence Point vertical label */}
          <text
            x={getX(25)}
            y={padTop + 10}
            fill="#0284c7"
            fontSize="8"
            textAnchor="middle"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            V_tđ = 25 mL
          </text>

          {/* Theoretical Curve Line */}
          <path
            d={pathD}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Current Position Marker Point */}
          <circle
            cx={currentX}
            cy={currentY}
            r="8"
            fill="rgba(249, 115, 22, 0.25)"
            className="animate-ping"
          />
          <circle
            cx={currentX}
            cy={currentY}
            r="5"
            fill="#f97316"
            stroke="#ffffff"
            strokeWidth="2"
          />

          {/* Axis Labels */}
          <text
            x={width / 2}
            y={height - 4}
            fill="#64748b"
            fontSize="9"
            textAnchor="middle"
            fontWeight="500"
          >
            Thể tích NaOH thêm vào (mL)
          </text>
        </svg>
      </div>
    </div>
  );
};
