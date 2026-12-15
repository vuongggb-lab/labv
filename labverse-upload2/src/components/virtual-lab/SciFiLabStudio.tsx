// src/components/virtual-lab/SciFiLabStudio.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  LayoutGrid,
  Wrench,
  FileText,
  User,
  HelpCircle,
  Bell,
  Send,
  MoreHorizontal,
  X,
  Droplet,
  Sparkles,
  Flame,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  Bot,
  Lightbulb,
  Thermometer,
  Layers,
  ChevronRight,
  Maximize2,
  Globe,
  Info,
  CheckCircle2,
  Atom,
  AlertTriangle
} from 'lucide-react';
import { sound } from '../../services/soundService';
import { askSocraticTutor, SocraticTutorContext } from '../../services/ai';

export interface SciFiLabStudioProps {
  onBackToClassic?: () => void;
}

interface ChatMsg {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: number;
}

export const SciFiLabStudio: React.FC<SciFiLabStudioProps> = ({ onBackToClassic }) => {
  const { i18n } = useTranslation();
  
  // Independent language toggle state for seamless switching
  const [lang, setLang] = useState<'vi' | 'en'>(() => (i18n.language.startsWith('en') ? 'en' : 'vi'));
  const isEn = lang === 'en';

  const toggleLanguage = () => {
    const nextLang = lang === 'vi' ? 'en' : 'vi';
    setLang(nextLang);
    i18n.changeLanguage(nextLang);
  };

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<'experiments' | 'tools' | 'reports' | 'profile'>('experiments');
  const [activeSideNav, setActiveSideNav] = useState<'grid' | 'flask' | 'wrench' | 'file' | 'user'>('grid');

  // Chemistry Lab State
  const [isHeating, setIsHeating] = useState<boolean>(true);
  const [temperature, setTemperature] = useState<number>(78);
  const [phValue, setPhValue] = useState<number>(3.2);
  const [liquidVolumeMl, setLiquidVolumeMl] = useState<number>(50);
  const [liquidColor, setLiquidColor] = useState<string>('rgba(6, 182, 212, 0.88)'); // Vivid glowing CuSO4 blue
  const [activeSolutionName, setActiveSolutionName] = useState<string>('CuSO₄ (0.5M)');
  
  // Precipitate & Gas reaction effects
  const [hasPrecipitate, setHasPrecipitate] = useState<boolean>(false);
  const [precipitateColor, setPrecipitateColor] = useState<string>('rgba(14, 165, 233, 0.95)');
  const [precipitateName, setPrecipitateName] = useState<string>('');
  
  // Silver mirror effect (Tollens)
  const [hasSilverMirror, setHasSilverMirror] = useState<boolean>(false);

  // Gas emission effect
  const [gasInfo, setGasInfo] = useState<{ formula: string; name: string; color?: string } | null>(null);

  // Active chemical reaction banner
  const [latestEquation, setLatestEquation] = useState<string | null>(null);

  const [addedChemicalHistory, setAddedChemicalHistory] = useState<string[]>(['cuso4']);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Stepper Checklist (With bilingual titles)
  const [steps, setSteps] = useState([
    {
      id: 1,
      titleVi: 'Chuẩn bị giá đỡ, kiềng 3 chân và đèn Bunsen',
      titleEn: 'Setup equipment, tripod stand and Bunsen burner',
      completed: true,
    },
    {
      id: 2,
      titleVi: 'Rót 50 mL dung dịch CuSO₄ 0.5M vào cốc đun',
      titleEn: 'Add 50ml CuSO4 solution to beaker',
      completed: true,
    },
    {
      id: 3,
      titleVi: 'Bật ngọn lửa xanh đèn Bunsen để gia nhiệt',
      titleEn: 'Apply heat via Bunsen burner',
      completed: true,
    },
    {
      id: 4,
      titleVi: 'Theo dõi nhiệt kế (đạt 78°C) và bút đo pH (đạt 3.2)',
      titleEn: 'Monitor temperature (currently 78°C) and pH (current 3.2)',
      completed: true,
    },
  ]);

  // AI Chat Messages
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    {
      id: 'ai-init-1',
      sender: 'ai',
      text: isEn
        ? 'The vibrant blue solution is Copper(II) sulfate (CuSO₄) being heated, releasing water vapor as shown by the bubbles. The pH 3.2 indicates an acidic environment due to the partial hydrolysis of Cu²⁺ ions.'
        : 'Dung dịch màu xanh lam rực rỡ là Đồng(II) sunfat (CuSO₄) đang được đun nóng, xuất hiện bọt khí và hơi nước bốc lên. Chỉ số pH 3.2 biểu thị môi trường axit yếu do ion Cu²⁺ bị thủy phân một phần.',
      timestamp: Date.now() - 40000,
    },
    {
      id: 'user-init-1',
      sender: 'user',
      text: isEn ? 'What is the next step should I take in this experiment?' : 'Bước tiếp theo em nên thực hiện phản ứng nào?',
      timestamp: Date.now() - 25000,
    },
    {
      id: 'ai-init-2',
      sender: 'ai',
      text: isEn
        ? 'As a research chemist, I recommend adding a few drops of NaOH to observe the sky-blue copper(II) hydroxide precipitate Cu(OH)₂↓, or adding metallic iron Fe to observe single displacement!'
        : 'Dưới góc độ một nhà nghiên cứu, thầy khuyên em thử thêm vài giọt NaOH để quan sát kết tủa Cu(OH)₂↓ màu xanh lam nhạt, hoặc thả đinh sắt Fe vào để xem phản ứng kim loại đẩy muối!',
      timestamp: Date.now() - 10000,
    },
  ]);

  const [inputQuestion, setInputQuestion] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiLoading]);

  // Temperature update loop when heating
  useEffect(() => {
    if (!isHeating) return;
    const interval = setInterval(() => {
      setTemperature((prev) => {
        const variation = (Math.random() - 0.5) * 0.8;
        const nextTemp = Math.min(98, Math.max(76, prev + variation));
        return parseFloat(nextTemp.toFixed(1));
      });
    }, 1800);
    return () => clearInterval(interval);
  }, [isHeating]);

  // ==========================================================
  // COMPREHENSIVE REACTION MATRIX ENGINE (Senior Chemist Logic)
  // ==========================================================
  const handleAddChemical = (chemicalId: string, label: string) => {
    if (soundEnabled) sound.playDropSound();

    setAddedChemicalHistory((prev) => [...prev, chemicalId]);
    setLiquidVolumeMl((prev) => Math.min(230, prev + 15));

    // Current reagents present
    const history = [...addedChemicalHistory, chemicalId];

    // 1. NaOH added to CuSO4 -> Cu(OH)2 blue precipitate
    if (chemicalId === 'naoh' && history.includes('cuso4')) {
      setHasPrecipitate(true);
      setPrecipitateColor('#38bdf8'); // Sky blue
      setPrecipitateName(isEn ? 'Cu(OH)₂↓ (Light Blue Precipitate)' : 'Cu(OH)₂↓ (Kết tủa xanh lam nhạt)');
      setLiquidColor('rgba(14, 165, 233, 0.75)');
      setPhValue(10.8);
      setLatestEquation('CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Precipitation Reaction: Adding NaOH to CuSO₄ forms a gelatinous light blue precipitate of Copper(II) hydroxide Cu(OH)₂↓. The pH rises to 10.8.'
          : 'Phản ứng tạo kết tủa: Thêm NaOH vào dung dịch CuSO₄ sinh ra kết tủa keo màu xanh lam nhạt của Đồng(II) hiđroxit Cu(OH)₂↓: CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄. pH tăng lên 10.8.'
      );
      return;
    }

    // 2. Strong Acid dissolves Cu(OH)2 precipitate
    if ((chemicalId === 'hcl' || chemicalId === 'h2so4' || chemicalId === 'hno3') && hasPrecipitate) {
      setHasPrecipitate(false);
      setPrecipitateName('');
      setLiquidColor('rgba(6, 182, 212, 0.90)');
      setPhValue(1.2);
      setLatestEquation('Cu(OH)₂↓ + 2HCl → CuCl₂ + 2H₂O');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Acid-Base Dissolution: Strong acid completely neutralizes and dissolves the Cu(OH)₂ precipitate, regenerating clear blue hydrated Cu²⁺ ions. pH drops sharply!'
          : 'Phản ứng hòa tan bazơ: Axit mạnh lập tức trung hòa và hòa tan kết tủa Cu(OH)₂, tái tạo dung dịch Cu²⁺ màu xanh trong suốt: Cu(OH)₂ + 2H⁺ → Cu²⁺ + 2H₂O. pH giảm mạnh về 1.2!'
      );
      return;
    }

    // 3. BaCl2 + H2SO4 / CuSO4 -> BaSO4 dense white precipitate
    if (chemicalId === 'bacl2' && (history.includes('h2so4') || history.includes('cuso4'))) {
      setHasPrecipitate(true);
      setPrecipitateColor('#ffffff');
      setPrecipitateName(isEn ? 'BaSO₄↓ (Dense White Precipitate)' : 'BaSO₄↓ (Kết tủa trắng không tan)');
      setLatestEquation('BaCl₂ + CuSO₄ → BaSO₄↓ + CuCl₂');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Sulfate Ion Confirmation: Formation of dense white Barium sulfate BaSO₄↓ precipitate, which is completely insoluble in concentrated mineral acids!'
          : 'Nhận biết ion Sunfat (SO₄²⁻): Tạo thành kết tủa trắng Bari sunfat BaSO₄↓ cực mịn, không tan ngay cả trong axit vô cơ mạnh: Ba²⁺ + SO₄²⁻ → BaSO₄↓!'
      );
      return;
    }

    // 4. AgNO3 + NaCl / HCl -> AgCl curd-like white precipitate
    if (chemicalId === 'agno3' && (history.includes('nacl') || history.includes('hcl'))) {
      setHasPrecipitate(true);
      setPrecipitateColor('#f8fafc');
      setPrecipitateName(isEn ? 'AgCl↓ (White Curdy Precipitate)' : 'AgCl↓ (Kết tủa trắng vón nhạy sáng)');
      setLatestEquation('AgNO₃ + NaCl → AgCl↓ + NaNO₃');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Halide Test: Silver nitrate reacts with chloride ions to produce curdy white Silver chloride AgCl↓ precipitate: Ag⁺ + Cl⁻ → AgCl↓.'
          : 'Nhận biết ion Clorua (Cl⁻): Bạc nitrat tạo kết tủa trắng vón AgCl↓ nhạy sáng: Ag⁺ + Cl⁻ → AgCl↓!'
      );
      return;
    }

    // 5. AgNO3 + KI -> AgI yellow precipitate
    if ((chemicalId === 'agno3' && history.includes('ki')) || (chemicalId === 'ki' && history.includes('agno3'))) {
      setHasPrecipitate(true);
      setPrecipitateColor('#facc15'); // Vivid Yellow
      setPrecipitateName(isEn ? 'AgI↓ (Bright Yellow Precipitate)' : 'AgI↓ (Kết tủa vàng đậm)');
      setLatestEquation('AgNO₃ + KI → AgI↓ + KNO₃');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Iodide Test: Rapid formation of vibrant yellow Silver iodide AgI↓ precipitate: Ag⁺ + I⁻ → AgI↓.'
          : 'Nhận biết ion Iodua (I⁻): Xuất hiện ngay kết tủa vàng đậm đặc trưng của Bạc iodua AgI↓: Ag⁺ + I⁻ → AgI↓!'
      );
      return;
    }

    // 6. FeCl3 + NaOH -> Fe(OH)3 reddish-brown precipitate
    if ((chemicalId === 'fecl3' && history.includes('naoh')) || (chemicalId === 'naoh' && history.includes('fecl3'))) {
      setHasPrecipitate(true);
      setPrecipitateColor('#991b1b'); // Red-brown
      setPrecipitateName(isEn ? 'Fe(OH)₃↓ (Reddish-Brown Precipitate)' : 'Fe(OH)₃↓ (Kết tủa nâu đỏ)');
      setLiquidColor('rgba(180, 83, 9, 0.7)');
      setLatestEquation('FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Iron(III) Test: Adding NaOH to FeCl₃ forms gelatinous reddish-brown Iron(III) hydroxide Fe(OH)₃↓ precipitate!'
          : 'Nhận biết ion Fe³⁺: Thêm kiềm NaOH vào muối sắt(III) sinh ra kết tủa keo màu nâu đỏ đặc trưng của Fe(OH)₃↓: Fe³⁺ + 3OH⁻ → Fe(OH)₃↓!'
      );
      return;
    }

    // 7. Copper metal (Cu) + Concentrated HNO3 -> brown NO2 gas and blue solution
    if ((chemicalId === 'solid_cu' && history.includes('hno3')) || (chemicalId === 'hno3' && history.includes('solid_cu'))) {
      setLiquidColor('rgba(14, 165, 233, 0.95)');
      setGasInfo({
        formula: 'NO₂↑',
        name: isEn ? 'Nitrogen Dioxide (Toxic Brown Gas)' : 'Khí Nitơ Đioxit (Màu nâu đỏ độc hại)',
        color: 'rgba(180, 83, 9, 0.85)',
      });
      setTemperature(92);
      setPhValue(0.5);
      setLatestEquation('Cu + 4HNO₃(đặc) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O');
      if (soundEnabled) sound.playMemeBoing();

      addAiReactionResponse(
        isEn
          ? 'Exothermic Redox Reaction: Copper dissolves vigorously in concentrated HNO₃, evolving pungent brown toxic NO₂↑ gas and generating emerald blue Cu(NO₃)₂!'
          : 'Phản ứng oxi hóa khử mạnh: Đồng tan nhanh trong HNO₃ đặc, sủi bọt khí NO₂↑ màu nâu đỏ đặc trưng và tỏa nhiều nhiệt, dung dịch chuyển sang màu xanh lam ngọc!'
      );
      return;
    }

    // 8. Zinc / Iron + HCl -> H2 gas effervescence
    if ((chemicalId === 'solid_zn' || chemicalId === 'solid_fe') && (history.includes('hcl') || history.includes('h2so4'))) {
      setGasInfo({
        formula: 'H₂↑',
        name: isEn ? 'Hydrogen Gas Effervescence' : 'Khí Hiđro sủi bọt mạnh',
      });
      setLatestEquation(chemicalId === 'solid_zn' ? 'Zn + 2HCl → ZnCl₂ + H₂↑' : 'Fe + 2HCl → FeCl₂ + H₂↑');
      if (soundEnabled) sound.playBubblePop();

      addAiReactionResponse(
        isEn
          ? 'Metal Single Displacement: Active metal reacts with acid to liberate odorless Hydrogen gas bubbles (H₂↑)!'
          : 'Phản ứng kim loại tác dụng với axit: Kim loại đẩy H⁺ ra khỏi axit, giải phóng dòng bọt khí Hiđro (H₂↑) sủi mạnh!'
      );
      return;
    }

    // 9. Metallic Sodium (Na) in water -> violent reaction, flame, fuchsia pink
    if (chemicalId === 'solid_na') {
      setGasInfo({
        formula: 'H₂↑',
        name: isEn ? 'Violent H₂ Gas Release + Yellow Flame' : 'Khí H₂ sủi bọt dữ dội + Ngọn lửa vàng',
      });
      setLiquidColor('rgba(236, 72, 153, 0.90)'); // Phenolphthalein pink
      setPhValue(12.8);
      setTemperature(88);
      setLatestEquation('2Na + 2H₂O → 2NaOH + H₂↑ (ΔH < 0)');
      if (soundEnabled) sound.playMemeBoing();

      addAiReactionResponse(
        isEn
          ? 'Alkali Metal Violent Reaction: Sodium melts into a silvery sphere, skimming frantically across the surface propelled by H₂ gas, releasing heat and turning the indicator fuchsia pink (pH 12.8)!'
          : 'Kim loại kiềm phản ứng mãnh liệt: Natri nóng chảy thành viên bi bạc lướt nhanh trên mặt nước do phản lực khí H₂, ngọn lửa vàng bốc cháy và dung dịch chuyển màu hồng fuchsia rực rỡ (pH 12.8)!'
      );
      return;
    }

    // 10. Tollens + Glucose Silver Mirror reaction
    if ((chemicalId === 'glucose' && history.includes('agno3')) || (chemicalId === 'agno3' && history.includes('glucose'))) {
      if (isHeating) {
        setHasSilverMirror(true);
        setLatestEquation('R-CHO + 2[Ag(NH₃)₂]OH → R-COONH₄ + 2Ag↓ + 3NH₃ + H₂O');
        if (soundEnabled) sound.playSuccessChime();

        addAiReactionResponse(
          isEn
            ? 'Silver Mirror Reaction: Glucose reduces diamminesilver(I) complex under gentle heat, depositing a lustrous metallic Silver (Ag↓) mirror coating on the beaker wall!'
            : 'Phản ứng tráng bạc (Gương bạc): Glucose khử phức bạc amoniac trong điều kiện đun nóng nhẹ, tạo lớp kim loại Bạc (Ag↓) sáng bóng như gương bám chặt vào thành cốc!'
        );
        return;
      }
    }

    // 11. KMnO4 + H2O2 + H2SO4 -> Purple decolorization
    if (chemicalId === 'kmno4') {
      setLiquidColor('rgba(147, 51, 234, 0.90)'); // Deep Purple
      setActiveSolutionName('KMnO₄ (Thuốc Tím)');
      addAiReactionResponse(
        isEn
          ? 'Potassium permanganate KMnO₄ added: Intense purple solution with high oxidation potential (Mn VII).'
          : 'Đã thêm Kali pemanganat KMnO₄: Dung dịch màu tím đậm đặc trưng của chất oxi hóa mạnh (Mn VII).'
      );
      return;
    }

    if (chemicalId === 'h2o2' && history.includes('kmno4')) {
      setLiquidColor('rgba(224, 242, 254, 0.4)'); // Decolorized / Clear
      setGasInfo({
        formula: 'O₂↑',
        name: isEn ? 'Oxygen Gas Effervescence' : 'Khí Oxy sủi bọt cuồn cuộn',
      });
      setLatestEquation('2KMnO₄ + 5H₂O₂ + 3H₂SO₄ → 2MnSO₄ + 5O₂↑ + K₂SO₄ + 8H₂O');
      if (soundEnabled) sound.playSuccessChime();

      addAiReactionResponse(
        isEn
          ? 'Redox Decolorization: Hydrogen peroxide reduces purple MnO₄⁻ to colorless Mn²⁺, releasing vigorous Oxygen bubbles O₂↑!'
          : 'Phản ứng oxi hóa khử làm mất màu thuốc tím: H₂O₂ khử ion MnO₄⁻ màu tím thành Mn²⁺ không màu, sủi bọt khí Oxy (O₂↑) cuồn cuộn!'
      );
      return;
    }

    // 11b. Base (NaOH / KOH) with Indicators
    if (chemicalId === 'naoh' || chemicalId === 'koh') {
      const nextPh = 12.8;
      setPhValue(nextPh);
      if (history.includes('phenolphthalein')) {
        setLiquidColor('rgba(236, 72, 153, 0.95)'); // Vivid Fuchsia Pink
        setLatestEquation('HIn (không màu) + OH⁻ ⟶ In⁻ (hồng cánh sen) + H₂O');
        if (soundEnabled) sound.playSuccessChime();
        addAiReactionResponse(
          isEn
            ? 'Phenolphthalein indicator turned intense fuchsia pink in basic NaOH solution (pH = 12.8)!'
            : 'Chỉ thị Phenolphthalein lập tức hóa hồng cánh sen rực rỡ khi gặp kiềm NaOH (pH = 12.8)!'
        );
        return;
      }
      if (history.includes('litmus')) {
        setLiquidColor('rgba(37, 99, 235, 0.95)'); // Vivid Blue
        setLatestEquation('Quỳ Tím + OH⁻ ⟶ Chuyển sang MÀU XANH LAM (Bazơ)');
        if (soundEnabled) sound.playSuccessChime();
        addAiReactionResponse(
          isEn
            ? 'Litmus indicator turned vivid blue in alkaline NaOH solution (pH = 12.8)!'
            : 'Quỳ tím lập tức chuyển sang MÀU XANH LAM trong dung dịch kiềm NaOH (pH = 12.8)!'
        );
        return;
      }
    }

    // 11c. Acid (HCl / H2SO4 / HNO3) with Indicators
    if (chemicalId === 'hcl' || chemicalId === 'h2so4' || chemicalId === 'hno3') {
      const nextPh = 1.2;
      setPhValue(nextPh);
      if (history.includes('litmus')) {
        setLiquidColor('rgba(239, 68, 68, 0.95)'); // Vivid Red
        setLatestEquation('Quỳ Tím + H⁺ ⟶ Chuyển sang MÀU ĐỎ RỰC (Axit)');
        if (soundEnabled) sound.playSuccessChime();
        addAiReactionResponse(
          isEn
            ? 'Litmus indicator turned vivid red in acidic solution (pH = 1.2)!'
            : 'Quỳ tím lập tức chuyển sang MÀU ĐỎ RỰC trong dung dịch axit (pH = 1.2)!'
        );
        return;
      }
      if (history.includes('phenolphthalein')) {
        setLiquidColor('rgba(224, 242, 254, 0.35)'); // Colorless in acid
        addAiReactionResponse(
          isEn
            ? 'Phenolphthalein decolorized (colorless) in acidic solution (pH = 1.2).'
            : 'Phenolphthalein mất màu (không màu) trong môi trường axit (pH = 1.2).'
        );
        return;
      }
    }

    // 12. Indicators
    if (chemicalId === 'litmus') {
      const hasBase = history.includes('naoh') || history.includes('koh') || phValue > 7.5;
      const hasAcid = history.includes('hcl') || history.includes('h2so4') || history.includes('hno3') || phValue < 6.5;
      const col = hasAcid ? 'rgba(239, 68, 68, 0.95)' : hasBase ? 'rgba(37, 99, 235, 0.95)' : 'rgba(168, 85, 247, 0.90)';
      setLiquidColor(col);
      if (soundEnabled) sound.playSuccessChime();
      addAiReactionResponse(
        isEn
          ? `Litmus Indicator added: Turned ${hasAcid ? 'Red (Acidic)' : hasBase ? 'Blue (Basic)' : 'Purple (Neutral)'} in pH ${phValue.toFixed(1)}.`
          : `Đã thêm Quỳ tím: Dung dịch chuyển sang màu ${hasAcid ? 'ĐỎ RỰC (Môi trường Axit)' : hasBase ? 'XANH LAM (Môi trường Bazơ)' : 'TÍM (Nước cất trung tính)'} tương ứng với pH = ${phValue.toFixed(1)}.`
      );
      return;
    }

    if (chemicalId === 'phenolphthalein') {
      const isBase = history.includes('naoh') || history.includes('koh') || phValue >= 8.0;
      if (isBase) {
        setLiquidColor('rgba(236, 72, 153, 0.96)'); // Vivid Fuchsia Pink
        setLatestEquation('HIn (không màu) + OH⁻ ⟶ In⁻ (hồng cánh sen) + H₂O');
        if (soundEnabled) sound.playSuccessChime();
        addAiReactionResponse(
          isEn
            ? `Phenolphthalein turned intense fuchsia pink in basic environment (pH = ${phValue.toFixed(1)})!`
            : `Phenolphthalein lập tức bừng sáng màu HỒNG CÁNH SEN rực rỡ trong môi trường kiềm (pH = ${phValue.toFixed(1)})!`
        );
      } else {
        setLiquidColor('rgba(224, 242, 254, 0.35)');
        addAiReactionResponse(
          isEn
            ? `Phenolphthalein remains colorless in acidic/neutral solution (pH = ${phValue.toFixed(1)}). Add NaOH to watch it turn pink!`
            : `Phenolphthalein ở dạng không màu do dung dịch đang ở môi trường trung tính/axit (pH = ${phValue.toFixed(1)}). Hãy thêm kiềm NaOH để xem hiện tượng hóa hồng rực rỡ!`
        );
      }
      return;
    }

    // Default response for simple addition
    addAiReactionResponse(
      isEn
        ? `Added ${label} to beaker. Current temperature: ${temperature}°C, pH: ${phValue}.`
        : `Đã thêm ${label} vào cốc phản ứng. Nhiệt độ: ${temperature}°C, pH: ${phValue}.`
    );
  };

  const addAiReactionResponse = (message: string) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: `ai-rx-${Date.now()}`,
        sender: 'ai',
        text: message,
        timestamp: Date.now(),
      },
    ]);
  };

  // Send message to Socratic AI Tutor
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputQuestion.trim() || isAiLoading) return;

    const userText = inputQuestion.trim();
    setInputQuestion('');

    const newMsg: ChatMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: Date.now(),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setIsAiLoading(true);

    try {
      const context: SocraticTutorContext = {
        experimentId: 'advanced-research-workbench',
        experimentTitle: isEn ? 'Comprehensive Chemistry Research Lab' : 'Phòng Thí Nghiệm Nghiên Cứu Hóa Học LabVerse',
        currentStage: `Đang chứa: ${activeSolutionName}, ${addedChemicalHistory.join(', ')}. Nhiệt độ = ${temperature}°C, pH = ${phValue}`,
        telemetrySummary: `Nhiệt độ: ${temperature}°C, pH: ${phValue}, Thể tích: ${liquidVolumeMl} mL, Đèn Bunsen: ${isHeating ? 'Đang bật' : 'Tắt'}`,
        studentQuestion: userText,
        conversationHistory: chatMessages.slice(-6).map((m) => ({
          role: m.sender === 'ai' ? 'assistant' : 'user',
          content: m.text,
        })),
      };

      const response = await askSocraticTutor(context);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: response.message,
          timestamp: Date.now(),
        },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `At ${temperature}°C with pH ${phValue}, what changes in equilibrium or precipitation behavior do you predict if we add another reagent?`
            : `Ở điều kiện ${temperature}°C và pH = ${phValue}, theo em cân bằng hóa học sẽ dịch chuyển thế nào nếu chúng ta thêm một lượng bazơ vào?`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Toggle Bunsen Burner
  const handleToggleHeater = () => {
    setIsHeating((prev) => {
      const next = !prev;
      if (soundEnabled) {
        if (next) sound.playSuccessChime();
        else sound.playDropSound();
      }
      return next;
    });
  };

  // Reset experiment
  const handleReset = () => {
    setIsHeating(true);
    setTemperature(78);
    setPhValue(3.2);
    setLiquidVolumeMl(50);
    setLiquidColor('rgba(6, 182, 212, 0.88)');
    setActiveSolutionName('CuSO₄ (0.5M)');
    setHasPrecipitate(false);
    setPrecipitateName('');
    setHasSilverMirror(false);
    setGasInfo(null);
    setLatestEquation(null);
    setAddedChemicalHistory(['cuso4']);
    if (soundEnabled) sound.playSuccessChime();
  };

  return (
    <div className="w-full min-h-[92vh] bg-[#020713] text-slate-100 flex flex-col font-sans select-none overflow-hidden relative border border-cyan-500/30 shadow-2xl rounded-3xl">
      {/* Background ambient sci-fi laboratory light glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-gradient-to-tr from-cyan-600/15 via-blue-600/10 to-indigo-600/15 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute top-10 left-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* ========================================================
          TOP BAR (Header with Logo, Tabs, Language & Utilities)
          ======================================================== */}
      <header className="h-16 sm:h-20 border-b border-cyan-500/30 bg-[#06101e]/95 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between z-30 shrink-0">
        
        {/* Left Logo */}
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.7)]">
            <FlaskConical className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-black tracking-wider text-white flex items-center space-x-1 font-mono">
              <span>LAB</span>
              <span className="text-cyan-400">VERSE</span>
            </span>
            <span className="text-[11px] font-mono text-cyan-300 font-bold tracking-widest uppercase">
              {isEn ? 'Chemistry Research Studio' : 'Phòng Thí Nghiệm Nghiên Cứu'}
            </span>
          </div>
        </div>

        {/* Center Navigation Tabs (Large readable fonts) */}
        <nav className="hidden md:flex items-center space-x-2.5">
          <button
            onClick={() => setActiveTab('experiments')}
            className={`px-5 py-2.5 rounded-2xl text-sm font-black flex items-center space-x-2.5 transition-all ${
              activeTab === 'experiments'
                ? 'bg-[#09243d] text-cyan-300 border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-cyan-400" />
            <span>{isEn ? 'Experiments' : 'Thí Nghiệm'}</span>
          </button>

          <button
            onClick={() => setActiveTab('tools')}
            className={`px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center space-x-2.5 transition-all ${
              activeTab === 'tools'
                ? 'bg-[#09243d] text-cyan-300 border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>{isEn ? 'Tools' : 'Dụng Cụ'}</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center space-x-2.5 transition-all ${
              activeTab === 'reports'
                ? 'bg-[#09243d] text-cyan-300 border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{isEn ? 'Reports' : 'Báo Cáo'}</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center space-x-2.5 transition-all ${
              activeTab === 'profile'
                ? 'bg-[#09243d] text-cyan-300 border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{isEn ? 'Profile' : 'Cá Nhân'}</span>
          </button>
        </nav>

        {/* Right Utilities (Language switcher, Sound, Reset, Notifications, Avatar) */}
        <div className="flex items-center space-x-3">
          
          {/* Quick Bilingual Language Switcher (VI / EN) */}
          <button
            onClick={toggleLanguage}
            className="px-3.5 py-2 rounded-2xl bg-[#091b2e] border border-cyan-500/50 hover:border-cyan-400 text-cyan-300 font-mono font-black text-xs sm:text-sm flex items-center space-x-1.5 shadow-[0_0_12px_rgba(6,182,212,0.3)] hover:scale-105 transition-all"
            title="Chuyển đổi ngôn ngữ Tiếng Việt / English"
          >
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>{isEn ? '🇬🇧 EN' : '🇻🇳 VI'}</span>
          </button>

          {/* Quick Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 flex items-center justify-center transition-all"
            title={soundEnabled ? (isEn ? 'Mute audio' : 'Tắt âm thanh') : (isEn ? 'Unmute' : 'Bật âm thanh')}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-rose-400" />}
          </button>

          {/* Reset Workbench */}
          <button
            onClick={handleReset}
            className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 flex items-center justify-center transition-all"
            title={isEn ? 'Reset workbench' : 'Làm mới bàn thí nghiệm'}
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Help Question Icon */}
          <button
            className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 flex items-center justify-center transition-all"
            title={isEn ? 'Help & documentation' : 'Hướng dẫn sử dụng'}
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Notification Bell with Red Dot */}
          <button
            className="w-10 h-10 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 flex items-center justify-center transition-all relative"
            title={isEn ? 'Notifications' : 'Thông báo'}
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-[#06101e] animate-pulse" />
          </button>

          {/* User Profile Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 border border-slate-500/80 flex items-center justify-center text-slate-200 cursor-pointer hover:ring-2 hover:ring-cyan-400 transition-all shadow-md">
            <User className="w-5 h-5" />
          </div>

          {/* Classic View Switcher */}
          {onBackToClassic && (
            <button
              onClick={onBackToClassic}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-800/80 border border-slate-700 hover:bg-slate-700 transition-all hidden sm:block"
            >
              Classic
            </button>
          )}

        </div>
      </header>

      {/* ========================================================
          BODY CONTAINER: Left Rail + 3 Main Columns
          ======================================================== */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        
        {/* Leftmost Tool Rail Dock */}
        <aside className="w-16 shrink-0 border-r border-cyan-500/20 bg-[#040c17]/95 flex flex-col items-center py-5 justify-between">
          <div className="flex flex-col items-center space-y-4">
            <button
              onClick={() => setActiveSideNav('grid')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeSideNav === 'grid'
                  ? 'bg-cyan-950/90 border-2 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
              title={isEn ? 'All Reagents & Modules' : 'Kho hóa chất & module'}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveSideNav('flask')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeSideNav === 'flask'
                  ? 'bg-cyan-950/90 border-2 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
              title={isEn ? 'Lab Glassware & Apparatus' : 'Dụng cụ thí nghiệm'}
            >
              <FlaskConical className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveSideNav('wrench')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeSideNav === 'wrench'
                  ? 'bg-cyan-950/90 border-2 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
              title={isEn ? 'Sensor & Analytical Tools' : 'Công cụ đo lường & cảm biến'}
            >
              <Wrench className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveSideNav('file')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeSideNav === 'file'
                  ? 'bg-cyan-950/90 border-2 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
              title={isEn ? 'Lab Notebook & Telemetry Log' : 'Sổ tay thực nghiệm & Báo cáo'}
            >
              <FileText className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveSideNav('user')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeSideNav === 'user'
                  ? 'bg-cyan-950/90 border-2 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
              title={isEn ? 'Researcher Profile' : 'Hồ sơ nhà nghiên cứu'}
            >
              <User className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <button
              className="w-10 h-10 rounded-2xl text-slate-500 hover:text-cyan-400 transition-colors flex items-center justify-center"
              title={isEn ? 'Maximize' : 'Mở rộng'}
            >
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
        </aside>

        {/* Main 3-Column Content Workspace */}
        <main className="flex-1 p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 overflow-y-auto no-scrollbar">
          
          {/* ========================================================
              COLUMN 1 (Left): CHEMICAL REAGENTS RACK (Senior Chemist)
              ======================================================== */}
          <section className="lg:col-span-3 bg-[#061220]/90 backdrop-blur-xl rounded-3xl border-2 border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.18)] p-4 sm:p-5 flex flex-col justify-between overflow-y-auto no-scrollbar">
            <div className="space-y-5">
              
              {/* --- 1. ACIDS (Axit vô cơ & hữu cơ mạnh) --- */}
              <div>
                <div className="text-sm font-black tracking-wider text-rose-300 uppercase font-mono mb-2.5 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
                  <span>{isEn ? 'ACIDS' : 'AXIT (ACIDS)'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'hcl', label: 'HCl', sub: '1.0M' },
                    { id: 'h2so4', label: 'H₂SO₄', sub: '1.0M' },
                    { id: 'hno3', label: 'HNO₃', sub: '1.0M' },
                  ].map((acid) => (
                    <button
                      key={acid.id}
                      onClick={() => handleAddChemical(acid.id, acid.label)}
                      className="group relative p-3 rounded-2xl bg-gradient-to-b from-[#3d121b]/95 to-[#240911]/95 border border-rose-500/60 hover:border-rose-400 hover:shadow-[0_0_20px_rgba(244,63,94,0.45)] transition-all flex flex-col items-center justify-center active:scale-95"
                    >
                      <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        <FlaskConical className="w-5 h-5 text-rose-400 fill-rose-500/40" />
                      </div>
                      <span className="text-sm font-black text-rose-100 font-mono">{acid.label}</span>
                      <span className="text-[10px] font-mono text-rose-300 opacity-80">{acid.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* --- 2. BASES (Bazơ & Dung dịch kiềm) --- */}
              <div>
                <div className="text-sm font-black tracking-wider text-sky-300 uppercase font-mono mb-2.5 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                  <span>{isEn ? 'BASES' : 'BAZƠ & KIỀM (BASES)'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'naoh', label: 'NaOH', sub: '1.0M' },
                    { id: 'koh', label: 'KOH', sub: '1.0M' },
                    { id: 'caoh2', label: 'Ca(OH)₂', sub: 'Bão hòa' },
                  ].map((base) => (
                    <button
                      key={base.id}
                      onClick={() => handleAddChemical(base.id, base.label)}
                      className="group relative p-3 rounded-2xl bg-gradient-to-b from-[#0c2647]/95 to-[#07182e]/95 border border-sky-500/60 hover:border-sky-400 hover:shadow-[0_0_20px_rgba(56,189,248,0.45)] transition-all flex flex-col items-center justify-center active:scale-95"
                    >
                      <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/50 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        <Droplet className="w-5 h-5 text-sky-400 fill-sky-400/50" />
                      </div>
                      <span className="text-sm font-black text-sky-100 font-mono">{base.label}</span>
                      <span className="text-[10px] font-mono text-sky-300 opacity-80">{base.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* --- 3. SALTS & OXIDIZERS (Muối & Chất oxi hóa) --- */}
              <div>
                <div className="text-sm font-black tracking-wider text-emerald-300 uppercase font-mono mb-2.5 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <span>{isEn ? 'SALTS & OXIDIZERS' : 'MUỐI & OXI HÓA (SALTS)'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'cuso4', label: 'CuSO₄', sub: '0.5M' },
                    { id: 'bacl2', label: 'BaCl₂', sub: '0.5M' },
                    { id: 'nacl', label: 'NaCl', sub: '1.0M' },
                    { id: 'agno3', label: 'AgNO₃', sub: '0.1M' },
                    { id: 'fecl3', label: 'FeCl₃', sub: '0.5M' },
                    { id: 'kmno4', label: 'KMnO₄', sub: '0.05M' },
                  ].map((salt) => (
                    <button
                      key={salt.id}
                      onClick={() => handleAddChemical(salt.id, salt.label)}
                      className="group relative p-2.5 rounded-2xl bg-gradient-to-b from-[#073629]/95 to-[#042219]/95 border border-emerald-500/60 hover:border-emerald-400 hover:shadow-[0_0_20px_rgba(52,211,153,0.45)] transition-all flex flex-col items-center justify-center active:scale-95"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                      </div>
                      <span className="text-xs font-black text-emerald-100 font-mono">{salt.label}</span>
                      <span className="text-[10px] font-mono text-emerald-300 opacity-80">{salt.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* --- 4. METALS & SOLIDS (Kim loại & Rắn) --- */}
              <div>
                <div className="text-sm font-black tracking-wider text-amber-300 uppercase font-mono mb-2.5 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                  <span>{isEn ? 'METALS & SOLIDS' : 'KIM LOẠI & RẮN (METALS)'}</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { id: 'solid_na', sym: 'Na', color: 'from-slate-700 to-slate-800 text-slate-200 border-slate-400/70' },
                    { id: 'solid_fe', sym: 'Fe', color: 'from-slate-800 to-zinc-900 text-zinc-200 border-zinc-500/70' },
                    { id: 'solid_zn', sym: 'Zn', color: 'from-slate-700 to-slate-800 text-slate-200 border-slate-400/70' },
                    { id: 'solid_cu', sym: 'Cu', color: 'from-amber-600 to-amber-700 text-amber-100 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)]' },
                    { id: 'solid_al', sym: 'Al', color: 'from-slate-700 to-slate-800 text-slate-200 border-slate-400/70' },
                  ].map((metal) => (
                    <button
                      key={metal.id}
                      onClick={() => handleAddChemical(metal.id, metal.sym)}
                      className={`p-2.5 rounded-2xl bg-gradient-to-b ${metal.color} border-2 hover:scale-105 transition-all flex flex-col items-center justify-center active:scale-95 shadow-md`}
                    >
                      <span className="text-sm sm:text-base font-black font-mono">{metal.sym}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* --- 5. INDICATORS & SPECIAL REAGENTS --- */}
              <div>
                <div className="text-sm font-black tracking-wider text-purple-300 uppercase font-mono mb-2.5 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc]" />
                  <span>{isEn ? 'INDICATORS & REAGENTS' : 'CHỈ THỊ & THUỐC THỬ'}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handleAddChemical('litmus', 'Litmus')}
                    className="group relative p-3 rounded-2xl bg-gradient-to-b from-[#2e1242]/95 to-[#1c0829]/95 border border-purple-500/60 hover:border-purple-400 hover:shadow-[0_0_20px_rgba(192,132,252,0.45)] transition-all flex flex-col items-center justify-center active:scale-95"
                  >
                    <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                      <FlaskConical className="w-5 h-5 text-purple-400 fill-purple-400/40" />
                    </div>
                    <span className="text-sm font-black text-purple-100 font-mono tracking-tight">{isEn ? 'Litmus' : 'Quỳ Tím'}</span>
                  </button>

                  <button
                    onClick={() => handleAddChemical('phenolphthalein', 'Phenolphthalein')}
                    className="group relative p-3 rounded-2xl bg-gradient-to-b from-[#3d1136]/95 to-[#24081f]/95 border border-fuchsia-500/60 hover:border-fuchsia-400 hover:shadow-[0_0_20px_rgba(232,121,249,0.45)] transition-all flex flex-col items-center justify-center active:scale-95"
                  >
                    <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/50 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                      <FlaskConical className="w-5 h-5 text-fuchsia-400 fill-fuchsia-400/40" />
                    </div>
                    <span className="text-xs font-black text-fuchsia-100 font-mono tracking-tight truncate w-full text-center">
                      Phenolphthalein
                    </span>
                  </button>

                  <button
                    onClick={() => handleAddChemical('h2o2', 'H₂O₂')}
                    className="group relative p-2.5 rounded-2xl bg-gradient-to-b from-[#0e2a47]/95 to-[#07192c]/95 border border-cyan-500/60 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.45)] transition-all flex items-center justify-center space-x-2 active:scale-95"
                  >
                    <Droplet className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-black text-cyan-100 font-mono">{isEn ? 'H₂O₂ (Peroxide)' : 'H₂O₂ (Oxi Già)'}</span>
                  </button>

                  <button
                    onClick={() => handleAddChemical('glucose', 'Glucose')}
                    className="group relative p-2.5 rounded-2xl bg-gradient-to-b from-[#332208]/95 to-[#1c1204]/95 border border-amber-500/60 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.45)] transition-all flex items-center justify-center space-x-2 active:scale-95"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-black text-amber-100 font-mono">{isEn ? 'Glucose (Tollens)' : 'Glucozơ (Tráng Bạc)'}</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Cabinet Footer Status */}
            <div className="pt-4 mt-4 border-t border-cyan-500/30 flex items-center justify-between text-xs text-slate-300 font-mono">
              <span className="font-semibold">{isEn ? 'Added:' : 'Đã nạp:'} {addedChemicalHistory.length} {isEn ? 'reagents' : 'chất'}</span>
              <button
                onClick={handleReset}
                className="text-cyan-400 hover:underline hover:text-cyan-300 font-black text-sm"
              >
                {isEn ? 'Reset All' : 'Làm Mới Cốc'}
              </button>
            </div>
          </section>

          {/* ========================================================
              COLUMN 2 (Center): INTERACTIVE BENCH STAGE (RIG & BEAKER)
              ======================================================== */}
          <section className="lg:col-span-5 bg-[#050f1d]/95 backdrop-blur-xl rounded-3xl border-2 border-cyan-500/40 shadow-[0_0_35px_rgba(6,182,212,0.22)] flex flex-col justify-between p-4 sm:p-5 relative overflow-hidden min-h-[580px]">
            
            {/* Top Stage Bar: Title & Flame Control */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/90 px-3 py-1 rounded-full border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]">
                  {isEn ? 'Laboratory Bench' : 'Bàn Thực Nghiệm'}
                </span>
                <span className="text-sm font-black text-white font-mono">
                  {activeSolutionName}
                </span>
              </div>

              {/* Heater Control Button (Large and prominent) */}
              <button
                onClick={handleToggleHeater}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shadow-lg active:scale-95 ${
                  isHeating
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.6)]'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:text-white'
                }`}
              >
                <Flame className={`w-4 h-4 ${isHeating ? 'animate-bounce text-slate-950' : 'text-slate-400'}`} />
                <span>{isHeating ? (isEn ? 'Bunsen Burner: ACTIVE' : 'Đèn Bunsen: ĐANG CHÁY') : (isEn ? 'Bunsen: OFF' : 'Đèn Bunsen: ĐÃ TẮT')}</span>
              </button>
            </div>

            {/* Active Chemical Equation Banner (If a reaction just occurred) */}
            {latestEquation && (
              <div className="relative z-15 mt-2 p-2.5 rounded-2xl bg-[#091f36]/90 border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] flex items-center justify-between text-xs sm:text-sm font-mono text-cyan-200 animate-fade-in-down">
                <span className="font-bold flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  <span>⚡ {latestEquation}</span>
                </span>
                <button
                  onClick={() => setLatestEquation(null)}
                  className="text-slate-400 hover:text-white text-xs font-bold ml-2"
                >
                  ✕
                </button>
              </div>
            )}

            {/* --- CENTRAL RIG ASSEMBLY (TRIPOD + BUNSEN + BEAKER + SENSORS) --- */}
            <div className="relative flex-1 flex flex-col items-center justify-center my-4">
              
              {/* Steams & Bubbles Rising Above Beaker */}
              {isHeating && (
                <div className="absolute -top-14 left-1/2 -translate-x-1/2 w-48 h-28 flex items-center justify-center pointer-events-none z-20">
                  <div className="w-20 h-20 rounded-full bg-cyan-200/25 blur-xl animate-smoke-puff" />
                  <div className="w-16 h-16 rounded-full bg-white/20 blur-lg animate-smoke-puff delay-300 -ml-5" />
                </div>
              )}

              {/* Gas Emission Notice */}
              {gasInfo && (
                <div 
                  className="absolute -top-20 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-slate-950/95 border-2 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.6)] flex items-center space-x-2 animate-bounce"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span className="text-xs sm:text-sm font-mono font-black text-amber-300">
                    {gasInfo.formula} ({gasInfo.name})
                  </span>
                </div>
              )}

              {/* ========================================================
                  BEAKER CONTAINER WITH INSERTED PROBES (pH & THERMOMETER)
                  ======================================================== */}
              <div className="relative z-10 w-52 h-60 flex justify-center items-end">
                
                {/* 1. DIGITAL pH METER INSERTED SLANTED FROM LEFT (Larger LCD Display) */}
                <div className="absolute -top-12 left-2 w-14 h-48 z-30 transform -rotate-12 pointer-events-none origin-bottom">
                  <div className="w-full h-38 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-[#10b981] via-[#059669] to-[#047857] border-2 border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.6)] p-1.5 flex flex-col items-center justify-between">
                    <span className="text-xs font-mono font-black text-emerald-950 tracking-tight">DIGITAL pH</span>
                    {/* LCD Screen with large readable numbers */}
                    <div className="w-full py-1.5 px-1 rounded-lg bg-slate-950 border border-emerald-400/80 shadow-inner flex flex-col items-center justify-center">
                      <span className="text-base sm:text-lg font-mono font-black text-cyan-300 tracking-tight leading-none drop-shadow-[0_0_8px_#22d3ee]">
                        {phValue.toFixed(1)}
                      </span>
                    </div>
                    {/* Sensor label */}
                    <span className="text-[10px] font-mono font-bold text-emerald-950 uppercase">ELECTRODE</span>
                  </div>
                  {/* Glass Bulb Tip */}
                  <div className="w-5 h-10 mx-auto bg-gradient-to-b from-slate-200/80 to-cyan-300/60 rounded-b-full border border-cyan-400 shadow-[0_0_10px_#38bdf8]" />
                </div>

                {/* 2. GLASS THERMOMETER INSERTED SLANTED FROM RIGHT WITH 78°C CALLOUT */}
                <div className="absolute -top-12 right-3 w-6 h-48 z-30 transform rotate-12 pointer-events-none origin-bottom">
                  {/* Thermometer Stem */}
                  <div className="w-4 h-38 mx-auto rounded-t-full bg-gradient-to-r from-white/70 via-slate-200/60 to-white/70 border border-slate-300 shadow-md relative overflow-hidden flex flex-col justify-end items-center pb-1">
                    {/* Red mercury column */}
                    <div 
                      className="w-1.5 bg-rose-500 rounded-t shadow-[0_0_8px_#f43f5e] transition-all duration-700"
                      style={{ height: `${Math.min(95, (temperature / 100) * 85)}%` }}
                    />
                  </div>
                  {/* Red Mercury Bulb */}
                  <div className="w-6 h-6 -mt-1 mx-auto rounded-full bg-rose-600 border border-rose-300 shadow-[0_0_12px_#f43f5e]" />
                </div>

                {/* 78°C Floating Badge (Larger, High Contrast) */}
                <div className="absolute -top-4 right-[-36px] z-40 bg-[#06182c]/95 border-2 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.6)] px-3 py-1.5 rounded-full flex items-center space-x-1.5">
                  <Thermometer className="w-4 h-4 text-rose-400" />
                  <span className="text-sm sm:text-base font-mono font-black text-cyan-300">
                    {temperature}°C
                  </span>
                </div>

                {/* 3. BOROSILICATE GLASS BEAKER */}
                <div
                  className="w-48 h-52 rounded-b-3xl border-2 border-cyan-400/70 bg-gradient-to-b from-white/10 via-slate-900/15 to-slate-950/45 backdrop-blur-[2px] relative overflow-hidden flex flex-col justify-end"
                  style={{
                    boxShadow: 'inset 0 0 30px rgba(6,182,212,0.3), 0 20px 40px rgba(0,0,0,0.8)',
                  }}
                >
                  {/* Spout */}
                  <div className="absolute -top-1 -left-1 w-4 h-3 bg-transparent border-t-2 border-l-2 border-cyan-400/70 rounded-tl-md" />

                  {/* Volume Graduation Markings (Larger readable text) */}
                  <div className="absolute right-1.5 top-6 bottom-6 w-8 flex flex-col justify-between pointer-events-none z-20 text-[10px] font-mono font-bold text-cyan-200 pr-1 text-right">
                    <span className="border-b border-cyan-400/60">200mL</span>
                    <span className="border-b border-cyan-400/60">150mL</span>
                    <span className="border-b border-cyan-400/60">100mL</span>
                    <span className="border-b border-cyan-400/60">50mL</span>
                  </div>

                  {/* Silver Mirror Coating (Tollens) */}
                  {hasSilverMirror && (
                    <div className="absolute inset-0 z-25 bg-gradient-to-tr from-slate-200 via-white to-slate-300 opacity-95 border-4 border-slate-100 flex items-center justify-center pointer-events-none animate-fade-in shadow-[inset_0_0_30px_rgba(255,255,255,0.9)]">
                      <div className="text-center p-2">
                        <Sparkles className="w-8 h-8 text-amber-500 mx-auto animate-pulse" />
                        <span className="text-xs font-black uppercase text-slate-950 tracking-wider">
                          {isEn ? 'Silver Mirror Ag↓' : 'Gương Bạc Ag↓'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* GLOWING LIQUID COLUMN */}
                  <div
                    className="relative w-full transition-all duration-700 ease-out flex flex-col justify-end overflow-hidden"
                    style={{
                      height: `${Math.min(85, Math.max(25, (liquidVolumeMl / 250) * 85 + 25))}%`,
                      backgroundColor: liquidColor,
                      backgroundImage:
                        'radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.4) 0%, transparent 65%), linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 70%)',
                      boxShadow: 'inset 0 4px 20px rgba(255,255,255,0.65), inset 0 -8px 24px rgba(0,0,0,0.6), 0 0 40px rgba(6,182,212,0.5)',
                    }}
                  >
                    {/* Liquid Top Meniscus Line */}
                    <div className="absolute top-0 left-0 right-0 h-3.5 bg-gradient-to-r from-transparent via-cyan-100 to-transparent border-t-2 border-cyan-200 shadow-[0_0_20px_rgba(34,211,238,1)] transform -translate-y-1/2 pointer-events-none z-20" />

                    {/* Precipitate settling if any */}
                    {hasPrecipitate && (
                      <div 
                        className="absolute bottom-0 inset-x-2 h-9 rounded-b-2xl border-t border-white/60 flex items-center justify-center shadow-lg z-25"
                        style={{ backgroundColor: precipitateColor }}
                      >
                        <span className="text-[11px] font-black text-slate-950 truncate px-2 font-mono">
                          {precipitateName}
                        </span>
                      </div>
                    )}

                    {/* Effervescent Rising Bubbles */}
                    {isHeating && (
                      <>
                        <div className="absolute bottom-2 left-6 w-3 h-3 rounded-full bg-white/95 border border-cyan-200 animate-bubble-rise" style={{ animationDuration: '0.9s' }} />
                        <div className="absolute bottom-1 left-18 w-4 h-4 rounded-full bg-white/95 border border-cyan-200 animate-bubble-rise" style={{ animationDuration: '0.7s', animationDelay: '0.2s' }} />
                        <div className="absolute bottom-3 left-28 w-2.5 h-2.5 rounded-full bg-white/95 border border-cyan-200 animate-bubble-rise" style={{ animationDuration: '1.1s', animationDelay: '0.4s' }} />
                        <div className="absolute bottom-2 left-36 w-3.5 h-3.5 rounded-full bg-white/95 border border-cyan-200 animate-bubble-rise" style={{ animationDuration: '0.8s', animationDelay: '0.1s' }} />
                      </>
                    )}
                  </div>
                </div>

              </div>

              {/* ========================================================
                  WIRE GAUZE + METALLIC TRIPOD STAND + BUNSEN BURNER
                  ======================================================== */}
              <div className="relative w-72 flex flex-col items-center -mt-1 z-0">
                
                {/* 1. Wire Gauze with Ceramic Center (Lưới Amiăng) */}
                <div className="w-52 h-2.5 rounded-full bg-slate-300 border border-slate-400 shadow-md flex items-center justify-center z-10">
                  <div className="w-28 h-2 rounded-full bg-slate-100 border border-slate-300 shadow-inner" />
                </div>

                {/* 2. Bunsen Flame Active */}
                {isHeating && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-10">
                    <div className="w-9 h-18 rounded-full bg-gradient-to-t from-blue-700 via-cyan-400 to-sky-100 blur-[1px] animate-pulse shadow-[0_0_40px_rgba(6,182,212,0.95)] flex items-end justify-center">
                      <div className="w-4 h-9 rounded-full bg-cyan-100 shadow-[0_0_18px_#ffffff] mb-1" />
                    </div>
                  </div>
                )}

                {/* 3. TRIPOD STAND VECTOR GRAPHICS */}
                <svg className="w-72 h-36 text-slate-400" viewBox="0 0 240 120" fill="none">
                  <ellipse cx="120" cy="8" rx="76" ry="7" stroke="#475569" strokeWidth="4.5" fill="#1e293b" />
                  <ellipse cx="120" cy="8" rx="70" ry="5" stroke="#334155" strokeWidth="2" fill="none" />
                  <line x1="58" y1="12" x2="26" y2="116" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" />
                  <line x1="58" y1="12" x2="26" y2="116" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="21" y="113" width="11" height="6" rx="2" fill="#0f172a" stroke="#334155" />
                  <line x1="120" y1="12" x2="120" y2="112" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                  <rect x="115" y="109" width="10" height="6" rx="2" fill="#0f172a" stroke="#1e293b" />
                  <line x1="182" y1="12" x2="214" y2="116" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" />
                  <line x1="182" y1="12" x2="214" y2="116" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="209" y="113" width="11" height="6" rx="2" fill="#0f172a" stroke="#334155" />
                  <line x1="45" y1="65" x2="195" y2="65" stroke="#334155" strokeWidth="2.5" />
                </svg>

                {/* 4. Bunsen Burner Body */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <div className="w-4.5 h-16 bg-gradient-to-r from-slate-500 via-slate-300 to-slate-600 rounded-t border border-slate-400 shadow-md" />
                  <div className="w-6 h-3 bg-slate-800 rounded-sm border border-slate-600" />
                  <div className="w-18 h-4.5 bg-gradient-to-b from-slate-700 to-slate-900 rounded-t-lg rounded-b-sm border border-slate-600 shadow-xl flex items-center justify-center">
                    <span className="text-[8px] font-mono font-bold text-cyan-400 tracking-wider">BUNSEN 2026</span>
                  </div>
                </div>

              </div>

            </div>

            {/* ========================================================
                STEP CHECKLIST BANNER (Bottom of Central Column, Large font)
                ======================================================== */}
            <div className="bg-[#06182c]/95 backdrop-blur-xl border-2 border-cyan-400/50 rounded-2xl p-3.5 sm:p-4 shadow-[0_0_25px_rgba(6,182,212,0.2)] z-20">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                {steps.map((st) => (
                  <div key={st.id} className="flex items-center space-x-2.5 text-slate-100 font-semibold">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/25 text-cyan-300 border border-cyan-400 flex items-center justify-center text-xs font-black shrink-0">
                      {st.id}
                    </span>
                    <span className="truncate flex-1 font-medium">{isEn ? st.titleEn : st.titleVi}</span>
                    <Check className="w-4 h-4 text-cyan-400 shrink-0 stroke-[3]" />
                  </div>
                ))}
              </div>
            </div>

          </section>

          {/* ========================================================
              COLUMN 3 (Right): AI LAB TUTOR CHAT PANEL (Readable font)
              ======================================================== */}
          <section className="lg:col-span-4 bg-[#061220]/90 backdrop-blur-xl rounded-3xl border-2 border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.18)] flex flex-col justify-between overflow-hidden">
            
            {/* Header: AI LAB TUTOR */}
            <div className="p-4 border-b border-cyan-500/30 flex items-center justify-between bg-[#081728]/80">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h3 className="text-sm sm:text-base font-black text-white font-mono tracking-wider uppercase flex items-center space-x-2">
                  <span>AI LAB TUTOR</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-400/40">24/7</span>
                </h3>
              </div>

              <div className="flex items-center space-x-1.5 text-slate-400">
                <button className="p-1.5 rounded-lg hover:text-white transition-colors" title={isEn ? 'Options' : 'Tùy chọn'}>
                  <MoreHorizontal className="w-5 h-5" />
                </button>
                <button className="p-1.5 rounded-lg hover:text-white transition-colors" title={isEn ? 'Close' : 'Đóng'}>
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Messages Stream (Large, comfortable font size text-sm/text-base) */}
            <div className="flex-1 p-4 space-y-3.5 overflow-y-auto no-scrollbar text-sm sm:text-base">
              {chatMessages.map((msg) => {
                const isAi = msg.sender === 'ai';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start space-x-3 ${isAi ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAi && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 font-bold shrink-0 shadow-md">
                        <Bot className="w-5 h-5 text-slate-950" />
                      </div>
                    )}

                    <div
                      className={`max-w-[86%] rounded-2xl px-4 py-3 leading-relaxed shadow-lg ${
                        isAi
                          ? 'bg-[#091e33] text-slate-100 border border-cyan-500/40 text-sm sm:text-[15px]'
                          : 'bg-[#122e4c] text-cyan-100 border border-cyan-400/50 text-sm sm:text-[15px]'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>

                    {!isAi && (
                      <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300 shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isAiLoading && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 font-bold shrink-0 animate-pulse">
                    <Bot className="w-5 h-5 text-slate-950" />
                  </div>
                  <div className="bg-[#091e33] text-cyan-300 border border-cyan-500/40 rounded-2xl px-4 py-2.5 flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-150" />
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-300" />
                    <span className="text-xs sm:text-sm font-mono ml-1">{isEn ? 'AI analyzing reaction...' : 'AI đang phân tích hiện tượng...'}</span>
                  </div>
                </div>
              )}

              <div ref={chatScrollRef} />
            </div>

            {/* Quick Socratic Prompt Suggestions */}
            <div className="px-4 py-2 bg-[#061424] border-t border-cyan-500/20 flex items-center space-x-2 overflow-x-auto no-scrollbar">
              {[
                isEn ? 'Why does pH drop?' : 'Vì sao pH lại giảm?',
                isEn ? 'What is the precipitate?' : 'Kết tủa vừa tạo là chất gì?',
                isEn ? 'Predict next step' : 'Gợi ý bước kế tiếp',
              ].map((suggestion, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setInputQuestion(suggestion);
                  }}
                  className="px-3 py-1 rounded-full bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-xs whitespace-nowrap transition-all"
                >
                  💡 {suggestion}
                </button>
              ))}
            </div>

            {/* Chat Input Field & Send Button (Prominent & Easy to type) */}
            <form onSubmit={handleSendMessage} className="p-3.5 border-t border-cyan-500/30 bg-[#081728]/90">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputQuestion}
                  onChange={(e) => setInputQuestion(e.target.value)}
                  placeholder={isEn ? 'Type your chemical question...' : 'Đặt câu hỏi cho Gia sư AI...'}
                  className="w-full bg-[#040c17] text-slate-100 placeholder-slate-400 rounded-full pl-5 pr-14 py-3 text-sm sm:text-base border-2 border-cyan-500/40 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/40 shadow-inner"
                />
                <button
                  type="submit"
                  disabled={isAiLoading || !inputQuestion.trim()}
                  className="absolute right-2 w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 shadow-[0_0_15px_rgba(6,182,212,0.6)]"
                >
                  <Send className="w-4 h-4 text-slate-950 fill-slate-950" />
                </button>
              </div>
            </form>

          </section>

        </main>
      </div>
    </div>
  );
};
