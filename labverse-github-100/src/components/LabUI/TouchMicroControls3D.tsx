// src/components/LabUI/TouchMicroControls3D.tsx
// Bộ điều khiển cảm ứng vi mô (Touch-First Micro-Controls) đạt chuẩn Apple HIG (>= 44x44px):
// 1. Thanh trượt nổi cạnh trái điều chỉnh góc nghiêng rót chất lỏng (0° – 65°) thay cho cuộn chuột
// 2. Cụm 3 nút chạm trực tiếp cho Buret chuẩn độ: [Khóa] · [Nhỏ từng giọt (1 tap = 1 giọt)] · [Chảy dòng]
// 3. Chế độ góc nhìn "Đọc mặt khum (Meniscus)" kèm thanh trượt nâng/hạ cao độ camera bằng ngón cái
// 4. Bảng tra cứu Nhãn hóa chất GHS & Thông số bình mở bằng thao tác Chạm (Tap / nút i) thay cho Hover
// 5. Gợi ý nhẹ xoay ngang màn hình điện thoại khi bố trí nhiều dụng cụ cùng lúc
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Eye,
  Info,
  X,
  Droplets,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Smartphone,
  ArrowRightLeft,
} from 'lucide-react';
import { useLab3DStore } from '../../store/lab3DStore';
import { CHEMICAL_INVENTORY } from '../../data/virtualLabData';
import { ChemFormula } from '../common/ChemFormula';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';

const GHS_BADGE_MAP: Record<string, { code: string; icon: string; tone: string; en: string }> = {
  'Dễ cháy': { code: 'GHS02', icon: '🔥', tone: 'bg-orange-950/90 border-orange-400/60 text-orange-200', en: 'Flammable' },
  'Nguy hiểm nước': { code: 'GHS02/05', icon: '💥', tone: 'bg-rose-950/90 border-rose-400/60 text-rose-200', en: 'Water-reactive' },
  'Độc hại': { code: 'GHS06', icon: '☠️', tone: 'bg-purple-950/90 border-purple-400/60 text-purple-200', en: 'Acute Toxicity' },
  'Acid ăn mòn': { code: 'GHS05', icon: '🧪', tone: 'bg-amber-950/90 border-amber-400/60 text-amber-200', en: 'Corrosive Acid' },
  'Kiềm mạnh': { code: 'GHS05', icon: '⚗️', tone: 'bg-teal-950/90 border-teal-400/60 text-teal-200', en: 'Corrosive Alkali' },
  'Oxi hóa mạnh': { code: 'GHS03', icon: '⚡', tone: 'bg-yellow-950/90 border-yellow-400/60 text-yellow-200', en: 'Oxidizer' },
  'Hữu cơ': { code: 'GHS07', icon: '🌿', tone: 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200', en: 'Organic Reagent' },
};

interface TouchMicroControls3DProps {
  isMeniscusMode: boolean;
  onToggleMeniscusMode: () => void;
  meniscusOffsetY: number;
  onChangeMeniscusOffsetY: (val: number) => void;
}

export const TouchMicroControls3D: React.FC<TouchMicroControls3DProps> = ({
  isMeniscusMode,
  onToggleMeniscusMode,
  meniscusOffsetY,
  onChangeMeniscusOffsetY,
}) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const perf = useDevicePerformance();

  const {
    vessels,
    selectedVesselId,
    benchReagents,
    selectedReagentId,
    interactionMode,
    pouringState,
    isPpeEquipped,
    togglePpeEquipped,
    isInspectorOpen,
    setIsInspectorOpen,
    setVesselTiltAngle,
    pourBetweenVessels,
    titrateFromBurette,
    fillBuretteStandard,
    resetBuretteCounter,
  } = useLab3DStore();

  const [buretteStreamActive, setBuretteStreamActive] = useState(false);
  const [dismissedLandscapeHint, setDismissedLandscapeHint] = useState(false);
  const [showTiltDrawer, setShowTiltDrawer] = useState(false);

  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];
  const otherVessel = vessels.find((v) => v.id !== selectedVessel?.id && v.kind !== 'burette' && !v.isShattered);
  const buretteVessel = vessels.find((v) => v.kind === 'burette');
  const activeBenchReagent =
    benchReagents.find((r) => r.id === selectedReagentId) || benchReagents[benchReagents.length - 1] || null;

  // Dòng chảy liên tục từ Buret khi bấm "Chảy dòng"
  useEffect(() => {
    if (!buretteStreamActive || !buretteVessel || buretteVessel.liquidVolumeMl <= 0) {
      if (buretteStreamActive) setBuretteStreamActive(false);
      return;
    }
    const timer = window.setInterval(() => {
      titrateFromBurette(0.15);
    }, 220);
    return () => window.clearInterval(timer);
  }, [buretteStreamActive, buretteVessel, titrateFromBurette]);

  const canTiltVessel =
    interactionMode === 'manual' &&
    Boolean(selectedVessel) &&
    selectedVessel.liquidVolumeMl > 0 &&
    selectedVessel.kind !== 'burette' &&
    selectedVessel.kind !== 'separatory_funnel' &&
    !selectedVessel.isShattered &&
    !pouringState;

  const tiltDegrees = selectedVessel ? Math.round((Math.abs(selectedVessel.tiltAngle || 0) * 180) / Math.PI) : 0;

  const handleTiltDegChange = (deg: number) => {
    if (!selectedVessel) return;
    const rad = -Number(((deg * Math.PI) / 180).toFixed(3));
    setVesselTiltAngle(selectedVessel.id, rad);
  };

  return (
    <>
      {/* 1. Gợi ý nhẹ xoay ngang điện thoại khi có nhiều dụng cụ trên bàn (>= 3 dụng cụ) */}
      {perf.isMobile && perf.isPortrait && vessels.length >= 3 && !dismissedLandscapeHint && (
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-30 max-w-[92vw] pointer-events-auto">
          <div className="px-3 py-2 rounded-2xl bg-slate-950/90 border border-amber-400/50 backdrop-blur-md text-amber-100 text-[11px] font-bold shadow-xl flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-amber-300 rotate-90 shrink-0" />
            <span>
              {isEn
                ? `Tip: Rotate phone to Landscape to view all ${vessels.length} vessels side-by-side.`
                : `Mẹo: Xoay ngang điện thoại để quan sát rộng rãi cả ${vessels.length} dụng cụ cùng lúc.`}
            </span>
            <button
              type="button"
              onClick={() => setDismissedLandscapeHint(true)}
              className="touch-target-44 -my-1.5 -mr-1.5 flex items-center justify-center text-slate-300 hover:text-white"
              aria-label="Dismiss hint"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Thanh trượt nổi cạnh trái: Điều chỉnh góc nghiêng rót chất lỏng (0° – 65°) thay cho cuộn chuột */}
      {canTiltVessel && selectedVessel && (
        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-start gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setShowTiltDrawer((v) => !v)}
            className={`touch-target-44 px-3 py-2 rounded-2xl border backdrop-blur-md shadow-xl text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 ${
              showTiltDrawer || tiltDegrees > 0
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-950/88 text-cyan-200 border-cyan-500/45'
            }`}
          >
            <span>🫗</span>
            <span>{tiltDegrees > 0 ? `${tiltDegrees}°` : isEn ? 'Tilt' : 'Nghiêng'}</span>
          </button>

          {(showTiltDrawer || tiltDegrees > 0) && (
            <div className="p-3 rounded-2xl bg-slate-950/92 border border-cyan-500/45 backdrop-blur-md shadow-2xl space-y-2.5 w-44">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-cyan-200">
                <span>{isEn ? 'Pour Tilt Angle' : 'Góc nghiêng bình'}</span>
                <span className="font-mono text-amber-300">{tiltDegrees}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={65}
                step={1}
                value={tiltDegrees}
                onChange={(e) => handleTiltDegChange(Number(e.target.value))}
                className="w-full h-7 accent-cyan-400 cursor-pointer"
                aria-label={isEn ? 'Vessel tilt angle' : 'Thanh trượt góc nghiêng rót chất lỏng'}
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleTiltDegChange(0)}
                  className="touch-target-44 flex-1 px-2 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>0°</span>
                </button>
                {otherVessel && (
                  <button
                    type="button"
                    onClick={() => {
                      handleTiltDegChange(0);
                      pourBetweenVessels(selectedVessel.id, otherVessel.id);
                    }}
                    className="touch-target-44 flex-1 px-2 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 shadow"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Pour' : 'Rót'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Cụm phải: Nút nhanh "Đọc mặt khum (Meniscus)" + Thanh trượt nâng/hạ cao độ camera bằng ngón cái + Nút thông tin GHS (i) */}
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleMeniscusMode}
          className={`touch-target-44 px-3 py-2 rounded-2xl border backdrop-blur-md shadow-xl text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 ${
            isMeniscusMode
              ? 'bg-amber-400 text-slate-950 border-amber-200'
              : 'bg-slate-950/88 text-amber-200 border-amber-500/45 hover:bg-slate-900'
          }`}
          title={isEn ? 'Align camera horizontally to read meniscus' : 'Đưa camera ngang tầm mắt đọc mặt khum chất lỏng'}
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{isEn ? 'Meniscus' : 'Mặt khum'}</span>
        </button>

        {isMeniscusMode && (
          <div className="p-3 rounded-2xl bg-slate-950/92 border border-amber-400/55 backdrop-blur-md shadow-2xl flex flex-col items-center gap-2 w-16">
            <span className="text-[10px] font-black text-amber-300 uppercase text-center leading-tight">
              {isEn ? 'Eye Y' : 'Cao độ'}
            </span>
            <div className="h-32 flex items-center justify-center">
              <input
                type="range"
                min={-0.35}
                max={0.55}
                step={0.01}
                value={meniscusOffsetY}
                onChange={(e) => onChangeMeniscusOffsetY(Number(e.target.value))}
                style={{
                  writingMode: 'vertical-lr',
                  direction: 'rtl',
                }}
                className="h-28 w-8 accent-amber-400 cursor-pointer"
                aria-label={isEn ? 'Camera meniscus height' : 'Thanh trượt nâng hạ cao độ camera đọc mặt khum'}
              />
            </div>
            <button
              type="button"
              onClick={() => onChangeMeniscusOffsetY(0)}
              className="touch-target-44 w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-extrabold text-amber-200 flex items-center justify-center"
              title={isEn ? 'Center on meniscus' : 'Chuẩn tâm mặt khum'}
            >
              0.0
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsInspectorOpen(!isInspectorOpen)}
          className={`touch-target-44 px-3 py-2 rounded-2xl border backdrop-blur-md shadow-xl text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 ${
            isInspectorOpen
              ? 'bg-cyan-400 text-slate-950 border-cyan-200'
              : 'bg-slate-950/88 text-cyan-200 border-slate-700 hover:border-cyan-400/60'
          }`}
          title={isEn ? 'Inspect GHS Hazard Labels & Vessel Telemetry' : 'Chạm xem Nhãn GHS hóa chất & Thông số bình'}
        >
          <Info className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{isEn ? 'GHS / Info' : 'Nhãn GHS'}</span>
        </button>
      </div>

      {/* 4. Cụm 3 nút chạm trực tiếp lớn (>= 44x44px) cho Buret chuẩn độ: [Khóa] · [Nhỏ từng giọt] · [Chảy dòng] */}
      {buretteVessel && interactionMode === 'manual' && (
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 max-w-[96vw] pointer-events-auto">
          <div className="px-2.5 py-2 rounded-2xl bg-slate-950/92 border border-cyan-400/55 backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-center gap-1.5">
            {buretteVessel.liquidVolumeMl <= 0 ? (
              <>
                <span className="text-[11px] font-black text-cyan-300 px-1.5">🧪 Buret:</span>
                <button
                  type="button"
                  onClick={() => fillBuretteStandard('naoh_1m', 0.1)}
                  className="touch-target-44 px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
                >
                  + NaOH 0.1M
                </button>
                <button
                  type="button"
                  onClick={() => fillBuretteStandard('kmno4', 0.05)}
                  className="touch-target-44 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs"
                >
                  + KMnO₄ 0.05M
                </button>
              </>
            ) : (
              <>
                {/* Nút 1: Khóa van */}
                <button
                  type="button"
                  onClick={() => setBuretteStreamActive(false)}
                  className={`touch-target-44 px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 border transition-all active:scale-95 ${
                    !buretteStreamActive
                      ? 'bg-rose-600 text-white border-rose-300 shadow-md'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Lock' : 'Khóa'}</span>
                </button>

                {/* Nút 2: Nhỏ từng giọt (1 tap = 1 giọt = 0.05 mL) */}
                <button
                  type="button"
                  onClick={() => {
                    setBuretteStreamActive(false);
                    titrateFromBurette(0.05);
                  }}
                  className="touch-target-44 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 border border-emerald-200 shadow-md active:scale-95"
                >
                  <Droplets className="w-4 h-4" />
                  <span>{isEn ? '1 Drop (0.05 mL)' : 'Nhỏ từng giọt'}</span>
                </button>

                {/* Nút 3: Chảy dòng */}
                <button
                  type="button"
                  onClick={() => setBuretteStreamActive((v) => !v)}
                  className={`touch-target-44 px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 border transition-all active:scale-95 ${
                    buretteStreamActive
                      ? 'bg-amber-400 text-slate-950 border-amber-200 animate-pulse shadow-md'
                      : 'bg-slate-800 text-amber-200 border-amber-500/45 hover:bg-slate-700'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Stream' : 'Chảy dòng'}</span>
                </button>

                <div className="px-2 py-1 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] text-cyan-300 font-black flex items-center gap-1.5">
                  <span>{(buretteVessel.buretteDispensedMl || 0).toFixed(2)} mL</span>
                  {(buretteVessel.buretteDispensedMl || 0) > 0 && (
                    <button
                      type="button"
                      onClick={resetBuretteCounter}
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 hover:text-white"
                    >
                      0
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 5. Popover / Bottom-Card tra cứu Nhãn GHS & Thông số bình bằng thao tác Chạm (Tap) */}
      {isInspectorOpen && selectedVessel && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setIsInspectorOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[82dvh] overflow-y-auto rounded-3xl bg-slate-950 border border-cyan-500/45 shadow-2xl p-4 space-y-3.5 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-cyan-300">
                  {isEn ? 'GHS Safety Labels & Vessel Telemetry' : 'Nhãn An Toàn GHS & Thông Số Bình Đang Chọn'}
                </div>
                <div className="text-sm font-extrabold text-white mt-0.5">{selectedVessel.label}</div>
              </div>
              <button
                type="button"
                onClick={() => setIsInspectorOpen(false)}
                className="touch-target-44 w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Trạng thái trang bị bảo hộ PPE */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {isPpeEquipped ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                )}
                <div>
                  <div className="text-xs font-extrabold text-white">
                    {isPpeEquipped
                      ? isEn
                        ? 'PPE Equipped: Goggles · Lab Coat · Nitrile Gloves'
                        : 'Đã trang bị PPE: Kính bảo hộ · Áo Blouse · Găng Nitrile'
                      : isEn
                      ? 'PPE Warning: Protective gear is currently OFF!'
                      : 'Cảnh báo PPE: Chưa bật kính bảo hộ & găng tay!'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {isEn ? 'Tap to toggle PPE state' : 'Chạm để bật/tắt trạng thái bảo hộ cá nhân'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={togglePpeEquipped}
                className={`touch-target-44 px-3 py-2 rounded-xl text-xs font-extrabold border ${
                  isPpeEquipped
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-amber-500 text-slate-950 border-amber-300'
                }`}
              >
                {isPpeEquipped ? 'PPE: ON' : 'PPE: OFF'}
              </button>
            </div>

            {/* Thông số vật lý thực của bình */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-bold">{isEn ? 'Volume' : 'Thể tích lỏng'}</div>
                <div className="text-sm font-mono font-black text-cyan-300">
                  {selectedVessel.liquidVolumeMl.toFixed(2)} mL
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-bold">pH</div>
                <div className="text-sm font-mono font-black text-emerald-300">{selectedVessel.ph.toFixed(2)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-bold">{isEn ? 'Temperature' : 'Nhiệt độ'}</div>
                <div className="text-sm font-mono font-black text-orange-300">{selectedVessel.temperature}°C</div>
              </div>
            </div>

            {/* Chai hóa chất đang chọn trên bàn (nếu có) */}
            {activeBenchReagent && (() => {
              const def = CHEMICAL_INVENTORY.find((c) => c.id === activeBenchReagent.chemId);
              if (!def) return null;
              const ghs = def.hazardBadge ? GHS_BADGE_MAP[def.hazardBadge] : null;
              return (
                <div className="p-3 rounded-2xl bg-cyan-950/35 border border-cyan-500/40 space-y-1.5">
                  <div className="text-[10px] font-black uppercase text-cyan-300">
                    {isEn ? 'Selected Bottle on Bench' : 'Chai hóa chất đang chọn trên bàn'}
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-white">
                      {isEn ? def.name.en : def.name.vi} (<ChemFormula formula={def.formula} />)
                    </span>
                    {ghs && (
                      <span className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold ${ghs.tone}`}>
                        {ghs.icon} {ghs.code} · {isEn ? ghs.en : def.hazardBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isEn ? def.description.en : def.description.vi}
                  </p>
                </div>
              );
            })()}

            {/* Danh sách hóa chất & nhãn GHS hiện có trong bình */}
            <div className="space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                {isEn ? 'Reagents & GHS Hazards in Vessel' : 'Hóa chất & Cảnh báo GHS trong bình'}
              </div>
              {selectedVessel.contents.length === 0 ? (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
                  {isEn ? 'Vessel is currently empty.' : 'Bình hiện đang rỗng, chưa nạp hóa chất.'}
                </div>
              ) : (
                selectedVessel.contents.map((item, idx) => {
                  const def =
                    CHEMICAL_INVENTORY.find((c) => c.id === item.rawChemId) ||
                    CHEMICAL_INVENTORY.find((c) => c.id === item.chemId);
                  const ghs = def?.hazardBadge ? GHS_BADGE_MAP[def.hazardBadge] : null;
                  const qty =
                    item.massGrams > 0
                      ? `${item.massGrams} g (${item.solidForm || 'viên'})`
                      : `${item.volumeMl} mL (${item.molarity} M)`;
                  return (
                    <div
                      key={`${item.chemId}_${idx}`}
                      className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-white">
                          {def ? (isEn ? def.name.en : def.name.vi) : item.chemId} ·{' '}
                          <span className="text-cyan-300 font-mono">{qty}</span>
                        </span>
                        {ghs && (
                          <span className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-extrabold ${ghs.tone}`}>
                            {ghs.icon} {ghs.code} · {isEn ? ghs.en : def?.hazardBadge}
                          </span>
                        )}
                      </div>
                      {def && (
                        <p className="text-[11px] text-slate-400 leading-snug">
                          {isEn ? def.description.en : def.description.vi}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
