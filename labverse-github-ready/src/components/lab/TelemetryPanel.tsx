// src/components/lab/TelemetryPanel.tsx
import React from 'react';
import { Gauge } from 'lucide-react';

interface TelemetryItem {
  label: string;
  value: string | number;
  unit?: string;
  badge?: string;
  color?: string;
}

interface TelemetryPanelProps {
  title?: string;
  items: TelemetryItem[];
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  title = 'Thông Số Đo Lường Số (Live Telemetry)',
  items,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
      <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <Gauge className="w-4 h-4 text-sky-600" />
        <span>{title}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between"
          >
            <span className="text-[11px] text-slate-500 font-medium truncate mb-1">
              {item.label}
            </span>
            <div className="flex items-baseline space-x-1">
              <span
                className="font-mono text-lg sm:text-xl font-black"
                style={{ color: item.color || '#0284c7' }}
              >
                {item.value}
              </span>
              {item.unit && (
                <span className="text-xs text-slate-400 font-mono font-medium">{item.unit}</span>
              )}
            </div>
            {item.badge && (
              <span className="mt-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200 w-fit">
                {item.badge}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
