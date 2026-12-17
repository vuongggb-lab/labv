// src/store/lab3DStore.ts
// Zustand store đồng bộ thời gian thực giữa Kho hóa chất, Bàn thí nghiệm 3D, Engine phản ứng & Trợ lý AI
import { create } from 'zustand';
import { SolidForm } from '../data/chemistryDB';
import { CHEMICAL_INVENTORY, PRESET_EXPERIMENTS } from '../data/virtualLabData';
import { computeVesselPhysics, LabReactionResult, VesselState } from '../services/virtualLabEngine';
import { sound } from '../services/soundService';
import { getDefaultSolidForm, getShelfItemMeta, isMetallicSolidId } from '../components/Lab3D/environment/shelfLayout';

export type VesselKind =
  | 'beaker'
  | 'erlenmeyer'
  | 'test_tube'
  | 'volumetric_flask'
  | 'graduated_cylinder'
  | 'round_flask'
  | 'watch_glass'
  | 'burette'
  | 'separatory_funnel'
  | 'crystallizing_dish';

export interface VesselContentItem {
  chemId: string;
  rawChemId?: string;
  volumeMl: number;
  molarity: number;
  massGrams: number;
  solidForm?: SolidForm;
}

export interface LabVessel3D {
  id: string;
  label: string;
  kind: VesselKind;
  position: [number, number, number];
  contents: VesselContentItem[];
  liquidVolumeMl: number;
  maxVolumeMl: number;
  liquidColorHex: string;
  liquidOpacity: number;
  precipitateColorHex: string | null;
  precipitateName: string | null;
  gasBubbles: boolean;
  gasColorHex: string;
  gasName: string | null;
  gasFormula: string | null;
  sodiumFlameEffect: boolean;
  hasSilverMirror: boolean;
  hasLayerSeparation: boolean;
  isBoiling: boolean;
  hasVapor: boolean;
  isStirring: boolean;
  isElectrolyzing: boolean;
  flameTestColorHex: string | null;
  flameTestLabel: string | null;
  temperature: number;
  ph: number;
  isHeated: boolean;
  heaterType?: 'auto' | 'burner' | 'hotplate';
  hasTripod?: boolean;
  hasMembrane?: boolean;
  isFlameLoop?: boolean;
  tiltAngle: number;
  reactionIntensity: number; // 0.5 to 3.0 based on solidForm (bột/viên/lá) and massGrams
  reactionLevel: 'calm' | 'vigorous' | 'violent' | 'explosive';
  hasExploded: boolean;
  isShattered: boolean;
  shatteredAt?: number;
  indicatorNote: string | null;
  metalSolids: Array<LabReactionResult['metalSolids'][number] & { solidForm?: SolidForm; isMetallic?: boolean }>;
  detectedEquations: Array<{ equation: string; title: string; type: string; explanation?: string }>;
}

export interface ExplosionEventState {
  id: number;
  vesselId: string;
  titleVi: string;
  titleEn: string;
  causeVi: string;
  causeEn: string;
  ruleVi: string;
  ruleEn: string;
  equation: string;
  colorHex: string;
  at: number;
}

export interface PouringAnimationState {
  fromId: string;
  toId: string;
  colorHex: string;
}

export type ChemicalDeliveryMode = 'pour_liquid' | 'pipette_drop' | 'solid_powder' | 'solid_piece';

export interface AddingAnimationState {
  id: number;
  vesselId: string;
  chemId: string;
  mode: ChemicalDeliveryMode;
  solidForm?: SolidForm;
  isMetallicSolid?: boolean;
  colorHex: string;
  chemName: string;
  formula: string;
  sourceWorldPos?: [number, number, number];
  returnWorldPos?: [number, number, number];
  sourceRotY?: number;
  fromBenchReagentId?: string;
  skipShelfApproach?: boolean;
  startedAt: number;
  durationMs: number;
}

export interface BenchReagent3D {
  id: string;
  chemId: string;
  position: [number, number, number];
  volumeMl?: number;
  molarity?: number;
  massGrams?: number;
  solidForm?: SolidForm;
  isUncapped: boolean;
  dispenseCount: number;
  spawnedAt: number;
  sourceWorldPos?: [number, number, number];
  sourceRotY?: number;
}

export interface ActiveDragState {
  kind: 'reagent' | 'vessel';
  id: string;
  hoveredTargetVesselId: string | null;
  requiresUncap?: boolean;
}

export interface ManualStepFeedback {
  id: number;
  type: 'info' | 'warning' | 'success';
  messageVi: string;
  messageEn: string;
}

export interface SafetyAlertState {
  title: string;
  message: string;
}

export interface GuidedExperimentPreset {
  id: string;
  title: string;
  description: string;
  vesselKind?: VesselKind;
  isShowcase?: boolean;
  visualTag?: string;
  steps: Array<{
    instruction: string;
    narration: string;
    vesselIndex?: number;
    addChem?: { chemId: string; volumeMl?: number; molarity?: number; massGrams?: number; solidForm?: SolidForm };
    extraChems?: Array<{ chemId: string; volumeMl?: number; molarity?: number; massGrams?: number; solidForm?: SolidForm }>;
    heat?: boolean;
    stir?: boolean;
    electrolyze?: boolean;
    observe?: boolean;
  }>;
}

// Map IDs from simplified 3D IDs to virtualLabEngine IDs
const TO_ENGINE_ID: Record<string, string> = {
  hcl: 'hcl_1m',
  h2so4_dilute: 'h2so4_1m',
  naoh: 'naoh_1m',
  naoh_solid: 'naoh_1m',
  cuso4_solid: 'cuso4',
  nacl_solid: 'nacl',
  glucose_solid: 'glucose',
  saccharose_aq: 'saccharose',
  phenol_solid: 'phenol',
  h2o: 'h2o_distilled',
  water: 'h2o_distilled',
  litmus: 'litmus_purple',
  cu_solid: 'solid_cu',
  cu: 'solid_cu',
  fe_solid: 'solid_fe',
  fe: 'solid_fe',
  al_solid: 'solid_al',
  al: 'solid_al',
  zn_solid: 'solid_zn',
  zn: 'solid_zn',
  mg_solid: 'solid_mg',
  mg: 'solid_mg',
  na_solid: 'solid_na',
  na: 'solid_na',
  caco3_solid: 'solid_caco3',
  caco3: 'solid_caco3',
  mno2_solid: 'solid_mno2',
  mno2: 'solid_mno2',
  da_bot: 'boiling_chips',
};

function parseCssColorForThree(cssColor: string): { color: string; opacity: number } {
  if (!cssColor) return { color: '#e0f2fe', opacity: 0.3 };
  const rgbaMatch = cssColor.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (rgbaMatch) {
    const [, r, g, b, a] = rgbaMatch;
    return {
      color: `rgb(${r}, ${g}, ${b})`,
      opacity: a !== undefined ? Math.min(0.95, Math.max(0.2, Number(a))) : 0.6,
    };
  }
  return { color: cssColor, opacity: 0.65 };
}

function evaluateVesselWithEngine(vessel: LabVessel3D): LabVessel3D {
  const engineState: VesselState = {
    vesselType: vessel.kind === 'erlenmeyer' ? 'flask_250' : vessel.kind === 'test_tube' ? 'test_tube_1' : 'beaker_250',
    chemicals: vessel.contents.map((c, idx) => ({
      chemicalId: TO_ENGINE_ID[c.chemId] || c.chemId,
      amount: c.massGrams > 0 ? c.massGrams : c.volumeMl,
      addedAt: idx + 1,
    })),
    temperature: vessel.isHeated ? 100 : 25,
    isHeatedByBurner: vessel.isHeated,
    isHeatedByHotplate: false,
    hotplateTempSetting: vessel.isHeated ? 100 : 25,
    stirrerRpm: vessel.isStirring ? 600 : 0,
    burnerFlameType: vessel.isHeated ? 'blue' : 'none',
  };

  const result = computeVesselPhysics(engineState);
  const parsedLiquid = parseCssColorForThree(result.apparentLiquidColor);
  const parsedPrecip = result.precipitateEffect?.isFormed
    ? parseCssColorForThree(result.precipitateEffect.color)
    : null;
  const parsedGas = result.gasEffect?.isGenerating && result.gasEffect.color
    ? parseCssColorForThree(result.gasEffect.color)
    : null;

  // Bổ sung các phản ứng Phức chất SGK, CuO + Acid, KSCN + Fe3+, Điện phân dung dịch
  const chemIds = new Set(vessel.contents.map((c) => c.chemId));
  let customColor = parsedLiquid.color;
  let customOpacity = vessel.contents.length === 0 ? 0.2 : parsedLiquid.opacity;
  let customGas = !!result.gasEffect?.isGenerating;
  let customGasLabel = result.gasEffect?.isGenerating ? result.gasEffect.gasFormula : null;
  let customGasName = result.gasEffect?.isGenerating ? result.gasEffect.gasName : null;
  const extraEqs: LabVessel3D['detectedEquations'] = [];

  if (chemIds.has('fecl3') && chemIds.has('kscn')) {
    customColor = '#991b1b'; // Đỏ máu đặc trưng [Fe(SCN)(H2O)5]2+
    customOpacity = 0.85;
    extraEqs.push({
      equation: '[Fe(H₂O)₆]³⁺ + SCN⁻ → [Fe(SCN)(H₂O)₅]²⁺ (đỏ máu) + H₂O',
      title: 'Tạo phức chất màu đỏ máu nhận biết ion Fe³⁺',
      type: 'complex',
    });
  }
  if (chemIds.has('cuso4') && chemIds.has('hcl_conc')) {
    customColor = '#eab308'; // Vàng [CuCl4]2-
    customOpacity = 0.78;
    extraEqs.push({
      equation: '[Cu(H₂O)₆]²⁺ (xanh lam) + 4Cl⁻ ⇌ [CuCl₄]²⁻ (vàng) + 6H₂O',
      title: 'Thế phối tử H₂O bằng Cl⁻ tạo phức vàng',
      type: 'complex',
    });
  }
  if (chemIds.has('cuo') && (chemIds.has('hcl_1m') || chemIds.has('h2so4_1m') || chemIds.has('hcl_conc'))) {
    customColor = '#0284c7';
    customOpacity = 0.72;
    extraEqs.push({
      equation: 'CuO (đen) + 2H⁺ → Cu²⁺ (dd xanh lam) + H₂O',
      title: 'Oxide base tan trong acid tạo dung dịch xanh lam',
      type: 'oxide',
    });
  }
  if (chemIds.has('phenol') && chemIds.has('br2_water')) {
    customColor = '#f8fafc';
    customOpacity = 0.55;
    extraEqs.push({
      equation: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ (trắng) + 3HBr',
      title: 'Phenol làm mất màu nước Bromine và tạo kết tủa trắng',
      type: 'organic',
    });
  }
  if (chemIds.has('aniline') && chemIds.has('br2_water')) {
    customColor = '#f8fafc';
    customOpacity = 0.55;
    extraEqs.push({
      equation: 'C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ (trắng vón) + 3HBr',
      title: 'Aniline làm mất màu nước Bromine và tạo kết tủa trắng vón 2,4,6-tribromoanilin',
      type: 'organic',
    });
  }
  const hasCuOH2In3D = chemIds.has('cuoh2') || (chemIds.has('cuso4') && (chemIds.has('naoh_1m') || chemIds.has('koh')));
  if (chemIds.has('albumin') && hasCuOH2In3D) {
    customColor = '#6d28d9'; // Tím violet hoàng gia đặc trưng phức Biuret
    customOpacity = 0.86;
  }
  if (chemIds.has('glycerol') && hasCuOH2In3D) {
    customColor = '#1d4ed8'; // Xanh lam thẫm trong suốt Đồng(II)-glixerat
    customOpacity = 0.72;
  }
  if (chemIds.has('glucose') && hasCuOH2In3D && vessel.isHeated) {
    customColor = '#e2e8f0'; // Màu xanh biến mất
    customOpacity = 0.42;
  }
  if (chemIds.has('nh4cl') && (chemIds.has('naoh_1m') || chemIds.has('koh')) && vessel.isHeated) {
    customGas = true;
    customGasLabel = 'NH₃';
    customGasName = 'Ammonia (mùi khai, làm xanh quỳ tím ẩm)';
    extraEqs.push({
      equation: 'NH₄Cl + NaOH —t°→ NaCl + NH₃↑ + H₂O',
      title: 'Muối ammonium tác dụng với kiềm đun nóng giải phóng NH₃',
      type: 'exchange',
    });
  }
  if (chemIds.has('saccharose') && (chemIds.has('h2so4_1m') || chemIds.has('h2so4_conc'))) {
    customColor = '#0f172a';
    customOpacity = 0.96;
    customGas = true;
    customGasLabel = 'CO₂ + SO₂';
    customGasName = 'Khí CO₂ & SO₂ trào khối carbon xốp đen';
    extraEqs.push({
      equation: 'C₁₂H₂₂O₁₁ —(H₂SO₄ đặc)→ 12C (đen) + 11H₂O  |  C + 2H₂SO₄(đặc) → CO₂↑ + 2SO₂↑ + 2H₂O',
      title: 'Sulfuric acid đặc than hóa đường Saccharose',
      type: 'dehydration',
    });
  }
  if (chemIds.has('glucose') && chemIds.has('h2so4_conc')) {
    customColor = '#0f172a';
    customOpacity = 0.95;
    customGas = true;
    customGasLabel = 'CO₂ + SO₂';
    customGasName = 'Than hóa Glucose tạo khối carbon đen & khí SO₂';
    extraEqs.push({
      equation: 'C₆H₁₂O₆ —(H₂SO₄ đặc)→ 6C (đen) + 6H₂O',
      title: 'Sulfuric acid đặc than hóa Glucose',
      type: 'dehydration',
    });
  }
  if ((chemIds.has('cu_solid') || chemIds.has('cu')) && chemIds.has('h2so4_conc') && vessel.isHeated) {
    customColor = '#0284c7';
    customOpacity = 0.75;
    customGas = true;
    customGasLabel = 'SO₂';
    customGasName = 'Sulfur dioxide (mùi hắc)';
    extraEqs.push({
      equation: 'Cu + 2H₂SO₄(đặc) —t°→ CuSO₄ (xanh lam) + SO₂↑ + 2H₂O',
      title: 'Copper tác dụng với Sulfuric acid đặc nóng',
      type: 'redox',
    });
  }
  if ((chemIds.has('cu_solid') || chemIds.has('cu')) && chemIds.has('hno3_conc')) {
    customColor = '#0284c7';
    customOpacity = 0.78;
    customGas = true;
    customGasLabel = 'NO₂ (nâu đỏ)';
    customGasName = 'Nitrogen dioxide (khí nâu đỏ)';
    extraEqs.push({
      equation: 'Cu + 4HNO₃(đặc) → Cu(NO₃)₂ (xanh lam) + 2NO₂↑ (nâu đỏ) + 2H₂O',
      title: 'Copper tác dụng với Nitric acid đặc',
      type: 'redox',
    });
  }
  if ((chemIds.has('fe_solid') || chemIds.has('solid_fe') || chemIds.has('al_solid') || chemIds.has('solid_al')) && (chemIds.has('h2so4_conc') || chemIds.has('hno3_conc'))) {
    const isFe = chemIds.has('fe_solid') || chemIds.has('solid_fe');
    const sym = isFe ? 'Fe' : 'Al';
    const isH2SO4 = chemIds.has('h2so4_conc');
    if (!vessel.isHeated) {
      extraEqs.push({
        equation: `${sym} + ${isH2SO4 ? 'H₂SO₄(đặc, nguội)' : 'HNO₃(đặc, nguội)'} → Không phản ứng (Thụ động hóa bề mặt!)`,
        title: `${sym} bị thụ động hóa trong acid đặc nguội (Bật Đun nóng để phản ứng)`,
        type: 'passivation',
      });
    } else if (isH2SO4) {
      customColor = isFe ? '#d97706' : '#e2e8f0';
      customOpacity = 0.72;
      customGas = true;
      customGasLabel = 'SO₂';
      customGasName = 'Sulfur dioxide (SO₂ mùi hắc)';
      extraEqs.push({
        equation: isFe
          ? '2Fe + 6H₂SO₄(đặc) —t°→ Fe₂(SO₄)₃ (vàng nâu) + 3SO₂↑ + 6H₂O'
          : '2Al + 6H₂SO₄(đặc) —t°→ Al₂(SO₄)₃ + 3SO₂↑ + 6H₂O',
        title: `${sym} tác dụng với Sulfuric acid đặc nóng`,
        type: 'redox',
      });
    } else {
      customColor = isFe ? '#d97706' : '#e2e8f0';
      customOpacity = 0.75;
      customGas = true;
      customGasLabel = 'NO₂ (nâu đỏ)';
      customGasName = 'Nitrogen dioxide (khí nâu đỏ)';
      extraEqs.push({
        equation: `${sym} + 6HNO₃(đặc) —t°→ ${sym}(NO₃)₃ + 3NO₂↑ (nâu đỏ) + 3H₂O`,
        title: `${sym} tác dụng với Nitric acid đặc nóng`,
        type: 'redox',
      });
    }
  }
  if ((chemIds.has('zn_solid') || chemIds.has('solid_zn') || chemIds.has('mg_solid') || chemIds.has('solid_mg')) && (chemIds.has('h2so4_conc') || chemIds.has('hno3_conc'))) {
    const sym = (chemIds.has('zn_solid') || chemIds.has('solid_zn')) ? 'Zn' : 'Mg';
    const isHNO3 = chemIds.has('hno3_conc');
    customGas = true;
    customGasLabel = isHNO3 ? 'NO₂ (nâu đỏ)' : 'SO₂';
    customGasName = isHNO3 ? 'Nitrogen dioxide (khí nâu đỏ)' : 'Sulfur dioxide (SO₂)';
    extraEqs.push({
      equation: isHNO3
        ? `${sym} + 4HNO₃(đặc) → ${sym}(NO₃)₂ + 2NO₂↑ + 2H₂O`
        : `${sym} + 2H₂SO₄(đặc) → ${sym}SO₄ + SO₂↑ + 2H₂O`,
      title: `${sym} tác dụng với ${isHNO3 ? 'HNO₃ đặc' : 'H₂SO₄ đặc'}`,
      type: 'redox',
    });
  }
  if ((chemIds.has('mno2_solid') || chemIds.has('solid_mno2')) && chemIds.has('hcl_conc')) {
    customColor = '#84cc16';
    customOpacity = 0.65;
    customGas = true;
    customGasLabel = 'Cl₂ (vàng lục)';
    customGasName = 'Chlorine gas (vàng lục, mùi hắc)';
    extraEqs.push({
      equation: 'MnO₂ + 4HCl(đặc) —t°→ MnCl₂ + Cl₂↑ (vàng lục) + 2H₂O',
      title: 'Điều chế khí Chlorine từ MnO₂ rắn và HCl đặc',
      type: 'redox',
    });
  }
  if (vessel.isElectrolyzing && vessel.contents.length > 0) {
    customGas = true;
    if (chemIds.has('cuso4')) {
      customGasLabel = 'O₂';
      customGasName = 'Oxygen (Anode +) & Cu đỏ bám Cathode (-)';
      extraEqs.push({
        equation: '2CuSO₄ + 2H₂O —đpdd→ 2Cu↓ (cathode) + O₂↑ (anode) + 2H₂SO₄',
        title: 'Điện phân dung dịch CuSO₄ (điện cực trơ)',
        type: 'electrolysis',
      });
    } else if (chemIds.has('nacl')) {
      customGasLabel = 'H₂ + Cl₂';
      customGasName = 'H₂ (Cathode -) & Cl₂ vàng lục (Anode +)';
      extraEqs.push({
        equation: '2NaCl + 2H₂O —đpdd cmn→ 2NaOH + H₂↑ + Cl₂↑',
        title: 'Điện phân dung dịch NaCl có màng ngăn',
        type: 'electrolysis',
      });
    } else {
      customGasLabel = 'H₂ + O₂';
      customGasName = 'Điện phân nước: H₂ (Cathode -) & O₂ (Anode +)';
      extraEqs.push({
        equation: '2H₂O —đp→ 2H₂↑ + O₂↑',
        title: 'Điện phân nước',
        type: 'electrolysis',
      });
    }
  }

  // Màu ngọn lửa thử kim loại nhóm IA / IIA & Cu2+
  let flameColor: string | null = null;
  let flameLabel: string | null = null;
  if (vessel.isHeated) {
    if (chemIds.has('li')) { flameColor = '#db2777'; flameLabel = 'Li⁺: Đỏ tía'; }
    else if (chemIds.has('na') || chemIds.has('nacl') || chemIds.has('naoh_1m')) { flameColor = '#facc15'; flameLabel = 'Na⁺: Vàng tươi'; }
    else if (chemIds.has('k') || chemIds.has('koh') || chemIds.has('ki')) { flameColor = '#c084fc'; flameLabel = 'K⁺: Tím nhạt'; }
    else if (chemIds.has('ca') || chemIds.has('caoh2')) { flameColor = '#f97316'; flameLabel = 'Ca²⁺: Đỏ cam'; }
    else if (chemIds.has('ba') || chemIds.has('baoh2') || chemIds.has('bacl2')) { flameColor = '#84cc16'; flameLabel = 'Ba²⁺: Lục hơi vàng'; }
    else if (chemIds.has('cuso4') || chemIds.has('solid_cu')) { flameColor = '#10b981'; flameLabel = 'Cu²⁺: Xanh lục bảo'; }
  }

  // Tính hệ số tốc độ & cường độ phản ứng theo dạng (bột / viên / lá) và lượng gam (massGrams)
  let intensity = 1.0;
  let totalSolidGrams = 0;
  for (const c of vessel.contents) {
    if (c.massGrams > 0) {
      totalSolidGrams += c.massGrams;
      const formFactor = c.solidForm === 'bột' ? 2.0 : c.solidForm === 'lá/thanh' ? 0.6 : 1.0;
      const massFactor = Math.min(2.5, Math.max(0.6, c.massGrams / 2));
      intensity = Math.max(intensity, formFactor * massFactor);
    }
  }
  const hasNa = chemIds.has('na') || chemIds.has('solid_na');
  const hasK = chemIds.has('k');
  const hasAcid = chemIds.has('hcl_1m') || chemIds.has('h2so4_1m') || chemIds.has('hno3_1m') || chemIds.has('hcl_conc');
  const hasWater = chemIds.has('h2o_distilled') || vessel.contents.some((c) => c.volumeMl > 0);
  if (hasK && hasWater) {
    customGas = true;
    customGasLabel = 'H₂';
    customGasName = 'Khí Hiđro cháy bùng lửa tím & khói trắng KOH';
    if (chemIds.has('ind_phenolphthalein')) {
      customColor = '#ec4899';
      customOpacity = 0.72;
    }
    extraEqs.push({
      equation: '2K + 2H₂O ⟶ 2KOH + H₂↑ (bốc cháy lửa tím mãnh liệt!)',
      title: 'Potassium phản ứng mãnh liệt với nước tạo ngọn lửa tím',
      type: 'redox',
    });
  }
  const hasH2O2MnO2 = chemIds.has('h2o2_3pct') && (chemIds.has('mno2') || chemIds.has('solid_mno2'));
  const hasExploded = !!(
    result.sodiumEffect?.hasExploded ||
    ((hasNa || hasK) && hasWater && (totalSolidGrams > 1.5 || hasAcid || hasK))
  );
  const hasSugarCarbonization = (chemIds.has('saccharose') || chemIds.has('glucose')) && chemIds.has('h2so4_conc');
  const hasCuHno3Conc = (chemIds.has('cu_solid') || chemIds.has('cu')) && chemIds.has('hno3_conc');
  const extraTemp = (hasNa || hasK) && hasWater ? Math.min(85, totalSolidGrams * 18) : hasSugarCarbonization ? 55 : 0;

  let reactionLevel: LabVessel3D['reactionLevel'] = 'calm';
  if (hasExploded) {
    reactionLevel = 'explosive';
  } else if (hasH2O2MnO2 || hasSugarCarbonization || hasCuHno3Conc || ((hasNa || hasK) && hasWater) || (chemIds.has('mg') && hasAcid)) {
    reactionLevel = 'violent';
  } else if (customGas || result.isBoiling) {
    reactionLevel = intensity >= 1.5 ? 'violent' : 'vigorous';
  }

  // Map solidForm lên toàn bộ chất rắn trong bình để hình dạng khi thả & dưới đáy cốc ĐỒNG BỘ 100%
  const seenSolidIds = new Set<string>();
  const enrichedSolids: LabVessel3D['metalSolids'] = result.metalSolids.map((s) => {
    const matched = vessel.contents.find(
      (c) =>
        (c.chemId === s.id || c.rawChemId === s.id || (TO_ENGINE_ID[c.chemId] || c.chemId) === s.id) &&
        c.massGrams > 0
    );
    seenSolidIds.add(s.id);
    if (matched?.rawChemId) seenSolidIds.add(matched.rawChemId);
    const resolvedForm: SolidForm = matched?.solidForm || getDefaultSolidForm(matched?.rawChemId || s.id);
    return {
      ...s,
      solidForm: resolvedForm,
      isMetallic: isMetallicSolidId(matched?.rawChemId || s.id),
    };
  });

  // Đảm bảo MỌI hóa chất rắn (CuO, Cu(OH)2, Li, K, Ca, Saccharose, Glucose rắn, NaOH rắn, CuSO4 rắn, NaCl rắn, Phenol rắn, Đá bọt...)
  // đều hiện đúng hình dạng Bột / Viên / Lá-Thanh dưới đáy cốc (khi chưa tan hết hoặc ở cốc khô)!
  const totalLiquidVol = Math.round(result.totalVolumeMl);
  for (const item of vessel.contents) {
    if (item.massGrams <= 0) continue;
    const rawId = item.rawChemId || item.chemId;
    if (seenSolidIds.has(rawId) || seenSolidIds.has(item.chemId)) continue;
    // Muối/đường tan hoàn toàn khi có đủ nước (> 20mL) trừ khi là chất không tan (CuO, CaCO3, MnO2, Cu(OH)2, kim loại)
    const isWaterSolubleSolid =
      rawId === 'naoh_solid' ||
      rawId === 'cuso4_solid' ||
      rawId === 'nacl_solid' ||
      rawId === 'glucose_solid' ||
      rawId === 'phenol_solid' ||
      (rawId === 'saccharose' && hasSugarCarbonization);
    if (isWaterSolubleSolid && totalLiquidVol >= 20) continue;
    if (rawId === 'cuo' && (chemIds.has('hcl_1m') || chemIds.has('h2so4_1m') || chemIds.has('hcl_conc')) && vessel.isHeated) continue;

    const inv =
      CHEMICAL_INVENTORY.find((c) => c.id === rawId) ||
      CHEMICAL_INVENTORY.find((c) => c.id === item.chemId);

    if (rawId === 'boiling_chips' || rawId === 'da_bot') {
      seenSolidIds.add('boiling_chips');
      enrichedSolids.push({
        id: 'boiling_chips',
        name: 'Đá bọt (điều hòa sôi)',
        formula: 'SiO₂/Pumice',
        color: '#94a3b8',
        amount: item.massGrams,
        isReacting: false,
        statusText: 'Đá bọt xốp',
        solidForm: 'viên',
        isMetallic: false,
      });
      continue;
    }

    seenSolidIds.add(rawId);
    enrichedSolids.push({
      id: rawId,
      name: inv?.name.vi || rawId,
      formula: inv?.formula.split('(')[0].trim() || rawId,
      color: inv?.color || '#cbd5e1',
      amount: item.massGrams,
      isReacting: false,
      statusText: 'Chất rắn',
      solidForm: item.solidForm || getDefaultSolidForm(rawId),
      isMetallic: isMetallicSolidId(rawId),
    });
  }

  const hasEthanol = chemIds.has('ethanol');
  const boilingPoint = hasEthanol ? 78.4 : 100.0;
  const computedTemp = vessel.isHeated
    ? Math.max(boilingPoint, result.temperature + extraTemp)
    : result.temperature + extraTemp;
  const computedIsBoiling = Boolean(
    result.isBoiling || (vessel.isHeated && totalLiquidVol > 0 && computedTemp >= boilingPoint - 2)
  );
  const computedHasVapor = Boolean(result.hasVapor || computedIsBoiling || (vessel.isHeated && totalLiquidVol > 0));

  const isBiuretDissolved = chemIds.has('albumin') && hasCuOH2In3D;
  const isGlycerolDissolved = chemIds.has('glycerol') && hasCuOH2In3D;
  const isGlucoseColdDissolved = chemIds.has('glucose') && hasCuOH2In3D && !vessel.isHeated;
  const isGlucoseHeatedCu2O = chemIds.has('glucose') && hasCuOH2In3D && vessel.isHeated;
  const isAnilineBromine = chemIds.has('aniline') && chemIds.has('br2_water');
  const isPhenolBromine = chemIds.has('phenol') && chemIds.has('br2_water');
  const isSaponificationSoap = chemIds.has('cooking_oil') && (chemIds.has('naoh_1m') || chemIds.has('koh')) && chemIds.has('nacl');

  const resolvedPrecipitateColor = hasSugarCarbonization
    ? '#020617'
    : (isBiuretDissolved || isGlycerolDissolved || isGlucoseColdDissolved)
    ? null
    : isGlucoseHeatedCu2O
    ? '#b91c1c'
    : (isAnilineBromine || isPhenolBromine)
    ? '#ffffff'
    : parsedPrecip ? parsedPrecip.color : null;

  const resolvedPrecipitateName = hasSugarCarbonization
    ? 'C (Khối carbon xốp đen)'
    : (isBiuretDissolved || isGlycerolDissolved || isGlucoseColdDissolved)
    ? null
    : isGlucoseHeatedCu2O
    ? 'Cu₂O (Đỏ gạch)'
    : isAnilineBromine
    ? '2,4,6-tribromoanilin (Trắng vón)'
    : isPhenolBromine
    ? '2,4,6-tribromophenol (Trắng)'
    : result.precipitateEffect?.isFormed
    ? `${result.precipitateEffect.formula} (${result.precipitateEffect.name})`
    : null;

  return {
    ...vessel,
    liquidVolumeMl: Math.round(result.totalVolumeMl),
    liquidColorHex: customColor,
    liquidOpacity: customOpacity,
    precipitateColorHex: resolvedPrecipitateColor,
    precipitateName: resolvedPrecipitateName,
    gasBubbles: customGas,
    gasColorHex: hasCuHno3Conc ? '#9a3412' : parsedGas ? parsedGas.color : '#ffffff',
    gasName: customGasName,
    gasFormula: customGasLabel,
    sodiumFlameEffect: !!(result.sodiumEffect?.isSkimming || hasExploded),
    hasSilverMirror: result.hasSilverMirror,
    hasLayerSeparation: result.hasLayerSeparation || isSaponificationSoap,
    isBoiling: computedIsBoiling,
    hasVapor: computedHasVapor,
    flameTestColorHex: flameColor,
    flameTestLabel: flameLabel,
    temperature: Number(Math.min(125, computedTemp).toFixed(1)),
    ph: Number((hasK && hasWater && !hasAcid ? Math.max(result.phValue, 13.2) : result.phValue).toFixed(1)),
    reactionIntensity: Number(intensity.toFixed(2)),
    reactionLevel,
    hasExploded: vessel.isShattered || hasExploded,
    isShattered: Boolean(vessel.isShattered),
    indicatorNote: result.indicatorEffect ? result.indicatorEffect.note : null,
    metalSolids: enrichedSolids,
    detectedEquations: [
      ...extraEqs,
      ...result.activeEquations.map((eq) => ({
        equation: eq.equation,
        title: eq.title,
        type: eq.type,
      })),
    ],
  };
}

const EXTRA_CURRICULUM_PRESETS_3D: GuidedExperimentPreset[] = [
  {
    id: 'kscn_fecl3_complex',
    title: 'Phức chất Đỏ máu: Fe³⁺ + KSCN (Hóa 12)',
    description: 'Thế phối tử H₂O bằng SCN⁻ tạo phức [Fe(SCN)(H₂O)₅]²⁺ màu đỏ máu nhận biết Fe³⁺.',
    vesselKind: 'beaker',
    isShowcase: true,
    visualTag: 'Đỏ máu huyền ảo',
    steps: [
      {
        instruction: 'Bước 1: Rót 40 mL dung dịch Iron(III) chloride (FeCl₃) màu vàng nâu vào cốc.',
        narration: 'Ion Fe³⁺ trong nước tồn tại dạng phức aqua [Fe(H₂O)₆]³⁺ màu vàng nâu nhạt.',
        vesselIndex: 0,
        addChem: { chemId: 'fecl3', volumeMl: 40, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Nhỏ 15 mL dung dịch Potassium thiocyanate (KSCN) vào cốc.',
        narration: 'Phối tử SCN⁻ thế một phân tử H₂O tạo phức [Fe(SCN)(H₂O)₅]²⁺ màu đỏ máu.',
        vesselIndex: 0,
        addChem: { chemId: 'kscn', volumeMl: 15, molarity: 0.1 },
      },
      {
        instruction: 'Bước 3: Bật đũa khuấy trộn đều dung dịch.',
        narration: 'Khuấy đều giúp phức chất phân bố đồng nhất toàn bộ dung dịch.',
        vesselIndex: 0,
        stir: true,
      },
      {
        instruction: 'Bước 4: Quan sát dung dịch đỏ máu và ghi nhận phương trình.',
        narration: 'Hoàn thành! Màu đỏ máu là dấu hiệu siêu nhạy để nhận biết ion Fe³⁺.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'cu_h2o_cl_complex',
    title: 'Thế phối tử H₂O bằng Cl⁻: [Cu(H₂O)₆]²⁺ → [CuCl₄]²⁻ (Hóa 12)',
    description: 'Nhỏ HCl đặc dư vào dung dịch CuSO₄ làm chuyển màu từ xanh lam sang vàng.',
    steps: [
      {
        instruction: 'Bước 1: Rót 40 mL dung dịch Copper(II) sulfate (CuSO₄) màu xanh lam.',
        narration: 'Phức aqua [Cu(H₂O)₆]²⁺ có dạng bát diện màu xanh lam đặc trưng.',
        vesselIndex: 0,
        addChem: { chemId: 'cuso4', volumeMl: 40, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Thêm 40 mL Hydrochloric acid đặc (12M) dư ion Cl⁻.',
        narration: 'Ion Cl⁻ thế phối tử H₂O tạo phức tứ diện [CuCl₄]²⁻ màu vàng.',
        vesselIndex: 0,
        addChem: { chemId: 'hcl_conc', volumeMl: 40, molarity: 12 },
      },
      {
        instruction: 'Bước 3: Khuấy đều dung dịch để cân bằng chuyển dịch hoàn toàn.',
        narration: 'Dung dịch chuyển hẳn sang màu vàng rực rỡ của [CuCl₄]²⁻.',
        vesselIndex: 0,
        stir: true,
      },
      {
        instruction: 'Bước 4: Quan sát sự đổi màu thuận nghịch của phức chất.',
        narration: 'Hoàn thành! Nếu pha loãng thêm nước, màu xanh lam sẽ xuất hiện trở lại.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'alcl3_naoh_amphoteric',
    title: 'Tính lưỡng tính Al(OH)₃: AlCl₃ + NaOH dư (KHTN 8 / Hóa 12)',
    description: 'Xuất hiện kết tủa keo trắng Al(OH)₃ rồi tan dần trong kiềm dư tạo Na[Al(OH)₄].',
    steps: [
      {
        instruction: 'Bước 1: Lấy 40 mL dung dịch Aluminium chloride (AlCl₃) vào cốc.',
        narration: 'Dung dịch muối AlCl₃ trong suốt.',
        vesselIndex: 0,
        addChem: { chemId: 'alcl3', volumeMl: 40, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Thêm 40 mL Sodium hydroxide (NaOH 1M) vừa đủ.',
        narration: 'Xuất hiện kết tủa keo trắng Al(OH)₃↓ lắng xuống đáy cốc.',
        vesselIndex: 0,
        addChem: { chemId: 'naoh_1m', volumeMl: 40, molarity: 1.0 },
      },
      {
        instruction: 'Bước 3: Tiếp tục thêm 120 mL NaOH dư và khuấy đều.',
        narration: 'Al(OH)₃ có tính lưỡng tính nên tan dần trong kiềm dư tạo phức Na[Al(OH)₄].',
        vesselIndex: 0,
        addChem: { chemId: 'naoh_1m', volumeMl: 120, molarity: 1.0 },
        stir: true,
      },
      {
        instruction: 'Bước 4: Quan sát kết tủa tan hết thu được dung dịch trong suốt.',
        narration: 'Hoàn thành! Đây là phản ứng nhận biết tính lưỡng tính của hợp chất Nhôm.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'cuo_acid_oxide',
    title: 'Oxide base tác dụng Acid: CuO (đen) + H₂SO₄ (KHTN 8)',
    description: 'Bột Copper(II) oxide màu đen tan dần trong acid tạo dung dịch xanh lam CuSO₄.',
    steps: [
      {
        instruction: 'Bước 1: Cho 2g bột Copper(II) oxide (CuO) màu đen vào cốc.',
        narration: 'CuO ở dạng bột mịn màu đen giúp tăng diện tích tiếp xúc khi phản ứng.',
        vesselIndex: 0,
        addChem: { chemId: 'cuo', massGrams: 2, solidForm: 'bột' },
      },
      {
        instruction: 'Bước 2: Rót 50 mL Sulfuric acid (H₂SO₄ 1M) vào cốc.',
        narration: 'CuO tác dụng với acid tạo muối Copper(II) sulfate và nước.',
        vesselIndex: 0,
        addChem: { chemId: 'h2so4_1m', volumeMl: 50, molarity: 1.0 },
      },
      {
        instruction: 'Bước 3: Khuấy đều và đun nhẹ trên đèn cồn.',
        narration: 'Gia nhiệt nhẹ giúp phản ứng hòa tan oxide diễn ra nhanh hơn.',
        vesselIndex: 0,
        stir: true,
        heat: true,
      },
      {
        instruction: 'Bước 4: Quan sát dung dịch chuyển màu xanh lam đặc trưng của Cu²⁺.',
        narration: 'Hoàn thành! CuO + H₂SO₄ → CuSO₄ + H₂O.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'flame_test_ia_iia',
    title: 'Thử màu ngọn lửa kim loại IA / IIA (Hóa 12)',
    description: 'Đốt muối/đơn chất Lithium (đỏ tía), Sodium (vàng), Potassium (tím), Calcium (đỏ cam), Barium (lục).',
    vesselKind: 'beaker',
    isShowcase: true,
    visualTag: 'Lửa màu HDR Bloom',
    steps: [
      {
        instruction: 'Bước 1: Lấy 20 mL dung dịch Potassium iodide (KI) chứa ion K⁺ vào cốc.',
        narration: 'Chuẩn bị mẫu muối chứa ion kim loại kiềm K⁺.',
        vesselIndex: 0,
        addChem: { chemId: 'ki', volumeMl: 20, molarity: 1.0 },
      },
      {
        instruction: 'Bước 2: Bật đèn cồn để quan sát màu ngọn lửa tím nhạt đặc trưng của K⁺.',
        narration: 'Ion K⁺ phát xạ ánh sáng màu tím nhạt khi đốt trên ngọn lửa đèn cồn.',
        vesselIndex: 0,
        heat: true,
      },
      {
        instruction: 'Bước 3: Ghi nhận bảng màu ngọn lửa IA / IIA.',
        narration: 'Hoàn thành! Li⁺ (đỏ tía), Na⁺ (vàng tươi), K⁺ (tím nhạt), Ca²⁺ (đỏ cam), Ba²⁺ (lục hơi vàng).',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'phenol_bromine',
    title: 'Nhận biết Phenol bằng nước Bromine (Hóa 11)',
    description: 'Mất màu vàng nâu nước Bromine và xuất hiện kết tủa trắng 2,4,6-tribromophenol.',
    steps: [
      {
        instruction: 'Bước 1: Lấy 30 mL dung dịch Phenol (C₆H₅OH) vào cốc.',
        narration: 'Phenol ít tan trong nước tạo dung dịch hơi đục.',
        vesselIndex: 0,
        addChem: { chemId: 'phenol', volumeMl: 30, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Nhỏ 25 mL nước Bromine (Br₂) màu vàng nâu vào cốc.',
        narration: 'Nhóm -OH đẩy electron làm vòng benzene của phenol rất dễ tham gia phản ứng thế.',
        vesselIndex: 0,
        addChem: { chemId: 'br2_water', volumeMl: 25, molarity: 0.15 },
      },
      {
        instruction: 'Bước 3: Khuấy nhẹ để phản ứng thế diễn ra hoàn toàn.',
        narration: 'Nước Bromine mất màu hoàn toàn và xuất hiện kết tủa trắng.',
        vesselIndex: 0,
        stir: true,
      },
      {
        instruction: 'Bước 4: Quan sát kết tủa trắng 2,4,6-tribromophenol.',
        narration: 'Hoàn thành! C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ (trắng) + 3HBr.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'nh4cl_naoh',
    title: 'Nhận biết ion NH₄⁺: NH₄Cl + NaOH đun nóng (Hóa 11)',
    description: 'Đun nóng muối ammonium với kiềm giải phóng khí NH₃ mùi khai.',
    steps: [
      {
        instruction: 'Bước 1: Lấy 30 mL dung dịch Ammonium chloride (NH₄Cl 1M) vào cốc.',
        narration: 'Dung dịch muối ammonium trong suốt.',
        vesselIndex: 0,
        addChem: { chemId: 'nh4cl', volumeMl: 30, molarity: 1.0 },
      },
      {
        instruction: 'Bước 2: Thêm 30 mL Sodium hydroxide (NaOH 1M) vào cốc.',
        narration: 'Trộn muối ammonium với dung dịch kiềm.',
        vesselIndex: 0,
        addChem: { chemId: 'naoh_1m', volumeMl: 30, molarity: 1.0 },
      },
      {
        instruction: 'Bước 3: Bật đèn cồn đun nóng hỗn hợp.',
        narration: 'Đun nóng làm khí Ammonia (NH₃) bay lên mạnh.',
        vesselIndex: 0,
        heat: true,
      },
      {
        instruction: 'Bước 4: Quan sát khí NH₃↑ mùi khai bay lên khỏi miệng cốc.',
        narration: 'Hoàn thành! NH₄Cl + NaOH —t°→ NaCl + NH₃↑ + H₂O.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'fecl3_naoh_precipitate',
    title: 'Tạo kết tủa nâu đỏ Fe(OH)₃: FeCl₃ + NaOH (KHTN 8)',
    description: 'Phản ứng trao đổi ion tạo kết tủa nâu đỏ đặc trưng của ion Fe³⁺.',
    steps: [
      {
        instruction: 'Bước 1: Lấy 40 mL dung dịch Iron(III) chloride (FeCl₃) màu vàng nâu.',
        narration: 'Dung dịch chứa ion Fe³⁺ có màu vàng nâu.',
        vesselIndex: 0,
        addChem: { chemId: 'fecl3', volumeMl: 40, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Thêm 40 mL dung dịch Sodium hydroxide (NaOH 1M).',
        narration: 'Xuất hiện ngay kết tủa nâu đỏ Iron(III) hydroxide Fe(OH)₃↓.',
        vesselIndex: 0,
        addChem: { chemId: 'naoh_1m', volumeMl: 40, molarity: 1.0 },
      },
      {
        instruction: 'Bước 3: Khuấy nhẹ và để lắng kết tủa xuống đáy cốc.',
        narration: 'Kết tủa nâu đỏ lắng rõ ở đáy bình.',
        vesselIndex: 0,
        stir: true,
      },
      {
        instruction: 'Bước 4: Quan sát kết tủa nâu đỏ Fe(OH)₃↓ không tan trong kiềm dư.',
        narration: 'Hoàn thành! FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'electrolysis_cuso4_preset',
    title: 'Điện phân dung dịch CuSO₄ (Điện cực trơ - Hóa 12)',
    description: 'Cathode (-) bám đồng đỏ Cu, Anode (+) sủi bọt khí O₂, màu xanh lam nhạt dần.',
    vesselKind: 'beaker',
    isShowcase: true,
    visualTag: 'Nguồn DC + Mạ đồng',
    steps: [
      {
        instruction: 'Bước 1: Rót 80 mL dung dịch Copper(II) sulfate (CuSO₄ 0.5M) vào bình.',
        narration: 'Dung dịch chứa ion Cu²⁺ màu xanh lam và ion SO₄²⁻.',
        vesselIndex: 0,
        addChem: { chemId: 'cuso4', volumeMl: 80, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Cắm 2 điện cực trơ và bật nguồn điện một chiều (Điện phân).',
        narration: 'Tại Cathode (-): Cu²⁺ + 2e → Cu↓ (đỏ). Tại Anode (+): 2H₂O → O₂↑ + 4H⁺ + 4e.',
        vesselIndex: 0,
        electrolyze: true,
      },
      {
        instruction: 'Bước 3: Quan sát lớp đồng đỏ bám trên Cathode (-) và khí O₂ sủi bọt ở Anode (+).',
        narration: 'Hoàn thành! 2CuSO₄ + 2H₂O —đpdd→ 2Cu↓ + O₂↑ + 2H₂SO₄.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'electrolysis_nacl_preset',
    title: 'Điện phân dung dịch NaCl có màng ngăn (Hóa 12)',
    description: 'Cathode (-) sủi bọt H₂ và tạo NaOH, Anode (+) thoát khí Cl₂ vàng lục.',
    steps: [
      {
        instruction: 'Bước 1: Rót 80 mL dung dịch Sodium chloride (NaCl) bão hòa vào bình.',
        narration: 'Dung dịch muối ăn trong suốt.',
        vesselIndex: 0,
        addChem: { chemId: 'nacl', volumeMl: 80, molarity: 2.0 },
      },
      {
        instruction: 'Bước 2: Bật nguồn điện một chiều (Điện phân) có màng ngăn xốp.',
        narration: 'Cathode (-): 2H₂O + 2e → H₂↑ + 2OH⁻. Anode (+): 2Cl⁻ → Cl₂↑ + 2e.',
        vesselIndex: 0,
        electrolyze: true,
      },
      {
        instruction: 'Bước 3: Quan sát khí H₂ và Cl₂ thoát ra ở hai điện cực.',
        narration: 'Hoàn thành! 2NaCl + 2H₂O —đpdd cmn→ 2NaOH + H₂↑ + Cl₂↑.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'golden_rain_pbi2',
    title: '✨ Mưa Vàng Lấp Lánh: Pb(NO₃)₂ + 2KI → PbI₂↓',
    description: 'Hàng trăm tinh thể lục giác Chì(II) iodide ánh kim vàng óng rơi xoay lấp lánh trong bình tam giác.',
    vesselKind: 'erlenmeyer',
    isShowcase: true,
    visualTag: 'Tinh thể ánh kim 4K',
    steps: [
      {
        instruction: 'Bước 1: Rót 80 mL dung dịch Lead(II) nitrate Pb(NO₃)₂ trong suốt vào bình tam giác.',
        narration: 'Dung dịch muối Pb(NO₃)₂ chứa ion Pb²⁺ hoàn toàn không màu, trong vắt.',
        vesselIndex: 0,
        addChem: { chemId: 'pbno32', volumeMl: 80, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Rót 80 mL dung dịch Potassium iodide (KI) vào bình.',
        narration: 'Ngay lập tức xuất hiện cơn mưa tinh thể lục giác PbI₂ màu vàng ánh kim lấp lánh tuyệt đẹp!',
        vesselIndex: 0,
        addChem: { chemId: 'ki', volumeMl: 80, molarity: 1.0 },
      },
      {
        instruction: 'Bước 3: Quan sát cơn mưa vàng óng ánh lắng xuống đáy bình.',
        narration: 'Hoàn thành! Pb(NO₃)₂ + 2KI → PbI₂↓ (mưa vàng óng ánh) + 2KNO₃. Hãy xoay camera để ngắm ánh kim phản xạ!',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'alkali_metal_water_boom',
    title: '💥 Kim loại Kiềm Cháy Nổ Trên Nước (K + H₂O + Phenolphthalein)',
    description: 'Potassium bốc cháy ngọn lửa tím trên chậu kết tinh, bắn tia lửa HDR và làm nước chuyển hồng cánh sen rực rỡ.',
    vesselKind: 'crystallizing_dish',
    isShowcase: true,
    visualTag: 'Lửa tím + Sóng nước',
    steps: [
      {
        instruction: 'Bước 1: Đổ 100 mL nước cất vào chậu thủy tinh kết tinh.',
        narration: 'Chậu kết tinh miệng rộng giúp quan sát toàn cảnh phản ứng tỏa nhiệt mạnh trên mặt thoáng.',
        vesselIndex: 0,
        addChem: { chemId: 'h2o_distilled', volumeMl: 100, molarity: 1 },
      },
      {
        instruction: 'Bước 2: Nhỏ 3 mL chất chỉ thị Phenolphthalein vào nước.',
        narration: 'Phenolphthalein trong nước trung tính chưa có màu, sẵn sàng phát hiện môi trường kiềm sinh ra.',
        vesselIndex: 0,
        addChem: { chemId: 'ind_phenolphthalein', volumeMl: 3, molarity: 0.1 },
      },
      {
        instruction: 'Bước 3: Thả mẩu Potassium (K) vào chậu nước!',
        narration: 'BÙNG CHÁY! K nóng chảy trượt nhanh, phát ngọn lửa tím hoa cà, bắn tia lửa và biến nước thành màu hồng cánh sen!',
        vesselIndex: 0,
        addChem: { chemId: 'k', massGrams: 1.8, solidForm: 'viên' },
      },
      {
        instruction: 'Bước 4: Quan sát sóng xung kích, khói trắng KOH và dung dịch hồng rực.',
        narration: 'Hoàn thành! 2K + 2H₂O → 2KOH + H₂↑. Phản ứng tỏa nhiệt lớn đốt cháy khí H₂ sinh ra.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'oxygen_foam_fountain',
    title: '💨 Vòi Phun Khí O₂ Mãnh Liệt: H₂O₂ + MnO₂ xúc tác',
    description: 'Oxy già phân hủy bùng nổ với xúc tác MnO₂ tạo cột bọt khí Fresnel và luồng sương mù O₂ trắng xóa.',
    vesselKind: 'erlenmeyer',
    isShowcase: true,
    visualTag: 'Sủi bọt + Hơi mù O₂',
    steps: [
      {
        instruction: 'Bước 1: Rót 100 mL dung dịch Hydrogen peroxide (H₂O₂) vào bình tam giác.',
        narration: 'H₂O₂ kém bền, có thể phân hủy thành nước và khí oxygen khi có chất xúc tác.',
        vesselIndex: 0,
        addChem: { chemId: 'h2o2_3pct', volumeMl: 100, molarity: 1.0 },
      },
      {
        instruction: 'Bước 2: Cho 2g bột xúc tác Manganese(IV) oxide (MnO₂) màu đen vào bình.',
        narration: 'MnO₂ hạ thấp năng lượng hoạt hóa khiến khí O₂ sủi bọt mãnh liệt cùng hơi nước bốc lên nghi ngút!',
        vesselIndex: 0,
        addChem: { chemId: 'mno2', massGrams: 2, solidForm: 'bột' },
      },
      {
        instruction: 'Bước 3: Quan sát luồng khí O₂ thoát ra (có thể bấm "Thử que đóm" trên thanh công cụ).',
        narration: 'Hoàn thành! 2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'cl2_synthesis_green',
    title: '🧪 Điều Chế Khí Chlorine Vàng Lục (MnO₂ + HCl đặc)',
    description: 'Bình cầu đáy tròn đặt trên vòng bần sinh khí Cl₂ màu vàng lục đặc trưng.',
    vesselKind: 'round_flask',
    isShowcase: true,
    visualTag: 'Khí Cl₂ vàng lục',
    steps: [
      {
        instruction: 'Bước 1: Cho 3g bột MnO₂ đen vào bình cầu đáy tròn.',
        narration: 'MnO₂ là chất oxi hóa mạnh thường dùng điều chế khí Cl₂ trong phòng thí nghiệm.',
        vesselIndex: 0,
        addChem: { chemId: 'mno2', massGrams: 3, solidForm: 'bột' },
      },
      {
        instruction: 'Bước 2: Rót 60 mL Hydrochloric acid đặc (HCl 12M) vào bình cầu.',
        narration: 'Acid đặc oxi hóa Cl⁻ giải phóng đám mây khí Chlorine màu vàng lục bốc lên khỏi cổ bình cầu!',
        vesselIndex: 0,
        addChem: { chemId: 'hcl_conc', volumeMl: 60, molarity: 12 },
      },
      {
        instruction: 'Bước 3: Đun nhẹ bằng đèn cồn để tăng tốc độ phản ứng.',
        narration: 'Hoàn thành! MnO₂ + 4HCl(đặc) —t°→ MnCl₂ + Cl₂↑ (vàng lục) + 2H₂O.',
        vesselIndex: 0,
        heat: true,
        observe: true,
      },
    ],
  },
  {
    id: 'h2so4_conc_saccharose',
    title: '🐍 Rắn Carbon Đen: H₂SO₄ đặc than hóa Đường mía',
    description: 'Acid đặc hút nước biến đường trắng thành cột rắn carbon đen xốp dâng trào kèm hơi nước nóng.',
    vesselKind: 'beaker',
    isShowcase: true,
    visualTag: 'Cột Carbon dâng trào',
    steps: [
      {
        instruction: 'Bước 1: Cho 5g đường Saccharose (C₁₂H₂₂O₁₁) màu trắng vào cốc.',
        narration: 'Đường mía Saccharose là tinh thể màu trắng.',
        vesselIndex: 0,
        addChem: { chemId: 'saccharose', massGrams: 5, solidForm: 'bột' },
      },
      {
        instruction: 'Bước 2: Rót 30 mL Sulfuric acid đặc (H₂SO₄ 98%) vào cốc chứa đường.',
        narration: 'H₂SO₄ đặc hút nước cực mạnh biến đường thành cột carbon đen xốp trào khỏi miệng cốc và tỏa nhiệt mạnh!',
        vesselIndex: 0,
        addChem: { chemId: 'h2so4_conc', volumeMl: 30, molarity: 18 },
      },
      {
        instruction: 'Bước 3: Quan sát cột carbon đen xốp dâng cao kèm khí CO₂, SO₂ và hơi nước.',
        narration: 'Hoàn thành! C₁₂H₂₂O₁₁ —(H₂SO₄ đặc)→ 12C + 11H₂O; một phần C bị oxi hóa tiếp tạo CO₂↑ và SO₂↑.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'cu_hno3_conc',
    title: '🌫️ Cột Khí NO₂ Nâu Đỏ: Copper + HNO₃ đặc',
    description: 'Thanh đồng ánh kim tan trong HNO₃ đặc tạo dung dịch xanh ngọc lam và đám mây khí NO₂ nâu đỏ dày đặc.',
    vesselKind: 'beaker',
    isShowcase: true,
    visualTag: 'Đám mây NO₂ nâu đỏ',
    steps: [
      {
        instruction: 'Bước 1: Cho 2g thanh Copper (Cu) màu đỏ cam vào cốc.',
        narration: 'Cu đứng sau H nên không tan trong HCl, nhưng tan trong acid có tính oxi hóa mạnh như HNO₃.',
        vesselIndex: 0,
        addChem: { chemId: 'cu_solid', massGrams: 2, solidForm: 'lá/thanh' },
      },
      {
        instruction: 'Bước 2: Rót 40 mL Nitric acid đặc (HNO₃ 68%) vào cốc.',
        narration: 'Dung dịch chuyển màu xanh lam của Cu²⁺ và giải phóng luồng khí NO₂ màu nâu đỏ dày đặc!',
        vesselIndex: 0,
        addChem: { chemId: 'hno3_conc', volumeMl: 40, molarity: 15 },
      },
      {
        instruction: 'Bước 3: Quan sát khí NO₂ màu nâu đỏ bay lên và ghi nhận phương trình.',
        narration: 'Hoàn thành! Cu + 4HNO₃(đặc) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
];

const SHOWCASE_SYNCED_META: Record<string, { vesselKind?: VesselKind; isShowcase?: boolean; visualTag?: string }> = {
  tollens_mirror: { vesselKind: 'test_tube', isShowcase: true, visualTag: 'Gương bạc phản chiếu' },
  biuret_protein: { vesselKind: 'test_tube', isShowcase: true, visualTag: 'Phức tím hoàng gia' },
  thpt_copper_ammonia_complex: { vesselKind: 'erlenmeyer', isShowcase: true, visualTag: 'Xanh thẫm Sapphire' },
};

const SYNCED_PRESETS_3D: GuidedExperimentPreset[] = PRESET_EXPERIMENTS.map((p) => ({
  id: p.id,
  title: p.title.vi,
  description: p.subtitle.vi,
  ...(SHOWCASE_SYNCED_META[p.id] || {}),
  steps: p.guidedSteps.map((s, idx) => {
    const def = s.chemicalId ? CHEMICAL_INVENTORY.find((c) => c.id === s.chemicalId) : undefined;
    const stepAddChem =
      s.actionType === 'add_chemical' && s.chemicalId
        ? {
            chemId: s.chemicalId,
            massGrams: def?.state === 'solid' ? s.amount || 2 : undefined,
            volumeMl: def?.state !== 'solid' ? s.amount || 30 : undefined,
            molarity: 1.0,
            solidForm: (s.chemicalId === 'solid_cu' || s.chemicalId === 'solid_fe' || s.chemicalId === 'solid_al') ? ('lá/thanh' as SolidForm) : undefined,
          }
        : undefined;

    const extraChems =
      idx === 0 && p.initialChemicals
        ? p.initialChemicals
            .filter((ic) => !stepAddChem || ic.chemicalId !== stepAddChem.chemId)
            .map((ic) => {
              const icDef = CHEMICAL_INVENTORY.find((c) => c.id === ic.chemicalId);
              return {
                chemId: ic.chemicalId,
                massGrams: icDef?.state === 'solid' ? ic.amount || 2 : undefined,
                volumeMl: icDef?.state !== 'solid' ? ic.amount || 20 : undefined,
                molarity: 1.0,
                solidForm: (ic.chemicalId === 'solid_cu' || ic.chemicalId === 'solid_fe' || ic.chemicalId === 'solid_al') ? ('lá/thanh' as SolidForm) : undefined,
              };
            })
        : undefined;

    return {
      instruction: s.stepInstruction.vi,
      narration: s.pedagogyWhy.vi,
      vesselIndex: 0,
      addChem: stepAddChem,
      extraChems,
      heat: s.actionType === 'toggle_burner' || s.actionType === 'toggle_hotplate',
      stir: s.actionType === 'toggle_stirrer',
      observe: s.actionType === 'observe',
    };
  }),
})).filter((p) => p.steps.length > 0);

export const GUIDED_PRESETS_3D: GuidedExperimentPreset[] = [...SYNCED_PRESETS_3D, ...EXTRA_CURRICULUM_PRESETS_3D];

export const SHOWCASE_PRESETS_3D: GuidedExperimentPreset[] = GUIDED_PRESETS_3D.filter((p) => p.isShowcase);

const VESSEL_LABEL_MAP: Record<VesselKind, string> = {
  beaker: 'Cốc thủy tinh',
  erlenmeyer: 'Bình tam giác',
  test_tube: 'Ống nghiệm',
  volumetric_flask: 'Bình định mức',
  graduated_cylinder: 'Ống đong chia vạch',
  round_flask: 'Bình cầu đáy tròn',
  watch_glass: 'Chén sứ nung',
  burette: 'Buret chuẩn độ',
  separatory_funnel: 'Phễu chiết tách lớp',
  crystallizing_dish: 'Chậu kết tinh',
};

const VESSEL_MAX_VOL_MAP: Record<VesselKind, number> = {
  beaker: 250,
  erlenmeyer: 250,
  test_tube: 50,
  volumetric_flask: 250,
  graduated_cylinder: 100,
  round_flask: 250,
  watch_glass: 60,
  burette: 50,
  separatory_funnel: 250,
  crystallizing_dish: 200,
};

function createDefaultVessels(kind: VesselKind = 'beaker'): LabVessel3D[] {
  const maxVol = VESSEL_MAX_VOL_MAP[kind];
  const base1: LabVessel3D = {
    id: 'vessel_1',
    label: `${VESSEL_LABEL_MAP[kind]} 1 (${maxVol} mL)`,
    kind,
    position: [0, 0, 0],
    contents: [],
    liquidVolumeMl: 0,
    maxVolumeMl: maxVol,
    liquidColorHex: '#e0f2fe',
    liquidOpacity: 0.25,
    precipitateColorHex: null,
    precipitateName: null,
    gasBubbles: false,
    gasColorHex: '#ffffff',
    gasName: null,
    gasFormula: null,
    sodiumFlameEffect: false,
    hasSilverMirror: false,
    hasLayerSeparation: false,
    isBoiling: false,
    hasVapor: false,
    isStirring: false,
    isElectrolyzing: false,
    flameTestColorHex: null,
    flameTestLabel: null,
    temperature: 25,
    ph: 7.0,
    isHeated: false,
    tiltAngle: 0,
    reactionIntensity: 1.0,
    reactionLevel: 'calm',
    hasExploded: false,
    isShattered: false,
    indicatorNote: null,
    metalSolids: [],
    detectedEquations: [],
  };
  return [base1];
}

const BENCH_REAGENT_SLOTS: Array<[number, number, number]> = [
  [-0.78, 0, 0.44],
  [0.78, 0, 0.44],
  [-1.12, 0, -0.02],
  [1.12, 0, -0.02],
  [-0.56, 0, 0.82],
  [0.56, 0, 0.82],
  [-1.46, 0, 0.44],
  [1.46, 0, 0.44],
  [-0.96, 0, 0.88],
  [0.96, 0, 0.88],
  [-1.82, 0, 0.08],
  [1.82, 0, 0.08],
];

function findOpenBenchSlot(
  vessels: LabVessel3D[],
  reagents: BenchReagent3D[]
): [number, number, number] {
  const isClear = (x: number, z: number) => {
    for (const v of vessels) {
      if (Math.hypot(x - v.position[0], z - v.position[2]) < 0.56) return false;
    }
    for (const r of reagents) {
      if (Math.hypot(x - r.position[0], z - r.position[2]) < 0.34) return false;
    }
    return true;
  };

  for (const slot of BENCH_REAGENT_SLOTS) {
    if (isClear(slot[0], slot[2])) return slot;
  }

  for (const z of [0.65, 1.02, 0.22, -0.35]) {
    for (const x of [-0.9, 0.9, -1.35, 1.35, -1.8, 1.8, -2.2, 2.2]) {
      if (isClear(x, z)) return [x, 0, z];
    }
  }
  return [-0.85, 0, 0.65];
}

function clampBenchPosition(pos: [number, number, number]): [number, number, number] {
  const x = Math.max(-2.85, Math.min(2.85, pos[0]));
  const z = Math.max(-1.18, Math.min(1.48, pos[2]));
  return [Number(x.toFixed(3)), 0, Number(z.toFixed(3))];
}

interface Lab3DStore {
  vessels: LabVessel3D[];
  selectedVesselId: string;
  benchReagents: BenchReagent3D[];
  selectedReagentId: string | null;
  activeDrag: ActiveDragState | null;
  manualStepFeedback: ManualStepFeedback | null;
  interactionMode: 'manual' | 'guided';
  activePresetId: string;
  guidedStepIndex: number;
  isPlayingGuided: boolean;
  isAiChatOpen: boolean;
  safetyAlert: SafetyAlertState | null;
  explosionEvent: ExplosionEventState | null;
  pouringState: PouringAnimationState | null;
  addingState: AddingAnimationState | null;

  selectVessel: (id: string) => void;
  setInteractionMode: (mode: 'manual' | 'guided') => void;
  setIsAiChatOpen: (open: boolean) => void;
  clearSafetyAlert: () => void;
  clearExplosionEvent: () => void;
  clearManualStepFeedback: () => void;
  setActiveDrag: (drag: ActiveDragState | null) => void;
  replaceShatteredVessel: (vesselId: string) => void;
  spawnVessel: (kind: VesselKind) => void;
  moveVessel: (vesselId: string, position: [number, number, number]) => void;
  removeVessel: (id: string) => void;
  clearVessel: (id: string) => void;
  placeReagentOnBench: (payload: {
    chemId: string;
    volumeMl?: number;
    molarity?: number;
    massGrams?: number;
    solidForm?: SolidForm;
    sourceWorldPos?: [number, number, number];
    sourceRotY?: number;
  }) => void;
  selectBenchReagent: (id: string | null) => void;
  toggleReagentCap: (id: string) => void;
  updateBenchReagentDose: (
    id: string,
    patch: { volumeMl?: number; molarity?: number; massGrams?: number; solidForm?: SolidForm }
  ) => void;
  moveBenchReagent: (id: string, position: [number, number, number]) => void;
  dispenseBenchReagentToVessel: (
    reagentId: string,
    vesselId: string,
    dropWorldPos?: [number, number, number]
  ) => void;
  removeBenchReagent: (id: string) => void;
  clearBenchReagents: () => void;
  addChemicalToVessel: (
    vesselId: string,
    payload: {
      chemId: string;
      volumeMl?: number;
      molarity?: number;
      massGrams?: number;
      solidForm?: SolidForm;
      sourceWorldPos?: [number, number, number];
      returnWorldPos?: [number, number, number];
      sourceRotY?: number;
      fromBenchReagentId?: string;
      skipShelfApproach?: boolean;
    }
  ) => void;
  pourBetweenVessels: (fromId: string, toId: string) => void;
  toggleHeatVessel: (vesselId: string) => void;
  setVesselHeaterMode: (vesselId: string, mode: 'burner' | 'hotplate') => void;
  toggleTripodVessel: (vesselId: string) => void;
  toggleMembraneVessel: (vesselId: string) => void;
  toggleFlameLoopVessel: (vesselId: string) => void;
  toggleStirVessel: (vesselId: string) => void;
  toggleElectrolyzeVessel: (vesselId: string) => void;
  resetLab: () => void;

  selectGuidedPreset: (presetId: string) => void;
  launchShowcasePreset: (presetId: string) => void;
  nextGuidedStep: () => void;
  prevGuidedStep: () => void;
  setIsPlayingGuided: (playing: boolean) => void;
  loadPresetInto3D: (presetId: string) => void;
}

export const useLab3DStore = create<Lab3DStore>((set, get) => ({
  vessels: createDefaultVessels(),
  selectedVesselId: 'vessel_1',
  benchReagents: [],
  selectedReagentId: null,
  activeDrag: null,
  manualStepFeedback: null,
  interactionMode: 'manual',
  activePresetId: GUIDED_PRESETS_3D[0]?.id || '',
  guidedStepIndex: -1,
  isPlayingGuided: false,
  isAiChatOpen: true,
  safetyAlert: null,
  explosionEvent: null,
  pouringState: null,
  addingState: null,

  selectVessel: (id) => set({ selectedVesselId: id }),
  setInteractionMode: (mode) =>
    set((state) => ({
      interactionMode: mode,
      isPlayingGuided: false,
      activeDrag: null,
      ...(mode === 'guided'
        ? { benchReagents: [], selectedReagentId: null, manualStepFeedback: null }
        : { benchReagents: state.benchReagents }),
    })),
  setIsAiChatOpen: (open) => set({ isAiChatOpen: open }),
  clearSafetyAlert: () => set({ safetyAlert: null }),
  clearExplosionEvent: () => set({ explosionEvent: null }),
  clearManualStepFeedback: () => set({ manualStepFeedback: null }),
  setActiveDrag: (drag) => set({ activeDrag: drag }),

  replaceShatteredVessel: (vesselId) => {
    sound.playDropSound();
    const updated = get().vessels.map((v) =>
      v.id === vesselId
        ? evaluateVesselWithEngine({
            ...v,
            contents: [],
            isHeated: false,
            isStirring: false,
            isElectrolyzing: false,
            tiltAngle: 0,
            hasExploded: false,
            isShattered: false,
            shatteredAt: undefined,
          })
        : v
    );
    set({
      vessels: updated,
      explosionEvent: get().explosionEvent?.vesselId === vesselId ? null : get().explosionEvent,
      safetyAlert: null,
    });
  },

  spawnVessel: (kind) => {
    const vessels = get().vessels;
    if (vessels.length >= 6) return;
    const idx = vessels.length;
    const coords: Array<[number, number, number]> = [
      [0, 0, 0],
      [1.45, 0, 0],
      [-1.45, 0, 0],
      [2.5, 0, 0.8],
      [-2.5, 0, 0.8],
      [0, 0, 1.2],
    ];
    const pos = coords[idx] || [0, 0, 0];
    const newVessel: LabVessel3D = {
      ...createDefaultVessels(kind)[0],
      id: `vessel_${Date.now()}`,
      label: `${VESSEL_LABEL_MAP[kind]} ${idx + 1}`,
      kind,
      position: pos,
      maxVolumeMl: VESSEL_MAX_VOL_MAP[kind],
    };
    sound.playDropSound();
    set({ vessels: [...vessels, newVessel], selectedVesselId: newVessel.id });
  },

  moveVessel: (vesselId, position) => {
    const clamped = clampBenchPosition(position);
    sound.playGlassPlace();
    set({
      vessels: get().vessels.map((v) => (v.id === vesselId ? { ...v, position: clamped } : v)),
      selectedVesselId: vesselId,
    });
  },

  placeReagentOnBench: (payload) => {
    const rawId = payload.chemId;
    const engineId = TO_ENGINE_ID[rawId] || rawId;
    const def = CHEMICAL_INVENTORY.find((c) => c.id === rawId) || CHEMICAL_INVENTORY.find((c) => c.id === engineId);
    const shelfMeta = getShelfItemMeta(rawId) || getShelfItemMeta(engineId);
    const isSolid = def?.state === 'solid' || rawId === 'boiling_chips' || rawId === 'da_bot' || (payload.massGrams ?? 0) > 0;
    const resolvedSolidForm: SolidForm | undefined = isSolid
      ? payload.solidForm || getDefaultSolidForm(rawId)
      : undefined;
    const isAlkali = rawId === 'solid_na' || rawId === 'na' || rawId === 'k' || rawId === 'li';
    const resolvedVolumeMl = !isSolid
      ? payload.volumeMl ?? (def?.category === 'indicator' ? 3 : 30)
      : undefined;
    const resolvedMassGrams = isSolid
      ? payload.massGrams ?? (isAlkali ? 0.5 : 2.0)
      : undefined;
    const resolvedMolarity = def?.state === 'aqueous' ? payload.molarity ?? 1.0 : undefined;

    const current = get().benchReagents;
    const existing = current.find(
      (r) => r.chemId === rawId && (!isSolid || r.solidForm === resolvedSolidForm)
    );
    const chemNameVi = def?.name.vi || (rawId === 'boiling_chips' ? 'Đá bọt điều hòa sôi' : rawId);
    const chemNameEn = def?.name.en || (rawId === 'boiling_chips' ? 'Porous Boiling Chips' : rawId);
    const feedbackId = Date.now() + Math.floor(Math.random() * 1000);

    if (existing) {
      sound.playGlassPlace();
      const updated = current.map((r) =>
        r.id === existing.id
          ? {
              ...r,
              volumeMl: resolvedVolumeMl,
              molarity: resolvedMolarity,
              massGrams: resolvedMassGrams,
              solidForm: resolvedSolidForm,
              spawnedAt: performance.now(),
            }
          : r
      );
      set({
        benchReagents: updated,
        selectedReagentId: existing.id,
        manualStepFeedback: {
          id: feedbackId,
          type: 'info',
          messageVi: existing.isUncapped
            ? `🧪 ${chemNameVi} đã mở nắp trên bàn — kéo chai thả lên miệng bình để rót!`
            : `🧪 Đã cập nhật liều ${chemNameVi} trên bàn — bước tiếp theo: nhấp vào chai để mở nắp!`,
          messageEn: existing.isUncapped
            ? `🧪 ${chemNameEn} is uncapped on the bench — drag and drop it over a vessel to dispense!`
            : `🧪 Updated ${chemNameEn} on the bench — next step: click the bottle to uncap!`,
        },
      });
      setTimeout(() => {
        if (get().manualStepFeedback?.id === feedbackId) set({ manualStepFeedback: null });
      }, 4800);
      return;
    }

    if (current.length >= 10) {
      sound.playBeep();
      set({
        manualStepFeedback: {
          id: feedbackId,
          type: 'warning',
          messageVi: '⚠️ Bàn đã có tối đa 10 chai hóa chất — hãy cất bớt chai về kệ trước khi lấy thêm.',
          messageEn: '⚠️ Bench is full (max 10 reagent bottles) — return a bottle to the shelf first.',
        },
      });
      setTimeout(() => {
        if (get().manualStepFeedback?.id === feedbackId) set({ manualStepFeedback: null });
      }, 4500);
      return;
    }

    const slot = findOpenBenchSlot(get().vessels, current);
    const newReagent: BenchReagent3D = {
      id: `reagent_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      chemId: rawId,
      position: slot,
      volumeMl: resolvedVolumeMl,
      molarity: resolvedMolarity,
      massGrams: resolvedMassGrams,
      solidForm: resolvedSolidForm,
      isUncapped: false,
      dispenseCount: 0,
      spawnedAt: performance.now(),
      sourceWorldPos: payload.sourceWorldPos || shelfMeta?.worldPos,
      sourceRotY: payload.sourceRotY ?? shelfMeta?.worldRotY ?? 0,
    };

    sound.playGlassPlace();
    set({
      benchReagents: [...current, newReagent],
      selectedReagentId: newReagent.id,
      manualStepFeedback: {
        id: feedbackId,
        type: 'info',
        messageVi: `Đã đặt ${chemNameVi} lên bàn! Bước tiếp theo: nhấp vào chai để mở nắp, rồi kéo thả vào bình.`,
        messageEn: `Placed ${chemNameEn} on the bench! Next: click the bottle to uncap, then drag & drop onto a vessel.`,
      },
    });
    setTimeout(() => {
      if (get().manualStepFeedback?.id === feedbackId) set({ manualStepFeedback: null });
    }, 5200);
  },

  selectBenchReagent: (id) => set({ selectedReagentId: id }),

  toggleReagentCap: (id) => {
    const target = get().benchReagents.find((r) => r.id === id);
    if (!target) return;
    const nextOpen = !target.isUncapped;
    sound.playCapToggle(nextOpen);

    const def = CHEMICAL_INVENTORY.find((c) => c.id === target.chemId);
    const nameVi = def?.name.vi || (target.chemId === 'boiling_chips' ? 'Đá bọt' : target.chemId);
    const nameEn = def?.name.en || (target.chemId === 'boiling_chips' ? 'Boiling Chips' : target.chemId);
    const feedbackId = Date.now() + Math.floor(Math.random() * 1000);

    set({
      benchReagents: get().benchReagents.map((r) =>
        r.id === id ? { ...r, isUncapped: nextOpen } : r
      ),
      selectedReagentId: id,
      manualStepFeedback: {
        id: feedbackId,
        type: nextOpen ? 'success' : 'info',
        messageVi: nextOpen
          ? `🔓 Đã mở nắp ${nameVi}! Bây giờ hãy kéo chai lên trên miệng bình rồi thả để cho hóa chất.`
          : `🔒 Đã đậy nắp ${nameVi} an toàn.`,
        messageEn: nextOpen
          ? `🔓 Uncapped ${nameEn}! Now drag the bottle over a vessel and drop to dispense.`
          : `🔒 Safely recapped ${nameEn}.`,
      },
    });
    setTimeout(() => {
      if (get().manualStepFeedback?.id === feedbackId) set({ manualStepFeedback: null });
    }, 4500);
  },

  updateBenchReagentDose: (id, patch) => {
    set({
      benchReagents: get().benchReagents.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  },

  moveBenchReagent: (id, position) => {
    const clamped = clampBenchPosition(position);
    sound.playGlassPlace();
    set({
      benchReagents: get().benchReagents.map((r) => (r.id === id ? { ...r, position: clamped } : r)),
      selectedReagentId: id,
    });
  },

  dispenseBenchReagentToVessel: (reagentId, vesselId, dropWorldPos) => {
    const reagent = get().benchReagents.find((r) => r.id === reagentId);
    const vessel = get().vessels.find((v) => v.id === vesselId);
    if (!reagent || !vessel) return;

    const def = CHEMICAL_INVENTORY.find((c) => c.id === reagent.chemId);
    const nameVi = def?.name.vi || (reagent.chemId === 'boiling_chips' ? 'Đá bọt' : reagent.chemId);
    const nameEn = def?.name.en || (reagent.chemId === 'boiling_chips' ? 'Boiling Chips' : reagent.chemId);
    const feedbackId = Date.now() + Math.floor(Math.random() * 1000);

    if (!reagent.isUncapped) {
      sound.playBeep();
      set({
        selectedReagentId: reagent.id,
        manualStepFeedback: {
          id: feedbackId,
          type: 'warning',
          messageVi: `🔒 Chai ${nameVi} đang đóng nắp! Hãy nhấp vào chai (hoặc bấm "Mở nắp") trước khi rót.`,
          messageEn: `🔒 ${nameEn} is still capped! Click the bottle (or press "Uncap") before pouring.`,
        },
      });
      setTimeout(() => {
        if (get().manualStepFeedback?.id === feedbackId) set({ manualStepFeedback: null });
      }, 4500);
      return;
    }

    if (vessel.isShattered) {
      get().addChemicalToVessel(vessel.id, { chemId: reagent.chemId });
      return;
    }

    const prevExplosionId = get().explosionEvent?.id;
    get().addChemicalToVessel(vessel.id, {
      chemId: reagent.chemId,
      volumeMl: reagent.volumeMl,
      molarity: reagent.molarity,
      massGrams: reagent.massGrams,
      solidForm: reagent.solidForm,
      sourceWorldPos: dropWorldPos || reagent.position,
      returnWorldPos: reagent.position,
      sourceRotY: 0,
      fromBenchReagentId: reagent.id,
      skipShelfApproach: Boolean(dropWorldPos),
    });

    const didExplode = get().explosionEvent?.id !== prevExplosionId && Boolean(get().explosionEvent);
    set({
      selectedVesselId: vessel.id,
      selectedReagentId: reagent.id,
      benchReagents: get().benchReagents.map((r) =>
        r.id === reagent.id ? { ...r, dispenseCount: r.dispenseCount + 1 } : r
      ),
      manualStepFeedback: didExplode
        ? null
        : {
            id: feedbackId,
            type: 'success',
            messageVi: `✅ Đã cho ${reagent.massGrams ? `${reagent.massGrams}g` : `${reagent.volumeMl ?? 30} mL`} ${nameVi} vào ${vessel.label.split('(')[0].trim()}! Bạn có thể rót thêm, đậy nắp hoặc chọn hóa chất tiếp theo.`,
            messageEn: `✅ Dispensed ${reagent.massGrams ? `${reagent.massGrams}g` : `${reagent.volumeMl ?? 30} mL`} ${nameEn} into ${vessel.label.split('(')[0].trim()}!`,
          },
    });
    setTimeout(() => {
      if (get().manualStepFeedback?.id === feedbackId) set({ manualStepFeedback: null });
    }, 4500);
  },

  removeBenchReagent: (id) => {
    sound.playGlassPlace();
    const remaining = get().benchReagents.filter((r) => r.id !== id);
    const nextSelected =
      get().selectedReagentId === id ? remaining[remaining.length - 1]?.id ?? null : get().selectedReagentId;
    set({
      benchReagents: remaining,
      selectedReagentId: nextSelected,
      activeDrag: get().activeDrag?.id === id ? null : get().activeDrag,
    });
  },

  clearBenchReagents: () => {
    sound.playGlassPlace();
    set({ benchReagents: [], selectedReagentId: null, activeDrag: null, manualStepFeedback: null });
  },

  removeVessel: (id) => {
    const vessels = get().vessels;
    if (vessels.length <= 1) return;
    const remaining = vessels.filter((v) => v.id !== id);
    const nextSelected = get().selectedVesselId === id ? remaining[0].id : get().selectedVesselId;
    set({ vessels: remaining, selectedVesselId: nextSelected });
  },

  clearVessel: (id) => {
    sound.playDropSound();
    const updated = get().vessels.map((v) =>
      v.id === id
        ? evaluateVesselWithEngine({
            ...v,
            contents: [],
            isHeated: false,
            isStirring: false,
            isElectrolyzing: false,
            tiltAngle: 0,
            hasExploded: false,
            isShattered: false,
            shatteredAt: undefined,
          })
        : v
    );
    set({
      vessels: updated,
      explosionEvent: get().explosionEvent?.vesselId === id ? null : get().explosionEvent,
    });
  },

  addChemicalToVessel: (vesselId, payload) => {
    const rawId = payload.chemId;
    const engineId = TO_ENGINE_ID[rawId] || rawId;
    const def = CHEMICAL_INVENTORY.find((c) => c.id === rawId) || CHEMICAL_INVENTORY.find((c) => c.id === engineId);
    const vessels = get().vessels;
    const target = vessels.find((v) => v.id === vesselId);
    if (!target) return;

    if (target.isShattered) {
      sound.playBeep();
      set({
        safetyAlert: {
          title: 'Bình thủy tinh đã bị vỡ!',
          message: 'Hãy bấm "Dọn dẹp & Thay bình mới" (hoặc nút Đổ rỗng) trước khi tiếp tục thêm hóa chất.',
        },
      });
      return;
    }

    const addedVol = def?.state === 'solid' ? 0 : payload.volumeMl ?? 25;
    const addedMass = def?.state === 'solid' ? payload.massGrams ?? 2 : 0;
    const isSolid = def?.state === 'solid' || addedMass > 0;
    const resolvedSolidForm: SolidForm | undefined = isSolid
      ? payload.solidForm || getDefaultSolidForm(rawId)
      : undefined;

    // Kiểm tra xung đột hóa chất nguy hiểm gây NỔ & VỠ BÌNH
    const prevIds = new Set(target.contents.map((c) => c.chemId));
    const nextIds = new Set([...prevIds, engineId]);
    const hasConcH2SO4Before = prevIds.has('h2so4_conc');
    const isStrongAcid = (id: string) =>
      id === 'hcl_1m' || id === 'hcl_conc' || id === 'h2so4_1m' || id === 'h2so4_conc' || id === 'hno3_1m' || id === 'hno3_conc';
    const isAlkali = (id: string) => id === 'solid_na' || id === 'na' || id === 'k' || id === 'li';
    const isFlammableOrganic = (id: string) =>
      id === 'ethanol' || id === 'glycerol' || id === 'saccharose' || id === 'glucose';

    const prevAlkaliGrams = target.contents
      .filter((c) => isAlkali(c.chemId))
      .reduce((acc, c) => acc + (c.massGrams || 0), 0);
    const totalAlkaliGrams = prevAlkaliGrams + (isAlkali(engineId) ? addedMass : 0);
    const hasWaterLike =
      nextIds.has('h2o_distilled') ||
      target.contents.some((c) => c.volumeMl > 0) ||
      addedVol > 0;

    let detectedExplosion: Omit<ExplosionEventState, 'id' | 'vesselId' | 'at' | 'colorHex'> | null = null;

    // 1. Rót nước (hoặc dung dịch loãng) vào H2SO4 đặc
    if (hasConcH2SO4Before && (engineId === 'h2o_distilled' || (addedVol >= 15 && !isStrongAcid(engineId) && engineId !== 'saccharose' && engineId !== 'glucose'))) {
      detectedExplosion = {
        titleVi: '💥 NỔ SÔI ĐỘT NGỘT & VỠ BÌNH: Rót nước vào H₂SO₄ đặc!',
        titleEn: '💥 FLASH-BOIL EXPLOSION & SHATTERED VESSEL: Water poured into conc. H₂SO₄!',
        causeVi:
          'Nước nhẹ hơn H₂SO₄ đặc nổi trên bề mặt và bị hydrat hóa tỏa nhiệt cực lớn tức thời, làm nước sôi bùng lên, bắn acid đặc và gây sốc nhiệt nứt vỡ bình thủy tinh!',
        causeEn:
          'Water floats on denser conc. H₂SO₄ and releases intense hydration heat instantaneously, causing violent flash boiling, acid spattering, and thermal-shock glass shatter!',
        ruleVi: 'QUY TẮC BẮT BUỘC: Luôn rót từ từ H₂SO₄ đặc vào nước theo đũa thủy tinh, tuyệt đối KHÔNG làm ngược lại.',
        ruleEn: 'MANDATORY RULE: Always pour conc. H₂SO₄ slowly into water along a glass rod — NEVER add water to concentrated acid.',
        equation: 'H₂SO₄ (đặc) + H₂O ⟶ H₃O⁺ + HSO₄⁻  (ΔH << 0 · Tỏa nhiệt cực mạnh!)',
      };
    }
    // 2. Kim loại kiềm (Na / K / Li) gặp Acid mạnh (HCl / H2SO4 / HNO3)
    else if (
      ([...nextIds].some((id) => isAlkali(id)) && [...nextIds].some((id) => isStrongAcid(id)))
    ) {
      const sym = nextIds.has('k') ? 'K' : nextIds.has('li') ? 'Li' : 'Na';
      detectedExplosion = {
        titleVi: `💥 PHẢN ỨNG NỔ DỮ DỘI & VỠ BÌNH: Kim loại kiềm ${sym} + Acid mạnh!`,
        titleEn: `💥 VIOLENT EXPLOSION & SHATTERED VESSEL: Alkali Metal ${sym} + Strong Acid!`,
        causeVi: `Kim loại kiềm ${sym} phản ứng siêu nhanh với ion H⁺ của acid mạnh, giải phóng lượng khí H₂ khổng lồ kèm tia lửa làm hỗn hợp H₂/O₂ kích nổ phá vỡ bình thủy tinh!`,
        causeEn: `Alkali metal ${sym} reacts violently with strong acid H⁺ ions, rapidly generating superheated H₂ gas that ignites and shatters the glass vessel!`,
        ruleVi: 'QUY TẮC AN TOÀN: Tuyệt đối KHÔNG cho kim loại kiềm (Na, K, Li) tác dụng trực tiếp với dung dịch acid mạnh.',
        ruleEn: 'SAFETY RULE: Never react alkali metals (Na, K, Li) directly with strong acids.',
        equation: `2${sym} + 2H⁺ ⟶ 2${sym}⁺ + H₂↑ (Kích nổ dữ dội!)`,
      };
    }
    // 3. Lượng lớn kim loại kiềm (K >= 1.5g hoặc Na >= 2.5g) trong nước
    else if (
      [...nextIds].some((id) => isAlkali(id)) &&
      hasWaterLike &&
      ((nextIds.has('k') && totalAlkaliGrams >= 1.5) || totalAlkaliGrams >= 2.5)
    ) {
      const sym = nextIds.has('k') ? 'K' : 'Na';
      detectedExplosion = {
        titleVi: `💥 NỔ KHÍ HYDRO & VỠ BÌNH: Quá liều ${sym} (${totalAlkaliGrams.toFixed(1)}g) trong nước!`,
        titleEn: `💥 HYDROGEN DETONATION & SHATTERED VESSEL: Excess ${sym} (${totalAlkaliGrams.toFixed(1)}g) in Water!`,
        causeVi: `Khối lượng ${sym} quá lớn tỏa nhiệt mãnh liệt, khí H₂ bốc cháy tạo sóng xung kích phá vỡ thành bình và bắn tung dung dịch kiềm ăn mòn!`,
        causeEn: `Excess ${sym} releases extreme exothermic heat, igniting H₂ gas with a shockwave that shatters the vessel and sprays caustic alkali!`,
        ruleVi: 'QUY TẮC AN TOÀN: Chỉ dùng mẩu kim loại kiềm cỡ hạt đậu nhỏ (< 0.8g) trong chậu thủy tinh rộng và đeo kính bảo hộ.',
        ruleEn: 'SAFETY RULE: Use only a tiny pea-sized piece (< 0.8g) of alkali metal in a wide vessel with eye protection.',
        equation: `2${sym} + 2H₂O ⟶ 2${sym}OH + H₂↑  |  2H₂ + O₂ —💥→ 2H₂O`,
      };
    }
    // 4. KMnO4 + H2SO4 đặc + chất hữu cơ dễ cháy (tạo Mn2O7 tự bốc cháy nổ)
    else if (
      nextIds.has('kmno4') &&
      nextIds.has('h2so4_conc') &&
      [...nextIds].some((id) => isFlammableOrganic(id))
    ) {
      detectedExplosion = {
        titleVi: '💥 NỔ OXI HÓA CỰC MẠNH & VỠ BÌNH: KMnO₄ + H₂SO₄ đặc + Chất hữu cơ!',
        titleEn: '💥 EXTREME OXIDIZER EXPLOSION & SHATTER: KMnO₄ + Conc. H₂SO₄ + Organic!',
        causeVi:
          'Hỗn hợp KMnO₄ và H₂SO₄ đặc sinh ra chất oxi hóa cực không bền Mn₂O₇; khi chạm vào Ethanol/Glycerol/Đường lập tức kích nổ bốc cháy dữ dội làm vỡ bình!',
        causeEn:
          'KMnO₄ with conc. H₂SO₄ forms unstable manganese heptoxide (Mn₂O₇), which violently detonates upon contacting flammable organics!',
        ruleVi: 'QUY TẮC AN TOÀN: Không bao giờ trộn chất oxi hóa mạnh (KMnO₄ + acid đặc) với dung môi hữu cơ dễ cháy.',
        ruleEn: 'SAFETY RULE: Never mix strong oxidizers (KMnO₄ + conc. H₂SO₄) with flammable organic compounds.',
        equation: '2KMnO₄ + 2H₂SO₄(đặc) ⟶ Mn₂O₇ (dễ nổ!) + 2KHSO₄ + H₂O',
      };
    }
    // 5. HNO3 đặc + Ethanol (phản ứng oxi hóa tự tăng tốc gây nổ)
    else if (nextIds.has('hno3_conc') && nextIds.has('ethanol')) {
      detectedExplosion = {
        titleVi: '💥 NỔ NHIỆT PHẢN ỨNG & VỠ BÌNH: HNO₃ đặc + Ethanol!',
        titleEn: '💥 RUNAWAY REDOX EXPLOSION & SHATTER: Conc. HNO₃ + Ethanol!',
        causeVi:
          'Nitric acid đặc oxi hóa Ethanol tỏa nhiệt tự tăng tốc, sinh lượng lớn khí NO₂ nâu đỏ và áp suất hơi đột ngột gây nổ bắn vỡ bình!',
        causeEn:
          'Concentrated nitric acid violently oxidizes ethanol in a runaway exothermic reaction, producing dense NO₂ gas pressure that shatters the glass!',
        ruleVi: 'QUY TẮC AN TOÀN: Tuyệt đối không trộn HNO₃ đặc trực tiếp với cồn Ethanol hoặc hợp chất hữu cơ dễ oxi hóa.',
        ruleEn: 'SAFETY RULE: Never mix concentrated HNO₃ directly with ethanol or easily oxidized organics.',
        equation: 'C₂H₅OH + 4HNO₃(đặc) ⟶ CH₃COOH + 4NO₂↑ + 3H₂O (Tỏa nhiệt gây nổ!)',
      };
    }

    let reactionTriggered = false;
    let gasTriggered = false;
    const nowMs = Date.now();
    const updated = vessels.map((v) => {
      if (v.id !== vesselId) return v;
      const prevEqCount = v.detectedEquations.length;
      const nextVessel = evaluateVesselWithEngine({
        ...v,
        isShattered: Boolean(detectedExplosion),
        shatteredAt: detectedExplosion ? nowMs : v.shatteredAt,
        isHeated: detectedExplosion ? false : v.isHeated,
        isStirring: detectedExplosion ? false : v.isStirring,
        isElectrolyzing: detectedExplosion ? false : v.isElectrolyzing,
        contents: [
          ...v.contents,
          {
            chemId: engineId,
            rawChemId: rawId,
            volumeMl: addedVol,
            molarity: payload.molarity ?? 1.0,
            massGrams: addedMass,
            solidForm: resolvedSolidForm,
          },
        ],
      });
      if (nextVessel.detectedEquations.length > prevEqCount) reactionTriggered = true;
      if (nextVessel.gasBubbles) gasTriggered = true;
      return nextVessel;
    });

    // Tạo animation 3D lấy ĐÚNG chai từ đúng vị trí trên kệ bay sang rót / nhỏ giọt / thả rắn
    const mode: ChemicalDeliveryMode = isSolid
      ? resolvedSolidForm === 'bột'
        ? 'solid_powder'
        : 'solid_piece'
      : addedVol <= 10 || def?.category === 'indicator'
      ? 'pipette_drop'
      : 'pour_liquid';

    const shelfMeta = getShelfItemMeta(rawId) || getShelfItemMeta(engineId);
    const rawColor = parseCssColorForThree(def?.color || '#bae6fd').color;
    const animColor = rawColor === '#ffffff' || rawColor === '#f8fafc' ? (isSolid ? '#f8fafc' : '#bae6fd') : rawColor;
    const animId = Date.now() + Math.floor(Math.random() * 1000);
    const isDirectDrop = Boolean(payload.skipShelfApproach);
    const durationMs = isDirectDrop
      ? mode === 'pour_liquid'
        ? 1220
        : mode === 'solid_powder'
        ? 1180
        : 1120
      : mode === 'pour_liquid'
      ? 1550
      : mode === 'solid_powder'
      ? 1500
      : 1420;

    const addingState: AddingAnimationState = {
      id: animId,
      vesselId,
      chemId: shelfMeta?.chem.id || rawId,
      mode,
      solidForm: resolvedSolidForm,
      isMetallicSolid: isMetallicSolidId(rawId),
      colorHex: animColor,
      chemName: def?.name.vi || rawId,
      formula: def?.formula || rawId,
      sourceWorldPos: payload.sourceWorldPos || shelfMeta?.worldPos,
      returnWorldPos: payload.returnWorldPos || payload.sourceWorldPos || shelfMeta?.worldPos,
      sourceRotY: payload.sourceRotY ?? shelfMeta?.worldRotY ?? 0,
      fromBenchReagentId: payload.fromBenchReagentId,
      skipShelfApproach: isDirectDrop,
      startedAt: performance.now(),
      durationMs,
    };

    if (detectedExplosion) {
      sound.playExplosionShatter();
      const explosionEvent: ExplosionEventState = {
        id: animId,
        vesselId,
        ...detectedExplosion,
        colorHex: animColor,
        at: nowMs,
      };
      set({
        vessels: updated,
        addingState: null,
        explosionEvent,
        safetyAlert: {
          title: detectedExplosion.titleVi,
          message: detectedExplosion.ruleVi,
        },
      });
      return;
    }

    sound.playDropSound();
    if (gasTriggered) setTimeout(() => sound.playBubblePop(), 320);
    if (reactionTriggered) setTimeout(() => sound.playSuccessChime(), 480);

    set({ vessels: updated, addingState });

    setTimeout(() => {
      if (get().addingState?.id === animId) {
        set({ addingState: null });
      }
    }, durationMs + 80);
  },

  pourBetweenVessels: (fromId, toId) => {
    if (fromId === toId || get().pouringState) return;
    const vessels = get().vessels;
    const fromV = vessels.find((v) => v.id === fromId);
    const toV = vessels.find((v) => v.id === toId);
    if (!fromV || !toV || fromV.contents.length === 0 || fromV.isShattered || toV.isShattered) return;

    // Bắt đầu animation rót qua phễu & đũa thủy tinh (1.4 giây)
    sound.playDropSound();
    set({
      pouringState: { fromId, toId, colorHex: fromV.liquidColorHex },
      vessels: vessels.map((v) => (v.id === fromId ? { ...v, tiltAngle: -0.78 } : v)),
    });

    setTimeout(() => {
      const currentVessels = get().vessels;
      const src = currentVessels.find((v) => v.id === fromId);
      const dst = currentVessels.find((v) => v.id === toId);
      if (!src || !dst) {
        set({ pouringState: null });
        return;
      }

      const dstHasConcH2SO4 = dst.contents.some((c) => c.chemId === 'h2so4_conc');
      const srcHasWater = src.contents.some((c) => c.chemId === 'h2o_distilled' || (c.volumeMl >= 15 && c.chemId !== 'h2so4_conc'));
      const combinedIds = new Set([...dst.contents.map((c) => c.chemId), ...src.contents.map((c) => c.chemId)]);
      const hasAlkali = combinedIds.has('solid_na') || combinedIds.has('na') || combinedIds.has('k') || combinedIds.has('li');
      const hasStrongAcid =
        combinedIds.has('hcl_1m') ||
        combinedIds.has('hcl_conc') ||
        combinedIds.has('h2so4_1m') ||
        combinedIds.has('h2so4_conc') ||
        combinedIds.has('hno3_1m') ||
        combinedIds.has('hno3_conc');
      const shouldExplode = (dstHasConcH2SO4 && srcHasWater) || (hasAlkali && hasStrongAcid) || (combinedIds.has('hno3_conc') && combinedIds.has('ethanol'));

      const nowMs = Date.now();
      const updated = currentVessels.map((v) => {
        if (v.id === fromId) {
          return evaluateVesselWithEngine({ ...v, contents: [], tiltAngle: 0 });
        }
        if (v.id === toId) {
          return evaluateVesselWithEngine({
            ...v,
            isShattered: shouldExplode,
            shatteredAt: shouldExplode ? nowMs : v.shatteredAt,
            isHeated: shouldExplode ? false : v.isHeated,
            contents: [...v.contents, ...src.contents],
          });
        }
        return v;
      });

      if (shouldExplode) {
        sound.playExplosionShatter();
        set({
          vessels: updated,
          selectedVesselId: toId,
          pouringState: null,
          explosionEvent: {
            id: nowMs,
            vesselId: toId,
            titleVi: '💥 NỔ HÓA CHẤT & VỠ BÌNH KHI RÓT CHẤT XUNG ĐỘT!',
            titleEn: '💥 CHEMICAL EXPLOSION & SHATTERED VESSEL ON POUR!',
            causeVi:
              'Hỗn hợp rót vào nhau gây tỏa nhiệt cực mạnh và sinh áp suất đột ngột làm nứt vỡ bình thủy tinh ngay tức thì!',
            causeEn:
              'Pouring these incompatible reagents together triggered a violent exothermic flash that shattered the glassware!',
            ruleVi: 'QUY TẮC AN TOÀN: Kiểm tra tương kỵ hóa chất trước khi rót trộn; luôn rót acid vào nước, không làm ngược lại.',
            ruleEn: 'SAFETY RULE: Always verify chemical compatibility before mixing; pour acid into water, never water into acid.',
            equation: dstHasConcH2SO4 ? 'H₂SO₄(đặc) + H₂O ⟶ H₃O⁺ + HSO₄⁻ (Sôi bùng & Nổ vỡ bình!)' : 'Phản ứng tỏa nhiệt / kích nổ cực mạnh!',
            colorHex: src.liquidColorHex,
            at: nowMs,
          },
        });
        return;
      }

      sound.playBubblePop();
      set({ vessels: updated, selectedVesselId: toId, pouringState: null });
    }, 1450);
  },

  toggleHeatVessel: (vesselId) => {
    const updated = get().vessels.map((v) =>
      v.id === vesselId ? evaluateVesselWithEngine({ ...v, isHeated: !v.isHeated }) : v
    );
    set({ vessels: updated });
  },

  setVesselHeaterMode: (vesselId, mode) => {
    sound.playDropSound();
    const updated = get().vessels.map((v) => {
      if (v.id !== vesselId) return v;
      const isSameActive = v.isHeated && v.heaterType === mode;
      return evaluateVesselWithEngine({
        ...v,
        isHeated: !isSameActive,
        heaterType: isSameActive ? 'auto' : mode,
      });
    });
    set({ vessels: updated });
  },

  toggleTripodVessel: (vesselId) => {
    sound.playDropSound();
    const updated = get().vessels.map((v) =>
      v.id === vesselId ? { ...v, hasTripod: !v.hasTripod } : v
    );
    set({ vessels: updated });
  },

  toggleMembraneVessel: (vesselId) => {
    sound.playDropSound();
    const updated = get().vessels.map((v) =>
      v.id === vesselId
        ? evaluateVesselWithEngine({
            ...v,
            hasMembrane: !v.hasMembrane,
            isElectrolyzing: !v.hasMembrane ? true : v.isElectrolyzing,
          })
        : v
    );
    set({ vessels: updated });
  },

  toggleFlameLoopVessel: (vesselId) => {
    sound.playDropSound();
    const updated = get().vessels.map((v) =>
      v.id === vesselId
        ? evaluateVesselWithEngine({
            ...v,
            isFlameLoop: !v.isFlameLoop,
            isHeated: !v.isFlameLoop ? true : v.isHeated,
          })
        : v
    );
    set({ vessels: updated });
  },

  toggleStirVessel: (vesselId) => {
    const updated = get().vessels.map((v) =>
      v.id === vesselId ? evaluateVesselWithEngine({ ...v, isStirring: !v.isStirring }) : v
    );
    set({ vessels: updated });
  },

  toggleElectrolyzeVessel: (vesselId) => {
    const updated = get().vessels.map((v) =>
      v.id === vesselId ? evaluateVesselWithEngine({ ...v, isElectrolyzing: !v.isElectrolyzing }) : v
    );
    set({ vessels: updated });
  },

  resetLab: () =>
    set({
      vessels: createDefaultVessels(),
      selectedVesselId: 'vessel_1',
      benchReagents: [],
      selectedReagentId: null,
      activeDrag: null,
      manualStepFeedback: null,
      guidedStepIndex: -1,
      isPlayingGuided: false,
      safetyAlert: null,
      explosionEvent: null,
    }),

  selectGuidedPreset: (presetId) => {
    const preset = GUIDED_PRESETS_3D.find((p) => p.id === presetId);
    set({
      vessels: createDefaultVessels(preset?.vesselKind || 'beaker'),
      selectedVesselId: 'vessel_1',
      benchReagents: [],
      selectedReagentId: null,
      activeDrag: null,
      manualStepFeedback: null,
      activePresetId: presetId,
      guidedStepIndex: -1,
      isPlayingGuided: false,
      safetyAlert: null,
    });
  },

  launchShowcasePreset: (presetId) => {
    const preset = GUIDED_PRESETS_3D.find((p) => p.id === presetId);
    if (!preset) return;
    set({
      interactionMode: 'guided',
      activePresetId: preset.id,
      vessels: createDefaultVessels(preset.vesselKind || 'beaker'),
      selectedVesselId: 'vessel_1',
      benchReagents: [],
      selectedReagentId: null,
      activeDrag: null,
      manualStepFeedback: null,
      guidedStepIndex: -1,
      isPlayingGuided: true,
      safetyAlert: null,
    });
    setTimeout(() => {
      get().nextGuidedStep();
    }, 80);
  },

  nextGuidedStep: () => {
    const {
      activePresetId,
      guidedStepIndex,
      vessels,
      addChemicalToVessel,
      toggleHeatVessel,
      toggleStirVessel,
      toggleElectrolyzeVessel,
    } = get();
    const preset = GUIDED_PRESETS_3D.find((p) => p.id === activePresetId);
    if (!preset) return;
    const nextIdx = guidedStepIndex + 1;
    if (nextIdx >= preset.steps.length) {
      set({ isPlayingGuided: false });
      return;
    }
    const step = preset.steps[nextIdx];
    const targetVessel = vessels[step.vesselIndex ?? 0] || vessels[0];
    if (step.addChem && targetVessel) {
      addChemicalToVessel(targetVessel.id, step.addChem);
    }
    if (step.extraChems && targetVessel) {
      for (const extra of step.extraChems) {
        addChemicalToVessel(targetVessel.id, extra);
      }
    }
    if (step.heat && targetVessel && !targetVessel.isHeated) {
      toggleHeatVessel(targetVessel.id);
    }
    if (step.stir && targetVessel && !targetVessel.isStirring) {
      toggleStirVessel(targetVessel.id);
    }
    if (step.electrolyze && targetVessel && !targetVessel.isElectrolyzing) {
      toggleElectrolyzeVessel(targetVessel.id);
    }
    if (step.observe) {
      sound.playSuccessChime();
    }
    set({ guidedStepIndex: nextIdx, selectedVesselId: targetVessel.id });
  },

  prevGuidedStep: () => {
    const { activePresetId, guidedStepIndex, selectGuidedPreset } = get();
    if (guidedStepIndex <= 0) {
      selectGuidedPreset(activePresetId);
      return;
    }
    const targetIdx = guidedStepIndex - 1;
    selectGuidedPreset(activePresetId);
    for (let i = 0; i <= targetIdx; i++) {
      get().nextGuidedStep();
    }
  },

  setIsPlayingGuided: (playing) => set({ isPlayingGuided: playing }),

  loadPresetInto3D: (presetId) => {
    const aliasMap: Record<string, string> = {
      electrolysis: 'electrolysis_cuso4_preset',
      'sodium-water': 'na_water_exothermic',
      titration: 'acid_base_titration',
      fe_cu_corrosion: 'thpt_electrochemical_corrosion',
    };
    const resolvedId = aliasMap[presetId] || presetId;
    const found = GUIDED_PRESETS_3D.find((p) => p.id === resolvedId) || GUIDED_PRESETS_3D[0];
    if (!found) return;
    set({
      interactionMode: 'guided',
      activePresetId: found.id,
      vessels: createDefaultVessels(found.vesselKind || 'beaker'),
      selectedVesselId: 'vessel_1',
      benchReagents: [],
      selectedReagentId: null,
      activeDrag: null,
      manualStepFeedback: null,
      guidedStepIndex: -1,
      isPlayingGuided: false,
    });
  },
}));
