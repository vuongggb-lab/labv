// src/data/chemistryDB.ts
// Cơ sở dữ liệu Hóa chất & Ma trận Phản ứng chuẩn GDPT 2018 (Danh pháp IUPAC)
import { CHEMICAL_INVENTORY } from './virtualLabData';

export type ChemState = 'solid' | 'liquid' | 'gas' | 'indicator';
export type SolidForm = 'bột' | 'viên' | 'lá/thanh';

export interface ChemDefinition {
  id: string;
  formula: string;
  iupacName: string;
  state: ChemState;
  colorHex: string;
  opacity: number;
  molarMass: number; // g/mol
  density: number; // g/mL
  defaultPh: number;
  isConcentrated?: boolean;
  hazardNote?: string;
  description: string;
}

export interface ReactionRule {
  id: string;
  reactantIds: string[]; // IDs required
  requiresHeat?: boolean;
  products: string[];
  equation: string;
  ionicEquation?: string;
  visualEffects: {
    gasBubbles?: boolean;
    gasColorHex?: string;
    gasName?: string;
    liquidColorHex?: string;
    precipitateColorHex?: string;
    precipitateName?: string;
    exothermicTempDelta?: number; // °C increase
    sodiumFlameEffect?: boolean;
  };
  explanation: string;
}

export const CORE_CHEMISTRY_DB: ChemDefinition[] = [
  // Kim loại (Chất rắn)
  {
    id: 'na',
    formula: 'Na',
    iupacName: 'Sodium',
    state: 'solid',
    colorHex: '#cbd5e1',
    opacity: 1,
    molarMass: 22.99,
    density: 0.97,
    defaultPh: 7,
    hazardNote: 'Phản ứng mãnh liệt với nước, tỏa nhiệt mạnh và có thể gây nổ nếu lượng > 5g.',
    description: 'Kim loại kiềm mềm, màu trắng bạc, phản ứng rất mạnh với nước giải phóng khí Hydrogen.',
  },
  {
    id: 'fe',
    formula: 'Fe',
    iupacName: 'Iron',
    state: 'solid',
    colorHex: '#64748b',
    opacity: 1,
    molarMass: 55.85,
    density: 7.87,
    defaultPh: 7,
    description: 'Kim loại chuyển tiếp màu xám trắng, có tính nhiễm từ, đẩy được Copper ra khỏi dung dịch muối.',
  },
  {
    id: 'cu',
    formula: 'Cu',
    iupacName: 'Copper',
    state: 'solid',
    colorHex: '#d97706',
    opacity: 1,
    molarMass: 63.55,
    density: 8.96,
    defaultPh: 7,
    description: 'Kim loại màu đỏ cam, không tác dụng với HCl hay H₂SO₄ loãng nhưng tan trong H₂SO₄ đặc nóng.',
  },
  {
    id: 'zn',
    formula: 'Zn',
    iupacName: 'Zinc',
    state: 'solid',
    colorHex: '#94a3b8',
    opacity: 1,
    molarMass: 65.38,
    density: 7.14,
    defaultPh: 7,
    description: 'Kim loại màu trắng xanh, hoạt động mạnh hơn Iron, dễ tan trong dung dịch acid giải phóng H₂.',
  },

  // Dung dịch Acid
  {
    id: 'hcl',
    formula: 'HCl',
    iupacName: 'Hydrochloric acid',
    state: 'liquid',
    colorHex: '#e0f2fe',
    opacity: 0.35,
    molarMass: 36.46,
    density: 1.02,
    defaultPh: 1.0,
    hazardNote: 'Acid ăn mòn mạnh, tránh tiếp xúc trực tiếp.',
    description: 'Acid mạnh không màu, làm quỳ tím hóa đỏ, tạo kết tủa trắng AgCl với AgNO₃.',
  },
  {
    id: 'h2so4_dilute',
    formula: 'H₂SO₄ (loãng)',
    iupacName: 'Sulfuric acid loãng',
    state: 'liquid',
    colorHex: '#e0f2fe',
    opacity: 0.35,
    molarMass: 98.08,
    density: 1.06,
    defaultPh: 0.8,
    hazardNote: 'Acid ăn mòn, tác dụng với kim loại đứng trước H giải phóng khí H₂.',
    description: 'Dung dịch Sulfuric acid loãng, tạo kết tủa trắng BaSO₄ không tan khi gặp ion Ba²⁺.',
  },
  {
    id: 'h2so4_conc',
    formula: 'H₂SO₄ (đặc)',
    iupacName: 'Sulfuric acid đặc',
    state: 'liquid',
    colorHex: '#fef3c7',
    opacity: 0.55,
    molarMass: 98.08,
    density: 1.84,
    defaultPh: 0.1,
    isConcentrated: true,
    hazardNote: 'CỰC KỲ NGUY HIỂM: Không bao giờ rót nước vào H₂SO₄ đặc! Tỏa nhiệt gây bắn acid.',
    description: 'Acid đặc sánh, tính háo nước và oxi hóa mạnh, hòa tan được Copper khi đun nóng.',
  },

  // Dung dịch Base
  {
    id: 'naoh',
    formula: 'NaOH',
    iupacName: 'Sodium hydroxide',
    state: 'liquid',
    colorHex: '#ecfeff',
    opacity: 0.35,
    molarMass: 40.0,
    density: 1.04,
    defaultPh: 13.5,
    hazardNote: 'Kiềm ăn mòn da và mắt.',
    description: 'Base mạnh làm phenolphthalein hóa hồng cánh sen, quỳ tím hóa xanh.',
  },
  {
    id: 'baoh2',
    formula: 'Ba(OH)₂',
    iupacName: 'Barium hydroxide',
    state: 'liquid',
    colorHex: '#ecfeff',
    opacity: 0.35,
    molarMass: 171.34,
    density: 1.03,
    defaultPh: 13.0,
    description: 'Dung dịch kiềm mạnh, nhận biết ion SO₄²⁻ tạo kết tủa trắng BaSO₄.',
  },

  // Dung dịch Muối
  {
    id: 'cuso4',
    formula: 'CuSO₄',
    iupacName: 'Copper(II) sulfate',
    state: 'liquid',
    colorHex: '#0284c7',
    opacity: 0.68,
    molarMass: 159.61,
    density: 1.08,
    defaultPh: 5.5,
    description: 'Dung dịch muối màu xanh lam đặc trưng của ion Cu²⁺.',
  },
  {
    id: 'agno3',
    formula: 'AgNO₃',
    iupacName: 'Silver nitratee',
    state: 'liquid',
    colorHex: '#f1f5f9',
    opacity: 0.3,
    molarMass: 169.87,
    density: 1.05,
    defaultPh: 6.0,
    description: 'Thuốc thử nhận biết ion halide (Cl⁻ tạo kết tủa trắng AgCl).',
  },
  {
    id: 'na2co3',
    formula: 'Na₂CO₃',
    iupacName: 'Sodium carbonate',
    state: 'liquid',
    colorHex: '#f8fafc',
    opacity: 0.32,
    molarMass: 105.99,
    density: 1.05,
    defaultPh: 11.2,
    description: 'Dung dịch muối có môi trường kiềm nhẹ, sủi bọt khí CO₂ khi gặp acid.',
  },

  // Dung môi
  {
    id: 'h2o',
    formula: 'H₂O',
    iupacName: 'Nước cất (Water)',
    state: 'liquid',
    colorHex: '#bae6fd',
    opacity: 0.3,
    molarMass: 18.015,
    density: 1.0,
    defaultPh: 7.0,
    description: 'Dung môi tinh khiết trung tính (pH = 7.0).',
  },

  // Chất chỉ thị
  {
    id: 'phenolphthalein',
    formula: 'Phenolphthalein',
    iupacName: 'Chỉ thị Phenolphthalein',
    state: 'indicator',
    colorHex: '#f8fafc',
    opacity: 0.25,
    molarMass: 318.32,
    density: 1.0,
    defaultPh: 7.0,
    description: 'Không màu ở pH < 8.2; chuyển màu hồng cánh sen khi pH > 8.2 (môi trường kiềm).',
  },
  {
    id: 'litmus',
    formula: 'Quỳ tím',
    iupacName: 'Chỉ thị Quỳ tím (Litmus)',
    state: 'indicator',
    colorHex: '#7c3aed',
    opacity: 0.65,
    molarMass: 1,
    density: 1.0,
    defaultPh: 7.0,
    description: 'Hóa đỏ trong môi trường acid (pH < 7), hóa xanh trong môi trường base (pH > 7).',
  },
];

export const REACTIONS_DB: ReactionRule[] = [
  {
    id: 'na_h2o',
    reactantIds: ['na', 'h2o'],
    products: ['NaOH', 'H₂'],
    equation: '2Na + 2H₂O → 2NaOH + H₂↑',
    ionicEquation: '2Na + 2H₂O → 2Na⁺ + 2OH⁻ + H₂↑',
    visualEffects: {
      gasBubbles: true,
      gasColorHex: '#ffffff',
      gasName: 'H₂',
      exothermicTempDelta: 45,
      sodiumFlameEffect: true,
    },
    explanation:
      'Sodium nóng chảy thành giọt tròn chạy trên mặt nước, tỏa nhiệt mạnh và giải phóng khí Hydrogen (H₂). Dung dịch thu được chứa NaOH có tính kiềm.',
  },
  {
    id: 'zn_hcl',
    reactantIds: ['zn', 'hcl'],
    products: ['ZnCl₂', 'H₂'],
    equation: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    ionicEquation: 'Zn + 2H⁺ → Zn²⁺ + H₂↑',
    visualEffects: {
      gasBubbles: true,
      gasColorHex: '#ffffff',
      gasName: 'H₂',
      exothermicTempDelta: 12,
    },
    explanation:
      'Zinc tan dần trong dung dịch Hydrochloric acid, bề mặt kim loại sủi bọt khí Hydrogen (H₂) không màu.',
  },
  {
    id: 'zn_h2so4',
    reactantIds: ['zn', 'h2so4_dilute'],
    products: ['ZnSO₄', 'H₂'],
    equation: 'Zn + H₂SO₄(loãng) → ZnSO₄ + H₂↑',
    ionicEquation: 'Zn + 2H⁺ → Zn²⁺ + H₂↑',
    visualEffects: {
      gasBubbles: true,
      gasColorHex: '#ffffff',
      gasName: 'H₂',
      exothermicTempDelta: 14,
    },
    explanation:
      'Zinc khử ion H⁺ trong Sulfuric acid loãng tạo thành dung dịch Zinc sulfate và khí Hydrogen thoát ra.',
  },
  {
    id: 'fe_hcl',
    reactantIds: ['fe', 'hcl'],
    products: ['FeCl₂', 'H₂'],
    equation: 'Fe + 2HCl → FeCl₂ + H₂↑',
    ionicEquation: 'Fe + 2H⁺ → Fe²⁺ + H₂↑',
    visualEffects: {
      gasBubbles: true,
      gasColorHex: '#ffffff',
      gasName: 'H₂',
      liquidColorHex: '#bbf7d0',
      exothermicTempDelta: 8,
    },
    explanation:
      'Iron phản ứng với Hydrochloric acid sinh ra khí Hydrogen và dung dịch Iron(II) chloride màu xanh lục nhạt.',
  },
  {
    id: 'fe_cuso4',
    reactantIds: ['fe', 'cuso4'],
    products: ['FeSO₄', 'Cu'],
    equation: 'Fe + CuSO₄ → FeSO₄ + Cu↓',
    ionicEquation: 'Fe + Cu²⁺ → Fe²⁺ + Cu↓',
    visualEffects: {
      liquidColorHex: '#86efac',
      precipitateColorHex: '#b45309',
      precipitateName: 'Cu (đỏ cam bám trên Fe)',
      exothermicTempDelta: 6,
    },
    explanation:
      'Iron hoạt động hóa học mạnh hơn Copper nên đẩy Cu²⁺ ra khỏi dung dịch. Màu xanh lam của CuSO₄ nhạt dần chuyển sang xanh lục nhạt, xuất hiện lớp Copper màu đỏ bám lên Iron.',
  },
  {
    id: 'cu_h2so4_conc',
    reactantIds: ['cu', 'h2so4_conc'],
    requiresHeat: true,
    products: ['CuSO₄', 'SO₂', 'H₂O'],
    equation: 'Cu + 2H₂SO₄(đặc) —t°→ CuSO₄ + SO₂↑ + 2H₂O',
    visualEffects: {
      gasBubbles: true,
      gasColorHex: '#f1f5f9',
      gasName: 'SO₂ (mùi hắc)',
      liquidColorHex: '#0284c7',
      exothermicTempDelta: 25,
    },
    explanation:
      'Khi đun nóng, Sulfuric acid đặc oxi hóa Copper tạo dung dịch Copper(II) sulfate màu xanh lam và giải phóng khí Sulfur dioxide (SO₂) mùi hắc.',
  },
  {
    id: 'naoh_cuso4',
    reactantIds: ['naoh', 'cuso4'],
    products: ['Cu(OH)₂', 'Na₂SO₄'],
    equation: '2NaOH + CuSO₄ → Cu(OH)₂↓ + Na₂SO₄',
    ionicEquation: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
    visualEffects: {
      liquidColorHex: '#e0f2fe',
      precipitateColorHex: '#0ea5e9',
      precipitateName: 'Cu(OH)₂ (kết tủa xanh lam)',
    },
    explanation:
      'Xuất hiện kết tủa keo màu xanh lam Copper(II) hydroxide Cu(OH)₂ lắng xuống đáy cốc.',
  },
  {
    id: 'baoh2_h2so4',
    reactantIds: ['baoh2', 'h2so4_dilute'],
    products: ['BaSO₄', 'H₂O'],
    equation: 'Ba(OH)₂ + H₂SO₄ → BaSO₄↓ + 2H₂O',
    ionicEquation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
    visualEffects: {
      liquidColorHex: '#f8fafc',
      precipitateColorHex: '#ffffff',
      precipitateName: 'BaSO₄ (kết tủa trắng)',
      exothermicTempDelta: 15,
    },
    explanation:
      'Phản ứng trung hòa đồng thời tạo kết tủa trắng Barium sulfate (BaSO₄) không tan trong acid.',
  },
  {
    id: 'baoh2_cuso4',
    reactantIds: ['baoh2', 'cuso4'],
    products: ['BaSO₄', 'Cu(OH)₂'],
    equation: 'Ba(OH)₂ + CuSO₄ → BaSO₄↓ + Cu(OH)₂↓',
    visualEffects: {
      liquidColorHex: '#f1f5f9',
      precipitateColorHex: '#38bdf8',
      precipitateName: 'BaSO₄ (trắng) + Cu(OH)₂ (xanh lam)',
    },
    explanation:
      'Tạo đồng thời hai kết tủa: BaSO₄ màu trắng và Cu(OH)₂ màu xanh lam, dung dịch mất màu xanh ban đầu.',
  },
  {
    id: 'hcl_agno3',
    reactantIds: ['hcl', 'agno3'],
    products: ['AgCl', 'HNO₃'],
    equation: 'HCl + AgNO₃ → AgCl↓ + HNO₃',
    ionicEquation: 'Ag⁺ + Cl⁻ → AgCl↓',
    visualEffects: {
      precipitateColorHex: '#f8fafc',
      precipitateName: 'AgCl (kết tủa trắng)',
    },
    explanation:
      'Ion Ag⁺ kết hợp với Cl⁻ tạo kết tủa trắng Silver chloride (AgCl) không tan trong acid mạnh.',
  },
  {
    id: 'na2co3_hcl',
    reactantIds: ['na2co3', 'hcl'],
    products: ['NaCl', 'CO₂', 'H₂O'],
    equation: 'Na₂CO₃ + 2HCl → 2NaCl + CO₂↑ + H₂O',
    ionicEquation: 'CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O',
    visualEffects: {
      gasBubbles: true,
      gasColorHex: '#ffffff',
      gasName: 'CO₂',
      exothermicTempDelta: 5,
    },
    explanation:
      'Sủi bọt khí Carbon dioxide (CO₂) mạnh do ion CO₃²⁻ phản ứng với ion H⁺.',
  },
  {
    id: 'naoh_hcl',
    reactantIds: ['naoh', 'hcl'],
    products: ['NaCl', 'H₂O'],
    equation: 'NaOH + HCl → NaCl + H₂O',
    ionicEquation: 'H⁺ + OH⁻ → H₂O',
    visualEffects: {
      liquidColorHex: '#f1f5f9',
      exothermicTempDelta: 10,
    },
    explanation:
      'Phản ứng trung hòa giữa base mạnh và acid mạnh tỏa nhiệt nhẹ. Nếu có Phenolphthalein, dung dịch mất màu hồng khi đạt điểm trung hòa.',
  },
];

// Đồng bộ toàn bộ hóa chất từ Tủ hóa chất Lab tương tác (virtualLabData.ts) sang Lab 3D
const existingIds = new Set(CORE_CHEMISTRY_DB.map((c) => c.id));
const aliasIds = new Set(['hcl_1m', 'h2so4_1m', 'naoh_1m', 'water']);

const syncedChemicals: ChemDefinition[] = CHEMICAL_INVENTORY
  .filter((item) => !existingIds.has(item.id) && !aliasIds.has(item.id))
  .map((item) => ({
    id: item.id,
    formula: item.formula,
    iupacName: item.name.vi,
    state: item.category === 'indicator' ? 'indicator' : item.state === 'solid' ? 'solid' : 'liquid',
    colorHex: item.color.startsWith('#') ? item.color : '#cbd5e1',
    opacity: item.state === 'solid' ? 1 : 0.45,
    molarMass: item.molarMass || 50,
    density: item.density || 1.0,
    defaultPh: item.phValue ?? 7.0,
    hazardNote: item.hazardBadge,
    description: item.description.vi,
  }));

export const CHEMISTRY_DB: ChemDefinition[] = [...CORE_CHEMISTRY_DB, ...syncedChemicals];
