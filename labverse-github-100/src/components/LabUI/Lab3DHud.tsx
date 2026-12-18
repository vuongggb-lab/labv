// src/components/LabUI/Lab3DHud.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Flame,
  RotateCcw,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  AlertTriangle,
  Thermometer,
  Droplets,
  ArrowRightLeft,
  X,
  BotMessageSquare,
  Sparkles,
  RefreshCw,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Zap,
  Home,
  Star,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Flag,
  ShieldAlert,
  ShieldCheck,
  Atom,
  ListOrdered,
} from 'lucide-react';
import { openReportBugModal } from '../common/ReportBugModal';
import {
  GUIDED_PRESETS_3D,
  SHOWCASE_PRESETS_3D,
  VesselKind,
  useLab3DStore,
} from '../../store/lab3DStore';
import { ChemFormula } from '../common/ChemFormula';
import { sound } from '../../services/soundService';
import { useGraphicsStore } from '../Lab3D/realism/RenderPipeline';
import { CHEMICAL_INVENTORY, ChemicalCategory } from '../../data/virtualLabData';
import { getDefaultSolidForm } from '../Lab3D/environment/shelfLayout';

export const Lab3DHud: React.FC<{ onOpenSafetyRules?: () => void }> = ({ onOpenSafetyRules }) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const {
    vessels,
    selectedVesselId,
    benchReagents,
    interactionMode,
    setInteractionMode,
    activePresetId,
    guidedStepIndex,
    isPlayingGuided,
    setIsPlayingGuided,
    selectGuidedPreset,
    launchShowcasePreset,
    nextGuidedStep,
    prevGuidedStep,
    toggleHeatVessel,
    setVesselTargetTemp,
    toggleStirVessel,
    toggleElectrolyzeVessel,
    toggleMembraneVessel,
    titrateFromBurette,
    fillBuretteStandard,
    resetBuretteCounter,
    fadeTitrationEndpoint,
    pourBetweenVessels,
    spawnVessel,
    removeVessel,
    clearVessel,
    replaceShatteredVessel,
    placeReagentOnBench,
    clearBenchReagents,
    resetLab,
    safetyAlert,
    clearSafetyAlert,
    isAiChatOpen,
    setIsAiChatOpen,
    isMicroIonView,
    toggleMicroIonView,
    isPpeEquipped,
    togglePpeEquipped,
  } = useLab3DStore();

  const [splintMsg, setSplintMsg] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const { qualityMode, toggleQualityMode } = useGraphicsStore();
  const [showShowcase, setShowShowcase] = useState(false);
  const [showVesselMenu, setShowVesselMenu] = useState(false);
  const [showChemMenu, setShowChemMenu] = useState(false);
  const [showReactionTimeline, setShowReactionTimeline] = useState(false);
  const [chemMenuCat, setChemMenuCat] = useState<'popular' | ChemicalCategory>('popular');
  const [chemMenuSearch, setChemMenuSearch] = useState('');
  const [mobileGuidedExpanded, setMobileGuidedExpanded] = useState(false);
  const [guidedSlowMode, setGuidedSlowMode] = useState(true);
  const [compactHud, setCompactHud] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [autoTitrating, setAutoTitrating] = useState(false);
  const [endpointRemainingSec, setEndpointRemainingSec] = useState<number | null>(null);

  useEffect(() => {
    const endpointVessel = vessels.find((v) => v.titrationEndpointReachedAt && !v.titrationEndpointFaded);
    if (!endpointVessel || !endpointVessel.titrationEndpointReachedAt) {
      setEndpointRemainingSec(null);
      return;
    }
    const reachedAt = endpointVessel.titrationEndpointReachedAt;
    const vId = endpointVessel.id;
    const updateCountdown = () => {
      const elapsed = Math.floor((Date.now() - reachedAt) / 1000);
      const rem = Math.max(0, 30 - elapsed);
      setEndpointRemainingSec(rem);
      if (rem <= 0) {
        fadeTitrationEndpoint(vId);
      }
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 500);
    return () => window.clearInterval(timer);
  }, [vessels, fadeTitrationEndpoint]);

  const QUICK_VESSEL_GROUPS: Array<{
    group: string;
    items: Array<{ kind: VesselKind; label: string; cap: string }>;
  }> = [
    {
      group: isEn ? 'Reaction Glassware' : 'Chứa & Phản ứng',
      items: [
        { kind: 'beaker', label: isEn ? 'Glass Beaker' : 'Cốc thủy tinh (Beaker)', cap: '250 mL' },
        { kind: 'erlenmeyer', label: isEn ? 'Erlenmeyer Flask' : 'Bình tam giác (Erlenmeyer)', cap: '250 mL' },
        { kind: 'test_tube', label: isEn ? 'Test Tube + Rack' : 'Ống nghiệm + Giá đỡ', cap: '20 mL' },
        { kind: 'round_flask', label: isEn ? 'Round-Bottom Flask + Cork Ring' : 'Bình cầu đáy tròn + Vòng bần', cap: '250 mL' },
        { kind: 'crystallizing_dish', label: isEn ? 'Crystallizing Dish' : 'Chậu kết tinh miệng rộng', cap: '200 mL' },
      ],
    },
    {
      group: isEn ? 'Measuring, Titration & Heating' : 'Đo lường, Chuẩn độ & Nung',
      items: [
        { kind: 'graduated_cylinder', label: isEn ? 'Graduated Cylinder' : 'Ống đong chia vạch', cap: '100 mL' },
        { kind: 'volumetric_flask', label: isEn ? 'Volumetric Flask' : 'Bình định mức cổ dài', cap: '250 mL' },
        { kind: 'burette', label: isEn ? 'Titration Burette + Stand' : 'Buret chuẩn độ + Giá sắt', cap: '50 mL' },
        { kind: 'separatory_funnel', label: isEn ? 'Separatory Funnel' : 'Phễu chiết tách lớp', cap: '250 mL' },
        { kind: 'watch_glass', label: isEn ? 'Porcelain Evaporating Dish' : 'Chén sứ nung tráng men', cap: '60 mL' },
      ],
    },
  ];

  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];
  const otherVessel = vessels.find((v) => v.id !== selectedVessel?.id);
  const buretteVessel = vessels.find((v) => v.kind === 'burette');
  const activePreset = GUIDED_PRESETS_3D.find((p) => p.id === activePresetId) || GUIDED_PRESETS_3D[0];

  useEffect(() => {
    if (!autoTitrating || !buretteVessel || buretteVessel.liquidVolumeMl <= 0) {
      if (autoTitrating) setAutoTitrating(false);
      return;
    }
    const t = setInterval(() => {
      titrateFromBurette(0.1);
    }, 280);
    return () => clearInterval(t);
  }, [autoTitrating, buretteVessel, titrateFromBurette]);

  useEffect(() => {
    if (interactionMode !== 'guided' || !isPlayingGuided) return;
    const timer = setInterval(() => {
      nextGuidedStep();
    }, guidedSlowMode ? 4500 : 2800);
    return () => clearInterval(timer);
  }, [interactionMode, isPlayingGuided, nextGuidedStep, guidedSlowMode]);

  const handleTestSplint = () => {
    if (!selectedVessel?.gasBubbles) {
      sound.playBeep();
      setSplintMsg(isEn ? 'No gas is evolving in this vessel to test with a splint.' : 'Chưa có khí thoát ra trong bình này để thử que đóm.');
      return;
    }
    const f = (selectedVessel.gasFormula || '').toUpperCase();
    if (f.includes('O2') || f.includes('O₂')) {
      sound.playSuccessChime();
      setSplintMsg(isEn ? '🔥 O₂ gas relights the glowing wooden splint brightly!' : '🔥 Khí O₂ làm que đóm còn tàn đỏ bùng cháy sáng rực!');
    } else if (f.includes('H2') || f.includes('H₂')) {
      sound.playHazardWarning();
      setSplintMsg(isEn ? '💥 H₂ gas burns with a pale blue flame and characteristic squeaky "pop"!' : '💥 Khí H₂ cháy với ngọn lửa xanh nhạt và phát tiếng nổ "bốp" đặc trưng!');
    } else if (f.includes('CO2') || f.includes('CO₂')) {
      sound.playBeep();
      setSplintMsg(isEn ? '💨 CO₂ does not support combustion and extinguishes the splint immediately!' : '💨 Khí CO₂ không duy trì sự cháy, làm tắt que đóm ngay lập tức!');
    } else {
      sound.playBubblePop();
      setSplintMsg(isEn ? `Gas evolving: ${selectedVessel.gasName || selectedVessel.gasFormula}.` : `Đang giải phóng khí ${selectedVessel.gasName || selectedVessel.gasFormula}.`);
    }
  };

  return (
    <div className="flex flex-col space-y-1.5 sm:space-y-2 p-1.5 sm:p-2.5 bg-slate-900/95 border-b border-slate-800 text-white shrink-0">
      {/* Row 1: Home + Mode Switcher + Quick System Controls (1 hàng gọn trên điện thoại dọc) */}
      <div className="flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar lg:flex-wrap">
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            to="/"
            className="px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 flex items-center space-x-1 shrink-0"
            title={isEn ? 'Exit Lab to Home' : 'Thoát Lab về Trang chủ'}
          >
            <Home className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">{isEn ? 'Home' : 'Trang chủ'}</span>
          </Link>

          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-700 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowShowcase(false);
                setInteractionMode('manual');
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors ${
                interactionMode === 'manual' && !showShowcase ? 'bg-cyan-500 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              <span className="sm:hidden">{isEn ? 'Sandbox' : 'Tự do'}</span>
              <span className="hidden sm:inline">{isEn ? 'Free Sandbox' : 'Tự thao tác'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowShowcase(false);
                setInteractionMode('guided');
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors ${
                interactionMode === 'guided' && !showShowcase ? 'bg-emerald-500 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              <span className="sm:hidden">{isEn ? 'Guided' : 'Mẫu'}</span>
              <span className="hidden sm:inline">{isEn ? 'Guided Labs' : 'Thí nghiệm mẫu'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowShowcase((v) => !v)}
              className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap flex items-center space-x-1 transition-colors ${
                showShowcase
                  ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950'
                  : 'text-amber-300 hover:text-amber-200'
              }`}
              title={isEn ? 'Most Spectacular 3D Chemistry Reactions' : 'Bộ sưu tập phản ứng hóa học 3D đẹp mắt nhất'}
            >
              <Star className="w-3 h-3 fill-current shrink-0" />
              <span className="sm:hidden">{isEn ? `Top (${SHOWCASE_PRESETS_3D.length})` : `Đẹp (${SHOWCASE_PRESETS_3D.length})`}</span>
              <span className="hidden sm:inline">{isEn ? `Showcase (${SHOWCASE_PRESETS_3D.length})` : `Phản ứng đẹp (${SHOWCASE_PRESETS_3D.length})`}</span>
            </button>
          </div>
        </div>

        {/* Nút hệ thống thu gọn dạng icon trên mobile (PPE, Soi Ion Macro-to-Micro, Cảnh báo an toàn, Reset, Âm thanh) đạt chuẩn >= 44px */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Nút trạng thái bảo hộ PPE */}
          <button
            type="button"
            onClick={togglePpeEquipped}
            className={`min-h-[40px] sm:min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center gap-1 shrink-0 transition-colors ${
              isPpeEquipped
                ? 'bg-emerald-950/75 text-emerald-200 border-emerald-500/45'
                : 'bg-amber-500 text-slate-950 border-amber-300 animate-pulse'
            }`}
            title={isEn ? 'Personal Protective Equipment (PPE)' : 'Trang bị bảo hộ cá nhân (Kính · Áo blouse · Găng tay)'}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">{isPpeEquipped ? 'PPE' : 'PPE!'}</span>
          </button>

          {/* Nút chế độ Soi Ion vi mô (Macro-to-Micro InstancedMesh) */}
          <button
            type="button"
            onClick={toggleMicroIonView}
            className={`min-h-[40px] sm:min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center gap-1 shrink-0 transition-colors ${
              isMicroIonView
                ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-sm'
                : 'bg-slate-800 text-cyan-200 border-cyan-500/35 hover:bg-slate-700'
            }`}
            title={isEn ? 'Toggle Macro-to-Micro Ion View' : 'Bật/Tắt chế độ soi Ion vi mô trong dung dịch'}
          >
            <Atom className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">{isEn ? 'Ions' : 'Soi Ion'}</span>
          </button>

          <button
            type="button"
            onClick={toggleQualityMode}
            className={`hidden sm:inline-flex min-h-[34px] items-center px-2 py-1.5 rounded-xl text-[11px] font-extrabold border shrink-0 ${
              qualityMode === 'smooth'
                ? 'bg-amber-950/75 text-amber-200 border-amber-500/45'
                : 'bg-cyan-950/75 text-cyan-200 border-cyan-500/45'
            }`}
            title={isEn ? 'Switch Smooth 60FPS / Ultra 4K graphics' : 'Chuyển chế độ Đồ họa Mượt hoặc 4K'}
          >
            {qualityMode === 'smooth' ? '⚡ Mượt' : '✨ 4K'}
          </button>

          <button
            type="button"
            onClick={() => setCompactHud((v) => !v)}
            className={`min-h-[40px] sm:min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold border shrink-0 flex items-center gap-1 ${
              compactHud
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title={isEn ? 'Expand 3D reaction screen (hide sensor bar)' : 'Thu gọn/Mở rộng thanh thông số trên cùng'}
          >
            {compactHud ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            <span className="hidden xl:inline">{compactHud ? (isEn ? 'Show HUD' : 'Hiện số liệu') : (isEn ? 'Wide View' : 'Gọn màn hình')}</span>
          </button>

          <button
            type="button"
            onClick={() => setGuidedSlowMode((s) => !s)}
            className={`hidden md:inline-flex px-2 py-1.5 rounded-xl text-[11px] font-bold border shrink-0 ${
              guidedSlowMode
                ? 'bg-emerald-950/75 text-emerald-200 border-emerald-500/45'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
            title={isEn ? 'Toggle guided animation speed' : 'Chỉnh tốc độ trình diễn thí nghiệm mẫu'}
          >
            {guidedSlowMode ? '0.6x' : '1x'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !isMuted;
              setIsMuted(next);
              sound.setMuted(next);
            }}
            className="min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] p-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center shrink-0"
            title={isMuted ? (isEn ? 'Unmute sound' : 'Bật âm thanh') : (isEn ? 'Mute sound' : 'Tắt âm thanh')}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          <button
            type="button"
            onClick={() => {
              resetLab();
              setSplintMsg(null);
            }}
            className="min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] p-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center shrink-0"
            title={isEn ? 'Reset 3D Lab Bench' : 'Làm mới bàn thí nghiệm'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {onOpenSafetyRules && (
            <button
              type="button"
              onClick={onOpenSafetyRules}
              className="min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-0 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-950/75 hover:bg-amber-900 text-amber-200 border border-amber-500/45 flex items-center justify-center space-x-1 shrink-0"
              title={isEn ? '3D Lab Safety Rules' : 'Xem Quy tắc an toàn phòng thí nghiệm'}
            >
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">{isEn ? 'Rules' : 'Quy tắc'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={openReportBugModal}
            className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-950/75 hover:bg-rose-900 text-rose-200 border border-rose-500/45 items-center space-x-1 shrink-0"
            title={isEn ? 'Report a bug or issue' : 'Báo cáo lỗi / sự cố cho đội ngũ kỹ thuật'}
          >
            <Flag className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden md:inline">{isEn ? 'Report' : 'Báo lỗi'}</span>
          </button>

          {!isAiChatOpen && (
            <button
              type="button"
              onClick={() => setIsAiChatOpen(true)}
              className="hidden xl:flex px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 items-center space-x-1.5 shrink-0"
            >
              <BotMessageSquare className="w-3.5 h-3.5" />
              <span>{isEn ? 'Open AI Tutor' : 'Mở Trợ lý AI'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Thanh thao tác nhanh 1 hàng vuốt ngang mượt mà trên điện thoại dọc (không còn xuống 3-4 dòng che mất bình 3D!) */}
      {selectedVessel && interactionMode === 'manual' && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar lg:flex-wrap pb-0.5">
          <button
            type="button"
            onClick={() => placeReagentOnBench({ chemId: 'h2o_distilled', volumeMl: 50, molarity: 1 })}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white flex items-center space-x-1 whitespace-nowrap shrink-0"
            title={isEn ? 'Place distilled water bottle on bench' : 'Đặt chai Nước cất lên bàn để tự mở nắp & rót'}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>+ H₂O</span>
          </button>

          {benchReagents.length > 0 && (
            <button
              type="button"
              onClick={clearBenchReagents}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1 whitespace-nowrap shrink-0"
              title={isEn ? 'Return all reagent bottles on bench to shelves' : 'Cất tất cả chai hóa chất trên bàn về kệ'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? `Clear Bottles (${benchReagents.length})` : `Cất chai (${benchReagents.length})`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowVesselMenu(false);
              setShowChemMenu((v) => !v);
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 flex items-center space-x-1 whitespace-nowrap shrink-0 shadow-sm"
            title={isEn ? 'Browse chemicals by category (no need to rotate camera)' : 'Chọn hóa chất theo mục giống Dụng cụ (không cần xoay màn hình tìm kệ)'}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{isEn ? 'Chemicals' : 'Hóa chất'}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowChemMenu(false);
              setShowVesselMenu((v) => !v);
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40 flex items-center space-x-1 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isEn ? 'Glassware' : 'Dụng cụ'}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {selectedVessel.isShattered && (
            <button
              type="button"
              onClick={() => {
                replaceShatteredVessel(selectedVessel.id);
                setSplintMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 flex items-center space-x-1 shadow whitespace-nowrap shrink-0"
              title={isEn ? 'Clean shattered glass & replace vessel' : 'Dọn mảnh vỡ & thay bình thủy tinh mới'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Replace Vessel' : 'Thay bình mới'}</span>
            </button>
          )}

          {selectedVessel.contents.length > 0 && !selectedVessel.isShattered && (
            <button
              type="button"
              onClick={() => {
                clearVessel(selectedVessel.id);
                setSplintMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-200 border border-slate-600 flex items-center space-x-1 whitespace-nowrap shrink-0"
              title={isEn ? 'Empty selected vessel' : 'Đổ hết hóa chất để cốc rỗng'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Empty' : 'Đổ rỗng'}</span>
            </button>
          )}

          {vessels.length > 1 && (
            <button
              type="button"
              onClick={() => removeVessel(selectedVessel.id)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 flex items-center space-x-1 whitespace-nowrap shrink-0"
              title={isEn ? 'Remove selected vessel' : 'Bỏ dụng cụ đang chọn'}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Remove' : 'Bỏ'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sound.playBubblePop();
              toggleHeatVessel(selectedVessel.id);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 border whitespace-nowrap shrink-0 ${
              selectedVessel.isHeated
                ? 'bg-orange-500 text-slate-950 border-orange-300'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{selectedVessel.isHeated ? (isEn ? 'Heat OFF' : 'Tắt lửa') : (isEn ? 'Burner' : 'Đèn cồn')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playBubblePop();
              toggleElectrolyzeVessel(selectedVessel.id);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 border whitespace-nowrap shrink-0 ${
              selectedVessel.isElectrolyzing
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-800 text-amber-300 border-amber-500/40 hover:bg-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{selectedVessel.isElectrolyzing ? (isEn ? 'Stop DC' : 'Tắt ĐP') : (isEn ? 'Electrolyze' : 'Điện phân')}</span>
          </button>

          {selectedVessel.isElectrolyzing && (
            <button
              type="button"
              onClick={() => toggleMembraneVessel(selectedVessel.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border whitespace-nowrap shrink-0 ${
                selectedVessel.hasMembrane
                  ? 'bg-teal-500 text-slate-950 border-teal-300'
                  : 'bg-slate-950 text-teal-200 border-teal-500/50 hover:bg-slate-800'
              }`}
              title={isEn ? 'Toggle porous diaphragm membrane (NaOH+Cl2 vs Javel NaClO)' : 'Bật / Bỏ màng ngăn xốp (Có màng ngăn → NaOH+Cl₂ | Bỏ màng ngăn → Nước Javel NaClO)'}
            >
              {selectedVessel.hasMembrane
                ? isEn
                  ? '🧱 Membrane: ON'
                  : '🧱 Màng ngăn: CÓ'
                : isEn
                ? '🚫 Membrane: OFF (Javel)'
                : '🚫 Không màng ngăn (Javel)'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sound.playDropSound();
              toggleStirVessel(selectedVessel.id);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 border whitespace-nowrap shrink-0 ${
              selectedVessel.isStirring
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${selectedVessel.isStirring ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Stir' : 'Khuấy'}</span>
          </button>

          <button
            type="button"
            onClick={handleTestSplint}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-950/70 hover:bg-amber-900 text-amber-200 border border-amber-500/40 flex items-center space-x-1 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isEn ? 'Splint' : 'Que đóm'}</span>
          </button>

          {otherVessel && selectedVessel.contents.length > 0 && (
            <button
              type="button"
              onClick={() => pourBetweenVessels(selectedVessel.id, otherVessel.id)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center space-x-1 whitespace-nowrap shrink-0"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{isEn ? `Pour to ${otherVessel.label.split('(')[0]}` : `Rót sang ${otherVessel.label.split('(')[0]}`}</span>
            </button>
          )}
        </div>
      )}

      {/* Modal chọn Hóa chất phân mục đồng bộ với Dụng cụ (giải quyết góc nhìn 40° không cần xoay tìm kệ) */}
      {showChemMenu && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setShowChemMenu(false)}
        >
          <div
            className="w-full max-w-xl max-h-[82dvh] flex flex-col rounded-2xl bg-slate-950 border border-emerald-500/40 shadow-2xl p-3.5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center space-x-1.5">
                <FlaskConical className="w-4 h-4" />
                <span>{isEn ? 'Chemicals by Category (Place on Center Bench)' : 'Chọn Hóa Chất Theo Mục (Đặt Ngay Trước Mặt)'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowChemMenu(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              value={chemMenuSearch}
              onChange={(e) => setChemMenuSearch(e.target.value)}
              placeholder={isEn ? 'Quick filter: H2SO4, HNO3, Cu, Glucose...' : 'Lọc nhanh: H2SO4, HNO3, Cu, Đường, NaOH...'}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400"
            />

            <div className="flex flex-wrap gap-1">
              {[
                { id: 'popular' as const, label: isEn ? '⭐ Popular' : '⭐ Hay dùng' },
                { id: 'acid' as const, label: 'Acid' },
                { id: 'base' as const, label: 'Base' },
                { id: 'salt' as const, label: isEn ? 'Salts' : 'Muối' },
                { id: 'solid' as const, label: isEn ? 'Metals/Solids' : 'Rắn / Kim loại' },
                { id: 'organic' as const, label: isEn ? 'Organic' : 'Hữu cơ' },
                { id: 'indicator' as const, label: isEn ? 'Indicators' : 'Chỉ thị' },
                { id: 'solvent' as const, label: isEn ? 'Solvent' : 'Dung môi' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChemMenuCat(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    chemMenuCat === tab.id
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
              {CHEMICAL_INVENTORY.filter((c) => {
                if (chemMenuSearch.trim()) {
                  const q = chemMenuSearch.toLowerCase();
                  return (
                    c.formula.toLowerCase().includes(q) ||
                    c.name.vi.toLowerCase().includes(q) ||
                    c.name.en.toLowerCase().includes(q)
                  );
                }
                if (chemMenuCat === 'popular') {
                  return [
                    'h2o_distilled',
                    'solid_na',
                    'k',
                    'h2so4_conc',
                    'hno3_conc',
                    'hcl_conc',
                    'hcl_1m',
                    'naoh_1m',
                    'solid_cu',
                    'solid_fe',
                    'solid_zn',
                    'saccharose',
                    'glucose',
                    'cuso4',
                    'ind_phenolphthalein',
                    'ind_litmus',
                  ].includes(c.id);
                }
                return c.category === chemMenuCat;
              }).map((chem) => (
                <button
                  key={chem.id}
                  type="button"
                  onClick={() => {
                    const isSolid = chem.state === 'solid';
                    placeReagentOnBench({
                      chemId: chem.id,
                      massGrams: isSolid ? (chem.id === 'solid_na' || chem.id === 'k' ? 0.5 : 2.0) : undefined,
                      solidForm: isSolid ? getDefaultSolidForm(chem.id) : undefined,
                      volumeMl: !isSolid ? (chem.category === 'indicator' ? 1 : 25) : undefined,
                      molarity: chem.state === 'aqueous' ? 1.0 : undefined,
                    });
                    setShowChemMenu(false);
                  }}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-400/60 flex items-center justify-between text-left transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">{chem.formula}</div>
                    <div className="text-[10.5px] text-slate-400 truncate">{isEn ? chem.name.en : chem.name.vi}</div>
                  </div>
                  <Plus className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal chọn Dụng cụ thủy tinh (không bị cắt mép trên màn hình điện thoại dọc) */}
      {showVesselMenu && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setShowVesselMenu(false)}
        >
          <div
            className="w-full max-w-md max-h-[80dvh] overflow-y-auto rounded-2xl bg-slate-950 border border-slate-700 shadow-2xl p-3 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center space-x-1.5">
                <FlaskConical className="w-4 h-4" />
                <span>{isEn ? 'Add Laboratory Glassware' : 'Thêm Dụng Cụ Thí Nghiệm 3D'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowVesselMenu(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {QUICK_VESSEL_GROUPS.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400 px-1.5">
                  {grp.group}
                </div>
                {grp.items.map((it) => (
                  <button
                    key={it.kind}
                    type="button"
                    onClick={() => {
                      spawnVessel(it.kind);
                      setShowVesselMenu(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between text-left transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-100 flex items-center space-x-2">
                      <FlaskConical className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{it.label}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">{it.cap}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bộ sưu tập Phản ứng 4K Đẹp nhất (Bottom-sheet overlay trên điện thoại, panel gọn trên desktop) */}
      {showShowcase && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 lg:static lg:inset-auto lg:z-auto lg:bg-transparent lg:backdrop-blur-none lg:block lg:p-0"
          onClick={() => setShowShowcase(false)}
        >
          <div
            className="w-full max-w-2xl lg:max-w-none max-h-[80dvh] lg:max-h-none overflow-y-auto p-3 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-amber-400/40 shadow-2xl space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center space-x-1.5">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{isEn ? 'Most Spectacular 4K 3D Reactions' : 'Bộ Sưu Tập Phản Ứng 3D 4K Mãn Nhãn Nhất'}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isEn
                    ? 'Select a showcase experiment to auto-configure glassware & run photorealistic 3D effects'
                    : 'Chọn 1 phản ứng để tự động bố trí dụng cụ chuẩn & trình diễn hiệu ứng PBR thực tế'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowShowcase(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-[60dvh] lg:max-h-56 overflow-y-auto pr-1">
              {SHOWCASE_PRESETS_3D.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    launchShowcasePreset(preset.id);
                    setShowShowcase(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                    activePresetId === preset.id && interactionMode === 'guided'
                      ? 'bg-amber-500/15 border-amber-400 shadow-md'
                      : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 hover:border-cyan-400/60'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] font-extrabold">
                        {preset.visualTag || 'Hiệu ứng 4K'}
                      </span>
                      <Play className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    </div>
                    <div className="text-xs font-extrabold text-white line-clamp-2 leading-snug">
                      {preset.title}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2 leading-snug">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Thanh điều chỉnh Nhiệt độ tự do (25°C - 250°C) khi đang bật gia nhiệt + Thanh Chuẩn độ Buret trực tiếp */}
      {selectedVessel && interactionMode === 'manual' && selectedVessel.isHeated && !compactHud && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-950/55 border border-orange-500/40 text-xs">
          <span className="font-extrabold text-orange-200 flex items-center gap-1 shrink-0">
            <Thermometer className="w-3.5 h-3.5 text-orange-400" />
            <span>{isEn ? 'Target Temp:' : 'Nhiệt độ đun:'}</span>
            <strong className="font-mono text-amber-300">{selectedVessel.targetTemperature ?? 100}°C</strong>
          </span>
          <input
            type="range"
            min={35}
            max={250}
            step={5}
            value={selectedVessel.targetTemperature ?? 100}
            onChange={(e) => setVesselTargetTemp(selectedVessel.id, Number(e.target.value))}
            className="w-28 sm:w-40 accent-orange-500"
          />
          <div className="flex flex-wrap gap-1">
            {[
              { t: 65, lbl: '65°C (Cách thủy)' },
              { t: 80, lbl: '80°C' },
              { t: 100, lbl: '100°C (Sôi)' },
              { t: 140, lbl: '140°C (Ether)' },
              { t: 170, lbl: '170°C (Alkene)' },
              { t: 200, lbl: '200°C' },
            ].map((p) => (
              <button
                key={p.t}
                type="button"
                onClick={() => setVesselTargetTemp(selectedVessel.id, p.t)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  (selectedVessel.targetTemperature ?? 100) === p.t
                    ? 'bg-orange-400 text-slate-950 border-orange-200'
                    : 'bg-slate-900/90 text-orange-200 border-orange-500/30 hover:bg-slate-800'
                }`}
              >
                {p.lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      {buretteVessel && interactionMode === 'manual' && !compactHud && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-500/45 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-black text-cyan-200">🧪 Chuẩn độ Buret:</span>
            {buretteVessel.liquidVolumeMl <= 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => fillBuretteStandard('naoh_1m', 0.1)}
                  className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-[11px]"
                >
                  + Nạp 50 mL NaOH 0.1M
                </button>
                <button
                  type="button"
                  onClick={() => fillBuretteStandard('hcl_1m', 0.1)}
                  className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-[11px]"
                >
                  + Nạp 50 mL HCl 0.1M
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => titrateFromBurette(0.05)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px]"
                  title="Nhỏ chính xác 1 giọt (0.05 mL) xuống bình dưới Buret"
                >
                  💧 Nhỏ 1 giọt (+0.05 mL)
                </button>
                <button
                  type="button"
                  onClick={() => titrateFromBurette(0.5)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-200 border border-cyan-500/40 font-bold text-[11px]"
                >
                  +0.5 mL
                </button>
                <button
                  type="button"
                  onClick={() => titrateFromBurette(1.0)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-200 border border-cyan-500/40 font-bold text-[11px]"
                >
                  +1.0 mL
                </button>
                <button
                  type="button"
                  onClick={() => setAutoTitrating((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg font-extrabold text-[11px] border ${
                    autoTitrating
                      ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                      : 'bg-amber-400 text-slate-950 border-amber-200'
                  }`}
                >
                  {autoTitrating ? '🛑 Khóa van Buret' : '🚰 Mở khóa nhỏ từ từ'}
                </button>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="text-cyan-300 font-extrabold">
              V_đã nhỏ: {(buretteVessel.buretteDispensedMl || 0).toFixed(2)} mL
            </span>
            <span className="text-slate-400">(Còn {buretteVessel.liquidVolumeMl.toFixed(2)} mL)</span>
            {(buretteVessel.buretteDispensedMl || 0) > 0 && (
              <button
                type="button"
                onClick={resetBuretteCounter}
                className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                Về 0
              </button>
            )}
          </div>
        </div>
      )}

      {/* Live Sensor HUD — Dải siêu gọn 1 hàng trên điện thoại dọc, lưới 4 cột đầy đủ trên màn hình rộng (ẩn được bằng Gọn màn hình) */}
      {selectedVessel && !compactHud && (
        <>
          <div className="flex sm:hidden items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] bg-slate-950/90 border border-slate-800 rounded-xl px-2 py-1">
            <span className="flex items-center space-x-1 font-mono font-extrabold text-orange-300 whitespace-nowrap shrink-0">
              <Thermometer className="w-3.5 h-3.5 text-orange-400" />
              <span>{selectedVessel.temperature}°C</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center space-x-1 font-mono font-extrabold text-cyan-300 whitespace-nowrap shrink-0">
              <Droplets className="w-3.5 h-3.5 text-cyan-400" />
              <span>pH {selectedVessel.ph}</span>
            </span>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1.5 min-w-0 whitespace-nowrap">
              {selectedVessel.detectedEquations.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowReactionTimeline(true)}
                  className="flex items-center gap-1.5 text-left"
                >
                  {selectedVessel.detectedEquations.length > 1 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-[10px] font-black shrink-0 flex items-center gap-0.5">
                      <ListOrdered className="w-3 h-3" />
                      <span>
                        {isEn
                          ? `${selectedVessel.detectedEquations.length} steps`
                          : `Thứ tự (${selectedVessel.detectedEquations.length} PƯ)`}
                      </span>
                    </span>
                  )}
                  <span className="font-bold text-emerald-300">
                    1. <ChemFormula formula={selectedVessel.detectedEquations[0].equation} />
                  </span>
                </button>
              ) : (
                <span className="text-slate-300">
                  {selectedVessel.indicatorNote || (isEn ? 'Ready' : 'Sẵn sàng')}
                </span>
              )}
              {selectedVessel.precipitateName && (
                <span className="px-1.5 py-0.5 rounded bg-sky-900/70 border border-sky-400/50 text-sky-100 text-[10px] font-bold">
                  ↓ {selectedVessel.precipitateName}
                </span>
              )}
              {selectedVessel.gasName && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-900/70 border border-emerald-400/50 text-emerald-100 text-[10px] font-bold">
                  ↑ {selectedVessel.gasFormula || selectedVessel.gasName}
                </span>
              )}
              {selectedVessel.hasSilverMirror && (
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-900 text-[10px] font-extrabold">
                  ✨ Tráng bạc Ag
                </span>
              )}
            </div>
          </div>

          <div className="hidden sm:grid grid-cols-4 gap-1.5 text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center space-x-2">
              <Thermometer className="w-4 h-4 text-orange-400 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">{isEn ? 'Temperature' : 'Nhiệt độ'}</div>
                <div className="font-mono font-extrabold text-sm text-orange-300">
                  {selectedVessel.temperature} °C {selectedVessel.isBoiling ? (isEn ? '(Boiling)' : '(Đang sôi)') : ''}
                </div>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center space-x-2">
              <Droplets className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">{isEn ? 'pH & Volume / Mass' : 'Độ pH & Lượng chất'}</div>
                <div className="font-mono font-extrabold text-xs sm:text-sm text-cyan-300">
                  pH {selectedVessel.ph} · {Number(selectedVessel.liquidVolumeMl.toFixed(2))} mL
                  {selectedVessel.metalSolids.length > 0 &&
                    ` · ${Number(selectedVessel.metalSolids.reduce((s, m) => s + m.amount, 0).toFixed(2))}g`}
                </div>
              </div>
            </div>
            <div className="col-span-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5">
                  <span>
                    {selectedVessel.detectedEquations.length > 1
                      ? isEn
                        ? `Reaction Sequence (${selectedVessel.detectedEquations.length} reactions)`
                        : `Thứ tự phản ứng (${selectedVessel.detectedEquations.length} phản ứng)`
                      : isEn
                      ? 'Reaction & Observations'
                      : 'Phản ứng & Hiện tượng'}
                  </span>
                  {selectedVessel.detectedEquations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setShowReactionTimeline(true)}
                      className="px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 text-[10px] font-extrabold flex items-center gap-1 transition-colors"
                    >
                      <ListOrdered className="w-3 h-3" />
                      <span>{isEn ? 'Full Order' : 'Xem đầy đủ'}</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1 justify-end">
                  {selectedVessel.precipitateName && (
                    <span className="px-2 py-0.5 rounded bg-sky-900/70 border border-sky-400/50 text-sky-100 text-[10px] font-bold">
                      ↓ {selectedVessel.precipitateName}
                    </span>
                  )}
                  {selectedVessel.gasName && (
                    <span className="px-2 py-0.5 rounded bg-emerald-900/70 border border-emerald-400/50 text-emerald-100 text-[10px] font-bold">
                      ↑ {selectedVessel.gasFormula || selectedVessel.gasName}
                    </span>
                  )}
                  {selectedVessel.hasSilverMirror && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-900 text-[10px] font-extrabold">
                      ✨ Tráng bạc Ag
                    </span>
                  )}
                  {selectedVessel.titrationEndpointReachedAt && !selectedVessel.titrationEndpointFaded && endpointRemainingSec !== null && (
                    <span className="px-2 py-0.5 rounded bg-pink-500/25 border border-pink-400/60 text-pink-200 text-[10px] font-extrabold animate-pulse">
                      ⏱️ Hồng nhạt bền: {endpointRemainingSec}s
                    </span>
                  )}
                  {selectedVessel.titrationEndpointFaded && (
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">
                      🌫️ Đã phai màu sau 30s
                    </span>
                  )}
                </div>
              </div>

              {selectedVessel.detectedEquations.length > 0 ? (
                <div className="max-h-20 overflow-y-auto space-y-1 pr-1">
                  {selectedVessel.detectedEquations.map((eq, idx) => (
                    <div
                      key={`${eq.order}_${idx}`}
                      className="flex items-start gap-1.5 text-[11px] leading-snug"
                    >
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono font-black text-[10px] shrink-0 mt-0.5">
                        {eq.order || idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        {selectedVessel.detectedEquations.length > 1 && eq.stage && (
                          <span className="text-[10px] font-bold text-cyan-300 mr-1.5">
                            [{eq.stage}]
                          </span>
                        )}
                        <span className="font-bold text-emerald-300 break-words">
                          <ChemFormula formula={eq.equation} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-200 whitespace-normal break-words leading-snug">
                  {selectedVessel.indicatorNote || (isEn ? 'No reaction yet' : 'Chưa có phản ứng xảy ra')}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Modal Chi tiết Thứ tự Phản ứng Đầy đủ (hỗ trợ cả Điện thoại & Máy tính khi trộn nhiều chất) */}
      {showReactionTimeline && selectedVessel && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setShowReactionTimeline(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-2xl bg-slate-950 border border-emerald-500/45 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/90 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <ListOrdered className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-emerald-300 truncate">
                    {isEn
                      ? `Full Reaction Sequence (${selectedVessel.detectedEquations.length} steps)`
                      : `Thứ Tự Phản Ứng Đầy Đủ (${selectedVessel.detectedEquations.length} phản ứng)`}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {selectedVessel.label} · {selectedVessel.temperature}°C · pH {selectedVessel.ph}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReactionTimeline(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* Các chất hiện có trong bình */}
              {selectedVessel.contents.length > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    {isEn ? 'Substances in vessel:' : 'Các chất đang có trong bình:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedVessel.contents.map((item, i) => {
                      const def =
                        CHEMICAL_INVENTORY.find((c) => c.id === item.rawChemId) ||
                        CHEMICAL_INVENTORY.find((c) => c.id === item.chemId);
                      const qty = item.massGrams > 0 ? `${item.massGrams}g` : `${item.volumeMl} mL`;
                      return (
                        <span
                          key={`${item.chemId}_${i}`}
                          className="px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-bold text-cyan-200"
                        >
                          {def?.formula || item.chemId} · {qty}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Danh sách phản ứng theo đúng thứ tự hóa học 1 -> N */}
              <div className="space-y-2.5">
                {selectedVessel.detectedEquations.map((eq, idx) => (
                  <div
                    key={`${eq.order}_${idx}`}
                    className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 flex items-start gap-3"
                  >
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {eq.order || idx + 1}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {eq.stage && (
                          <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-[10px] font-extrabold">
                            {eq.stage}
                          </span>
                        )}
                        {eq.isParallel && (
                          <span className="px-2 py-0.5 rounded-md bg-fuchsia-500/15 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-extrabold">
                            {isEn ? 'Simultaneous' : 'Xảy ra song song'}
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-slate-400">{eq.type}</span>
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-emerald-300 break-words leading-relaxed">
                        <ChemFormula formula={eq.equation} />
                      </div>
                      <div className="text-xs text-slate-200 leading-snug">{eq.title}</div>
                      {eq.explanation && (
                        <div className="text-[11px] text-slate-400 leading-snug">{eq.explanation}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {splintMsg && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-950/80 border border-amber-500/50 text-amber-100 text-sm font-semibold flex items-center justify-between">
          <span>{splintMsg}</span>
          <button type="button" onClick={() => setSplintMsg(null)} className="text-amber-200 hover:text-white ml-2">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {safetyAlert && (
        <div className="p-3.5 rounded-xl bg-rose-950/90 border-2 border-rose-500 text-rose-100 flex items-start justify-between gap-3 animate-pulse">
          <div className="flex items-start space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-black text-rose-300">{safetyAlert.title}</div>
              <p className="text-sm mt-0.5 leading-relaxed">{safetyAlert.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearSafetyAlert}
            className="p-1.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {interactionMode === 'guided' && activePreset && (() => {
        const totalSteps = activePreset.steps.length;
        const currentStepNum = guidedStepIndex + 1;
        const isCompleted = guidedStepIndex >= totalSteps - 1 && totalSteps > 0;
        const progressPct = totalSteps > 0 ? Math.max(0, Math.round((currentStepNum / totalSteps) * 100)) : 0;

        return (
          <div className="p-2 sm:p-2.5 rounded-xl bg-slate-950 border border-emerald-500/45 space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <select
                value={activePresetId}
                onChange={(e) => selectGuidedPreset(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-300 focus:outline-none flex-1 min-w-0"
              >
                {GUIDED_PRESETS_3D.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>

              <div className="flex items-center space-x-1 sm:space-x-1.5 shrink-0">
                <button
                  type="button"
                  onClick={prevGuidedStep}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white"
                  title="Bước trước"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isCompleted) {
                      selectGuidedPreset(activePresetId);
                      setTimeout(() => {
                        nextGuidedStep();
                        setIsPlayingGuided(true);
                      }, 50);
                      return;
                    }
                    if (guidedStepIndex === -1) nextGuidedStep();
                    setIsPlayingGuided(!isPlayingGuided);
                  }}
                  className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] sm:text-xs font-extrabold flex items-center space-x-1 whitespace-nowrap"
                >
                  {isPlayingGuided ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {isCompleted
                      ? isEn ? 'Replay' : 'Lại'
                      : isPlayingGuided
                      ? isEn ? 'Pause' : 'Dừng'
                      : isEn ? 'Play' : 'Chạy'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={nextGuidedStep}
                  disabled={isCompleted}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-40"
                  title={isEn ? 'Next step' : 'Bước tiếp theo'}
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-300 shrink-0">
                {isEn ? `Step ${Math.max(0, currentStepNum)}/${totalSteps}` : `Bước ${Math.max(0, currentStepNum)}/${totalSteps}`}
              </span>
              <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-bold text-emerald-400 shrink-0">{progressPct}%</span>
              <button
                type="button"
                onClick={() => setMobileGuidedExpanded((v) => !v)}
                className="sm:hidden p-1 rounded bg-slate-800 text-slate-300"
                title={mobileGuidedExpanded ? 'Thu gọn thuyết minh' : 'Xem thuyết minh chi tiết'}
              >
                {mobileGuidedExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="text-[11px] sm:text-xs text-slate-100 bg-slate-900/90 px-2.5 py-1.5 sm:py-2 rounded-lg border border-slate-800">
              {guidedStepIndex >= 0 && activePreset.steps[guidedStepIndex] ? (
                <div className="space-y-0.5">
                  <div className={`font-extrabold text-emerald-400 ${mobileGuidedExpanded ? '' : 'line-clamp-1 sm:line-clamp-none'}`}>
                    {activePreset.steps[guidedStepIndex].instruction}
                  </div>
                  <p className={`text-slate-200 leading-snug ${mobileGuidedExpanded ? 'block' : 'hidden sm:block'}`}>
                    {activePreset.steps[guidedStepIndex].narration}
                  </p>
                </div>
              ) : (
                <span className="text-slate-200">
                  Bấm <strong>Chạy</strong> để xem mô phỏng đầy đủ từng bước chuẩn SGK 2018 (hoặc bấm ⏭ để đi từng bước).
                </span>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
