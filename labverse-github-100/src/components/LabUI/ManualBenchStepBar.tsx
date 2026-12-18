// src/components/LabUI/ManualBenchStepBar.tsx
// Thanh hướng dẫn & điều khiển tương tác từng bước (Step 1: Đặt lên bàn -> Step 2: Mở nắp -> Step 3: Kéo thả vào bình)
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Lock,
  LockOpen,
  Undo2,
  Minus,
  Plus,
  Hand,
  FlaskConical,
  X,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { useLab3DStore } from '../../store/lab3DStore';
import { getOrCreateReagentMeta } from '../Lab3D/environment/shelfLayout';

export const ManualBenchStepBar: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');

  const {
    interactionMode,
    benchReagents,
    selectedReagentId,
    vessels,
    selectedVesselId,
    activeDrag,
    addingState,
    manualStepFeedback,
    selectBenchReagent,
    toggleReagentCap,
    updateBenchReagentDose,
    dispenseBenchReagentToVessel,
    removeBenchReagent,
    clearBenchReagents,
    clearManualStepFeedback,
  } = useLab3DStore();

  if (interactionMode !== 'manual') return null;

  const activeReagent =
    benchReagents.find((r) => r.id === selectedReagentId) ||
    benchReagents[benchReagents.length - 1] ||
    null;
  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];
  const activeMeta = activeReagent ? getOrCreateReagentMeta(activeReagent.chemId) : null;
  const isSolid = Boolean(activeReagent?.massGrams && activeReagent.massGrams > 0);
  const isDispensingThis = Boolean(activeReagent && addingState?.fromBenchReagentId === activeReagent.id);

  const adjustDose = (delta: number) => {
    if (!activeReagent) return;
    if (isSolid) {
      const curr = activeReagent.massGrams ?? 2;
      const step = curr < 1 ? 0.2 : 0.5;
      const next = Number(Math.max(0.2, Math.min(20, curr + delta * step)).toFixed(1));
      updateBenchReagentDose(activeReagent.id, { massGrams: next });
    } else {
      const curr = activeReagent.volumeMl ?? 30;
      const step = curr <= 10 ? 2 : 10;
      const next = Math.max(1, Math.min(200, curr + delta * step));
      updateBenchReagentDose(activeReagent.id, { volumeMl: next });
    }
  };

  return (
    <>
      {/* Thông báo trạng thái từng bước nhỏ gọn ở phía trên giữa khung 3D */}
      {manualStepFeedback && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 max-w-[92%] sm:max-w-lg pointer-events-auto">
          <div
            className={`px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-xl text-xs font-bold flex items-center gap-2 ${
              manualStepFeedback.type === 'warning'
                ? 'bg-amber-950/92 border-amber-400/70 text-amber-100'
                : manualStepFeedback.type === 'success'
                ? 'bg-emerald-950/92 border-emerald-400/70 text-emerald-100'
                : 'bg-slate-950/90 border-cyan-400/60 text-cyan-100'
            }`}
          >
            <span className="leading-snug">
              {isEn ? manualStepFeedback.messageEn : manualStepFeedback.messageVi}
            </span>
            <button
              type="button"
              onClick={clearManualStepFeedback}
              className="p-0.5 rounded hover:bg-white/10 shrink-0"
              aria-label="Close hint"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Thanh tương tác từng bước dưới đáy khung 3D (trên mobile ẩn gợi ý khi chưa có chai để giữ rộng màn hình 3D, khi có chai nằm gọn phía trên cụm nút góc nhìn) */}
      <div className="absolute bottom-14 sm:bottom-3 left-2.5 right-2.5 sm:right-64 z-20 flex flex-col items-start pointer-events-none">
        {benchReagents.length === 0 ? (
          <div className="hidden md:flex pointer-events-auto px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-700/80 backdrop-blur-md text-[11px] text-slate-200 shadow-lg items-center gap-2 max-w-full">
            <Hand className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">
              {isEn
                ? 'Step 1: Pick a chemical from the Cabinet (or tap any bottle on the 3D shelf) to place it on the bench.'
                : 'Bước 1: Chọn hóa chất ở Kho bên trái (hoặc chạm chai trên kệ 3D) để đặt lên bàn tự thao tác.'}
            </span>
          </div>
        ) : (
          activeReagent &&
          activeMeta && (
            <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-slate-950/88 border border-slate-700/90 backdrop-blur-md shadow-2xl px-2.5 py-2 space-y-1.5">
              {/* Hàng 1: Tiến trình 3 bước + danh sách chai đang ở trên bàn */}
              <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1 text-[10px] font-extrabold shrink-0">
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {isEn ? '1. On Bench' : '1. Trên bàn'}
                  </span>
                  <span className="text-slate-500">→</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md border flex items-center gap-1 ${
                      activeReagent.isUncapped
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/25 text-amber-200 border-amber-400/70 animate-pulse'
                    }`}
                  >
                    {activeReagent.isUncapped ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {isEn ? '2. Uncap' : '2. Mở nắp'}
                  </span>
                  <span className="text-slate-500">→</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md border flex items-center gap-1 ${
                      activeDrag?.kind === 'reagent' && activeDrag.id === activeReagent.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : activeReagent.isUncapped
                        ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/70 animate-pulse'
                        : 'bg-slate-800/80 text-slate-400 border-slate-700'
                    }`}
                  >
                    <Hand className="w-3 h-3" />
                    {isEn ? '3. Drag & Drop' : '3. Kéo thả vào bình'}
                  </span>
                </div>

                {/* Các chai đang đặt trên bàn */}
                <div className="flex items-center gap-1 shrink-0">
                  {benchReagents.map((r) => {
                    const m = getOrCreateReagentMeta(r.chemId);
                    const isAct = r.id === activeReagent.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => selectBenchReagent(r.id)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border whitespace-nowrap transition-colors ${
                          isAct
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                            : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700'
                        }`}
                        title={isEn ? m.chem.name.en : m.chem.name.vi}
                      >
                        {r.isUncapped ? '🔓' : '🔒'} {m.chem.formula}
                      </button>
                    );
                  })}
                  {benchReagents.length >= 2 && (
                    <button
                      type="button"
                      onClick={clearBenchReagents}
                      className="p-1 rounded-lg bg-slate-800 hover:bg-rose-900/80 text-slate-300 hover:text-rose-200 border border-slate-700"
                      title={isEn ? 'Return all bottles to shelf' : 'Cất tất cả chai về kệ'}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Hàng 2: Thao tác nhanh cho chai đang chọn (Chỉnh liều, Mở/Đậy nắp, Rót nhanh, Cất kệ) */}
              <div className="flex items-center justify-between gap-1.5 flex-wrap sm:flex-nowrap">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                    style={{ backgroundColor: activeMeta.fillColor }}
                  />
                  <span className="text-xs font-extrabold text-white truncate max-w-[140px] sm:max-w-[180px]">
                    {isEn ? activeMeta.chem.name.en : activeMeta.chem.name.vi}
                  </span>

                  {/* Bộ chỉnh liều từng bước (>= 44px touch height) */}
                  <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustDose(-1)}
                      className="min-h-[44px] min-w-[38px] px-2 hover:bg-slate-800 text-slate-200 flex items-center justify-center"
                      title={isEn ? 'Decrease dose' : 'Giảm lượng'}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-[11px] font-mono font-bold text-cyan-300 whitespace-nowrap">
                      {isSolid
                        ? `${activeReagent.massGrams}g`
                        : `${activeReagent.volumeMl ?? 30} mL`}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustDose(1)}
                      className="min-h-[44px] min-w-[38px] px-2 hover:bg-slate-800 text-slate-200 flex items-center justify-center"
                      title={isEn ? 'Increase dose' : 'Tăng lượng'}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={isDispensingThis}
                    onClick={() => toggleReagentCap(activeReagent.id)}
                    className={`touch-target-44 px-3 py-2 rounded-xl text-[11px] font-extrabold flex items-center gap-1 transition-all disabled:opacity-50 ${
                      activeReagent.isUncapped
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-500/20'
                    }`}
                  >
                    {activeReagent.isUncapped ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Recap' : 'Đậy nắp'}</span>
                      </>
                    ) : (
                      <>
                        <LockOpen className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Uncap' : 'Mở nắp'}</span>
                      </>
                    )}
                  </button>

                  {activeReagent.isUncapped && selectedVessel && !selectedVessel.isShattered && (
                    <button
                      type="button"
                      disabled={isDispensingThis}
                      onClick={() =>
                        dispenseBenchReagentToVessel(activeReagent.id, selectedVessel.id)
                      }
                      className="touch-target-44 px-3 py-2 rounded-xl text-[11px] font-extrabold bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center gap-1 shadow-md shadow-emerald-500/20 disabled:opacity-50"
                      title={
                        isEn
                          ? 'Or drag & drop the 3D bottle directly over any vessel'
                          : 'Hoặc kéo thả trực tiếp chai 3D lên miệng bình'
                      }
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>
                        {isEn
                          ? `Add → ${selectedVessel.label.split('(')[0].trim()}`
                          : `Cho vào ${selectedVessel.label.split('(')[0].trim()}`}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isDispensingThis}
                    onClick={() => removeBenchReagent(activeReagent.id)}
                    className="touch-target-44 px-2.5 py-2 rounded-xl text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center gap-1 disabled:opacity-50"
                    title={isEn ? 'Return bottle to wall shelf' : 'Cất chai về kệ'}
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isEn ? 'Shelf' : 'Cất kệ'}</span>
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </>
  );
};
