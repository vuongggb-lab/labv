// src/services/virtualLabEngine.ts
import { CHEMICAL_INVENTORY, VESSEL_OPTIONS, VesselType } from '../data/virtualLabData';

export interface AddedChemical {
  chemicalId: string;
  amount: number; // mL for liquids, grams for solids
  addedAt: number;
}

export interface VesselState {
  vesselType: VesselType;
  chemicals: AddedChemical[];
  temperature: number; // °C (ambient 25)
  isHeatedByBurner: boolean;
  isHeatedByHotplate: boolean;
  hotplateTempSetting: number; // 25 to 300 °C
  stirrerRpm: number; // 0 to 1200
  burnerFlameType: 'none' | 'yellow' | 'blue'; // blue = hot roaring, yellow = gentle
}

export interface ActiveEquationEntry {
  order: number;
  priority: number;
  stage: string;
  equation: string;
  title: string;
  type: string;
  explanation?: string;
  isParallel?: boolean;
}

export interface LabReactionResult {
  totalVolumeMl: number;
  totalMassGrams: number;
  apparentLiquidColor: string; // CSS color
  phValue: number;
  temperature: number;
  isBoiling: boolean;
  hasVapor: boolean;
  hasSilverMirror: boolean;
  hasLayerSeparation: boolean;
  gasEffect: {
    isGenerating: boolean;
    gasFormula: string;
    gasName: string;
    intensity: 'low' | 'medium' | 'high' | 'violent';
    color?: string; // e.g. brown for NO2
  } | null;
  precipitateEffect: {
    isFormed: boolean;
    name: string;
    formula: string;
    color: string;
    description: string;
  } | null;
  sodiumEffect: {
    isSkimming: boolean;
    hasExploded: boolean;
    alkaliMetals?: Array<'K' | 'Na' | 'Li'>;
  } | null;
  metalSolids: {
    id: string;
    name: string;
    formula: string;
    color: string;
    amount: number;
    isReacting: boolean;
    statusText: string;
  }[];
  activeEquations: ActiveEquationEntry[];
  indicatorEffect: {
    name: string;
    observedColor: string;
    note: string;
  } | null;
}

const GAS_INTENSITY_RANK: Record<'low' | 'medium' | 'high' | 'violent', number> = {
  low: 1,
  medium: 2,
  high: 3,
  violent: 4,
};

export function computeVesselPhysics(state: VesselState): LabReactionResult {
  const vesselConfig = VESSEL_OPTIONS.find((v) => v.id === state.vesselType) || VESSEL_OPTIONS[0];

  // Group total amounts by chemical ID
  const chemMap: Record<string, number> = {};
  state.chemicals.forEach((item) => {
    chemMap[item.chemicalId] = (chemMap[item.chemicalId] || 0) + item.amount;
  });

  // Calculate base volume and mass
  let totalVolumeMl = 0;
  let totalChemicalMass = 0;

  state.chemicals.forEach((item) => {
    const info = CHEMICAL_INVENTORY.find((c) => c.id === item.chemicalId);
    if (!info) return;

    if (info.state === 'solid') {
      totalChemicalMass += item.amount;
    } else {
      totalVolumeMl += item.amount;
      const density = info.density || 1.0;
      totalChemicalMass += item.amount * density;
    }
  });

  const totalMassGrams = vesselConfig.tareWeight + totalChemicalMass;

  // Reagents
  const hcl = (chemMap['hcl_1m'] || 0) + (chemMap['hcl'] || 0);
  const hclConc = chemMap['hcl_conc'] || 0;
  const h2so4 = (chemMap['h2so4_1m'] || 0) + (chemMap['h2so4'] || 0);
  const h2so4Conc = chemMap['h2so4_conc'] || 0;
  const hno3 = (chemMap['hno3_1m'] || 0) + (chemMap['hno3'] || 0);
  const hno3Conc = chemMap['hno3_conc'] || 0;
  const ch3cooh = chemMap['ch3cooh'] || 0;
  const naoh = (chemMap['naoh_1m'] || 0) + (chemMap['naoh'] || 0) + (chemMap['naoh_solid'] || 0);
  const koh = (chemMap['koh_1m'] || 0) + (chemMap['koh'] || 0);
  const baoh2 = (chemMap['baoh2'] || 0) + (chemMap['baoh2_aq'] || 0);
  const caoh2 = (chemMap['caoh2'] || 0) + (chemMap['caoh2_aq'] || 0);
  const nh3 = (chemMap['nh3_aq'] || 0) + (chemMap['nh3'] || 0);
  const cuso4 = (chemMap['cuso4'] || 0) + (chemMap['cuso4_solid'] || 0);
  const fecl3 = chemMap['fecl3'] || 0;
  const feso4 = chemMap['feso4'] || 0;
  const agno3 = chemMap['agno3'] || 0;
  const nacl = (chemMap['nacl'] || 0) + (chemMap['nacl_solid'] || 0);
  const ki = chemMap['ki'] || 0;
  const pbno32 = chemMap['pbno32'] || 0;
  const na2co3 = chemMap['na2co3'] || 0;
  const kmno4 = chemMap['kmno4'] || 0;
  const alcl3 = chemMap['alcl3'] || 0;
  const bacl2 = chemMap['bacl2'] || 0;
  const na2so4 = chemMap['na2so4'] || 0;
  const glucose = (chemMap['glucose'] || 0) + (chemMap['glucose_solid'] || 0);
  const saccharose = (chemMap['saccharose'] || 0) + (chemMap['saccharose_aq'] || 0);
  const tollens = chemMap['tollens'] || 0;
  const albumin = chemMap['albumin'] || 0;
  const starch = chemMap['starch'] || 0;
  const iodine = chemMap['iodine'] || 0;
  const ethanol = chemMap['ethanol'] || 0;
  const cookingOil = chemMap['cooking_oil'] || 0;
  const zn = (chemMap['solid_zn'] || 0) + (chemMap['zn'] || 0);
  const fe = (chemMap['solid_fe'] || 0) + (chemMap['fe'] || 0);
  const cu = (chemMap['solid_cu'] || 0) + (chemMap['cu'] || 0);
  const al = (chemMap['solid_al'] || 0) + (chemMap['al'] || 0);
  const mg = (chemMap['solid_mg'] || 0) + (chemMap['mg'] || 0);
  const na = (chemMap['solid_na'] || 0) + (chemMap['na'] || 0);
  const k = (chemMap['k'] || 0) + (chemMap['solid_k'] || 0);
  const li = (chemMap['li'] || 0) + (chemMap['solid_li'] || 0);
  const ca = (chemMap['ca'] || 0) + (chemMap['solid_ca'] || 0);
  const caco3 = (chemMap['solid_caco3'] || 0) + (chemMap['caco3'] || 0);
  const mno2 = (chemMap['solid_mno2'] || 0) + (chemMap['mno2'] || 0);
  const h2o = (chemMap['h2o_distilled'] || 0) + (chemMap['h2o'] || 0) + (chemMap['water'] || 0);
  const h2o2 = chemMap['h2o2_3pct'] || 0;
  const phenolphthalein = (chemMap['ind_phenolphthalein'] || 0) + (chemMap['phenolphthalein'] || 0);
  const universalInd = (chemMap['ind_universal'] || 0) + (chemMap['universal'] || 0);
  const litmus = (chemMap['ind_litmus'] || 0) + (chemMap['litmus'] || 0) + (chemMap['litmus_purple'] || 0);
  const na2s2o3 = chemMap['na2s2o3'] || 0;
  const nabr = chemMap['nabr'] || 0;
  const cl2Water = (chemMap['cl2_water'] || 0) + (chemMap['cl2'] || 0);
  const br2Water = (chemMap['br2_water'] || 0) + (chemMap['br2'] || 0);
  const glycerol = chemMap['glycerol'] || 0;
  const aniline = chemMap['aniline'] || 0;
  const cuoh2 = chemMap['cuoh2'] || 0;

  const hasAqueousMedium = totalVolumeMl > 0 || h2o > 0;
  const hasDiluteAcid = hcl > 0 || h2so4 > 0 || hno3 > 0;
  const hasAnyAcid = hasDiluteAcid || hclConc > 0 || h2so4Conc > 0 || hno3Conc > 0 || ch3cooh > 0;
  const hasDirectBase = naoh > 0 || koh > 0 || baoh2 > 0 || caoh2 > 0;
  const hasWaterReactiveMetals = hasAqueousMedium && (k > 0 || na > 0 || li > 0 || ca > 0);
  const hasAnyBase = hasDirectBase || hasWaterReactiveMetals;

  // Approximate moles of H+ and OH- (including OH- generated in-situ by K, Na, Li, Ca + H2O)
  const molesH =
    (hcl * 1.0 +
      hclConc * 12.0 +
      h2so4 * 2.0 +
      h2so4Conc * 36.0 +
      hno3 * 1.0 +
      hno3Conc * 15.0 +
      ch3cooh * 0.05) /
    1000;
  const generatedOHMoles = hasAqueousMedium
    ? (k / 39.1) + (na / 22.99) + (li / 6.94) + (ca / 40.08) * 2
    : 0;
  const directOHMoles =
    (naoh * 1.0 + koh * 1.0 + baoh2 * 0.4 + caoh2 * 0.04 + nh3 * 0.1) / 1000;
  const molesOH = directOHMoles + generatedOHMoles;
  const netAcidExcess = molesH > molesOH + 1e-6;
  const netBaseExcess = molesOH > molesH + 1e-6;
  const effectiveBaseMl =
    naoh + koh + baoh2 + caoh2 + (hasWaterReactiveMetals ? generatedOHMoles * 1000 : 0);

  const hasCuOH2 = (cuso4 > 0 && hasAnyBase && !netAcidExcess) || cuoh2 > 0;

  // Temperature calculations
  let baseTemp = state.temperature;

  // Exothermic reaction heats
  if (hasAqueousMedium && (k > 0 || na > 0 || li > 0 || ca > 0)) {
    baseTemp += Math.min(72, k * 24 + na * 18 + li * 12 + ca * 8);
  }
  if (fe > 0 && cu > 0 && (h2so4 > 0 || hcl > 0)) {
    baseTemp += Math.min(22, (fe + cu) * 6);
  }
  if (h2o2 > 0 && mno2 > 0) {
    baseTemp += Math.min(55, h2o2 * 0.8 + mno2 * 10);
  }
  if ((hcl > 0 || h2so4 > 0 || hno3 > 0) && (naoh > 0 || koh > 0 || baoh2 > 0)) {
    const neutralized = Math.min(hcl + h2so4 + hno3, naoh + koh + baoh2);
    baseTemp += Math.min(25, neutralized * 0.4);
  }
  if (mg > 0 && (hcl > 0 || h2so4 > 0)) {
    baseTemp += Math.min(30, mg * 8);
  }
  if (cu > 0 && (hno3 > 0 || hno3Conc > 0)) {
    baseTemp += Math.min(55, cu * 12 + (hno3 + hno3Conc) * 0.6);
  }
  if ((saccharose > 0 || glucose > 0) && h2so4Conc > 0) {
    baseTemp += 72; // Than hóa đường tỏa nhiệt cực mạnh
  }
  if ((zn > 0 || mg > 0 || al > 0) && (h2so4Conc > 0 || hno3Conc > 0)) {
    baseTemp += 45;
  }

  // External heating
  if (state.burnerFlameType === 'blue') {
    baseTemp = Math.min(100, baseTemp + 1.2);
  } else if (state.burnerFlameType === 'yellow') {
    baseTemp = Math.min(85, baseTemp + 0.6);
  } else if (state.isHeatedByHotplate) {
    const target = state.hotplateTempSetting;
    if (baseTemp < target) {
      baseTemp = Math.min(target, baseTemp + 0.8);
    }
  }

  const isHeatedNow = baseTemp >= 55 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate;
  const isBoiling = baseTemp >= 99 && totalVolumeMl > 5;
  const hasVapor = baseTemp >= 60 && totalVolumeMl > 0;

  // Ordered reaction collector (supports multiple simultaneous & sequential reactions!)
  const rawReactions: Array<Omit<ActiveEquationEntry, 'order'>> = [];
  const seenKeys = new Set<string>();
  const addReaction = (key: string, entry: Omit<ActiveEquationEntry, 'order'>) => {
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    rawReactions.push(entry);
  };

  // Aggregators for multiple gases & precipitates
  const gasList: Array<{ formula: string; name: string; intensity: 'low' | 'medium' | 'high' | 'violent'; color?: string }> = [];
  const addGas = (
    formula: string,
    name: string,
    intensity: 'low' | 'medium' | 'high' | 'violent',
    color?: string
  ) => {
    if (!gasList.some((g) => g.formula === formula)) {
      gasList.push({ formula, name, intensity, color });
    }
  };

  const precipList: Array<{ name: string; formula: string; color: string; description: string }> = [];
  const addPrecip = (formula: string, name: string, color: string, description: string) => {
    if (!precipList.some((p) => p.formula === formula)) {
      precipList.push({ formula, name, color, description });
    }
  };

  let sodiumEffect: LabReactionResult['sodiumEffect'] = null;
  let indicatorEffect: LabReactionResult['indicatorEffect'] = null;
  let hasSilverMirror = false;
  let hasLayerSeparation = false;

  // =========================================================================
  // STAGE 1 (Priority 10–19): ALKALI / ALKALINE-EARTH + WATER & ACID-BASE NEUTRALIZATION
  // =========================================================================
  const floatingAlkaliMetals: Array<'K' | 'Na' | 'Li'> = [];
  if (hasAqueousMedium) {
    const reactiveCount = [k > 0, na > 0, li > 0, ca > 0].filter(Boolean).length;
    const parallelFlag = reactiveCount > 1;

    if (k > 0) {
      floatingAlkaliMetals.push('K');
      addGas('H₂', 'Khí Hydrogen cháy bùng lửa tím & khói trắng KOH', 'violent');
      addReaction('k_h2o', {
        priority: 10,
        stage: parallelFlag ? 'Ưu tiên 1 · Kim loại kiềm mạnh nhất (K > Na)' : 'Ưu tiên 1 · Kim loại kiềm + H₂O',
        equation: '2K + 2H₂O ⟶ 2KOH + H₂↑ (bốc cháy lửa tím mãnh liệt!)',
        title: 'Potassium (K) phản ứng mạnh nhất với nước tạo KOH và ngọn lửa tím',
        type: 'Oxi hóa - khử mãnh liệt',
        explanation: 'K đứng trước Na trong dãy hoạt động hóa học nên phản ứng với nước nhanh và mãnh liệt nhất.',
        isParallel: parallelFlag,
      });
    }
    if (na > 0) {
      floatingAlkaliMetals.push('Na');
      addGas('H₂', 'Khí Hydrogen & Khói trắng NaOH', 'violent');
      addReaction('na_h2o', {
        priority: 11,
        stage: k > 0 ? 'Ưu tiên 1 · Song song trên mặt nước' : 'Ưu tiên 1 · Kim loại kiềm + H₂O',
        equation: '2Na + 2H₂O ⟶ 2NaOH + H₂↑ (viên Na nóng chảy chạy tròn, lửa vàng)',
        title: 'Sodium (Na) nóng chảy trượt trên mặt nước tạo NaOH và khí H₂',
        type: 'Oxi hóa - khử mãnh liệt',
        explanation: 'Na nhẹ hơn nước, nóng chảy thành giọt cầu trắng bạc chạy trên mặt thoáng song song cùng các kim loại kiềm khác.',
        isParallel: parallelFlag,
      });
    }
    if (li > 0) {
      floatingAlkaliMetals.push('Li');
      addGas('H₂', 'Khí Hydrogen (sủi bọt mạnh trên mặt nước)', 'high');
      addReaction('li_h2o', {
        priority: 12,
        stage: k > 0 || na > 0 ? 'Ưu tiên 1 · Song song (chậm hơn K, Na)' : 'Ưu tiên 1 · Kim loại kiềm + H₂O',
        equation: '2Li + 2H₂O ⟶ 2LiOH + H₂↑ (nổi trên mặt nước, sủi bọt mạnh)',
        title: 'Lithium (Li) nổi phản ứng với nước tạo LiOH và khí H₂',
        type: 'Oxi hóa - khử',
        explanation: 'Li là kim loại nhẹ nhất, phản ứng êm dịu hơn Na và K nhưng vẫn tỏa nhiệt và tạo môi trường kiềm.',
        isParallel: parallelFlag,
      });
    }
    if (ca > 0) {
      addGas('H₂', 'Khí Hydrogen (sủi bọt mạnh)', 'high');
      addReaction('ca_h2o', {
        priority: 13,
        stage: floatingAlkaliMetals.length > 0 ? 'Ưu tiên 1 · Kiềm thổ + H₂O' : 'Ưu tiên 1 · Kim loại kiềm thổ + H₂O',
        equation: 'Ca + 2H₂O ⟶ Ca(OH)₂ (hơi đục) + H₂↑',
        title: 'Calcium (Ca) tác dụng với nước tạo dung dịch Ca(OH)₂ và khí H₂',
        type: 'Oxi hóa - khử',
        isParallel: parallelFlag,
      });
    }

    if (floatingAlkaliMetals.length > 0) {
      sodiumEffect = {
        isSkimming: true,
        hasExploded: k > 0 || na > 1.5 || k + na > 1.5,
        alkaliMetals: floatingAlkaliMetals,
      };
    }
  }

  // Acid–Base Neutralization (fastest ionic reaction in aqueous solution!)
  if (hasDirectBase && hasAnyAcid) {
    const baseFormula = naoh > 0 ? 'NaOH' : koh > 0 ? 'KOH' : baoh2 > 0 ? 'Ba(OH)₂' : 'Ca(OH)₂';
    const acidFormula =
      hcl > 0 || hclConc > 0
        ? 'HCl'
        : h2so4 > 0 || h2so4Conc > 0
        ? 'H₂SO₄'
        : hno3 > 0 || hno3Conc > 0
        ? 'HNO₃'
        : 'CH₃COOH';
    let eqText = `${baseFormula} + ${acidFormula} ⟶ Muối + H₂O (H⁺ + OH⁻ ⟶ H₂O)`;
    if (naoh > 0 && (hcl > 0 || hclConc > 0)) eqText = 'NaOH + HCl ⟶ NaCl + H₂O (H⁺ + OH⁻ ⟶ H₂O)';
    else if (naoh > 0 && (h2so4 > 0 || h2so4Conc > 0)) eqText = '2NaOH + H₂SO₄ ⟶ Na₂SO₄ + 2H₂O';
    else if (naoh > 0 && (hno3 > 0 || hno3Conc > 0)) eqText = 'NaOH + HNO₃ ⟶ NaNO₃ + H₂O';
    else if (koh > 0 && (hcl > 0 || hclConc > 0)) eqText = 'KOH + HCl ⟶ KCl + H₂O';
    else if (baoh2 > 0 && (h2so4 > 0 || h2so4Conc > 0)) eqText = 'Ba(OH)₂ + H₂SO₄ ⟶ BaSO₄↓ (trắng) + 2H₂O';

    addReaction('acid_base_neutralization', {
      priority: 15,
      stage: 'Ưu tiên 1 · Trung hòa Acid – Base',
      equation: eqText,
      title: 'Phản ứng trung hòa Acid – Base xảy ra đầu tiên (tỏa nhiệt)',
      type: 'Trung hòa tỏa nhiệt',
      explanation: 'Phản ứng H⁺ + OH⁻ → H₂O diễn ra gần như tức thời trước các phản ứng tạo kết tủa hoặc tan kim loại.',
    });
  }

  // =========================================================================
  // STAGE 2 (Priority 20–29): CONCENTRATED OXIDIZING ACIDS & CATALYTIC / REDOX
  // =========================================================================
  if ((saccharose > 0 || glucose > 0) && h2so4Conc > 0) {
    addPrecip('C', 'Carbon xốp đen', '#171717', 'Khối carbon xốp màu đen trào dâng lên khỏi miệng cốc do phản ứng than hóa.');
    addGas('SO₂ + CO₂', 'Hỗn hợp khí SO₂ & CO₂ (mùi hắc)', 'violent', '#cbd5e1');
    addReaction('sugar_dehydration', {
      priority: 20,
      stage: 'Bước 1 · Háo nước than hóa',
      equation: saccharose > 0
        ? 'C₁₂H₂₂O₁₁ ──(H₂SO₄ đặc)──> 12C↓ (đen xốp) + 11H₂O'
        : 'C₆H₁₂O₆ ──(H₂SO₄ đặc)──> 6C↓ (đen xốp) + 6H₂O',
      title: 'H₂SO₄ đặc hút nước than hóa đường thành Carbon đen',
      type: 'Háo nước (Dehydration)',
    });
    addReaction('carbon_oxidation', {
      priority: 21,
      stage: 'Bước 2 · Oxi hóa Carbon sinh khí',
      equation: 'C + 2H₂SO₄(đặc) ⟶ CO₂↑ + 2SO₂↑ + 2H₂O',
      title: 'Một phần Carbon bị H₂SO₄ đặc oxi hóa tạo khí CO₂ & SO₂ đẩy cột rắn dâng trào',
      type: 'Oxi hóa - khử',
    });
  }

  // Concentrated oxidizing acids + metals (ordered by metal reactivity: Mg > Al > Zn > Fe > Cu)
  if (h2so4Conc > 0 || hno3Conc > 0) {
    const isHNO3 = hno3Conc > 0;
    const isH2SO4 = h2so4Conc > 0;
    if (mg > 0) {
      addGas(isHNO3 ? 'NO₂' : 'SO₂', isHNO3 ? 'Khí NO₂ (nâu đỏ)' : 'Khí SO₂ (mùi hắc)', 'violent', isHNO3 ? '#b45309' : '#e2e8f0');
      addReaction('mg_conc_acid', {
        priority: 22,
        stage: 'Ưu tiên · Kim loại mạnh + Acid đặc',
        equation: isHNO3 ? 'Mg + 4HNO₃(đặc) ⟶ Mg(NO₃)₂ + 2NO₂↑ + 2H₂O' : 'Mg + 2H₂SO₄(đặc) ⟶ MgSO₄ + SO₂↑ + 2H₂O',
        title: `Mg phản ứng mãnh liệt với ${isHNO3 ? 'HNO₃ đặc' : 'H₂SO₄ đặc'}`,
        type: 'Oxi hóa - khử mãnh liệt',
      });
    }
    if (al > 0) {
      if (!isHeatedNow) {
        addReaction('al_conc_passivation', {
          priority: 23,
          stage: 'Thụ động hóa (nguội)',
          equation: `Al + ${isH2SO4 ? 'H₂SO₄(đặc, nguội)' : 'HNO₃(đặc, nguội)'} ⟶ Không phản ứng (Thụ động hóa bề mặt!)`,
          title: 'Al bị thụ động hóa trong acid đặc nguội (Bật đèn cồn để đun nóng)',
          type: 'Thụ động hóa kim loại',
        });
      } else {
        addGas(isHNO3 ? 'NO₂' : 'SO₂', isHNO3 ? 'Khí NO₂ (nâu đỏ)' : 'Khí SO₂', 'violent', isHNO3 ? '#b45309' : '#e2e8f0');
        addReaction('al_conc_hot', {
          priority: 23,
          stage: 'Oxi hóa - khử (đun nóng)',
          equation: isHNO3
            ? 'Al + 6HNO₃(đặc, t°) ⟶ Al(NO₃)₃ + 3NO₂↑ (nâu đỏ) + 3H₂O'
            : '2Al + 6H₂SO₄(đặc, t°) ⟶ Al₂(SO₄)₃ + 3SO₂↑ + 6H₂O',
          title: `Al tan trong ${isHNO3 ? 'HNO₃' : 'H₂SO₄'} đặc nóng`,
          type: 'Oxi hóa - khử (hóa trị cao nhất)',
        });
      }
    }
    if (zn > 0) {
      addGas(isHNO3 ? 'NO₂' : 'SO₂', isHNO3 ? 'Khí NO₂ (nâu đỏ)' : 'Khí SO₂ (mùi hắc)', 'violent', isHNO3 ? '#b45309' : '#e2e8f0');
      addReaction('zn_conc_acid', {
        priority: 24,
        stage: 'Oxi hóa - khử (Acid đặc)',
        equation: isHNO3 ? 'Zn + 4HNO₃(đặc) ⟶ Zn(NO₃)₂ + 2NO₂↑ + 2H₂O' : 'Zn + 2H₂SO₄(đặc) ⟶ ZnSO₄ + SO₂↑ + 2H₂O',
        title: `Zn phản ứng mãnh liệt với ${isHNO3 ? 'HNO₃ đặc' : 'H₂SO₄ đặc'}`,
        type: 'Oxi hóa - khử mãnh liệt',
      });
    }
    if (fe > 0) {
      if (!isHeatedNow) {
        addReaction('fe_conc_passivation', {
          priority: 25,
          stage: 'Thụ động hóa (nguội)',
          equation: `Fe + ${isH2SO4 ? 'H₂SO₄(đặc, nguội)' : 'HNO₃(đặc, nguội)'} ⟶ Không phản ứng (Thụ động hóa bề mặt!)`,
          title: 'Fe bị thụ động hóa trong acid đặc nguội (Bật đèn cồn để đun nóng)',
          type: 'Thụ động hóa kim loại',
        });
      } else {
        addGas(isHNO3 ? 'NO₂' : 'SO₂', isHNO3 ? 'Khí NO₂ (nâu đỏ)' : 'Khí SO₂', 'violent', isHNO3 ? '#b45309' : '#e2e8f0');
        addReaction('fe_conc_hot', {
          priority: 25,
          stage: 'Oxi hóa - khử (đun nóng)',
          equation: isHNO3
            ? 'Fe + 6HNO₃(đặc, t°) ⟶ Fe(NO₃)₃ + 3NO₂↑ (nâu đỏ) + 3H₂O'
            : '2Fe + 6H₂SO₄(đặc, t°) ⟶ Fe₂(SO₄)₃ (vàng nâu) + 3SO₂↑ + 6H₂O',
          title: `Fe tan trong ${isHNO3 ? 'HNO₃' : 'H₂SO₄'} đặc nóng lên Fe³⁺`,
          type: 'Oxi hóa - khử (hóa trị cao nhất)',
        });
      }
    }
    if (cu > 0 && hno3Conc > 0) {
      addGas('NO₂', 'Khí Nitrogen dioxide (màu nâu đỏ)', 'violent', '#b45309');
      addReaction('cu_hno3_conc', {
        priority: 26,
        stage: 'Oxi hóa - khử (Acid đặc)',
        equation: 'Cu + 4HNO₃(đặc) ⟶ Cu(NO₃)₂ (dd xanh lam) + 2NO₂↑ (khí nâu đỏ) + 2H₂O',
        title: 'Đồng tan trong HNO₃ đặc giải phóng khí NO₂ nâu đỏ',
        type: 'Oxi hóa - khử mãnh liệt',
      });
    } else if (cu > 0 && h2so4Conc > 0) {
      if (isHeatedNow) {
        addGas('SO₂', 'Khí Sulfur dioxide (mùi hắc)', 'high', '#e2e8f0');
        addReaction('cu_h2so4_conc', {
          priority: 26,
          stage: 'Oxi hóa - khử (đun nóng)',
          equation: 'Cu + 2H₂SO₄(đặc, t°) ⟶ CuSO₄ (xanh lam) + SO₂↑ + 2H₂O',
          title: 'Đồng tan trong H₂SO₄ đặc nóng sinh khí SO₂',
          type: 'Oxi hóa - khử (đun nóng)',
        });
      } else {
        addReaction('cu_h2so4_cold', {
          priority: 26,
          stage: 'Chờ gia nhiệt',
          equation: 'Cu + H₂SO₄(đặc, nguội) ⟶ Phản ứng rất chậm (Bật Đèn cồn để đun nóng!)',
          title: 'Cu + H₂SO₄ đặc cần đun nóng để phản ứng xảy ra nhanh',
          type: 'Chờ gia nhiệt',
        });
      }
    }
  }

  if (cu > 0 && hno3 > 0 && hno3Conc === 0) {
    addGas('NO', 'Khí NO (hóa nâu ngoài không khí)', 'high', '#b45309');
    addReaction('cu_hno3_dilute', {
      priority: 26,
      stage: 'Oxi hóa - khử',
      equation: '3Cu + 8HNO₃(loãng) ⟶ 3Cu(NO₃)₂ (xanh lam) + 2NO↑ + 4H₂O',
      title: 'Đồng tan trong HNO₃ loãng tạo dung dịch xanh lam và khí NO',
      type: 'Oxi hóa - khử',
    });
  }

  if (mno2 > 0 && hclConc > 0) {
    addGas('Cl₂', 'Khí Chlorine (vàng lục, mùi hắc)', 'high', '#bef264');
    addReaction('mno2_hcl_conc', {
      priority: 27,
      stage: 'Điều chế khí Halogen',
      equation: 'MnO₂ + 4HCl(đặc, t°) ⟶ MnCl₂ + Cl₂↑ (khí vàng lục) + 2H₂O',
      title: 'Điều chế khí Chlorine từ MnO₂ rắn và HCl đặc',
      type: 'Oxi hóa - khử',
    });
  }

  if (h2o2 > 0 && mno2 > 0) {
    addGas('O₂', 'Khí Oxygen', 'violent');
    addReaction('h2o2_mno2', {
      priority: 27,
      stage: 'Phân hủy xúc tác',
      equation: '2H₂O₂ ──MnO₂ (xúc tác)──> 2H₂O + O₂↑ (sủi bọt mạnh)',
      title: 'Phân hủy xúc tác Oxygen già (H₂O₂)',
      type: 'Oxi hóa - khử nội phân tử',
    });
  }

  if (kmno4 > 0 && feso4 > 0 && (h2so4 > 0 || hcl > 0)) {
    addReaction('kmno4_feso4', {
      priority: 28,
      stage: 'Oxi hóa - khử (môi trường acid)',
      equation: '10FeSO₄ + 2KMnO₄ + 8H₂SO₄ ⟶ 5Fe₂(SO₄)₃ + 2MnSO₄ + K₂SO₄ + 8H₂O',
      title: 'Mất màu thuốc tím KMnO₄ bởi ion Fe²⁺',
      type: 'Chuẩn độ oxi hóa - khử',
    });
  }

  if (cl2Water > 0 && nabr > 0) {
    addReaction('cl2_nabr', {
      priority: 28,
      stage: 'Oxi hóa - khử (Halogen)',
      equation: 'Cl₂ + 2NaBr ⟶ 2NaCl + Br₂ (dung dịch chuyển sang màu vàng cam)',
      title: 'Chlorine đẩy Bromine ra khỏi muối NaBr',
      type: 'Oxi hóa - khử (Nhóm Halogen)',
    });
  }

  // =========================================================================
  // STAGE 3 (Priority 30–39): METAL REACTIVITY SERIES (Salt Displacement & Dilute Acid / Alkali)
  // Reactivity order: Mg > Al > Zn > Fe > (H) > Cu > Ag
  // Oxidizing ion order: Ag+ > Fe3+ > Cu2+ > H+
  // =========================================================================
  const hasFreeDiluteAcid = (hcl > 0 || h2so4 > 0) && (!hasDirectBase || netAcidExcess);

  // 3A. Displacement of Ag+ from AgNO3 (strongest oxidant first!)
  if (agno3 > 0) {
    if (mg > 0) {
      addReaction('mg_agno3', {
        priority: 30,
        stage: 'Dãy điện hóa · Đẩy Ag⁺ trước',
        equation: 'Mg + 2AgNO₃ ⟶ Mg(NO₃)₂ + 2Ag↓ (bạc trắng bám lên Mg)',
        title: 'Mg đẩy ion Ag⁺ ra khỏi dung dịch muối trước tiên',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (al > 0) {
      addReaction('al_agno3', {
        priority: 30.2,
        stage: 'Dãy điện hóa · Đẩy Ag⁺',
        equation: 'Al + 3AgNO₃ ⟶ Al(NO₃)₃ + 3Ag↓',
        title: 'Al đẩy Ag⁺ ra khỏi dung dịch AgNO₃',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (zn > 0) {
      addReaction('zn_agno3', {
        priority: 30.4,
        stage: 'Dãy điện hóa · Đẩy Ag⁺',
        equation: 'Zn + 2AgNO₃ ⟶ Zn(NO₃)₂ + 2Ag↓',
        title: 'Zn đẩy Ag⁺ ra khỏi dung dịch AgNO₃',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (fe > 0) {
      addReaction('fe_agno3', {
        priority: 30.6,
        stage: 'Dãy điện hóa · Đẩy Ag⁺',
        equation: 'Fe + 2AgNO₃ ⟶ Fe(NO₃)₂ + 2Ag↓',
        title: 'Fe đẩy Ag⁺ ra khỏi dung dịch AgNO₃',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (cu > 0) {
      addReaction('cu_agno3', {
        priority: 30.8,
        stage: 'Dãy điện hóa · Đẩy Ag⁺',
        equation: 'Cu + 2AgNO₃ ⟶ Cu(NO₃)₂ (xanh lam) + 2Ag↓ (tinh thể bạc)',
        title: 'Cu đẩy Ag ra khỏi dung dịch AgNO₃ tạo dung dịch xanh lam',
        type: 'Phản ứng thế kim loại',
      });
    }
  }

  // 3B. Reduction of Fe3+ (FeCl3) by stronger metals (including Cu!)
  if (fecl3 > 0 && !hasAnyBase) {
    if (fe > 0) {
      addReaction('fe_fecl3', {
        priority: 31.2,
        stage: 'Dãy điện hóa · Khử Fe³⁺ → Fe²⁺',
        equation: 'Fe + 2FeCl₃ ⟶ 3FeCl₂ (vàng nâu chuyển lục nhạt)',
        title: 'Fe khử ion Fe³⁺ thành Fe²⁺',
        type: 'Oxi hóa - khử',
      });
    }
    if (cu > 0) {
      addReaction('cu_fecl3', {
        priority: 31.5,
        stage: 'Dãy điện hóa · Cu khử Fe³⁺',
        equation: 'Cu + 2FeCl₃ ⟶ CuCl₂ + 2FeCl₂',
        title: 'Cu hòa tan trong dung dịch FeCl₃ tạo Cu²⁺ và Fe²⁺',
        type: 'Oxi hóa - khử',
      });
    }
  }

  // 3C. Displacement of Cu2+ from CuSO4 (strictly ordered Mg > Al > Zn > Fe)
  if (cuso4 > 0 && !hasAnyBase) {
    if (mg > 0) {
      addReaction('mg_cuso4', {
        priority: 32,
        stage: 'Dãy điện hóa · Mg đẩy Cu²⁺',
        equation: 'Mg + CuSO₄ ⟶ MgSO₄ + Cu↓ (đỏ bám trên Mg)',
        title: 'Mg đẩy Cu²⁺ ra khỏi dung dịch CuSO₄',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (al > 0) {
      addReaction('al_cuso4', {
        priority: 32.2,
        stage: 'Dãy điện hóa · Al đẩy Cu²⁺',
        equation: '2Al + 3CuSO₄ ⟶ Al₂(SO₄)₃ + 3Cu↓ (đỏ bám trên Al)',
        title: 'Al đẩy Cu²⁺ ra khỏi dung dịch CuSO₄',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (zn > 0) {
      addReaction('zn_cuso4', {
        priority: 32.4,
        stage: 'Dãy điện hóa · Zn đẩy Cu²⁺',
        equation: 'Zn + CuSO₄ ⟶ ZnSO₄ + Cu↓ (lớp đồng đỏ bám vào hạt kẽm)',
        title: 'Kẽm đẩy đồng ra khỏi dung dịch muối CuSO₄',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (fe > 0) {
      addReaction('fe_cuso4', {
        priority: 32.6,
        stage: 'Dãy điện hóa · Fe đẩy Cu²⁺',
        equation: 'Fe + CuSO₄ ⟶ FeSO₄ (lục nhạt) + Cu↓ (đỏ bám trên sắt)',
        title: 'Kim loại Fe đẩy Cu ra khỏi dung dịch muối CuSO₄',
        type: 'Phản ứng thế kim loại',
      });
    }
  }

  // 3D. Electrochemical corrosion (Fe + Cu in acid)
  if (fe > 0 && cu > 0 && hasFreeDiluteAcid) {
    addGas('H₂', 'Khí Hydrogen sủi bọt ồ ạt trên dây đồng Cu', 'violent');
    addReaction('fe_cu_corrosion', {
      priority: 33,
      stage: 'Ăn mòn điện hóa cặp Fe – Cu',
      equation: 'Anode (-): Fe ⟶ Fe²⁺ + 2e | Cathode (+): 2H⁺ + 2e ⟶ H₂↑ (Khí sủi mạnh tại cực Cu)',
      title: 'Ăn mòn điện hóa học cặp kim loại Fe – Cu trong dung dịch acid',
      type: 'Pin điện hóa vi mô / Ăn mòn điện hóa',
    });
  }

  // 3E. Metals + dilute acids (Mg > Al > Zn > Fe — ALL detected in strict reactivity order!)
  if (hasFreeDiluteAcid) {
    const acidSym = h2so4 > 0 ? 'H₂SO₄' : '2HCl';
    const acidSymAl = h2so4 > 0 ? '3H₂SO₄' : '6HCl';
    const saltAnion = h2so4 > 0 ? 'SO₄' : 'Cl₂';
    const multiMetalAcid = [mg > 0, al > 0, zn > 0, fe > 0].filter(Boolean).length > 1;

    if (mg > 0) {
      addGas('H₂', 'Khí Hydrogen', 'violent');
      addReaction('mg_acid', {
        priority: 34,
        stage: multiMetalAcid ? 'Thứ tự hoạt động · Mg mạnh nhất' : 'Kim loại + Acid loãng',
        equation: `Mg + ${acidSym} ⟶ Mg${saltAnion} + H₂↑ (sủi bọt mãnh liệt)`,
        title: 'Magnesium (Mg) tác dụng với acid giải phóng H₂ nhanh nhất',
        type: 'Oxi hóa - khử',
      });
    }
    if (al > 0) {
      addGas('H₂', 'Khí Hydrogen', 'violent');
      addReaction('al_acid', {
        priority: 34.5,
        stage: multiMetalAcid ? 'Thứ tự hoạt động · Tiếp theo: Al' : 'Kim loại + Acid loãng',
        equation: h2so4 > 0 ? `2Al + ${acidSymAl} ⟶ Al₂(SO₄)₃ + 3H₂↑` : '2Al + 6HCl ⟶ 2AlCl₃ + 3H₂↑',
        title: 'Aluminium (Al) tan trong dung dịch acid giải phóng H₂',
        type: 'Oxi hóa - khử sinh khí',
      });
    }
    if (zn > 0) {
      addGas('H₂', 'Khí Hydrogen', 'high');
      addReaction('zn_acid', {
        priority: 35,
        stage: multiMetalAcid ? 'Thứ tự hoạt động · Tiếp theo: Zn' : 'Kim loại + Acid loãng',
        equation: `Zn + ${acidSym} ⟶ Zn${saltAnion} + H₂↑`,
        title: 'Zinc (Zn) tác dụng với acid giải phóng khí Hydrogen',
        type: 'Phản ứng thế kim loại',
      });
    }
    if (fe > 0 && !(cu > 0)) {
      addGas('H₂', 'Khí Hydrogen', 'medium');
      addReaction('fe_acid', {
        priority: 35.5,
        stage: multiMetalAcid ? 'Thứ tự hoạt động · Chậm hơn: Fe' : 'Kim loại + Acid loãng',
        equation: `Fe + ${acidSym} ⟶ Fe${saltAnion} (lục nhạt) + H₂↑`,
        title: 'Iron (Fe) tác dụng với acid loãng tạo muối Fe²⁺ và khí H₂',
        type: 'Phản ứng thế',
      });
    }
  }

  // 3F. Al + Strong Alkali (including OH- from Na/K + H2O!)
  if (al > 0 && (naoh > 0 || koh > 0 || baoh2 > 0 || hasWaterReactiveMetals) && !netAcidExcess) {
    addGas('H₂', 'Khí Hydrogen', 'violent');
    const alkSym = koh > 0 || (k > 0 && na === 0 && naoh === 0) ? 'KOH' : 'NaOH';
    const prodSym = alkSym === 'KOH' ? 'K[Al(OH)₄]' : 'Na[Al(OH)₄]';
    addReaction('al_alkali', {
      priority: 36,
      stage: hasWaterReactiveMetals ? 'Bước tiếp · Al tan trong kiềm mới sinh' : 'Kim loại tan trong kiềm',
      equation: `2Al + 2${alkSym} + 6H₂O ⟶ 2${prodSym} + 3H₂↑ (sủi bọt H₂ mãnh liệt)`,
      title: 'Nhôm (Al) tan trong dung dịch kiềm giải phóng H₂',
      type: 'Oxi hóa - khử sinh khí',
    });
  }

  // =========================================================================
  // STAGE 4 (Priority 40–49): ION-EXCHANGE, PRECIPITATION & CARBONATE / OXIDE GAS
  // Every valid reaction runs independently so multi-salt mixtures show ALL steps!
  // =========================================================================

  // 4A. Acid-insoluble precipitates (always form even in acidic medium!)
  if ((bacl2 > 0 || baoh2 > 0) && (na2so4 > 0 || h2so4 > 0 || h2so4Conc > 0 || cuso4 > 0 || feso4 > 0)) {
    addPrecip('BaSO₄↓', 'Barium sulfate (Trắng mịn)', '#ffffff', 'Kết tủa màu trắng mịn không tan trong acid mạnh hay kiềm.');
    addReaction('baso4_precip', {
      priority: 40,
      stage: 'Trao đổi ion · Kết tủa bền',
      equation: 'Ba²⁺ + SO₄²⁻ ⟶ BaSO₄↓ (kết tủa trắng mịn không tan trong acid)',
      title: 'Tạo kết tủa trắng Barium sulfate (BaSO₄)',
      type: 'Trao đổi ion tạo kết tủa bền',
      isParallel: baoh2 > 0 && (cuso4 > 0 || feso4 > 0),
    });
  }

  if (agno3 > 0 && (nacl > 0 || hcl > 0 || hclConc > 0 || bacl2 > 0 || fecl3 > 0 || alcl3 > 0)) {
    addPrecip('AgCl↓', 'Silver chloride (Trắng vón)', '#ffffff', 'Kết tủa màu trắng vón cục không tan trong acid mạnh.');
    const clSource = hcl > 0 || hclConc > 0 ? 'HCl' : nacl > 0 ? 'NaCl' : bacl2 > 0 ? 'BaCl₂' : fecl3 > 0 ? 'FeCl₃' : 'AlCl₃';
    addReaction('agcl_precip', {
      priority: 40.5,
      stage: 'Trao đổi ion · Kết tủa bền',
      equation:
        clSource === 'HCl'
          ? 'AgNO₃ + HCl ⟶ AgCl↓ (trắng vón) + HNO₃'
          : clSource === 'NaCl'
          ? 'AgNO₃ + NaCl ⟶ AgCl↓ (trắng vón) + NaNO₃'
          : `Ag⁺ + Cl⁻ (từ ${clSource}) ⟶ AgCl↓ (trắng vón)`,
      title: 'Nhận biết ion Chloride (Cl⁻) tạo kết tủa trắng AgCl',
      type: 'Trao đổi ion tạo kết tủa bền',
    });
  }

  if (pbno32 > 0 && ki > 0) {
    addPrecip('PbI₂↓', 'Lead(II) iodide (Vàng)', '#eab308', 'Kết tủa màu vàng PbI₂, kết tinh mưa vàng lấp lánh khi đun tan rồi để nguội.');
    addReaction('pbi2_precip', {
      priority: 41,
      stage: 'Trao đổi ion · Kết tủa vàng',
      equation: 'Pb(NO₃)₂ + 2KI ⟶ PbI₂↓ (vàng nghệ) + 2KNO₃',
      title: 'Phản ứng tạo kết tủa vàng PbI₂ (Mưa vàng)',
      type: 'Trao đổi ion tạo kết tủa',
    });
  }

  if (na2s2o3 > 0 && (h2so4 > 0 || hcl > 0)) {
    addPrecip('S↓', 'Sulfur keo (Vàng đục)', '#fde047', 'Sulfur dạng hạt keo vàng đục che khuất dấu chữ thập.');
    addGas('SO₂', 'Khí Sunfurơ (SO₂↑)', 'medium');
    addReaction('na2s2o3_acid', {
      priority: 41.5,
      stage: 'Phân hủy trong acid',
      equation: 'Na₂S₂O₃ + H₂SO₄ ⟶ Na₂SO₄ + S↓ (vàng đục) + SO₂↑ + H₂O',
      title: 'Khảo sát tốc độ phản ứng (Thí nghiệm dấu thập)',
      type: 'Oxi hóa - khử nội phân tử',
    });
  }

  // 4B. Carbonates + Acids -> CO2
  if ((na2co3 > 0 || caco3 > 0) && (hcl > 0 || h2so4 > 0 || hno3 > 0 || hclConc > 0 || h2so4Conc > 0 || hno3Conc > 0 || ch3cooh > 0) && (!hasDirectBase || netAcidExcess)) {
    addGas('CO₂', 'Khí Carbon dioxide (CO₂↑)', hclConc > 0 || h2so4Conc > 0 ? 'violent' : 'high');
    if (caco3 > 0) {
      addReaction('caco3_acid', {
        priority: 42,
        stage: hasDirectBase ? 'Bước tiếp · Acid dư + Đá vôi' : 'Trao đổi sinh khí',
        equation: 'CaCO₃(rắn) + 2H⁺ ⟶ Ca²⁺ + CO₂↑ + H₂O',
        title: 'Đá vôi tan trong dung dịch acid giải phóng khí CO₂',
        type: 'Trao đổi sinh khí',
      });
    }
    if (na2co3 > 0) {
      addReaction('na2co3_acid', {
        priority: 42.2,
        stage: hasDirectBase ? 'Bước tiếp · Acid dư + Muối carbonate' : 'Trao đổi sinh khí',
        equation: 'Na₂CO₃ + 2H⁺ ⟶ 2Na⁺ + CO₂↑ (sủi bọt mạnh) + H₂O',
        title: 'Acid mạnh tác dụng với Na₂CO₃ giải phóng khí CO₂',
        type: 'Trao đổi sinh khí',
      });
    }
  }

  // 4C. Ca(OH)2 + Na2CO3 -> CaCO3 (when not dissolved by excess strong acid)
  if ((caoh2 > 0 || (ca > 0 && hasAqueousMedium)) && na2co3 > 0 && !netAcidExcess) {
    addPrecip('CaCO₃↓', 'Calcium carbonate (Trắng đục)', '#f1f5f9', 'Kết tủa đá vôi trắng đục CaCO₃.');
    addReaction('caco3_precip', {
      priority: 42.5,
      stage: 'Trao đổi ion · Tạo kết tủa trắng',
      equation: 'Ca(OH)₂ + Na₂CO₃ ⟶ CaCO₃↓ (trắng đục) + 2NaOH',
      title: 'Tạo kết tủa trắng CaCO₃ làm đục nước vôi trong',
      type: 'Trao đổi ion',
    });
  }

  // 4D. Metal Hydroxide Precipitations (from direct OH- OR generated in-situ by K/Na/Li/Ca + H2O!)
  // Ordered by Ksp / precipitation order: Fe(OH)3 (Ksp ~ 10^-38) -> Al(OH)3 (Ksp ~ 10^-33) -> Cu(OH)2 (Ksp ~ 10^-20) -> Fe(OH)2 (Ksp ~ 10^-16)
  const ohSourceLabel =
    hasWaterReactiveMetals && !hasDirectBase
      ? 'kiềm vừa sinh ra từ kim loại kiềm + H₂O'
      : naoh > 0
      ? 'NaOH'
      : koh > 0
      ? 'KOH'
      : baoh2 > 0
      ? 'Ba(OH)₂'
      : 'OH⁻';
  const ohStagePrefix = hasWaterReactiveMetals && !hasDirectBase ? 'Bước tiếp · Kết tủa với kiềm vừa sinh' : 'Trao đổi ion · Tạo kết tủa';
  const baseFormulaShort = naoh > 0 ? 'NaOH' : koh > 0 ? 'KOH' : 'OH⁻';

  if (hasAnyBase && !netAcidExcess) {
    if (fecl3 > 0) {
      addPrecip('Fe(OH)₃↓', 'Iron(III) hydroxide (Nâu đỏ)', '#b91c1c', 'Kết tủa màu nâu đỏ đặc trưng của ion Fe³⁺.');
      addReaction('feoh3_precip', {
        priority: 43,
        stage: ohStagePrefix,
        equation:
          baseFormulaShort === 'OH⁻'
            ? 'Fe³⁺ + 3OH⁻ ⟶ Fe(OH)₃↓ (nâu đỏ)'
            : `FeCl₃ + 3${baseFormulaShort} ⟶ Fe(OH)₃↓ (nâu đỏ) + 3${baseFormulaShort === 'KOH' ? 'KCl' : 'NaCl'}`,
        title: `Tạo kết tủa nâu đỏ Fe(OH)₃ với ${ohSourceLabel}`,
        type: 'Trao đổi ion tạo kết tủa',
      });
    }

    if (alcl3 > 0) {
      const isExcessBaseForAl = effectiveBaseMl >= alcl3 * 3.5;
      if (!isExcessBaseForAl) {
        addPrecip('Al(OH)₃↓', 'Aluminium hydroxide (Keo trắng)', '#f1f5f9', 'Kết tủa keo trắng Al(OH)₃ lơ lửng.');
      }
      addReaction('aloh3_precip', {
        priority: 43.5,
        stage: isExcessBaseForAl ? 'Bước 1 · Tạo kết tủa keo trắng' : ohStagePrefix,
        equation:
          baseFormulaShort === 'OH⁻'
            ? 'Al³⁺ + 3OH⁻ ⟶ Al(OH)₃↓ (keo trắng)'
            : `AlCl₃ + 3${baseFormulaShort} ⟶ Al(OH)₃↓ (keo trắng) + 3${baseFormulaShort === 'KOH' ? 'KCl' : 'NaCl'}`,
        title: `Tạo kết tủa keo trắng Al(OH)₃ với ${ohSourceLabel}`,
        type: 'Trao đổi ion tạo kết tủa',
      });
      if (isExcessBaseForAl) {
        const aluminate = baseFormulaShort === 'KOH' ? 'K[Al(OH)₄]' : baseFormulaShort === 'NaOH' ? 'Na[Al(OH)₄]' : '[Al(OH)₄]⁻';
        addReaction('aloh3_dissolve', {
          priority: 50,
          stage: 'Bước 2 · Kết tủa tan trong kiềm dư',
          equation: `Al(OH)₃↓ + ${baseFormulaShort} (dư) ⟶ ${aluminate} (dung dịch trong suốt)`,
          title: 'Al(OH)₃ lưỡng tính tan dần trong kiềm dư tạo phức aluminate',
          type: 'Hòa tan lưỡng tính tạo phức',
        });
      }
    }

    if (cuso4 > 0) {
      const willDissolveIntoComplex = albumin > 0 || glycerol > 0 || glucose > 0;
      if (!willDissolveIntoComplex) {
        addPrecip('Cu(OH)₂↓', 'Copper(II) hydroxide (Xanh lam)', '#0284c7', 'Kết tủa keo xanh lam Cu(OH)₂ lắng xuống đáy.');
      }
      addReaction('cuoh2_precip', {
        priority: 44,
        stage: willDissolveIntoComplex ? 'Bước 1 · Tạo kết tủa Cu(OH)₂' : ohStagePrefix,
        equation:
          baseFormulaShort === 'OH⁻'
            ? 'Cu²⁺ + 2OH⁻ ⟶ Cu(OH)₂↓ (xanh lam)'
            : `CuSO₄ + 2${baseFormulaShort} ⟶ Cu(OH)₂↓ (xanh lam) + ${baseFormulaShort === 'KOH' ? 'K₂SO₄' : 'Na₂SO₄'}`,
        title: `Tạo kết tủa xanh lam Cu(OH)₂ với ${ohSourceLabel}`,
        type: 'Trao đổi ion tạo kết tủa',
        isParallel: baoh2 > 0,
      });
    }

    if (feso4 > 0) {
      addPrecip('Fe(OH)₂↓', 'Iron(II) hydroxide (Trắng xanh)', '#10b981', 'Kết tủa màu trắng xanh lơ lửng, dễ bị oxi hóa ngoài không khí.');
      addReaction('feoh2_precip', {
        priority: 44.5,
        stage: ohStagePrefix,
        equation:
          baseFormulaShort === 'OH⁻'
            ? 'Fe²⁺ + 2OH⁻ ⟶ Fe(OH)₂↓ (trắng xanh)'
            : `FeSO₄ + 2${baseFormulaShort} ⟶ Fe(OH)₂↓ (trắng xanh) + ${baseFormulaShort === 'KOH' ? 'K₂SO₄' : 'Na₂SO₄'}`,
        title: `Tạo kết tủa trắng xanh Fe(OH)₂ với ${ohSourceLabel}`,
        type: 'Trao đổi ion tạo kết tủa',
      });
    }
  }

  // Standalone Cu(OH)2 solid + Acid dissolution
  if (cuoh2 > 0) {
    if (hasAnyAcid && (!hasDirectBase || netAcidExcess)) {
      addReaction('cuoh2_acid_dissolve', {
        priority: 45,
        stage: 'Hòa tan hydroxide trong acid',
        equation: 'Cu(OH)₂ (rắn) + 2H⁺ ⟶ Cu²⁺ (dd xanh lam) + 2H₂O',
        title: 'Kết tủa Cu(OH)₂ tan trong dung dịch acid tạo dung dịch xanh lam',
        type: 'Trung hòa base không tan',
      });
    } else if (!(albumin > 0 || glycerol > 0 || glucose > 0 || nh3 >= 20)) {
      addPrecip('Cu(OH)₂↓', 'Copper(II) hydroxide (Xanh lam)', '#0284c7', 'Kết tủa keo xanh lam Cu(OH)₂.');
    }
  }

  // =========================================================================
  // STAGE 5 (Priority 50–59): SECONDARY / CASCADE / COMPLEXATION / ORGANIC REACTIONS
  // =========================================================================

  // 5A. CuSO4 / Cu(OH)2 + NH3 (2-step sequence when NH3 is in excess!)
  if ((cuso4 > 0 || cuoh2 > 0) && nh3 > 0 && !netAcidExcess) {
    if (cuso4 > 0) {
      addReaction('cu_nh3_step1', {
        priority: 44.2,
        stage: nh3 >= 20 ? 'Bước 1 · Tạo kết tủa Cu(OH)₂' : 'Tạo kết tủa base yếu',
        equation: 'CuSO₄ + 2NH₃ + 2H₂O ⟶ Cu(OH)₂↓ (xanh lam nhạt) + (NH₄)₂SO₄',
        title: 'Tạo kết tủa Cu(OH)₂ khi nhỏ dung dịch NH₃',
        type: 'Trao đổi ion tạo kết tủa',
      });
    }
    if (nh3 >= 20) {
      addReaction('cu_nh3_step2', {
        priority: 50.5,
        stage: 'Bước 2 · Hòa tan tạo phức Sapphire',
        equation: 'Cu(OH)₂↓ + 4NH₃ (dư) ⟶ [Cu(NH₃)₄](OH)₂ (phức xanh lam thẫm)',
        title: 'NH₃ dư hòa tan Cu(OH)₂ tạo phức chất Đồng – Ammonia xanh thẫm',
        type: 'Cân bằng tạo phức chất bền',
      });
    } else if (cuso4 > 0) {
      addPrecip('Cu(OH)₂↓', 'Copper(II) hydroxide (Xanh lam nhạt)', '#38bdf8', 'Kết tủa keo xanh lam nhạt với NH₃ thiếu.');
    }
  }

  // 5B. Glucose + Cu(OH)2 (cold chelate -> heated Cu2O brick-red!)
  if (glucose > 0 && hasCuOH2) {
    addReaction('glucose_cuoh2_cold', {
      priority: 51,
      stage: cuso4 > 0 ? 'Bước 2 · Hòa tan Cu(OH)₂ tạo phức' : 'Tạo phức polyalcohol',
      equation: '2C₆H₁₂O₆ + Cu(OH)₂ ⟶ (C₆H₁₁O₆)₂Cu (dd xanh lam thẫm) + 2H₂O',
      title: 'Glucose hòa tan Cu(OH)₂ tạo dung dịch phức xanh lam thẫm (nhiệt độ thường)',
      type: 'Tạo phức chelate polyalcohol',
    });
    if (baseTemp >= 65 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate) {
      addPrecip('Cu₂O↓', 'Copper(I) oxide (Đỏ gạch)', '#b91c1c', 'Kết tủa màu đỏ gạch của Cu₂O lắng xuống đáy khi đun nóng.');
      addReaction('glucose_cuoh2_heat', {
        priority: 52,
        stage: cuso4 > 0 ? 'Bước 3 · Đun nóng tạo Cu₂O↓ đỏ gạch' : 'Bước 2 · Đun nóng tạo Cu₂O↓',
        equation: 'CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH ──t°──> CH₂OH(CHOH)₄COONa + Cu₂O↓ (đỏ gạch) + 3H₂O',
        title: 'Khi đun nóng, nhóm -CHO khử Cu(OH)₂ tạo kết tủa đỏ gạch Cu₂O',
        type: 'Oxi hóa nhóm aldehyde',
      });
    }
  }

  // 5C. Glycerol + Cu(OH)2
  if (glycerol > 0 && hasCuOH2) {
    addReaction('glycerol_cuoh2', {
      priority: 51.2,
      stage: cuso4 > 0 ? 'Bước 2 · Hòa tan Cu(OH)₂ tạo phức' : 'Nhận biết polyalcohol',
      equation: '2C₃H₅(OH)₃ + Cu(OH)₂ ⟶ [C₃H₅(OH)₂O]₂Cu (dd xanh lam thẫm) + 2H₂O',
      title: 'Glycerol hòa tan Cu(OH)₂ tạo phức xanh lam thẫm',
      type: 'Tạo phức chelate',
    });
  }

  // 5D. Biuret (Albumin + Cu(OH)2)
  if (albumin > 0 && hasCuOH2) {
    addReaction('biuret_albumin', {
      priority: 51.4,
      stage: cuso4 > 0 ? 'Bước 2 · Phản ứng màu Biuret' : 'Phản ứng màu Biuret',
      equation: 'Protein (Albumin) + Cu(OH)₂ / OH⁻ ⟶ Phức chất Biuret màu tím violet hoàng gia',
      title: 'Phản ứng màu Biuret nhận biết liên kết peptide của Protein',
      type: 'Tạo phức chất màu tím',
    });
  }

  // 5E. Silver Mirror (Glucose + Tollens)
  if (glucose > 0 && tollens > 0) {
    hasSilverMirror = true;
    addPrecip('Ag↓ (Gương bạc)', 'Bạc kim loại (Ag)', '#e2e8f0', 'Lớp bạc kim loại sáng lấp lánh bám vào thành ống nghiệm.');
    addReaction('tollens_silver', {
      priority: 53,
      stage: 'Phản ứng tráng gương',
      equation: 'C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH ──t°──> C₅H₁₁O₅COONH₄ + 2Ag↓ (gương bạc) + 3NH₃ + H₂O',
      title: 'Phản ứng tráng bạc của Glucose với thuốc thử Tollens',
      type: 'Oxi hóa - khử (Tráng gương)',
    });
  }

  // 5F. Starch + Iodine
  if (starch > 0 && iodine > 0) {
    addReaction('starch_iodine', {
      priority: 54,
      stage: 'Hấp phụ thuận nghịch',
      equation:
        baseTemp < 60
          ? 'Hồ tinh bột + I₂ ⟶ Hợp chất bọc màu xanh tím đặc trưng'
          : 'Hợp chất bọc (xanh tím) ──t° > 60°C──> Giải phóng I₂ (Mất màu xanh tím)',
      title: 'Phản ứng màu giữa Hồ tinh bột và Iodine',
      type: 'Hấp phụ phân tử thuận nghịch',
    });
  }

  // 5G. Esterification (CH3COOH + Ethanol)
  if (ch3cooh > 0 && ethanol > 0) {
    hasLayerSeparation = true;
    addReaction('esterification', {
      priority: 55,
      stage: 'Ester hóa thuận nghịch',
      equation: 'CH₃COOH + C₂H₅OH ⇌(H₂SO₄ đ, t°)⇌ CH₃COOC₂H₅ (Etyl acetate tách lớp) + H₂O',
      title: 'Phản ứng Ester hóa điều chế Ethyl acetate thơm nổi lớp trên',
      type: 'Thuận nghịch / Tách lớp ester',
    });
  }

  // 5H. Saponification (Cooking oil + NaOH/KOH)
  if (cookingOil > 0 && (naoh > 0 || koh > 0)) {
    if (nacl > 0) {
      hasLayerSeparation = true;
      addPrecip('RCOONa (Xà phòng)', 'Xà phòng kết tinh', '#fef08a', 'Xà phòng đóng bánh trắng ngà nổi lên mặt dung dịch NaCl bão hòa.');
    }
    const baseSym = koh > 0 && naoh === 0 ? 'KOH' : 'NaOH';
    addReaction('saponification', {
      priority: 55.5,
      stage: 'Xà phòng hóa chất béo',
      equation: `(RCOO)₃C₃H₅ + 3${baseSym} ──t°──> 3RCOO${baseSym === 'KOH' ? 'K' : 'Na'} (Xà phòng) + C₃H₅(OH)₃`,
      title: 'Thủy phân chất béo trong môi trường kiềm (Xà phòng hóa)',
      type: 'Thủy phân ester trong môi trường kiềm',
    });
  }

  // 5I. Aniline + Bromine water
  if (aniline > 0 && br2Water > 0) {
    addPrecip('C₆H₂Br₃NH₂↓', '2,4,6-Tribromoaniline (Trắng vón)', '#ffffff', 'Kết tủa trắng vón xuất hiện ngay lập tức, nước Br₂ mất màu.');
    addReaction('aniline_br2', {
      priority: 56,
      stage: 'Thế vào vòng thơm',
      equation: 'C₆H₅NH₂ + 3Br₂ ⟶ C₆H₂Br₃NH₂↓ (trắng vón) + 3HBr',
      title: 'Aniline làm mất màu nước Bromine và tạo kết tủa trắng',
      type: 'Thế electrophile vào nhân thơm',
    });
  }

  // Boiling water gas fallback if no chemical gas is evolving
  if (gasList.length === 0 && isBoiling) {
    addGas('H₂O (hơi)', 'Hơi nước sôi sục', 'high');
  }

  // =========================================================================
  // pH CALCULATION
  // =========================================================================
  const totalVolL = Math.max(0.001, totalVolumeMl / 1000);
  let phValue = 7.0;

  if (netAcidExcess) {
    const concH = (molesH - molesOH) / totalVolL;
    phValue = Math.max(0.0, -Math.log10(concH));
  } else if (netBaseExcess) {
    const concOH = (molesOH - molesH) / totalVolL;
    const pOH = -Math.log10(concOH);
    phValue = Math.min(14.0, 14.0 - pOH);
  } else if (cuso4 > 0) {
    phValue = 3.2;
  } else if (fecl3 > 0) {
    phValue = 2.0;
  } else if (feso4 > 0) {
    phValue = 3.8;
  } else if (alcl3 > 0) {
    phValue = 3.4;
  } else {
    phValue = 7.0;
  }

  // =========================================================================
  // STAGE 6 (Priority 60): FINAL INDICATOR COLOR OBSERVATION
  // =========================================================================
  const isBasic = phValue > 7.5 || netBaseExcess || (hasAnyBase && molesH === 0);
  const isAcidic = phValue < 6.5 || netAcidExcess || (hasAnyAcid && molesOH === 0);

  if (phenolphthalein > 0 && isBasic) {
    indicatorEffect = {
      name: 'Phenolphthalein',
      observedColor: 'Hồng cánh sen rực rỡ',
      note: `pH = ${phValue.toFixed(2)} (Môi trường Kiềm / Base). Phenolphthalein chuyển màu hồng cánh sen rực rỡ.`,
    };
    addReaction('ind_phenolphthalein', {
      priority: 60,
      stage: 'Bước cuối · Đổi màu chỉ thị pH',
      equation: 'HIn (không màu) + OH⁻ ⟶ In⁻ (hồng cánh sen rực rỡ) + H₂O',
      title: 'Phenolphthalein hóa hồng xác nhận môi trường kiềm (pH > 8.2)',
      type: 'Chuyển màu chất chỉ thị',
    });
  } else if (litmus > 0) {
    if (isAcidic) {
      indicatorEffect = {
        name: 'Quỳ Tím',
        observedColor: 'Đỏ rực rỡ',
        note: `Môi trường Acid (pH = ${phValue.toFixed(2)}). Nồng độ H⁺ làm quỳ tím chuyển đỏ rực.`,
      };
      addReaction('ind_litmus_acid', {
        priority: 60,
        stage: 'Bước cuối · Đổi màu chỉ thị pH',
        equation: 'Quỳ Tím + H⁺ ⟶ Chuyển sang MÀU ĐỎ RỰC (Môi trường Acid)',
        title: 'Quỳ tím hóa đỏ xác nhận môi trường Acid',
        type: 'Chuyển màu chất chỉ thị',
      });
    } else if (isBasic) {
      indicatorEffect = {
        name: 'Quỳ Tím',
        observedColor: 'Xanh lam đậm',
        note: `Môi trường Base / Kiềm (pH = ${phValue.toFixed(2)}). Ion OH⁻ làm quỳ tím chuyển xanh lam.`,
      };
      addReaction('ind_litmus_base', {
        priority: 60,
        stage: 'Bước cuối · Đổi màu chỉ thị pH',
        equation: 'Quỳ Tím + OH⁻ ⟶ Chuyển sang MÀU XANH LAM (Môi trường Base)',
        title: 'Quỳ tím hóa xanh xác nhận môi trường Base',
        type: 'Chuyển màu chất chỉ thị',
      });
    } else {
      indicatorEffect = {
        name: 'Quỳ Tím',
        observedColor: 'Tím trung tính',
        note: `Môi trường Trung Tính (pH = ${phValue.toFixed(2)}). Quỳ tím giữ nguyên sắc tím.`,
      };
    }
  } else if (universalInd > 0) {
    let uCol = 'Xanh lục (Trung tính)';
    if (phValue < 3) uCol = 'Đỏ rực (Acid mạnh)';
    else if (phValue < 6) uCol = 'Vàng cam (Acid yếu)';
    else if (phValue <= 8) uCol = 'Xanh lá cây (Trung tính pH 7)';
    else if (phValue < 11) uCol = 'Xanh lam (Kiềm nhẹ)';
    else uCol = 'Tím thẫm (Kiềm mạnh)';

    indicatorEffect = {
      name: 'Chỉ Thị Vạn Năng',
      observedColor: uCol,
      note: `Thang màu cầu vồng chỉ thị pH đo được: ${phValue.toFixed(2)}.`,
    };
  } else if (phenolphthalein > 0) {
    indicatorEffect = {
      name: 'Phenolphthalein',
      observedColor: 'Không màu (Trong suốt)',
      note: `pH = ${phValue.toFixed(2)} ≤ 8.2. Phenolphthalein không màu trong nước trung tính / acid.`,
    };
  }

  // Sort reactions strictly by chemical priority and assign 1-based sequential order
  rawReactions.sort((a, b) => a.priority - b.priority);
  const activeEquations: ActiveEquationEntry[] = rawReactions.map((r, index) => ({
    ...r,
    order: index + 1,
  }));

  // Combine aggregated gases into unified gasEffect
  let gasEffect: LabReactionResult['gasEffect'] = null;
  if (gasList.length > 0) {
    const strongest = gasList.reduce((best, cur) =>
      GAS_INTENSITY_RANK[cur.intensity] > GAS_INTENSITY_RANK[best.intensity] ? cur : best
    );
    const colored = gasList.find((g) => g.color && g.color !== '#ffffff' && g.color !== '#e2e8f0');
    gasEffect = {
      isGenerating: true,
      gasFormula: gasList.map((g) => g.formula).join(' + '),
      gasName: gasList.length === 1 ? gasList[0].name : `Hỗn hợp khí: ${gasList.map((g) => g.formula).join(', ')}`,
      intensity: strongest.intensity,
      color: colored?.color || strongest.color,
    };
  }

  // Combine aggregated precipitates into unified precipitateEffect
  let precipitateEffect: LabReactionResult['precipitateEffect'] = null;
  if (precipList.length === 1) {
    precipitateEffect = {
      isFormed: true,
      ...precipList[0],
    };
  } else if (precipList.length > 1) {
    // Pick the most visually prominent non-white precipitate color if present
    const prominent = precipList.find((p) => p.color !== '#ffffff' && p.color !== '#f1f5f9') || precipList[0];
    precipitateEffect = {
      isFormed: true,
      formula: precipList.map((p) => p.formula).join(' + '),
      name: precipList.map((p) => p.name).join(' & '),
      color: prominent.color,
      description: precipList.map((p) => `${p.formula}: ${p.description}`).join(' | '),
    };
  }

  // --- OVERALL LIQUID APPEARANCE COLOR ---
  let apparentLiquidColor = 'rgba(224, 242, 254, 0.35)';

  if (totalVolumeMl <= 0) {
    apparentLiquidColor = 'transparent';
  } else if (phenolphthalein > 0 && isBasic) {
    apparentLiquidColor = 'rgba(236, 72, 153, 0.96)';
  } else if (litmus > 0) {
    if (isAcidic) apparentLiquidColor = 'rgba(239, 68, 68, 0.95)';
    else if (isBasic) apparentLiquidColor = 'rgba(37, 99, 235, 0.95)';
    else apparentLiquidColor = 'rgba(168, 85, 247, 0.90)';
  } else if (universalInd > 0) {
    if (phValue < 3) apparentLiquidColor = 'rgba(239, 68, 68, 0.95)';
    else if (phValue < 6) apparentLiquidColor = 'rgba(245, 158, 11, 0.95)';
    else if (phValue <= 8) apparentLiquidColor = 'rgba(34, 197, 94, 0.92)';
    else if (phValue < 11) apparentLiquidColor = 'rgba(14, 165, 233, 0.95)';
    else apparentLiquidColor = 'rgba(126, 34, 206, 0.95)';
  } else if (phenolphthalein > 0 && !cuso4 && !fecl3 && !kmno4) {
    apparentLiquidColor = 'rgba(224, 242, 254, 0.35)';
  } else if (hasSilverMirror) {
    apparentLiquidColor = 'rgba(241, 245, 249, 0.92)';
  } else if (albumin > 0 && hasCuOH2) {
    apparentLiquidColor = 'rgba(109, 40, 217, 0.92)';
  } else if (starch > 0 && iodine > 0) {
    apparentLiquidColor = baseTemp < 60 ? 'rgba(30, 27, 75, 0.95)' : 'rgba(254, 243, 199, 0.65)';
  } else if (kmno4 > 0 && feso4 > 0 && (h2so4 > 0 || hcl > 0) && feso4 * 5 >= kmno4) {
    apparentLiquidColor = 'rgba(254, 240, 138, 0.6)';
  } else if (kmno4 > 0) {
    apparentLiquidColor = 'rgba(126, 34, 206, 0.92)';
  } else if (fe > 0 && cuso4 > 0 && !hasAnyBase) {
    apparentLiquidColor = 'rgba(52, 211, 153, 0.75)';
  } else if (zn > 0 && cuso4 > 0 && !hasAnyBase) {
    apparentLiquidColor = 'rgba(186, 230, 253, 0.50)';
  } else if (cu > 0 && agno3 > 0) {
    apparentLiquidColor = 'rgba(14, 165, 233, 0.85)';
  } else if (glucose > 0 && hasCuOH2 && (baseTemp >= 65 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate)) {
    apparentLiquidColor = 'rgba(226, 232, 240, 0.45)';
  } else if ((glucose > 0 || glycerol > 0) && hasCuOH2) {
    apparentLiquidColor = 'rgba(29, 78, 216, 0.95)';
  } else if ((cuso4 > 0 || cuoh2 > 0) && nh3 >= 20) {
    apparentLiquidColor = 'rgba(30, 58, 138, 0.96)';
  } else if ((cu > 0 && (hno3 > 0 || hno3Conc > 0)) || cuso4 > 0 || (cuoh2 > 0 && hasAnyAcid)) {
    apparentLiquidColor = 'rgba(2, 132, 199, 0.88)';
  } else if (fecl3 > 0) {
    apparentLiquidColor = 'rgba(180, 83, 9, 0.85)';
  } else if (feso4 > 0) {
    apparentLiquidColor = 'rgba(52, 211, 153, 0.70)';
  } else if (cookingOil > 0) {
    apparentLiquidColor = 'rgba(253, 224, 71, 0.75)';
  } else if (iodine > 0) {
    apparentLiquidColor = 'rgba(180, 83, 9, 0.85)';
  } else if (na2s2o3 > 0 && (h2so4 > 0 || hcl > 0)) {
    apparentLiquidColor = 'rgba(254, 240, 138, 0.92)';
  } else if (aniline > 0 && br2Water > 0) {
    apparentLiquidColor = 'rgba(248, 250, 252, 0.88)';
  } else if ((cl2Water > 0 && nabr > 0) || br2Water > 0) {
    apparentLiquidColor = 'rgba(245, 158, 11, 0.95)';
  } else if (cl2Water > 0) {
    apparentLiquidColor = 'rgba(234, 245, 175, 0.85)';
  } else {
    apparentLiquidColor = 'rgba(224, 242, 254, 0.35)';
  }

  // --- DETECT ACTIVE METAL SOLIDS IN VESSEL ---
  const metalSolids: LabReactionResult['metalSolids'] = [];

  if (k > 0) {
    metalSolids.push({
      id: 'k',
      name: 'Potassium (K)',
      formula: 'K',
      color: '#e2e8f0',
      amount: k,
      isReacting: hasAqueousMedium,
      statusText: hasAqueousMedium
        ? 'Trượt nhanh trên mặt nước, bốc cháy ngọn lửa tím hoa cà!'
        : 'Viên kim loại Potassium sáng bạc',
    });
  }

  if (na > 0) {
    metalSolids.push({
      id: 'solid_na',
      name: 'Sodium (Na)',
      formula: 'Na',
      color: '#e2e8f0',
      amount: na,
      isReacting: hasAqueousMedium,
      statusText: hasAqueousMedium
        ? 'Viên bi bạc nóng chảy chạy tròn trên mặt nước, lửa vàng & sủi H₂↑'
        : 'Viên kim loại Sodium sáng bạc',
    });
  }

  if (li > 0) {
    metalSolids.push({
      id: 'li',
      name: 'Lithium (Li)',
      formula: 'Li',
      color: '#cbd5e1',
      amount: li,
      isReacting: hasAqueousMedium,
      statusText: hasAqueousMedium
        ? 'Nổi trên mặt nước, sủi bọt khí H₂↑ đều & ánh đỏ tía'
        : 'Viên kim loại Lithium nhẹ sáng bạc',
    });
  }

  if (ca > 0) {
    metalSolids.push({
      id: 'ca',
      name: 'Calcium (Ca)',
      formula: 'Ca',
      color: '#94a3b8',
      amount: ca,
      isReacting: hasAqueousMedium,
      statusText: hasAqueousMedium
        ? 'Sủi bọt khí H₂↑ mạnh, dung dịch hơi đục Ca(OH)₂'
        : 'Viên kim loại Calcium xám bạc',
    });
  }

  if (zn > 0) {
    const isReactingWithAcid = hasFreeDiluteAcid || h2so4Conc > 0 || hno3Conc > 0;
    const isDisplacingCopper = cuso4 > 0 && !hasAnyBase;
    metalSolids.push({
      id: 'solid_zn',
      name: 'Kẽm (Zn)',
      formula: 'Zn',
      color: isDisplacingCopper ? '#b45309' : '#94a3b8',
      amount: zn,
      isReacting: isReactingWithAcid || isDisplacingCopper || agno3 > 0,
      statusText: isDisplacingCopper
        ? 'Hạt kẽm bám lớp đồng kim loại màu đỏ gạch'
        : isReactingWithAcid
        ? 'Hạt kẽm tan dần, bọt khí sủi liên tục'
        : 'Hạt kẽm chìm dưới đáy bình',
    });
  }

  if (cu > 0) {
    const isGalvanicCouple = fe > 0 && hasFreeDiluteAcid;
    const isReactingWithAcid = hno3 > 0 || hno3Conc > 0 || (h2so4Conc > 0 && isHeatedNow);
    const isDisplacingSilver = agno3 > 0;
    metalSolids.push({
      id: 'solid_cu',
      name: 'Đồng (Cu)',
      formula: 'Cu',
      color: isDisplacingSilver ? '#e2e8f0' : '#d97706',
      amount: cu,
      isReacting: isReactingWithAcid || isDisplacingSilver || isGalvanicCouple || fecl3 > 0,
      statusText: isGalvanicCouple
        ? 'Cực dương (Cathode) khí H₂ sủi bọt ồ ạt trên bề mặt dây đồng'
        : isDisplacingSilver
        ? 'Phôi đồng bám lớp tinh thể bạc lấp lánh'
        : isReactingWithAcid
        ? 'Mảnh đồng tan tỏa nhiệt, giải phóng khí'
        : 'Mảnh đồng đỏ chìm dưới đáy bình',
    });
  }

  if (fe > 0) {
    const isGalvanicCouple = cu > 0 && hasFreeDiluteAcid;
    const isReactingWithAcid = hasFreeDiluteAcid || ((h2so4Conc > 0 || hno3Conc > 0) && isHeatedNow);
    const isDisplacingCopper = cuso4 > 0 && !hasAnyBase;
    metalSolids.push({
      id: 'solid_fe',
      name: 'Sắt (Fe)',
      formula: 'Fe',
      color: isDisplacingCopper ? '#b45309' : '#64748b',
      amount: fe,
      isReacting: isReactingWithAcid || isDisplacingCopper || isGalvanicCouple || agno3 > 0,
      statusText: isGalvanicCouple
        ? 'Cực âm (Anode) bị ăn mòn điện hóa và hòa tan nhanh chóng'
        : isDisplacingCopper
        ? 'Đinh sắt bám lớp kim loại đồng màu đỏ'
        : isReactingWithAcid
        ? 'Sắt sủi bọt khí H₂↑'
        : 'Mạt sắt chìm dưới đáy bình',
    });
  }

  if (mg > 0) {
    const isReactingWithAcid = hasFreeDiluteAcid || h2so4Conc > 0 || hno3Conc > 0;
    metalSolids.push({
      id: 'solid_mg',
      name: 'Magnesium (Mg)',
      formula: 'Mg',
      color: '#cbd5e1',
      amount: mg,
      isReacting: isReactingWithAcid || cuso4 > 0 || agno3 > 0,
      statusText: isReactingWithAcid ? 'Dải Magnesium sủi bọt khí mãnh liệt' : 'Dải Magnesium sáng bạc',
    });
  }

  if (al > 0) {
    const isReacting = hasFreeDiluteAcid || hasAnyBase || ((h2so4Conc > 0 || hno3Conc > 0) && isHeatedNow);
    metalSolids.push({
      id: 'solid_al',
      name: 'Nhôm (Al)',
      formula: 'Al',
      color: '#cbd5e1',
      amount: al,
      isReacting,
      statusText: isReacting ? 'Lá nhôm sủi bọt khí H₂↑' : 'Lá nhôm chìm dưới đáy bình',
    });
  }

  return {
    totalVolumeMl: Math.round(totalVolumeMl * 10) / 10,
    totalMassGrams: Math.round(totalMassGrams * 10) / 10,
    apparentLiquidColor,
    phValue: Math.round(phValue * 100) / 100,
    temperature: Math.round(baseTemp * 10) / 10,
    isBoiling,
    hasVapor,
    hasSilverMirror,
    hasLayerSeparation,
    gasEffect,
    precipitateEffect,
    sodiumEffect,
    metalSolids,
    activeEquations,
    indicatorEffect,
  };
}
