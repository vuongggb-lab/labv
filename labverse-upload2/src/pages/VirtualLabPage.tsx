// src/pages/VirtualLabPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  Sparkles,
  RotateCcw,
  BookOpen,
  ShieldCheck,
  Info,
  CheckCircle2,
  HelpCircle,
  Flame,
  ArrowRight,
  ArrowLeft,
  Home,
  AlertTriangle,
  Atom,
  Lightbulb,
  ChevronDown,
  GraduationCap,
} from 'lucide-react';
import {
  CHEMICAL_INVENTORY,
  ChemicalItem,
  GuidedStepAction,
  PRESET_EXPERIMENTS,
  PresetExperiment,
  VESSEL_OPTIONS,
  VesselType
} from '../data/virtualLabData';
import {
  computeVesselPhysics,
  LabReactionResult,
  VesselState
} from '../services/virtualLabEngine';
import { ChemicalCabinet } from '../components/virtual-lab/ChemicalCabinet';
import { InteractiveBenchCanvas } from '../components/virtual-lab/InteractiveBenchCanvas';
import { InteractiveExperimentStepper } from '../components/virtual-lab/InteractiveExperimentStepper';
import { LabNotebook, LogEntry } from '../components/virtual-lab/LabNotebook';
import { PresetExperimentsModal } from '../components/virtual-lab/PresetExperimentsModal';
import { SciFiLabStudio } from '../components/virtual-lab/SciFiLabStudio';
import { LabverseFuturisticWorkspace } from '../components/virtual-lab/LabverseFuturisticWorkspace';
import { sound } from '../services/soundService';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class LabErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('LabVerse Virtual Lab Error Caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-800">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-6 shadow-xl text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center shadow-xs">
              <FlaskConical className="w-7 h-7 text-cyan-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Khôi Phục Bàn Thí Nghiệm LabVerse</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Hệ thống đã tự động bảo vệ giao diện. Bấm nút bên dưới để khôi phục lại bàn thí nghiệm ảo với nước cất sạch 100mL.
            </p>
            <div className="flex justify-center space-x-3 pt-2">
              <button
                onClick={this.handleReset}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-cyan-600 text-white hover:bg-cyan-500 transition-all shadow-md active:scale-95"
              >
                Khôi phục bàn thí nghiệm
              </button>
              <Link
                to="/"
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 transition-all"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const VirtualLabContent: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  // Toggle between Studio View (User Design) and Classic Workbench
  const [viewMode, setViewMode] = useState<'studio' | 'classic'>('studio');
  const [searchParams] = useSearchParams();
  const presetIdFromUrl = searchParams.get('preset');

  // Active vessel state
  const [vesselState, setVesselState] = useState<VesselState>({
    vesselType: 'test_tube_1',
    chemicals: [
      { chemicalId: 'tollens', amount: 15, addedAt: Date.now() },
    ],
    temperature: 25.0,
    isHeatedByBurner: false,
    isHeatedByHotplate: false,
    hotplateTempSetting: 120,
    stirrerRpm: 0,
    burnerFlameType: 'none',
  });

  // Current active preset experiment (default: Silver Mirror)
  const [activePreset, setActivePreset] = useState<PresetExperiment | null>(() => PRESET_EXPERIMENTS[0]);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [showSafetyTips, setShowSafetyTips] = useState(false);
  const [isGuidedMode, setIsGuidedMode] = useState(true);

  // Observation Logs
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false }),
      text: isEn 
        ? 'LabVerse virtual workbench initialized. Sensors calibrated and ready.'
        : 'Khởi động phòng thí nghiệm ảo LabVerse thành công. Thiết bị đã sẵn sàng.',
      type: 'add',
    },
  ]);

  // Physics calculation
  const physics: LabReactionResult = computeVesselPhysics(vesselState);

  // Ref to track last seen reactions to avoid duplicate logs
  const loggedReactionsRef = useRef<Set<string>>(new Set());

  // Periodically detect and log new chemical reactions
  useEffect(() => {
    physics.activeEquations.forEach((eq) => {
      if (!loggedReactionsRef.current.has(eq.equation)) {
        loggedReactionsRef.current.add(eq.equation);
        const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false });
        setLogs((prev) => [
          {
            id: `rx-${Date.now()}-${Math.random()}`,
            time,
            text: `⚡ ${isEn ? 'Reaction Detected:' : 'Phản ứng:'} ${eq.equation}`,
            type: 'reaction',
          },
          ...prev,
        ]);
        sound.playSuccessChime();
      }
    });
  }, [physics.activeEquations, isEn]);

  // Periodic temperature update when heating
  useEffect(() => {
    if (!vesselState.isHeatedByBurner && !vesselState.isHeatedByHotplate) return;

    const interval = setInterval(() => {
      setVesselState((prev) => {
        let delta = 0;
        if (prev.burnerFlameType === 'blue') delta = 1.5;
        else if (prev.burnerFlameType === 'yellow') delta = 0.8;
        else if (prev.isHeatedByHotplate && prev.temperature < prev.hotplateTempSetting) delta = 1.0;

        if (delta === 0) return prev;
        const newTemp = Math.min(100, prev.temperature + delta);
        return { ...prev, temperature: newTemp };
      });
    }, 600);

    return () => clearInterval(interval);
  }, [vesselState.isHeatedByBurner, vesselState.isHeatedByHotplate, vesselState.burnerFlameType, vesselState.hotplateTempSetting]);

  // Load a preset experiment
  const handleLoadPreset = (preset: PresetExperiment) => {
    setActivePreset(preset);
    loggedReactionsRef.current.clear();

    const initialChem = (preset.initialChemicals || []).map((item) => ({
      chemicalId: item.chemicalId,
      amount: item.amount,
      addedAt: Date.now(),
    }));

    setVesselState({
      vesselType: preset.recommendedVessel,
      chemicals: initialChem,
      temperature: 25.0,
      isHeatedByBurner: false,
      isHeatedByHotplate: false,
      hotplateTempSetting: 120,
      stirrerRpm: 0,
      burnerFlameType: 'none',
    });

    const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false });
    const pTitle = preset.title[currentLang] || preset.title.vi;
    setLogs((prev) => [
      {
        id: `load-${Date.now()}`,
        time,
        text: isEn ? `Loaded experiment: ${pTitle}` : `Đã nạp bài thực hành: ${pTitle}`,
        type: 'add',
      },
      ...prev,
    ]);
  };

  // Load preset from URL query parameter (?preset=id)
  useEffect(() => {
    if (presetIdFromUrl) {
      const match = PRESET_EXPERIMENTS.find((p) => p.id === presetIdFromUrl);
      if (match) {
        handleLoadPreset(match);
      }
    }
  }, [presetIdFromUrl]);

  // Add chemical to vessel
  const handleAddChemical = (chemical: ChemicalItem, amount: number) => {
    setVesselState((prev) => ({
      ...prev,
      chemicals: [
        ...prev.chemicals,
        {
          chemicalId: chemical.id,
          amount,
          addedAt: Date.now(),
        },
      ],
    }));

    const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false });
    const unit = chemical.state === 'solid' ? 'g' : 'mL';
    const cName = chemical.name[currentLang] || chemical.name.vi;
    setLogs((prev) => [
      {
        id: `add-${Date.now()}`,
        time,
        text: isEn 
          ? `Added ${amount}${unit} of ${cName} (${chemical.formula})`
          : `Đã thêm ${amount} ${unit} ${cName} (${chemical.formula})`,
        type: 'add',
      },
      ...prev,
    ]);
  };

  // Clear / Rinse vessel
  const handleClearVessel = () => {
    loggedReactionsRef.current.clear();
    setVesselState((prev) => ({
      ...prev,
      chemicals: [],
      temperature: 25.0,
      isHeatedByBurner: false,
      isHeatedByHotplate: false,
      stirrerRpm: 0,
      burnerFlameType: 'none',
    }));

    const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false });
    setLogs((prev) => [
      {
        id: `clear-${Date.now()}`,
        time,
        text: isEn ? 'Vessel rinsed clean with distilled water.' : 'Đã tráng rửa và đổ sạch bình phản ứng.',
        type: 'clear',
      },
      ...prev,
    ]);
  };

  // Quick add water wash bottle
  const handleAddWater = () => {
    const h2o = CHEMICAL_INVENTORY.find((c) => c.id === 'h2o_distilled');
    if (h2o) {
      handleAddChemical(h2o, 25);
    }
  };

  // Manual stir
  const handleManualStir = () => {
    sound.playBubblePop();
    const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false });
    setLogs((prev) => [
      {
        id: `stir-${Date.now()}`,
        time,
        text: isEn ? 'Stirred solution thoroughly with glass rod.' : 'Dùng đũa thủy tinh khuấy đều dung dịch trong bình.',
        type: 'add',
      },
      ...prev,
    ]);
  };

  // Toggle Burner
  const handleToggleBurner = () => {
    setVesselState((prev) => {
      if (!prev.isHeatedByBurner) {
        return { ...prev, isHeatedByBurner: true, burnerFlameType: 'blue' };
      }
      if (prev.burnerFlameType === 'blue') {
        return { ...prev, burnerFlameType: 'yellow' };
      }
      return { ...prev, isHeatedByBurner: false, burnerFlameType: 'none' };
    });
  };

  // Toggle Hotplate
  const handleToggleHotplate = () => {
    setVesselState((prev) => ({
      ...prev,
      isHeatedByHotplate: !prev.isHeatedByHotplate,
    }));
  };

  // Toggle Stirrer
  const handleToggleStirrer = () => {
    setVesselState((prev) => ({
      ...prev,
      stirrerRpm: prev.stirrerRpm > 0 ? 0 : 600,
    }));
  };

  // Step execution for interactive guided stepper
  const handleExecuteStepAction = (stepAction: GuidedStepAction) => {
    const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false });

    if (stepAction.actionType === 'add_chemical' && stepAction.chemicalId) {
      const chem = CHEMICAL_INVENTORY.find((c) => c.id === stepAction.chemicalId);
      if (chem) {
        handleAddChemical(chem, stepAction.amount || 10);
      }
    } else if (stepAction.actionType === 'toggle_hotplate') {
      setVesselState((prev) => ({
        ...prev,
        isHeatedByHotplate: true,
        hotplateTempSetting: stepAction.targetTemp || 65,
      }));
      setLogs((prev) => [
        {
          id: `stepper-${Date.now()}`,
          time,
          text: isEn 
            ? `⚡ Activated heating plate to ${stepAction.targetTemp || 65}°C according to procedure.`
            : `⚡ Đã bật bếp gia nhiệt lên ${stepAction.targetTemp || 65}°C theo đúng quy trình thí nghiệm.`,
          type: 'add',
        },
        ...prev,
      ]);
    } else if (stepAction.actionType === 'toggle_burner') {
      setVesselState((prev) => ({
        ...prev,
        isHeatedByBurner: true,
        burnerFlameType: 'blue',
      }));
      setLogs((prev) => [
        {
          id: `stepper-${Date.now()}`,
          time,
          text: isEn 
            ? '⚡ Bunsen burner ignited with clean blue flame.'
            : '⚡ Đã bật đèn cồn Bunsen với ngọn lửa xanh không muội.',
          type: 'add',
        },
        ...prev,
      ]);
    } else if (stepAction.actionType === 'toggle_stirrer') {
      handleManualStir();
    } else if (stepAction.actionType === 'observe') {
      setLogs((prev) => [
        {
          id: `stepper-${Date.now()}`,
          time,
          text: isEn 
            ? `👁️ Recorded observation: ${activePreset?.title[currentLang] || ''}`
            : `👁️ Đã ghi nhận hiện tượng bài thực hành: ${activePreset?.title[currentLang] || ''}`,
          type: 'reaction',
        },
        ...prev,
      ]);
    }
  };

  // Reset preset back to initial state
  const handleResetExperiment = () => {
    if (activePreset) {
      handleLoadPreset(activePreset);
    } else {
      handleClearVessel();
    }
  };

  const activeVesselConfig = VESSEL_OPTIONS.find((v) => v.id === vesselState.vesselType) || VESSEL_OPTIONS[0];

  if (viewMode === 'studio') {
    return (
      <div className="w-full flex-1 flex flex-col bg-slate-50 relative h-full">
        <LabverseFuturisticWorkspace
          onBackToSandbox={() => setViewMode('classic')}
          onOpenPresetModal={() => setIsPresetModalOpen(true)}
          activePreset={activePreset}
          onSelectPreset={handleLoadPreset}
        />
        
        {/* Preset Experiments Modal */}
        <PresetExperimentsModal
          isOpen={isPresetModalOpen}
          onClose={() => setIsPresetModalOpen(false)}
          onSelectPreset={(preset) => {
            handleLoadPreset(preset);
            setIsPresetModalOpen(false);
          }}
          currentPresetId={activePreset?.id || null}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">

      {/* View Mode Switcher for Classic */}
      <div className="flex items-center justify-between bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center space-x-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200 border border-slate-200 flex items-center space-x-1.5 shadow-xs transition-all group"
            title={isEn ? 'Return to Home Dashboard' : 'Về Trang Chủ (Màn hình chính)'}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-600 group-hover:-translate-x-0.5 transition-transform" />
            <span>{isEn ? 'Back to Home' : 'Về Trang Chủ'}</span>
          </Link>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500" />
            <span className="text-xs font-bold text-slate-700 font-mono">
              {isEn ? 'Classic Virtual Workbench' : 'Bàn Thực Nghiệm Cổ Điển Mở Rộng'}
            </span>
          </div>
        </div>
        <button
          onClick={() => setViewMode('studio')}
          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 text-white hover:bg-cyan-500 shadow-sm flex items-center space-x-1.5 transition-all"
        >
          <span>✨</span>
          <span>{isEn ? 'Switch to Studio View' : 'Mở Giao Diện Thiết Kế Mới'}</span>
        </button>
      </div>

      {/* Page Title & Top Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200 flex items-center space-x-1.5">
              <Atom className="w-3.5 h-3.5 text-cyan-600" />
              <span>LabVerse Virtual Workbench</span>
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              GDPT 2018
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {isEn ? 'Interactive Chemistry ' : 'Phòng Thí Nghiệm '}<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">{isEn ? 'Sandbox Lab' : 'Ảo LabVerse'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            {t('virtualLab.subtitle', 'Bàn thực nghiệm tương tác thời gian thực với đầy đủ thiết bị đo lường chuyên dụng')}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 flex-shrink-0">
          <button
            onClick={() => setIsPresetModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm flex items-center space-x-2 transition-all group active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-cyan-100 group-hover:rotate-12 transition-transform" />
            <span>{isEn ? 'Preset Experiments' : 'Chọn Thí Nghiệm Mẫu'}</span>
          </button>

          <button
            onClick={handleClearVessel}
            className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-xs flex items-center space-x-1.5 transition-colors active:scale-95"
            title="Làm mới bàn thí nghiệm"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">{isEn ? 'Reset All' : 'Làm Mới'}</span>
          </button>

          <button
            onClick={() => setShowSafetyTips(!showSafetyTips)}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
              showSafetyTips
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
            title="Quy tắc an toàn"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">{isEn ? 'Safety Guide' : 'Quy Tắc An Toàn'}</span>
          </button>
        </div>
      </div>

      {/* Safety Tips Panel (collapsible) */}
      {showSafetyTips && (
        <div className="p-4 rounded-3xl bg-emerald-50/90 border border-emerald-200 shadow-xs animate-fade-in-up">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-emerald-900">
                {isEn ? 'Laboratory Safety Protocols (Standard GDPT 2018)' : 'Quy Tắc An Toàn Phòng Thí Nghiệm GDPT 2018'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-emerald-800">
                {(isEn ? [
                  'Always wear chemical splash goggles and lab coat in real laboratories',
                  'Never directly inhale or taste chemicals — waft fumes gently towards nose',
                  'Alkali metals (Na, K) react violently with water — handle strictly with tweezers',
                  'Concentrated acids (HNO₃, H₂SO₄) cause severe burns — add acid to water, NEVER opposite',
                  'Organic solvents (ethanol, ethers) are highly flammable — keep away from open flames',
                  'Neutralize chemical spills immediately before disposal according to laboratory safety protocols',
                ] : [
                  'Luôn đeo kính bảo hộ và găng tay khi làm thí nghiệm thực tế',
                  'Không nếm, ngửi trực tiếp hóa chất — dùng tay phẩy nhẹ hơi về phía mũi',
                  'Kim loại kiềm (Na, K) phản ứng dữ dội với nước — tuyệt đối không chạm tay trần',
                  'Axit đặc (HNO₃, H₂SO₄ đặc) gây bỏng nặng — luôn rót từ từ axit vào nước, KHÔNG NGƯỢC LẠI',
                  'Các dung môi hữu cơ (ethanol, este) rất dễ cháy — để xa ngọn lửa trần của đèn cồn',
                  'Thu gom và trung hòa chất thải hóa học đúng quy định bảo vệ môi trường',
                ]).map((tip, i) => (
                  <div key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Step-by-Step Guided Experiment Stepper */}
      <InteractiveExperimentStepper
        activePreset={activePreset}
        onExecuteStepAction={handleExecuteStepAction}
        onResetExperiment={handleResetExperiment}
        onOpenPresetModal={() => setIsPresetModalOpen(true)}
        isGuidedMode={isGuidedMode}
        onToggleGuidedMode={setIsGuidedMode}
      />

      {/* Main 3-Column Lab Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-fade-in-up delay-200">

        {/* Left Col (4 / 12): Chemical Cabinet */}
        <div className="lg:col-span-4 h-full">
          <ChemicalCabinet
            onAddChemical={handleAddChemical}
            activeVesselName={activeVesselConfig.name[currentLang] || activeVesselConfig.name.vi}
            suggestedChemicalIds={
              activePreset 
                ? [
                    ...(activePreset.initialChemicals?.map((c) => c.chemicalId) || []),
                    ...(activePreset.guidedSteps?.map((g) => g.chemicalId).filter(Boolean) as string[] || []),
                  ]
                : []
            }
          />
        </div>

        {/* Center Col (5 / 12): Interactive Laboratory Bench Canvas */}
        <div className="lg:col-span-5 h-full">
          <InteractiveBenchCanvas
            vesselState={vesselState}
            physics={physics}
            onSelectVessel={(type) => setVesselState((prev) => ({ ...prev, vesselType: type }))}
            onClearVessel={handleClearVessel}
            onAddWater={handleAddWater}
            onManualStir={handleManualStir}
            onToggleBurner={handleToggleBurner}
            onToggleHotplate={handleToggleHotplate}
            onToggleStirrer={handleToggleStirrer}
          />
        </div>

        {/* Right Col (3 / 12): Observation Log & Chemical Equations Notebook */}
        <div className="lg:col-span-3 h-full">
          <LabNotebook
            logs={logs}
            physics={physics}
            vesselName={activeVesselConfig.name[currentLang] || activeVesselConfig.name.vi}
            onClearLogs={() => setLogs([])}
          />
        </div>

      </div>

      {/* Preset Experiments Modal */}
      <PresetExperimentsModal
        isOpen={isPresetModalOpen}
        onClose={() => setIsPresetModalOpen(false)}
        onSelectPreset={handleLoadPreset}
        currentPresetId={activePreset?.id || null}
      />

    </div>
  );
};

export const VirtualLabPage: React.FC = () => {
  return (
    <LabErrorBoundary>
      <VirtualLabContent />
    </LabErrorBoundary>
  );
};
