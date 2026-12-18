// src/components/LabUI/MobileLabBottomSheet.tsx
// Ngăn kéo trượt từ đáy lên (Draggable & Collapsible Bottom Sheet) dành riêng cho Điện thoại (< 768px):
// - Khi thu gọn (peek bar ~58px): Không gian 3D chiếm 80–86% màn hình!
// - Gộp trọn bộ: Kho Hóa chất & Dụng cụ, Sổ thí nghiệm (Lab Notebook & Thứ tự PTHH), Biểu đồ pH & Cân phân tích, và Trợ lý AI.
// - Mọi nút chạm đều đạt chuẩn >= 44x44px (Apple HIG) + hỗ trợ vuốt thanh kéo PointerEvents mượt mà.
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  BookOpen,
  Activity,
  BotMessageSquare,
  ChevronUp,
  ChevronDown,
  Scale,
  Droplets,
  Thermometer,
} from 'lucide-react';
import { useLab3DStore } from '../../store/lab3DStore';
import { ChemicalInventoryPanel } from './ChemicalInventoryPanel';
import { Lab3DAIChatbox } from '../AIChatbox/Lab3DAIChatbox';
import {
  computeAnalyticalBalanceGrams,
  LivePhCurveWidget,
  PhHistoryPoint,
} from './TabletTelemetrySidebar';
import { CHEMICAL_INVENTORY } from '../../data/virtualLabData';
import { ChemFormula } from '../common/ChemFormula';

export type MobileSheetSnap = 'collapsed' | 'half' | 'full';
export type MobileSheetTab = 'chemicals' | 'notebook' | 'chart' | 'ai';

export const MobileLabBottomSheet: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { vessels, selectedVesselId, setIsAiChatOpen } = useLab3DStore();
  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];

  const [snap, setSnap] = useState<MobileSheetSnap>('collapsed');
  const [activeTab, setActiveTab] = useState<MobileSheetTab>('chemicals');
  const [tared, setTared] = useState(false);
  const [phHistory, setPhHistory] = useState<PhHistoryPoint[]>([]);
  const [notes, setNotes] = useState<string>(() => {
    try {
      return localStorage.getItem('labverse_3d_notebook') || '';
    } catch {
      return '';
    }
  });

  const dragStartYRef = useRef<number | null>(null);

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
      return [
        ...prev.slice(-24),
        {
          step: prev.length,
          volumeMl: selectedVessel.liquidVolumeMl,
          ph: selectedVessel.ph,
          temp: selectedVessel.temperature,
        },
      ];
    });
  }, [selectedVessel?.id, selectedVessel?.ph, selectedVessel?.liquidVolumeMl, selectedVessel?.contents.length, selectedVessel?.temperature]);

  const handleSelectTab = (tab: MobileSheetTab) => {
    if (tab === 'ai') {
      setIsAiChatOpen(true);
    }
    if (activeTab === tab && snap !== 'collapsed') {
      setSnap('collapsed');
      return;
    }
    setActiveTab(tab);
    if (snap === 'collapsed') {
      setSnap(tab === 'chemicals' || tab === 'ai' ? 'full' : 'half');
    }
  };

  const handleHandlePointerDown = (e: React.PointerEvent) => {
    dragStartYRef.current = e.clientY;
  };

  const handleHandlePointerUp = (e: React.PointerEvent) => {
    if (dragStartYRef.current === null) return;
    const dy = e.clientY - dragStartYRef.current;
    dragStartYRef.current = null;
    if (dy < -28) {
      setSnap((prev) => (prev === 'collapsed' ? 'half' : 'full'));
    } else if (dy > 28) {
      setSnap((prev) => (prev === 'full' ? 'half' : 'collapsed'));
    } else {
      setSnap((prev) => (prev === 'collapsed' ? 'half' : prev === 'half' ? 'full' : 'collapsed'));
    }
  };

  const chemCount = selectedVessel?.contents.length || 0;
  const eqCount = selectedVessel?.detectedEquations.length || 0;
  const massInfo = selectedVessel
    ? computeAnalyticalBalanceGrams(selectedVessel)
    : { tareGrams: 95, netChemGrams: 0, grossGrams: 95 };

  const heightClass =
    snap === 'full'
      ? 'h-[80dvh]'
      : snap === 'half'
      ? 'h-[48dvh]'
      : 'h-auto';

  return (
    <div
      className={`md:hidden fixed inset-x-0 bottom-0 z-40 flex flex-col bg-slate-950/96 backdrop-blur-xl border-t border-slate-700/90 rounded-t-3xl shadow-2xl transition-all duration-250 ease-out pb-safe ${heightClass}`}
    >
      {/* Thanh nắm kéo trượt (Drag Handle Pill) + nút thu gọn nhanh */}
      <div
        onPointerDown={handleHandlePointerDown}
        onPointerUp={handleHandlePointerUp}
        className="w-full pt-2 pb-1 px-4 flex items-center justify-between cursor-grab active:cursor-grabbing select-none touch-none shrink-0"
      >
        <span className="text-[10px] font-mono font-bold text-slate-400">
          {selectedVessel ? `pH ${selectedVessel.ph} · ${selectedVessel.temperature}°C` : 'Lab 3D'}
        </span>
        <div className="w-11 h-1.5 rounded-full bg-slate-600" />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSnap((prev) => (prev === 'collapsed' ? 'half' : 'collapsed'));
          }}
          className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold flex items-center gap-0.5"
        >
          {snap === 'collapsed' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{snap === 'collapsed' ? (isEn ? 'Open' : 'Mở') : (isEn ? 'Hide' : 'Thu gọn')}</span>
        </button>
      </div>

      {/* Thanh 4 tab chính (>= 44x44px chuẩn Apple HIG) */}
      <div className="grid grid-cols-4 gap-1 px-2 pb-1.5 shrink-0">
        <button
          type="button"
          onClick={() => handleSelectTab('chemicals')}
          className={`touch-target-44 py-2 px-1.5 rounded-2xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all active:scale-95 ${
            snap !== 'collapsed' && activeTab === 'chemicals'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-800'
          }`}
        >
          <FlaskConical className="w-4 h-4 shrink-0" />
          <span className="truncate">{isEn ? 'Reagents' : 'Kho & Đồ'}</span>
          {chemCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-cyan-400/25 text-[10px] font-black">
              {chemCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('notebook')}
          className={`touch-target-44 py-2 px-1.5 rounded-2xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all active:scale-95 ${
            snap !== 'collapsed' && activeTab === 'notebook'
              ? 'bg-emerald-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="truncate">{isEn ? 'Notebook' : 'Sổ Lab'}</span>
          {eqCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-400/25 text-[10px] font-black">
              {eqCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('chart')}
          className={`touch-target-44 py-2 px-1.5 rounded-2xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all active:scale-95 ${
            snap !== 'collapsed' && activeTab === 'chart'
              ? 'bg-amber-400 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-800'
          }`}
        >
          <Activity className="w-4 h-4 shrink-0" />
          <span className="truncate">{isEn ? 'pH Chart' : 'Đo & pH'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('ai')}
          className={`touch-target-44 py-2 px-1.5 rounded-2xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all active:scale-95 ${
            snap !== 'collapsed' && activeTab === 'ai'
              ? 'bg-teal-400 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-800'
          }`}
        >
          <BotMessageSquare className="w-4 h-4 shrink-0" />
          <span className="truncate">AI</span>
        </button>
      </div>

      {/* Nội dung ngăn kéo khi mở (half / full) */}
      {snap !== 'collapsed' && (
        <div className="flex-1 min-h-0 overflow-hidden border-t border-slate-800">
          {activeTab === 'chemicals' && (
            <ChemicalInventoryPanel onActionDone={() => setSnap('collapsed')} />
          )}

          {activeTab === 'ai' && (
            <Lab3DAIChatbox forceOpenMobile onMobileClose={() => setSnap('collapsed')} />
          )}

          {activeTab === 'notebook' && selectedVessel && (
            <div className="h-full overflow-y-auto p-3.5 space-y-3 text-white">
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-[11px] font-black uppercase text-emerald-300">
                  {isEn
                    ? `Ordered Reaction Sequence (${selectedVessel.detectedEquations.length})`
                    : `Thứ tự phản ứng hóa học (${selectedVessel.detectedEquations.length} bước)`}
                </div>
                {selectedVessel.detectedEquations.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    {isEn ? 'No reaction yet — dispense chemicals on the 3D bench.' : 'Chưa có phản ứng — hãy cho hóa chất vào bình trên bàn 3D.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedVessel.detectedEquations.map((eq, idx) => (
                      <div key={`${eq.order}_${idx}`} className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-black text-[10px]">
                            #{eq.order || idx + 1}
                          </span>
                          {eq.stage && (
                            <span className="text-[10px] font-extrabold text-cyan-300">{eq.stage}</span>
                          )}
                        </div>
                        <div className="text-xs font-extrabold text-emerald-200 break-words">
                          <ChemFormula formula={eq.equation} />
                        </div>
                        <div className="text-[11px] text-slate-300">{eq.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="text-[11px] font-black uppercase text-cyan-300">
                  {isEn ? 'Substances in Vessel' : 'Các chất hiện có trong bình'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedVessel.contents.length === 0 ? (
                    <span className="text-xs text-slate-400">{isEn ? 'Vessel empty' : 'Bình đang rỗng'}</span>
                  ) : (
                    selectedVessel.contents.map((c, i) => {
                      const def =
                        CHEMICAL_INVENTORY.find((d) => d.id === c.rawChemId) ||
                        CHEMICAL_INVENTORY.find((d) => d.id === c.chemId);
                      return (
                        <span
                          key={`${c.chemId}_${i}`}
                          className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-cyan-200"
                        >
                          {def?.formula || c.chemId}: {c.massGrams > 0 ? `${c.massGrams}g` : `${c.volumeMl} mL`}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-200">
                  {isEn ? 'Quick Lab Notes' : 'Ghi chú Sổ thí nghiệm'}
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    try {
                      localStorage.setItem('labverse_3d_notebook', e.target.value);
                    } catch {
                      /* ignore */
                    }
                  }}
                  placeholder={
                    isEn
                      ? 'Write your experimental observations & equations...'
                      : 'Ghi nhanh hiện tượng, màu kết tủa/khí và nhận xét...'
                  }
                  className="w-full p-3 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {activeTab === 'chart' && selectedVessel && (
            <div className="h-full overflow-y-auto p-3.5 space-y-3 text-white">
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-2xl bg-slate-900 border border-cyan-500/35">
                  <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-cyan-400" />
                    <span>pH</span>
                  </div>
                  <div className="text-lg font-mono font-black text-cyan-300">{selectedVessel.ph.toFixed(2)}</div>
                </div>
                <div className="p-2.5 rounded-2xl bg-slate-900 border border-orange-500/35">
                  <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-orange-400" />
                    <span>°C</span>
                  </div>
                  <div className="text-lg font-mono font-black text-orange-300">
                    {selectedVessel.temperature.toFixed(1)}°
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTared((v) => !v)}
                  className="p-2.5 rounded-2xl bg-slate-900 border border-emerald-500/35 text-left"
                >
                  <div className="text-[10px] text-emerald-300 font-bold flex items-center gap-1">
                    <Scale className="w-3 h-3" />
                    <span>{tared ? 'TARE' : isEn ? 'Mass' : 'Cân'}</span>
                  </div>
                  <div className="text-base font-mono font-black text-emerald-300">
                    {(tared ? massInfo.netChemGrams : massInfo.grossGrams).toFixed(1)}g
                  </div>
                </button>
              </div>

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
            </div>
          )}
        </div>
      )}
    </div>
  );
};
