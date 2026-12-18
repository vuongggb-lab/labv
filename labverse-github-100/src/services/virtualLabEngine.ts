// src/services/virtualLabEngine.ts
import { CHEMICAL_INVENTORY, ChemicalItem, VESSEL_OPTIONS, VesselType } from '../data/virtualLabData';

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
  activeEquations: {
    equation: string;
    title: string;
    type: string;
  }[];
  indicatorEffect: {
    name: string;
    observedColor: string;
    note: string;
  } | null;
}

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

  // Track active reactions
  const activeEquations: LabReactionResult['activeEquations'] = [];
  let precipitateEffect: LabReactionResult['precipitateEffect'] = null;
  let gasEffect: LabReactionResult['gasEffect'] = null;
  let sodiumEffect: LabReactionResult['sodiumEffect'] = null;
  let indicatorEffect: LabReactionResult['indicatorEffect'] = null;
  let hasSilverMirror = false;
  let hasLayerSeparation = false;

  // Reagents
  const hcl = chemMap['hcl_1m'] || chemMap['hcl'] || 0;
  const hclConc = chemMap['hcl_conc'] || 0;
  const h2so4 = chemMap['h2so4_1m'] || chemMap['h2so4'] || 0;
  const h2so4Conc = chemMap['h2so4_conc'] || 0;
  const hno3 = chemMap['hno3_1m'] || chemMap['hno3'] || 0;
  const hno3Conc = chemMap['hno3_conc'] || 0;
  const ch3cooh = chemMap['ch3cooh'] || 0;
  const naoh = chemMap['naoh_1m'] || chemMap['naoh'] || 0;
  const koh = chemMap['koh_1m'] || chemMap['koh'] || 0;
  const baoh2 = chemMap['baoh2'] || chemMap['baoh2_aq'] || 0;
  const caoh2 = chemMap['caoh2'] || chemMap['caoh2_aq'] || 0;
  const nh3 = chemMap['nh3_aq'] || chemMap['nh3'] || 0;
  const cuso4 = chemMap['cuso4'] || 0;
  const fecl3 = chemMap['fecl3'] || 0;
  const feso4 = chemMap['feso4'] || 0;
  const agno3 = chemMap['agno3'] || 0;
  const nacl = chemMap['nacl'] || 0;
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
  const zn = chemMap['solid_zn'] || 0;
  const fe = chemMap['solid_fe'] || 0;
  const cu = chemMap['solid_cu'] || 0;
  const al = chemMap['solid_al'] || 0;
  const mg = chemMap['solid_mg'] || 0;
  const na = chemMap['solid_na'] || 0;
  const caco3 = chemMap['solid_caco3'] || 0;
  const mno2 = chemMap['solid_mno2'] || 0;
  const h2o = chemMap['h2o_distilled'] || 0;
  const h2o2 = chemMap['h2o2_3pct'] || 0;
  const phenolphthalein = chemMap['ind_phenolphthalein'] || chemMap['phenolphthalein'] || 0;
  const universalInd = chemMap['ind_universal'] || chemMap['universal'] || 0;
  const litmus = chemMap['ind_litmus'] || chemMap['litmus'] || 0;
  const na2s2o3 = chemMap['na2s2o3'] || 0;
  const nabr = chemMap['nabr'] || 0;
  const cl2Water = chemMap['cl2_water'] || chemMap['cl2'] || 0;
  const br2Water = chemMap['br2_water'] || chemMap['br2'] || 0;
  const glycerol = chemMap['glycerol'] || 0;
  const aniline = chemMap['aniline'] || 0;
  const cuoh2 = chemMap['cuoh2'] || 0;
  const hasCuOH2 = (cuso4 > 0 && naoh > 0) || cuoh2 > 0;

  // Temperature calculations
  let baseTemp = state.temperature;

  // Exothermic reaction heats
  if (na > 0 && (totalVolumeMl > 0 || h2o > 0)) {
    baseTemp += Math.min(65, na * 18);
  }
  if (fe > 0 && cu > 0 && (h2so4 > 0 || hcl > 0)) {
    baseTemp += Math.min(22, (fe + cu) * 6);
  }
  if (h2o2 > 0 && mno2 > 0) {
    baseTemp += Math.min(55, h2o2 * 0.8 + mno2 * 10);
  }
  if ((hcl > 0 || h2so4 > 0) && (naoh > 0 || baoh2 > 0)) {
    const neutralized = Math.min(hcl + h2so4, naoh + baoh2);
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
  if ((zn > 0 || mg > 0) && (h2so4Conc > 0 || hno3Conc > 0)) {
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

  const isBoiling = baseTemp >= 99 && totalVolumeMl > 5;
  const hasVapor = baseTemp >= 60 && totalVolumeMl > 0;

  // --- REACTION ENGINE CHECKS ---

  // 1. SILVER MIRROR (Glucose + Tollens)
  if (glucose > 0 && tollens > 0) {
    hasSilverMirror = true;
    precipitateEffect = {
      isFormed: true,
      name: 'Bạc Kim Loại (Ag)',
      formula: 'Ag↓ (Lớp gương)',
      color: '#e2e8f0', // Silver mirror
      description: 'Lớp bạc kim loại sáng lấp lánh như gương soi bám chặt vào thành ống nghiệm.',
    };
    activeEquations.push({
      equation: 'C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH ──t°──> C₅H₁₁O₅-COONH₄ + 2Ag↓ (gương bạc) + 3NH₃ + H₂O',
      title: 'Phản ứng tráng bạc của Glucose (Hóa 12)',
      type: 'Oxi hóa - khử (Tráng gương)',
    });
  }

  // 2. BIURET TEST (Albumin + Cu(OH)2 / CuSO4 + NaOH)
  else if (albumin > 0 && (hasCuOH2 || (cuso4 > 0 && (naoh > 0 || koh > 0)))) {
    precipitateEffect = null;
    activeEquations.push({
      equation: 'Protein (Albumin) + Cu(OH)₂ / NaOH ⟶ Phức chất màu tím violet hoàng gia (Biuret)',
      title: 'Phản ứng màu Biuret nhận biết Protein (Hóa 12)',
      type: 'Tạo phức chất màu tím',
    });
  }

  // 3. STARCH + IODINE
  else if (starch > 0 && iodine > 0) {
    activeEquations.push({
      equation: baseTemp < 60 
        ? 'Hồ tinh bột + I₂ ⟶ Hợp chất bọc màu xanh tím đặc trưng'
        : 'Hợp chất bọc (xanh tím) ──t° > 60°C──> Giải phóng I₂ (Mất màu xanh)',
      title: 'Phản ứng màu Hồ tinh bột và Iốt (Hóa 12)',
      type: 'Hấp phụ phân tử thuận nghịch',
    });
  }

  // 4. ESTERIFICATION (CH3COOH + Ethanol + H2SO4)
  else if (ch3cooh > 0 && ethanol > 0) {
    hasLayerSeparation = true;
    activeEquations.push({
      equation: 'CH₃COOH + C₂H₅OH ⇌ H₂SO₄ đ, t° ⇌ CH₃COOC₂H₅ (Etyl acetate thơm tách lớp) + H₂O',
      title: 'Phản ứng Ester hóa điều chế Etyl Acetate (Hóa 12)',
      type: 'Thuận nghịch / Tách lớp ester',
    });
  }

  // 5. SAPONIFICATION (Cooking Oil + NaOH)
  else if (cookingOil > 0 && naoh > 0) {
    if (nacl > 0) {
      precipitateEffect = {
        isFormed: true,
        name: 'Xà phòng kết tinh (RCOONa)',
        formula: 'RCOONa (Đóng bánh)',
        color: '#fef08a',
        description: 'Khi thêm NaCl bão hòa, xà phòng đóng bánh màu trắng ngà nổi lên trên bề mặt.',
      };
    }
    activeEquations.push({
      equation: '(RCOO)₃C₃H₅ + 3NaOH ──t°──> 3RCOONa (Xà phòng) + C₃H₅(OH)₃',
      title: 'Thí nghiệm Xà phòng hóa chất béo (Hóa 12)',
      type: 'Thủy phân ester trong môi trường kiềm',
    });
  }

  // 6. AMPHOTERIC Al(OH)3 (AlCl3 + NaOH)
  else if (alcl3 > 0 && naoh > 0) {
    const isExcessBase = naoh >= alcl3 * 3.5;
    if (!isExcessBase) {
      precipitateEffect = {
        isFormed: true,
        name: 'Nhôm Hidroxide',
        formula: 'Al(OH)₃↓ (Keo trắng)',
        color: '#f1f5f9',
        description: 'Kết tủa keo màu trắng đục lơ lửng.',
      };
      activeEquations.push({
        equation: 'AlCl₃ + 3NaOH ⟶ Al(OH)₃↓ (keo trắng) + 3NaCl',
        title: 'Tạo kết tủa keo Al(OH)₃',
        type: 'Trao đổi ion tạo kết tủa',
      });
    } else {
      activeEquations.push({
        equation: 'Al(OH)₃ + NaOH ⟶ Na[Al(OH)₄] (kết tủa tan thành dung dịch trong suốt)',
        title: 'Tính chất lưỡng tính của Al(OH)₃ tan trong kiềm dư',
        type: 'Hòa tan lưỡng tính tạo phức',
      });
    }
  }

  // 7. CONCENTRATED ACIDS + SOLIDS (Acid đặc + Chất rắn)
  else if ((saccharose > 0 || glucose > 0) && h2so4Conc > 0) {
    precipitateEffect = {
      isFormed: true,
      name: 'Carbon xốp đen',
      formula: 'C',
      color: '#171717',
      description: 'Khối carbon xốp màu đen trào dâng lên khỏi miệng cốc do phản ứng than hóa.',
    };
    gasEffect = {
      isGenerating: true,
      gasFormula: 'SO₂ + CO₂',
      gasName: 'Hỗn hợp khí SO₂ & CO₂ (mùi hắc)',
      intensity: 'violent',
      color: '#cbd5e1',
    };
    activeEquations.push({
      equation: saccharose > 0
        ? 'C₁₂H₂₂O₁₁ ──(H₂SO₄ đặc)──> 12C↓(đen) + 11H₂O  |  C + 2H₂SO₄(đặc) ⟶ CO₂↑ + 2SO₂↑ + 2H₂O'
        : 'C₆H₁₂O₆ ──(H₂SO₄ đặc)──> 6C↓(đen) + 6H₂O  |  C + 2H₂SO₄(đặc) ⟶ CO₂↑ + 2SO₂↑ + 2H₂O',
      title: 'Tính háo nước & oxi hóa mạnh của H₂SO₄ đặc (Than hóa đường)',
      type: 'Háo nước & Oxi hóa - khử',
    });
  }
  else if (cu > 0 && (hno3 > 0 || hno3Conc > 0)) {
    gasEffect = {
      isGenerating: true,
      gasFormula: 'NO₂',
      gasName: 'Khí Nitrogen dioxide (màu nâu đỏ)',
      intensity: 'violent',
      color: '#b45309',
    };
    activeEquations.push({
      equation: 'Cu + 4HNO₃(đặc) ⟶ Cu(NO₃)₂ (dung dịch xanh lam) + 2NO₂↑ (khí nâu đỏ) + 2H₂O',
      title: 'Đồng tan trong HNO₃ đặc giải phóng khí NO₂ nâu đỏ',
      type: 'Oxi hóa - khử mãnh liệt',
    });
  }
  else if (cu > 0 && h2so4Conc > 0) {
    const isHeatedNow = baseTemp >= 55 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate;
    if (isHeatedNow) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'SO₂',
        gasName: 'Khí Sulfur dioxide (mùi hắc)',
        intensity: 'high',
        color: '#e2e8f0',
      };
      activeEquations.push({
        equation: 'Cu + 2H₂SO₄(đặc, t°) ⟶ CuSO₄ (xanh lam) + SO₂↑ + 2H₂O',
        title: 'Đồng tan trong H₂SO₄ đặc nóng sinh khí SO₂',
        type: 'Oxi hóa - khử (đun nóng)',
      });
    } else {
      activeEquations.push({
        equation: 'Cu + H₂SO₄(đặc, nguội) ⟶ Phản ứng rất chậm (Hãy bật Đèn Bunsen / Bếp gia nhiệt!)',
        title: 'Cu + H₂SO₄ đặc cần đun nóng để phản ứng xảy ra nhanh',
        type: 'Chờ gia nhiệt',
      });
    }
  }
  else if ((fe > 0 || al > 0) && (h2so4Conc > 0 || hno3Conc > 0)) {
    const isHeatedNow = baseTemp >= 55 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate;
    const metalSym = fe > 0 ? 'Fe' : 'Al';
    const isH2SO4 = h2so4Conc > 0;
    if (!isHeatedNow) {
      activeEquations.push({
        equation: `${metalSym} + ${isH2SO4 ? 'H₂SO₄(đặc, nguội)' : 'HNO₃(đặc, nguội)'} ⟶ Không phản ứng (Hiện tượng THỤ ĐỘNG HÓA bề mặt!)`,
        title: `${metalSym} bị thụ động hóa trong ${isH2SO4 ? 'H₂SO₄' : 'HNO₃'} đặc nguội (Bật đèn cồn để đun nóng)`,
        type: 'Thụ động hóa kim loại',
      });
    } else if (isH2SO4) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'SO₂',
        gasName: 'Khí Sulfur dioxide (SO₂)',
        intensity: 'high',
        color: '#e2e8f0',
      };
      activeEquations.push({
        equation: fe > 0
          ? '2Fe + 6H₂SO₄(đặc, t°) ⟶ Fe₂(SO₄)₃ (vàng nâu) + 3SO₂↑ + 6H₂O'
          : '2Al + 6H₂SO₄(đặc, t°) ⟶ Al₂(SO₄)₃ + 3SO₂↑ + 6H₂O',
        title: `${metalSym} tan trong H₂SO₄ đặc nóng giải phóng khí SO₂`,
        type: 'Oxi hóa - khử (hóa trị cao nhất)',
      });
    } else {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'NO₂',
        gasName: 'Khí Nitrogen dioxide (nâu đỏ)',
        intensity: 'violent',
        color: '#b45309',
      };
      activeEquations.push({
        equation: `${metalSym} + 6HNO₃(đặc, t°) ⟶ ${metalSym}(NO₃)₃ + 3NO₂↑ (nâu đỏ) + 3H₂O`,
        title: `${metalSym} tan trong HNO₃ đặc nóng giải phóng khí NO₂`,
        type: 'Oxi hóa - khử (hóa trị cao nhất)',
      });
    }
  }
  else if ((zn > 0 || mg > 0) && (h2so4Conc > 0 || hno3Conc > 0)) {
    const metalSym = zn > 0 ? 'Zn' : 'Mg';
    const isHNO3 = hno3Conc > 0;
    gasEffect = {
      isGenerating: true,
      gasFormula: isHNO3 ? 'NO₂' : 'SO₂',
      gasName: isHNO3 ? 'Khí NO₂ (nâu đỏ)' : 'Khí SO₂ (mùi hắc)',
      intensity: 'violent',
      color: isHNO3 ? '#b45309' : '#e2e8f0',
    };
    activeEquations.push({
      equation: isHNO3
        ? `${metalSym} + 4HNO₃(đặc) ⟶ ${metalSym}(NO₃)₂ + 2NO₂↑ + 2H₂O`
        : `${metalSym} + 2H₂SO₄(đặc) ⟶ ${metalSym}SO₄ + SO₂↑ + 2H₂O`,
      title: `${metalSym} phản ứng mãnh liệt với ${isHNO3 ? 'HNO₃ đặc' : 'H₂SO₄ đặc'}`,
      type: 'Oxi hóa - khử mãnh liệt',
    });
  }
  else if (mno2 > 0 && hclConc > 0) {
    gasEffect = {
      isGenerating: true,
      gasFormula: 'Cl₂',
      gasName: 'Khí Chlorine (vàng lục, mùi hắc)',
      intensity: 'high',
      color: '#bef264',
    };
    activeEquations.push({
      equation: 'MnO₂ + 4HCl(đặc, t°) ⟶ MnCl₂ + Cl₂↑ (khí vàng lục) + 2H₂O',
      title: 'Điều chế khí Chlorine từ MnO₂ rắn và HCl đặc',
      type: 'Oxi hóa - khử (Điều chế Halogen)',
    });
  }
  else if (caco3 > 0 && (hclConc > 0 || hno3Conc > 0 || h2so4Conc > 0)) {
    gasEffect = {
      isGenerating: true,
      gasFormula: 'CO₂',
      gasName: 'Khí Cacbonic (sủi bọt mạnh)',
      intensity: 'violent',
    };
    activeEquations.push({
      equation: 'CaCO₃(rắn) + 2H⁺(acid đặc) ⟶ Ca²⁺ + CO₂↑ + H₂O',
      title: 'Đá vôi tan nhanh trong acid đặc sủi bọt khí CO₂',
      type: 'Trao đổi sinh khí',
    });
  }

  // 8. REDOX KMnO4 + FeSO4 in H2SO4
  else if (kmno4 > 0 && feso4 > 0 && (h2so4 > 0 || hcl > 0)) {
    activeEquations.push({
      equation: '10FeSO₄ + 2KMnO₄ + 8H₂SO₄ ⟶ 5Fe₂(SO₄)₃ + 2MnSO₄ + K₂SO₄ + 8H₂O',
      title: 'Mất màu thuốc tím KMnO₄ bởi ion Fe²⁺',
      type: 'Chuẩn độ oxi hóa - khử',
    });
  }

  // 9. BARIUM SULFATE PRECIPITATE (BaCl2 / Ba(OH)2 + SO4)
  else if ((bacl2 > 0 || baoh2 > 0) && (na2so4 > 0 || h2so4 > 0 || cuso4 > 0 || feso4 > 0)) {
    precipitateEffect = {
      isFormed: true,
      name: 'Barium sulfate',
      formula: 'BaSO₄↓',
      color: '#ffffff',
      description: 'Kết tủa màu trắng mịn không tan trong bất kỳ acid mạnh hay kiềm nào.',
    };
    activeEquations.push({
      equation: 'Ba²⁺ + SO₄²⁻ ⟶ BaSO₄↓ (trắng mịn đặc trưng)',
      title: 'Nhận biết ion Sulfate (SO₄²⁻)',
      type: 'Trao đổi ion tạo kết tủa bền',
    });
  }

  // 10. Pb(NO3)2 + 2KI -> PbI2 (Golden Rain)
  else if (pbno32 > 0 && ki > 0) {
    precipitateEffect = {
      isFormed: true,
      name: 'Chì(II) Iodua (PbI₂)',
      formula: 'PbI₂↓',
      color: '#eab308', // Shimmering Gold
      description: 'Tinh thể kết tủa màu vàng óng ánh như mưa vàng (Golden Rain) lơ lửng.',
    };
    activeEquations.push({
      equation: 'Pb(NO₃)₂ + 2KI ⟶ PbI₂↓ (vàng nghệ) + 2KNO₃',
      title: 'Phản ứng tạo mưa vàng PbI₂',
      type: 'Trao đổi ion tạo kết tủa',
    });
  }

  // 10b. THPT 5: GLUCOSE + Cu(OH)2 (Heated vs Cold - Hóa 12)
  else if (glucose > 0 && hasCuOH2) {
    if (baseTemp >= 65 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate) {
      precipitateEffect = {
        isFormed: true,
        name: 'Copper(I) oxide (Cu₂O)',
        formula: 'Cu₂O↓ (Đỏ gạch)',
        color: '#b91c1c',
        description: 'Kết tủa màu đỏ gạch của Cu₂O lắng xuống đáy ống nghiệm khi đun nóng.',
      };
      activeEquations.push({
        equation: 'CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH ──t°──> CH₂OH(CHOH)₄COONa + Cu₂O↓ (đỏ gạch) + 3H₂O',
        title: 'Khử Cu(OH)₂ tạo kết tủa đỏ gạch Cu₂O của Glucose khi đun nóng (Hóa 12)',
        type: 'Oxi hóa nhóm aldehyde của đường đơn',
      });
    } else {
      activeEquations.push({
        equation: '2C₆H₁₂O₆ + Cu(OH)₂ ⟶ (C₆H₁₁O₆)₂Cu (dung dịch phức màu xanh lam thẫm) + 2H₂O',
        title: 'Phản ứng của Glucose với Cu(OH)₂ ở nhiệt độ thường (Hóa 12)',
        type: 'Tạo phức chelate polyalcohol',
      });
    }
  }

  // 10c. THPT 4: GLYCEROL + Cu(OH)2 (Hóa 11)
  else if (glycerol > 0 && hasCuOH2) {
    activeEquations.push({
      equation: '2C₃H₅(OH)₃ + Cu(OH)₂ ⟶ [C₃H₅(OH)₂O]₂Cu (dung dịch xanh lam thẫm) + 2H₂O',
      title: 'Hòa tan Cu(OH)₂ nhận biết Ancol đa chức có nhóm -OH kề nhau (Hóa 11)',
      type: 'Tạo phức chelate vòng càng 5 cạnh',
    });
  }

  // 10d. THPT 3: COPPER - AMMONIA COMPLEX [Cu(NH3)4]2+ (Hóa 11)
  else if ((cuso4 > 0 || cuoh2 > 0) && nh3 > 0) {
    if (nh3 >= 20) {
      activeEquations.push({
        equation: 'Cu(OH)₂ + 4NH₃ ⟶ [Cu(NH₃)₄](OH)₂ (dung dịch phức chất màu xanh lam thẫm / sapphire)',
        title: 'Hòa tan kết tủa tạo phức chất Đồng - Ammonia (Hóa 11)',
        type: 'Cân bằng tạo phức chất bền',
      });
    } else {
      precipitateEffect = {
        isFormed: true,
        name: 'Đồng(II) Hidroxide',
        formula: 'Cu(OH)₂↓ (Xanh lam nhạt)',
        color: '#38bdf8',
        description: 'Kết tủa keo màu xanh lam nhạt xuất hiện khi nhỏ giọt dung dịch ammonia.',
      };
      activeEquations.push({
        equation: 'CuSO₄ + 2NH₃ + 2H₂O ⟶ Cu(OH)₂↓ (xanh lam nhạt) + (NH₄)₂SO₄',
        title: 'Tạo kết tủa Cu(OH)₂ bằng dung dịch NH₃ thiếu',
        type: 'Phản ứng tạo kết tủa base yếu',
      });
    }
  }

  // 10e. THPT 1: THIOSULFATE + ACID (KINETICS - Hóa 10)
  else if (na2s2o3 > 0 && (h2so4 > 0 || hcl > 0)) {
    precipitateEffect = {
      isFormed: true,
      name: 'Sulfur kết tủa (S)',
      formula: 'S↓ (Vàng đục)',
      color: '#fde047',
      description: 'Sulfur dạng hạt keo màu vàng nhạt vẩn đục che khuất hoàn toàn dấu chữ thập dưới đáy cốc.',
    };
    gasEffect = {
      isGenerating: true,
      gasFormula: 'SO₂',
      gasName: 'Khí Sunfurơ (SO₂↑)',
      intensity: 'medium',
    };
    activeEquations.push({
      equation: 'Na₂S₂O₃ + H₂SO₄ ⟶ Na₂SO₄ + S↓ (vàng đục che dấu thập) + SO₂↑ + H₂O',
      title: 'Khảo sát tốc độ phản ứng (Thí nghiệm dấu thập - Hóa 10)',
      type: 'Phân hủy oxi hóa - khử nội phân tử',
    });
  }

  // 10f. THPT 2: CL2 DISPLACES BR2 (Hóa 10)
  else if (cl2Water > 0 && nabr > 0) {
    activeEquations.push({
      equation: 'Cl₂ + 2NaBr ⟶ 2NaCl + Br₂ (dung dịch chuyển sang màu vàng cam rực rỡ)',
      title: 'Chlorine đẩy Bromine ra khỏi muối NaBr (Hóa 10)',
      type: 'Oxi hóa - khử (Nhóm Halogen)',
    });
  }

  // 10g. THPT 6: ANILINE + BROMINE WATER (Hóa 12)
  else if (aniline > 0 && br2Water > 0) {
    precipitateEffect = {
      isFormed: true,
      name: '2,4,6-Tribromoaniline',
      formula: 'C₆H₂Br₃NH₂↓ (Trắng vón)',
      color: '#ffffff',
      description: 'Kết tủa màu trắng vón xuất hiện ngay lập tức và nước brom mất màu.',
    };
    activeEquations.push({
      equation: 'C₆H₅NH₂ + 3Br₂ ⟶ C₆H₂Br₃NH₂↓ (kết tủa trắng 2,4,6-tribromoaniline) + 3HBr',
      title: 'Nhận biết Aniline bằng nước Bromine (Hóa 12)',
      type: 'Thế electrophile vào nhân thơm',
    });
  }

  // 11. CuSO4 + 2NaOH -> Cu(OH)2 (or standalone Cu(OH)2 solid)
  else if ((cuso4 > 0 && naoh > 0) || (cuoh2 > 0 && hcl === 0 && h2so4 === 0 && hno3 === 0)) {
    precipitateEffect = {
      isFormed: true,
      name: 'Đồng(II) Hidroxide',
      formula: 'Cu(OH)₂↓',
      color: '#0284c7', // Sky royal blue
      description: 'Mảng kết tủa keo màu xanh da trời đậm đặc lơ lửng trong cốc.',
    };
    if (cuso4 > 0 && naoh > 0) {
      activeEquations.push({
        equation: 'CuSO₄ + 2NaOH ⟶ Cu(OH)₂↓ (xanh lam) + Na₂SO₄',
        title: 'Phản ứng tạo kết tủa Cu(OH)₂',
        type: 'Trao đổi ion',
      });
    }
  }

  // 12. FeCl3 + 3NaOH -> Fe(OH)3
  else if (fecl3 > 0 && naoh > 0) {
    precipitateEffect = {
      isFormed: true,
      name: 'Sắt(III) Hidroxide',
      formula: 'Fe(OH)₃↓',
      color: '#b91c1c', // Rust Red Brown
      description: 'Mảng kết tủa màu nâu đỏ đặc trưng của ion Fe³⁺.',
    };
    activeEquations.push({
      equation: 'FeCl₃ + 3NaOH ⟶ Fe(OH)₃↓ (nâu đỏ) + 3NaCl',
      title: 'Nhận biết ion Fe³⁺',
      type: 'Trao đổi ion tạo kết tủa',
    });
  }

  // 13. FeSO4 + 2NaOH -> Fe(OH)2
  else if (feso4 > 0 && naoh > 0) {
    precipitateEffect = {
      isFormed: true,
      name: 'Sắt(II) Hidroxide',
      formula: 'Fe(OH)₂↓',
      color: '#10b981', // Dirty Green
      description: 'Kết tủa màu trắng xanh lơ lửng, dễ bị oxi hóa trong không khí.',
    };
    activeEquations.push({
      equation: 'FeSO₄ + 2NaOH ⟶ Fe(OH)₂↓ (trắng xanh) + Na₂SO₄',
      title: 'Nhận biết ion Fe²⁺',
      type: 'Trao đổi ion',
    });
  }

  // 14. AgNO3 + NaCl / HCl -> AgCl
  else if (agno3 > 0 && (nacl > 0 || hcl > 0)) {
    precipitateEffect = {
      isFormed: true,
      name: 'Silver chloride',
      formula: 'AgCl↓',
      color: '#ffffff', // Curdy White
      description: 'Kết tủa màu trắng vón cục (curdy white), hóa xám khi tiếp xúc ánh sáng.',
    };
    activeEquations.push({
      equation: `AgNO₃ + ${hcl > 0 ? 'HCl' : 'NaCl'} ⟶ AgCl↓ (trắng vón) + ${hcl > 0 ? 'HNO₃' : 'NaNO₃'}`,
      title: 'Phản ứng nhận biết ion Halogenua (Cl⁻)',
      type: 'Trao đổi ion',
    });
  }

  // 15. Ca(OH)2 + CO2 / Na2CO3 -> CaCO3
  else if (caoh2 > 0 && na2co3 > 0) {
    precipitateEffect = {
      isFormed: true,
      name: 'Calcium carbonate',
      formula: 'CaCO₃↓',
      color: '#f1f5f9',
      description: 'Nước vôi trong vẩn đục màu trắng đục do sinh ra đá vôi CaCO₃.',
    };
    activeEquations.push({
      equation: 'Ca(OH)₂ + Na₂CO₃ ⟶ CaCO₃↓ (trắng đục) + 2NaOH',
      title: 'Làm đục nước vôi trong',
      type: 'Trao đổi ion',
    });
  }

  // 16. METAL DISPLACEMENT REACTIONS
  if (fe > 0 && cuso4 > 0) {
    activeEquations.push({
      equation: 'Fe + CuSO₄ ⟶ FeSO₄ + Cu↓ (đồng màu đỏ bám trên đinh sắt)',
      title: 'Kim loại Fe đẩy Cu ra khỏi dung dịch muối CuSO₄',
      type: 'Phản ứng thế kim loại',
    });
  }
  if (zn > 0 && cuso4 > 0) {
    activeEquations.push({
      equation: 'Zn + CuSO₄ ⟶ ZnSO₄ + Cu↓ (lớp đồng đỏ bám vào hạt kẽm, dung dịch mất màu xanh)',
      title: 'Kẽm đẩy đồng ra khỏi dung dịch muối CuSO₄',
      type: 'Phản ứng thế kim loại',
    });
  }
  // 16b. THPT 7: ELECTROCHEMICAL CORROSION (Fe + Cu in Acid - Hóa 12)
  if (fe > 0 && cu > 0 && (h2so4 > 0 || hcl > 0)) {
    gasEffect = {
      isGenerating: true,
      gasFormula: 'H₂',
      gasName: 'Khí Hydrogen sủi bọt ồ ạt trên dây đồng Cu',
      intensity: 'violent',
    };
    activeEquations.push({
      equation: 'Anode (-): Fe ⟶ Fe²⁺ + 2e | Cathode (+): 2H⁺ + 2e ⟶ H₂↑ (Khí sủi bọt ồ ạt tại cực Cu)',
      title: 'Ăn mòn điện hóa học kim loại cặp Fe - Cu trong acid (Hóa 12)',
      type: 'Pin điện hóa vi mô / Ăn mòn điện hóa',
    });
  }
  // 17. ACID-BASE NEUTRALIZATION REACTIONS
  if ((naoh > 0 || koh > 0 || baoh2 > 0 || caoh2 > 0) && (hcl > 0 || h2so4 > 0 || hno3 > 0 || ch3cooh > 0)) {
    const baseName = naoh > 0 ? 'NaOH' : koh > 0 ? 'KOH' : baoh2 > 0 ? 'Ba(OH)₂' : 'Ca(OH)₂';
    const acidName = hcl > 0 ? 'HCl' : h2so4 > 0 ? 'H₂SO₄' : hno3 > 0 ? 'HNO₃' : 'CH₃COOH';
    let eqText = `${baseName} + ${acidName} ⟶ Muối + H₂O (Phản ứng trung hòa tỏa nhiệt, ΔH < 0)`;
    if (naoh > 0 && hcl > 0) eqText = 'NaOH + HCl ⟶ NaCl + H₂O (Phản ứng trung hòa tỏa nhiệt, pH chuyển về 7)';
    else if (naoh > 0 && h2so4 > 0) eqText = '2NaOH + H₂SO₄ ⟶ Na₂SO₄ + 2H₂O (Trung hòa kiềm bằng sulfuric acid)';
    else if (naoh > 0 && hno3 > 0) eqText = 'NaOH + HNO₃ ⟶ NaNO₃ + H₂O';
    else if (koh > 0 && hcl > 0) eqText = 'KOH + HCl ⟶ KCl + H₂O';
    
    activeEquations.push({
      equation: eqText,
      title: 'Phản ứng trung hòa Acid - Base',
      type: 'Trung hòa tỏa nhiệt',
    });
  }

  // --- GAS GENERATION ---
  if (!gasEffect) {
    // 1. H2O2 + MnO2 -> O2
    if (h2o2 > 0 && mno2 > 0) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'O₂',
        gasName: 'Khí Oxygen',
        intensity: 'violent',
      };
      activeEquations.push({
        equation: '2H₂O₂ ──MnO₂ (xúc tác)──> 2H₂O + O₂↑ (sủi bọt khói mù mịt)',
        title: 'Phân hủy xúc tác Oxygen già',
        type: 'Oxi hóa - khử nội phân tử',
      });
    }
    // 2. Zn + HCl / H2SO4 -> H2
    else if (zn > 0 && (hcl > 0 || h2so4 > 0)) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'H₂',
        gasName: 'Khí Hydrogen',
        intensity: 'high',
      };
      activeEquations.push({
        equation: `Zn + ${h2so4 > 0 ? 'H₂SO₄' : '2HCl'} ⟶ ${h2so4 > 0 ? 'ZnSO₄' : 'ZnCl₂'} + H₂↑`,
        title: 'Điều chế khí Hydrogen trong phòng thí nghiệm',
        type: 'Phản ứng thế kim loại',
      });
    }
    // 3. Mg + HCl -> H2
    else if (mg > 0 && (hcl > 0 || h2so4 > 0)) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'H₂',
        gasName: 'Khí Hydrogen',
        intensity: 'violent',
      };
      activeEquations.push({
        equation: 'Mg + 2HCl ⟶ MgCl₂ + H₂↑ (sủi bọt mãnh liệt)',
        title: 'Kim loại mạnh tác dụng acid',
        type: 'Oxi hóa - khử',
      });
    }
    // 4. Fe + HCl -> H2
    else if (fe > 0 && (hcl > 0 || h2so4 > 0)) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'H₂',
        gasName: 'Khí Hydrogen',
        intensity: 'medium',
      };
      activeEquations.push({
        equation: 'Fe + 2HCl ⟶ FeCl₂ + H₂↑',
        title: 'Sắt tác dụng acid clohidric',
        type: 'Phản ứng thế',
      });
    }
    // 4b. Al + HCl / H2SO4 or Al + NaOH / KOH -> H2
    else if (al > 0 && (hcl > 0 || h2so4 > 0 || naoh > 0 || koh > 0)) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'H₂',
        gasName: 'Khí Hydrogen',
        intensity: 'violent',
      };
      activeEquations.push({
        equation: (naoh > 0 || koh > 0)
          ? '2Al + 2NaOH + 6H₂O ⟶ 2Na[Al(OH)₄] + 3H₂↑ (sủi bọt khí H₂ mãnh liệt)'
          : '2Al + 6HCl ⟶ 2AlCl₃ + 3H₂↑',
        title: (naoh > 0 || koh > 0) ? 'Nhôm tan trong dung dịch kiềm' : 'Nhôm tác dụng acid clohidric',
        type: 'Oxi hóa - khử sinh khí',
      });
    }
    // 5. Na2CO3 / CaCO3 + HCl -> CO2
    else if ((na2co3 > 0 || caco3 > 0) && (hcl > 0 || h2so4 > 0)) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'CO₂',
        gasName: 'Khí Cacbonic',
        intensity: 'high',
      };
      activeEquations.push({
        equation: 'CO₃²⁻ + 2H⁺ ⟶ H₂O + CO₂↑ (sủi bọt mạnh)',
        title: 'Acid mạnh đẩy carbonic acid yếu sinh khí CO₂',
        type: 'Trao đổi sinh khí',
      });
    }
    // 6. Boiling water
    else if (isBoiling) {
      gasEffect = {
        isGenerating: true,
        gasFormula: 'H₂O (hơi)',
        gasName: 'Hơi nước sôi sục',
        intensity: 'high',
      };
    }
  }

  // --- SODIUM METAL REACTION ---
  if (na > 0 && (totalVolumeMl > 0 || h2o > 0)) {
    sodiumEffect = {
      isSkimming: true,
      hasExploded: na > 1.5,
    };
    gasEffect = {
      isGenerating: true,
      gasFormula: 'H₂',
      gasName: 'Khí Hydrogen & Khói trắng NaOH',
      intensity: 'violent',
    };
    activeEquations.push({
      equation: '2Na + 2H₂O ⟶ 2NaOH + H₂↑ (tỏa nhiệt, bốc cháy viên sodium)',
      title: 'Kim loại kiềm phản ứng với nước',
      type: 'Oxi hóa - khử mãnh liệt',
    });
  }

  // --- pH CALCULATION ---
  const molesH = (hcl * 1.0 + hclConc * 12.0 + h2so4 * 2.0 + h2so4Conc * 36.0 + hno3 * 1.0 + hno3Conc * 15.0 + ch3cooh * 0.05) / 1000;
  const molesOH = (naoh * 1.0 + koh * 1.0 + baoh2 * 1.0 + caoh2 * 0.04 + nh3 * 0.1 + (na > 0 ? na * 0.04 : 0)) / 1000;

  const totalVolL = Math.max(0.001, totalVolumeMl / 1000);
  let phValue = 7.0;

  if (molesH > molesOH + 1e-6) {
    const concH = (molesH - molesOH) / totalVolL;
    phValue = Math.max(0.0, -Math.log10(concH));
  } else if (molesOH > molesH + 1e-6) {
    const concOH = (molesOH - molesH) / totalVolL;
    const pOH = -Math.log10(concOH);
    phValue = Math.min(14.0, 14.0 - pOH);
  } else if (cuso4 > 0) {
    // Cu2+ cation hydrolysis: [Cu(H2O)6]2+ <=> [Cu(H2O)5(OH)]+ + H+
    // Yields characteristic acidic environment pH = 3.2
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

  // --- INDICATOR COLOR DETECTION & CHEMICAL EQUATIONS ---
  const isBasic = phValue > 7.5 || molesOH > molesH || ((naoh > 0 || koh > 0 || baoh2 > 0 || caoh2 > 0 || na > 0) && molesH === 0);
  const isAcidic = phValue < 6.5 || molesH > molesOH || ((hcl > 0 || h2so4 > 0 || hno3 > 0 || ch3cooh > 0) && molesOH === 0);

  if (phenolphthalein > 0 && isBasic) {
    indicatorEffect = {
      name: 'Phenolphthalein',
      observedColor: 'Hồng cánh sen rực rỡ',
      note: `pH = ${phValue.toFixed(2)} (Môi trường Kiềm / Base). Phân tử phenolphthalein mở vòng chromophore sinh ion In⁻ màu hồng rực rỡ.`,
    };
    activeEquations.push({
      equation: 'HIn (không màu) + OH⁻ ⟶ In⁻ (hồng cánh sen rực rỡ) + H₂O',
      title: 'Chỉ thị Phenolphthalein hóa hồng rực rỡ trong môi trường kiềm (pH > 8.0)',
      type: 'Chuyển màu chất chỉ thị',
    });
  } else if (litmus > 0) {
    if (isAcidic) {
      indicatorEffect = {
        name: 'Quỳ Tím',
        observedColor: 'Đỏ rực rỡ',
        note: `Môi trường Acid (pH = ${phValue.toFixed(2)}). Nồng độ H⁺ cao làm phân tử chỉ thị quỳ tím chuyển sang màu đỏ rực.`,
      };
      activeEquations.push({
        equation: 'Quỳ Tím + H⁺ ⟶ Chuyển sang MÀU ĐỎ RỰC (Môi trường Acid)',
        title: 'Nhận biết ion H⁺ (acid) bằng dung dịch quỳ tím',
        type: 'Chuyển màu chất chỉ thị',
      });
    } else if (isBasic) {
      indicatorEffect = {
        name: 'Quỳ Tím',
        observedColor: 'Xanh lam đậm',
        note: `Môi trường Base / Kiềm (pH = ${phValue.toFixed(2)}). Nồng độ OH⁻ cao làm chỉ thị quỳ tím chuyển sang màu xanh lam.`,
      };
      activeEquations.push({
        equation: 'Quỳ Tím + OH⁻ ⟶ Chuyển sang MÀU XANH LAM (Môi trường Base)',
        title: 'Nhận biết ion OH⁻ (base) bằng dung dịch quỳ tím',
        type: 'Chuyển màu chất chỉ thị',
      });
    } else {
      indicatorEffect = {
        name: 'Quỳ Tím',
        observedColor: 'Tím trung tính',
        note: `Môi trường Trung Tính (pH = ${phValue.toFixed(2)}). Quỳ tím giữ nguyên sắc tím đặc trưng trong nước cất.`,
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
      note: `pH = ${phValue.toFixed(2)} <= 8.0. Phenolphthalein ở dạng phân tử HIn không màu trong nước cất và acid. Hãy thêm kiềm (NaOH) để xem hóa hồng rực rỡ!`,
    };
  }

  // --- OVERALL LIQUID APPEARANCE COLOR ---
  // Default: Crystal clear transparent with very subtle luminosity for pure distilled water
  let apparentLiquidColor = 'rgba(224, 242, 254, 0.35)';

  if (totalVolumeMl <= 0) {
    apparentLiquidColor = 'transparent';
  }
  // 1. Basic Solution with Phenolphthalein -> Vivid Magenta Pink (Top Priority)
  else if (phenolphthalein > 0 && isBasic) {
    apparentLiquidColor = 'rgba(236, 72, 153, 0.96)'; // Vivid Fuchsia/Magenta Pink
  }
  // 2. Litmus Solution in Acid / Base / Neutral Water
  else if (litmus > 0) {
    if (isAcidic) {
      apparentLiquidColor = 'rgba(239, 68, 68, 0.95)'; // Vivid Acid Red
    } else if (isBasic) {
      apparentLiquidColor = 'rgba(37, 99, 235, 0.95)'; // Vivid Base Blue
    } else {
      apparentLiquidColor = 'rgba(168, 85, 247, 0.90)'; // Characteristic Neutral Litmus Purple
    }
  }
  // 3. Universal Indicator rainbow spectrum
  else if (universalInd > 0) {
    if (phValue < 3) apparentLiquidColor = 'rgba(239, 68, 68, 0.95)';
    else if (phValue < 6) apparentLiquidColor = 'rgba(245, 158, 11, 0.95)';
    else if (phValue <= 8) apparentLiquidColor = 'rgba(34, 197, 94, 0.92)';
    else if (phValue < 11) apparentLiquidColor = 'rgba(14, 165, 233, 0.95)';
    else apparentLiquidColor = 'rgba(126, 34, 206, 0.95)';
  }
  // 4. Phenolphthalein in neutral or acidic solution -> Clear transparent
  else if (phenolphthalein > 0) {
    apparentLiquidColor = 'rgba(224, 242, 254, 0.35)';
  }
  // 5. Silver mirror on glass
  else if (hasSilverMirror) {
    apparentLiquidColor = 'rgba(241, 245, 249, 0.92)'; // Reflective chrome silver
  }
  // 5. Biuret complex
  else if (albumin > 0 && (hasCuOH2 || (cuso4 > 0 && (naoh > 0 || koh > 0)))) {
    apparentLiquidColor = 'rgba(109, 40, 217, 0.92)'; // Deep Royal Violet-Purple
  }
  // 6. Starch + Iodine
  else if (starch > 0 && iodine > 0) {
    if (baseTemp < 60) {
      apparentLiquidColor = 'rgba(30, 27, 75, 0.95)'; // Deep Midnight Blue-Violet
    } else {
      apparentLiquidColor = 'rgba(254, 243, 199, 0.65)'; // Decolorized warm amber
    }
  }
  // 7. Decolorized KMnO4
  else if (kmno4 > 0 && feso4 > 0 && (h2so4 > 0 || hcl > 0) && feso4 * 5 >= kmno4) {
    apparentLiquidColor = 'rgba(254, 240, 138, 0.6)'; // Pale yellow-green of Fe3+
  }
  // 8. Potassium Permanganate deep purple
  else if (kmno4 > 0) {
    apparentLiquidColor = 'rgba(126, 34, 206, 0.92)';
  }
  // 9. Metal displacements
  else if (fe > 0 && cuso4 > 0) {
    apparentLiquidColor = 'rgba(52, 211, 153, 0.75)'; // Shift to pale Fe2+ green
  }
  else if (zn > 0 && cuso4 > 0) {
    apparentLiquidColor = 'rgba(186, 230, 253, 0.50)'; // Decolorized ZnSO4
  }
  else if (cu > 0 && agno3 > 0) {
    apparentLiquidColor = 'rgba(14, 165, 233, 0.85)'; // Blue Cu(NO3)2
  }
  // 10a. THPT 5: Glucose + Cu(OH)2 when heated -> Blue fades, Brick Red Cu2O settles
  else if (glucose > 0 && hasCuOH2 && (baseTemp >= 65 || state.burnerFlameType !== 'none' || state.isHeatedByHotplate)) {
    apparentLiquidColor = 'rgba(226, 232, 240, 0.45)'; // Blue color disappears; Cu2O brick-red settles
  }
  // 10b. THPT 4 & THPT 5 cold: Glycerol / Glucose + Cu(OH)2 -> Royal Blue Chelate
  else if ((glucose > 0 || glycerol > 0) && hasCuOH2) {
    apparentLiquidColor = 'rgba(29, 78, 216, 0.95)'; // Deep royal blue chelate
  }
  // 10c. THPT 3: Copper-Ammonia complex -> Deep sapphire blue
  else if ((cuso4 > 0 || cuoh2 > 0) && nh3 >= 20) {
    apparentLiquidColor = 'rgba(30, 58, 138, 0.96)'; // Deep royal sapphire blue
  }
  // 10d. Copper in HNO3 or CuSO4
  else if ((cu > 0 && hno3 > 0) || cuso4 > 0 || (cuoh2 > 0 && (hcl > 0 || h2so4 > 0 || hno3 > 0))) {
    apparentLiquidColor = 'rgba(2, 132, 199, 0.88)'; // Vivid Cyan Blue
  }
  // 11. Iron(III) Chloride amber
  else if (fecl3 > 0) {
    apparentLiquidColor = 'rgba(180, 83, 9, 0.85)';
  }
  // 12. Iron(II) Sulfate pale green
  else if (feso4 > 0) {
    apparentLiquidColor = 'rgba(52, 211, 153, 0.70)';
  }
  // 13. Cooking oil / organic layers
  else if (cookingOil > 0) {
    apparentLiquidColor = 'rgba(253, 224, 71, 0.75)';
  }
  // 14. Iodine amber
  else if (iodine > 0) {
    apparentLiquidColor = 'rgba(180, 83, 9, 0.85)';
  }
  // 14e. THPT 1: Thiosulfate + Acid -> Milky colloidal sulfur yellow
  else if (na2s2o3 > 0 && (h2so4 > 0 || hcl > 0)) {
    apparentLiquidColor = 'rgba(254, 240, 138, 0.92)'; // Milky sulfur yellow
  }
  // 14f. THPT 6: Aniline + Br2 -> Bleached milky with white curd (must precede br2Water alone)
  else if (aniline > 0 && br2Water > 0) {
    apparentLiquidColor = 'rgba(248, 250, 252, 0.88)';
  }
  // 14g. THPT 2: Cl2 + NaBr / Bromine water -> Radiant orange-amber of bromine
  else if ((cl2Water > 0 && nabr > 0) || br2Water > 0) {
    apparentLiquidColor = 'rgba(245, 158, 11, 0.95)'; // Radiant orange-amber of bromine
  }
  // 14h. Chlorine water pale yellow-green
  else if (cl2Water > 0) {
    apparentLiquidColor = 'rgba(234, 245, 175, 0.85)';
  }
  // 15. Default clear water
  else {
    apparentLiquidColor = 'rgba(224, 242, 254, 0.35)';
  }

  // --- DETECT ACTIVE METAL SOLIDS IN VESSEL ---
  const metalSolids: LabReactionResult['metalSolids'] = [];

  if (na > 0) {
    metalSolids.push({
      id: 'solid_na',
      name: 'Sodium (Na)',
      formula: 'Na',
      color: '#e2e8f0', // Silvery white
      amount: na,
      isReacting: totalVolumeMl > 0 || h2o > 0,
      statusText: totalVolumeMl > 0 || h2o > 0 
        ? 'Viên bi bạc nóng chảy chạy tròn sủi bọt H₂↑' 
        : 'Viên kim loại Sodium sáng bạc'
    });
  }

  if (zn > 0) {
    const isReactingWithAcid = (hcl > 0 || h2so4 > 0);
    const isDisplacingCopper = cuso4 > 0;
    metalSolids.push({
      id: 'solid_zn',
      name: 'Kẽm (Zn)',
      formula: 'Zn',
      color: isDisplacingCopper ? '#b45309' : '#94a3b8', // Copper coated or Slate zinc gray
      amount: zn,
      isReacting: isReactingWithAcid || isDisplacingCopper,
      statusText: isDisplacingCopper
        ? 'Hạt kẽm bám lớp đồng kim loại màu đỏ gạch'
        : isReactingWithAcid 
        ? 'Hạt kẽm tan dần, bọt khí H₂↑ sủi bọt liên tục' 
        : 'Hạt kẽm chìm dưới đáy bình'
    });
  }

  if (cu > 0) {
    const isGalvanicCouple = fe > 0 && (hcl > 0 || h2so4 > 0);
    const isReactingWithHNO3 = hno3 > 0;
    const isDisplacingSilver = agno3 > 0;
    metalSolids.push({
      id: 'solid_cu',
      name: 'Đồng (Cu)',
      formula: 'Cu',
      color: isDisplacingSilver ? '#e2e8f0' : '#d97706', // Silver crystals or copper reddish gold
      amount: cu,
      isReacting: isReactingWithHNO3 || isDisplacingSilver || isGalvanicCouple,
      statusText: isGalvanicCouple
        ? 'Cực dương (Cathode) khí H₂ sủi bọt ồ ạt trên bề mặt dây đồng'
        : isDisplacingSilver
        ? 'Phôi đồng bám lớp tinh thể bạc lấp lánh'
        : isReactingWithHNO3 
        ? 'Mảnh đồng tan tỏa nhiệt, bốc khí nâu đỏ NO₂↑' 
        : 'Mảnh đồng đỏ chìm dưới đáy bình'
    });
  }

  if (fe > 0) {
    const isGalvanicCouple = cu > 0 && (hcl > 0 || h2so4 > 0);
    const isReactingWithAcid = (hcl > 0 || h2so4 > 0);
    const isDisplacingCopper = cuso4 > 0;
    metalSolids.push({
      id: 'solid_fe',
      name: 'Sắt (Fe)',
      formula: 'Fe',
      color: isDisplacingCopper ? '#b45309' : '#64748b', // Steel gray or copper-coated
      amount: fe,
      isReacting: isReactingWithAcid || isDisplacingCopper || isGalvanicCouple,
      statusText: isGalvanicCouple
        ? 'Cực âm (Anode) bị ăn mòn điện hóa và hòa tan nhanh chóng'
        : isDisplacingCopper
        ? 'Đinh sắt bám lớp kim loại đồng màu đỏ'
        : isReactingWithAcid
        ? 'Sắt sủi bọt khí H₂↑ chậm'
        : 'Mạt sắt chìm dưới đáy bình'
    });
  }

  if (mg > 0) {
    const isReactingWithAcid = (hcl > 0 || h2so4 > 0);
    metalSolids.push({
      id: 'solid_mg',
      name: 'Magnesium (Mg)',
      formula: 'Mg',
      color: '#cbd5e1', // Bright silver ribbon
      amount: mg,
      isReacting: isReactingWithAcid,
      statusText: isReactingWithAcid 
        ? 'Dải Magnesium sủi bọt H₂ mãnh liệt' 
        : 'Dải Magnesium sáng bạc'
    });
  }

  if (al > 0) {
    const isReacting = (hcl > 0 || h2so4 > 0 || naoh > 0 || koh > 0);
    metalSolids.push({
      id: 'solid_al',
      name: 'Nhôm (Al)',
      formula: 'Al',
      color: '#cbd5e1',
      amount: al,
      isReacting,
      statusText: isReacting ? 'Lá nhôm sủi bọt khí H₂↑' : 'Lá nhôm chìm dưới đáy bình'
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
