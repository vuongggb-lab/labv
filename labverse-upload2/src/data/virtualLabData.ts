// src/data/virtualLabData.ts
import { LocalizedString } from '../types';

export type ChemicalCategory = 'acid' | 'base' | 'salt' | 'solid' | 'indicator' | 'solvent' | 'organic';

export interface ChemicalItem {
  id: string;
  formula: string;
  name: LocalizedString;
  category: ChemicalCategory;
  state: 'aqueous' | 'solid' | 'liquid';
  concentration?: string;
  color: string; // CSS color string (hex/rgba)
  molarMass?: number; // g/mol
  phValue?: number; // Approximate pH for 1M / saturated
  density?: number; // g/mL (defaults ~1.0)
  hazardBadge?: 'Axit ăn mòn' | 'Kiềm mạnh' | 'Độc hại' | 'Dễ cháy' | 'Oxi hóa mạnh' | 'Nguy hiểm nước' | 'Hữu cơ';
  description: LocalizedString;
  solubility?: string;
}

export const CHEMICAL_INVENTORY: ChemicalItem[] = [
  // --- ACIDS ---
  {
    id: 'hcl_1m',
    formula: 'HCl (1M)',
    name: { vi: 'Axit Clohidric (1M)', en: 'Hydrochloric Acid (1M)' },
    category: 'acid',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(14, 165, 233, 0.72)', // Vivid Cyan Blue
    molarMass: 36.46,
    phValue: 0.0,
    density: 1.02,
    hazardBadge: 'Axit ăn mòn',
    description: {
      vi: 'Axit vô cơ mạnh, phân ly hoàn toàn thành H⁺ và Cl⁻. Tác dụng với kim loại giải phóng H₂, tan đá vôi tạo CO₂.',
      en: 'Strong monoprotic inorganic acid. Dissociates fully into H⁺ and Cl⁻ ions.',
    },
  },
  {
    id: 'h2so4_1m',
    formula: 'H₂SO₄ (1M)',
    name: { vi: 'Axit Sunfuric (1M)', en: 'Sulfuric Acid (1M)' },
    category: 'acid',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(99, 102, 241, 0.75)', // Indigo-blue depth
    molarMass: 98.08,
    phValue: 0.3,
    density: 1.06,
    hazardBadge: 'Axit ăn mòn',
    description: {
      vi: 'Axit mạnh 2 nấc. Tạo kết tủa trắng không tan BaSO₄ đặc trưng khi gặp ion Ba²⁺.',
      en: 'Strong diprotic acid. Forms dense white BaSO₄ precipitate with Ba²⁺.',
    },
  },
  {
    id: 'hno3_1m',
    formula: 'HNO₃ (1M)',
    name: { vi: 'Axit Nitric (1M)', en: 'Nitric Acid (1M)' },
    category: 'acid',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(245, 158, 11, 0.75)', // Golden amber
    molarMass: 63.01,
    phValue: 0.0,
    density: 1.03,
    hazardBadge: 'Axit ăn mòn',
    description: {
      vi: 'Axit mạnh có tính oxi hóa cao. Hòa tan phôi đồng Cu tạo dung dịch Cu²⁺ màu xanh lam và sủi khí NO₂ nâu đỏ.',
      en: 'Strong oxidizing acid. Dissolves copper releasing brown NO₂ gas and blue solution.',
    },
  },
  {
    id: 'ch3cooh',
    formula: 'CH₃COOH (1M)',
    name: { vi: 'Axit Axetic (Giấm)', en: 'Acetic Acid (1M)' },
    category: 'acid',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(56, 189, 248, 0.65)',
    molarMass: 60.05,
    phValue: 2.4,
    density: 1.01,
    description: {
      vi: 'Axit hữu cơ yếu, mùi giấm nồng đặc trưng. Tham gia phản ứng este hóa với rượu etylic.',
      en: 'Weak organic carboxylic acid. Undergoes esterification with ethanol to produce ethyl acetate.',
    },
  },

  // --- BASES ---
  {
    id: 'naoh_1m',
    formula: 'NaOH (1M)',
    name: { vi: 'Natri Hidroxit (Xút 1M)', en: 'Sodium Hydroxide (1M)' },
    category: 'base',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(20, 184, 166, 0.75)', // Teal crystal
    molarMass: 40.0,
    phValue: 14.0,
    density: 1.04,
    hazardBadge: 'Kiềm mạnh',
    description: {
      vi: 'Bazơ mạnh kiềm đặc trưng. Làm quỳ tím hóa xanh, phenolphthalein hóa hồng rực rỡ.',
      en: 'Strong caustic alkali. Turns phenolphthalein vivid magenta pink.',
    },
  },
  {
    id: 'baoh2',
    formula: 'Ba(OH)₂ (0.2M)',
    name: { vi: 'Bari Hidroxit', en: 'Barium Hydroxide (0.2M)' },
    category: 'base',
    state: 'aqueous',
    concentration: '0.2 M',
    color: 'rgba(14, 165, 233, 0.65)',
    molarMass: 171.34,
    phValue: 13.3,
    density: 1.02,
    hazardBadge: 'Kiềm mạnh',
    description: {
      vi: 'Thuốc thử nhận biết ion sunfat SO₄²⁻ tạo kết tủa trắng mịn BaSO₄.',
      en: 'Alkaline reagent. Readily precipitates insoluble white BaSO₄ with sulfate ions.',
    },
  },
  {
    id: 'caoh2',
    formula: 'Ca(OH)₂ (Nước vôi trong)',
    name: { vi: 'Nước Vôi Trong', en: 'Limewater / Ca(OH)₂' },
    category: 'base',
    state: 'aqueous',
    concentration: '0.02 M',
    color: 'rgba(56, 189, 248, 0.55)',
    molarMass: 74.09,
    phValue: 12.4,
    density: 1.0,
    description: {
      vi: 'Dung dịch trong suốt. Bị vẩn đục trắng khi sục khí CO₂ do tạo kết tủa CaCO₃.',
      en: 'Clear solution that turns milky turbid when exposed to CO₂ due to CaCO₃ precipitate.',
    },
  },
  {
    id: 'koh',
    formula: 'KOH (1M)',
    name: { vi: 'Kali Hidroxit (1M)', en: 'Potassium Hydroxide (1M)' },
    category: 'base',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(20, 184, 166, 0.75)',
    molarMass: 56.11,
    phValue: 14.0,
    density: 1.05,
    hazardBadge: 'Kiềm mạnh',
    description: {
      vi: 'Bazơ mạnh kiềm đặc trưng, tính chất tương tự NaOH. Tác dụng với axit và muối kim loại tạo kết tủa.',
      en: 'Strong caustic alkali base, behaves analogously to NaOH.',
    },
  },
  {
    id: 'nh3_aq',
    formula: 'NH₃ (1M)',
    name: { vi: 'Amoniac Dung Dịch', en: 'Aqueous Ammonia (1M)' },
    category: 'base',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(56, 189, 248, 0.6)',
    molarMass: 17.03,
    phValue: 11.6,
    density: 0.99,
    description: {
      vi: 'Bazơ yếu có khả năng tạo phức chất tan với ion Ag⁺, Cu²⁺, Zn²⁺. Dùng điều chế thuốc thử Tollens.',
      en: 'Weak base capable of complexing Ag⁺ and Cu²⁺. Key component in Tollens reagent.',
    },
  },

  // --- SALTS ---
  {
    id: 'cuso4',
    formula: 'CuSO₄ (0.5M)',
    name: { vi: 'Đồng(II) Sunfat', en: 'Copper(II) Sulfate (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(2, 132, 199, 0.88)', // Deep Royal Cyan
    molarMass: 159.61,
    phValue: 4.5,
    density: 1.06,
    description: {
      vi: 'Dung dịch ion Cu²⁺ có màu xanh lam ngọc tuyệt đẹp. Gặp NaOH tạo kết tủa Cu(OH)₂ dùng cho phản ứng màu Biuret.',
      en: 'Striking vibrant blue Cu²⁺ solution. Forms Cu(OH)₂ used in the Biuret test for proteins.',
    },
  },
  {
    id: 'fecl3',
    formula: 'FeCl₃ (0.5M)',
    name: { vi: 'Sắt(III) Clorua', en: 'Iron(III) Chloride (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(180, 83, 9, 0.88)', // Amber brown
    molarMass: 162.2,
    phValue: 2.0,
    density: 1.07,
    description: {
      vi: 'Dung dịch ion Fe³⁺ màu vàng nâu / hổ phách. Gặp NaOH tạo kết tủa nâu đỏ Fe(OH)₃.',
      en: 'Rich amber-brown Fe³⁺ solution. Forms reddish-brown Fe(OH)₃ precipitate.',
    },
  },
  {
    id: 'feso4',
    formula: 'FeSO₄ (0.5M)',
    name: { vi: 'Sắt(II) Sunfat', en: 'Iron(II) Sulfate (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(52, 211, 153, 0.75)', // Pale seafoam green
    molarMass: 151.91,
    phValue: 3.5,
    density: 1.05,
    description: {
      vi: 'Dung dịch Fe²⁺ màu xanh lục nhạt. Làm mất màu thuốc tím KMnO₄ trong môi trường axit H₂SO₄.',
      en: 'Pale sea-green Fe²⁺ solution. Readily decolorizes purple KMnO₄ in acid.',
    },
  },
  {
    id: 'agno3',
    formula: 'AgNO₃ (0.1M)',
    name: { vi: 'Bạc Nitrat', en: 'Silver Nitrate (0.1M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.1 M',
    color: 'rgba(148, 163, 184, 0.75)', // Silvery
    molarMass: 169.87,
    phValue: 6.0,
    density: 1.02,
    hazardBadge: 'Độc hại',
    description: {
      vi: 'Thuốc thử nhận biết halogenua tạo AgCl trắng vón. Nguyên liệu tạo phức tráng bạc Tollens.',
      en: 'Precipitates white curdy AgCl with Cl⁻. Precursor for Tollens reagent.',
    },
  },
  {
    id: 'nacl',
    formula: 'NaCl (1M & Bão hòa)',
    name: { vi: 'Natri Clorua (Nước muối)', en: 'Sodium Chloride' },
    category: 'salt',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(56, 189, 248, 0.65)',
    molarMass: 58.44,
    phValue: 7.0,
    density: 1.04,
    description: {
      vi: 'Dung dịch muối ăn. Muối bão hòa dùng để tách muối natri của axit béo (đóng bánh xà phòng nổi lên).',
      en: 'Saturated NaCl is used to salt out soap curds during fat saponification.',
    },
  },
  {
    id: 'ki',
    formula: 'KI (1M)',
    name: { vi: 'Kali Iodua', en: 'Potassium Iodide (1M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(253, 224, 71, 0.65)',
    molarMass: 166.0,
    phValue: 7.0,
    density: 1.12,
    description: {
      vi: 'Cung cấp ion I⁻. Tác dụng với ion Pb²⁺ tạo kết tủa PbI₂ màu vàng óng ánh như mưa vàng.',
      en: 'Reagent providing I⁻ ions. Forms glistening yellow PbI₂ with Pb²⁺.',
    },
  },
  {
    id: 'pbno32',
    formula: 'Pb(NO₃)₂ (0.5M)',
    name: { vi: 'Chì(II) Nitrat', en: 'Lead(II) Nitrate (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(56, 189, 248, 0.6)',
    molarMass: 331.2,
    phValue: 4.5,
    density: 1.15,
    hazardBadge: 'Độc hại',
    description: {
      vi: 'Dung dịch muối chì. Phản ứng với KI tạo kết tủa PbI₂ vàng rực rỡ "thí nghiệm mưa vàng".',
      en: 'Clear lead solution. Reacts with KI to form "Golden Rain" PbI₂ crystals.',
    },
  },
  {
    id: 'na2co3',
    formula: 'Na₂CO₃ (1M)',
    name: { vi: 'Natri Cacbonat (Soda)', en: 'Sodium Carbonate (1M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '1.0 M',
    color: 'rgba(56, 189, 248, 0.6)',
    molarMass: 105.99,
    phValue: 11.5,
    density: 1.06,
    description: {
      vi: 'Dung dịch muối có tính kiềm. Sủi bọt khí CO₂ mãnh liệt khi gặp axit HCl/H₂SO₄.',
      en: 'Alkaline carbonate salt. Rapidly fizzes CO₂ gas upon addition of acids.',
    },
  },
  {
    id: 'kmno4',
    formula: 'KMnO₄ (0.05M)',
    name: { vi: 'Thuốc Tím (KMnO₄)', en: 'Potassium Permanganate (0.05M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.05 M',
    color: 'rgba(126, 34, 206, 0.92)', // Intense Royal Purple
    molarMass: 158.03,
    phValue: 7.0,
    density: 1.01,
    hazardBadge: 'Oxi hóa mạnh',
    description: {
      vi: 'Chất oxi hóa cực mạnh màu tím đậm. Bị mất màu tím khi oxi hóa Fe²⁺ trong môi trường axit.',
      en: 'Strong purple oxidizer. Decolorizes readily during redox reactions in acid.',
    },
  },
  {
    id: 'alcl3',
    formula: 'AlCl₃ (0.5M)',
    name: { vi: 'Nhôm Clorua', en: 'Aluminum Chloride (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(56, 189, 248, 0.62)',
    molarMass: 133.34,
    phValue: 3.5,
    density: 1.05,
    description: {
      vi: 'Dung dịch ion Al³⁺. Tác dụng với NaOH tạo kết tủa keo trắng Al(OH)₃; khi thêm dư NaOH kết tủa tan hoàn toàn.',
      en: 'Provides Al³⁺ ions. Forms white gelatinous Al(OH)₃ with NaOH, which dissolves in excess alkali.',
    },
  },
  {
    id: 'bacl2',
    formula: 'BaCl₂ (0.5M)',
    name: { vi: 'Bari Clorua', en: 'Barium Chloride (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(56, 189, 248, 0.6)',
    molarMass: 208.23,
    phValue: 6.5,
    density: 1.08,
    hazardBadge: 'Độc hại',
    description: {
      vi: 'Thuốc thử đặc trưng tạo kết tủa trắng mịn không tan BaSO₄ khi thử ion sunfat SO₄²⁻.',
      en: 'Standard reagent yielding insoluble white BaSO₄ precipitate with sulfate ions.',
    },
  },
  {
    id: 'na2so4',
    formula: 'Na₂SO₄ (0.5M)',
    name: { vi: 'Natri Sunfat', en: 'Sodium Sulfate (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(56, 189, 248, 0.6)',
    molarMass: 142.04,
    phValue: 7.0,
    density: 1.05,
    description: {
      vi: 'Dung dịch muối sunfat trung tính. Tạo kết tủa trắng BaSO₄ khi gặp muối bari.',
      en: 'Neutral sulfate salt solution. Forms white BaSO₄ precipitate with Ba²⁺.',
    },
  },

  // --- ORGANIC & BIOCHEMISTRY (GDPT 2018 SPECIAL) ---
  {
    id: 'glucose',
    formula: 'C₆H₁₂O₆ (5%)',
    name: { vi: 'Dung Dịch Glucose (5%)', en: 'Glucose Solution (5%)' },
    category: 'organic',
    state: 'aqueous',
    concentration: '0.3 M',
    color: 'rgba(34, 211, 238, 0.72)', // Luminous cyan syrup
    molarMass: 180.16,
    phValue: 6.8,
    density: 1.02,
    hazardBadge: 'Hữu cơ',
    description: {
      vi: 'Monosaccarit có nhóm andehit -CHO. Khử phức Tollens tạo gương bạc Ag sáng bóng bám thành ống nghiệm.',
      en: 'Monosaccharide with aldehyde group. Reduces Tollens reagent producing a brilliant silver mirror.',
    },
  },
  {
    id: 'tollens',
    formula: '[Ag(NH₃)₂]OH',
    name: { vi: 'Thuốc Thử Tollens (Tráng Bạc)', en: 'Tollens Reagent' },
    category: 'organic',
    state: 'aqueous',
    concentration: '0.1 M',
    color: 'rgba(203, 213, 225, 0.82)', // Luminous Pearly Silver
    molarMass: 158.9,
    phValue: 10.5,
    density: 1.02,
    hazardBadge: 'Độc hại',
    description: {
      vi: 'Dung dịch amoniac của bạc nitrat. Dùng để tráng gương, nhận biết glucose và nhóm chức andehit.',
      en: 'Diamminesilver(I) hydroxide. Reacts with aldehydes/glucose to deposit a reflective elemental silver coating.',
    },
  },
  {
    id: 'albumin',
    formula: 'Protein (Lòng trắng trứng)',
    name: { vi: 'Dung Dịch Lòng Trắng Trứng', en: 'Egg White Albumin Protein' },
    category: 'organic',
    state: 'aqueous',
    color: 'rgba(253, 224, 71, 0.78)', // Opalescent golden-cream
    density: 1.03,
    hazardBadge: 'Hữu cơ',
    description: {
      vi: 'Dung dịch chứa protein có nhiều liên kết peptit (-CO-NH-). Phản ứng với Cu(OH)₂ trong kiềm tạo phức màu tím Biuret.',
      en: 'Aqueous egg albumin containing peptide bonds. Gives a characteristic violet Biuret complex with Cu(OH)₂.',
    },
  },
  {
    id: 'starch',
    formula: '(C₆H₁₀O₅)ₙ',
    name: { vi: 'Hồ Tinh Bột (1%)', en: 'Starch Solution (1%)' },
    category: 'organic',
    state: 'aqueous',
    color: 'rgba(241, 245, 249, 0.85)', // Cloudy white suspension
    density: 1.01,
    description: {
      vi: 'Polisaccarit mạch xoắn rỗng. Hấp phụ phân tử I₂ tạo hợp chất màu xanh tím đặc trưng; đun nóng mất màu, nguội hiện lại.',
      en: 'Helical polysaccharide. Forms deep blue-violet inclusion complex with iodine; decolorizes on heating.',
    },
  },
  {
    id: 'iodine',
    formula: 'I₂ (Dung dịch Lugol)',
    name: { vi: 'Dung Dịch Iốt (Lugol)', en: 'Iodine Solution (Lugol)' },
    category: 'organic',
    state: 'aqueous',
    concentration: '0.05 M',
    color: 'rgba(180, 83, 9, 0.9)', // Deep amber brown
    density: 1.05,
    description: {
      vi: 'Dung dịch I₂ trong KI có màu nâu đỏ. Thuốc thử nhận biết tinh bột chuyển sang màu xanh tím đậm.',
      en: 'Amber iodine reagent. Instantly turns deep blue-purple in the presence of starch.',
    },
  },
  {
    id: 'ethanol',
    formula: 'C₂H₅OH (Rượu 96°)',
    name: { vi: 'Ethanol (Cồn 96°)', en: 'Ethanol (96% vol)' },
    category: 'organic',
    state: 'liquid',
    concentration: '16 M',
    color: 'rgba(56, 189, 248, 0.6)',
    molarMass: 46.07,
    phValue: 7.0,
    density: 0.79,
    hazardBadge: 'Dễ cháy',
    description: {
      vi: 'Ancol etylic dễ bay hơi, dễ cháy. Phản ứng với axit axetic xúc tác H₂SO₄ tạo este etyl axetat thơm ngát.',
      en: 'Volatile alcohol. Reacts with acetic acid to yield sweet fruity ethyl acetate ester.',
    },
  },
  {
    id: 'cooking_oil',
    formula: '(C₁₇H₃₃COO)₃C₃H₅',
    name: { vi: 'Dầu Ăn (Chất Béo Triolein)', en: 'Vegetable Cooking Oil' },
    category: 'organic',
    state: 'liquid',
    color: 'rgba(250, 204, 21, 0.82)', // Golden oily yellow
    molarMass: 885.4,
    density: 0.91,
    hazardBadge: 'Hữu cơ',
    description: {
      vi: 'Trieste của glixerol và axit béo không no. Không tan trong nước, nhẹ hơn nước. Thủy phân trong NaOH tạo xà phòng.',
      en: 'Triglyceride lipid. Insoluble and floats on water. Undergoes saponification with NaOH to yield soap.',
    },
  },

  // --- SOLIDS & METALS ---
  {
    id: 'solid_zn',
    formula: 'Zn (Kim loại)',
    name: { vi: 'Kẽm Hạt (Zn)', en: 'Zinc Granules (Zn)' },
    category: 'solid',
    state: 'solid',
    color: '#94a3b8',
    molarMass: 65.38,
    description: {
      vi: 'Kim loại màu xám bạc. Phản ứng với dung dịch HCl sinh khí hiđro H₂ sủi bọt liên tục.',
      en: 'Silvery metal pellets. Reacts steadily with HCl releasing H₂ gas bubbles.',
    },
  },
  {
    id: 'solid_fe',
    formula: 'Fe (Mạt sắt)',
    name: { vi: 'Mạt Sắt (Fe)', en: 'Iron Filings (Fe)' },
    category: 'solid',
    state: 'solid',
    color: '#475569',
    molarMass: 55.85,
    description: {
      vi: 'Bột/mạt sắt đen xám. Tác dụng với axit loãng sinh khí H₂ và muối Fe²⁺ màu lục nhạt.',
      en: 'Dark gray iron filings. Produces H₂ and pale green Fe²⁺ with acids.',
    },
  },
  {
    id: 'solid_cu',
    formula: 'Cu (Phôi đồng đỏ)',
    name: { vi: 'Phôi Đồng Đỏ (Cu)', en: 'Copper Foil / Turnings (Cu)' },
    category: 'solid',
    state: 'solid',
    color: '#d97706',
    molarMass: 63.55,
    description: {
      vi: 'Kim loại màu đỏ đồng. Không tan trong HCl nhưng tan mạnh trong HNO₃ tạo dung dịch Cu²⁺ xanh lam và khí NO₂ nâu đỏ.',
      en: 'Reddish metal. Insoluble in dilute HCl, dissolves violently in HNO₃ with dense brown NO₂ smoke.',
    },
  },
  {
    id: 'solid_al',
    formula: 'Al (Lá nhôm)',
    name: { vi: 'Lá Nhôm (Al)', en: 'Aluminum Foil (Al)' },
    category: 'solid',
    state: 'solid',
    color: '#cbd5e1',
    molarMass: 26.98,
    description: {
      vi: 'Kim loại màu trắng bạc, phản ứng với dung dịch kiềm hoặc axit giải phóng khí H₂.',
      en: 'Silvery metal. Reacts with acids or alkalis producing H₂ gas.',
    },
  },
  {
    id: 'solid_mg',
    formula: 'Mg (Dải magie)',
    name: { vi: 'Dải Magie (Mg)', en: 'Magnesium Ribbon (Mg)' },
    category: 'solid',
    state: 'solid',
    color: '#e2e8f0',
    molarMass: 24.31,
    hazardBadge: 'Dễ cháy',
    description: {
      vi: 'Kim loại kiềm thổ sáng bạc. Tác dụng với axit HCl cực kỳ mãnh liệt, sủi bọt cuồn cuộn và tỏa nhiệt.',
      en: 'Silvery alkaline earth metal. Violent exothermic effervescence with acids releasing H₂.',
    },
  },
  {
    id: 'solid_na',
    formula: 'Na (Natri kim loại)',
    name: { vi: 'Natri Kim Loại (Na)', en: 'Sodium Metal (Na)' },
    category: 'solid',
    state: 'solid',
    color: '#cbd5e1',
    molarMass: 22.99,
    hazardBadge: 'Nguy hiểm nước',
    description: {
      vi: 'Kim loại kiềm mềm dẻo. Nóng chảy thành giọt tròn lướt nhanh trên mặt nước, bốc cháy lửa vàng và sủi khí H₂.',
      en: 'Soft alkali metal. Melts into spherical bead darting on water, combusting with yellow flame.',
    },
  },
  {
    id: 'solid_caco3',
    formula: 'CaCO₃ (Đá vôi)',
    name: { vi: 'Bột Đá Vôi (CaCO₃)', en: 'Calcium Carbonate / Limestone' },
    category: 'solid',
    state: 'solid',
    color: '#f8fafc',
    molarMass: 100.09,
    description: {
      vi: 'Chất rắn màu trắng. Tan trong axit giải phóng khí CO₂ sủi bọt.',
      en: 'Insoluble white powder. Dissolves in acids effervescing CO₂.',
    },
  },
  {
    id: 'solid_mno2',
    formula: 'MnO₂ (Xúc tác)',
    name: { vi: 'Mangan Đioxit (MnO₂)', en: 'Manganese Dioxide (MnO₂)' },
    category: 'solid',
    state: 'solid',
    color: '#1e293b',
    molarMass: 86.94,
    description: {
      vi: 'Bột màu đen xám. Xúc tác phân hủy H₂O₂ thành O₂ và hơi nước sôi sục mãnh liệt.',
      en: 'Dark black powder. Potent catalyst decomposing H₂O₂ rapidly into O₂ and steam.',
    },
  },

  // --- SOLVENTS ---
  {
    id: 'h2o_distilled',
    formula: 'H₂O (Nước cất)',
    name: { vi: 'Nước Cất (H₂O)', en: 'Distilled Water (H₂O)' },
    category: 'solvent',
    state: 'aqueous',
    color: 'rgba(34, 211, 238, 0.72)', // Luminous Crystal Aqua-Cyan (High Visibility!)
    molarMass: 18.015,
    phValue: 7.0,
    density: 1.0,
    description: {
      vi: 'Dung môi nước cất tinh khiết, pH = 7.0. Nhìn rõ đường cong mặt khum chất lỏng trong bình.',
      en: 'Pure deionized water solvent with clear visible fluid meniscus curve.',
    },
  },
  {
    id: 'h2o2_3pct',
    formula: 'H₂O₂ (Oxi già 3%)',
    name: { vi: 'Hiđro Peroxit (Oxi già 3%)', en: 'Hydrogen Peroxide (3%)' },
    category: 'solvent',
    state: 'aqueous',
    concentration: '0.88 M',
    color: 'rgba(56, 189, 248, 0.65)',
    molarMass: 34.01,
    phValue: 6.2,
    density: 1.01,
    hazardBadge: 'Oxi hóa mạnh',
    description: {
      vi: 'Dung dịch oxi già y tế. Khi gặp bột xúc tác MnO₂ phân hủy ào ạt giải phóng O₂ và hơi nước mù mịt.',
      en: 'Medical hydrogen peroxide. Rapidly breaks down into O₂ gas upon contact with MnO₂.',
    },
  },

  // --- INDICATORS ---
  {
    id: 'ind_phenolphthalein',
    formula: 'Phenolphthalein (Chỉ thị)',
    name: { vi: 'Chỉ Thị Phenolphthalein', en: 'Phenolphthalein Indicator' },
    category: 'indicator',
    state: 'aqueous',
    color: 'rgba(56, 189, 248, 0.6)',
    phValue: 7.0,
    description: {
      vi: 'Không màu trong môi trường axit và trung tính (pH < 8.3); chuyển sang màu hồng tím cánh sen rực rỡ trong bazơ (pH > 8.3).',
      en: 'Colorless in acidic/neutral solutions (pH < 8.3); switches to vivid magenta pink in alkaline conditions.',
    },
  },
  {
    id: 'ind_universal',
    formula: 'Chỉ Thị Vạn Năng',
    name: { vi: 'Dung Dịch Chỉ Thị Vạn Năng', en: 'Universal Indicator' },
    category: 'indicator',
    state: 'aqueous',
    color: 'rgba(34, 197, 94, 0.85)', // Green at neutral
    phValue: 7.0,
    description: {
      vi: 'Đổi màu liên tục theo thang pH: Đỏ (pH 1-3) -> Cam/Vàng (pH 4-6) -> Xanh lục (pH 7) -> Xanh lam (pH 8-10) -> Tím đậm (pH 11-14).',
      en: 'Smooth rainbow color gradient across 0-14 pH scale: Red -> Yellow -> Green -> Blue -> Violet.',
    },
  },
  {
    id: 'ind_litmus',
    formula: 'Quỳ Tím (Dung dịch)',
    name: { vi: 'Dung Dịch Quỳ Tím', en: 'Litmus Solution' },
    category: 'indicator',
    state: 'aqueous',
    color: 'rgba(168, 85, 247, 0.85)',
    phValue: 7.0,
    description: {
      vi: 'Màu tím trung tính. Hóa đỏ khi gặp dung dịch axit (pH < 5) và hóa xanh khi gặp bazơ (pH > 8).',
      en: 'Neutral purple. Turns red in acid (pH < 5) and blue in base (pH > 8).',
    },
  },

  // --- THPT SPECIALIZED REAGENTS (GDPT 2018 LỚP 10-11-12) ---
  {
    id: 'na2s2o3',
    formula: 'Na₂S₂O₃ (0.1M)',
    name: { vi: 'Natri Thiosunfat (0.1M)', en: 'Sodium Thiosulfate (0.1M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.1 M',
    color: 'rgba(224, 242, 254, 0.7)',
    molarMass: 158.11,
    phValue: 7.2,
    density: 1.02,
    description: {
      vi: 'Dung dịch trong suốt. Khi tác dụng với axit sinh ra kết tủa lưu huỳnh S màu vàng đục và khí SO₂, dùng đo tốc độ phản ứng Lớp 10.',
      en: 'Clear solution. Reacts with acid to form colloidal sulfur and SO₂ gas for Grade 10 reaction rate kinetics.',
    },
  },
  {
    id: 'nabr',
    formula: 'NaBr (0.5M)',
    name: { vi: 'Natri Bromua (0.5M)', en: 'Sodium Bromide (0.5M)' },
    category: 'salt',
    state: 'aqueous',
    concentration: '0.5 M',
    color: 'rgba(240, 249, 255, 0.75)',
    molarMass: 102.89,
    phValue: 7.0,
    density: 1.04,
    description: {
      vi: 'Dung dịch muối halogenua trong suốt. Bị nước clo Cl₂ oxi hóa giải phóng Br₂ tự do làm dung dịch hóa vàng cam.',
      en: 'Clear halide salt solution. Oxidized by chlorine water to free bromine Br₂ turning solution yellow-orange.',
    },
  },
  {
    id: 'cl2_water',
    formula: 'Cl₂ (Nước clo)',
    name: { vi: 'Nước Clo (Cl₂ bão hòa)', en: 'Chlorine Water (Cl₂)' },
    category: 'solvent',
    state: 'aqueous',
    concentration: '0.05 M',
    color: 'rgba(234, 245, 175, 0.85)', // Light yellow-green
    molarMass: 70.9,
    phValue: 2.8,
    density: 1.01,
    hazardBadge: 'Oxi hóa mạnh',
    description: {
      vi: 'Dung dịch màu vàng lục nhạt, mùi hắc đặc trưng. Có tính oxi hóa mạnh, tẩy màu quỳ tím và đẩy được brom ra khỏi dung dịch NaBr.',
      en: 'Pale yellow-green solution with strong oxidizing and bleaching properties. Displaces Br₂ from NaBr.',
    },
  },
  {
    id: 'br2_water',
    formula: 'Br₂ (Nước brom)',
    name: { vi: 'Nước Brom (Br₂)', en: 'Bromine Water (Br₂)' },
    category: 'solvent',
    state: 'aqueous',
    concentration: '0.15 M',
    color: 'rgba(217, 119, 6, 0.9)', // Vibrant Amber / Orange-brown
    molarMass: 159.8,
    phValue: 3.5,
    density: 1.03,
    hazardBadge: 'Axit ăn mòn',
    description: {
      vi: 'Dung dịch màu vàng cam đến nâu đỏ. Tác dụng với anilin C₆H₅NH₂ tạo kết tủa trắng 2,4,6-tribromoanilin đặc trưng.',
      en: 'Orange-brown solution. Reacts with aniline to form white precipitate 2,4,6-tribromoaniline.',
    },
  },
  {
    id: 'glycerol',
    formula: 'C₃H₅(OH)₃ (Glycerol)',
    name: { vi: 'Glycerol (Glixerol)', en: 'Glycerol (Glycerin)' },
    category: 'organic',
    state: 'liquid',
    color: 'rgba(240, 253, 250, 0.85)',
    molarMass: 92.09,
    phValue: 7.0,
    density: 1.26,
    hazardBadge: 'Hữu cơ',
    description: {
      vi: 'Chất lỏng sánh, không màu, vị ngọt. Ancol đa chức có 3 nhóm -OH kề nhau, hòa tan Cu(OH)₂ tạo phức chất màu xanh lam thẫm.',
      en: 'Viscous clear polyalcohol with vicinal -OH groups. Dissolves Cu(OH)₂ into royal blue complex.',
    },
  },
  {
    id: 'cuoh2',
    formula: 'Cu(OH)₂',
    name: { vi: 'Đồng(II) Hidroxit', en: 'Copper(II) Hydroxide' },
    category: 'base',
    state: 'solid',
    color: '#38bdf8',
    molarMass: 97.56,
    phValue: 7.0,
    density: 3.37,
    solubility: 'Không tan trong nước (kết tủa xanh lam nhạt)',
    description: {
      vi: 'Chất rắn kết tủa màu xanh lam nhạt, không tan trong nước. Dùng trực tiếp để nhận biết ancol đa chức (glixerol, glucozơ) và tạo phức với dung dịch NH₃.',
      en: 'Pale blue insoluble solid. Reacts directly with polyols (glycerol, glucose) to form deep blue chelates or dissolves in excess NH₃.',
    },
  },
  {
    id: 'aniline',
    formula: 'C₆H₅NH₂ (Anilin)',
    name: { vi: 'Anilin (Phenylamin)', en: 'Aniline (Phenylamine)' },
    category: 'organic',
    state: 'liquid',
    color: 'rgba(254, 243, 199, 0.85)', // Pale oily amber
    molarMass: 93.13,
    phValue: 8.8,
    density: 1.02,
    hazardBadge: 'Độc hại',
    description: {
      vi: 'Chất lỏng dầu ít tan trong nước, mùi đặc trưng. Tác dụng với nước brom Br₂ tạo kết tủa trắng 2,4,6-tribromoanilin nhận biết amin thơm.',
      en: 'Oily aromatic amine. Reacts instantly with bromine water yielding white precipitate of 2,4,6-tribromoaniline.',
    },
  },
];

export type VesselType = 'beaker_250' | 'flask_250' | 'test_tube_1' | 'test_tube_2' | 'test_tube_3' | 'test_tube_4' | 'cylinder_100';

export interface VesselOption {
  id: VesselType;
  name: LocalizedString;
  capacityMl: number;
  tareWeight: number; // grams
  iconName: string;
}

export const VESSEL_OPTIONS: VesselOption[] = [
  {
    id: 'test_tube_1',
    name: { vi: 'Ống Nghiệm #1 (Borosilicate)', en: 'Test Tube #1' },
    capacityMl: 30,
    tareWeight: 18.2,
    iconName: 'test-tube',
  },
  {
    id: 'beaker_250',
    name: { vi: 'Cốc Thủy Tinh (250ml)', en: 'Beaker (250ml)' },
    capacityMl: 250,
    tareWeight: 112.5,
    iconName: 'beaker',
  },
  {
    id: 'flask_250',
    name: { vi: 'Bình Tam Giác (250ml)', en: 'Erlenmeyer Flask (250ml)' },
    capacityMl: 250,
    tareWeight: 135.0,
    iconName: 'flask',
  },
  {
    id: 'test_tube_2',
    name: { vi: 'Ống Nghiệm #2 (Borosilicate)', en: 'Test Tube #2' },
    capacityMl: 30,
    tareWeight: 18.2,
    iconName: 'test-tube',
  },
  {
    id: 'test_tube_3',
    name: { vi: 'Ống Nghiệm #3 (Borosilicate)', en: 'Test Tube #3' },
    capacityMl: 30,
    tareWeight: 18.2,
    iconName: 'test-tube',
  },
  {
    id: 'test_tube_4',
    name: { vi: 'Ống Nghiệm #4 (Borosilicate)', en: 'Test Tube #4' },
    capacityMl: 30,
    tareWeight: 18.2,
    iconName: 'test-tube',
  },
  {
    id: 'cylinder_100',
    name: { vi: 'Ống Đong Chia Vạch (100ml)', en: 'Graduated Cylinder (100ml)' },
    capacityMl: 100,
    tareWeight: 92.4,
    iconName: 'cylinder',
  },
];

// Interactive step action definition for guided experiment mode
export interface GuidedStepAction {
  stepIndex: number;
  stepTitle: LocalizedString;
  stepInstruction: LocalizedString;
  pedagogyWhy: LocalizedString;
  actionButtonLabel: LocalizedString;
  actionType: 'add_chemical' | 'toggle_burner' | 'toggle_hotplate' | 'toggle_stirrer' | 'observe';
  chemicalId?: string;
  amount?: number;
  targetTemp?: number;
}

export interface PresetExperiment {
  id: string;
  title: LocalizedString;
  subtitle: LocalizedString;
  recommendedVessel: VesselType;
  initialChemicals?: { chemicalId: string; amount: number }[];
  suggestedSteps: LocalizedString[];
  guidedSteps: GuidedStepAction[];
  equationDisplay: string;
  expectedPhenomenon: LocalizedString;
  gradeBadge: string;
}

export const PRESET_EXPERIMENTS: PresetExperiment[] = [
  {
    id: 'cuso4_heating',
    title: { vi: 'Đun Nóng Dung Dịch Đồng(II) Sunfat (CuSO₄)', en: 'Heating Copper(II) Sulfate Solution (CuSO₄)' },
    subtitle: { vi: 'Theo dõi pH 3.2, gia nhiệt 78°C bằng đèn cồn và hiện tượng bốc hơi nước', en: 'Monitor pH 3.2, 78°C heating via Bunsen burner & vapor release' },
    gradeBadge: 'GDPT 2018 — Trọng Tâm Lab',
    recommendedVessel: 'beaker_250',
    initialChemicals: [
      { chemicalId: 'cuso4', amount: 50 },
    ],
    suggestedSteps: [
      { vi: '1. Setup equipment (Cốc 250mL trên giá ba chân & lưới amiang).', en: '1. Setup equipment (250mL beaker on tripod stand).' },
      { vi: '2. Add 50ml CuSO4 to beaker (Dung dịch xanh lam ngọc đặc trưng).', en: '2. Add 50ml CuSO4 to beaker (Characteristic vibrant blue solution).' },
      { vi: '3. Apply heat via Bunsen burner (Bật đèn cồn ngọn lửa xanh không muội).', en: '3. Apply heat via Bunsen burner (Ignite clean blue flame).' },
      { vi: '4. Monitor temperature (currently 78°C) and pH (current 3.2).', en: '4. Monitor temperature (currently 78°C) and pH (current 3.2).' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Setup equipment', en: 'Setup equipment' },
        stepInstruction: { vi: 'Chuẩn bị cốc đun 250mL đặt trên kiềng ba chân có lót lưới tản nhiệt sứ.', en: 'Place clean 250mL beaker on heavy tripod stand with wire ceramic gauze.' },
        pedagogyWhy: { vi: 'Lưới sứ tản nhiệt giúp phân tán nhiệt đều từ đèn cồn, tránh nứt vỡ đáy cốc thủy tinh.', en: 'Wire ceramic gauze diffuses Bunsen flame heat uniformly, preventing thermal shock.' },
        actionButtonLabel: { vi: '✓ Hoàn thành lắp ráp thiết bị', en: '✓ Setup Equipment Complete' },
        actionType: 'observe',
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Add 50ml CuSO4 to beaker', en: 'Add 50ml CuSO4 to beaker' },
        stepInstruction: { vi: 'Rót 50 mL dung dịch Đồng(II) Sunfat CuSO₄ 0.5M màu xanh lam trong suốt vào cốc.', en: 'Pour 50 mL of radiant cyan Copper(II) Sulfate solution into the beaker.' },
        pedagogyWhy: { vi: 'Ion Cu²⁺ ngậm nước [Cu(H₂O)₆]²⁺ tạo màu xanh lam ngọc tuyệt đẹp và có tính axit nhẹ do thủy phân.', en: 'Hexaaquacopper(II) complex gives striking blue hue and mild acidity via cation hydrolysis.' },
        actionButtonLabel: { vi: '⚡ Thêm 50mL CuSO₄ vào cốc', en: '⚡ Add 50mL CuSO₄' },
        actionType: 'add_chemical',
        chemicalId: 'cuso4',
        amount: 50,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Apply heat via Bunsen burner', en: 'Apply heat via Bunsen burner' },
        stepInstruction: { vi: 'Châm lửa đèn cồn / Bunsen burner, điều chỉnh lượng khí để có ngọn lửa xanh lam nhiệt lượng cao.', en: 'Ignite Bunsen burner to produce clean, high-heat blue cone flame.' },
        pedagogyWhy: { vi: 'Ngọn lửa xanh (Blue flame) cháy hoàn toàn, không tạo muội than đen bám đáy cốc và đạt nhiệt độ trên 1000°C.', en: 'Blue roaring flame indicates complete combustion without soot, heating efficiently.' },
        actionButtonLabel: { vi: '🔥 Bật đèn cồn gia nhiệt', en: '🔥 Ignite Bunsen Burner' },
        actionType: 'toggle_burner',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Monitor temperature (currently 78°C) and pH (current 3.2)', en: 'Monitor temperature (currently 78°C) and pH (current 3.2)' },
        stepInstruction: { vi: 'Theo dõi chỉ số đo: Bút đo pH kỹ thuật số ghi nhận 3.2, Nhiệt kế ghi nhận tăng dần đến 78°C và bọt hơi nước bốc lên.', en: 'Monitor probes: digital pH sensor reads 3.2, thermometer rises to 78°C with rising water vapor.' },
        pedagogyWhy: { vi: 'Tại 78°C, động năng phân tử nước tăng mạnh, thúc đẩy quá trình bốc hơi giải phóng H₂O trong khi ion Cu²⁺ duy trì màu xanh.', en: 'At 78°C, water molecules vaporize into visible wisps while Cu²⁺ ions retain solution coloration.' },
        actionButtonLabel: { vi: '👁️ Ghi nhận kết quả đo lường', en: '👁️ Record Observations' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'CuSO₄ + 5H₂O ──t° (78°C)──> CuSO₄ (dd) + H₂O↑ (hơi nước) | pH = 3.2',
    expectedPhenomenon: {
      vi: 'Dung dịch màu xanh lam ngọc đặc trưng. Khi đun nóng bằng đèn cồn lên 78°C, bọt khí li ti nổi lên và hơi nước bốc lên từ bề mặt cốc. Bút đo ghi nhận pH = 3.2 mang tính axit nhẹ do sự thủy phân của cation Cu²⁺.',
      en: 'Vibrant blue Cu²⁺ solution. When heated with Bunsen burner to 78°C, bubbles rise and water vapor gently escapes. Digital probe reads pH 3.2 due to Cu²⁺ cation hydrolysis.',
    },
  },
  {
    id: 'tollens_mirror',
    title: { vi: 'Phản Ứng Tráng Bạc (Glucose + Tollens)', en: 'Silver Mirror Test (Glucose + Tollens)' },
    subtitle: { vi: 'Thí nghiệm trọng tâm Hóa 12 — Phủ lớp gương bạc Ag sáng bóng', en: 'Grade 12 core lab — Reflective metallic silver deposition' },
    gradeBadge: 'Hóa 12 — Trọng Tâm Thi',
    recommendedVessel: 'test_tube_1',
    initialChemicals: [
      { chemicalId: 'tollens', amount: 15 },
    ],
    suggestedSteps: [
      { vi: '1. Ống nghiệm có 15 mL thuốc thử Tollens [Ag(NH₃)₂]OH.', en: '1. Test tube contains 15 mL Tollens reagent.' },
      { vi: '2. Thêm 10 mL dung dịch Glucose (5%) vào ống nghiệm.', en: '2. Add 10 mL Glucose solution (5%).' },
      { vi: '3. Bật bếp đun cách thủy nhẹ ở nhiệt độ 65°C (không lắc mạnh).', en: '3. Heat gently in a water bath at 65°C without shaking.' },
      { vi: '4. Quan sát lớp bạc kim loại Ag sáng bóng bám chặt thành ống nghiệm.', en: '4. Observe shiny reflective silver mirror coating the glass tube.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Chuẩn bị thuốc thử Tollens', en: 'Step 1: Prepare Tollens Reagent' },
        stepInstruction: { vi: 'Ống nghiệm sạch đã có sẵn 15 mL thuốc thử Tollens [Ag(NH₃)₂]OH trong suốt.', en: 'Clean test tube is furnished with 15 mL of diamminesilver(I) Tollens reagent.' },
        pedagogyWhy: { vi: 'Thuốc thử Tollens phải được pha mới để tránh tạo hợp chất bạc nitrit dễ nổ khi để lâu.', en: 'Tollens reagent must be prepared fresh to prevent formation of explosive silver fulminate.' },
        actionButtonLabel: { vi: 'Nạp lại 15mL Thuốc thử Tollens', en: 'Furnish 15mL Tollens' },
        actionType: 'add_chemical',
        chemicalId: 'tollens',
        amount: 15,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Thêm dung dịch Glucose 5%', en: 'Step 2: Add Glucose 5% Solution' },
        stepInstruction: { vi: 'Nhỏ 10 mL dung dịch Glucose (5%) vào ống nghiệm chứa thuốc thử Tollens.', en: 'Add 10 mL of Glucose (5%) into the test tube.' },
        pedagogyWhy: { vi: 'Glucose ở dạng mạch hở chứa nhóm chức andehit (-CHO) có tính khử mạnh.', en: 'Glucose in open-chain form carries a reducing aldehyde (-CHO) functional group.' },
        actionButtonLabel: { vi: '⚡ Thêm 10mL Glucose (5%) ngay', en: '⚡ Add 10mL Glucose (5%)' },
        actionType: 'add_chemical',
        chemicalId: 'glucose',
        amount: 10,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Đun cách thủy ở 65°C', en: 'Step 3: Heat Gently at 65°C' },
        stepInstruction: { vi: 'Bật bếp gia nhiệt đun nhẹ ở 65°C. Lưu ý KHÔNG LẮC MẠNH ống nghiệm.', en: 'Turn on heater to 65°C. Crucial: Do NOT shake the tube.' },
        pedagogyWhy: { vi: 'Bẫy đề thi: Nếu lắc mạnh, bạc kim loại sẽ kết tủa thành hạt đen vẩn đục chứ không tạo màng gương phẳng sáng bóng!', en: 'Exam trap: Shaking produces black particulate silver instead of a smooth reflective mirror.' },
        actionButtonLabel: { vi: '🔥 Bật Bếp Đun Cách Thủy (65°C)', en: '🔥 Turn On Water Bath Heat (65°C)' },
        actionType: 'toggle_hotplate',
        targetTemp: 65,
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát lớp gương bạc sáng bóng', en: 'Step 4: Observe Silver Mirror' },
        stepInstruction: { vi: 'Bạc kim loại Ag khử bám đều lên mặt trong ống nghiệm tạo lớp gương soi lấp lánh.', en: 'Metallic silver precipitates forming a bright, reflective mirror coating.' },
        pedagogyWhy: { vi: 'Phản ứng: C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH ──t°──> Amoni gluconat + 2Ag↓ + 3NH₃ + H₂O. 1 mol Glucose sinh ra đúng 2 mol Ag.', en: 'Equation: 1 mole Glucose generates exactly 2 moles of elemental Silver.' },
        actionButtonLabel: { vi: '💡 Đã Hiểu Hiện Tượng & Cơ Chế', en: '💡 Understood Mechanism' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'CH₂OH[CHOH]₄CHO + 2[Ag(NH₃)₂]OH ──t°──> CH₂OH[CHOH]₄COONH₄ + 2Ag↓ (gương bạc) + 3NH₃ + H₂O',
    expectedPhenomenon: {
      vi: 'Thành ống nghiệm xuất hiện lớp bạc kim loại sáng lấp lánh như gương soi.',
      en: 'A bright, reflective silver mirror forms seamlessly on the inner test tube wall.',
    },
  },
  {
    id: 'biuret_protein',
    title: { vi: 'Phản Ứng Màu Biuret (Protein Lòng Trắng Trứng)', en: 'Biuret Color Reaction with Protein' },
    subtitle: { vi: 'Thí nghiệm nhận biết liên kết peptit (-CO-NH-) trong Protein Hóa 12', en: 'Grade 12 peptide bond identification test' },
    gradeBadge: 'Hóa 12 — Trọng Tâm Thi',
    recommendedVessel: 'test_tube_2',
    initialChemicals: [
      { chemicalId: 'albumin', amount: 15 },
      { chemicalId: 'naoh_1m', amount: 5 },
    ],
    suggestedSteps: [
      { vi: '1. Ống nghiệm có 15 mL protein lòng trắng trứng và 5 mL NaOH 1M.', en: '1. Test tube contains 15 mL egg albumin and 5 mL NaOH.' },
      { vi: '2. Thêm 2 mL dung dịch CuSO₄ (0.5M) vào ống nghiệm.', en: '2. Add 2 mL CuSO₄ solution.' },
      { vi: '3. Khuấy đũa hoặc lắc nhẹ ống nghiệm.', en: '3. Swirl test tube gently.' },
      { vi: '4. Quan sát dung dịch lập tức chuyển sang màu tím đặc trưng của phức chất Biuret.', en: '4. Observe rapid transition to vibrant violet-purple Biuret complex.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Chuẩn bị Protein Albumin và Môi trường Kiềm', en: 'Step 1: Protein Albumin & Alkali Medium' },
        stepInstruction: { vi: 'Ống nghiệm có 15 mL dung dịch lòng trắng trứng và 5 mL NaOH tạo môi trường kiềm.', en: 'Test tube contains 15 mL egg albumin with 5 mL NaOH establishing alkaline pH.' },
        pedagogyWhy: { vi: 'Môi trường kiềm là điều kiện bắt buộc để Cu²⁺ tạo phức chelate với các nguyên tử nitơ của liên kết peptit.', en: 'Alkaline condition is required for Cu²⁺ to coordinate with peptide nitrogen atoms.' },
        actionButtonLabel: { vi: 'Nạp Albumin + NaOH', en: 'Furnish Albumin + NaOH' },
        actionType: 'add_chemical',
        chemicalId: 'albumin',
        amount: 15,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Thêm dung dịch Đồng(II) Sunfat', en: 'Step 2: Add Copper(II) Sulfate' },
        stepInstruction: { vi: 'Nhỏ 2 mL dung dịch CuSO₄ (0.5M) vào ống nghiệm.', en: 'Add 2 mL of CuSO₄ (0.5M) into the tube.' },
        pedagogyWhy: { vi: 'Cu²⁺ gặp OH⁻ tạo kết tủa Cu(OH)₂ tươi, chất này lập tức tham gia phản ứng tạo phức màu.', en: 'Fresh Cu(OH)₂ formed in situ reacts immediately to produce the coordination complex.' },
        actionButtonLabel: { vi: '⚡ Nhỏ 2mL CuSO₄ ngay', en: '⚡ Add 2mL CuSO₄' },
        actionType: 'add_chemical',
        chemicalId: 'cuso4',
        amount: 2,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Khuấy đều dung dịch', en: 'Step 3: Stir Gently' },
        stepInstruction: { vi: 'Dùng đũa thủy tinh khuấy nhẹ để các ion tiếp xúc đều.', en: 'Stir gently with glass rod to disperse the reagents.' },
        pedagogyWhy: { vi: 'Khuấy giúp phức chất lan tỏa đồng nhất khắp dung dịch.', en: 'Stirring homogenizes the colored complex throughout the tube.' },
        actionButtonLabel: { vi: '🔄 Khuấy Đũa Thủy Tinh', en: '🔄 Stir Glass Rod' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát màu tím Biuret đặc trưng', en: 'Step 4: Observe Royal Violet' },
        stepInstruction: { vi: 'Dung dịch xuất hiện màu tím violet hoàng gia tuyệt đẹp đặc trưng của phức peptit.', en: 'The solution adopts a striking royal violet-purple color.' },
        pedagogyWhy: { vi: 'Bẫy đề thi: Đipeptit KHÔNG CÓ phản ứng Biuret; phân tử phải có từ 2 liên kết peptit trở lên (tripeptit, oligopeptit, protein) mới cho màu tím!', en: 'Exam trap: Dipeptides do NOT give Biuret test; requires at least 2 peptide bonds.' },
        actionButtonLabel: { vi: '💡 Đã Hiểu Hiện Tượng & Lưu Ý Thi', en: '💡 Understood Exam Note' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Protein (≥2 liên kết peptit) + Cu(OH)₂ / NaOH ⟶ Phức chất màu tím đặc trưng (Biuret)',
    expectedPhenomenon: {
      vi: 'Dung dịch xuất hiện màu tím violet quyến rũ đặc trưng của phức đồng - peptit.',
      en: 'Solution transforms into a rich royal violet-purple color specific to peptide complexes.',
    },
  },
  {
    id: 'starch_iodine',
    title: { vi: 'Phản Ứng Màu Hồ Tinh Bột + Iốt', en: 'Starch - Iodine Complexation' },
    subtitle: { vi: 'Hấp phụ phân tử tạo màu xanh tím; đun nóng mất màu, làm nguội hiện lại', en: 'Inclusion complex: Blue-violet color shifts reversibly with temperature' },
    gradeBadge: 'Hóa 12 — Thực Nghiệm',
    recommendedVessel: 'test_tube_3',
    initialChemicals: [
      { chemicalId: 'starch', amount: 20 },
    ],
    suggestedSteps: [
      { vi: '1. Ống nghiệm có 20 mL hồ tinh bột màu trắng đục.', en: '1. Test tube contains 20 mL starch solution.' },
      { vi: '2. Nhỏ 3 mL dung dịch Iốt (Lugol) màu vàng nâu vào.', en: '2. Add 3 mL amber iodine solution.' },
      { vi: '3. Quan sát dung dịch bừng sáng màu xanh tím đậm đặc trưng.', en: '3. Observe immediate shift to dark blue-purple.' },
      { vi: '4. Bật đèn đun nóng: màu xanh tím biến mất; tắt nhiệt để nguội: màu xanh tím xuất hiện trở lại!', en: '4. Heat tube: color vanishes; cool down: blue color returns!' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Chuẩn bị Hồ tinh bột', en: 'Step 1: Starch Suspension' },
        stepInstruction: { vi: 'Ống nghiệm có 20 mL dung dịch hồ tinh bột (1%) màu trắng đục.', en: 'Test tube contains 20 mL starch suspension.' },
        pedagogyWhy: { vi: 'Tinh bột gồm amilozơ (mạch không phân nhánh xoắn hình lò xo) và amilopectin.', en: 'Starch contains helical amylose coils capable of trapping small molecules.' },
        actionButtonLabel: { vi: 'Nạp Hồ Tinh Bột', en: 'Furnish Starch' },
        actionType: 'add_chemical',
        chemicalId: 'starch',
        amount: 20,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Thêm dung dịch Iốt (Lugol)', en: 'Step 2: Add Iodine (Lugol)' },
        stepInstruction: { vi: 'Nhỏ 3 mL dung dịch Iốt màu vàng nâu vào ống nghiệm.', en: 'Add 3 mL amber Lugol iodine solution.' },
        pedagogyWhy: { vi: 'Các phân tử I₂ chui vào các khoảng trống trong lòng chuỗi xoắn amilozơ tạo hợp chất bọc màu xanh tím.', en: 'I₂ molecules enter the interior of amylose helices forming a deep blue inclusion complex.' },
        actionButtonLabel: { vi: '⚡ Thêm 3mL Dung Dịch Iốt', en: '⚡ Add 3mL Iodine' },
        actionType: 'add_chemical',
        chemicalId: 'iodine',
        amount: 3,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Đun nóng trên 60°C', en: 'Step 3: Heat Tube > 60°C' },
        stepInstruction: { vi: 'Bật đèn đun nóng ống nghiệm lên trên 65°C.', en: 'Heat the test tube above 65°C.' },
        pedagogyWhy: { vi: 'Nhiệt độ cao làm chuỗi xoắn amilozơ duỗi thẳng ra, giải phóng phân tử I₂ làm MẤT MÀU XANH TÍM.', en: 'Elevated temperature unravels the amylose helix, expelling I₂ and decolorizing the solution.' },
        actionButtonLabel: { vi: '🔥 Bật Đèn Đun Sôi (>65°C)', en: '🔥 Heat Test Tube (>65°C)' },
        actionType: 'toggle_burner',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Để nguội và quan sát màu xanh tím trở lại', en: 'Step 4: Cool & Observe Reversibility' },
        stepInstruction: { vi: 'Tắt đèn gia nhiệt để nguội: Phân tử tinh bột xoắn lại và màu xanh tím lại hiện ra!', en: 'Turn off heat: As it cools, the helical structure reforms and blue-violet returns.' },
        pedagogyWhy: { vi: 'Bẫy đề thi: Đây là hiện tượng VẬT LÝ thuận nghịch (hấp phụ phân tử), không có liên kết hóa học nào bị bẻ gãy!', en: 'Exam trap: Reversible PHYSICAL inclusion phenomenon, not covalent chemical reaction!' },
        actionButtonLabel: { vi: '💡 Hoàn Thành Thí Nghiệm', en: '💡 Experiment Complete' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Hồ Tinh Bột + I₂ ⇌ Hợp chất bọc màu xanh tím (Mất màu khi đun t° > 60°C)',
    expectedPhenomenon: {
      vi: 'Xuất hiện màu xanh tím đậm huyền bí. Đun sôi mất màu hoàn toàn, làm nguội màu xanh tím lại hiện ra.',
      en: 'Deep blue-violet complex forms. Decolorizes cleanly on heating and reappears on cooling.',
    },
  },
  {
    id: 'esterification',
    title: { vi: 'Điều Chế Este Etyl Axetat (Este Hóa)', en: 'Ethyl Acetate Esterification' },
    subtitle: { vi: 'Phản ứng giữa Ethanol và Axit Axetic tạo este thơm tách lớp', en: 'Grade 12 organic synthesis: Sweet fruit ester phase separation' },
    gradeBadge: 'Hóa 12 — Trọng Tâm Thi',
    recommendedVessel: 'flask_250',
    initialChemicals: [
      { chemicalId: 'ch3cooh', amount: 20 },
      { chemicalId: 'ethanol', amount: 20 },
    ],
    suggestedSteps: [
      { vi: '1. Bình tam giác chứa 20 mL axit axetic và 20 mL ethanol.', en: '1. Flask contains 20 mL acetic acid and 20 mL ethanol.' },
      { vi: '2. Thêm 5 mL axit H₂SO₄ đặc làm xúc tác và hút nước.', en: '2. Add 5 mL concentrated H₂SO₄ catalyst.' },
      { vi: '3. Bật bếp đun nhẹ ở 68°C.', en: '3. Heat gently at 68°C.' },
      { vi: '4. Quan sát este etyl axetat sinh ra nhẹ hơn nước nổi lên trên bề mặt tạo 2 lớp rõ rệt.', en: '4. Observe distinct floating top ester layer with sweet aroma.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Nạp Axit Axetic và Ancol Etylic', en: 'Step 1: Acetic Acid & Ethanol' },
        stepInstruction: { vi: 'Bình tam giác chứa 20 mL CH₃COOH và 20 mL C₂H₅OH nguyên chất.', en: 'Flask contains 20 mL glacial acetic acid and 20 mL pure ethanol.' },
        pedagogyWhy: { vi: 'Tỉ lệ mol 1:1 giữa axit cacboxylic và ancol đơn chức.', en: 'Equimolar mixture for ester condensation.' },
        actionButtonLabel: { vi: 'Nạp Axit + Ancol', en: 'Furnish Acid + Alcohol' },
        actionType: 'add_chemical',
        chemicalId: 'ch3cooh',
        amount: 20,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Thêm xúc tác Axit Sunfuric đặc', en: 'Step 2: Add Conc. H₂SO₄ Catalyst' },
        stepInstruction: { vi: 'Thêm 5 mL dung dịch H₂SO₄ đặc vào bình phản ứng.', en: 'Add 5 mL concentrated H₂SO₄ into the flask.' },
        pedagogyWhy: { vi: 'Bẫy đề thi: H₂SO₄ đặc đóng 2 vai trò: Vừa làm chất xúc tác cho phản ứng, vừa hút nước sinh ra để cân bằng chuyển dịch theo chiều thuận!', en: 'Exam trap: H₂SO₄ acts BOTH as acid catalyst and dehydrating agent shifting Le Chatelier equilibrium.' },
        actionButtonLabel: { vi: '⚡ Thêm 5mL H₂SO₄ đặc', en: '⚡ Add 5mL H₂SO₄' },
        actionType: 'add_chemical',
        chemicalId: 'h2so4_1m',
        amount: 5,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Đun nhẹ ở 65-70°C', en: 'Step 3: Heat Gently at 65-70°C' },
        stepInstruction: { vi: 'Bật bếp gia nhiệt ở nhiệt độ 68°C (không đun quá sôi để tránh bay hơi este).', en: 'Set heating plate to 68°C to prevent excessive evaporation.' },
        pedagogyWhy: { vi: 'Đun cách thủy điều hòa nhiệt; đá bọt cho vào để điều hòa sôi tránh trào.', en: 'Boiling chips prevent localized violent bumping.' },
        actionButtonLabel: { vi: '🔥 Bật Bếp Gia Nhiệt (68°C)', en: '🔥 Turn On Heater (68°C)' },
        actionType: 'toggle_hotplate',
        targetTemp: 68,
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát este tách lớp & Mùi thơm', en: 'Step 4: Two-Layer Separation' },
        stepInstruction: { vi: 'Este Etyl axetat sinh ra nhẹ hơn nước (d ≈ 0.90 g/mL) nổi lên thành lớp trên cùng có mùi thơm táo/chuối.', en: 'Ethyl acetate floats forming a distinct top layer with sweet fruity aroma.' },
        pedagogyWhy: { vi: 'Thêm NaCl bão hòa sẽ làm tăng tỉ trọng lớp nước bên dưới, giúp este tách lớp nhanh và hoàn toàn hơn.', en: 'Adding saturated brine salts out the ester, accentuating phase separation.' },
        actionButtonLabel: { vi: '💡 Đã Nắm Rõ Bản Chất Este', en: '💡 Understood Ester Mechanism' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'CH₃COOH + C₂H₅OH ⇌ H₂SO₄ đ, t° ⇌ CH₃COOC₂H₅ (Etyl axetat thơm tách lớp) + H₂O',
    expectedPhenomenon: {
      vi: 'Dung dịch phân tách thành 2 lớp chất lỏng rõ rệt, lớp este nhẹ nổi bên trên có mùi thơm hoa quả.',
      en: 'Clear two-phase layer formation with top aromatic ethyl acetate ester floating on water.',
    },
  },
  {
    id: 'saponification',
    title: { vi: 'Xà Phòng Hóa Chất Béo (Điều Chế Xà Phòng)', en: 'Fat Saponification (Soap Synthesis)' },
    subtitle: { vi: 'Thủy phân dầu ăn trong kiềm đặc và tách xà phòng bằng NaCl bão hòa', en: 'Lipid alkaline hydrolysis and salting out with NaCl' },
    gradeBadge: 'Hóa 12 — Trọng Tâm Thi',
    recommendedVessel: 'beaker_250',
    initialChemicals: [
      { chemicalId: 'cooking_oil', amount: 25 },
      { chemicalId: 'naoh_1m', amount: 25 },
    ],
    suggestedSteps: [
      { vi: '1. Cốc có 25 mL dầu ăn và 25 mL dung dịch NaOH đặc.', en: '1. Beaker contains 25 mL cooking oil and 25 mL NaOH.' },
      { vi: '2. Bật bếp đun sôi nhẹ và khuấy đều liên tục trong 10-15 phút.', en: '2. Heat gently and stir continuously.' },
      { vi: '3. Thêm tiếp 25 mL dung dịch NaCl bão hòa vào cốc.', en: '3. Add 25 mL saturated NaCl solution.' },
      { vi: '4. Quan sát muối natri của axit béo kết tinh nổi lên trên mặt nước thành mảng xà phòng trắng ngà.', en: '4. Sodium fatty acid salts solidify and float as soap curd.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Nạp Dầu Ăn & Dung Dịch NaOH', en: 'Step 1: Oil & Alkaline Hydrolysis' },
        stepInstruction: { vi: 'Cốc có 25 mL dầu ăn (trieste của glixerol) và 25 mL NaOH 1M.', en: 'Beaker contains 25 mL cooking oil and 25 mL concentrated NaOH.' },
        pedagogyWhy: { vi: 'Chất béo không tan trong nước, lúc đầu tạo hỗn hợp phân lớp đục.', en: 'Lipids are immiscible with water initially.' },
        actionButtonLabel: { vi: 'Nạp Dầu Ăn + Kiềm', en: 'Furnish Oil + NaOH' },
        actionType: 'add_chemical',
        chemicalId: 'cooking_oil',
        amount: 25,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Bật đun sôi và khuấy từ liên tục', en: 'Step 2: Heat & Stir Continuously' },
        stepInstruction: { vi: 'Bật bếp nhiệt 80°C và bật máy khuấy từ. Trong quá trình đun liên tục thêm nước cất.', en: 'Heat to 80°C with magnetic stirring. Periodically replenish water.' },
        pedagogyWhy: { vi: 'Bẫy đề thi: Thêm nước cất để giữ thể tích không đổi, tránh hỗn hợp bị cạn cháy khét.', en: 'Replenishing water keeps volume constant and prevents scorching.' },
        actionButtonLabel: { vi: '🔥 Bật Bếp & Khuấy Từ (80°C)', en: '🔥 Heat & Stir (80°C)' },
        actionType: 'toggle_hotplate',
        targetTemp: 80,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Rót dung dịch NaCl bão hòa', en: 'Step 3: Salt Out with NaCl' },
        stepInstruction: { vi: 'Rót 25 mL dung dịch NaCl bão hòa vào cốc và để nguội.', en: 'Pour 25 mL saturated NaCl solution and let cool.' },
        pedagogyWhy: { vi: 'Muối natri của axit béo (xà phòng) bị giảm độ tan trong dung dịch muối ăn (hiệu ứng ion chung) và kết tinh lại.', en: 'Salting out: Common ion effect forces soap curds to precipitate.' },
        actionButtonLabel: { vi: '⚡ Thêm 25mL NaCl Bão Hòa', en: '⚡ Add 25mL Saturated NaCl' },
        actionType: 'add_chemical',
        chemicalId: 'nacl',
        amount: 25,
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát xà phòng đóng bánh nổi lên', en: 'Step 4: Soap Curd Solidification' },
        stepInstruction: { vi: 'Xà phòng màu trắng ngà đóng bánh nổi lên trên bề mặt do nhẹ hơn nước muối.', en: 'Creamy white soap curd solidifies and floats on dense brine.' },
        pedagogyWhy: { vi: 'Phương trình: (RCOO)₃C₃H₅ + 3NaOH ──t°──> 3RCOONa (xà phòng) + C₃H₅(OH)₃ (glixerol tan ở lớp dưới).', en: 'Glycerol remains dissolved in the lower brine phase while soap floats.' },
        actionButtonLabel: { vi: '💡 Đã Nắm Rõ Thí Nghiệm', en: '💡 Saponification Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: '(RCOO)₃C₃H₅ + 3NaOH ──t°──> 3RCOONa (Xà phòng đóng bánh nổi) + C₃H₅(OH)₃',
    expectedPhenomenon: {
      vi: 'Khi thêm NaCl bão hòa, xà phòng màu trắng ngà kết tinh đóng bánh nổi lên trên mặt chất lỏng.',
      en: 'Addition of saturated NaCl salts out creamy white soap curds floating on the surface.',
    },
  },
  // =========================================================================
  // BỘ 7 BÀI THỰC HÀNH TRỌNG TÂM TRUNG HỌC PHỔ THÔNG (GDPT 2018 LỚP 10-11-12)
  // =========================================================================

  // --- THPT 1: TỐC ĐỘ PHẢN ỨNG (HÓA 10) ---
  {
    id: 'thpt_speed_thiosulfate',
    title: { vi: 'Nghiên Cứu Tốc Độ Phản Ứng: Na₂S₂O₃ + H₂SO₄ (Thí Nghiệm Dấu Thập)', en: 'Reaction Rate Kinetics: Na₂S₂O₃ + H₂SO₄ (Cross Mark Test)' },
    subtitle: { vi: 'Quan sát thời gian xuất hiện kết tủa lưu huỳnh S màu vàng đục làm mờ dấu chữ thập dưới đáy cốc', en: 'Measure reaction time until colloidal sulfur obscures the cross mark' },
    gradeBadge: 'Hóa Học 10 — Tốc Độ Phản Ứng',
    recommendedVessel: 'beaker_250',
    initialChemicals: [
      { chemicalId: 'na2s2o3', amount: 30 },
    ],
    suggestedSteps: [
      { vi: '1. Rót 30 mL dung dịch Na₂S₂O₃ 0.1M trong suốt vào cốc đun 250mL.', en: '1. Add 30 mL clear 0.1M Na₂S₂O₃ solution into beaker.' },
      { vi: '2. Đặt cốc lên tờ giấy có vẽ một dấu chữ thập (cross mark) đậm.', en: '2. Place beaker over white sheet marked with bold cross mark.' },
      { vi: '3. Nhanh chóng thêm 20 mL H₂SO₄ 1M vào cốc và bấm đồng hồ bấm giây.', en: '3. Quickly add 20 mL 1M H₂SO₄ and trigger stopwatch.' },
      { vi: '4. Quan sát vẩn đục lưu huỳnh S màu vàng nhạt tăng dần cho đến khi che khuất hoàn toàn dấu thập.', en: '4. Observe sulfur clouding until cross mark is completely obscured.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Chuẩn bị dung dịch Na₂S₂O₃', en: 'Step 1: Charge Na₂S₂O₃' },
        stepInstruction: { vi: 'Rót 30 mL dung dịch Natri thiosunfat (Na₂S₂O₃ 0.1M) vào cốc đun sạch.', en: 'Dispense 30 mL of Sodium thiosulfate solution into the beaker.' },
        pedagogyWhy: { vi: 'Na₂S₂O₃ chứa ion thiosunfat S₂O₃²⁻, là chất phản ứng đồng thể trong nước.', en: 'Provides aqueous thiosulfate S₂O₃²⁻ ions for homogenous kinetics.' },
        actionButtonLabel: { vi: '⚡ Nạp 30mL Na₂S₂O₃', en: '⚡ Add 30mL Na₂S₂O₃' },
        actionType: 'add_chemical',
        chemicalId: 'na2s2o3',
        amount: 30,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Rót dung dịch axit H₂SO₄', en: 'Step 2: Add H₂SO₄ Acid' },
        stepInstruction: { vi: 'Rót nhanh 20 mL H₂SO₄ 1M vào cốc để kích hoạt phản ứng phân hủy thiosunfat.', en: 'Pour 20 mL 1M H₂SO₄ into beaker to initiate the thiosulfate decomposition.' },
        pedagogyWhy: { vi: 'Ion H⁺ xúc tác làm đứt liên kết S-S trong S₂O₃²⁻ sinh ra lưu huỳnh nguyên tố S tự do.', en: 'Protons decompose thiosulfate producing elemental sulfur colloids and SO₂.' },
        actionButtonLabel: { vi: '⚡ Thêm 20mL H₂SO₄ (1M)', en: '⚡ Add 20mL H₂SO₄' },
        actionType: 'add_chemical',
        chemicalId: 'h2so4_1m',
        amount: 20,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Dùng đũa thủy tinh khuấy đều', en: 'Step 3: Stir Evenly' },
        stepInstruction: { vi: 'Khuấy đều 3 giây và quan sát dung dịch từ từ chuyển sang màu vàng sữa.', en: 'Stir for 3 seconds and witness milky yellow sulfur forming.' },
        pedagogyWhy: { vi: 'Các hạt lưu huỳnh (S) kích thước keo phân tán đều làm tán xạ ánh sáng (hiệu ứng Tyndall).', en: 'Colloidal sulfur particles scatter light via Tyndall effect.' },
        actionButtonLabel: { vi: '🔄 Khuấy đều dung dịch', en: '🔄 Stir Solution' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát dấu thập bị che khuất', en: 'Step 4: Cross Mark Obscured' },
        stepInstruction: { vi: 'Kết tủa lưu huỳnh S màu vàng nhạt phủ kín đáy cốc, mờ hẳn dấu chữ thập và sủi khí SO₂ mùi hắc nhẹ.', en: 'Sulfur turbidity completely conceals the mark; mild SO₂ gas released.' },
        pedagogyWhy: { vi: 'Phương trình: Na₂S₂O₃ + H₂SO₄ ⟶ Na₂SO₄ + S↓ (vàng đục) + SO₂↑ + H₂O. Nồng độ càng cao thì thời gian che khuất dấu thập càng ngắn!', en: 'Rate = 1/t. Higher reactant concentration dramatically accelerates sulfur opacity.' },
        actionButtonLabel: { vi: '💡 Nắm Vững Bài Thực Hành', en: '💡 Kinetics Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Na₂S₂O₃ + H₂SO₄ ⟶ Na₂SO₄ + S↓ (kết tủa vàng đục che dấu thập) + SO₂↑ + H₂O',
    expectedPhenomenon: {
      vi: 'Dung dịch từ trong suốt chuyển sang vẩn đục màu vàng nhạt tăng dần, che khuất dấu chữ thập dưới đáy cốc và có bọt khí SO₂ mùi hắc.',
      en: 'Clear solution turns progressively milky yellow due to sulfur precipitation, completely hiding the cross mark.',
    },
  },

  // --- THPT 2: TÍNH OXI HÓA HALOGEN (HÓA 10) ---
  {
    id: 'thpt_halogen_displacement',
    title: { vi: 'So Sánh Tính Oxi Hóa Halogen: Nước Clo (Cl₂) Đẩy Bromua (NaBr)', en: 'Halogen Redox: Chlorine Water (Cl₂) Displacing Bromide (NaBr)' },
    subtitle: { vi: 'Khảo sát quy luật tính oxi hóa giảm dần: Clo mạnh hơn Brom, đẩy ion Br⁻ thành Br₂ màu vàng cam', en: 'Examine halogen reactivity trend: Chlorine oxidizes bromide ions into free orange bromine' },
    gradeBadge: 'Hóa Học 10 — Nhóm Halogen',
    recommendedVessel: 'test_tube_1',
    initialChemicals: [
      { chemicalId: 'nabr', amount: 30 },
    ],
    suggestedSteps: [
      { vi: '1. Rót 30 mL dung dịch NaBr 0.5M không màu vào ống nghiệm.', en: '1. Add 30 mL clear NaBr solution into test tube.' },
      { vi: '2. Quan sát màu sắc ban đầu của NaBr (trong suốt không màu).', en: '2. Confirm clear colorless appearance of NaBr.' },
      { vi: '3. Nhỏ từ từ 25 mL nước clo Cl₂ (vàng lục nhạt) vào ống nghiệm.', en: '3. Slowly add 25 mL pale yellow-green chlorine water.' },
      { vi: '4. Quan sát sự chuyển màu sang vàng cam rực rỡ của dung dịch brom tự do.', en: '4. Observe vibrant yellow-orange color transition.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Nạp dung dịch NaBr', en: 'Step 1: Dispense NaBr' },
        stepInstruction: { vi: 'Cho 30 mL dung dịch Natri bromua (NaBr 0.5M) vào ống nghiệm chia độ.', en: 'Pour 30 mL of clear Sodium bromide solution into test tube.' },
        pedagogyWhy: { vi: 'Muối NaBr chứa ion bromua Br⁻ có tính khử mạnh hơn ion Cl⁻.', en: 'Bromide Br⁻ ions act as reducing agents compared to chloride.' },
        actionButtonLabel: { vi: '⚡ Nạp 30mL NaBr', en: '⚡ Add 30mL NaBr' },
        actionType: 'add_chemical',
        chemicalId: 'nabr',
        amount: 30,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Thêm nước clo (Cl₂)', en: 'Step 2: Add Chlorine Water' },
        stepInstruction: { vi: 'Nhỏ 25 mL nước clo Cl₂ bão hòa màu vàng lục nhạt vào dung dịch NaBr.', en: 'Drop 25 mL of pale yellow-green chlorine water into test tube.' },
        pedagogyWhy: { vi: 'Clo có độ âm điện lớn hơn brom (3.16 > 2.96), tính oxi hóa mạnh hơn brom nên oxi hóa Br⁻ thành Br₂.', en: 'Chlorine possesses higher electronegativity, readily accepting electrons from Br⁻.' },
        actionButtonLabel: { vi: '⚡ Rót 25mL Nước Clo (Cl₂)', en: '⚡ Add 25mL Cl₂ Water' },
        actionType: 'add_chemical',
        chemicalId: 'cl2_water',
        amount: 25,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Lắc nhẹ ống nghiệm', en: 'Step 3: Agitate Tube' },
        stepInstruction: { vi: 'Khuấy nhẹ để hai dung dịch hòa trộn hoàn toàn.', en: 'Agitate test tube gently for thorough mixing.' },
        pedagogyWhy: { vi: 'Tăng diện tích tiếp xúc giữa phân tử Cl₂ hòa tan và ion Br⁻.', en: 'Maximizes interfacial interaction between Cl₂ and Br⁻.' },
        actionButtonLabel: { vi: '🔄 Lắc đều ống nghiệm', en: '🔄 Agitate Tube' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát màu vàng cam của Brom', en: 'Step 4: Bromine Color Confirmed' },
        stepInstruction: { vi: 'Dung dịch lập tức chuyển sang màu vàng cam hổ phách đậm đặc trưng của đơn chất Brom (Br₂).', en: 'Solution instantly turns radiant yellow-orange from free bromine Br₂.' },
        pedagogyWhy: { vi: 'Phương trình: Cl₂ + 2NaBr ⟶ 2NaCl + Br₂. Khẳng định quy luật tính oxi hóa: Cl₂ > Br₂ > I₂ trong nhóm Halogen.', en: 'Equation: Cl₂ + 2NaBr ⟶ 2NaCl + Br₂. Confirms Group 17 redox hierarchy.' },
        actionButtonLabel: { vi: '💡 Hoàn Thành Thí Nghiệm', en: '💡 Experiment Verified' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Cl₂ + 2NaBr ⟶ 2NaCl + Br₂ (Dung dịch hóa màu vàng cam rực rỡ)',
    expectedPhenomenon: {
      vi: 'Dung dịch không màu của NaBr lập tức đổi màu sang màu vàng cam đặc trưng của đơn chất Brom giải phóng.',
      en: 'Colorless NaBr solution immediately transforms into rich amber yellow-orange indicating free Br₂ liberation.',
    },
  },

  // --- THPT 3: TẠO PHỨC AMMONIA VỚI ĐỒNG(II) (HÓA 11) ---
  {
    id: 'thpt_copper_ammonia_complex',
    title: { vi: 'Phản Ứng Tạo Phức Đồng - Amoniac: [Cu(NH₃)₄]²⁺', en: 'Copper-Ammonia Complex Formation: [Cu(NH₃)₄]²⁺' },
    subtitle: { vi: 'Từ kết tủa Cu(OH)₂ xanh lam nhạt chuyển hóa thành dung dịch phức chất màu xanh lam thẫm rực rỡ', en: 'Conversion from light blue Cu(OH)₂ precipitate to deep royal blue tetraamminecopper(II) complex' },
    gradeBadge: 'Hóa Học 11 — Phức Chất & Cân Bằng',
    recommendedVessel: 'flask_250',
    initialChemicals: [
      { chemicalId: 'cuso4', amount: 30 },
    ],
    suggestedSteps: [
      { vi: '1. Cho 30 mL dung dịch CuSO₄ 0.5M màu xanh lam trong suốt vào bình tam giác.', en: '1. Add 30 mL blue CuSO₄ solution to conical flask.' },
      { vi: '2. Nhỏ từ từ từng giọt dung dịch NH₃ cho đến khi xuất hiện kết tủa Cu(OH)₂ xanh lam nhạt.', en: '2. Add drops of aqueous NH₃ until pale blue Cu(OH)₂ forms.' },
      { vi: '3. Tiếp tục nhỏ thêm NH₃ dư vào bình và lắc đều.', en: '3. Continue adding excess NH₃ and swirl flask.' },
      { vi: '4. Kết tủa tan hoàn toàn tạo dung dịch phức chất màu xanh lam thẫm (xanh sapphire).', en: '4. Observe precipitate dissolving into deep sapphire blue solution.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Nạp dung dịch CuSO₄', en: 'Step 1: Dispense CuSO₄' },
        stepInstruction: { vi: 'Rót 30 mL dung dịch muối Đồng(II) Sunfat (CuSO₄) màu xanh lam nhạt vào bình tam giác.', en: 'Pour 30 mL pale blue CuSO₄ solution into Erlenmeyer flask.' },
        pedagogyWhy: { vi: 'Ion Cu²⁺ tồn tại ở dạng phức hydrat [Cu(H₂O)₆]²⁺ màu xanh lam ngọc.', en: 'Hexaaquacopper(II) complex yields characteristic cyan blue color.' },
        actionButtonLabel: { vi: '⚡ Nạp 30mL CuSO₄', en: '⚡ Add 30mL CuSO₄' },
        actionType: 'add_chemical',
        chemicalId: 'cuso4',
        amount: 30,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Tạo kết tủa Cu(OH)₂ bằng NH₃', en: 'Step 2: Precipitate Cu(OH)₂' },
        stepInstruction: { vi: 'Nhỏ 15 mL dung dịch Amoniac (NH₃ 1M) vào bình tam giác.', en: 'Add 15 mL 1M aqueous ammonia solution into flask.' },
        pedagogyWhy: { vi: 'NH₃ trong nước có tính bazơ yếu: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻. Ion OH⁻ tạo kết tủa Cu(OH)₂ màu xanh lam nhạt.', en: 'Ammonia hydrolyzes generating OH⁻ which precipitates Cu(OH)₂.' },
        actionButtonLabel: { vi: '⚡ Thêm 15mL NH₃ (Tạo kết tủa)', en: '⚡ Add 15mL NH₃' },
        actionType: 'add_chemical',
        chemicalId: 'nh3_aq',
        amount: 15,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Hòa tan kết tủa bằng NH₃ dư', en: 'Step 3: Dissolve with Excess NH₃' },
        stepInstruction: { vi: 'Tiếp tục rót thêm 30 mL dung dịch NH₃ dư vào bình và bật máy khuấy từ.', en: 'Dispense additional 30 mL excess NH₃ and toggle magnetic stirrer.' },
        pedagogyWhy: { vi: 'Phân tử NH₃ có cặp electron tự do trên nguyên tử Nito, đóng vai trò phối tử (ligand) thế chỗ phân tử nước tạo phức bền.', en: 'Lone pair on nitrogen acts as ligand forming stable [Cu(NH₃)₄]²⁺ complex ion.' },
        actionButtonLabel: { vi: '⚡ Thêm 30mL NH₃ dư (Tạo phức)', en: '⚡ Add 30mL Excess NH₃' },
        actionType: 'add_chemical',
        chemicalId: 'nh3_aq',
        amount: 30,
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Chiêm ngưỡng màu xanh sapphire tuyệt đẹp', en: 'Step 4: Deep Sapphire Solution' },
        stepInstruction: { vi: 'Kết tủa tan sạch hoàn toàn thành dung dịch phức chất [Cu(NH₃)₄]SO₄ màu xanh lam thẫm rực rỡ.', en: 'Precipitate completely dissolves into dazzling deep sapphire blue solution.' },
        pedagogyWhy: { vi: 'Phương trình: Cu(OH)₂ + 4NH₃ ⟶ [Cu(NH₃)₄](OH)₂ (dung dịch xanh lam thẫm). Đây là phản ứng đặc trưng phân biệt phức chất của Cu²⁺ trong đề thi GDPT 2018.', en: 'Classic coordination chemistry reaction in Vietnam National Chemistry Curriculum.' },
        actionButtonLabel: { vi: '💡 Nắm Vững Phức Chất Đồng', en: '💡 Complexation Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Cu(OH)₂↓ (xanh nhạt) + 4NH₃ ⟶ [Cu(NH₃)₄](OH)₂ (Dung dịch phức màu xanh lam thẫm / sapphire)',
    expectedPhenomenon: {
      vi: 'Ban đầu xuất hiện kết tủa xanh lam nhạt Cu(OH)₂, sau đó kết tủa tan dần khi thêm dư NH₃ tạo thành dung dịch màu xanh lam thẫm trong suốt.',
      en: 'Initial pale blue Cu(OH)₂ precipitate completely dissolves upon adding excess NH₃, yielding a glorious deep royal blue solution.',
    },
  },

  // --- THPT 4: NHẬN BIẾT ANCOL ĐA CHỨC CÓ NHÓM -OH KỀ NHAU (HÓA 11) ---
  {
    id: 'thpt_polyalcohol_glycerol',
    title: { vi: 'Nhận Biết Ancol Đa Chức Có Nhóm -OH Liền Kề: Glycerol + Cu(OH)₂', en: 'Vicinal Diol Detection: Glycerol + Cu(OH)₂ Chelate' },
    subtitle: { vi: 'Hòa tan kết tủa Cu(OH)₂ tạo phức chất đồng(II)-glixerat màu xanh lam thẫm đặc trưng', en: 'Dissolves copper(II) hydroxide into deep blue soluble chelate complex' },
    gradeBadge: 'Hóa Học 11 — Dẫn Xuất Hydrocarbon',
    recommendedVessel: 'test_tube_2',
    initialChemicals: [
      { chemicalId: 'cuso4', amount: 15 },
    ],
    suggestedSteps: [
      { vi: '1. Rót 15 mL dung dịch CuSO₄ 0.5M vào ống nghiệm.', en: '1. Add 15 mL CuSO₄ to test tube.' },
      { vi: '2. Thêm 15 mL NaOH 1M để tạo kết tủa Cu(OH)₂ màu xanh lam.', en: '2. Add 15 mL NaOH to generate blue Cu(OH)₂.' },
      { vi: '3. Nhỏ 15 mL Glycerol (Glixerol) vào ống nghiệm.', en: '3. Dispense 15 mL Glycerol.' },
      { vi: '4. Lắc đều và quan sát kết tủa tan hoàn toàn tạo dung dịch phức màu xanh lam thẫm.', en: '4. Shake well; precipitate dissolves into rich dark blue solution.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Tạo kết tủa tươi Cu(OH)₂', en: 'Step 1: Fresh Cu(OH)₂ Preparation' },
        stepInstruction: { vi: 'Cho 15 mL CuSO₄ vào ống nghiệm, sau đó rót tiếp 15 mL NaOH để kết tủa Cu(OH)₂ mới sinh ra.', en: 'Mix 15 mL CuSO₄ with 15 mL NaOH to precipitate fresh copper(II) hydroxide.' },
        pedagogyWhy: { vi: 'Cu(OH)₂ mới sinh có diện tích bề mặt lớn và hoạt tính hóa học cao nhất để tạo phức chelate.', en: 'Freshly precipitated Cu(OH)₂ possesses high surface reactivity for chelation.' },
        actionButtonLabel: { vi: '⚡ Thêm 15mL NaOH (Tạo Cu(OH)₂)', en: '⚡ Add 15mL NaOH' },
        actionType: 'add_chemical',
        chemicalId: 'naoh_1m',
        amount: 15,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Nhỏ Glycerol vào kết tủa', en: 'Step 2: Add Glycerol' },
        stepInstruction: { vi: 'Nhỏ 15 mL Glycerol lỏng sánh vào ống nghiệm chứa kết tủa xanh lam.', en: 'Add 15 mL viscous Glycerol to the blue precipitate suspension.' },
        pedagogyWhy: { vi: 'Glycerol có 3 nhóm -OH gắn liền kề nhau trên mạch cacbon C₃H₅(OH)₃.', en: 'Glycerol features three adjacent hydroxyl groups on propane backbone.' },
        actionButtonLabel: { vi: '⚡ Nạp 15mL Glycerol', en: '⚡ Add 15mL Glycerol' },
        actionType: 'add_chemical',
        chemicalId: 'glycerol',
        amount: 15,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Lắc đều ống nghiệm', en: 'Step 3: Shake Test Tube' },
        stepInstruction: { vi: 'Lắc nhẹ ống nghiệm để glycerol hòa trộn và phản ứng với kết tủa Cu(OH)₂.', en: 'Agitate tube gently to encourage ligand-metal coordination.' },
        pedagogyWhy: { vi: 'Phản ứng tạo phức chelate vòng càng 5 cạnh cực kỳ bền vững.', en: 'Forms a very stable five-membered bidentate chelate ring.' },
        actionButtonLabel: { vi: '🔄 Lắc đều dung dịch', en: '🔄 Stir Solution' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát dung dịch phức màu xanh lam thẫm', en: 'Step 4: Confirm Royal Blue Chelate' },
        stepInstruction: { vi: 'Kết tủa Cu(OH)₂ tan biến hoàn toàn, thu được dung dịch Đồng(II)-glixerat màu xanh lam thẫm trong suốt.', en: 'Precipitate dissolves fully into brilliant royal blue copper-glycerate complex.' },
        pedagogyWhy: { vi: 'Phương trình: 2C₃H₅(OH)₃ + Cu(OH)₂ ⟶ [C₃H₅(OH)₂O]₂Cu (dung dịch xanh lam thẫm) + 2H₂O. Dùng phân biệt ancol đơn chức (như ethanol không phản ứng) với ancol đa chức liền kề!', en: 'Monohydric alcohols like ethanol cannot dissolve Cu(OH)₂; vicinal diols/polyols do.' },
        actionButtonLabel: { vi: '💡 Nắm Vững Phản Ứng Polyalcohol', en: '💡 Polyol Chelate Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: '2C₃H₅(OH)₃ + Cu(OH)₂ ⟶ [C₃H₅(OH)₂O]₂Cu (Phức chất màu xanh lam thẫm) + 2H₂O',
    expectedPhenomenon: {
      vi: 'Kết tủa keo màu xanh lam của Cu(OH)₂ tan hoàn toàn tạo thành dung dịch màu xanh lam thẫm trong suốt.',
      en: 'Light blue Cu(OH)₂ precipitate dissolves completely into an intensely colored royal blue solution.',
    },
  },

  // --- THPT 5: KẾT TỦA ĐỎ GẠCH Cu₂O CỦA GLUCOSE KHI ĐUN NÓNG (HÓA 12) ---
  {
    id: 'thpt_glucose_cuoh2_heat',
    title: { vi: 'Phản Ứng Tạo Kết Tủa Đỏ Gạch Cu₂O Của Glucose Khi Đun Nóng', en: 'Redox with Cu(OH)₂: Glucose Oxidation to Brick-Red Cu₂O' },
    subtitle: { vi: 'Nhận biết nhóm chức Aldehyde (-CHO) của Glucose bằng Cu(OH)₂/NaOH khi đun sôi', en: 'Detect aldehyde functional group of Glucose via Cu(OH)₂ reduction under heating' },
    gradeBadge: 'Hóa Học 12 — Carbohydrate & Aldehyde',
    recommendedVessel: 'test_tube_3',
    initialChemicals: [
      { chemicalId: 'cuso4', amount: 15 },
      { chemicalId: 'naoh_1m', amount: 20 },
      { chemicalId: 'glucose', amount: 25 },
    ],
    suggestedSteps: [
      { vi: '1. Trộn 15 mL CuSO₄ và 20 mL NaOH tạo kết tủa Cu(OH)₂.', en: '1. Mix 15 mL CuSO₄ and 20 mL NaOH to produce Cu(OH)₂.' },
      { vi: '2. Thêm 25 mL Glucose: quan sát tạo phức xanh lam ở nhiệt độ thường.', en: '2. Add 25 mL Glucose: forms deep blue complex at room temp.' },
      { vi: '3. Bật ngọn lửa đèn Bunsen để đun nóng ống nghiệm lên 85°C.', en: '3. Ignite Bunsen burner heating the tube to 85°C.' },
      { vi: '4. Quan sát kết tủa đỏ gạch Cu₂O lắng xuống đáy ống nghiệm.', en: '4. Observe brick-red Cu₂O precipitate depositing at bottom.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Chuẩn bị dung dịch phản ứng', en: 'Step 1: Prepare Reaction Mixture' },
        stepInstruction: { vi: 'Ống nghiệm đã có sẵn hỗn hợp Glucose + Cu(OH)₂/NaOH (ở dạng phức chất xanh lam).', en: 'Test tube contains Glucose mixed with fresh alkaline Cu(OH)₂.' },
        pedagogyWhy: { vi: 'Ở nhiệt độ phòng, nhóm -OH liền kề của Glucose hòa tan Cu(OH)₂ thành phức xanh lam giống glixerol.', en: 'At room temp, adjacent -OH groups form soluble blue chelate.' },
        actionButtonLabel: { vi: '✓ Kiểm tra dung dịch xanh lam', en: '✓ Verify Blue Complex' },
        actionType: 'observe',
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Đun nóng bằng ngọn lửa đèn Bunsen', en: 'Step 2: Heat via Bunsen Flame' },
        stepInstruction: { vi: 'Bật ngọn lửa đèn cồn / Bunsen ngọn lửa xanh để gia nhiệt ống nghiệm lên trên 75°C.', en: 'Activate Bunsen burner flame to heat reaction mixture past 75°C.' },
        pedagogyWhy: { vi: 'Nhiệt độ cung cấp năng lượng hoạt hóa để nhóm -CHO khử ion Cu²⁺ (xanh) về ion Cu⁺ (kết tủa Cu₂O đỏ gạch).', en: 'Thermal energy overcomes activation barrier for aldehyde oxidation.' },
        actionButtonLabel: { vi: '🔥 Bật Đèn Bunsen Đun Nóng', en: '🔥 Ignite Bunsen Flame' },
        actionType: 'toggle_burner',
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Lắc nhẹ khi đun', en: 'Step 3: Gentle Swirling' },
        stepInstruction: { vi: 'Lắc nhẹ để nhiệt độ phân bố đều và tránh trào sôi đột ngột.', en: 'Swirl tube gently to prevent bumping.' },
        pedagogyWhy: { vi: 'Đảm bảo phản ứng chuyển hóa hoàn toàn và kết tủa Cu₂O kết tinh đồng đều.', en: 'Promotes uniform crystallization of insoluble copper(I) oxide.' },
        actionButtonLabel: { vi: '🔄 Lắc nhẹ ống nghiệm', en: '🔄 Swirl Tube' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát kết tủa đỏ gạch Cu₂O', en: 'Step 4: Brick-Red Cu₂O Precipitation' },
        stepInstruction: { vi: 'Màu xanh biến mất, xuất hiện kết tủa màu đỏ gạch của Đồng(I) oxit (Cu₂O) lắng xuống đáy ống nghiệm.', en: 'Deep blue color fades; dense brick-red copper(I) oxide precipitate forms.' },
        pedagogyWhy: { vi: 'Phương trình: CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH ──t°──> CH₂OH(CHOH)₄COONa + Cu₂O↓ (đỏ gạch) + 3H₂O. Chứng minh Glucose có nhóm chức aldehyde (-CHO)!', en: 'Definitive evidence of aldehyde (-CHO) functional group in Glucose.' },
        actionButtonLabel: { vi: '💡 Nắm Vững Phản Ứng Đỏ Gạch', en: '💡 Cu₂O Reaction Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH ──t°──> CH₂OH(CHOH)₄COONa + Cu₂O↓ (kết tủa đỏ gạch) + 3H₂O',
    expectedPhenomenon: {
      vi: 'Ban đầu dung dịch có màu xanh lam thẫm; khi đun nóng xuất hiện kết tủa màu đỏ gạch của Cu₂O lắng xuống đáy ống nghiệm.',
      en: 'Initial royal blue solution turns murky and precipitates dense brick-red copper(I) oxide Cu₂O upon heating.',
    },
  },

  // --- THPT 6: NHẬN BIẾT AMIN THƠM ANILIN BẰNG NƯỚC BROM (HÓA 12) ---
  {
    id: 'thpt_aniline_bromine',
    title: { vi: 'Nhận Biết Amine Thơm: Anilin Tác Dụng Nước Brom (Br₂)', en: 'Aromatic Amine Test: Aniline + Bromine Water' },
    subtitle: { vi: 'Phản ứng thế nguyên tử H ở vòng benzen tạo kết tủa trắng vón 2,4,6-tribromoanilin', en: 'Electrophilic aromatic substitution yielding white 2,4,6-tribromoaniline precipitate' },
    gradeBadge: 'Hóa Học 12 — Hợp Chất Chứa Nitrogen',
    recommendedVessel: 'test_tube_4',
    initialChemicals: [
      { chemicalId: 'aniline', amount: 15 },
    ],
    suggestedSteps: [
      { vi: '1. Rót 15 mL Anilin lỏng (C₆H₅NH₂) vào ống nghiệm.', en: '1. Dispense 15 mL Aniline into test tube.' },
      { vi: '2. Quan sát tính chất vật lý của Anilin (dạng dầu không màu, ít tan trong nước).', en: '2. Note oily insoluble droplets of aniline.' },
      { vi: '3. Nhỏ từ từ 30 mL dung dịch nước brom Br₂ màu vàng cam vào ống nghiệm.', en: '3. Add 30 mL orange-brown bromine water.' },
      { vi: '4. Quan sát nước brom mất màu và lập tức xuất hiện kết tủa trắng vón.', en: '4. Observe immediate bromine bleaching and white precipitate formation.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Nạp Anilin vào ống nghiệm', en: 'Step 1: Dispense Aniline' },
        stepInstruction: { vi: 'Rót 15 mL Anilin nguyên chất (dạng chất lỏng dầu màu hổ phách rất nhạt) vào ống nghiệm.', en: 'Add 15 mL of pure Aniline into test tube.' },
        pedagogyWhy: { vi: 'Nhóm -NH₂ trên vòng benzen có cặp electron tự do liên hợp với hệ electron pi của vòng benzen, làm tăng mật độ điện tích âm ở các vị trí ortho và para.', en: '-NH₂ group donates electron density into aromatic ring activating ortho/para positions.' },
        actionButtonLabel: { vi: '⚡ Nạp 15mL Anilin', en: '⚡ Add 15mL Aniline' },
        actionType: 'add_chemical',
        chemicalId: 'aniline',
        amount: 15,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Nhỏ nước brom (Br₂)', en: 'Step 2: Add Bromine Water' },
        stepInstruction: { vi: 'Rót từ từ 30 mL dung dịch nước Brom Br₂ màu vàng cam vào ống nghiệm chứa Anilin.', en: 'Pour 30 mL orange bromine water into the aniline tube.' },
        pedagogyWhy: { vi: 'Mật độ electron cao ở vị trí 2, 4, 6 khiến vòng benzen của anilin phản ứng thế brom cực nhanh mà không cần chất xúc tác Fe!', en: 'High electron density causes instantaneous tribromination without catalyst.' },
        actionButtonLabel: { vi: '⚡ Rót 30mL Nước Brom (Br₂)', en: '⚡ Add 30mL Br₂ Water' },
        actionType: 'add_chemical',
        chemicalId: 'br2_water',
        amount: 30,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Lắc đều ống nghiệm', en: 'Step 3: Shake Test Tube' },
        stepInstruction: { vi: 'Lắc nhẹ để nước brom tiếp xúc trọn vẹn với các giọt anilin.', en: 'Agitate tube gently for complete reaction.' },
        pedagogyWhy: { vi: 'Giúp phản ứng thế cả 3 nguyên tử Brom diễn ra hoàn toàn.', en: 'Ensures stoichiometric substitution at all 2, 4, 6 positions.' },
        actionButtonLabel: { vi: '🔄 Lắc đều ống nghiệm', en: '🔄 Agitate Tube' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát kết tủa trắng 2,4,6-tribromoanilin', en: 'Step 4: White Precipitate Observed' },
        stepInstruction: { vi: 'Dung dịch nước brom bị mất màu hoàn toàn; xuất hiện kết tủa trắng vón 2,4,6-tribromoanilin lắng xuống.', en: 'Bromine color is bleached; abundant white curd precipitate of 2,4,6-tribromoaniline settles.' },
        pedagogyWhy: { vi: 'Phương trình: C₆H₅NH₂ + 3Br₂ ⟶ C₆H₂Br₃NH₂↓ (trắng) + 3HBr. Đây là phản ứng đặc trưng nhất dùng nhận biết anilin trong đề thi THPT Quốc gia!', en: 'Signature qualitative test for aromatic primary amines in chemistry exams.' },
        actionButtonLabel: { vi: '💡 Nắm Vững Phản Ứng Nhận Biết Anilin', en: '💡 Aniline Test Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'C₆H₅NH₂ + 3Br₂ ⟶ C₆H₂Br₃NH₂↓ (kết tủa trắng vón 2,4,6-tribromoanilin) + 3HBr',
    expectedPhenomenon: {
      vi: 'Nước brom màu vàng cam bị mất màu ngay lập tức, đồng thời sinh ra kết tủa trắng vón của 2,4,6-tribromoanilin lắng xuống đáy ống nghiệm.',
      en: 'Orange bromine water is rapidly decolorized and a dense white precipitate of 2,4,6-tribromoaniline appears instantly.',
    },
  },

  // --- THPT 7: ĂN MÒN ĐIỆN HÓA HỌC KIM LOẠI (HÓA 12) ---
  {
    id: 'thpt_electrochemical_corrosion',
    title: { vi: 'Ăn Mòn Điện Hóa Học Kim Loại: Cặp Fe - Cu Trong H₂SO₄ Loãng', en: 'Electrochemical Corrosion: Fe - Cu Couple in Dilute H₂SO₄' },
    subtitle: { vi: 'So sánh tốc độ thoát khí H₂ khi đinh sắt đứng riêng lẻ và khi đinh sắt tiếp xúc với dây đồng', en: 'Contrast H₂ evolution rates between isolated iron and iron-copper galvanic couple' },
    gradeBadge: 'Hóa Học 12 — Pin Điện & Ăn Mòn Kim Loại',
    recommendedVessel: 'beaker_250',
    initialChemicals: [
      { chemicalId: 'h2so4_1m', amount: 50 },
      { chemicalId: 'solid_fe', amount: 1.5 },
    ],
    suggestedSteps: [
      { vi: '1. Rót 50 mL dung dịch H₂SO₄ 1M loãng vào cốc đun 250mL.', en: '1. Add 50 mL dilute 1M H₂SO₄ into beaker.' },
      { vi: '2. Thả phôi đinh sắt (Fe 1.5g) vào cốc: quan sát khí H₂ sủi bọt chậm trên bề mặt sắt.', en: '2. Add Fe granules: observe slow H₂ bubbling on iron.' },
      { vi: '3. Thêm tiếp phôi dây đồng (Cu 1.0g) tiếp xúc trực tiếp với đinh sắt.', en: '3. Introduce copper (Cu) in direct physical contact with iron.' },
      { vi: '4. Quan sát khí H₂ chuyển sang thoát ra cực kỳ mãnh liệt tại bề mặt dây đồng, đinh sắt tan nhanh.', en: '4. Witness vigorous H₂ evolution shifting exclusively to copper surface.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Khảo sát ăn mòn hóa học đơn thuần', en: 'Step 1: Chemical Corrosion Baseline' },
        stepInstruction: { vi: 'Cốc đã chứa sẵn đinh sắt (Fe) trong dung dịch H₂SO₄ loãng. Khí H₂ sủi bọt từ từ trên bề mặt sắt.', en: 'Iron immersed in H₂SO₄ exhibits slow initial chemical corrosion.' },
        pedagogyWhy: { vi: 'Khí H₂ bám trên bề mặt Fe ngăn cản bớt ion H⁺ tiếp cận, phản ứng diễn ra với tốc độ chậm vừa phải.', en: 'Hydrogen bubbles coat iron surface slowing down proton diffusion.' },
        actionButtonLabel: { vi: '✓ Ghi nhận bọt khí H₂ chậm trên Fe', en: '✓ Observe Slow H₂ on Fe' },
        actionType: 'observe',
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Thả dây đồng (Cu) tiếp xúc với sắt', en: 'Step 2: Introduce Copper Contact' },
        stepInstruction: { vi: 'Cho 1.0g phôi đồng (Cu) vào cốc sao cho đồng tiếp xúc trực tiếp với thanh sắt.', en: 'Introduce 1.0g copper metal in direct electrical contact with iron.' },
        pedagogyWhy: { vi: 'Tạo nên một pin điện hóa vi mô (Galvanic cell): Fe là cực âm (anot) do có thế điện cực chuẩn âm hơn, Cu là cực dương (catot).', en: 'Forms microscopic galvanic cell: Fe is anode (-), Cu is cathode (+).' },
        actionButtonLabel: { vi: '⚡ Thêm 1.0g Phôi Đồng (Cu)', en: '⚡ Add 1.0g Copper Metal' },
        actionType: 'add_chemical',
        chemicalId: 'solid_cu',
        amount: 1.0,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Bật máy khuấy từ nhẹ', en: 'Step 3: Mild Stirring' },
        stepInstruction: { vi: 'Khuấy nhẹ để dung dịch axit lưu thông đều giữa hai điện cực Fe và Cu.', en: 'Stir mildly for uniform electrolyte circulation.' },
        pedagogyWhy: { vi: 'Electron từ Fe truyền nhanh sang Cu qua bề mặt tiếp xúc kim loại.', en: 'Electrons flow from Fe to Cu via direct metallic junction.' },
        actionButtonLabel: { vi: '🔄 Bật khuấy từ', en: '🔄 Stir Gently' },
        actionType: 'toggle_stirrer',
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát ăn mòn điện hóa mãnh liệt', en: 'Step 4: Vigorous Galvanic H₂ Release' },
        stepInstruction: { vi: 'Bọt khí H₂ chuyển hẳn sang thoát ra ào ạt trên bề mặt dây đồng; thanh sắt bị hòa tan nhanh chóng.', en: 'H₂ gas erupts intensely from copper surface; iron dissolves rapidly.' },
        pedagogyWhy: { vi: 'Cơ chế ăn mòn điện hóa: Tại cực âm (Anot - Fe): Fe ⟶ Fe²⁺ + 2e (Fe bị ăn mòn mạnh); Tại cực dương (Catot - Cu): 2H⁺ + 2e ⟶ H₂↑. Đây là bài toán kinh điển về bảo vệ kim loại bằng phương pháp điện hóa trong đề thi GDPT 2018!', en: 'Fe is oxidized at anode, H⁺ is reduced at cathode. Classic exam question on electrochemical corrosion.' },
        actionButtonLabel: { vi: '💡 Nắm Vững Ăn Mòn Điện Hóa', en: '💡 Corrosion Mastered' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Anot (-): Fe ⟶ Fe²⁺ + 2e (Fe bị ăn mòn nhanh) | Catot (+): 2H⁺ + 2e ⟶ H₂↑ (Khí sủi bọt ồ ạt trên dây đồng Cu)',
    expectedPhenomenon: {
      vi: 'Khí H₂ chuyển sang sủi bọt cực kỳ mãnh liệt tại bề mặt kim loại Đồng (Cu), trong khi kim loại Sắt (Fe) bị ăn mòn và hòa tan với tốc độ nhanh vượt trội.',
      en: 'Hydrogen gas evolution shifts vigorously to the copper surface, while the iron anode dissolves at a dramatically accelerated rate.',
    },
  },
  {
    id: 'free_sandbox',
    title: { vi: 'Phòng Lab Tự Do Toàn Năng (Free Sandbox)', en: 'Free Chemistry Sandbox' },
    subtitle: { vi: 'Tự do thử nghiệm tất cả 30+ hóa chất & mọi thiết bị đo lường chuẩn viện nghiên cứu', en: 'Mix any chemicals freely with full telemetry' },
    gradeBadge: 'Tự Do — Mọi Cấp Độ',
    recommendedVessel: 'beaker_250',
    initialChemicals: [
      { chemicalId: 'h2o_distilled', amount: 50 },
    ],
    suggestedSteps: [
      { vi: '1. Chọn bình chứa yêu thích (Cốc đong, Bình tam giác, Giá ống nghiệm).', en: '1. Pick your favorite glassware.' },
      { vi: '2. Thêm bất kỳ hóa chất nào từ tủ hóa chất bên phải.', en: '2. Add any reagents from the chemical cabinet.' },
      { vi: '3. Dùng bếp gia nhiệt hoặc đèn Bunsen để đun sôi dung dịch.', en: '3. Use hotplate or Bunsen burner to heat up.' },
      { vi: '4. Quan sát số liệu đo thực tế trên Cân điện tử, Bút pH và Nhiệt kế.', en: '4. Monitor analytical balance, pH meter, and thermometer.' },
    ],
    guidedSteps: [
      {
        stepIndex: 1,
        stepTitle: { vi: 'Bước 1: Chọn dụng cụ thủy tinh', en: 'Step 1: Choose Glassware' },
        stepInstruction: { vi: 'Chọn cốc 250ml, bình tam giác hoặc ống nghiệm từ thanh phía trên.', en: 'Select beaker, flask or test tube from top toolbar.' },
        pedagogyWhy: { vi: 'Mỗi loại bình phù hợp với dạng phản ứng khác nhau.', en: 'Different glassware suited for different reaction volumes.' },
        actionButtonLabel: { vi: 'Nạp Nước Cất (50mL)', en: 'Furnish Water (50mL)' },
        actionType: 'add_chemical',
        chemicalId: 'h2o_distilled',
        amount: 50,
      },
      {
        stepIndex: 2,
        stepTitle: { vi: 'Bước 2: Pha chế hóa chất tùy chọn', en: 'Step 2: Add Reagents' },
        stepInstruction: { vi: 'Chọn hóa chất từ tủ bên phải và nhấn nạp vào bình.', en: 'Select any chemicals from cabinet and dispense.' },
        pedagogyWhy: { vi: 'Tự do khám phá tính chất trao đổi ion, oxi hóa khử và axit-bazơ.', en: 'Freely explore redox, acid-base, and precipitation chemistry.' },
        actionButtonLabel: { vi: 'Thêm Nước (25mL)', en: 'Add Water (25mL)' },
        actionType: 'add_chemical',
        chemicalId: 'h2o_distilled',
        amount: 25,
      },
      {
        stepIndex: 3,
        stepTitle: { vi: 'Bước 3: Gia nhiệt hoặc khuấy', en: 'Step 3: Heat or Stir' },
        stepInstruction: { vi: 'Bật đèn Bunsen hoặc bếp nhiệt khuấy từ để kích hoạt phản ứng.', en: 'Operate Bunsen burner or heating plate.' },
        pedagogyWhy: { vi: 'Nhiệt độ làm tăng tốc độ phản ứng theo quy tắc Van\'t Hoff.', en: 'Thermal energy increases kinetic collision rate.' },
        actionButtonLabel: { vi: '🔥 Bật Bếp Nhiệt', en: '🔥 Toggle Heater' },
        actionType: 'toggle_hotplate',
        targetTemp: 70,
      },
      {
        stepIndex: 4,
        stepTitle: { vi: 'Bước 4: Quan sát số liệu & Ghi chép', en: 'Step 4: Record Observations' },
        stepInstruction: { vi: 'Theo dõi chỉ số pH, khối lượng, nhiệt độ và phương trình nhận diện.', en: 'Monitor telemetry and print your lab report.' },
        pedagogyWhy: { vi: 'Rèn luyện kỹ năng phân tích và ghi nhật ký thực nghiệm khoa học.', en: 'Hones empirical observation and scientific reasoning.' },
        actionButtonLabel: { vi: '💡 Hoàn Thành', en: '💡 Complete' },
        actionType: 'observe',
      },
    ],
    equationDisplay: 'Tự do khám phá các quy luật hóa học thực nghiệm!',
    expectedPhenomenon: {
      vi: 'Mô phỏng chân thực mọi phản ứng kết tủa, sinh khí, đổi màu, tỏa nhiệt theo hóa học thực tế.',
      en: 'Realistic real-time chemical simulation engine in action.',
    },
  },
];
