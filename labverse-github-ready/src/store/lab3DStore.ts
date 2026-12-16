// src/store/lab3DStore.ts
// Zustand store đồng bộ thời gian thực giữa Kho hóa chất, Bàn thí nghiệm 3D, Engine phản ứng & Trợ lý AI
import { create } from 'zustand';
import { SolidForm } from '../data/chemistryDB';
import { CHEMICAL_INVENTORY, PRESET_EXPERIMENTS } from '../data/virtualLabData';
import { computeVesselPhysics, LabReactionResult, VesselState } from '../services/virtualLabEngine';
import { sound } from '../services/soundService';

export type VesselKind =
  | 'beaker'
  | 'erlenmeyer'
  | 'test_tube'
  | 'volumetric_flask'
  | 'graduated_cylinder'
  | 'round_flask'
  | 'watch_glass';

export interface VesselContentItem {
  chemId: string;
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
  indicatorNote: string | null;
  metalSolids: Array<LabReactionResult['metalSolids'][number] & { solidForm?: SolidForm }>;
  detectedEquations: Array<{ equation: string; title: string; type: string; explanation?: string }>;
}

export interface PouringAnimationState {
  fromId: string;
  toId: string;
  colorHex: string;
}

export interface SafetyAlertState {
  title: string;
  message: string;
}

export interface GuidedExperimentPreset {
  id: string;
  title: string;
  description: string;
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
    temperature: vessel.isHeated ? 88 : 25,
    isHeatedByBurner: vessel.isHeated,
    isHeatedByHotplate: false,
    hotplateTempSetting: 25,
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
      customGasName = 'Oxygen (Anot +) & Cu đỏ bám Catot (-)';
      extraEqs.push({
        equation: '2CuSO₄ + 2H₂O —đpdd→ 2Cu↓ (catot) + O₂↑ (anot) + 2H₂SO₄',
        title: 'Điện phân dung dịch CuSO₄ (điện cực trơ)',
        type: 'electrolysis',
      });
    } else if (chemIds.has('nacl')) {
      customGasLabel = 'H₂ + Cl₂';
      customGasName = 'H₂ (Catot) & Cl₂ vàng lục (Anot)';
      extraEqs.push({
        equation: '2NaCl + 2H₂O —đpdd cmn→ 2NaOH + H₂↑ + Cl₂↑',
        title: 'Điện phân dung dịch NaCl có màng ngăn',
        type: 'electrolysis',
      });
    } else {
      customGasLabel = 'H₂ + O₂';
      customGasName = 'Điện phân nước: H₂ (Catot) & O₂ (Anot)';
      extraEqs.push({
        equation: '2H₂O —đp→ 2H₂↑ + O₂↑',
        title: 'Điện phân nước',
        type: 'electrolysis',
      });
    }
  }

  // Màu ngọn lửa thử kim loại nhóm IA / IIA
  let flameColor: string | null = null;
  let flameLabel: string | null = null;
  if (vessel.isHeated) {
    if (chemIds.has('li')) { flameColor = '#db2777'; flameLabel = 'Li⁺: Đỏ tía'; }
    else if (chemIds.has('na') || chemIds.has('nacl') || chemIds.has('naoh_1m')) { flameColor = '#facc15'; flameLabel = 'Na⁺: Vàng tươi'; }
    else if (chemIds.has('k') || chemIds.has('koh') || chemIds.has('ki')) { flameColor = '#c084fc'; flameLabel = 'K⁺: Tím nhạt'; }
    else if (chemIds.has('ca') || chemIds.has('caoh2')) { flameColor = '#f97316'; flameLabel = 'Ca²⁺: Đỏ cam'; }
    else if (chemIds.has('ba') || chemIds.has('baoh2') || chemIds.has('bacl2')) { flameColor = '#84cc16'; flameLabel = 'Ba²⁺: Lục hơi vàng'; }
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
  const hasNa = chemIds.has('na');
  const hasK = chemIds.has('k');
  const hasAcid = chemIds.has('hcl_1m') || chemIds.has('h2so4_1m') || chemIds.has('hno3_1m') || chemIds.has('hcl_conc');
  const hasWater = chemIds.has('h2o_distilled') || vessel.contents.some((c) => c.volumeMl > 0);
  const hasH2O2MnO2 = chemIds.has('h2o2_3pct') && chemIds.has('mno2');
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

  // Map solidForm lên metalSolids để render đúng hình dạng Bột / Viên / Thanh
  const enrichedSolids = result.metalSolids.map((s) => {
    const matched = vessel.contents.find((c) => c.chemId === s.id && c.solidForm);
    return { ...s, solidForm: matched?.solidForm || 'viên' };
  });
  if (chemIds.has('cuo')) {
    const cuoItem = vessel.contents.find((c) => c.chemId === 'cuo');
    enrichedSolids.push({
      id: 'cuo',
      name: 'Copper(II) oxide',
      formula: 'CuO',
      color: '#1e293b',
      amount: cuoItem?.massGrams || 2,
      isReacting: chemIds.has('hcl_1m') || chemIds.has('h2so4_1m'),
      statusText: 'Rắn đen',
      solidForm: cuoItem?.solidForm || 'bột',
    });
  }
  if (chemIds.has('saccharose') && !hasSugarCarbonization) {
    const sacItem = vessel.contents.find((c) => c.chemId === 'saccharose');
    if (sacItem && (sacItem.massGrams > 0 || sacItem.solidForm)) {
      enrichedSolids.push({
        id: 'saccharose',
        name: 'Đường Saccharose (C₁₂H₂₂O₁₁)',
        formula: 'C₁₂H₂₂O₁₁',
        color: '#f8fafc',
        amount: sacItem.massGrams || 5,
        isReacting: false,
        statusText: 'Tinh thể trắng',
        solidForm: sacItem.solidForm || 'bột',
      });
    }
  }
  if (chemIds.has('boiling_chips') || chemIds.has('da_bot')) {
    enrichedSolids.push({
      id: 'boiling_chips',
      name: 'Đá bọt (điều hòa sôi)',
      formula: 'SiO₂/Pumice',
      color: '#94a3b8',
      amount: 1,
      isReacting: false,
      statusText: 'Đá bọt xốp',
      solidForm: 'viên',
    });
  }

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
    isBoiling: result.isBoiling,
    hasVapor: result.hasVapor,
    flameTestColorHex: flameColor,
    flameTestLabel: flameLabel,
    temperature: Number(Math.min(120, result.temperature + extraTemp).toFixed(1)),
    ph: Number(result.phValue.toFixed(1)),
    reactionIntensity: Number(intensity.toFixed(2)),
    reactionLevel,
    hasExploded,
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
    description: 'Catot (-) bám đồng đỏ Cu, Anot (+) sủi bọt khí O₂, màu xanh lam nhạt dần.',
    steps: [
      {
        instruction: 'Bước 1: Rót 80 mL dung dịch Copper(II) sulfate (CuSO₄ 0.5M) vào bình.',
        narration: 'Dung dịch chứa ion Cu²⁺ màu xanh lam và ion SO₄²⁻.',
        vesselIndex: 0,
        addChem: { chemId: 'cuso4', volumeMl: 80, molarity: 0.5 },
      },
      {
        instruction: 'Bước 2: Cắm 2 điện cực trơ và bật nguồn điện một chiều (Điện phân).',
        narration: 'Tại Catot (-): Cu²⁺ + 2e → Cu↓ (đỏ). Tại Anot (+): 2H₂O → O₂↑ + 4H⁺ + 4e.',
        vesselIndex: 0,
        electrolyze: true,
      },
      {
        instruction: 'Bước 3: Quan sát lớp đồng đỏ bám trên Catot (-) và khí O₂ sủi bọt ở Anot (+).',
        narration: 'Hoàn thành! 2CuSO₄ + 2H₂O —đpdd→ 2Cu↓ + O₂↑ + 2H₂SO₄.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'electrolysis_nacl_preset',
    title: 'Điện phân dung dịch NaCl có màng ngăn (Hóa 12)',
    description: 'Catot (-) sủi bọt H₂ và tạo NaOH, Anot (+) thoát khí Cl₂ vàng lục.',
    steps: [
      {
        instruction: 'Bước 1: Rót 80 mL dung dịch Sodium chloride (NaCl) bão hòa vào bình.',
        narration: 'Dung dịch muối ăn trong suốt.',
        vesselIndex: 0,
        addChem: { chemId: 'nacl', volumeMl: 80, molarity: 2.0 },
      },
      {
        instruction: 'Bước 2: Bật nguồn điện một chiều (Điện phân) có màng ngăn xốp.',
        narration: 'Catot (-): 2H₂O + 2e → H₂↑ + 2OH⁻. Anot (+): 2Cl⁻ → Cl₂↑ + 2e.',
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
    id: 'h2so4_conc_saccharose',
    title: 'H₂SO₄ đặc than hóa Đường mía Saccharose (Hóa 11)',
    description: 'Acid đặc hút nước biến đường trắng thành khối carbon đen xốp trào lên kèm khí CO₂, SO₂.',
    steps: [
      {
        instruction: 'Bước 1: Cho 5g đường Saccharose (C₁₂H₂₂O₁₁) màu trắng vào cốc.',
        narration: 'Đường mía Saccharose là tinh thể màu trắng.',
        vesselIndex: 0,
        addChem: { chemId: 'saccharose', massGrams: 5, solidForm: 'bột' },
      },
      {
        instruction: 'Bước 2: Rót 30 mL Sulfuric acid đặc (H₂SO₄ 98%) vào cốc chứa đường.',
        narration: 'H₂SO₄ đặc hút nước cực mạnh biến đường thành khối carbon màu đen và tỏa nhiệt mạnh.',
        vesselIndex: 0,
        addChem: { chemId: 'h2so4_conc', volumeMl: 30, molarity: 18 },
      },
      {
        instruction: 'Bước 3: Quan sát khối carbon đen xốp dâng lên kèm khí CO₂ và SO₂ sủi bọt.',
        narration: 'Hoàn thành! C₁₂H₂₂O₁₁ —(H₂SO₄ đặc)→ 12C + 11H₂O; một phần C bị oxi hóa tiếp tạo CO₂↑ và SO₂↑.',
        vesselIndex: 0,
        observe: true,
      },
    ],
  },
  {
    id: 'cu_hno3_conc',
    title: 'Copper + Nitric acid đặc (Khí NO₂ nâu đỏ - Hóa 11)',
    description: 'Copper tan trong HNO₃ đặc tạo dung dịch xanh lam và giải phóng khí NO₂ màu nâu đỏ.',
    steps: [
      {
        instruction: 'Bước 1: Cho 2g thanh Copper (Cu) màu đỏ cam vào cốc.',
        narration: 'Cu đứng sau H nên không tan trong HCl, nhưng tan trong acid có tính oxi hóa mạnh như HNO₃.',
        vesselIndex: 0,
        addChem: { chemId: 'cu_solid', massGrams: 2, solidForm: 'lá/thanh' },
      },
      {
        instruction: 'Bước 2: Rót 40 mL Nitric acid đặc (HNO₃ 68%) vào cốc.',
        narration: 'Dung dịch chuyển màu xanh lam của Cu²⁺ và sủi bọt khí NO₂ màu nâu đỏ bay lên.',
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

const SYNCED_PRESETS_3D: GuidedExperimentPreset[] = PRESET_EXPERIMENTS.map((p) => ({
  id: p.id,
  title: p.title.vi,
  description: p.subtitle.vi,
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

function createDefaultVessels(): LabVessel3D[] {
  const base1: LabVessel3D = {
    id: 'vessel_1',
    label: 'Cốc thủy tinh 1 (250 mL)',
    kind: 'beaker',
    position: [0, 0, 0],
    contents: [],
    liquidVolumeMl: 0,
    maxVolumeMl: 250,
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
    indicatorNote: null,
    metalSolids: [],
    detectedEquations: [],
  };
  return [base1];
}

interface Lab3DStore {
  vessels: LabVessel3D[];
  selectedVesselId: string;
  interactionMode: 'manual' | 'guided';
  activePresetId: string;
  guidedStepIndex: number;
  isPlayingGuided: boolean;
  isAiChatOpen: boolean;
  safetyAlert: SafetyAlertState | null;
  pouringState: PouringAnimationState | null;

  selectVessel: (id: string) => void;
  setInteractionMode: (mode: 'manual' | 'guided') => void;
  setIsAiChatOpen: (open: boolean) => void;
  clearSafetyAlert: () => void;
  spawnVessel: (kind: VesselKind) => void;
  removeVessel: (id: string) => void;
  clearVessel: (id: string) => void;
  addChemicalToVessel: (
    vesselId: string,
    payload: { chemId: string; volumeMl?: number; molarity?: number; massGrams?: number; solidForm?: SolidForm }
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
  nextGuidedStep: () => void;
  prevGuidedStep: () => void;
  setIsPlayingGuided: (playing: boolean) => void;
  loadPresetInto3D: (presetId: string) => void;
}

export const useLab3DStore = create<Lab3DStore>((set, get) => ({
  vessels: createDefaultVessels(),
  selectedVesselId: 'vessel_1',
  interactionMode: 'manual',
  activePresetId: GUIDED_PRESETS_3D[0]?.id || '',
  guidedStepIndex: -1,
  isPlayingGuided: false,
  isAiChatOpen: true,
  safetyAlert: null,
  pouringState: null,

  selectVessel: (id) => set({ selectedVesselId: id }),
  setInteractionMode: (mode) => set({ interactionMode: mode, isPlayingGuided: false }),
  setIsAiChatOpen: (open) => set({ isAiChatOpen: open }),
  clearSafetyAlert: () => set({ safetyAlert: null }),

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
    const labelMap: Record<VesselKind, string> = {
      beaker: `Cốc thủy tinh ${idx + 1}`,
      erlenmeyer: `Bình tam giác ${idx + 1}`,
      test_tube: `Ống nghiệm ${idx + 1}`,
      volumetric_flask: `Bình định mức ${idx + 1}`,
      graduated_cylinder: `Ống đong ${idx + 1}`,
      round_flask: `Bình cầu ${idx + 1}`,
      watch_glass: `Chén nung ${idx + 1}`,
    };
    const maxVolMap: Record<VesselKind, number> = {
      beaker: 250,
      erlenmeyer: 250,
      test_tube: 50,
      volumetric_flask: 250,
      graduated_cylinder: 100,
      round_flask: 250,
      watch_glass: 60,
    };
    const newVessel: LabVessel3D = {
      ...createDefaultVessels()[0],
      id: `vessel_${Date.now()}`,
      label: labelMap[kind],
      kind,
      position: pos,
      maxVolumeMl: maxVolMap[kind],
    };
    sound.playDropSound();
    set({ vessels: [...vessels, newVessel], selectedVesselId: newVessel.id });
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
          })
        : v
    );
    set({ vessels: updated });
  },

  addChemicalToVessel: (vesselId, payload) => {
    const engineId = TO_ENGINE_ID[payload.chemId] || payload.chemId;
    const def = CHEMICAL_INVENTORY.find((c) => c.id === engineId);
    const vessels = get().vessels;
    const target = vessels.find((v) => v.id === vesselId);
    if (!target) return;

    // Lab Safety AI Checks
    const targetHasConcH2SO4 = target.contents.some((c) => c.chemId === 'h2so4_conc');
    if (targetHasConcH2SO4 && engineId === 'h2o_distilled') {
      sound.playHazardWarning();
      set({
        safetyAlert: {
          title: 'CẢNH BÁO AN TOÀN: Không rót nước vào H₂SO₄ đặc!',
          message:
            'Tuyệt đối KHÔNG rót nước vào Sulfuric acid đặc! Quá trình tỏa nhiệt cực lớn làm nước sôi đột ngột, bắn acid ra ngoài gây bỏng nặng. Quy tắc đúng: Rót từ từ acid vào nước.',
        },
      });
    }
    if ((engineId === 'na' || engineId === 'k') && (payload.massGrams || 0) > 3) {
      sound.playHazardWarning();
      set({
        safetyAlert: {
          title: `CẢNH BÁO NỔ LỚN: Lượng ${engineId.toUpperCase()} quá lớn (${payload.massGrams}g)!`,
          message:
            'Cho lượng kim loại kiềm lớn (> 3g) vào nước sinh nhiệt cực mạnh và lượng khí H₂ lớn tức thời, gây nổ tung tóe dung dịch kiềm! Chỉ nên dùng mẩu nhỏ (< 1g).',
        },
      });
    }

    const addedVol = def?.state === 'solid' ? 0 : payload.volumeMl ?? 25;
    const addedMass = def?.state === 'solid' ? payload.massGrams ?? 2 : 0;

    let reactionTriggered = false;
    let gasTriggered = false;
    const updated = vessels.map((v) => {
      if (v.id !== vesselId) return v;
      const prevEqCount = v.detectedEquations.length;
      const nextVessel = evaluateVesselWithEngine({
        ...v,
        contents: [
          ...v.contents,
          {
            chemId: engineId,
            volumeMl: addedVol,
            molarity: payload.molarity ?? 1.0,
            massGrams: addedMass,
            solidForm: payload.solidForm,
          },
        ],
      });
      if (nextVessel.detectedEquations.length > prevEqCount) reactionTriggered = true;
      if (nextVessel.gasBubbles) gasTriggered = true;
      return nextVessel;
    });

    sound.playDropSound();
    if (gasTriggered) setTimeout(() => sound.playBubblePop(), 150);
    if (reactionTriggered) setTimeout(() => sound.playSuccessChime(), 250);

    set({ vessels: updated });
  },

  pourBetweenVessels: (fromId, toId) => {
    if (fromId === toId || get().pouringState) return;
    const vessels = get().vessels;
    const fromV = vessels.find((v) => v.id === fromId);
    const toV = vessels.find((v) => v.id === toId);
    if (!fromV || !toV || fromV.contents.length === 0) return;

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
      const updated = currentVessels.map((v) => {
        if (v.id === fromId) {
          return evaluateVesselWithEngine({ ...v, contents: [], tiltAngle: 0 });
        }
        if (v.id === toId) {
          return evaluateVesselWithEngine({ ...v, contents: [...v.contents, ...src.contents] });
        }
        return v;
      });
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
      guidedStepIndex: -1,
      isPlayingGuided: false,
      safetyAlert: null,
    }),

  selectGuidedPreset: (presetId) => {
    set({
      vessels: createDefaultVessels(),
      selectedVesselId: 'vessel_1',
      activePresetId: presetId,
      guidedStepIndex: -1,
      isPlayingGuided: false,
    });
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
      vessels: createDefaultVessels(),
      selectedVesselId: 'vessel_1',
      guidedStepIndex: -1,
      isPlayingGuided: false,
    });
  },
}));
