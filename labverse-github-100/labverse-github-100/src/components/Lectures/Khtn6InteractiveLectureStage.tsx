// src/components/Lectures/Khtn6InteractiveLectureStage.tsx
// Mô phỏng Bài giảng Tương tác Sinh động KHTN 6 — Chương IV (SGK Kết nối tri thức)
// Vẽ hoàn toàn bằng hệ tọa độ Vector SVG hiệu chuẩn 100% (không lệch dụng cụ) + Hướng dẫn từng bước (Step-by-Step Coach)
import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  Droplets,
  Sparkles,
  Fish,
  Filter,
  RotateCcw,
  CheckCircle2,
  Thermometer,
  Wind,
  AlertTriangle,
  Sliders,
  Clock,
  Lightbulb,
  ChevronRight,
} from 'lucide-react';
import { sound } from '../../services/soundService';

type SimTabId =
  | 'pure_vs_mix'
  | 'dissolve_evaporate'
  | 'sol_susp_emul'
  | 'solubility_factors'
  | 'gas_aquarium'
  | 'filter_mud'
  | 'separatory_funnel'
  | 'magnet_iron_sand';

interface Props {
  lessonId: 'khtn6_b16' | 'khtn6_b17' | 'khtn6_all';
  onCompleteLesson?: () => void;
}

interface StepItem {
  num: number;
  label: string;
  done: boolean;
  active: boolean;
}

const StepCoachBar: React.FC<{
  steps: StepItem[];
  currentHint: string;
}> = ({ steps, currentHint }) => (
  <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-3 space-y-2 text-white">
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
        <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
        <span>Hướng dẫn thực hành từng bước</span>
      </span>
      <div className="flex items-center flex-wrap gap-1.5">
        {steps.map((st, idx) => (
          <React.Fragment key={st.num}>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 transition-all ${
                st.done
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                  : st.active
                  ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-400/50 animate-pulse'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {st.done ? <CheckCircle2 className="w-3 h-3 text-emerald-300" /> : <span>{st.num}.</span>}
              <span>{st.label}</span>
            </span>
            {idx < steps.length - 1 && <ChevronRight className="w-3 h-3 text-slate-600" />}
          </React.Fragment>
        ))}
      </div>
    </div>
    <div className="text-xs text-amber-100 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 font-medium leading-relaxed">
      👉 {currentHint}
    </div>
  </div>
);

export const Khtn6InteractiveLectureStage: React.FC<Props> = ({ lessonId, onCompleteLesson }) => {
  const b16Tabs: Array<{ id: SimTabId; badge: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dissolve_evaporate', badge: 'Hình 16.2', label: 'Đũa khuấy & Cô cạn', icon: Flame },
    { id: 'pure_vs_mix', badge: 'Hình 16.1', label: 'Tinh khiết & Hỗn hợp', icon: Sparkles },
    { id: 'sol_susp_emul', badge: 'Hình 16.3', label: 'Dung dịch · Huyền phù · Nhũ tương', icon: Droplets },
    { id: 'solubility_factors', badge: 'Hình 16.5', label: 'Độ tan & Nhiệt độ', icon: Sliders },
    { id: 'gas_aquarium', badge: 'Hình 16.4', label: 'Bể cá O₂ & Nước ngọt', icon: Fish },
  ];

  const b17Tabs: Array<{ id: SimTabId; badge: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dissolve_evaporate', badge: 'Hình 17.5', label: '1. Cô cạn (Muối/Đường)', icon: Flame },
    { id: 'filter_mud', badge: 'Hình 17.4', label: '2. Lắng – Gạn – Lọc', icon: Filter },
    { id: 'separatory_funnel', badge: 'Hình 17.6', label: '3. Phễu chiết dầu ăn', icon: Droplets },
    { id: 'magnet_iron_sand', badge: 'Tách rắn', label: '4. Nam châm hút Mạt sắt', icon: Sparkles },
  ];

  const allTabs: Array<{ id: SimTabId; badge: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'pure_vs_mix', badge: 'Câu 1', label: 'Tinh khiết & Hỗn hợp', icon: Sparkles },
    { id: 'dissolve_evaporate', badge: 'Câu 2 & 10', label: 'Khuấy muối & Cô cạn', icon: Flame },
    { id: 'solubility_factors', badge: 'Câu 3 & 8', label: '5 Ống nghiệm & Đường phèn', icon: Sliders },
    { id: 'sol_susp_emul', badge: 'Câu 4, 6, 7', label: '4 Cốc: Đường·Sắn·Dầu·Giấm', icon: Droplets },
    { id: 'gas_aquarium', badge: 'Câu 5', label: '2 Chai Gas Lạnh/Ấm & Cá O₂', icon: Fish },
    { id: 'filter_mud', badge: 'Câu 9.1', label: 'Lọc nước lẫn cát', icon: Filter },
    { id: 'separatory_funnel', badge: 'Câu 9.3', label: 'Phễu chiết dầu & nước', icon: Droplets },
    { id: 'magnet_iron_sand', badge: 'Câu 9.4', label: 'Nam châm hút Mạt sắt', icon: Sparkles },
  ];

  const tabs = lessonId === 'khtn6_all' ? allTabs : lessonId === 'khtn6_b17' ? b17Tabs : b16Tabs;
  const [activeSim, setActiveSim] = useState<SimTabId>(
    lessonId === 'khtn6_b17' ? 'filter_mud' : lessonId === 'khtn6_all' ? 'pure_vs_mix' : 'dissolve_evaporate'
  );

  useEffect(() => {
    setActiveSim(
      lessonId === 'khtn6_b17' ? 'filter_mud' : lessonId === 'khtn6_all' ? 'pure_vs_mix' : 'dissolve_evaporate'
    );
  }, [lessonId]);

  // ============================================================================
  // SIM 1: DISSOLVE WITH GLASS ROD (CLAMPED IN SVG BEAKER) & ALCOHOL LAMP EVAPORATION
  // ============================================================================
  const [soluteType, setSoluteType] = useState<'sugar' | 'salt'>('sugar');
  const [soluteAdded, setSoluteAdded] = useState(false);
  const [pouringSpoon, setPouringSpoon] = useState(false);
  const [dissolvePct, setDissolvePct] = useState(0); // 0..100
  // Beaker inner X in SVG (viewBox 0..520) is [188..332], so rod tip X is strictly clamped in [208..312]!
  const [rodSvgX, setRodSvgX] = useState(260);
  const [isDraggingRod, setIsDraggingRod] = useState(false);
  const [autoStir, setAutoStir] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const [waterPct, setWaterPct] = useState(100); // 100..0
  const [tickAnim, setTickAnim] = useState(0);
  const svgDissolveRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const t = setInterval(() => setTickAnim((n) => (n + 1) % 360), 70);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!autoStir || !soluteAdded || lampOn || waterPct <= 10) return;
    const t = setInterval(() => {
      setRodSvgX((prev) => (prev > 260 ? 216 : 304));
      setDissolvePct((p) => {
        const next = Math.min(100, p + 10);
        if (next >= 100) {
          setAutoStir(false);
          sound.playSuccessChime();
        }
        return next;
      });
    }, 220);
    return () => clearInterval(t);
  }, [autoStir, soluteAdded, lampOn, waterPct]);

  useEffect(() => {
    if (!lampOn) return;
    const t = setInterval(() => {
      setWaterPct((w) => {
        const next = Math.max(0, w - 4);
        if (next === 0) {
          setLampOn(false);
          sound.playSuccessChime();
          onCompleteLesson?.();
        }
        return next;
      });
    }, 200);
    return () => clearInterval(t);
  }, [lampOn, onCompleteLesson]);

  const handleSvgRodMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingRod || !svgDissolveRef.current || lampOn) return;
    const rect = svgDissolveRef.current.getBoundingClientRect();
    const rawSvgX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 520;
    // STRICT MATHEMATICAL CLAMP INSIDE BEAKER INNER WALLS (188..332 -> 208..312)
    const clampedX = Math.max(208, Math.min(312, rawSvgX));
    const delta = Math.abs(clampedX - rodSvgX);
    setRodSvgX(clampedX);
    if (soluteAdded && waterPct > 15 && delta > 1.5 && dissolvePct < 100) {
      setDissolvePct((p) => {
        const next = Math.min(100, p + delta * 0.45);
        if (next >= 100 && p < 100) sound.playSuccessChime();
        return next;
      });
    }
  };

  // ============================================================================
  // SIM 2: PURE SUBSTANCE vs MIXTURE + ORANGE JUICE DILUTION
  // ============================================================================
  const [sampleId, setSampleId] = useState<'distilled' | 'silver' | 'oxygen' | 'sugar_water' | 'orange' | 'seawater'>('orange');
  const [addedWaterMl, setAddedWaterMl] = useState(0); // 0..100
  const [inspectedPure, setInspectedPure] = useState(false);

  // ============================================================================
  // SIM 3: SOLUTION vs SUSPENSION vs EMULSION (HÌNH 16.3)
  // ============================================================================
  const [triMixed, setTriMixed] = useState(false);
  const [triRested, setTriRested] = useState(false);
  const [laserOn, setLaserOn] = useState(false);

  // ============================================================================
  // SIM 4: 3 TEST TUBES & SOLUBILITY FACTORS (HÌNH 16.5 & TRANG 59)
  // ============================================================================
  const [tubesAdded, setTubesAdded] = useState(false);
  const [tubesShaken, setTubesShaken] = useState(false);
  const [solTemp, setSolTemp] = useState(20); // 20..100
  const [fineGrain, setFineGrain] = useState(false);
  const [stirFactor, setStirFactor] = useState(false);

  // ============================================================================
  // SIM 5: CORAL REEF AQUARIUM & GAS SOLUBILITY (HÌNH 16.4) + SODA CO2
  // ============================================================================
  const [aeratorOn, setAeratorOn] = useState(true);
  const [tankTemp, setTankTemp] = useState(24);
  const [o2MgL, setO2MgL] = useState(8.4);
  const [sodaOpen, setSodaOpen] = useState(false);

  useEffect(() => {
    if (activeSim !== 'gas_aquarium') return;
    const t = setInterval(() => {
      const maxSol = Math.max(1.2, 11.4 - (tankTemp - 15) * 0.28);
      const target = aeratorOn
        ? Math.min(9.4, maxSol)
        : Math.max(0.5, maxSol * 0.2 - (tankTemp > 31 ? 1.4 : 0));
      setO2MgL((curr) => Number(Math.max(0.3, Math.min(10, curr + (target - curr) * 0.16)).toFixed(2)));
    }, 260);
    return () => clearInterval(t);
  }, [activeSim, aeratorOn, tankTemp]);

  const fishState: 'healthy' | 'gasping' | 'dead' =
    o2MgL >= 5.0 ? 'healthy' : o2MgL >= 2.2 ? 'gasping' : 'dead';

  // ============================================================================
  // SIM 6: FILTRATION OF MUDDY WATER (HÌNH 17.2 - 17.4)
  // ============================================================================
  const [mudStep, setMudStep] = useState<'stirred' | 'settled' | 'pouring' | 'done'>('stirred');
  const [filtratePct, setFiltratePct] = useState(0);

  useEffect(() => {
    if (mudStep !== 'pouring') return;
    const t = setInterval(() => {
      setFiltratePct((p) => {
        const next = Math.min(100, p + 5);
        if (next >= 100) {
          setMudStep('done');
          sound.playSuccessChime();
          onCompleteLesson?.();
        }
        return next;
      });
    }, 150);
    return () => clearInterval(t);
  }, [mudStep, onCompleteLesson]);

  // ============================================================================
  // SIM 7: SEPARATORY FUNNEL OIL & WATER (HÌNH 17.6)
  // ============================================================================
  const [funnelStage, setFunnelStage] = useState<'emulsion' | 'separated'>('separated');
  const [stopcockOpen, setStopcockOpen] = useState(false);
  const [waterInFunnel, setWaterInFunnel] = useState(100); // 100..0
  const [oilInBeaker, setOilInBeaker] = useState(0);

  useEffect(() => {
    if (!stopcockOpen || funnelStage !== 'separated') return;
    const t = setInterval(() => {
      setWaterInFunnel((w) => {
        if (w > 0) return Math.max(0, w - 3.5);
        setOilInBeaker((o) => Math.min(100, o + 4));
        return 0;
      });
    }, 140);
    return () => clearInterval(t);
  }, [stopcockOpen, funnelStage]);

  // ============================================================================
  // SIM 8: MAGNET SEPARATING IRON FILINGS FROM DRY SAND (BÀI KIỂM TRA CÂU 9)
  // ============================================================================
  const [magnetActive, setMagnetActive] = useState(false);

  const perfectExtraction = !stopcockOpen && waterInFunnel <= 8 && oilInBeaker === 0;
  useEffect(() => {
    if (perfectExtraction) {
      sound.playSuccessChime();
      onCompleteLesson?.();
    }
  }, [perfectExtraction, onCompleteLesson]);

  return (
    <div className="bg-slate-950 text-white p-3.5 sm:p-5 space-y-4 border-b border-slate-800">
      {/* Sub-navigation of Textbook Experiments — flex-wrap so ALL experiments are visible at once without horizontal scrolling */}
      <div className="flex flex-wrap items-center gap-1.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isAct = activeSim === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sound.playDropSound();
                setActiveSim(t.id);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all cursor-pointer ${
                isAct
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 border-cyan-300 shadow-md'
                  : 'bg-slate-900 text-slate-200 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${isAct ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-cyan-300'}`}>
                {t.badge}
              </span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* 1. DISSOLVE WITH GLASS ROD & EVAPORATE WITH ALCOHOL LAMP              */}
      {/* ===================================================================== */}
      {activeSim === 'dissolve_evaporate' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Xúc chất tan vào nước', done: soluteAdded, active: !soluteAdded },
              { num: 2, label: 'Cầm đũa khuấy tan 100%', done: dissolvePct >= 100, active: soluteAdded && dissolvePct < 100 },
              { num: 3, label: 'Đun đèn cồn cô cạn', done: waterPct === 0, active: dissolvePct >= 100 && waterPct > 0 },
            ]}
            currentHint={
              !soluteAdded
                ? 'Bước 1: Bấm nút "Cho 2 thìa Đường" hoặc "Cho 2 thìa Muối ăn" bên dưới để xúc chất rắn vào 100 mL nước (dung môi).'
                : dissolvePct < 100
                ? `Bước 2: Giữ chuột kéo cây đũa thủy tinh qua lại trong lòng cốc (hoặc bấm "Tự khuấy đũa") để hòa tan hoàn toàn (${Math.round(dissolvePct)}%).`
                : waterPct > 0
                ? 'Bước 3: Đã thu được DUNG DỊCH đồng nhất! Bây giờ hãy bấm "Bật đèn cồn cô cạn" để làm bay hơi hết nước và thu lại chất rắn.'
                : `🎉 Hoàn thành xuất sắc! Nước đã bay hơi hết, để lại tinh thể ${soluteType === 'sugar' ? 'Đường' : 'Muối ăn'} kết tinh trắng ở đáy cốc!`
            }
          />

          <div className="rounded-2xl bg-gradient-to-b from-[#0b1220] to-[#0f172a] border border-slate-800 p-2 relative">
            <svg
              ref={svgDissolveRef}
              viewBox="0 0 520 310"
              onPointerMove={handleSvgRodMove}
              onPointerUp={() => setIsDraggingRod(false)}
              onPointerLeave={() => setIsDraggingRod(false)}
              className="w-full h-auto max-h-[320px] select-none touch-none"
            >
              <defs>
                <linearGradient id="waterGradK6" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={dissolvePct > 50 ? '#7dd3fc' : '#38bdf8'} stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.62" />
                </linearGradient>
                <linearGradient id="rodGlassGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.8" />
                </linearGradient>
              </defs>

              {/* Lab bench surface */}
              <rect x="30" y="286" width="460" height="8" rx="4" fill="#1e293b" />

              {/* Iron Tripod Stand + Wire Gauze (Kiềng 3 chân & Lưới tản nhiệt) */}
              <line x1="186" y1="214" x2="168" y2="286" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
              <line x1="334" y1="214" x2="352" y2="286" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
              <line x1="260" y1="214" x2="260" y2="286" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <rect x="172" y="208" width="176" height="6" rx="3" fill="#94a3b8" />
              {/* Ceramic center gauze */}
              <rect
                x="195"
                y="206"
                width="130"
                height="3"
                fill={lampOn ? '#fb923c' : '#cbd5e1'}
              />

              {/* Alcohol Lamp (Đèn cồn thủy tinh) */}
              <g transform="translate(260, 265)">
                {/* Lamp glass reservoir */}
                <path
                  d="M -28 20 L -32 4 Q -32 -8 -16 -10 L 16 -10 Q 32 -8 32 4 L 28 20 Z"
                  fill="rgba(125, 211, 252, 0.25)"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                {/* Blue alcohol liquid inside lamp */}
                <path d="M -27 18 L -29 6 L 29 6 L 27 18 Z" fill="rgba(56, 189, 248, 0.45)" />
                {/* Metal wick holder & cotton wick */}
                <rect x="-7" y="-16" width="14" height="6" rx="2" fill="#cbd5e1" />
                <line x1="0" y1="-16" x2="0" y2="-23" stroke="#fef3c7" strokeWidth="3.5" strokeLinecap="round" />
                <text x="0" y="15" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontWeight="bold">
                  Đèn cồn
                </text>

                {/* Two-layer animated Alcohol Flame */}
                {lampOn && (
                  <g transform={`scale(${1 + Math.sin(tickAnim * 0.6) * 0.06}, ${1 + Math.cos(tickAnim * 0.7) * 0.08})`}>
                    <path
                      d="M 0 -56 C 14 -42 15 -24 0 -20 C -15 -24 -14 -42 0 -56 Z"
                      fill="#f97316"
                      opacity="0.88"
                    />
                    <path
                      d="M 0 -46 C 8 -36 8 -24 0 -21 C -8 -24 -8 -36 0 -46 Z"
                      fill="#fde047"
                      opacity="0.95"
                    />
                    <ellipse cx="0" cy="-26" rx="4.5" ry="7" fill="#38bdf8" opacity="0.9" />
                  </g>
                )}
              </g>

              {/* Animated Spoon pouring Sugar/Salt at Step 1 */}
              {pouringSpoon && (
                <g transform="translate(235, 52) rotate(28)">
                  <line x1="-55" y1="0" x2="0" y2="0" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
                  <ellipse cx="10" cy="0" rx="13" ry="6" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <circle
                      key={i}
                      cx={14 + (i % 2) * 4}
                      cy={8 + i * 11}
                      r="2.4"
                      fill={soluteType === 'sugar' ? '#fef3c7' : '#ffffff'}
                    />
                  ))}
                </g>
              )}

              {/* Rising Steam Plumes when Boiling */}
              {lampOn && waterPct > 0 && (
                <g>
                  {[215, 245, 275, 305].map((sx, i) => {
                    const offset = ((tickAnim * 2 + i * 18) % 55);
                    return (
                      <path
                        key={i}
                        d={`M ${sx} ${88 - offset} Q ${sx - 7} ${74 - offset} ${sx + 2} ${60 - offset}`}
                        stroke="rgba(224, 242, 254, 0.55)"
                        strokeWidth="3"
                        fill="none"
                        strokeLinecap="round"
                        opacity={Math.max(0.1, 1 - offset / 55)}
                      />
                    );
                  })}
                  <text x="260" y="24" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">
                    💨 Nước sôi (100°C) đang bay hơi... Còn {waterPct}% nước
                  </text>
                </g>
              )}

              {/* Liquid inside Beaker (x: 188..332, bottom y: 203, max height: 92px -> top y: 111) */}
              {waterPct > 0 && (() => {
                const liqH = Math.max(4, (waterPct / 100) * 92);
                const topY = 203 - liqH;
                const vortexDepth = (isDraggingRod || autoStir) && waterPct > 20 ? 6 : 1.5;
                return (
                  <g>
                    <path
                      d={`M 188 ${topY} Q ${rodSvgX} ${topY + vortexDepth} 332 ${topY} L 332 195 Q 332 203 324 203 L 196 203 Q 188 203 188 195 Z`}
                      fill="url(#waterGradK6)"
                    />
                    {/* Meniscus surface shimmer */}
                    <path
                      d={`M 189 ${topY} Q ${rodSvgX} ${topY + vortexDepth} 331 ${topY}`}
                      stroke="#e0f2fe"
                      strokeWidth="2"
                      fill="none"
                    />
                    {/* Swirling current lines when stirring */}
                    {(isDraggingRod || autoStir) && (
                      <g stroke="rgba(255,255,255,0.42)" strokeWidth="1.5" fill="none">
                        <path d={`M 205 ${topY + 25} Q 260 ${topY + 34} 315 ${topY + 24}`} />
                        <path d={`M 212 ${topY + 52} Q 260 ${topY + 44} 308 ${topY + 54}`} />
                      </g>
                    )}
                    {/* Boiling bubbles when lamp is ON */}
                    {lampOn &&
                      [206, 228, 252, 274, 296, 314].map((bx, idx) => {
                        const by = 200 - (((tickAnim * 3.2 + idx * 17) % Math.max(12, liqH - 4)));
                        return (
                          <circle
                            key={idx}
                            cx={bx + Math.sin(tickAnim * 0.3 + idx) * 3}
                            cy={by}
                            r={2.2 + (idx % 2)}
                            fill="rgba(255,255,255,0.75)"
                          />
                        );
                      })}
                  </g>
                );
              })()}

              {/* Undissolved or Recrystallized Crystals at Bottom of Beaker (ALWAYS inside 196..324) */}
              {soluteAdded && (() => {
                const undissolvedRatio = (100 - dissolvePct) / 100;
                const recrystallizedRatio = dissolvePct >= 50 && waterPct < 35 ? (35 - waterPct) / 35 : 0;
                const crystalRatio = Math.max(undissolvedRatio, recrystallizedRatio);
                const count = Math.round(crystalRatio * 26);
                if (count <= 0) return null;
                return (
                  <g>
                    {Array.from({ length: count }).map((_, i) => {
                      const cx = 204 + ((i * 19) % 112);
                      const cy = 199 - (i % 3) * 3.2;
                      return (
                        <polygon
                          key={i}
                          points={`${cx},${cy - 2.6} ${cx + 3},${cy} ${cx},${cy + 2.4} ${cx - 3},${cy}`}
                          fill={soluteType === 'sugar' ? '#fef9c3' : '#f8fafc'}
                          stroke={soluteType === 'sugar' ? '#fde047' : '#cbd5e1'}
                          strokeWidth="0.7"
                        />
                      );
                    })}
                  </g>
                );
              })()}

              {/* Interactive Glass Stirring Rod — STRICTLY INSIDE BEAKER [208..312] */}
              {!lampOn && waterPct > 0 && (
                <g
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setIsDraggingRod(true);
                  }}
                  style={{ cursor: 'grab' }}
                >
                  {/* Invisible wide hit area so dragging on phone/mouse is effortless */}
                  <rect x={rodSvgX - 24} y="22" width="48" height="182" fill="transparent" />
                  {/* Actual glass stirring rod (tilted slightly, bottom rounded tip at y=196 inside beaker!) */}
                  <line
                    x1={rodSvgX + 10}
                    y1="38"
                    x2={rodSvgX - 4}
                    y2="196"
                    stroke="url(#rodGlassGrad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {/* Floating handle pill above beaker rim */}
                  <g transform={`translate(${rodSvgX + 10}, 26)`}>
                    <rect x="-48" y="-11" width="96" height="20" rx="10" fill="#06b6d4" />
                    <text x="0" y="3" textAnchor="middle" fill="#020617" fontSize="9.5" fontWeight="900">
                      ↔ Kéo đũa khuấy
                    </text>
                  </g>
                </g>
              )}

              {/* Borosilicate Beaker Outer Glass Walls & Pyrex Graduations */}
              <path
                d="M 180 76 L 186 82 L 186 196 Q 186 205 195 205 L 325 205 Q 334 205 334 196 L 334 76"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Left glass specular highlight */}
              <line x1="193" y1="86" x2="193" y2="192" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" strokeLinecap="round" />
              {/* Enamel volume ticks */}
              {[
                { y: 111, label: '100 mL' },
                { y: 157, label: '50 mL' },
              ].map((tk) => (
                <g key={tk.label}>
                  <line x1="312" y1={tk.y} x2="328" y2={tk.y} stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
                  <text x="308" y={tk.y + 3} textAnchor="end" fill="rgba(226,232,240,0.85)" fontSize="8.5" fontFamily="monospace">
                    {tk.label}
                  </text>
                </g>
              ))}

              {/* Scientific Callout Labels */}
              <g fontSize="10" fontWeight="bold">
                <text x="48" y="135" fill="#7dd3fc">Dung môi: Nước</text>
                <line x1="132" y1="132" x2="184" y2="145" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3,3" />
                {soluteAdded && (
                  <>
                    <text x="366" y="135" fill="#fde047">
                      {waterPct === 0
                        ? `Tinh thể ${soluteType === 'sugar' ? 'Đường' : 'Muối'} rắn`
                        : dissolvePct >= 100
                        ? `Dung dịch nước ${soluteType === 'sugar' ? 'đường' : 'muối'}`
                        : `Chất tan: ${soluteType === 'sugar' ? 'Đường' : 'Muối ăn'}`}
                    </text>
                    <line
                      x1="362"
                      y1="132"
                      x2="336"
                      y2={waterPct === 0 ? 196 : 152}
                      stroke="#fde047"
                      strokeWidth="1.2"
                      strokeDasharray="3,3"
                    />
                  </>
                )}
              </g>
            </svg>
          </div>

          {/* Step-by-Step Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                setSoluteType('sugar');
                setSoluteAdded(true);
                setPouringSpoon(true);
                setDissolvePct(0);
                setWaterPct(100);
                setLampOn(false);
                sound.playDropSound();
                setTimeout(() => setPouringSpoon(false), 900);
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all ${
                soluteAdded && soluteType === 'sugar'
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-900 hover:bg-slate-800 text-amber-200 border-slate-700'
              }`}
            >
              🥄 B1: Cho Đường
            </button>
            <button
              type="button"
              onClick={() => {
                setSoluteType('salt');
                setSoluteAdded(true);
                setPouringSpoon(true);
                setDissolvePct(0);
                setWaterPct(100);
                setLampOn(false);
                sound.playDropSound();
                setTimeout(() => setPouringSpoon(false), 900);
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all ${
                soluteAdded && soluteType === 'salt'
                  ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                  : 'bg-slate-900 hover:bg-slate-800 text-cyan-200 border-slate-700'
              }`}
            >
              🧂 B1: Cho Muối ăn
            </button>
            <button
              type="button"
              disabled={!soluteAdded || dissolvePct >= 100 || lampOn || waterPct === 0}
              onClick={() => setAutoStir((v) => !v)}
              className="py-2.5 px-3 rounded-xl text-xs font-extrabold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white transition-all"
            >
              {autoStir ? '⏸ Dừng khuấy' : dissolvePct >= 100 ? '✅ B2: Đã tan 100%' : '🥢 B2: Tự khuấy đũa'}
            </button>
            <button
              type="button"
              disabled={!soluteAdded || dissolvePct < 50 || waterPct === 0}
              onClick={() => {
                setAutoStir(false);
                setLampOn((v) => !v);
                sound.playBubblePop();
              }}
              title={dissolvePct < 50 ? 'Hãy khuấy cho chất rắn tan thành dung dịch trước khi cô cạn!' : ''}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all disabled:opacity-40 ${
                lampOn ? 'bg-orange-500 text-slate-950' : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {lampOn ? '🔥 Tắt đèn cồn' : waterPct === 0 ? '✨ Đã cô cạn xong' : '🔥 B3: Đun cô cạn'}
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSoluteAdded(false);
                setDissolvePct(0);
                setAutoStir(false);
                setLampOn(false);
                setWaterPct(100);
                setRodSvgX(260);
              }}
              className="text-[11px] font-bold text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Làm lại thí nghiệm từ đầu</span>
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. PURE SUBSTANCE vs MIXTURE & ORANGE JUICE DILUTION (HÌNH 16.1)      */}
      {/* ===================================================================== */}
      {activeSim === 'pure_vs_mix' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Soi kính lúp chất tinh khiết', done: inspectedPure, active: !inspectedPure },
              { num: 2, label: 'Pha thêm nước vào nước cam', done: addedWaterMl >= 40, active: inspectedPure && addedWaterMl < 40 },
            ]}
            currentHint={
              !inspectedPure
                ? 'Bước 1: Hãy bấm chọn "Nước cất pha tiêm" hoặc "Thìa bạc" để quan sát cấu tạo vi mô chỉ gồm 1 loại hạt duy nhất.'
                : 'Bước 2: Kéo thanh trượt pha thêm nước lọc vào cốc nước cam để thấy màu sắc và vị ngọt thay đổi theo thành phần!'
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'distilled' as const, label: '💧 Nước cất tiêm', pure: true },
              { id: 'silver' as const, label: '🥄 Thìa bạc (Ag)', pure: true },
              { id: 'oxygen' as const, label: '🫧 Bình khí O₂', pure: true },
              { id: 'orange' as const, label: '🍊 Cốc nước cam', pure: false },
              { id: 'sugar_water' as const, label: '🥤 Nước đường', pure: false },
              { id: 'seawater' as const, label: '🌊 Nước biển', pure: false },
            ].map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() => {
                  setSampleId(it.id);
                  if (it.pure) setInspectedPure(true);
                  sound.playDropSound();
                }}
                className={`p-2.5 rounded-xl border text-left text-xs font-extrabold flex items-center justify-between ${
                  sampleId === it.id
                    ? 'bg-cyan-500/20 border-cyan-400 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span>{it.label}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${it.pure ? 'bg-emerald-500/25 text-emerald-300' : 'bg-amber-500/25 text-amber-300'}`}>
                  {it.pure ? 'Tinh khiết' : 'Hỗn hợp'}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Microscopic Particle Lens SVG */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3">
              <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0">
                <circle cx="60" cy="60" r="54" fill="#020617" stroke="#38bdf8" strokeWidth="3" />
                {Array.from({ length: 18 }).map((_, i) => {
                  const palette =
                    sampleId === 'distilled'
                      ? ['#38bdf8']
                      : sampleId === 'silver'
                      ? ['#e2e8f0']
                      : sampleId === 'oxygen'
                      ? ['#60a5fa']
                      : sampleId === 'sugar_water'
                      ? ['#38bdf8', '#fde047']
                      : sampleId === 'orange'
                      ? ['#38bdf8', '#fb923c', '#fde047', '#4ade80']
                      : ['#38bdf8', '#f8fafc', '#34d399'];
                  const col = palette[i % palette.length];
                  const ang = (i / 18) * Math.PI * 2;
                  const rad = 14 + (i % 3) * 14;
                  return (
                    <circle
                      key={i}
                      cx={60 + Math.cos(ang + tickAnim * 0.02) * rad}
                      cy={60 + Math.sin(ang + tickAnim * 0.02) * rad}
                      r={4.5}
                      fill={col}
                    />
                  );
                })}
              </svg>
              <div className="text-xs space-y-1">
                <div className="font-black text-cyan-300">
                  {sampleId === 'distilled' || sampleId === 'silver' || sampleId === 'oxygen'
                    ? '✅ Chất tinh khiết (1 chất duy nhất)'
                    : '🧪 Hỗn hợp (≥ 2 chất trộn lẫn)'}
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {sampleId === 'distilled' && 'Chỉ gồm phân tử H₂O. Tính chất cố định: sôi đúng 100°C, nóng chảy ở 0°C.'}
                  {sampleId === 'silver' && 'Chỉ gồm nguyên tử Bạc (Ag), nóng chảy ở 961,8°C.'}
                  {sampleId === 'oxygen' && 'Chỉ gồm phân tử khí O₂, hóa lỏng ở -183°C.'}
                  {sampleId === 'orange' && 'Gồm nước (xanh), đường (vàng), vitamin C/acid hữu cơ (cam) & tinh dầu.'}
                  {sampleId === 'sugar_water' && 'Gồm phân tử Nước (xanh) và phân tử Đường (vàng) phân bố đều.'}
                  {sampleId === 'seawater' && 'Gồm Nước, muối ăn NaCl và các muối khoáng tạo vị mặn.'}
                </p>
              </div>
            </div>

            {/* Orange Juice Dilution Interactive */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-orange-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-orange-300">🍊 Pha thêm nước vào nước cam</span>
                <span className="font-mono text-amber-200">+{addedWaterMl} mL H₂O</span>
              </div>
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 80 100" className="w-16 h-20 shrink-0">
                  <rect
                    x="16"
                    y={88 - (40 + addedWaterMl * 0.42)}
                    width="48"
                    height={40 + addedWaterMl * 0.42}
                    rx="6"
                    fill={`rgba(249, 115, 22, ${Math.max(0.22, 0.95 - addedWaterMl * 0.007)})`}
                  />
                  <path d="M 14 14 L 14 84 Q 14 90 20 90 L 60 90 Q 66 90 66 84 L 66 14" fill="none" stroke="#bae6fd" strokeWidth="3" />
                </svg>
                <div className="flex-1 space-y-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={addedWaterMl}
                    onChange={(e) => setAddedWaterMl(Number(e.target.value))}
                    className="w-full accent-orange-400"
                  />
                  <div className="text-[11px] text-slate-200">
                    Màu & Vị:{' '}
                    <strong className="text-orange-300">
                      {addedWaterMl < 25 ? 'Cam đậm • Ngọt đậm' : addedWaterMl < 65 ? 'Cam vừa • Dịu nhẹ' : 'Vàng nhạt • Vị nhạt'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. SOLUTION vs SUSPENSION vs EMULSION (HÌNH 16.3)                     */}
      {/* ===================================================================== */}
      {activeSim === 'sol_susp_emul' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Khuấy / Lắc mạnh 3 cốc', done: triMixed, active: !triMixed },
              { num: 2, label: 'Bật tia sáng kiểm tra độ trong', done: laserOn, active: triMixed && !laserOn },
              { num: 3, label: 'Để yên 30 phút quan sát', done: triRested, active: triMixed && !triRested },
            ]}
            currentHint={
              !triMixed
                ? 'Bước 1: Bấm "Khuấy & Lắc đều cả 3 cốc" để trộn Đường, Bột sắn dây và Dầu ăn vào nước.'
                : !triRested
                ? 'Bước 2 & 3: Quan sát độ trong/đục (có thể bật Đèn chiếu sáng), sau đó bấm "Để yên 30 phút" xem cốc nào bị lắng đáy hay tách lớp!'
                : '✅ Kết luận chuẩn SGK: Nước đường là DUNG DỊCH (đồng nhất, không lắng); Bột sắn dây là HUYỀN PHÙ (rắn lắng đáy); Dầu + Nước là NHŨ TƯƠNG (tách 2 lớp lỏng)!'
            }
          />

          <div className="rounded-2xl bg-[#0b1220] border border-slate-800 p-2">
            <svg viewBox="0 0 680 230" className="w-full h-auto">
              {/* Optional Laser Beam testing transparency */}
              {laserOn && (
                <g>
                  <rect x="6" y="118" width="24" height="14" rx="3" fill="#ef4444" />
                  <line x1="30" y1="125" x2="668" y2="125" stroke="#f87171" strokeWidth="3" strokeDasharray={triMixed && !triRested ? '6,3' : undefined} opacity="0.75" />
                </g>
              )}

              {/* CUP 1: SUGAR SOLUTION */}
              <g transform="translate(42, 36)">
                <text x="55" y="-10" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="900">
                  (1) Dung dịch (Đồng nhất)
                </text>
                <rect x="14" y="42" width="82" height="102" rx="6" fill="rgba(125, 211, 252, 0.36)" />
                {!triMixed && (
                  <rect x="28" y="136" width="54" height="6" rx="3" fill="#fef9c3" />
                )}
                <path d="M 12 16 L 12 138 Q 12 146 20 146 L 90 146 Q 98 146 98 138 L 98 16" fill="none" stroke="#bae6fd" strokeWidth="3" />
                <text x="55" y="165" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  Nước + Đường
                </text>
                <text x="55" y="180" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                  {triRested ? '30 phút: Vẫn trong vắt' : triMixed ? 'Trong suốt đồng nhất' : 'Chưa khuấy'}
                </text>
              </g>

              {/* CUP 2: STARCH SUSPENSION */}
              <g transform="translate(202, 36)">
                <text x="55" y="-10" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="900">
                  (2) Huyền phù (Rắn - Lỏng)
                </text>
                <rect
                  x="14"
                  y="42"
                  width="82"
                  height="102"
                  rx="6"
                  fill={triMixed && !triRested ? 'rgba(241, 245, 249, 0.88)' : 'rgba(148, 163, 184, 0.35)'}
                />
                {triMixed && !triRested &&
                  Array.from({ length: 18 }).map((_, i) => (
                    <circle key={i} cx={22 + ((i * 17) % 66)} cy={52 + ((i * 23) % 82)} r="2.3" fill="#94a3b8" />
                  ))}
                {(!triMixed || triRested) && (
                  <rect x="15" y="128" width="80" height="16" rx="4" fill="#f1f5f9" />
                )}
                <path d="M 12 16 L 12 138 Q 12 146 20 146 L 90 146 Q 98 146 98 138 L 98 16" fill="none" stroke="#bae6fd" strokeWidth="3" />
                <text x="55" y="165" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  Bột sắn dây / Phù sa
                </text>
                <text x="55" y="180" textAnchor="middle" fill="#fcd34d" fontSize="9.5">
                  {triRested ? '30 phút: Bột lắng đáy!' : triMixed ? 'Đục trắng, hạt lơ lửng' : 'Bột ở đáy cốc'}
                </text>
              </g>

              {/* CUP 3: OIL-WATER EMULSION */}
              <g transform="translate(362, 36)">
                <text x="55" y="-10" textAnchor="middle" fill="#facc15" fontSize="11" fontWeight="900">
                  (3) Nhũ tương (Lỏng - Lỏng)
                </text>
                {triMixed && !triRested ? (
                  <>
                    <rect x="14" y="42" width="82" height="102" rx="6" fill="rgba(253, 224, 71, 0.55)" />
                    {Array.from({ length: 16 }).map((_, i) => (
                      <circle key={i} cx={22 + ((i * 19) % 66)} cy={50 + ((i * 21) % 85)} r="3.8" fill="#eab308" stroke="#fef08a" strokeWidth="0.8" />
                    ))}
                  </>
                ) : (
                  <>
                    <rect x="14" y="42" width="82" height="32" fill="rgba(250, 204, 21, 0.9)" />
                    <rect x="14" y="74" width="82" height="70" rx="4" fill="rgba(125, 211, 252, 0.42)" />
                  </>
                )}
                <path d="M 12 16 L 12 138 Q 12 146 20 146 L 90 146 Q 98 146 98 138 L 98 16" fill="none" stroke="#bae6fd" strokeWidth="3" />
                <text x="55" y="165" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  Dầu ăn + Nước
                </text>
                <text x="55" y="180" textAnchor="middle" fill="#fde047" fontSize="9.5">
                  {triRested ? '30 phút: Tách 2 lớp!' : triMixed ? 'Giọt dầu lơ lửng đục' : 'Dầu nổi trên nước'}
                </text>
              </g>

              {/* CUP 4: VINEGAR SOLUTION (Đáp ứng Câu 6 Bài kiểm tra!) */}
              <g transform="translate(522, 36)">
                <text x="55" y="-10" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="900">
                  (4) Dung dịch (Đồng nhất)
                </text>
                <rect x="14" y="42" width="82" height="102" rx="6" fill="rgba(254, 249, 195, 0.34)" />
                <path d="M 12 16 L 12 138 Q 12 146 20 146 L 90 146 Q 98 146 98 138 L 98 16" fill="none" stroke="#bae6fd" strokeWidth="3" />
                <text x="55" y="165" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  Giấm ăn (CH₃COOH)
                </text>
                <text x="55" y="180" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">
                  Trong suốt, đồng nhất
                </text>
              </g>
            </svg>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setTriMixed(true);
                setTriRested(false);
                sound.playBubblePop();
              }}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
            >
              🥄 B1: Khuấy & Lắc đều cả 3 cốc
            </button>
            <button
              type="button"
              onClick={() => setLaserOn((v) => !v)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold border ${
                laserOn ? 'bg-rose-600 text-white border-rose-400' : 'bg-slate-900 text-rose-300 border-slate-700'
              }`}
            >
              🔦 B2: {laserOn ? 'Tắt chùm sáng' : 'Chiếu tia sáng kiểm tra'}
            </button>
            <button
              type="button"
              disabled={!triMixed}
              onClick={() => {
                setTriRested(true);
                sound.playSuccessChime();
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>B3: Để yên 30 phút</span>
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. 3 TEST TUBES & SOLUBILITY FACTORS (HÌNH 16.5 & TRANG 59)           */}
      {/* ===================================================================== */}
      {activeSim === 'solubility_factors' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Cho 3 chất rắn vào 3 ống nghiệm', done: tubesAdded, active: !tubesAdded },
              { num: 2, label: 'Lắc đều nhận biết chất tan/không tan', done: tubesShaken, active: tubesAdded && !tubesShaken },
              { num: 3, label: 'Tăng nhiệt độ lên 100°C (487g)', done: solTemp >= 80, active: tubesShaken && solTemp < 80 },
            ]}
            currentHint={
              !tubesAdded
                ? 'Bước 1: Bấm "Cho 1g Đường, Muối, Đá vôi" vào 3 ống nghiệm đựng 5 mL nước.'
                : !tubesShaken
                ? 'Bước 2: Bấm "Lắc đều 3 ống nghiệm" để xem chất nào tan, chất nào không tan!'
                : 'Bước 3: Kéo thanh Nhiệt độ lên 100°C, bật Nghiền mịn & Khuấy đều để kiểm chứng độ tan của đường tăng từ 204 g lên 487 g/100 mL nước!'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* 5 Test Tubes SVG (Đường, Muối ăn, Cát sạch, Bột đá vôi, Mạt sắt — khớp 100% Câu 3 Bài kiểm tra!) */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="text-xs font-extrabold text-cyan-300">Thử độ tan 5 chất rắn (5 mL H₂O ở nhiệt độ thường)</div>
              <svg viewBox="0 0 360 175" className="w-full h-auto">
                <rect x="14" y="148" width="332" height="10" rx="3" fill="#78350f" />
                <rect x="20" y="68" width="320" height="6" rx="2" fill="#92400e" />
                {[
                  { x: 46, name: 'Đường', soluble: true, solidCol: '#fef9c3' },
                  { x: 113, name: 'Muối ăn', soluble: true, solidCol: '#ffffff' },
                  { x: 180, name: 'Cát sạch', soluble: false, solidCol: '#d97706' },
                  { x: 247, name: 'Đá vôi', soluble: false, solidCol: '#e7e5e4' },
                  { x: 314, name: 'Mạt sắt', soluble: false, solidCol: '#475569' },
                ].map((t) => (
                  <g key={t.name} transform={`translate(${t.x}, 25)`}>
                    <path
                      d="M -13 50 L 13 50 L 13 106 A 13 13 0 0 1 -13 106 Z"
                      fill={tubesShaken && !t.soluble ? 'rgba(203,213,225,0.52)' : 'rgba(56,189,248,0.38)'}
                    />
                    {tubesAdded && (!tubesShaken || !t.soluble) && (
                      <ellipse cx="0" cy="109" rx="10.5" ry="6" fill={t.solidCol} />
                    )}
                    <path
                      d="M -15 4 L -14 6 L -14 106 A 14 14 0 0 0 14 106 L 14 6 L 15 4"
                      fill="none"
                      stroke="#bae6fd"
                      strokeWidth="2.3"
                    />
                    <text x="0" y="138" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="bold">
                      {t.name}
                    </text>
                    {tubesShaken && (
                      <text x="0" y="149" textAnchor="middle" fill={t.soluble ? '#34d399' : '#fca5a5'} fontSize="7.5" fontWeight="900">
                        {t.soluble ? 'TAN' : 'KHÔNG TAN'}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTubesAdded(true);
                    setTubesShaken(false);
                    sound.playDropSound();
                  }}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-amber-200 border border-slate-700"
                >
                  🥄 B1: Thả 5 chất rắn
                </button>
                <button
                  type="button"
                  disabled={!tubesAdded}
                  onClick={() => {
                    setTubesShaken(true);
                    sound.playBubblePop();
                  }}
                  className="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 text-xs font-extrabold"
                >
                  🧪 B2: Lắc đều
                </button>
              </div>
            </div>

            {/* Temperature & Speed Factors — Đường phèn viên to vs nghiền nhỏ (Câu 8 Bài kiểm tra!) */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-amber-300">
                  🍬 Câu 8: Thử hòa tan nhanh nhất viên Đường phèn to
                </div>
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-orange-300 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5" /> Nhiệt độ nước (100 mL)
                  </span>
                  <span className="font-mono text-sm text-amber-300">{solTemp}°C</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={solTemp}
                  onChange={(e) => setSolTemp(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFineGrain((v) => !v)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border ${
                      fineGrain ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    {fineGrain ? '✨ Đã nghiền nhỏ mịn' : '🪨 Giữ nguyên viên to'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStirFactor((v) => !v)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border ${
                      stirFactor ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    {stirFactor ? '🥢 Đang khuấy đều' : '⏸ Để yên không khuấy'}
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold">Lượng đường tan tối đa / 100 mL H₂O</div>
                  <div className="text-xl font-black text-cyan-300 font-mono">
                    {Math.round(Math.max(180, 204 + ((solTemp - 20) / 80) * (487 - 204)))} g
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-bold">Thời gian tan ước tính</div>
                  <div className="text-lg font-black text-emerald-400 font-mono">
                    {Math.max(8, Math.round(120 / ((1 + Math.max(0, solTemp - 10) / 35) * (fineGrain ? 2.0 : 1) * (stirFactor ? 2.2 : 1))))}s
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 5. AQUARIUM FISH & OXYGEN GAS SOLUBILITY (HÌNH 16.4) + SODA CO2       */}
      {/* ===================================================================== */}
      {activeSim === 'gas_aquarium' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Quan sát bể cá đủ O₂', done: true, active: aeratorOn && tankTemp < 30 },
              { num: 2, label: 'Thử tắt O₂ hoặc tăng nhiệt độ >34°C', done: fishState !== 'healthy', active: fishState === 'healthy' },
              { num: 3, label: 'Mở nắp chai nước ngọt CO₂', done: sodaOpen, active: !sodaOpen },
            ]}
            currentHint={
              fishState === 'dead'
                ? '💀 Cá đã chết ngạt vì cạn Oxygen hòa tan! Hãy bấm "🚑 Cấp cứu bể cá" để bật lại máy sục O₂ và hạ nhiệt độ nước!'
                : fishState === 'gasping'
                ? '⚠️ Nồng độ O₂ thấp! Cá phải ngoi lên sát mặt nước đớp khí. Nếu tiếp tục tắt sục khí hoặc đun nóng, cá sẽ chết!'
                : 'Thử TẮT máy sục O₂ hoặc kéo nhiệt độ nước lên >35°C (chất khí tan ít hơn trong nước nóng!) để quan sát phản ứng của đàn cá.'
            }
          />

          <div className="rounded-2xl bg-[#07111e] border border-slate-800 p-2">
            <svg viewBox="0 0 540 245" className="w-full h-auto">
              {/* LEFT: AQUARIUM TANK (x: 16..376, y: 18..225) */}
              <rect
                x="18"
                y="24"
                width="356"
                height="198"
                rx="10"
                fill={fishState === 'dead' ? '#1e293b' : tankTemp > 33 ? '#0e7490' : '#0369a1'}
                stroke="#38bdf8"
                strokeWidth="3"
              />
              {/* Sandy seabed */}
              <path d="M 20 202 Q 110 194 200 202 T 372 200 L 372 220 L 20 220 Z" fill="#d97706" opacity="0.55" />
              {/* Swaying Seaweed & Coral Reef */}
              {[65, 155, 285, 335].map((kx, idx) => {
                const sway = Math.sin(tickAnim * 0.12 + idx) * 6;
                return (
                  <path
                    key={idx}
                    d={`M ${kx} 206 Q ${kx + sway} 178 ${kx - sway * 0.6} 152`}
                    stroke="#10b981"
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                  />
                );
              })}
              <circle cx="230" cy="202" r="14" fill="#fb7185" opacity="0.85" />
              <circle cx="244" cy="205" r="10" fill="#f43f5e" opacity="0.85" />

              {/* Air stone & Rising O2 Bubbles */}
              <rect x="38" y="202" width="28" height="10" rx="4" fill="#475569" />
              <line x1="32" y1="24" x2="42" y2="202" stroke="#94a3b8" strokeWidth="2" />
              {aeratorOn &&
                Array.from({ length: 12 }).map((_, i) => {
                  const by = 198 - (((tickAnim * 3.5 + i * 16) % 168));
                  const bx = 52 + Math.sin(tickAnim * 0.2 + i) * 7;
                  return <circle key={i} cx={bx} cy={by} r={2.5 + (i % 2)} fill="rgba(224,242,254,0.8)" />;
                })}

              {/* Animated Vector Fish (3 colorful fish swimming & wagging tails!) */}
              {[
                { id: 0, body: '#fb923c', fin: '#fde047', speed: 1.5, baseY: 86 },
                { id: 1, body: '#f43f5e', fin: '#fecdd3', speed: 1.15, baseY: 135 },
                { id: 2, body: '#facc15', fin: '#fef08a', speed: 1.35, baseY: 165 },
              ].map((f) => {
                const cycle = ((tickAnim * f.speed + f.id * 95) % 480);
                const goingRight = cycle < 240;
                const fx = fishState === 'dead'
                  ? 95 + f.id * 82
                  : goingRight
                  ? 65 + cycle
                  : 65 + (480 - cycle);
                const fy =
                  fishState === 'dead'
                    ? 39
                    : fishState === 'gasping'
                    ? 44 + Math.sin(tickAnim * 0.3 + f.id) * 4
                    : f.baseY + Math.sin(tickAnim * 0.18 + f.id) * 8;
                const wag = fishState === 'dead' ? 0 : Math.sin(tickAnim * 0.7 + f.id) * 5;
                const flipX = goingRight ? 1 : -1;
                const flipY = fishState === 'dead' ? -1 : 1;

                return (
                  <g key={f.id} transform={`translate(${fx}, ${fy}) scale(${flipX}, ${flipY})`}>
                    {/* Tail fin */}
                    <polygon points={`-16,0 -27,${-9 + wag} -27,${9 + wag}`} fill={f.fin} />
                    {/* Fish oval body */}
                    <ellipse cx="0" cy="0" rx="17" ry="10.5" fill={f.body} />
                    {/* Eye (X when dead, bright circle when alive) */}
                    {fishState === 'dead' ? (
                      <text x="7" y="3" fontSize="8" fontWeight="900" fill="#0f172a">✕</text>
                    ) : (
                      <circle cx="9" cy="-2.5" r="2.3" fill="#0f172a" />
                    )}
                  </g>
                );
              })}

              {/* Status badge inside tank */}
              <rect x="28" y="32" width="170" height="22" rx="11" fill="rgba(2,6,23,0.78)" />
              <text x="113" y="47" textAnchor="middle" fill={fishState === 'healthy' ? '#34d399' : '#fda4af'} fontSize="10" fontWeight="900">
                O₂ hòa tan: {o2MgL.toFixed(1)} mg/L ({tankTemp}°C)
              </text>

              {/* RIGHT: 2 CARBONATED SODA BOTTLES — COLD (4°C) vs WARM (35°C) (Khớp Câu 5 Bài kiểm tra!) */}
              <g transform="translate(422, 36)">
                <text x="0" y="-14" textAnchor="middle" fill="#7dd3fc" fontSize="9" fontWeight="900">
                  ❄️ Chai Lạnh (4°C)
                </text>
                <path
                  d="M -9 14 L 9 14 L 12 40 L 20 58 L 20 172 Q 20 180 12 180 L -12 180 Q -20 180 -20 172 L -20 58 L -12 40 Z"
                  fill="rgba(120, 53, 15, 0.78)"
                  stroke="#7dd3fc"
                  strokeWidth="2.2"
                />
                <rect x="-19" y="92" width="38" height="26" fill="#0284c7" />
                <text x="0" y="108" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="900">
                  4°C
                </text>
                <rect
                  x="-11"
                  y={sodaOpen ? -6 : 6}
                  width="22"
                  height="8"
                  rx="2"
                  fill="#0ea5e9"
                  transform={sodaOpen ? 'rotate(-18)' : undefined}
                />
                {sodaOpen &&
                  Array.from({ length: 4 }).map((_, i) => {
                    const cy = 165 - (((tickAnim * 2 + i * 32) % 130));
                    return <circle key={i} cx={-8 + ((i * 5) % 16)} cy={cy} r="2" fill="#e0f2fe" />;
                  })}
                <text x="0" y="196" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="bold">
                  {sodaOpen ? 'Giữ nhiều CO₂!' : 'Đang đóng'}
                </text>
              </g>

              <g transform="translate(495, 36)">
                <text x="0" y="-14" textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="900">
                  ☀️ Chai Ấm (35°C)
                </text>
                <path
                  d="M -9 14 L 9 14 L 12 40 L 20 58 L 20 172 Q 20 180 12 180 L -12 180 Q -20 180 -20 172 L -20 58 L -12 40 Z"
                  fill="rgba(120, 53, 15, 0.72)"
                  stroke="#fb923c"
                  strokeWidth="2.2"
                />
                <rect x="-19" y="92" width="38" height="26" fill="#dc2626" />
                <text x="0" y="108" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="900">
                  35°C
                </text>
                <rect
                  x="-11"
                  y={sodaOpen ? -14 : 6}
                  width="22"
                  height="8"
                  rx="2"
                  fill="#ef4444"
                  transform={sodaOpen ? 'rotate(28)' : undefined}
                />
                {sodaOpen &&
                  Array.from({ length: 18 }).map((_, i) => {
                    const cy = 172 - (((tickAnim * 5.2 + i * 11) % 192));
                    return <circle key={i} cx={-12 + ((i * 7) % 24)} cy={cy} r="2.7" fill="#fef3c7" />;
                  })}
                <text x="0" y="196" textAnchor="middle" fill="#fdba74" fontSize="8.5" fontWeight="bold">
                  {sodaOpen ? 'Thoát khí mạnh!' : 'Đang đóng'}
                </text>
              </g>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
            <button
              type="button"
              onClick={() => {
                setAeratorOn((v) => !v);
                sound.playBubblePop();
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                aeratorOn ? 'bg-cyan-500 text-slate-950' : 'bg-rose-600 text-white'
              }`}
            >
              <Wind className="w-4 h-4" />
              <span>{aeratorOn ? 'Máy sục O₂: ĐANG BẬT' : 'Máy sục O₂: ĐÃ TẮT'}</span>
            </button>

            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-slate-300">🌡️ Nhiệt độ bể cá</span>
                <span className="text-orange-300 font-mono">{tankTemp}°C</span>
              </div>
              <input
                type="range"
                min={16}
                max={44}
                value={tankTemp}
                onChange={(e) => setTankTemp(Number(e.target.value))}
                className="w-full accent-orange-500"
              />
            </div>

            {fishState === 'dead' ? (
              <button
                type="button"
                onClick={() => {
                  setAeratorOn(true);
                  setTankTemp(23);
                  setO2MgL(8.2);
                  sound.playSuccessChime();
                }}
                className="py-2.5 px-3 rounded-xl text-xs font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 animate-pulse"
              >
                🚑 Cấp cứu bể cá ngay!
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSodaOpen((v) => !v);
                  sound.playBubblePop();
                }}
                className="py-2.5 px-3 rounded-xl text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-slate-950"
              >
                {sodaOpen ? '🫧 Đóng nắp chai nước ngọt' : '🍾 Mở nắp chai nước ngọt'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 6. FILTRATION OF MUDDY WATER (BÀI 17 - HÌNH 17.4)                     */}
      {/* ===================================================================== */}
      {activeSim === 'filter_mud' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Để lắng bùn nặng xuống đáy', done: mudStep !== 'stirred', active: mudStep === 'stirred' },
              { num: 2, label: 'Gạn rót dọc theo đũa qua phễu giấy lọc', done: mudStep === 'done', active: mudStep === 'settled' || mudStep === 'pouring' },
            ]}
            currentHint={
              mudStep === 'stirred'
                ? 'Bước 1: Cốc nước đang lẫn đất bùn rất đục. Hãy bấm "Bước 1: Để yên cho bùn nặng lắng bớt".'
                : mudStep === 'settled'
                ? 'Bước 2: Bấm "Bước 2: Rót nước gạn dọc đũa thủy tinh vào phễu giấy lọc" để tách sạch các hạt bùn lơ lửng!'
                : mudStep === 'pouring'
                ? `Đang lọc qua giấy lọc (${filtratePct}%)... Bùn bị giữ lại trên phễu, nước lọc trong vắt chảy xuống cốc hứng!`
                : '✅ Hoàn thành! Bạn đã thu được nước lọc hoàn toàn trong suốt đúng chuẩn Hình 17.4 SGK!'
            }
          />

          <div className="rounded-2xl bg-[#0b1220] border border-slate-800 p-2">
            <svg viewBox="0 0 520 265" className="w-full h-auto">
              {/* Retort Stand (Giá sắt đỡ phễu lọc) */}
              <rect x="200" y="246" width="130" height="8" rx="3" fill="#475569" />
              <line x1="222" y1="26" x2="222" y2="246" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
              <line x1="222" y1="112" x2="275" y2="112" stroke="#94a3b8" strokeWidth="4" />

              {/* Left Muddy Beaker (tilts to pour when pouring!) */}
              <g transform={mudStep === 'pouring' ? 'translate(225, 42) rotate(52)' : 'translate(88, 152)'}>
                <rect
                  x="-28"
                  y="-34"
                  width="56"
                  height="68"
                  rx="4"
                  fill={mudStep === 'stirred' ? 'rgba(146, 64, 14, 0.85)' : 'rgba(180, 83, 9, 0.38)'}
                />
                {mudStep !== 'stirred' && (
                  <rect x="-27" y="18" width="54" height="16" rx="3" fill="#78350f" />
                )}
                <path d="M -30 -44 L -30 30 Q -30 36 -24 36 L 24 36 Q 30 36 30 30 L 30 -44" fill="none" stroke="#bae6fd" strokeWidth="2.8" />
                <text x="0" y="52" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="bold">
                  {mudStep === 'stirred' ? 'Nước lẫn đất' : 'Đã lắng bớt'}
                </text>
              </g>

              {/* Guiding glass rod & pouring stream during filtration */}
              {mudStep === 'pouring' && (
                <g>
                  <line x1="258" y1="30" x2="282" y2="105" stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="262" y1="48" x2="280" y2="104" stroke="#b45309" strokeWidth="3" strokeDasharray="5,3" />
                </g>
              )}

              {/* Glass Filter Funnel + White Filter Paper Cone (Hình 17.4) */}
              <g transform="translate(285, 86)">
                {/* Outer glass funnel */}
                <polygon points="-34,0 34,0 5,48 5,86 -5,86 -5,48" fill="rgba(186,230,253,0.12)" stroke="#bae6fd" strokeWidth="2.5" />
                {/* White filter paper cone */}
                <polygon points="-29,3 29,3 0,46" fill="rgba(248,250,252,0.9)" />
                {/* Retained brown mud residue on filter paper */}
                {(mudStep === 'pouring' || mudStep === 'done') && (
                  <polygon
                    points={`${-18 * (filtratePct / 100)},24 ${18 * (filtratePct / 100)},24 0,45`}
                    fill="#78350f"
                  />
                )}
                {/* Clear filtrate drops falling into receiving beaker */}
                {mudStep === 'pouring' && (
                  <circle cx="0" cy={90 + ((tickAnim * 4) % 36)} r="2.8" fill="#38bdf8" />
                )}
              </g>

              {/* Receiving Beaker (Nước lọc trong vắt) */}
              <g transform="translate(285, 206)">
                {filtratePct > 0 && (
                  <rect
                    x="-30"
                    y={36 - (filtratePct / 100) * 48}
                    width="60"
                    height={(filtratePct / 100) * 48}
                    rx="4"
                    fill="rgba(56, 189, 248, 0.5)"
                  />
                )}
                <path d="M -32 -28 L -32 32 Q -32 38 -26 38 L 26 38 Q 32 38 32 32 L 32 -28" fill="none" stroke="#bae6fd" strokeWidth="2.8" />
                <text x="58" y="14" fill="#7dd3fc" fontSize="10" fontWeight="bold">
                  {filtratePct >= 100 ? '💧 Nước lọc trong suốt!' : 'Cốc hứng nước lọc'}
                </text>
              </g>
            </svg>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMudStep('settled');
                sound.playDropSound();
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold ${
                mudStep === 'stirred' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-emerald-300'
              }`}
            >
              ⏳ Bước 1: Để yên lắng bùn nặng
            </button>
            <button
              type="button"
              disabled={mudStep === 'stirred' || mudStep === 'pouring'}
              onClick={() => {
                setFiltratePct(0);
                setMudStep('pouring');
                sound.playBubblePop();
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950"
            >
              🧪 Bước 2: Gạn & Rót qua phễu giấy lọc
            </button>
            <button
              type="button"
              onClick={() => {
                setMudStep('stirred');
                setFiltratePct(0);
              }}
              className="px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
            >
              Làm lại
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 7. SEPARATORY FUNNEL OIL & WATER (BÀI 17 - HÌNH 17.6)                 */}
      {/* ===================================================================== */}
      {activeSim === 'separatory_funnel' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Để yên tách thành 2 lớp', done: funnelStage === 'separated', active: funnelStage === 'emulsion' },
              { num: 2, label: 'Mở khóa từ từ cho nước chảy xuống', done: waterInFunnel < 90, active: funnelStage === 'separated' && waterInFunnel >= 90 },
              { num: 3, label: 'Đóng khóa ngay khi dầu chạm khóa!', done: perfectExtraction, active: stopcockOpen || (waterInFunnel < 90 && !perfectExtraction) },
            ]}
            currentHint={
              funnelStage === 'emulsion'
                ? 'Hỗn hợp vừa lắc đang đục (nhũ tương). Hãy bấm "Để yên tách thành 2 lớp" trên giá sắt.'
                : perfectExtraction
                ? '🏆 TUYỆT ĐỈNH! Bạn đã khóa phễu chiết chính xác 100% — Nước chảy hết xuống cốc, Dầu ăn giữ nguyên trên phễu!'
                : oilInBeaker > 0
                ? '⚠️ Khóa hơi trễ nên dầu ăn đã chảy lẫn xuống cốc! Bấm "Đặt lại phễu chiết" để thử tài khéo tay lại nhé!'
                : stopcockOpen
                ? `👀 Chú ý vạch phân cách! Nước còn ${Math.round(waterInFunnel)}% — Bấm ĐÓNG KHÓA ngay khi nước vừa cạn về 0%!`
                : 'Bấm "Mở khóa phễu chiết từ từ" cho lớp Nước (nặng hơn, ở dưới) chảy xuống cốc hứng.'
            }
          />

          <div className="rounded-2xl bg-[#0b1220] border border-slate-800 p-2">
            <svg viewBox="0 0 520 280" className="w-full h-auto">
              {/* Iron Retort Stand */}
              <rect x="175" y="260" width="150" height="8" rx="3" fill="#475569" />
              <line x1="196" y1="20" x2="196" y2="260" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
              <line x1="196" y1="98" x2="260" y2="98" stroke="#94a3b8" strokeWidth="4.5" />

              {/* Pear-shaped Separatory Funnel centered at x=265 */}
              <defs>
                <clipPath id="pearFunnelClip">
                  <path d="M 255 34 L 275 34 L 278 48 C 308 62 308 106 272 138 L 269 152 L 261 152 L 258 138 C 222 106 222 62 252 48 Z" />
                </clipPath>
              </defs>

              <g clipPath="url(#pearFunnelClip)">
                {funnelStage === 'emulsion' ? (
                  <rect x="218" y="58" width="96" height="95" fill="rgba(250, 204, 21, 0.65)" />
                ) : (
                  <>
                    {/* Water bottom layer: height proportional to waterInFunnel */}
                    {(() => {
                      const waterH = (waterInFunnel / 100) * 52;
                      const oilH = Math.max(0, 38 - (oilInBeaker / 100) * 38);
                      const waterTop = 152 - waterH;
                      const oilTop = waterTop - oilH;
                      return (
                        <>
                          <rect x="218" y={oilTop} width="96" height={oilH} fill="rgba(250, 204, 21, 0.92)" />
                          <rect x="218" y={waterTop} width="96" height={waterH} fill="rgba(56, 189, 248, 0.65)" />
                        </>
                      );
                    })()}
                  </>
                )}
              </g>

              {/* Funnel Glass Outline + Stopcock + Stem */}
              <path
                d="M 255 34 L 275 34 L 278 48 C 308 62 308 106 272 138 L 269 152 L 269 186 L 261 186 L 261 152 L 258 138 C 222 106 222 62 252 48 Z"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="2.6"
              />
              {/* Stopcock PTFE Valve */}
              <g transform="translate(265, 162)">
                <rect x="-14" y="-4" width="28" height="8" rx="3" fill="#e2e8f0" />
                {/* Handle: vertical when OPEN, horizontal when CLOSED */}
                {stopcockOpen ? (
                  <rect x="-4" y="-11" width="8" height="22" rx="3" fill="#10b981" />
                ) : (
                  <rect x="-16" y="-4" width="32" height="8" rx="3" fill="#ef4444" />
                )}
              </g>
              <text x="305" y="166" fill={stopcockOpen ? '#34d399' : '#fca5a5'} fontSize="10" fontWeight="900">
                Khóa: {stopcockOpen ? 'ĐANG MỞ' : 'ĐANG ĐÓNG'}
              </text>

              {/* Stream flowing down into receiving beaker */}
              {stopcockOpen && (waterInFunnel > 0 || oilInBeaker < 100) && (
                <line
                  x1="265"
                  y1="186"
                  x2="265"
                  y2="252"
                  stroke={waterInFunnel > 0 ? '#38bdf8' : '#facc15'}
                  strokeWidth="3.5"
                />
              )}

              {/* Receiving Beaker below */}
              <g transform="translate(265, 224)">
                {(() => {
                  const collectedWaterH = ((100 - waterInFunnel) / 100) * 34;
                  const collectedOilH = (oilInBeaker / 100) * 18;
                  return (
                    <>
                      {collectedOilH > 0 && (
                        <rect
                          x="-29"
                          y={32 - collectedWaterH - collectedOilH}
                          width="58"
                          height={collectedOilH}
                          fill="rgba(250, 204, 21, 0.92)"
                        />
                      )}
                      {collectedWaterH > 0 && (
                        <rect
                          x="-29"
                          y={32 - collectedWaterH}
                          width="58"
                          height={collectedWaterH}
                          rx="3"
                          fill="rgba(56, 189, 248, 0.65)"
                        />
                      )}
                    </>
                  );
                })()}
                <path d="M -31 -22 L -31 28 Q -31 34 -25 34 L 25 34 Q 31 34 31 28 L 31 -22" fill="none" stroke="#bae6fd" strokeWidth="2.6" />
              </g>

              {/* Layer Labels */}
              <text x="335" y="84" fill="#fde047" fontSize="10" fontWeight="bold">← Dầu ăn (nhẹ hơn, nổi ở trên)</text>
              <text x="335" y="122" fill="#7dd3fc" fontSize="10" fontWeight="bold">← Nước (nặng hơn, chìm ở dưới)</text>
            </svg>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setStopcockOpen(false);
                setFunnelStage('emulsion');
                setWaterInFunnel(100);
                setOilInBeaker(0);
              }}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700"
            >
              🔄 Lắc trộn lại
            </button>
            {funnelStage === 'emulsion' && (
              <button
                type="button"
                onClick={() => {
                  setFunnelStage('separated');
                  sound.playDropSound();
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-sky-400 text-slate-950"
              >
                ⏳ B1: Để yên tách thành 2 lớp
              </button>
            )}
            <button
              type="button"
              disabled={funnelStage !== 'separated'}
              onClick={() => {
                setStopcockOpen((v) => !v);
                sound.playDropSound();
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all disabled:opacity-40 ${
                stopcockOpen
                  ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {stopcockOpen ? '🛑 ĐÓNG KHÓA PHỄU CHIẾT NGAY!' : '💧 Mở khóa phễu chiết từ từ'}
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 8. MAGNET SEPARATING IRON FILINGS FROM DRY SAND (CÂU 9 BÀI KIỂM TRA)  */}
      {/* ===================================================================== */}
      {activeSim === 'magnet_iron_sand' && (
        <div className="space-y-3">
          <StepCoachBar
            steps={[
              { num: 1, label: 'Quan sát hỗn hợp Mạt sắt + Cát khô', done: true, active: !magnetActive },
              { num: 2, label: 'Đưa Nam châm chữ U lại gần hút sạch Mạt sắt', done: magnetActive, active: !magnetActive },
            ]}
            currentHint={
              !magnetActive
                ? 'Hỗn hợp trên khay gồm Cát khô vàng và Mạt sắt đen (Fe). Hãy bấm "🧲 Đưa Nam châm lại gần" để tách mạt sắt dựa vào từ tính!'
                : '✅ Hoàn thành! Mạt sắt (Fe) có từ tính bị nam châm hút sạch lên hai cực N – S, còn cát khô không bị hút ở lại nguyên trên khay!'
            }
          />

          <div className="rounded-2xl bg-[#0b1220] border border-slate-800 p-2">
            <svg viewBox="0 0 520 245" className="w-full h-auto">
              {/* U-Shaped Horseshoe Magnet (drops down when active!) */}
              <g
                transform={`translate(260, ${magnetActive ? 102 : 42})`}
                style={{ transition: 'transform 0.55s ease-out' }}
              >
                <path
                  d="M -38 35 L -38 -15 A 38 38 0 0 1 38 -15 L 38 35 L 20 35 L 20 -15 A 20 20 0 0 0 -20 -15 L -20 35 Z"
                  fill="#ef4444"
                  stroke="#fca5a5"
                  strokeWidth="2"
                />
                {/* Blue S-pole tip & Red N-pole tip */}
                <rect x="-38" y="18" width="18" height="17" fill="#ef4444" />
                <rect x="20" y="18" width="18" height="17" fill="#2563eb" />
                <text x="-29" y="30" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="900">N</text>
                <text x="29" y="30" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="900">S</text>

                {/* Iron filings stuck to magnet poles when active */}
                {magnetActive &&
                  Array.from({ length: 18 }).map((_, i) => (
                    <circle
                      key={i}
                      cx={i % 2 === 0 ? -29 + ((i * 5) % 16) - 8 : 29 + ((i * 5) % 16) - 8}
                      cy={39 + (i % 4) * 3.5}
                      r="2.8"
                      fill="#94a3b8"
                      stroke="#1e293b"
                      strokeWidth="0.8"
                    />
                  ))}
              </g>

              {/* Porcelain Dish with Dry Sand + Iron Filings */}
              <path
                d="M 145 190 Q 260 228 375 190 L 365 215 Q 260 244 155 215 Z"
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              {/* Dry Yellow Sand Mound (always stays in dish) */}
              <path d="M 162 194 Q 260 162 358 194 Q 260 218 162 194 Z" fill="#d97706" opacity="0.88" />
              {/* Sand grain dots */}
              {Array.from({ length: 24 }).map((_, i) => (
                <circle key={`s_${i}`} cx={180 + ((i * 19) % 160)} cy={186 + (i % 4) * 4} r="1.8" fill="#fef08a" />
              ))}
              {/* Iron Filings remaining in dish BEFORE magnet is activated */}
              {!magnetActive &&
                Array.from({ length: 20 }).map((_, i) => (
                  <rect
                    key={`fe_${i}`}
                    x={182 + ((i * 17) % 156)}
                    y={180 + (i % 5) * 4}
                    width="5"
                    height="2.5"
                    rx="1"
                    fill="#334155"
                    transform={`rotate(${i * 23} ${184 + ((i * 17) % 156)} ${181 + (i % 5) * 4})`}
                  />
                ))}

              <text x="260" y="238" textAnchor="middle" fill="#fde047" fontSize="10.5" fontWeight="bold">
                {magnetActive ? '✨ Cát khô sạch ở lại khay • Mạt sắt (Fe) đã dính lên Nam châm!' : 'Khay hỗn hợp: Cát khô + Mạt sắt (Fe)'}
              </text>
            </svg>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMagnetActive((v) => !v);
                sound.playSuccessChime();
                if (!magnetActive) onCompleteLesson?.();
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all ${
                magnetActive
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                  : 'bg-rose-500 hover:bg-rose-400 text-white shadow-md'
              }`}
            >
              {magnetActive ? '🔄 Thả mạt sắt lại vào cát để làm lại' : '🧲 Đưa Nam châm lại gần hút Mạt sắt'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Khtn6InteractiveLectureStage;
