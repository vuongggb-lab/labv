// src/components/LabUI/TabletTelemetrySidebar.tsx
// Thanh công cụ đo lường thời gian thực & Sổ thí nghiệm nổi cho iPad / Tablet (768px – 1180px):
// Hiển thị Máy đo pH điện tử, Cân phân tích (g), Nhiệt kế số (°C), Biểu đồ biến thiên pH / Chuẩn độ trực tiếp, Sổ Lab & Trợ lý AI.
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  BotMessageSquare,
  BookOpen,
  Scale,
  Thermometer,
  Droplets,
  PanelRightClose,
  Trash2,
} from 'lucide-react';
import { useLab3DStore } from '../../store/lab3DStore';
import { CHEMICAL_INVENTORY } from '../../data/virtualLabData';
import { ChemFormula } from '../common/ChemFormula';
import { Lab3DAIChatbox } from '../AIChatbox/Lab3DAIChatbox';

export interface PhHistoryPoint {
  step: number;
  volumeMl: number;
  ph: number;
  temp: number;
}

export const LivePhCurveWidget: React.FC<{
  history: PhHistoryPoint[];
  currentPh: number;
  isEn: boolean;
  onClear?: () => void;
}> = ({ history, currentPh, isEn, onClear }) => {
  const width = 264;
  const height = 112;
  const padL = 26;
  const padR = 10;
  const padT = 10;
  const padB = 20;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const pts = history.length > 0 ? history : [{ step: 0, volumeMl: 0, ph: currentPh, temp: 25 }];
  const maxIdx = Math.max(1, pts.length - 1);

  const polyPoints = pts
    .map((pt, i) => {
      const x = padL + (pts.length === 1 ? plotW * 0.5 : (i / maxIdx) * plotW);
      const y = padT + plotH - (Math.min(14, Math.max(0, pt.ph)) / 14) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const eqY = padT + plotH - (7 / 14) * plotH;

  return (
    <div className="p-3 rounded-2xl bg-slate-950/95 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>{isEn ? 'Live pH / Titration Curve' : 'Đồ thị pH / Chuẩn độ trực tiếp'}</span>
        </span>
        {onClear && history.length > 1 && (
          <button
            type="button"
            onClick={onClear}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-300"
          >
            {isEn ? 'Clear' : 'Xóa điểm'}
          </button>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28 overflow-visible">
        {/* Lưới ngang pH 0, 7, 14 */}
        {[0, 7, 14].map((phTick) => {
          const y = padT + plotH - (phTick / 14) * plotH;
          return (
            <g key={phTick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke={phTick === 7 ? '#22d3ee' : '#1e293b'}
                strokeDasharray={phTick === 7 ? '3 3' : undefined}
                strokeWidth={phTick === 7 ? 1 : 0.8}
              />
              <text x={padL - 5} y={y + 3} textAnchor="end" className="fill-slate-400 text-[9px] font-mono">
                {phTick}
              </text>
            </g>
          );
        })}

        {/* Vùng trung tính pH 7 */}
        <text x={width - padR} y={eqY - 3} textAnchor="end" className="fill-cyan-400/80 text-[8px] font-mono">
          pH 7.0
        </text>

        {/* Đường biểu diễn pH */}
        {pts.length > 1 && (
          <polyline
            fill="none"
            stroke="#34d399"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyPoints}
          />
        )}

        {/* Các điểm đo */}
        {pts.map((pt, i) => {
          const x = padL + (pts.length === 1 ? plotW * 0.5 : (i / maxIdx) * plotW);
          const y = padT + plotH - (Math.min(14, Math.max(0, pt.ph)) / 14) * plotH;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === pts.length - 1 ? 4 : 2.4}
              fill={pt.ph > 7.5 ? '#ec4899' : pt.ph < 6.5 ? '#fb7185' : '#34d399'}
              stroke="#020617"
              strokeWidth={1}
            />
          );
        })}

        <text
          x={padL + plotW / 2}
          y={height - 3}
          textAnchor="middle"
          className="fill-slate-400 text-[9px] font-semibold"
        >
          {isEn
            ? `Volume: ${pts[pts.length - 1]?.volumeMl.toFixed(1) || 0} mL (${pts.length} pts)`
            : `Thể tích: ${pts[pts.length - 1]?.volumeMl.toFixed(1) || 0} mL (${pts.length} điểm đo)`}
        </text>
      </svg>
    </div>
  );
};

const TARE_WEIGHT_BY_KIND: Record<string, number> = {
  beaker: 95.4,
  erlenmeyer: 108.2,
  test_tube: 18.5,
  volumetric_flask: 112.0,
  graduated_cylinder: 76.0,
  round_flask: 104.6,
  watch_glass: 42.0,
  burette: 88.0,
  separatory_funnel: 124.0,
  crystallizing_dish: 116.5,
};

export function computeAnalyticalBalanceGrams(vessel: {
  kind: string;
  contents: Array<{ chemId: string; rawChemId?: string; volumeMl: number; massGrams: number }>;
}): { tareGrams: number; netChemGrams: number; grossGrams: number } {
  const tareGrams = TARE_WEIGHT_BY_KIND[vessel.kind] ?? 95.0;
  let netChemGrams = 0;
  for (const c of vessel.contents) {
    if (c.massGrams > 0) {
      netChemGrams += c.massGrams;
    } else if (c.volumeMl > 0) {
      const def =
        CHEMICAL_INVENTORY.find((i) => i.id === c.rawChemId) ||
        CHEMICAL_INVENTORY.find((i) => i.id === c.chemId);
      netChemGrams += c.volumeMl * (def?.density || 1.0);
    }
  }
  return {
    tareGrams: Number(tareGrams.toFixed(2)),
    netChemGrams: Number(netChemGrams.toFixed(2)),
    grossGrams: Number((tareGrams + netChemGrams).toFixed(2)),
  };
}

export const TabletTelemetrySidebar: React.FC<{
  onCollapse: () => void;
}> = ({ onCollapse }) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { vessels, selectedVesselId } = useLab3DStore();
  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];

  const [tab, setTab] = useState<'meters' | 'notebook' | 'ai'>('meters');
  const [tared, setTared] = useState(false);
  const [phHistory, setPhHistory] = useState<PhHistoryPoint[]>([]);
  const [notes, setNotes] = useState<string>(() => {
    try {
      return localStorage.getItem('labverse_3d_notebook') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (!selectedVessel) return;
    if (selectedVessel.contents.length === 0) {
      setPhHistory([{ step: 0, volumeMl: 0, ph: 7.0, temp: selectedVessel.temperature }]);
      return;
    }
    setPhHistory((prev) => {
      const last = prev[prev.length - 1];
      if (
        last &&
        Math.abs(last.ph - selectedVessel.ph) < 0.02 &&
        Math.abs(last.volumeMl - selectedVessel.liquidVolumeMl) < 0.02
      ) {
        return prev;
      }
      const next = [
        ...prev.slice(-24),
        {
          step: prev.length,
          volumeMl: selectedVessel.liquidVolumeMl,
          ph: selectedVessel.ph,
          temp: selectedVessel.temperature,
        },
      ];
      return next;
    });
  }, [selectedVessel?.id, selectedVessel?.ph, selectedVessel?.liquidVolumeMl, selectedVessel?.contents.length, selectedVessel?.temperature]);

  const saveNotes = (val: string) => {
    setNotes(val);
    try {
      localStorage.setItem('labverse_3d_notebook', val);
    } catch {
      /* ignore */
    }
  };

  if (!selectedVessel) return null;
  const massInfo = computeAnalyticalBalanceGrams(selectedVessel);
  const displayedMass = tared ? massInfo.netChemGrams : massInfo.grossGrams;

  return (
    <div className="h-full flex flex-col bg-slate-900/92 backdrop-blur-xl border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden text-white">
      {/* Header + Tab Switcher (>= 44px touch height) */}
      <div className="px-2.5 py-2 border-b border-slate-800 bg-slate-950/75 flex items-center justify-between gap-1.5 shrink-0">
        <div className="grid grid-cols-3 gap-1 flex-1 bg-slate-900 p-0.5 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setTab('meters')}
            className={`min-h-[44px] px-2 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1 transition-colors ${
              tab === 'meters' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Meters' : 'Máy đo'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('notebook')}
            className={`min-h-[44px] px-2 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1 transition-colors ${
              tab === 'notebook' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Notebook' : 'Sổ Lab'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`min-h-[44px] px-2 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1 transition-colors ${
              tab === 'ai' ? 'bg-teal-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <BotMessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span>AI</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onCollapse}
          className="touch-target-44 w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0"
          title={isEn ? 'Collapse right sidebar' : 'Thu gọn bảng đo lường bên phải'}
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      {tab === 'ai' ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <Lab3DAIChatbox forceOpenMobile />
        </div>
      ) : tab === 'meters' ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* Máy đo pH & Nhiệt kế điện tử LCD */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-2xl bg-slate-950 border border-cyan-500/35 space-y-1">
              <div className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isEn ? 'pH Meter' : 'Máy đo pH'}</span>
              </div>
              <div className="text-xl font-mono font-black text-cyan-300 digital-temp-badge">
                {selectedVessel.ph.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-400 font-semibold">
                {selectedVessel.ph < 6.5
                  ? isEn
                    ? 'Acidic medium'
                    : 'Môi trường Acid'
                  : selectedVessel.ph > 7.5
                  ? isEn
                    ? 'Alkaline / Basic'
                    : 'Môi trường Kiềm'
                  : isEn
                  ? 'Neutral'
                  : 'Trung tính'}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-orange-500/35 space-y-1">
              <div className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                <span>{isEn ? 'Thermometer' : 'Nhiệt kế số'}</span>
              </div>
              <div className="text-xl font-mono font-black text-orange-300">
                {selectedVessel.temperature.toFixed(1)}°C
              </div>
              <div className="text-[10px] text-slate-400 font-semibold">
                {selectedVessel.isBoiling
                  ? isEn
                    ? 'Boiling vigorously'
                    : 'Đang sôi sục'
                  : `${selectedVessel.liquidVolumeMl.toFixed(1)} mL`}
              </div>
            </div>
          </div>

          {/* Cân phân tích điện tử 0.01g (có nút TARE >= 44px) */}
          <div className="p-3 rounded-2xl bg-slate-950 border border-emerald-500/35 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isEn ? 'Analytical Balance' : 'Cân phân tích điện tử'}</span>
              </div>
              <div className="text-xl font-mono font-black text-emerald-300 digital-lcd-text mt-0.5">
                {displayedMass.toFixed(2)} g
              </div>
              <div className="text-[10px] text-slate-400">
                {tared
                  ? isEn
                    ? `Net reagents (Tare: ${massInfo.tareGrams}g)`
                    : `Khối lượng tịnh hóa chất (Bì: ${massInfo.tareGrams}g)`
                  : isEn
                  ? `Gross = Glassware + Reagents`
                  : `Tổng cả bình + hóa chất (${massInfo.netChemGrams}g chất)`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTared((v) => !v)}
              className={`touch-target-44 px-3 py-2 rounded-xl text-xs font-black font-mono border transition-colors ${
                tared
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : 'bg-slate-800 text-emerald-300 border-emerald-500/40 hover:bg-slate-700'
              }`}
            >
              TARE
            </button>
          </div>

          {/* Đồ thị biến thiên pH / Chuẩn độ thời gian thực */}
          <LivePhCurveWidget
            history={phHistory}
            currentPh={selectedVessel.ph}
            isEn={isEn}
            onClear={() =>
              setPhHistory([
                {
                  step: 0,
                  volumeMl: selectedVessel.liquidVolumeMl,
                  ph: selectedVessel.ph,
                  temp: selectedVessel.temperature,
                },
              ])
            }
          />

          {/* Tóm tắt nhanh thứ tự phản ứng đang diễn ra */}
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
              {isEn
                ? `Reaction Sequence (${selectedVessel.detectedEquations.length})`
                : `Thứ tự phản ứng (${selectedVessel.detectedEquations.length})`}
            </div>
            {selectedVessel.detectedEquations.length === 0 ? (
              <p className="text-xs text-slate-400">
                {isEn ? 'Add reagents to observe live reactions.' : 'Cho hóa chất vào bình để ghi nhận chuỗi phản ứng.'}
              </p>
            ) : (
              <div className="space-y-1.5">
                {selectedVessel.detectedEquations.map((eq, i) => (
                  <div key={`${eq.order}_${i}`} className="p-2 rounded-xl bg-slate-900 border border-slate-800 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono font-black text-[10px]">
                        #{eq.order || i + 1}
                      </span>
                      {eq.stage && <span className="text-[10px] font-bold text-cyan-300 truncate">{eq.stage}</span>}
                    </div>
                    <div className="text-xs font-extrabold text-emerald-200 break-words">
                      <ChemFormula formula={eq.equation} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab Sổ thí nghiệm (Lab Notebook) */
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-[11px] font-black uppercase text-cyan-300">
              {isEn ? 'Current Vessel Log' : 'Nhật ký bình đang chọn'}
            </div>
            <div className="text-xs font-bold text-white">{selectedVessel.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {selectedVessel.contents.length === 0 ? (
                <span className="text-xs text-slate-400">{isEn ? 'Empty vessel' : 'Chưa có hóa chất'}</span>
              ) : (
                selectedVessel.contents.map((c, idx) => {
                  const def =
                    CHEMICAL_INVENTORY.find((i) => i.id === c.rawChemId) ||
                    CHEMICAL_INVENTORY.find((i) => i.id === c.chemId);
                  return (
                    <span
                      key={`${c.chemId}_${idx}`}
                      className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-bold text-cyan-200"
                    >
                      {def?.formula || c.chemId} ({c.massGrams > 0 ? `${c.massGrams}g` : `${c.volumeMl}mL`})
                    </span>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-200">
                {isEn ? 'Student Lab Notes' : 'Ghi chép Sổ Thí Nghiệm'}
              </label>
              {notes && (
                <button
                  type="button"
                  onClick={() => saveNotes('')}
                  className="text-[11px] text-rose-300 hover:text-rose-200 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{isEn ? 'Clear' : 'Xóa'}</span>
                </button>
              )}
            </div>
            <textarea
              rows={8}
              value={notes}
              onChange={(e) => saveNotes(e.target.value)}
              placeholder={
                isEn
                  ? 'Record observations, meniscus volume V_eq, precipitate colors, and conclusions...'
                  : 'Ghi chép hiện tượng màu sắc, kết tủa, thể tích đọc tại mặt khum V_tđ và kết luận...'
              }
              className="w-full p-3 rounded-2xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>
      )}
    </div>
  );
};
