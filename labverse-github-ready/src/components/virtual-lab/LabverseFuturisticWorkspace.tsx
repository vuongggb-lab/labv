// src/components/virtual-lab/LabverseFuturisticWorkspace.tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  Sparkles,
  LayoutGrid,
  Wrench,
  FileText,
  User,
  HelpCircle,
  Bell,
  Send,
  Lightbulb,
  MoreHorizontal,
  X,
  Droplet,
  Flame,
  RotateCcw,
  Check,
  CheckCircle2,
  Trash2,
  Box,
  Bot,
  LogOut,
  Maximize2,
  Volume2,
  VolumeX,
  Home,
  Zap,
  Power,
  Scale,
  Thermometer,
  Sliders,
  Layers,
  ArrowLeft,
  Palette,
  Search,
  BookOpen,
  Atom,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { CHEMICAL_INVENTORY, ChemicalItem, PRESET_EXPERIMENTS, PresetExperiment } from '../../data/virtualLabData';
import { computeVesselPhysics, LabReactionResult, VesselState } from '../../services/virtualLabEngine';
import { LabVerseLogo } from '../common/LabVerseLogo';
import { sound } from '../../services/soundService';
import { askSocraticTutor, SocraticTutorContext } from '../../services/ai';

interface ChatMessageItem {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time?: string;
}

interface LabverseFuturisticWorkspaceProps {
  onBackToSandbox?: () => void;
  onOpenPresetModal?: () => void;
  activePreset?: PresetExperiment | null;
  onSelectPreset?: (preset: PresetExperiment) => void;
}

export const LabverseFuturisticWorkspace: React.FC<LabverseFuturisticWorkspaceProps> = ({
  onBackToSandbox,
  onOpenPresetModal,
  activePreset = null,
  onSelectPreset,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  // Full Chemical Cabinet Search Modal state
  const [isCabinetModalOpen, setIsCabinetModalOpen] = useState(false);
  const [cabinetSearchQuery, setCabinetSearchQuery] = useState('');
  const [cabinetCategory, setCabinetCategory] = useState<'all' | 'thpt' | 'acid' | 'base' | 'salt' | 'organic' | 'solid' | 'indicator'>('all');

  // Active Tab: 'experiments' | 'tools' | 'reports' | 'profile'
  const [activeTab, setActiveTab] = useState<'experiments' | 'tools' | 'reports' | 'profile'>('experiments');
  
  // Selected Metal
  // Selected Metal
  const [selectedMetal, setSelectedMetal] = useState<string>('Cu');

  // Dosage / Custom Amount Controller (Grams or mL)
  const [customAmount, setCustomAmount] = useState<number>(10);
  const [amountUnit, setAmountUnit] = useState<'g' | 'mL'>('g');

  // Workspace Mode: 'reaction_vessel' (Cốc phản ứng riêng biệt) | 'electrolysis_cell' (Bình điện phân riêng biệt)
  const [workspaceMode, setWorkspaceMode] = useState<'reaction_vessel' | 'electrolysis_cell'>('reaction_vessel');

  // Dedicated Electrolysis Cell Electrolyte Options
  const ELECTROLYTE_OPTIONS = useMemo(() => [
    {
      id: 'cuso4',
      name: isEn ? 'Copper(II) Sulfate (CuSO₄ 1.0M)' : 'Đồng(II) Sunfat (CuSO₄ 1.0M)',
      formula: 'CuSO₄',
      color: 'rgba(2, 132, 199, 0.88)',
      reactionText: '2CuSO₄ + 2H₂O ⟶ 2Cu↓ (catot) + O₂↑ (anot) + 2H₂SO₄',
      anodeHalf: '2H₂O ⟶ O₂↑ + 4H⁺ + 4e',
      cathodeHalf: 'Cu²⁺ + 2e ⟶ Cu↓ (đồng đỏ gạch bám catot)',
      anodeGasName: 'Khí Oxi (O₂↑)',
    },
    {
      id: 'nacl',
      name: isEn ? 'Sodium Chloride (NaCl 2.0M)' : 'Natri Clorua (NaCl 2.0M có màng ngăn)',
      formula: 'NaCl',
      color: 'rgba(224, 242, 254, 0.40)',
      reactionText: '2NaCl + 2H₂O ⟶ 2NaOH + Cl₂↑ (anot) + H₂↑ (catot)',
      anodeHalf: '2Cl⁻ ⟶ Cl₂↑ + 2e (khí clo vàng lục)',
      cathodeHalf: '2H₂O + 2e ⟶ H₂↑ + 2OH⁻ (dung dịch hóa kiềm)',
      anodeGasName: 'Khí Clo (Cl₂↑)',
    },
    {
      id: 'h2o',
      name: isEn ? 'Acidified Water (H₂O + H₂SO₄)' : 'Nước Cất Điện Phân (H₂O + H₂SO₄ loãng)',
      formula: 'H₂O',
      color: 'rgba(186, 230, 253, 0.45)',
      reactionText: '2H₂O ⟶ 2H₂↑ (catot) + O₂↑ (anot) [V(H₂) : V(O₂) = 2 : 1]',
      anodeHalf: '2H₂O ⟶ O₂↑ + 4H⁺ + 4e (khí oxi)',
      cathodeHalf: '4H⁺ + 4e ⟶ 2H₂↑ (khí hiđro thể tích gấp đôi)',
      anodeGasName: 'Khí Oxi (O₂↑)',
    },
  ], [isEn]);

  const [electrolysisElectrolyte, setElectrolysisElectrolyte] = useState(ELECTROLYTE_OPTIONS[0]);

  // Vessel State - initialized from activePreset if provided, otherwise pure distilled water
  const [vesselState, setVesselState] = useState<VesselState>(() => {
    if (activePreset && activePreset.initialChemicals && activePreset.initialChemicals.length > 0) {
      return {
        vesselType: activePreset.recommendedVessel || 'beaker_250',
        chemicals: activePreset.initialChemicals.map((c) => ({
          chemicalId: c.chemicalId,
          amount: c.amount,
          addedAt: Date.now(),
        })),
        temperature: 25.0,
        isHeatedByBurner: false,
        isHeatedByHotplate: false,
        hotplateTempSetting: 100,
        stirrerRpm: 0,
        burnerFlameType: 'none',
      };
    }
    return {
      vesselType: 'beaker_250',
      chemicals: [
        { chemicalId: 'h2o_distilled', amount: 100, addedAt: Date.now() },
      ],
      temperature: 25.0,
      isHeatedByBurner: false,
      isHeatedByHotplate: false,
      hotplateTempSetting: 100,
      stirrerRpm: 0,
      burnerFlameType: 'none',
    };
  });

  // Calculate physical and chemical reaction properties
  const physics: LabReactionResult = useMemo(() => {
    return computeVesselPhysics(vesselState);
  }, [vesselState]);

  // Keep vessel state synchronized whenever activePreset changes
  const lastActivePresetIdRef = useRef<string | null>(activePreset?.id || null);
  useEffect(() => {
    if (activePreset && activePreset.id !== lastActivePresetIdRef.current) {
      lastActivePresetIdRef.current = activePreset.id;
      reportedEquationsRef.current.clear();
      const initialChem = (activePreset.initialChemicals || []).map((item) => ({
        chemicalId: item.chemicalId,
        amount: item.amount,
        addedAt: Date.now(),
      }));
      setVesselState({
        vesselType: activePreset.recommendedVessel || 'beaker_250',
        chemicals: initialChem.length > 0 ? initialChem : [{ chemicalId: 'h2o_distilled', amount: 100, addedAt: Date.now() }],
        temperature: 25.0,
        isHeatedByBurner: false,
        isHeatedByHotplate: false,
        hotplateTempSetting: 100,
        stirrerRpm: 0,
        burnerFlameType: 'none',
      });
      sound.playDropSound();
    }
  }, [activePreset]);

  // Curated list of reagents needed specifically for activePreset
  const presetReagents = useMemo(() => {
    if (!activePreset) return [];
    const chemicalIds = new Set<string>();
    const reagentList: { item: ChemicalItem; suggestedAmount: number }[] = [];

    (activePreset.initialChemicals || []).forEach((c) => {
      if (!chemicalIds.has(c.chemicalId)) {
        chemicalIds.add(c.chemicalId);
        const chem = CHEMICAL_INVENTORY.find((ci) => ci.id === c.chemicalId);
        if (chem) {
          reagentList.push({ item: chem, suggestedAmount: c.amount });
        }
      }
    });

    (activePreset.guidedSteps || []).forEach((s) => {
      if (s.chemicalId && !chemicalIds.has(s.chemicalId)) {
        chemicalIds.add(s.chemicalId);
        const chem = CHEMICAL_INVENTORY.find((ci) => ci.id === s.chemicalId);
        if (chem) {
          reagentList.push({ item: chem, suggestedAmount: s.amount || (chem.state === 'solid' ? 2 : 15) });
        }
      }
    });

    return reagentList;
  }, [activePreset]);

  // Key THPT Curriculum Reagents (10 - 12)
  const THPT_CURRICULUM_REAGENTS = useMemo(() => [
    { id: 'na2s2o3', formula: 'Na₂S₂O₃', name: 'Natri thiosunfat 0.1M', dose: 30, unit: 'mL' },
    { id: 'nabr', formula: 'NaBr', name: 'Natri bromua 0.5M', dose: 25, unit: 'mL' },
    { id: 'cl2_water', formula: 'Cl₂ (dd)', name: 'Nước clo bão hòa', dose: 25, unit: 'mL' },
    { id: 'br2_water', formula: 'Br₂ (dd)', name: 'Nước brom bão hòa', dose: 15, unit: 'mL' },
    { id: 'glycerol', formula: 'Glixerol', name: 'Glixerol C₃H₅(OH)₃', dose: 10, unit: 'mL' },
    { id: 'aniline', formula: 'Anilin', name: 'Anilin C₆H₅NH₂', dose: 5, unit: 'mL' },
    { id: 'glucose', formula: 'Glucose', name: 'Đường Glucozơ 1%', dose: 20, unit: 'mL' },
    { id: 'nh3_aq', formula: 'NH₃ (dd)', name: 'Amoniac 1M', dose: 15, unit: 'mL' },
    { id: 'tollens', formula: 'Tollens', name: 'Thuốc thử AgNO₃/NH₃', dose: 15, unit: 'mL' },
    { id: 'kmno4', formula: 'KMnO₄', name: 'Thuốc tím 0.1M', dose: 10, unit: 'mL' },
    { id: 'agno3', formula: 'AgNO₃', name: 'Bạc nitrat 0.1M', dose: 10, unit: 'mL' },
    { id: 'ki', formula: 'KI', name: 'Kali iotua 0.5M', dose: 10, unit: 'mL' },
    { id: 'pbno32', formula: 'Pb(NO₃)₂', name: 'Chì nitrat 0.5M', dose: 10, unit: 'mL' },
    { id: 'fecl3', formula: 'FeCl₃', name: 'Sắt(III) clorua 1M', dose: 15, unit: 'mL' },
    { id: 'na2co3', formula: 'Na₂CO₃', name: 'Natri cacbonat 1M', dose: 15, unit: 'mL' },
  ], []);

  // Filtered chemicals for Full Cabinet modal
  const THPT_SPECIAL_IDS = useMemo(() => new Set([
    'na2s2o3', 'nabr', 'cl2_water', 'br2_water', 'glycerol', 'aniline', 'glucose',
    'nh3_aq', 'tollens', 'kmno4', 'agno3', 'ki', 'pbno32', 'fecl3', 'na2co3',
    'solid_fe', 'solid_cu', 'solid_zn', 'h2so4_1m', 'hcl_1m', 'naoh_1m', 'cuso4',
    'starch', 'iodine', 'albumin', 'ethanol', 'ch3cooh'
  ]), []);

  const filteredCabinetChemicals = useMemo(() => {
    return CHEMICAL_INVENTORY.filter((chem) => {
      let matchCat = true;
      if (cabinetCategory === 'thpt') {
        matchCat = THPT_SPECIAL_IDS.has(chem.id);
      } else if (cabinetCategory !== 'all') {
        matchCat = chem.category === cabinetCategory;
      }

      const q = cabinetSearchQuery.toLowerCase().trim();
      if (!q) return matchCat;

      const matchSearch =
        chem.formula.toLowerCase().includes(q) ||
        chem.name.vi.toLowerCase().includes(q) ||
        chem.name.en.toLowerCase().includes(q) ||
        chem.id.toLowerCase().includes(q);

      return matchCat && matchSearch;
    });
  }, [cabinetCategory, cabinetSearchQuery, THPT_SPECIAL_IDS]);

  // Added chemical toast indicator in cabinet modal
  const [cabinetRecentAdded, setCabinetRecentAdded] = useState<string | null>(null);

  // Guide modal state
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);

  // Electrolysis Apparatus State
  const [isElectrolysisMounted, setIsElectrolysisMounted] = useState(false);
  const [isElectrolysisPowerOn, setIsElectrolysisPowerOn] = useState(false);
  const [electrolysisCurrent, setElectrolysisCurrent] = useState(2.0); // 0.5 to 3.0 A
  const [electrolysisElapsed, setElectrolysisElapsed] = useState(0); // seconds

  // Litmus test result toast state
  const [litmusTestResult, setLitmusTestResult] = useState<{
    show: boolean;
    color: string;
    text: string;
    environment: string;
  } | null>(null);

  // Glowing splint gas test result state
  const [splintTestResult, setSplintTestResult] = useState<{
    show: boolean;
    type: 'o2' | 'h2' | 'co2' | 'none';
    title: string;
    text: string;
  } | null>(null);

  // Modals / Drawer toggles
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [notificationCount, setNotificationCount] = useState(1);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);
  const [mobileZone, setMobileZone] = useState<'bench' | 'chemicals' | 'ai'>('bench');

  // AI Tutor Messages - welcoming student with clean water setup
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([
    {
      id: 'msg-welcome',
      sender: 'ai',
      text: isEn
        ? '👋 Welcome to LabVerse! The reaction beaker is ready with pure distilled water (pH 7.0, 25°C). You can add acids, bases (NaOH), salts, metals (Fe, Cu, Zn, Na, Al, Mg) or test with indicators (Phenolphthalein, Litmus). Whenever a reaction occurs, I will instantly report the chemical equation. Feel free to ask me any question!'
        : '👋 Chào mừng bạn đến với Phòng Thí Nghiệm Ảo LabVerse! Cốc thí nghiệm hiện chứa nước cất nguyên chất (pH 7.0, 25°C). Bạn có thể chỉnh lượng gam thêm vào, thêm axit, bazơ (NaOH), muối, các kim loại (Fe, Cu, Zn, Na, Al, Mg) hoặc nhỏ chỉ thị Phenolphthalein. Khi có phản ứng xảy ra, tôi sẽ tự động báo cáo PTHH chi tiết. Bạn có thể đặt câu hỏi để tôi giải đáp nhé!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiLoading]);

  // Proactively report newly detected chemical equations
  const reportedEquationsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!physics.activeEquations || physics.activeEquations.length === 0) return;

    physics.activeEquations.forEach((eq) => {
      if (!reportedEquationsRef.current.has(eq.equation)) {
        reportedEquationsRef.current.add(eq.equation);

        const reportMsg: ChatMessageItem = {
          id: `ai-eq-${Date.now()}-${Math.random()}`,
          sender: 'ai',
          text: isEn
            ? `⚡ REACTION DETECTED:\n🧪 Equation: ${eq.equation}\n📌 Nature: ${eq.title} (${eq.type})\n${physics.precipitateEffect?.isFormed ? `✨ Precipitate: ${physics.precipitateEffect.description}\n` : ''}${physics.gasEffect?.isGenerating ? `💨 Gas: ${physics.gasEffect.gasName} (${physics.gasEffect.gasFormula}) fizzing\n` : ''}🌡️ Temp: ${Math.round(vesselState.temperature)}°C | pH: ${physics.phValue.toFixed(1)}`
            : `⚡ BÁO CÁO PHẢN ỨNG HÓA HỌC:\n🧪 Phương trình: ${eq.equation}\n📌 Bản chất: ${eq.title} (${eq.type})\n${physics.precipitateEffect?.isFormed ? `✨ Hiện tượng kết tủa: ${physics.precipitateEffect.description}\n` : ''}${physics.gasEffect?.isGenerating ? `💨 Khí sinh ra: ${physics.gasEffect.gasName} (${physics.gasEffect.gasFormula}) sủi tăm\n` : ''}🌡️ Nhiệt độ: ${Math.round(vesselState.temperature)}°C | pH: ${physics.phValue.toFixed(1)}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setChatMessages((prev) => [...prev, reportMsg]);
        sound.playSuccessChime();
      }
    });
  }, [physics.activeEquations, isEn, vesselState.temperature, physics.phValue, physics.precipitateEffect, physics.gasEffect]);

  // Periodic temperature update when Bunsen burner is active
  useEffect(() => {
    const interval = setInterval(() => {
      setVesselState((prev) => {
        if (prev.isHeatedByBurner && prev.burnerFlameType === 'blue') {
          if (prev.temperature < 80.0) {
            return { ...prev, temperature: Math.min(100, prev.temperature + 1.5) };
          } else {
            const jitter = (Math.random() - 0.5) * 0.4;
            return { ...prev, temperature: Math.min(99.5, Math.max(78.0, prev.temperature + jitter)) };
          }
        } else if (!prev.isHeatedByBurner) {
          if (prev.temperature > 25.0) {
            return { ...prev, temperature: Math.max(25.0, prev.temperature - 0.8) };
          }
        }
        return prev;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  // Quick Action: Add chemical using selected dosage
  const handleAddChemicalById = (chemId: string, amountOverride?: number) => {
    const chem = CHEMICAL_INVENTORY.find((c) => c.id === chemId);
    if (!chem) return;

    sound.playDropSound();

    const finalAmount = amountOverride !== undefined ? amountOverride : customAmount;

    setVesselState((prev) => ({
      ...prev,
      chemicals: [
        ...prev.chemicals,
        {
          chemicalId: chem.id,
          amount: finalAmount,
          addedAt: Date.now(),
        },
      ],
    }));
  };

  // Toggle Bunsen Burner flame
  const handleToggleBurner = () => {
    sound.playBubblePop();
    setVesselState((prev) => {
      const nextBurning = !prev.isHeatedByBurner;
      return {
        ...prev,
        isHeatedByBurner: nextBurning,
        burnerFlameType: nextBurning ? 'blue' : 'none',
      };
    });
  };

  // Reset back to pure distilled water
  const handleResetToCleanWater = () => {
    sound.playDropSound();
    reportedEquationsRef.current.clear();
    setVesselState({
      vesselType: 'beaker_250',
      chemicals: [
        { chemicalId: 'h2o_distilled', amount: 100, addedAt: Date.now() },
      ],
      temperature: 25.0,
      isHeatedByBurner: false,
      isHeatedByHotplate: false,
      hotplateTempSetting: 100,
      stirrerRpm: 0,
      burnerFlameType: 'none',
    });
    setSelectedMetal('Cu');
  };

  // Reset back to active preset initial state, or clean water if none
  const handleResetActiveExperiment = () => {
    sound.playDropSound();
    reportedEquationsRef.current.clear();
    if (activePreset && activePreset.initialChemicals && activePreset.initialChemicals.length > 0) {
      setVesselState({
        vesselType: activePreset.recommendedVessel || 'beaker_250',
        chemicals: activePreset.initialChemicals.map((c) => ({
          chemicalId: c.chemicalId,
          amount: c.amount,
          addedAt: Date.now(),
        })),
        temperature: 25.0,
        isHeatedByBurner: false,
        isHeatedByHotplate: false,
        hotplateTempSetting: 100,
        stirrerRpm: 0,
        burnerFlameType: 'none',
      });
    } else {
      handleResetToCleanWater();
    }
  };

  // Alias for backward compatibility with classic toolbar buttons
  const handleResetToScreenshotState = handleResetActiveExperiment;

  // Completely empty the beaker (0 mL, no chemicals)
  const handleEmptyVessel = () => {
    sound.playDropSound();
    reportedEquationsRef.current.clear();
    setVesselState({
      vesselType: 'beaker_250',
      chemicals: [],
      temperature: 25.0,
      isHeatedByBurner: false,
      isHeatedByHotplate: false,
      hotplateTempSetting: 100,
      stirrerRpm: 0,
      burnerFlameType: 'none',
    });
  };

  // Select Metal
  const handleSelectMetal = (metalSymbol: string) => {
    setSelectedMetal(metalSymbol);
    sound.playDropSound();

    const metalMap: Record<string, string> = {
      Na: 'solid_na',
      Fe: 'solid_fe',
      Zn: 'solid_zn',
      Cu: 'solid_cu',
      Al: 'solid_al',
      Mg: 'solid_mg',
    };

    const metalId = metalMap[metalSymbol];
    if (metalId) {
      const chem = CHEMICAL_INVENTORY.find((c) => c.id === metalId);
      if (chem) {
        handleAddChemicalById(chem.id, customAmount);
      }
    }
  };

  // Remove a solid or chemical from the vessel
  const handleRemoveChemical = (chemId: string) => {
    sound.playDropSound();
    setVesselState((prev) => ({
      ...prev,
      chemicals: prev.chemicals.filter((c) => c.chemicalId !== chemId),
    }));
  };

  // Faraday's Law for Electrolysis:
  // m_Cu = (64 * I * t) / (2 * 96500)
  const depositedCopperGrams = useMemo(() => {
    return Number(((64 * electrolysisCurrent * electrolysisElapsed) / (2 * 96500)).toFixed(4));
  }, [electrolysisCurrent, electrolysisElapsed]);

  // Gas volume at anode (e.g. O2 at 25°C 1 bar ~ 24.79 L/mol: V = (I*t)/(4*F) * 24790)
  const generatedGasMl = useMemo(() => {
    return Number((((electrolysisCurrent * electrolysisElapsed) / (4 * 96500)) * 24790).toFixed(2));
  }, [electrolysisCurrent, electrolysisElapsed]);

  // Copper coating thickness on cathode (0 to 10px)
  const cathodeCopperThickness = useMemo(() => {
    return Math.min(10, (depositedCopperGrams / 0.15) * 10);
  }, [depositedCopperGrams]);

  // Electrolysis timer interval
  useEffect(() => {
    if (!isElectrolysisPowerOn) return;

    const timer = setInterval(() => {
      setElectrolysisElapsed((prev) => prev + 1);
      sound.playBubblePop();
    }, 1000);

    return () => clearInterval(timer);
  }, [isElectrolysisPowerOn]);

  // Litmus test handler
  const handleTestLitmus = () => {
    sound.playDropSound();
    let col = '#9333ea'; // violet (neutral)
    let env = isEn ? 'Neutral (pH ≈ 7)' : 'Môi trường Trung Tính (pH ≈ 7)';
    let txt = isEn ? 'Litmus retains its original purple/violet color.' : 'Giấy quỳ giữ nguyên màu tím, không đổi màu.';

    if (physics.phValue < 6.0) {
      col = '#ef4444'; // red
      env = isEn ? `Acidic (pH = ${physics.phValue.toFixed(1)})` : `Môi trường Axit (pH = ${physics.phValue.toFixed(1)})`;
      txt = isEn ? 'Litmus paper turns vivid RED due to excess H⁺ ions.' : 'Giấy quỳ chuyển sang MÀU ĐỎ rực rỡ do nồng độ ion H⁺ cao.';
    } else if (physics.phValue > 8.0) {
      col = '#2563eb'; // blue
      env = isEn ? `Alkaline / Basic (pH = ${physics.phValue.toFixed(1)})` : `Môi trường Kiềm / Bazơ (pH = ${physics.phValue.toFixed(1)})`;
      txt = isEn ? 'Litmus paper turns vivid BLUE due to excess OH⁻ ions.' : 'Giấy quỳ chuyển sang MÀU XANH DƯƠNG rực rỡ do nồng độ ion OH⁻ cao.';
    }

    setLitmusTestResult({ show: true, color: col, text: txt, environment: env });
    setTimeout(() => {
      setLitmusTestResult(null);
    }, 4500);
  };

  // Glowing splint gas test handler
  const handleTestGlowingSplint = () => {
    sound.playSuccessChime();
    const gas = physics.gasEffect?.gasFormula || (isElectrolysisPowerOn ? 'O₂' : '');

    if (gas.includes('O₂') || gas === 'O₂') {
      setSplintTestResult({
        show: true,
        type: 'o2',
        title: isEn ? '🔥 Splint bursts into brilliant flame!' : '🔥 Que đóm bùng cháy sáng rực!',
        text: isEn ? 'Oxygen (O₂) strongly supports combustion, rekindling the glowing ember into a bright flame.' : 'Khí Oxi (O₂) duy trì sự cháy, làm tàn đóm bùng cháy thành ngọn lửa sáng chói.',
      });
    } else if (gas.includes('H₂') || gas === 'H₂') {
      sound.playBubblePop();
      setSplintTestResult({
        show: true,
        type: 'h2',
        title: isEn ? '💥 Mild Pop Explosion!' : '💥 Tiếng nổ "bốp" đặc trưng!',
        text: isEn ? 'Hydrogen (H₂) ignites rapidly with oxygen in air, producing a characteristic pop sound.' : 'Khí Hiđro (H₂) cháy trong không khí tạo tiếng nổ "bốp" nhẹ vui tai của hỗn hợp nổ.',
      });
    } else if (gas.includes('CO₂') || gas === 'CO₂') {
      setSplintTestResult({
        show: true,
        type: 'co2',
        title: isEn ? '💨 Flame extinguished instantly!' : '💨 Que đóm bị dập tắt ngay lập tức!',
        text: isEn ? 'Carbon dioxide (CO₂) does not support combustion, smothering the glowing splint immediately.' : 'Khí Cacbonic (CO₂) không duy trì sự cháy, dập tắt que đóm ngay lập tức.',
      });
    } else {
      setSplintTestResult({
        show: true,
        type: 'none',
        title: isEn ? 'No reactive gas detected' : 'Chưa có khí phản ứng',
        text: isEn ? 'Add reagents like H₂O₂ + MnO₂ (for O₂), Zn + HCl (for H₂), or turn on Electrolysis.' : 'Hãy thêm các chất sinh khí (như Zn + HCl sinh H₂, H₂O₂ + MnO₂ sinh O₂) hoặc bật Bộ Điện Phân để thử khí!',
      });
    }

    setTimeout(() => {
      setSplintTestResult(null);
    }, 4500);
  };

  // Send message to AI Tutor with live contextual telemetry
  const handleSendMessage = async (textToSend?: string) => {
    const q = (textToSend || inputQuery).trim();
    if (!q || isAiLoading) return;

    const userMsg: ChatMessageItem = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsAiLoading(true);

    try {
      const history = chatMessages.map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.text,
      }));

      const activeChemSummary = vesselState.chemicals
        .map((c) => {
          const item = CHEMICAL_INVENTORY.find((info) => info.id === c.chemicalId);
          return `${item?.name.vi || c.chemicalId} (${c.amount}${item?.state === 'solid' ? 'g' : 'mL'})`;
        })
        .join(', ');

      const activeEquationsText = physics.activeEquations.map((e) => e.equation).join('; ');

      const context: SocraticTutorContext = {
        experimentId: 'virtual_lab',
        experimentTitle: 'Phòng Thí Nghiệm Hóa Học Ảo LabVerse',
        currentStage: `Dung dịch: ${activeChemSummary || 'Nước cất'}, Màu: ${physics.apparentLiquidColor}, pH: ${physics.phValue.toFixed(1)}, Nhiệt độ: ${Math.round(vesselState.temperature)}°C, Đèn cồn: ${vesselState.isHeatedByBurner ? 'Bật' : 'Tắt'}`,
        telemetrySummary: `Hóa chất hiện có: [${activeChemSummary || '100mL Nước cất'}], pH: ${physics.phValue.toFixed(1)}, Temp: ${Math.round(vesselState.temperature)}°C, PT đang xảy ra: ${activeEquationsText || 'Chưa có'}`,
        studentQuestion: q,
        conversationHistory: history,
      };

      const res = await askSocraticTutor(context);

      setChatMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: res.message,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      sound.playDropSound();
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `At ${Math.round(vesselState.temperature)}°C and pH ${physics.phValue.toFixed(1)}, the reaction system is actively monitored. Let me know if you would like me to balance any equations or explain precipitate / gas formation!`
            : `Ở ${Math.round(vesselState.temperature)}°C và pH ${physics.phValue.toFixed(1)}, hệ thí nghiệm đang được theo dõi sát sao. Em có thể hỏi tôi bất kỳ câu hỏi nào về phương trình phản ứng, cách nhận biết ion hoặc hiện tượng đổi màu chỉ thị nhé!`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Liquid height based on volume
  const liquidHeightPercent = useMemo(() => {
    const vol = physics.totalVolumeMl > 0 ? physics.totalVolumeMl : 50;
    return Math.min(75, Math.max(25, (vol / 250) * 100 + 15));
  }, [physics.totalVolumeMl]);

  // Dynamic glow and meniscus color based on actual solution color / indicator
  const liquidGlowStyle = useMemo(() => {
    const col = physics.apparentLiquidColor || '';
    if (col.includes('236, 72, 153')) {
      // Vivid Fuchsia Pink (Phenolphthalein in basic solution)
      return {
        boxShadow: 'inset 0 0 35px rgba(236, 72, 153, 0.85), 0 0 50px rgba(236, 72, 153, 0.7)',
        meniscusColor: 'rgba(244, 114, 182, 0.95)',
        glowBorder: 'rgba(236, 72, 153, 0.6)',
      };
    }
    if (col.includes('239, 68, 68') || col.includes('225, 29, 72')) {
      // Vivid Acid Red (Litmus / Universal in acid)
      return {
        boxShadow: 'inset 0 0 35px rgba(239, 68, 68, 0.85), 0 0 50px rgba(239, 68, 68, 0.7)',
        meniscusColor: 'rgba(252, 165, 165, 0.95)',
        glowBorder: 'rgba(239, 68, 68, 0.6)',
      };
    }
    if (col.includes('168, 85, 247') || col.includes('147, 51, 234') || col.includes('126, 34, 206')) {
      // Vivid Litmus Purple (Neutral litmus)
      return {
        boxShadow: 'inset 0 0 35px rgba(168, 85, 247, 0.85), 0 0 50px rgba(168, 85, 247, 0.7)',
        meniscusColor: 'rgba(216, 180, 254, 0.95)',
        glowBorder: 'rgba(168, 85, 247, 0.6)',
      };
    }
    if (col.includes('37, 99, 235')) {
      // Vivid Base Blue (Litmus in basic solution)
      return {
        boxShadow: 'inset 0 0 35px rgba(37, 99, 235, 0.85), 0 0 50px rgba(37, 99, 235, 0.7)',
        meniscusColor: 'rgba(147, 197, 253, 0.95)',
        glowBorder: 'rgba(37, 99, 235, 0.6)',
      };
    }
    if (col.includes('34, 197, 94') || col.includes('52, 211, 153')) {
      // Vivid Green (Universal neutral)
      return {
        boxShadow: 'inset 0 0 30px rgba(34, 197, 94, 0.75), 0 0 45px rgba(34, 197, 94, 0.6)',
        meniscusColor: 'rgba(134, 239, 172, 0.95)',
        glowBorder: 'rgba(34, 197, 94, 0.6)',
      };
    }
    if (col.includes('2, 132, 199')) {
      // Vivid Cyan Blue (CuSO4)
      return {
        boxShadow: 'inset 0 0 30px rgba(2, 132, 199, 0.75), 0 0 45px rgba(2, 132, 199, 0.6)',
        meniscusColor: 'rgba(56, 189, 248, 0.9)',
        glowBorder: 'rgba(2, 132, 199, 0.6)',
      };
    }
    // Default Clear Distilled Water
    return {
      boxShadow: 'inset 0 0 20px rgba(6, 182, 212, 0.25), 0 0 25px rgba(6, 182, 212, 0.15)',
      meniscusColor: 'rgba(103, 232, 249, 0.45)',
      glowBorder: 'rgba(6, 182, 212, 0.4)',
    };
  }, [physics.apparentLiquidColor]);

  return (
    <div className="flex flex-col min-h-screen lg:h-screen bg-[#02070e] text-slate-100 lg:overflow-hidden overflow-y-auto font-sans select-none relative">
      
      {/* =========================================================================
          TOP LABVERSE HEADER BAR (Matches screenshot pixel-for-pixel)
         ========================================================================= */}
      <header className="h-14 border-b border-cyan-950/80 bg-[#030914]/95 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between shrink-0 z-40">
        
        {/* Brand Logo: LabVerse Signature Emblem + Wordmark (Links to Home) */}
        <div className="flex items-center space-x-3">
          <Link
            to="/"
            className="flex items-center group hover:opacity-95 transition-opacity"
            title={isEn ? 'Return to Home Dashboard' : 'Về Trang Chủ (Màn hình chính)'}
          >
            <LabVerseLogo variant="dark" size="sm" showText={true} showBadge={false} />
          </Link>

          {/* Quick Exit to Home button */}
          <Link
            to="/"
            className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 shadow-xs transition-all group"
            title={isEn ? 'Exit Lab & Return to Home' : 'Thoát khỏi phòng lab về trang chủ chính'}
          >
            <Home className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>{isEn ? 'Exit to Home' : 'Về Trang Chủ'}</span>
          </Link>
        </div>

        {/* Center Navigation Tabs: [Experiments] [Tools] [Reports] [Profile] */}
        <nav className="flex items-center space-x-1.5 sm:space-x-2 bg-slate-950/80 p-1 rounded-2xl border border-slate-800/80">
          
          {/* Tab 1: Experiments (Active cyan glowing pill) */}
          <button
            onClick={() => {
              setActiveTab('experiments');
              if (onOpenPresetModal) onOpenPresetModal();
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'experiments'
                ? 'bg-teal-500/20 text-cyan-300 border border-teal-400/50 shadow-[0_0_15px_rgba(20,184,166,0.3)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isEn ? 'Experiments' : 'Thí Nghiệm'}</span>
          </button>

          {/* Tab 2: Tools */}
          <button
            onClick={() => {
              setActiveTab('tools');
              setIsToolsOpen(!isToolsOpen);
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'tools'
                ? 'bg-teal-500/20 text-cyan-300 border border-teal-400/50 shadow-[0_0_15px_rgba(20,184,166,0.3)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 text-slate-400" />
            <span>{isEn ? 'Tools' : 'Dụng Cụ'}</span>
          </button>

          {/* Tab 3: Reports */}
          <button
            onClick={() => {
              setActiveTab('reports');
              setIsReportsOpen(!isReportsOpen);
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'reports'
                ? 'bg-teal-500/20 text-cyan-300 border border-teal-400/50 shadow-[0_0_15px_rgba(20,184,166,0.3)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>{isEn ? 'Reports' : 'Báo Cáo'}</span>
          </button>

          {/* Tab 4: Profile */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'profile'
                ? 'bg-teal-500/20 text-cyan-300 border border-teal-400/50 shadow-[0_0_15px_rgba(20,184,166,0.3)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>{isEn ? 'Profile' : 'Hồ Sơ'}</span>
          </button>
        </nav>

        {/* Right Corner: Help, Notification, Avatar */}
        <div className="flex items-center space-x-3 shrink-0">
          
          {/* Audio toggle button */}
          <button
            onClick={() => {
              setIsMuted(!isMuted);
              sound.setMuted(!isMuted);
            }}
            className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
          </button>

          {/* Help Circle */}
          <button
            onClick={() => setIsHelpOpen(true)}
            className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            title="Trợ giúp & Quy tắc an toàn"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Notification Bell with Red Badge */}
          <div className="relative">
            <button
              onClick={() => setNotificationCount(0)}
              className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              title="Thông báo thí nghiệm"
            >
              <Bell className="w-4 h-4" />
            </button>
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-950 animate-pulse shadow-[0_0_6px_#f43f5e]" />
            )}
          </div>

          {/* User Profile Avatar */}
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden cursor-pointer hover:border-cyan-400 transition-colors">
            <User className="w-4 h-4 text-slate-300" />
          </div>
        </div>
      </header>

      {/* =========================================================================
          ACTIVE EXPERIMENT STATUS BANNER (SYNCHRONIZED WITH CATALOG)
         ========================================================================= */}
      {activePreset && (
        <div className="bg-gradient-to-r from-[#031525] via-[#07243d] to-[#041a2e] border-b border-teal-500/30 px-3 sm:px-6 py-2.5 flex items-center justify-between z-30 shadow-lg shrink-0">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-400/50 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(20,184,166,0.35)]">
              <FlaskConical className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="truncate">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-300 bg-teal-950/80 px-2 py-0.5 rounded-md border border-teal-500/40">
                  {isEn ? 'Active Experiment' : 'Đang Làm Thí Nghiệm'}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white truncate">
                  {activePreset.title[currentLang] || activePreset.title.vi}
                </span>
              </div>
              {activePreset.equationDisplay && (
                <p className="text-[11px] font-mono text-emerald-300/90 truncate mt-0.5">
                  🧪 {activePreset.equationDisplay}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={handleResetActiveExperiment}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900/90 text-amber-300 border border-amber-500/40 hover:bg-amber-950/40 hover:border-amber-400 transition-all flex items-center space-x-1.5 shadow-sm active:scale-95"
              title="Đặt lại các hóa chất ban đầu của bài thực hành này"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Reset Lab' : 'Đặt lại bài'}</span>
            </button>

            <button
              onClick={() => setIsGuideModalOpen(true)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-cyan-950/80 text-cyan-200 border border-cyan-500/40 hover:bg-cyan-900/80 hover:border-cyan-400 transition-all flex items-center space-x-1.5 shadow-sm active:scale-95"
              title="Xem hướng dẫn từng bước và lưu ý an toàn cho bài này"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{isEn ? 'Guide & Safety' : 'Hướng dẫn & Lưu ý'}</span>
            </button>

            <button
              onClick={onOpenPresetModal}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 hover:brightness-110 transition-all flex items-center space-x-1.5 shadow-[0_0_12px_rgba(6,182,212,0.35)] active:scale-95"
              title="Mở danh mục chọn bài thí nghiệm khác"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Change Experiment' : 'Đổi bài khác'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Zone Switcher (Portrait & Landscape phones) */}
      <div className="lg:hidden grid grid-cols-3 gap-1.5 bg-[#040d1a] px-2.5 py-2 border-b border-cyan-900/50 shrink-0 z-30">
        <button
          type="button"
          onClick={() => setMobileZone('chemicals')}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            mobileZone === 'chemicals'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-700'
          }`}
        >
          {isEn ? 'Chemicals' : 'Tủ Hóa Chất'}
        </button>
        <button
          type="button"
          onClick={() => setMobileZone('bench')}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            mobileZone === 'bench'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-700'
          }`}
        >
          {isEn ? 'Lab Bench' : 'Bàn Thí Nghiệm'}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsAiSidebarOpen(true);
            setMobileZone('ai');
          }}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            mobileZone === 'ai'
              ? 'bg-teal-500 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-200 border border-slate-700'
          }`}
        >
          {isEn ? 'AI Tutor' : 'Gia Sư AI'}
        </button>
      </div>

      {/* =========================================================================
          MAIN 3-ZONE CONTENT STAGE
         ========================================================================= */}
      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden relative">

        {/* -------------------------------------------------------------
            ZONE 1: FAR-LEFT MINI ICON RAIL
           ------------------------------------------------------------- */}
        <aside className="hidden lg:flex w-14 bg-[#030812] border-r border-cyan-950/60 flex-col items-center justify-between py-4 shrink-0 z-30">
          <div className="flex flex-col items-center space-y-5">
            
            {/* Grid button -> Open Full Chemical Cabinet */}
            <button 
              onClick={() => setIsCabinetModalOpen(true)}
              className="w-9 h-9 rounded-xl bg-teal-500/20 text-cyan-300 border border-teal-400/50 flex items-center justify-center shadow-[0_0_12px_rgba(20,184,166,0.35)] transition-all hover:scale-105"
              title="Tủ Hóa Chất Đầy Đủ (47+ Hóa Chất)"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            {/* Flask -> Reset active preset */}
            <button 
              onClick={handleResetActiveExperiment}
              className="w-9 h-9 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-900/60 flex items-center justify-center transition-all hover:scale-105"
              title={activePreset ? `Đặt lại bài: ${activePreset.title[currentLang] || activePreset.title.vi}` : 'Đặt lại cốc 100mL nước cất'}
            >
              <FlaskConical className="w-4 h-4" />
            </button>

            {/* Wrench */}
            <button 
              onClick={() => setIsToolsOpen(!isToolsOpen)}
              className="w-9 h-9 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-900/60 flex items-center justify-center transition-all"
              title="Dụng cụ thí nghiệm"
            >
              <Wrench className="w-4 h-4" />
            </button>

            {/* Document */}
            <button 
              onClick={() => setIsReportsOpen(!isReportsOpen)}
              className="w-9 h-9 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-900/60 flex items-center justify-center transition-all"
              title="Báo cáo quan sát"
            >
              <FileText className="w-4 h-4" />
            </button>

            {/* User */}
            <button 
              className="w-9 h-9 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-900/60 flex items-center justify-center transition-all"
              title="Thông tin thí nghiệm viên"
            >
              <User className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Actions: Return to Home & Classic View Switch */}
          <div className="flex flex-col items-center space-y-2">
            <Link 
              to="/"
              className="w-9 h-9 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-900/60 flex items-center justify-center transition-all group"
              title={isEn ? 'Return to Home Dashboard' : 'Về Trang Chủ (Màn hình chính)'}
            >
              <Home className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </Link>

            <button 
              onClick={onBackToSandbox}
              className="w-9 h-9 rounded-xl text-slate-500 hover:text-amber-400 hover:bg-amber-950/30 flex items-center justify-center transition-all"
              title={isEn ? 'Switch to Classic Workbench' : 'Chuyển sang Bàn Cổ Điển'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* -------------------------------------------------------------
            ZONE 2: CHEMICAL REAGENTS STATION (Neon Cyan Glass Panel)
           ------------------------------------------------------------- */}
        <section className={`w-full lg:w-72 p-3 sm:p-4 shrink-0 flex-col justify-between overflow-y-auto no-scrollbar z-20 ${mobileZone === 'chemicals' ? 'flex' : 'hidden lg:flex'}`}>
          <div className="bg-[#051424]/90 border border-teal-500/30 rounded-2xl p-3.5 shadow-[0_0_25px_rgba(6,182,212,0.12)] backdrop-blur-xl flex flex-col space-y-3.5">
            
            {/* BUTTON: OPEN COMPLETE CHEMICAL CABINET (47+ REAGENTS) */}
            <button
              onClick={() => setIsCabinetModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-teal-500/25 via-cyan-500/25 to-blue-500/25 hover:from-teal-500/35 hover:via-cyan-500/35 hover:to-blue-500/35 border border-teal-400/60 hover:border-cyan-300 text-cyan-200 text-xs font-bold flex items-center justify-between shadow-[0_0_15px_rgba(20,184,166,0.25)] transition-all group active:scale-98"
              title="Mở toàn bộ tủ hóa chất chuẩn GDPT 2018 (47+ hóa chất)"
            >
              <div className="flex items-center space-x-2">
                <Search className="w-3.5 h-3.5 text-teal-300 group-hover:scale-110 transition-transform" />
                <span className="text-white font-extrabold">{isEn ? 'Full Chemical Cabinet' : 'Tủ Hóa Chất Đầy Đủ'}</span>
              </div>
              <span className="text-[10px] bg-teal-950 px-2 py-0.5 rounded-full border border-teal-400/50 text-teal-300 font-mono font-bold">
                47+ chất
              </span>
            </button>

            {/* PINNED: REAGENTS FOR ACTIVE EXPERIMENT */}
            {activePreset && presetReagents.length > 0 && (
              <div className="bg-gradient-to-br from-[#041d2d] to-[#072a3e] border border-cyan-400/60 rounded-xl p-2.5 shadow-[0_0_18px_rgba(6,182,212,0.25)]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <span className="text-[10px] font-black tracking-wider text-cyan-300 uppercase">
                      {isEn ? 'Experiment Reagents' : 'Hóa Chất Bài Này'}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-amber-300 bg-amber-950/70 px-1.5 py-0.5 rounded border border-amber-500/40">
                    Sẵn Sàng
                  </span>
                </div>

                <div className="flex flex-col space-y-1.5">
                  {presetReagents.map(({ item, suggestedAmount }) => (
                    <button
                      key={item.id}
                      onClick={() => handleAddChemicalById(item.id, suggestedAmount)}
                      className="w-full p-2 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/50 hover:border-cyan-300 transition-all flex items-center justify-between group active:scale-98 shadow-sm"
                      title={`Thêm ${suggestedAmount}${item.state === 'solid' ? 'g' : 'mL'} ${item.name.vi} (${item.formula})`}
                    >
                      <div className="flex items-center space-x-2 text-left min-w-0">
                        <div className="w-6 h-6 rounded-md bg-cyan-500/20 flex items-center justify-center shrink-0 border border-cyan-400/40">
                          {item.state === 'solid' ? (
                            <Box className="w-3.5 h-3.5 text-cyan-300" />
                          ) : (
                            <Droplet className="w-3.5 h-3.5 text-cyan-300" />
                          )}
                        </div>
                        <div className="truncate">
                          <div className="text-xs font-mono font-bold text-cyan-200 leading-tight">
                            {item.formula}
                          </div>
                          <div className="text-[9px] text-slate-300 truncate">
                            {item.name[currentLang] || item.name.vi}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold font-mono text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 px-1.5 py-0.5 rounded shrink-0 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                        + {suggestedAmount}{item.state === 'solid' ? 'g' : 'mL'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* THPT CURRICULUM REAGENTS (LỚP 10 - 12) */}
            <div className="bg-slate-950/60 border border-teal-500/30 rounded-xl p-2.5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <Atom className="w-3.5 h-3.5 text-teal-400" />
                  <span className="text-[10px] font-black tracking-wider text-teal-300 uppercase">
                    {isEn ? 'THPT Core Reagents' : 'Hóa Chất THPT (10 - 12)'}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-slate-400 font-bold">15 chất</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 max-h-44 overflow-y-auto no-scrollbar pr-0.5">
                {THPT_CURRICULUM_REAGENTS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleAddChemicalById(item.id, item.dose)}
                    className="p-1.5 rounded-lg bg-teal-950/40 hover:bg-teal-900/50 border border-teal-500/30 hover:border-teal-400 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-0.5 shadow-xs group"
                    title={`Thêm ${item.dose}${item.unit} ${item.name} (${item.formula})`}
                  >
                    <span className="text-[10px] font-mono font-bold text-teal-200 group-hover:text-teal-100 truncate max-w-full">
                      {item.formula}
                    </span>
                    <span className="text-[8px] text-slate-400 truncate max-w-full text-center leading-tight">
                      {item.name}
                    </span>
                    <span className="text-[8px] font-mono font-bold text-emerald-400">
                      +{item.dose}{item.unit}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* 0. DOSAGE / AMOUNT CONTROLLER (Nhập số lượng gam / mL chất thêm vào) */}
            <div className="bg-slate-950/80 border border-teal-500/40 rounded-xl p-2.5 shadow-md">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-1.5">
                  <Scale className="w-3.5 h-3.5 text-teal-400" />
                  <span className="text-[10px] font-black tracking-wider text-teal-300 uppercase">
                    {isEn ? 'Dosage Controller' : 'Nhập lượng thêm'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-300">
                  {customAmount} {amountUnit}
                </span>
              </div>

              <div className="flex items-center space-x-1.5 mb-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min="0.1"
                    max="200"
                    step="0.5"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Math.max(0.1, Number(e.target.value) || 1))}
                    className="w-full bg-[#030914] border border-teal-500/60 rounded-lg px-2.5 py-1 text-xs font-mono font-bold text-teal-200 focus:outline-none focus:border-teal-400 shadow-inner"
                    placeholder="10"
                  />
                </div>

                {/* Unit Switcher */}
                <div className="flex rounded-lg bg-slate-900 border border-slate-700 p-0.5 text-[9px] font-bold">
                  <button
                    onClick={() => setAmountUnit('g')}
                    className={`px-1.5 py-0.5 rounded transition-all ${
                      amountUnit === 'g' ? 'bg-teal-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Đơn vị gam (cho kim loại, chất rắn)"
                  >
                    gam (g)
                  </button>
                  <button
                    onClick={() => setAmountUnit('mL')}
                    className={`px-1.5 py-0.5 rounded transition-all ${
                      amountUnit === 'mL' ? 'bg-teal-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Đơn vị mililit (cho dung dịch, chất lỏng)"
                  >
                    mL
                  </button>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center justify-between gap-1">
                {[1, 2, 5, 10, 25, 50].map((val) => (
                  <button
                    key={val}
                    onClick={() => setCustomAmount(val)}
                    className={`flex-1 py-0.5 rounded text-[9px] font-mono font-bold transition-all ${
                      customAmount === val
                        ? 'bg-teal-500/30 text-teal-200 border border-teal-400/80 shadow-[0_0_8px_rgba(20,184,166,0.3)]'
                        : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {val}{amountUnit === 'g' ? 'g' : 'm'}
                  </button>
                ))}
              </div>
            </div>

            {/* 1. ACIDS SECTION */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block mb-1.5">
                ACIDS ({customAmount}{amountUnit})
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'hcl_1m', formula: 'HCl' },
                  { id: 'h2so4_1m', formula: 'H2SO4' },
                  { id: 'hno3_1m', formula: 'HNO3' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleAddChemicalById(item.id, customAmount)}
                    className="p-2 rounded-xl bg-[#2a0e14]/70 border border-rose-500/40 hover:border-rose-400 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-1 shadow-[0_0_12px_rgba(244,63,94,0.15)] group"
                    title={`Thêm ${customAmount}${amountUnit} ${item.formula}`}
                  >
                    <div className="w-6 h-6 rounded-lg bg-rose-500/20 flex items-center justify-center group-hover:bg-rose-500/30">
                      <FlaskConical className="w-3.5 h-3.5 text-rose-400" />
                    </div>
                    <span className="text-[10px] font-bold text-rose-200">{item.formula}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. BASES SECTION */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block mb-1.5">
                BASES ({customAmount}{amountUnit})
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'naoh_1m', formula: 'NaOH' },
                  { id: 'koh', formula: 'KOH' },
                  { id: 'caoh2', formula: 'Ca(OH)2' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleAddChemicalById(item.id, customAmount)}
                    className="p-2 rounded-xl bg-[#0c1c38]/70 border border-blue-500/40 hover:border-blue-400 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-1 shadow-[0_0_12px_rgba(59,130,246,0.15)] group"
                    title={`Thêm ${customAmount}${amountUnit} ${item.formula}`}
                  >
                    <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/30">
                      <Droplet className="w-3.5 h-3.5 text-blue-400 fill-blue-400/40" />
                    </div>
                    <span className="text-[10px] font-bold text-blue-200">{item.formula}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. SALTS SECTION */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block mb-1.5">
                SALTS & WATER
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'cuso4', formula: 'CuSO4', isCube: false },
                  { id: 'bacl2', formula: 'BaCl2', isCube: false },
                  { id: 'nacl', formula: 'NaCl', isCube: true },
                  { id: 'h2o_distilled', formula: 'H2O', isWater: true },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleAddChemicalById(item.id, item.isWater ? Math.max(50, customAmount) : customAmount)}
                    className={`p-1.5 rounded-xl border hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-1 shadow-sm group ${
                      item.isWater 
                        ? 'bg-[#062438]/80 border-cyan-400/60 text-cyan-200' 
                        : 'bg-[#092622]/70 border-emerald-500/40 text-emerald-200'
                    }`}
                    title={`Thêm ${item.formula}`}
                  >
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500/30">
                      {item.isCube ? (
                        <Box className="w-3.5 h-3.5 text-emerald-400" />
                      ) : item.isWater ? (
                        <Droplet className="w-3.5 h-3.5 text-cyan-300" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <span className="text-[9px] font-bold truncate max-w-full">{item.formula}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4. METALS SECTION (Horizontal chips with Cu active/amber highlighted) */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block mb-1.5">
                METALS ({customAmount}g)
              </span>
              <div className="grid grid-cols-6 gap-1">
                {[
                  { symbol: 'Na' },
                  { symbol: 'Mg' },
                  { symbol: 'Al' },
                  { symbol: 'Zn' },
                  { symbol: 'Fe' },
                  { symbol: 'Cu' },
                ].map((m) => {
                  const isHighlighted = selectedMetal === m.symbol;
                  return (
                    <button
                      key={m.symbol}
                      onClick={() => handleSelectMetal(m.symbol)}
                      className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center transition-all ${
                        isHighlighted
                          ? 'bg-amber-600/30 border-2 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.5)] font-black scale-105'
                          : 'bg-slate-900/80 border border-slate-700/70 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                      title={`Thêm ${customAmount}g kim loại ${m.symbol}`}
                    >
                      <span className="text-xs font-bold leading-none">{m.symbol}</span>
                      <span className="text-[8px] text-slate-400 mt-0.5 leading-none">{m.symbol}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. INDICATORS SECTION */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block mb-1.5">
                INDICATORS (Chỉ thị màu)
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => handleAddChemicalById('ind_litmus', Math.max(1, Math.min(5, customAmount)))}
                  className="p-1.5 rounded-xl bg-[#221035]/80 border border-purple-500/50 hover:border-purple-300 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-1 shadow-[0_0_12px_rgba(168,85,247,0.25)] group"
                  title="Nhỏ chỉ thị Quỳ Tím (Đỏ trong Axit, Xanh trong Bazơ, Tím trong Nước cất)"
                >
                  <div className="w-6 h-6 rounded-lg bg-purple-500/25 flex items-center justify-center group-hover:bg-purple-500/40">
                    <FlaskConical className="w-3.5 h-3.5 text-purple-300" />
                  </div>
                  <span className="text-[9px] font-bold text-purple-200">Quỳ Tím</span>
                </button>

                <button
                  onClick={() => handleAddChemicalById('ind_phenolphthalein', Math.max(1, Math.min(5, customAmount)))}
                  className="p-1.5 rounded-xl bg-[#320e28]/80 border border-pink-500/50 hover:border-pink-300 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-1 shadow-[0_0_12px_rgba(236,72,153,0.25)] group"
                  title="Nhỏ chỉ thị Phenolphthalein (Không màu trong Axit/Nước cất, Hóa Hồng Cánh Sen trong Bazơ)"
                >
                  <div className="w-6 h-6 rounded-lg bg-pink-500/25 flex items-center justify-center group-hover:bg-pink-500/40">
                    <FlaskConical className="w-3.5 h-3.5 text-pink-300" />
                  </div>
                  <span className="text-[9px] font-bold text-pink-200 truncate max-w-full">Phenol...</span>
                </button>

                <button
                  onClick={() => handleAddChemicalById('ind_universal', Math.max(1, Math.min(5, customAmount)))}
                  className="p-1.5 rounded-xl bg-[#09261a]/80 border border-emerald-500/50 hover:border-emerald-300 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center space-y-1 shadow-[0_0_12px_rgba(16,185,129,0.25)] group"
                  title="Nhỏ Chỉ Thị Vạn Năng (Cầu vồng theo dải pH: Đỏ -> Vàng -> Lục -> Lam -> Tím)"
                >
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/25 flex items-center justify-center group-hover:bg-emerald-500/40">
                    <Palette className="w-3.5 h-3.5 text-emerald-300" />
                  </div>
                  <span className="text-[9px] font-bold text-emerald-200 truncate max-w-full">Vạn Năng</span>
                </button>
              </div>
            </div>

            {/* Full Chemical Cabinet Footer CTA */}
            <button
              onClick={() => setIsCabinetModalOpen(true)}
              className="w-full py-2.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/50 text-teal-200 text-xs font-bold flex items-center justify-center space-x-2 transition-all hover:border-teal-300 shadow-sm active:scale-98"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-teal-400" />
              <span>{isEn ? 'Browse 47+ Full Cabinet' : '🔍 Mở Tủ Toàn Bộ 47+ Hóa Chất'}</span>
            </button>

          </div>
        </section>

        {/* -------------------------------------------------------------
            ZONE 3: CENTER LABORATORY EXPERIMENT STAGE
           ------------------------------------------------------------- */}
        <main 
          className={`flex-1 flex-col items-center justify-between p-3 sm:p-6 overflow-y-auto lg:overflow-y-auto relative select-none ${mobileZone === 'bench' ? 'flex' : 'hidden lg:flex'}`}
          style={{
            background: 'radial-gradient(ellipse at 50% 30%, #0c2438 0%, #061524 50%, #02070e 100%)',
          }}
        >
          {/* Subtle Ambient Studio Glows & Vignette */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0" />
          
          {/* Top Quick Status & Tools Bar */}
          <div className="w-full max-w-3xl flex items-center justify-between z-20 flex-wrap gap-2">
            <div className="flex items-center space-x-2">
              {/* Workspace Mode Switcher: Reaction Beaker vs Separate Electrolysis Cell */}
              <div className="flex rounded-xl bg-slate-950/90 border border-cyan-500/40 p-1 shadow-md">
                <button
                  onClick={() => {
                    setWorkspaceMode('reaction_vessel');
                    setIsElectrolysisMounted(false);
                    sound.playDropSound();
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    workspaceMode === 'reaction_vessel'
                      ? 'bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reaction Beaker' : '🧪 Cốc Phản Ứng'}</span>
                </button>

                <button
                  onClick={() => {
                    setWorkspaceMode('electrolysis_cell');
                    setIsElectrolysisMounted(true);
                    sound.playBubblePop();
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    workspaceMode === 'electrolysis_cell'
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                  title="Mở cốc điện phân dung dịch riêng biệt với bộ nguồn DC và 2 điện cực than chì/đồng"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Electrolysis Cell' : '⚡ Cốc Điện Phân Riêng'}</span>
                </button>
              </div>

              {/* Litmus Paper quick test */}
              {workspaceMode === 'reaction_vessel' && (
                <button
                  onClick={handleTestLitmus}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900/80 border border-purple-500/40 text-purple-300 hover:bg-purple-950/40 hover:border-purple-400 transition-all flex items-center space-x-1.5 shadow-sm"
                  title="Nhúng giấy quỳ tím vào dung dịch kiểm tra môi trường axit/bazơ"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-rose-500 via-purple-500 to-blue-500" />
                  <span>{isEn ? 'Litmus' : 'Quỳ Tím'}</span>
                </button>
              )}

              {/* Glowing splint gas test */}
              {workspaceMode === 'reaction_vessel' && (
                <button
                  onClick={handleTestGlowingSplint}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900/80 border border-amber-500/40 text-amber-300 hover:bg-amber-950/40 hover:border-amber-400 transition-all flex items-center space-x-1.5 shadow-sm"
                  title="Đưa que đóm vào miệng cốc thử khí (O2 bùng cháy, H2 nổ, CO2 tắt)"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isEn ? 'Gas Test' : 'Que Đóm'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {workspaceMode === 'reaction_vessel' && (
                <button
                  onClick={handleToggleBurner}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center space-x-1.5 transition-all shadow-md ${
                    vesselState.isHeatedByBurner
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                      : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <Flame className={`w-3.5 h-3.5 ${vesselState.isHeatedByBurner ? 'text-slate-950 fill-current' : 'text-slate-400'}`} />
                  <span>{vesselState.isHeatedByBurner ? 'Bunsen ON' : 'Bật Đèn Cồn'}</span>
                </button>
              )}

              <button
                onClick={handleResetToCleanWater}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-1.5"
                title="Làm mới cốc với 100mL nước cất sạch"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Nước Cất 100mL</span>
              </button>

              <button
                onClick={handleEmptyVessel}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900/80 border border-slate-700 text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors flex items-center space-x-1"
                title="Đổ sạch cốc hoàn toàn (0 mL)"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cốc Rỗng</span>
              </button>
            </div>
          </div>

          {/* Toast Notification: Litmus Paper Test */}
          {litmusTestResult?.show && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#030d18]/95 border-2 border-purple-400 rounded-2xl p-3.5 shadow-[0_0_30px_rgba(168,85,247,0.35)] flex items-center space-x-3.5 animate-fade-in-down max-w-md backdrop-blur-xl">
              <div 
                className="w-5 h-12 rounded-sm border-2 border-white/70 shadow-md shrink-0 flex flex-col justify-end overflow-hidden"
                style={{ backgroundColor: litmusTestResult.color }}
              >
                <div className="h-6 w-full rounded-b-sm border-t border-white/40 shadow-inner" style={{ backgroundColor: litmusTestResult.color }} />
              </div>
              <div className="text-xs">
                <span className="font-black text-purple-300 block text-sm">{litmusTestResult.environment}</span>
                <span className="text-slate-200 text-xs leading-relaxed block mt-0.5">{litmusTestResult.text}</span>
              </div>
            </div>
          )}

          {/* Toast Notification: Glowing Splint Gas Test */}
          {splintTestResult?.show && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#030d18]/95 border-2 border-amber-400 rounded-2xl p-3.5 shadow-[0_0_30px_rgba(245,158,11,0.35)] flex items-center space-x-3.5 animate-fade-in-down max-w-md backdrop-blur-xl">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center shrink-0 shadow-inner">
                <Flame className="w-6 h-6 text-amber-400 animate-bounce" />
              </div>
              <div className="text-xs">
                <span className="font-black text-amber-300 block text-sm">{splintTestResult.title}</span>
                <span className="text-slate-200 text-xs leading-relaxed block mt-0.5">{splintTestResult.text}</span>
              </div>
            </div>
          )}

          {/* =========================================================
              CENTRAL SIMULATION APPARATUS (Beaker + Tripod + Bunsen)
             ========================================================= */}
          <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-2xl z-10 py-2">
            
            {/* =========================================================
                MODE A: REACTION BEAKER (pH Probe + Thermometer + Bunsen)
               ========================================================= */}
            {workspaceMode === 'reaction_vessel' ? (
              <div className="relative flex flex-col items-center justify-center w-full max-w-xl animate-fade-in">
                {/* 1. BEAKER WITH PROBES & WATER VAPOR STEAM */}
                <div className="relative w-64 h-72 flex flex-col items-center justify-end">
                  
                  {/* Animated Steam / Water Vapor rising from the top */}
                  {(vesselState.temperature > 50 || physics.gasEffect?.isGenerating) && (
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-20 pointer-events-none z-30 overflow-visible flex items-center justify-center">
                      <div 
                        className="absolute w-12 h-12 rounded-full blur-lg animate-steam-1" 
                        style={{ backgroundColor: physics.gasEffect?.color || 'rgba(207, 250, 254, 0.35)' }}
                      />
                      <div 
                        className="absolute w-14 h-14 rounded-full blur-xl animate-steam-2" 
                        style={{ backgroundColor: physics.gasEffect?.color || 'rgba(255, 255, 255, 0.25)' }}
                      />
                      {physics.gasEffect && (
                        <span className="absolute -top-4 text-[10px] font-black uppercase text-cyan-200 bg-slate-950/90 border border-cyan-400/60 px-2 py-0.5 rounded-full shadow-lg">
                          ⚡ {physics.gasEffect.gasName} ({physics.gasEffect.gasFormula}↑)
                        </span>
                      )}
                    </div>
                  )}

                  {/* DIGITAL pH METER PROBE (Angled on left) */}
                  <div 
                    className="absolute -top-12 left-6 w-14 h-48 z-20 flex flex-col items-center pointer-events-none transition-transform duration-300"
                    style={{ transform: 'rotate(-8deg)' }}
                  >
                    {/* Handheld probe top handle */}
                    <div className="w-7 h-28 rounded-t-xl bg-gradient-to-b from-[#14b8a6] via-[#0d9488] to-[#042f2e] border border-teal-300/40 shadow-lg flex flex-col items-center p-1 relative">
                      {/* Digital OLED LCD Display */}
                      <div className="w-full bg-[#021d1a] rounded border border-teal-500/50 p-1 flex flex-col items-center justify-center shadow-inner">
                        <span className="text-[7px] font-black text-teal-400 leading-none uppercase tracking-widest">
                          pH
                        </span>
                        <span className="text-xs font-mono font-black text-emerald-300 digital-lcd-text mt-0.5 leading-none">
                          {physics.phValue.toFixed(1)}
                        </span>
                      </div>
                      {/* Grip ridges */}
                      <div className="flex flex-col space-y-1 mt-2 w-full px-1">
                        <div className="h-0.5 bg-teal-900/60 rounded" />
                        <div className="h-0.5 bg-teal-900/60 rounded" />
                        <div className="h-0.5 bg-teal-900/60 rounded" />
                      </div>
                    </div>
                    {/* Submerged probe shaft */}
                    <div className="w-2.5 h-20 bg-slate-300/80 rounded-b border border-slate-400" />
                    {/* Glass bulb tip */}
                    <div className="w-4 h-4 rounded-full bg-cyan-300/60 border border-cyan-400 blur-[0.5px] -mt-1 shadow-[0_0_8px_#22d3ee]" />
                  </div>

                  {/* LABORATORY GLASS THERMOMETER (Angled on right) */}
                  <div 
                    className="absolute -top-10 right-8 w-12 h-52 z-20 flex flex-col items-center pointer-events-none transition-transform duration-300"
                    style={{ transform: 'rotate(7deg)' }}
                  >
                    {/* Floating Digital Badge Tag */}
                    <div className="bg-[#051c2e]/90 border border-cyan-400/70 rounded-full px-2.5 py-0.5 text-xs font-black font-mono text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.4)] whitespace-nowrap mb-1">
                      {Math.round(vesselState.temperature)}°C
                    </div>
                    {/* Glass Thermometer stem */}
                    <div className="w-2.5 h-40 bg-white/20 backdrop-blur-sm rounded-full border border-white/50 relative overflow-hidden flex flex-col justify-end items-center">
                      {/* Red Mercury Column */}
                      <div 
                        className="w-1 bg-gradient-to-t from-rose-600 to-rose-400 rounded-full shadow-[0_0_6px_#f43f5e] transition-all duration-700"
                        style={{ height: `${Math.min(95, Math.max(15, (vesselState.temperature / 100) * 85))}%` }}
                      />
                      {/* Bulb bottom */}
                      <div className="w-3 h-3 rounded-full bg-rose-600 border border-rose-400 absolute bottom-0 shadow-[0_0_8px_#f43f5e]" />
                    </div>
                  </div>

                  {/* ACTIVE INDICATOR HUD NOTIFICATION BADGE */}
                  {physics.indicatorEffect && (
                    <div 
                      className="absolute -top-24 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full border shadow-2xl flex items-center space-x-2.5 backdrop-blur-xl animate-fade-in-down"
                      style={{
                        backgroundColor: 'rgba(3, 11, 20, 0.94)',
                        borderColor: liquidGlowStyle.glowBorder,
                        boxShadow: `0 0 25px ${liquidGlowStyle.glowBorder}`,
                      }}
                    >
                      <span 
                        className="w-3 h-3 rounded-full animate-ping" 
                        style={{ backgroundColor: liquidGlowStyle.meniscusColor }} 
                      />
                      <div className="flex items-center space-x-1.5 whitespace-nowrap">
                        <span className="text-[11px] font-black text-white uppercase tracking-wider">
                          {physics.indicatorEffect.name}
                        </span>
                        <span className="text-slate-400 text-xs">⟶</span>
                        <span className="text-[11px] font-black" style={{ color: liquidGlowStyle.meniscusColor }}>
                          {physics.indicatorEffect.observedColor}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* THE GLASS BEAKER BODY */}
                  <div 
                    className="w-52 h-60 rounded-b-3xl border-2 relative overflow-hidden flex flex-col justify-end transition-all duration-700"
                    style={{
                      borderColor: liquidGlowStyle.glowBorder || 'rgba(6, 182, 212, 0.4)',
                      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 60%, rgba(6, 182, 212, 0.08) 100%)',
                      backdropFilter: 'blur(2px)',
                      boxShadow: `0 0 35px ${liquidGlowStyle.glowBorder || 'rgba(6,182,212,0.2)'}`,
                    }}
                  >
                    {/* Top Rim & Pour Spout Lip */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent border-t-2 border-cyan-300/60" />
                    
                    {/* Etched Volume Graduations */}
                    <div className="absolute top-6 left-3 flex flex-col space-y-4 text-[9px] font-mono text-cyan-200/60 select-none z-10 pointer-events-none">
                      <div className="flex items-center space-x-1.5"><span className="w-3 h-0.5 bg-cyan-300/40" /><span>250ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-2.5 h-0.5 bg-cyan-300/40" /><span>200ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-3 h-0.5 bg-cyan-300/40" /><span>150ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-2.5 h-0.5 bg-cyan-300/40" /><span>100ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-3 h-0.5 bg-cyan-300/40" /><span>50ml</span></div>
                    </div>

                    {/* THE LIQUID SOLUTION */}
                    <div 
                      className="w-full relative transition-all duration-700 ease-out overflow-hidden"
                      style={{
                        height: `${liquidHeightPercent}%`,
                        background: physics.apparentLiquidColor || 'linear-gradient(180deg, rgba(6, 182, 212, 0.75) 0%, rgba(14, 116, 144, 0.9) 60%, rgba(8, 51, 68, 0.98) 100%)',
                        boxShadow: liquidGlowStyle.boxShadow,
                      }}
                    >
                      {/* Meniscus wave */}
                      <div 
                        className="absolute top-0 left-0 right-0 h-3 rounded-full blur-[0.5px] transition-colors duration-500" 
                        style={{ backgroundColor: liquidGlowStyle.meniscusColor }}
                      />
                      
                      {/* Animated Effervescent Rising Bubbles */}
                      {(vesselState.temperature > 40 || physics.gasEffect?.isGenerating || physics.metalSolids.some(m => m.isReacting)) && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                          {[...Array(16)].map((_, i) => (
                            <div
                              key={i}
                              className="absolute w-2 h-2 rounded-full bg-white/70 border border-white/90 blur-[0.3px] animate-bubble"
                              style={{
                                left: `${10 + (i * 5.6) % 80}%`,
                                bottom: `${(i * 10) % 45}px`,
                                animationDuration: `${1.2 + (i % 4) * 0.3}s`,
                                animationDelay: `${(i * 0.2)}s`,
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {/* Floating Sodium Metal Pellet (Na) */}
                      {physics.metalSolids.some(m => m.id === 'solid_na') && (
                        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-25 flex flex-col items-center pointer-events-none">
                          <div className="relative">
                            <div className="absolute -inset-2 rounded-full bg-amber-400/50 blur-sm animate-ping" />
                            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-slate-100 via-white to-slate-300 border-2 border-amber-400 shadow-[0_0_12px_#f59e0b] animate-bounce" />
                          </div>
                          <span className="text-[8px] font-black text-amber-300 bg-slate-950/90 px-1.5 py-0.5 rounded border border-amber-400/60 shadow-sm mt-0.5 whitespace-nowrap">
                            ⚡ Na sủi bọt H₂↑
                          </span>
                        </div>
                      )}

                      {/* Sinking Metals Lying at the Bottom of Beaker */}
                      {physics.metalSolids.filter(m => m.id !== 'solid_na').length > 0 && (
                        <div className="absolute bottom-1 inset-x-2 flex items-end justify-center space-x-2 z-20 pb-0.5 pointer-events-none">
                          {physics.metalSolids.filter(m => m.id !== 'solid_na').map((metal) => {
                            const isCuCoatedFe = metal.id === 'solid_fe' && ((metal.statusText && metal.statusText.includes('đồng')) || vesselState.chemicals.some(c => c.chemicalId === 'cuso4'));
                            const isReactingWithAcid = metal.isReacting;

                            return (
                              <div key={metal.id} className="flex flex-col items-center group pointer-events-auto">
                                {isReactingWithAcid && (
                                  <div className="flex space-x-1 mb-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-ping" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-ping delay-150" />
                                  </div>
                                )}
                                {metal.id === 'solid_fe' ? (
                                  <div 
                                    className={`w-8 h-3 rounded shadow-md border transform rotate-6 transition-all ${
                                      isCuCoatedFe 
                                        ? 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 border-amber-400 shadow-[0_0_8px_#ea580c]' 
                                        : 'bg-gradient-to-r from-slate-500 via-slate-400 to-slate-600 border-slate-300'
                                    }`}
                                    title={isCuCoatedFe ? 'Đinh sắt bám lớp đồng kim loại màu đỏ gạch' : 'Đinh sắt Fe'}
                                  />
                                ) : metal.id === 'solid_cu' ? (
                                  <div 
                                    className="w-7 h-3 rounded-full bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 border border-amber-300 shadow-[0_0_8px_#d97706] transform -rotate-12"
                                    title="Phôi đồng đỏ Cu"
                                  />
                                ) : metal.id === 'solid_zn' ? (
                                  <div className="flex space-x-1">
                                    <div className="w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-200 shadow-sm" />
                                    <div className="w-3 h-2.5 rounded-md bg-slate-400 border border-slate-200 shadow-sm" />
                                  </div>
                                ) : metal.id === 'solid_al' ? (
                                  <div className="w-6 h-2 rounded bg-gradient-to-r from-slate-200 via-white to-slate-300 border border-white shadow-sm transform rotate-3" />
                                ) : (
                                  <div className="w-5 h-2 rounded-full bg-slate-200 border border-white shadow-sm" />
                                )}
                                <span className="text-[8px] font-black font-mono text-slate-900 bg-white/95 px-1 rounded mt-0.5 border border-slate-300 shadow-xs">
                                  {metal.formula}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Precipitates if any */}
                      {physics.precipitateEffect?.isFormed && (
                        <div 
                          className="absolute bottom-0 inset-x-2 h-7 rounded-b-2xl blur-[0.5px] animate-pulse z-15 flex items-center justify-center pointer-events-none"
                          style={{ backgroundColor: physics.precipitateEffect.color }}
                        >
                          <span className="text-[9px] font-black text-slate-950 bg-white/95 px-2 py-0.5 rounded-full border border-slate-400 shadow-md">
                            {physics.precipitateEffect.formula}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Glass wall specular highlights */}
                    <div className="absolute inset-y-0 right-2 w-1.5 bg-gradient-to-b from-white/30 via-transparent to-white/10 rounded-full pointer-events-none" />
                    <div className="absolute inset-y-0 left-2 w-0.5 bg-white/20 rounded-full pointer-events-none" />
                  </div>
                </div>

                {/* Active Solids & Metals Removal Bar */}
                {physics.metalSolids.length > 0 && (
                  <div className="flex items-center space-x-1.5 flex-wrap justify-center mt-2 z-20 max-w-md">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEn ? 'Metals in Beaker:' : 'Kim loại trong cốc:'}
                    </span>
                    {physics.metalSolids.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/90 text-slate-200 border border-cyan-500/40 shadow-xs"
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                        <span>{m.name}</span>
                        <button
                          onClick={() => handleRemoveChemical(m.id)}
                          className="text-slate-400 hover:text-rose-400 ml-1 font-black"
                          title={`Gắp bỏ ${m.name} khỏi bình`}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* 2. CERAMIC WIRE GAUZE & TRIPOD STAND */}
                <div className="relative w-64 flex flex-col items-center mt-1">
                  {/* Wire gauze platform */}
                  <div className="w-56 h-3 bg-[#1e293b] rounded-full border border-slate-600 shadow-md relative flex items-center justify-center">
                    {vesselState.isHeatedByBurner && (
                      <div className="w-24 h-2.5 rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-cyan-400 blur-[2px] opacity-80 animate-pulse" />
                    )}
                  </div>

                  {/* Tripod Stand Legs */}
                  <div className="w-60 h-28 relative pointer-events-none">
                    <div className="absolute top-0 left-6 w-2.5 h-28 bg-gradient-to-b from-slate-600 to-slate-900 border-r border-slate-500 rounded-b transform -rotate-12 origin-top" />
                    <div className="absolute top-0 right-6 w-2.5 h-28 bg-gradient-to-b from-slate-600 to-slate-900 border-l border-slate-500 rounded-b transform rotate-12 origin-top" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-26 bg-gradient-to-b from-slate-700 to-slate-950 opacity-60" />
                  </div>

                  {/* 3. BUNSEN BURNER (Under the tripod) */}
                  <div 
                    onClick={handleToggleBurner}
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer group"
                    title="Bấm để bật / tắt ngọn lửa đèn cồn"
                  >
                    {vesselState.isHeatedByBurner && (
                      <div className="relative w-12 h-24 flex items-end justify-center pointer-events-none -mb-1">
                        <div className="absolute inset-0 w-12 h-24 bg-blue-500/30 rounded-full blur-md animate-flame-aura" />
                        <div 
                          className="w-7 h-20 bg-gradient-to-t from-blue-600 via-sky-500 to-cyan-300 rounded-t-full animate-flame-core shadow-[0_0_20px_#0284c7]"
                          style={{ clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)' }}
                        />
                        <div 
                          className="absolute bottom-0 w-3 h-10 bg-gradient-to-t from-cyan-100 to-white rounded-t-full animate-flame-core blur-[0.5px]"
                          style={{ clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)' }}
                        />
                      </div>
                    )}
                    <div className="w-4 h-9 bg-gradient-to-r from-slate-400 via-slate-200 to-slate-500 rounded-t border-t border-slate-300 shadow-md group-hover:brightness-110" />
                    <div className="w-5 h-2.5 bg-slate-700 rounded-sm border border-slate-600" />
                    <div className="w-14 h-3 bg-gradient-to-b from-slate-600 to-slate-900 rounded-full border border-slate-500 shadow-lg" />
                  </div>
                </div>
              </div>
            ) : (

              /* =========================================================
                  MODE B: DEDICATED SEPARATE ELECTROLYSIS WORKSTATION
                 ========================================================= */
              <div className="w-full flex flex-col items-center space-y-3 animate-fade-in max-w-xl">
                
                {/* 1. Electrolyte Selector Pills */}
                <div className="w-full flex items-center justify-between bg-slate-950/80 border border-amber-500/30 rounded-xl p-1.5 shadow-md">
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider pl-2 flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isEn ? 'Electrolyte Solution:' : 'Dung Dịch Điện Phân:'}</span>
                  </span>

                  <div className="flex items-center space-x-1">
                    {ELECTROLYTE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setElectrolysisElectrolyte(opt);
                          // Ensure vessel state has the corresponding chemical for physics computation
                          setVesselState((prev) => ({
                            ...prev,
                            chemicals: [
                              { chemicalId: opt.id === 'cuso4' ? 'cuso4' : opt.id === 'nacl' ? 'nacl' : 'h2o_distilled', amount: 150, addedAt: Date.now() },
                            ],
                          }));
                          sound.playDropSound();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                          electrolysisElectrolyte.id === opt.id
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.5)] font-black'
                            : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700'
                        }`}
                      >
                        {opt.formula}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. DEDICATED BOROSILICATE ELECTROLYTIC CELL (Clean, no pH probe / thermometer collision) */}
                <div className="relative w-72 h-56 flex flex-col items-center justify-end">
                  
                  {/* Top Electrode Suspension Bar */}
                  <div className="absolute top-0 inset-x-2 z-30 flex flex-col items-center">
                    <div className="w-full h-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-md border-2 border-slate-600 shadow-xl flex items-center justify-between px-3">
                      {/* Anode Binding Post (+) Red */}
                      <div className="flex items-center space-x-1.5">
                        <div className="w-3.5 h-3.5 rounded-full bg-rose-600 border border-rose-300 shadow-[0_0_10px_#f43f5e] flex items-center justify-center">
                          <span className="text-[8px] font-black text-white leading-none">+</span>
                        </div>
                        <span className="text-[9px] font-mono font-bold text-rose-300">Anot (+) Than chì</span>
                      </div>

                      {/* Cathode Binding Post (-) Black */}
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[9px] font-mono font-bold text-cyan-300">Catot (-) Đồng</span>
                        <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-slate-400 shadow-[0_0_10px_rgba(6,182,212,0.6)] flex items-center justify-center">
                          <span className="text-[8px] font-black text-cyan-300 leading-none">-</span>
                        </div>
                      </div>
                    </div>

                    {/* Dual Electrodes Hanging Down into Solution */}
                    <div className="w-full flex justify-between px-8 pt-0">
                      
                      {/* Anode (+) Graphite Rod */}
                      <div className="w-3.5 h-36 bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 border border-slate-600 rounded-b shadow-lg relative overflow-hidden flex flex-col justify-end">
                        {isElectrolysisPowerOn && (
                          <div className="absolute inset-0 flex flex-col justify-end items-center space-y-1 pb-2">
                            <span className="w-2 h-2 rounded-full bg-white/95 animate-ping" />
                            <span className="w-2 h-2 rounded-full bg-white/85 animate-ping delay-100" />
                            <span className="w-1.5 h-1.5 rounded-full bg-white/70 animate-ping delay-200" />
                          </div>
                        )}
                        <span className="text-[7px] font-black font-mono text-center text-slate-300 pb-0.5 select-none">
                          C
                        </span>
                      </div>

                      {/* Cathode (-) Metal Rod with Real-time Electroplated Cu Layer */}
                      <div className="w-3.5 h-36 bg-gradient-to-r from-slate-400 via-slate-200 to-slate-500 border border-slate-400 rounded-b shadow-lg relative overflow-hidden flex flex-col justify-end">
                        {isElectrolysisPowerOn && electrolysisElectrolyte.id === 'cuso4' && (
                          <div 
                            className="w-full bg-gradient-to-t from-amber-600 via-orange-600 to-amber-700 border-t border-amber-300 shadow-[0_0_12px_#ea580c] transition-all duration-500"
                            style={{ height: `${Math.min(90, 25 + cathodeCopperThickness * 6.5)}%` }}
                          />
                        )}
                        <span className="text-[7px] font-black font-mono text-center text-slate-900 pb-0.5 select-none z-10">
                          Cu
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rectangular Borosilicate Electrolytic Tank Cell */}
                  <div 
                    className="w-64 h-48 rounded-2xl border-2 border-amber-500/50 relative overflow-hidden flex flex-col justify-end shadow-[0_0_35px_rgba(245,158,11,0.2)]"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 60%, rgba(245, 158, 11, 0.06) 100%)',
                      backdropFilter: 'blur(2px)',
                    }}
                  >
                    {/* Tank Rim */}
                    <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-400/30 via-amber-300/60 to-amber-400/30 border-t-2 border-amber-300/70" />

                    {/* Volume Etched Graduations */}
                    <div className="absolute top-5 left-3 flex flex-col space-y-3.5 text-[9px] font-mono text-amber-200/60 select-none z-10 pointer-events-none">
                      <div className="flex items-center space-x-1.5"><span className="w-3 h-0.5 bg-amber-300/40" /><span>200ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-2 h-0.5 bg-amber-300/40" /><span>150ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-3 h-0.5 bg-amber-300/40" /><span>100ml</span></div>
                      <div className="flex items-center space-x-1.5"><span className="w-2 h-0.5 bg-amber-300/40" /><span>50ml</span></div>
                    </div>

                    {/* Active Electrolyte Solution */}
                    <div 
                      className="w-full relative transition-all duration-700 ease-out overflow-hidden"
                      style={{
                        height: '75%',
                        background: electrolysisElectrolyte.color,
                        boxShadow: 'inset 0 0 25px rgba(2, 132, 199, 0.5), 0 0 35px rgba(2, 132, 199, 0.35)',
                      }}
                    >
                      {/* Meniscus wave */}
                      <div className="absolute top-0 left-0 right-0 h-2.5 bg-cyan-200/50 rounded-full blur-[0.5px]" />

                      {/* Continuous effervescent gas bubbles during power ON */}
                      {isElectrolysisPowerOn && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                          {[...Array(14)].map((_, i) => (
                            <div
                              key={i}
                              className="absolute w-2 h-2 rounded-full bg-white/80 border border-white/90 blur-[0.2px] animate-bubble"
                              style={{
                                left: `${20 + (i * 4.5) % 60}%`,
                                bottom: `${(i * 9) % 35}px`,
                                animationDuration: `${1.1 + (i % 3) * 0.3}s`,
                                animationDelay: `${i * 0.15}s`,
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Anti-vibration Heavy Base Block */}
                  <div className="w-72 h-3.5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-b-xl border-t-2 border-slate-700 shadow-md flex items-center justify-between px-3">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <span className="text-[8px] font-mono font-bold uppercase text-slate-400 tracking-widest">
                      LabVerse Electrolytic Stand Model E-24
                    </span>
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  </div>
                </div>

                {/* 3. BENCHTOP PRECISION DC POWER SUPPLY */}
                <div className="w-full bg-gradient-to-b from-[#091e30] to-[#040e18] border-2 border-amber-500/50 rounded-2xl p-3 sm:p-4 shadow-[0_0_30px_rgba(245,158,11,0.2)] flex flex-col space-y-3 z-20">
                  <div className="flex items-center justify-between border-b border-amber-900/60 pb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
                        <Zap className="w-4 h-4 text-amber-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-white">
                          {isEn ? 'Precision DC Power Supply' : 'Bộ Nguồn Điện Phân Một Chiều DC'}
                        </h4>
                        <span className="text-[10px] text-amber-300 font-mono">
                          {isElectrolysisPowerOn 
                            ? (isEn ? '⚡ ACTIVE CURRENT FLOWING' : '⚡ ĐANG PHÁT DÒNG ĐIỆN PHÂN') 
                            : (isEn ? 'STANDBY // POWER OFF' : 'CHẾ ĐỘ CHỜ // TẮT NGUỒN')}
                        </span>
                      </div>
                    </div>

                    {/* Master Power Button */}
                    <button
                      onClick={() => {
                        setIsElectrolysisPowerOn(!isElectrolysisPowerOn);
                        sound.playBubblePop();
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center space-x-1.5 transition-all shadow-md ${
                        isElectrolysisPowerOn
                          ? 'bg-emerald-500 text-slate-950 border border-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-600/60 hover:bg-rose-900'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{isElectrolysisPowerOn ? 'POWER ON' : 'POWER OFF'}</span>
                    </button>
                  </div>

                  {/* Telemetry Displays: Digital Ammeter, Voltmeter, Faraday Output */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="bg-[#020b14] border border-cyan-900/80 rounded-xl p-2">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">
                        {isEn ? 'Current (I)' : 'Dòng Điện (I)'}
                      </span>
                      <span className="text-base font-black font-mono text-cyan-300 digital-lcd-text">
                        {isElectrolysisPowerOn ? electrolysisCurrent.toFixed(1) : '0.0'} A
                      </span>
                    </div>

                    <div className="bg-[#020b14] border border-cyan-900/80 rounded-xl p-2">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">
                        {isEn ? 'Voltage (U)' : 'Hiệu Điện Thế'}
                      </span>
                      <span className="text-base font-black font-mono text-amber-300 digital-lcd-text">
                        {isElectrolysisPowerOn ? '12.0' : '0.0'} V
                      </span>
                    </div>

                    <div className="bg-[#020b14] border border-amber-500/40 rounded-xl p-2 shadow-[0_0_10px_rgba(245,158,11,0.15)]">
                      <span className="text-[9px] uppercase tracking-wider text-amber-300 font-bold block">
                        {isEn ? 'm(Cu) Cathode' : 'm(Cu) Catot (-)'}
                      </span>
                      <span className="text-base font-black font-mono text-amber-400 digital-lcd-text">
                        {depositedCopperGrams.toFixed(4)} g
                      </span>
                    </div>

                    <div className="bg-[#020b14] border border-teal-500/40 rounded-xl p-2 shadow-[0_0_10px_rgba(20,184,166,0.15)]">
                      <span className="text-[9px] uppercase tracking-wider text-teal-300 font-bold block">
                        {isEn ? 'V(O₂) Anode' : 'V(Khí) Anot (+)'}
                      </span>
                      <span className="text-base font-black font-mono text-teal-300 digital-lcd-text">
                        {generatedGasMl.toFixed(1)} mL
                      </span>
                    </div>
                  </div>

                  {/* Amperage Presets & Timer */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs pt-1 border-t border-cyan-900/40">
                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                      <span className="text-[11px] text-slate-300 font-semibold whitespace-nowrap">
                        {isEn ? 'Amperage:' : 'Cường độ:'}
                      </span>
                      <div className="flex items-center space-x-1">
                        {[0.5, 1.0, 2.0, 3.0].map((amp) => (
                          <button
                            key={amp}
                            onClick={() => setElectrolysisCurrent(amp)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                              electrolysisCurrent === amp
                                ? 'bg-amber-400 text-slate-950 font-black shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
                            }`}
                          >
                            {amp}A
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-mono text-slate-400">
                        {isEn ? `Timer: ${electrolysisElapsed}s` : `Thời gian: ${electrolysisElapsed}s`}
                      </span>
                      <button
                        onClick={() => setElectrolysisElapsed(0)}
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-slate-400 hover:text-white border border-slate-700"
                        title="Đặt lại đồng hồ điện phân"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Real-time Chemical Reaction HUD Card */}
                  <div className="bg-[#020b14] border border-amber-500/30 rounded-xl p-2.5 text-xs space-y-1">
                    <span className="font-bold text-amber-300 text-[11px] block">
                      ⚡ {electrolysisElectrolyte.reactionText}
                    </span>
                    <div className="flex flex-col sm:flex-row justify-between text-[10px] text-slate-300 font-mono">
                      <span>Catot (-): {electrolysisElectrolyte.cathodeHalf}</span>
                      <span>Anot (+): {electrolysisElectrolyte.anodeHalf}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* =========================================================
              BOTTOM GUIDED STEP CHECKLIST (Matches Screenshot)
             ========================================================= */}
          <div className="w-full max-w-3xl bg-[#05111e]/90 border border-teal-500/35 rounded-2xl p-3 sm:p-4 shadow-[0_0_25px_rgba(6,182,212,0.15)] backdrop-blur-xl z-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              
              {/* Step 1: Setup equipment */}
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/40 flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(20,184,166,0.4)]">
                  <span className="text-[10px] font-bold">1</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-200 font-semibold">
                  <span>{isEn ? 'Setup equipment' : 'Chuẩn bị dụng cụ thí nghiệm'}</span>
                  <Check className="w-3.5 h-3.5 text-teal-400" />
                </div>
              </div>

              {/* Step 3: Apply heat via Bunsen burner */}
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/40 flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(20,184,166,0.4)]">
                  <span className="text-[10px] font-bold">3</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-200 font-semibold">
                  <span>{isEn ? 'Apply heat via Bunsen burner' : 'Gia nhiệt bằng đèn cồn Bunsen'}</span>
                  <Check className="w-3.5 h-3.5 text-teal-400" />
                </div>
              </div>

              {/* Step 2: Add 50ml CuSO4 to beaker */}
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/40 flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(20,184,166,0.4)]">
                  <span className="text-[10px] font-bold">2</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-200 font-semibold">
                  <span>{isEn ? 'Add 50ml CuSO₄ to beaker' : 'Thêm 50 mL dung dịch CuSO₄ vào cốc'}</span>
                  <Check className="w-3.5 h-3.5 text-teal-400" />
                </div>
              </div>

              {/* Step 4: Monitor temperature (currently 78°C) and pH (current 3.2) */}
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-cyan-500/30 text-cyan-200 border border-cyan-400 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.5)] animate-pulse">
                  <span className="text-[10px] font-bold">4</span>
                </div>
                <div className="text-slate-300 font-medium">
                  <span>
                    {isEn
                      ? `Monitor temperature (currently ${Math.round(vesselState.temperature)}°C) and pH (current ${physics.phValue.toFixed(1)})`
                      : `Theo dõi nhiệt độ (hiện tại ${Math.round(vesselState.temperature)}°C) và pH (hiện tại ${physics.phValue.toFixed(1)})`}
                  </span>
                </div>
              </div>

            </div>
          </div>

        </main>

        {/* -------------------------------------------------------------
            ZONE 4: RIGHT AI LAB TUTOR SIDEBAR
           ------------------------------------------------------------- */}
        {isAiSidebarOpen ? (
          <aside className={`w-full lg:w-80 xl:w-96 p-3 sm:p-4 shrink-0 flex-col z-20 ${mobileZone === 'ai' ? 'flex' : 'hidden lg:flex'}`}>
            <div className="bg-[#061424]/90 border border-teal-500/30 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.15)] backdrop-blur-xl flex flex-col h-full overflow-hidden">
              
              {/* Header: Lightbulb Icon + GIA SƯ AI LABVERSE + [...] [X] */}
              <div className="p-3.5 border-b border-teal-500/20 flex items-center justify-between bg-slate-950/40">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-lg bg-teal-500/20 flex items-center justify-center border border-teal-400/40 shadow-[0_0_10px_rgba(20,184,166,0.3)]">
                    <Lightbulb className="w-3.5 h-3.5 text-teal-300" />
                  </div>
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-100">
                    {isEn ? 'AI LAB TUTOR' : 'GIA SƯ AI LABVERSE'}
                  </span>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button 
                    onClick={() => handleSendMessage(isEn ? 'Explain the dissociation of CuSO4 in water' : 'Giải thích cơ chế thủy phân của CuSO4 trong nước')}
                    className="w-6 h-6 rounded text-slate-300 hover:text-white flex items-center justify-center"
                    title={isEn ? 'Suggested question' : 'Gợi ý câu hỏi'}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => {
                      setIsAiSidebarOpen(false);
                      setMobileZone('bench');
                    }}
                    className="w-6 h-6 rounded text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center"
                    title={isEn ? 'Hide AI Tutor' : 'Ẩn Gia sư AI'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

            {/* Scrollable Message Thread */}
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-xs">
              {chatMessages.map((msg) => {
                const isAi = msg.sender === 'ai';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start space-x-2.5 ${isAi ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAi && (
                      <div className="w-7 h-7 rounded-xl bg-teal-500/20 border border-teal-400/50 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(20,184,166,0.3)] mt-0.5">
                        <Bot className="w-4 h-4 text-teal-300" />
                      </div>
                    )}

                    <div
                      className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                        isAi
                          ? 'bg-[#081e2c]/80 border border-teal-500/30 text-slate-200 shadow-md'
                          : 'bg-slate-800/80 border border-slate-700 text-slate-100 shadow-md ml-auto'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {!isAi && (
                      <div className="w-7 h-7 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4 text-slate-300" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isAiLoading && (
                <div className="flex items-start space-x-2.5">
                  <div className="w-7 h-7 rounded-xl bg-teal-500/20 border border-teal-400/50 flex items-center justify-center shrink-0 animate-pulse">
                    <Bot className="w-4 h-4 text-teal-300" />
                  </div>
                  <div className="p-3 rounded-2xl bg-[#081e2c]/80 border border-teal-500/30 text-teal-300 flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompt Pills */}
            <div className="px-3 py-2 border-t border-teal-500/10 flex items-center space-x-1.5 overflow-x-auto no-scrollbar shrink-0">
              {[
                { label: isEn ? 'Why pH 3.2?' : 'Tại sao pH = 3.2?', query: isEn ? 'Why is the pH of CuSO4 solution 3.2?' : 'Tại sao pH của dung dịch CuSO4 lại là 3.2?' },
                { label: isEn ? 'Add NaOH?' : 'Nếu thêm NaOH?', query: isEn ? 'What happens if I add NaOH to this solution?' : 'Điều gì xảy ra nếu em thêm NaOH vào dung dịch này?' },
                { label: isEn ? 'Equation' : 'Phương trình hóa học', query: isEn ? 'What is the complete chemical equation?' : 'Viết phương trình ion và phân tử đầy đủ của thí nghiệm này?' },
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.query)}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-teal-950/60 border border-teal-500/30 text-teal-300 hover:bg-teal-900/60 hover:text-white whitespace-nowrap transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Chat Input Field with Glowing Send Button */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 border-t border-teal-500/20 bg-slate-950/50 flex items-center space-x-2"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder={isEn ? 'Type your message...' : 'Nhập câu hỏi của em...'}
                className="flex-1 bg-[#091d2c]/80 border border-teal-500/30 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
              />
              <button
                type="submit"
                disabled={!inputQuery.trim() || isAiLoading}
                className="w-8 h-8 rounded-full bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 shadow-[0_0_12px_rgba(20,184,166,0.5)] transition-all shrink-0"
              >
                <Send className="w-3.5 h-3.5 fill-current" />
              </button>
            </form>

          </div>
        </aside>
        ) : (
          <button
            type="button"
            onClick={() => setIsAiSidebarOpen(true)}
            className="hidden lg:flex fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-extrabold text-xs shadow-xl items-center space-x-2 hover:scale-105 transition-transform"
            title={isEn ? 'Open AI Tutor' : 'Mở Gia Sư AI'}
          >
            <Lightbulb className="w-4 h-4" />
            <span>{isEn ? 'AI Lab Tutor' : 'Mở Gia Sư AI'}</span>
          </button>
        )}

      </div>

      {/* =========================================================================
          TOOLS DRAWER MODAL
         ========================================================================= */}
      {isToolsOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#071726] border border-cyan-500/40 rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-900/60 mb-4">
              <div className="flex items-center space-x-2">
                <Wrench className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">{isEn ? 'Laboratory Tools Rack' : 'Giá Dụng Cụ Thí Nghiệm'}</h3>
              </div>
              <button onClick={() => setIsToolsOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs max-h-[60vh] overflow-y-auto pr-1">
              {/* Electrolysis Rig */}
              <button
                onClick={() => {
                  const nextState = !isElectrolysisMounted;
                  setIsElectrolysisMounted(nextState);
                  if (!nextState) setIsElectrolysisPowerOn(false);
                  sound.playBubblePop();
                  setIsToolsOpen(false);
                }}
                className={`p-3 rounded-2xl border flex items-center space-x-2.5 transition-all text-left ${
                  isElectrolysisMounted
                    ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-900/90 border-slate-700 hover:border-cyan-400 text-slate-200'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <span className="font-bold block">{isEn ? 'Electrolysis Apparatus' : 'Bộ Điện Phân Dung Dịch'}</span>
                  <span className="text-[10px] text-slate-400 block">{isElectrolysisMounted ? (isEn ? 'Mounted (Click to detach)' : 'Đang gắn (Bấm để gỡ)') : (isEn ? 'Mount 2 electrodes & DC power' : 'Gắn 2 điện cực & nguồn 1 chiều')}</span>
                </div>
              </button>

              {/* Litmus Paper Test */}
              <button
                onClick={() => {
                  handleTestLitmus();
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 hover:border-purple-400 flex items-center space-x-2.5 transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                  <span className="w-3.5 h-3.5 rounded bg-gradient-to-tr from-rose-500 via-purple-500 to-blue-500" />
                </div>
                <div>
                  <span className="font-bold text-slate-200 group-hover:text-purple-300 block">{isEn ? 'Litmus Test Paper' : 'Thử Giấy Quỳ Tím'}</span>
                  <span className="text-[10px] text-slate-400 block">{isEn ? 'Dip paper to test acid/base' : 'Nhúng giấy quỳ thử pH dung dịch'}</span>
                </div>
              </button>

              {/* Glowing Splint Test */}
              <button
                onClick={() => {
                  handleTestGlowingSplint();
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 hover:border-amber-400 flex items-center space-x-2.5 transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <span className="font-bold text-slate-200 group-hover:text-amber-300 block">{isEn ? 'Glowing Splint (Gas)' : 'Que Đóm Thử Khí'}</span>
                  <span className="text-[10px] text-slate-400 block">{isEn ? 'Test O2 (flame), H2 (pop)' : 'Thử khí O₂ (cháy), H₂ (nổ)'}</span>
                </div>
              </button>

              {/* Bunsen Burner */}
              <button
                onClick={() => {
                  handleToggleBurner();
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 flex items-center space-x-2.5 transition-all text-left"
              >
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                  <Flame className={`w-4 h-4 ${vesselState.isHeatedByBurner ? 'text-cyan-400 fill-current' : 'text-slate-400'}`} />
                </div>
                <div>
                  <span className="font-bold text-slate-200 block">{isEn ? 'Toggle Bunsen Burner' : 'Bật/Tắt Đèn Cồn Bunsen'}</span>
                  <span className="text-[10px] text-slate-400 block">{vesselState.isHeatedByBurner ? (isEn ? 'Burning (78°C)' : 'Đang cháy (78°C)') : (isEn ? 'Turned Off' : 'Đang tắt')}</span>
                </div>
              </button>

              {/* Glass Stirring Rod */}
              <button
                onClick={() => {
                  sound.playBubblePop();
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 flex items-center space-x-2.5 transition-all text-left"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <span className="font-bold text-slate-200 block">{isEn ? 'Glass Stirring Rod' : 'Đũa Thủy Tinh Khuấy'}</span>
                  <span className="text-[10px] text-slate-400 block">{isEn ? 'Stir and mix solution' : 'Khuấy đều và hòa tan chất tan'}</span>
                </div>
              </button>

              {/* Wash Bottle Water */}
              <button
                onClick={() => {
                  handleAddChemicalById('h2o_distilled', 25);
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 flex items-center space-x-2.5 transition-all text-left"
              >
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                  <Droplet className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <span className="font-bold text-slate-200 block">{isEn ? '+ 25mL Wash Bottle' : '+ 25mL Nước Cất'}</span>
                  <span className="text-[10px] text-slate-400 block">{isEn ? 'Replenish solvent' : 'Bơm thêm nước từ bình tia'}</span>
                </div>
              </button>

              {/* Metal Tweezers / Forceps */}
              <button
                onClick={() => {
                  sound.playDropSound();
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 hover:border-amber-400 flex items-center space-x-2.5 transition-all text-left"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Box className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <span className="font-bold text-slate-200 block">{isEn ? 'Metal Tweezers / Tongs' : 'Kẹp Gắp Kim Loại'}</span>
                  <span className="text-[10px] text-slate-400 block">{isEn ? 'Safe handling of Na, Fe, Zn' : 'Gắp kim loại Na, Zn, Fe an toàn'}</span>
                </div>
              </button>

              {/* Rinse & Reset */}
              <button
                onClick={() => {
                  handleResetToScreenshotState();
                  setIsToolsOpen(false);
                }}
                className="p-3 rounded-2xl bg-slate-900/90 border border-rose-500/40 hover:border-rose-400 flex items-center space-x-2.5 transition-all text-left text-rose-300"
              >
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <span className="font-bold block">{isEn ? 'Rinse & Reset' : 'Tráng Rửa & Đổ Sạch'}</span>
                  <span className="text-[10px] text-rose-400/80 block">{isEn ? 'Reset back to initial state' : 'Làm mới bàn thí nghiệm ban đầu'}</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          REPORTS MODAL
         ========================================================================= */}
      {isReportsOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#071726] border border-cyan-500/40 rounded-3xl p-5 shadow-2xl flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-900/60 mb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">{isEn ? 'Lab Observation Report' : 'Báo Cáo Quan Sát Thí Nghiệm'}</h3>
              </div>
              <button onClick={() => setIsReportsOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 text-xs text-slate-300 pr-1">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <p className="font-bold text-cyan-300 mb-1">Thí nghiệm: Đun Nóng Dung Dịch CuSO₄</p>
                <p>Nhiệt độ hiện thời: <span className="font-mono font-bold text-white">{vesselState.temperature.toFixed(1)}°C</span></p>
                <p>Độ pH đo được: <span className="font-mono font-bold text-emerald-300">{physics.phValue.toFixed(2)}</span></p>
                <p>Trạng thái đèn cồn: <span className="font-bold text-amber-300">{vesselState.isHeatedByBurner ? 'Đang cháy (Lửa xanh)' : 'Tắt'}</span></p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <p className="font-bold text-white mb-1">Hiện tượng ghi nhận:</p>
                <p className="leading-relaxed text-slate-300">
                  Dung dịch CuSO₄ 0.5M mang màu xanh lam ngọc. Khi đun nóng lên 78°C, bọt khí li ti xuất hiện và hơi nước bắt đầu bay lên. Cation Cu²⁺ thủy phân tạo tính axit nhẹ pH = 3.2.
                </p>
              </div>

              {physics.activeEquations.length > 0 && (
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <p className="font-bold text-white mb-1">Phương trình phản ứng:</p>
                  {physics.activeEquations.map((eq, i) => (
                    <div key={i} className="font-mono text-cyan-300 text-[11px] mt-1 bg-cyan-950/40 p-1.5 rounded">
                      {eq.equation}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-cyan-900/60 flex justify-end">
              <button
                onClick={() => {
                  sound.playSuccessChime();
                  setIsReportsOpen(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
              >
                {isEn ? 'Close Report' : 'Đóng Báo Cáo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          HELP & PROTOCOL MODAL
         ========================================================================= */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#071726] border border-cyan-500/40 rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-900/60 mb-3">
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">{isEn ? 'Safety Protocol & Guidelines' : 'Hướng Dẫn & Quy Tắc An Toàn'}</h3>
              </div>
              <button onClick={() => setIsHelpOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <p className="text-slate-200 font-semibold">Quy tắc an toàn phòng lab GDPT 2018:</p>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-400">
                <li>Luôn kiểm tra lưới tản nhiệt sứ trước khi đặt cốc đun lên kiềng ba chân.</li>
                <li>Không chạm tay trực tiếp vào thành cốc hoặc lưới amiang khi đèn cồn đang cháy.</li>
                <li>Quan sát sự biến thiên của bút đo pH và nhiệt kế theo thời gian thực.</li>
                <li>Sử dụng khung chat Gia sư AI Lab Tutor bên phải để giải thích các thắc mắc khoa học.</li>
              </ul>
            </div>

            <div className="pt-4 border-t border-cyan-900/60 flex justify-end mt-4">
              <button
                onClick={() => setIsHelpOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 transition-colors"
              >
                {isEn ? 'Got it' : 'Đã hiểu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          FULL CHEMICAL CABINET SEARCH MODAL (47+ REAGENTS)
         ========================================================================= */}
      {isCabinetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="w-full max-w-4xl max-h-[90vh] bg-[#051424] border-2 border-teal-500/50 rounded-3xl shadow-[0_0_50px_rgba(20,184,166,0.3)] flex flex-col overflow-hidden text-slate-100">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-teal-900/60 bg-[#030d18] flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/50 flex items-center justify-center shadow-[0_0_12px_rgba(20,184,166,0.3)]">
                  <LayoutGrid className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center space-x-2">
                    <span>{isEn ? 'Universal Chemical Cabinet' : 'Tủ Hóa Chất Toàn Năng LabVerse'}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40">
                      {CHEMICAL_INVENTORY.length} hóa chất
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {isEn ? 'Complete reagent catalog aligned with GDPT 2018 High School curriculum' : 'Đầy đủ toàn bộ hóa chất chuẩn chương trình THPT & Đại Học'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCabinetModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-rose-400 hover:text-rose-400 flex items-center justify-center text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter and Search Bar */}
            <div className="p-4 bg-[#04111d] border-b border-teal-950/60 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shrink-0">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-teal-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cabinetSearchQuery}
                  onChange={(e) => setCabinetSearchQuery(e.target.value)}
                  placeholder={isEn ? 'Search by formula, Vietnamese or English name (e.g. Na2S2O3, Cl2, Aniline)...' : 'Tìm theo công thức, tên hóa chất (vd: Na2S2O3, Cl2, Anilin, Glixerol, CuSO4)...'}
                  className="w-full bg-[#020912] border border-teal-500/40 focus:border-teal-400 rounded-xl pl-9 pr-8 py-2 text-xs font-medium text-white placeholder-slate-500 focus:outline-none shadow-inner"
                />
                {cabinetSearchQuery && (
                  <button
                    onClick={() => setCabinetSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Dosage setting for modal additions */}
              <div className="flex items-center space-x-2 bg-slate-950/90 border border-teal-500/40 rounded-xl px-3 py-1.5 shrink-0">
                <Scale className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span className="text-[11px] font-bold text-slate-300 shrink-0">
                  {isEn ? 'Dispense Amount:' : 'Lượng thêm:'}
                </span>
                <input
                  type="number"
                  min="0.5"
                  max="200"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(Math.max(0.5, Number(e.target.value) || 1))}
                  className="w-14 bg-slate-900 border border-slate-700 rounded-lg px-1.5 py-0.5 text-xs font-mono font-bold text-amber-300 text-center"
                />
                <button
                  onClick={() => setAmountUnit(amountUnit === 'g' ? 'mL' : 'g')}
                  className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-mono text-xs font-bold border border-teal-500/40 hover:bg-teal-500/30 transition-colors"
                >
                  {amountUnit}
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="px-4 py-2.5 bg-[#030d18] border-b border-teal-950/60 flex items-center space-x-2 overflow-x-auto no-scrollbar shrink-0">
              {[
                { id: 'all', label: isEn ? 'All (47)' : 'Tất Cả (47)', icon: Layers },
                { id: 'thpt', label: isEn ? '⭐ Core THPT (15)' : '⭐ Trọng Tâm THPT (15)', icon: Sparkles },
                { id: 'acid', label: isEn ? 'Acids' : 'Axit', icon: FlaskConical },
                { id: 'base', label: isEn ? 'Bases' : 'Bazơ & Kiềm', icon: Droplet },
                { id: 'salt', label: isEn ? 'Salts' : 'Muối Dung Dịch', icon: Atom },
                { id: 'solid', label: isEn ? 'Solids & Metals' : 'Kim Loại & Rắn', icon: Box },
                { id: 'organic', label: isEn ? 'Organic (Hóa 12)' : 'Hữu Cơ', icon: FlaskConical },
                { id: 'indicator', label: isEn ? 'Indicators' : 'Chỉ Thị Màu', icon: Palette },
              ].map((cat) => {
                const Icon = cat.icon;
                const isActive = cabinetCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setCabinetCategory(cat.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 shrink-0 transition-all ${
                      isActive
                        ? 'bg-teal-500 text-slate-950 shadow-[0_0_12px_rgba(20,184,166,0.5)] font-extrabold'
                        : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Chemical Grid (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-h-[300px]">
              {filteredCabinetChemicals.length === 0 ? (
                <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-500">
                  <Search className="w-10 h-10 text-slate-600 mb-2" />
                  <p className="text-sm font-semibold">Không tìm thấy hóa chất nào khớp với từ khóa "{cabinetSearchQuery}"</p>
                  <button
                    onClick={() => {
                      setCabinetSearchQuery('');
                      setCabinetCategory('all');
                    }}
                    className="mt-3 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40 hover:bg-teal-500/30"
                  >
                    Xem lại toàn bộ hóa chất
                  </button>
                </div>
              ) : (
                filteredCabinetChemicals.map((chem) => {
                  const isSolid = chem.state === 'solid';
                  const isRecentAdded = cabinetRecentAdded === chem.id;
                  const unit = isSolid ? 'g' : 'mL';
                  const defaultDose = isSolid ? 2 : chem.category === 'indicator' ? 2 : (chem.concentration ? 15 : 20);

                  return (
                    <div
                      key={chem.id}
                      className="bg-[#030c17]/90 border border-teal-500/25 hover:border-teal-400/80 rounded-2xl p-3 flex flex-col justify-between transition-all hover:shadow-[0_0_15px_rgba(20,184,166,0.15)] group"
                    >
                      <div>
                        {/* Top formula and state badge */}
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-mono font-black text-cyan-200 group-hover:text-cyan-100">
                            {chem.formula}
                          </span>
                          <div className="flex items-center space-x-1">
                            {THPT_SPECIAL_IDS.has(chem.id) && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                THPT
                              </span>
                            )}
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                              {isSolid ? 'Chất rắn' : chem.state === 'liquid' ? 'Chất lỏng' : 'Dung dịch'}
                            </span>
                          </div>
                        </div>

                        {/* Vietnamese & English name */}
                        <div className="text-xs font-bold text-white mb-0.5">
                          {chem.name[currentLang] || chem.name.vi}
                        </div>
                        <div className="text-[10px] text-slate-400 italic mb-2">
                          {chem.name.en}
                          {chem.concentration && ` (${chem.concentration})`}
                        </div>

                        {/* Hazard badge if any */}
                        {chem.hazardBadge && (
                          <div className="text-[9px] font-mono text-rose-300 bg-rose-950/40 px-2 py-0.5 rounded-md border border-rose-500/30 inline-block mb-2">
                            ⚠️ {chem.hazardBadge}
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center space-x-2 pt-2 border-t border-teal-950/60 mt-1">
                        <button
                          onClick={() => {
                            handleAddChemicalById(chem.id, customAmount);
                            setCabinetRecentAdded(chem.id);
                            setTimeout(() => setCabinetRecentAdded(null), 1200);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                            isRecentAdded
                              ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.5)] font-black'
                              : 'bg-teal-500/20 hover:bg-teal-500 text-teal-200 hover:text-slate-950 border border-teal-500/40 hover:border-teal-400'
                          }`}
                        >
                          {isRecentAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                              <span>Đã thêm!</span>
                            </>
                          ) : (
                            <>
                              <FlaskConical className="w-3.5 h-3.5" />
                              <span>+ Thêm {customAmount}{amountUnit}</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            handleAddChemicalById(chem.id, defaultDose);
                            setCabinetRecentAdded(chem.id);
                            setTimeout(() => setCabinetRecentAdded(null), 1200);
                          }}
                          className="py-1.5 px-2 rounded-xl text-[10px] font-bold font-mono bg-slate-900 text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 transition-colors"
                          title={`Thêm liều chuẩn ${defaultDose}${unit}`}
                        >
                          +{defaultDose}{unit}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-teal-900/60 bg-[#030d18] flex items-center justify-between shrink-0">
              <div className="text-xs text-slate-400 flex items-center space-x-2">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Hóa chất thêm vào sẽ lập tức tương tác theo định luật bảo toàn khối lượng và hiển thị PTHH theo thời gian thực.
                </span>
              </div>
              <button
                onClick={() => setIsCabinetModalOpen(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-500 text-slate-950 hover:bg-teal-400 transition-all shadow-[0_0_15px_rgba(20,184,166,0.3)] shrink-0 active:scale-95"
              >
                {isEn ? 'Return to Workbench' : 'Quay Lại Bàn Thí Nghiệm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ACTIVE EXPERIMENT GUIDE & SAFETY MODAL
         ========================================================================= */}
      {isGuideModalOpen && activePreset && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="w-full max-w-3xl max-h-[90vh] bg-[#051424] border-2 border-cyan-500/50 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.3)] flex flex-col overflow-hidden text-slate-100">
            {/* Header */}
            <div className="px-5 py-4 border-b border-cyan-900/60 bg-[#030d18] flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.3)]">
                  <BookOpen className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {activePreset.title[currentLang] || activePreset.title.vi}
                  </h3>
                  {activePreset.gradeBadge && (
                    <span className="text-[10px] font-bold text-teal-300 bg-teal-950/80 px-2 py-0.5 rounded border border-teal-500/40">
                      {activePreset.gradeBadge}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => setIsGuideModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-rose-400 hover:text-rose-400 flex items-center justify-center text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Equation Banner */}
              {activePreset.equationDisplay && (
                <div className="bg-gradient-to-r from-teal-950/50 via-[#062438] to-teal-950/50 border border-teal-500/40 rounded-2xl p-4 shadow-inner">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300 mb-1">
                    🧪 Phương Trình Phản Ứng Trọng Tâm:
                  </div>
                  <div className="text-sm font-mono font-bold text-cyan-200">
                    {activePreset.equationDisplay}
                  </div>
                </div>
              )}

              {/* Guided Steps */}
              {activePreset.guidedSteps && activePreset.guidedSteps.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2 mb-3">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>📋 Quy Trình Thực Hiện Từng Bước:</span>
                  </h4>
                  <div className="space-y-3">
                    {activePreset.guidedSteps.map((step) => (
                      <div
                        key={step.stepIndex}
                        className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 flex items-start justify-between gap-3 hover:border-cyan-500/40 transition-colors"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="text-xs font-bold text-cyan-300 flex items-center space-x-2">
                            <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px] font-mono font-bold">
                              {step.stepIndex}
                            </span>
                            <span>{step.stepTitle[currentLang] || step.stepTitle.vi}</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed pl-7">
                            {step.stepInstruction[currentLang] || step.stepInstruction.vi}
                          </p>
                          {step.pedagogyWhy && (
                            <p className="text-[11px] text-teal-300/80 leading-relaxed pl-7 italic">
                              💡 Bản chất khoa học: {step.pedagogyWhy[currentLang] || step.pedagogyWhy.vi}
                            </p>
                          )}
                        </div>

                        {step.chemicalId && (
                          <button
                            onClick={() => {
                              handleAddChemicalById(step.chemicalId!, step.amount || 15);
                              sound.playDropSound();
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 transition-all shrink-0 active:scale-95"
                          >
                            {step.actionButtonLabel ? (step.actionButtonLabel[currentLang] || step.actionButtonLabel.vi) : `+ Thêm`}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Expected Phenomenon */}
              {activePreset.expectedPhenomenon && (
                <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center space-x-2 mb-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>✨ Hiện Tượng Cần Quan Sát:</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {activePreset.expectedPhenomenon[currentLang] || activePreset.expectedPhenomenon.vi}
                  </p>
                </div>
              )}

              {/* Safety Rules */}
              <div className="bg-rose-950/25 border border-rose-500/30 rounded-2xl p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center space-x-2 mb-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>⚠️ Quy Tắc & Lưu Ý An Toàn:</span>
                </div>
                <ul className="text-xs text-slate-300 space-y-1 list-disc pl-5">
                  <li>Đeo kính bảo hộ và găng tay khi thao tác với axit đặc hoặc halogen (nước clo, nước brom).</li>
                  <li>Khi đun nóng ống nghiệm, miệng ống nghiệm luôn hướng về nơi không có người.</li>
                  <li>Nếu để hóa chất dính vào da, rửa ngay dưới vòi nước chảy trong ít nhất 10 phút.</li>
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-cyan-900/60 bg-[#030d18] flex items-center justify-between shrink-0">
              <button
                onClick={handleResetActiveExperiment}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-amber-300 border border-amber-500/40 hover:bg-amber-950/40 transition-colors flex items-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại hóa chất ban đầu</span>
              </button>

              <button
                onClick={() => setIsGuideModalOpen(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-all shadow-md shadow-cyan-500/20 active:scale-95"
              >
                {isEn ? 'Got it, Start Lab' : 'Đã hiểu, Bắt đầu thực hành'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
