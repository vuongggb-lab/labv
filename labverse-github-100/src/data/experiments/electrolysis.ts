// src/data/experiments/electrolysis.ts
import { ExperimentConfig } from '../../types';

export const electrolysisExperiment: ExperimentConfig = {
  id: 'electrolysis',
  title: {
    vi: 'Điện Phân Dung Dịch CuSO₄ (Điện cực trơ)',
    en: 'CuSO₄ Electrolysis (Inert Electrodes)',
  },
  subtitle: {
    vi: 'Cathode (-) bám đồng đỏ kim loại, Anode (+) sủi khí O₂, dung dịch nhạt màu xanh dần',
    en: 'Cathode plates red copper, Anode evolves O₂ gas, blue solution fades',
  },
  grade: '12',
  curriculumTopic: {
    vi: 'Chủ đề: Pin điện và Điện phân (Hóa học 12 GDPT 2018)',
    en: 'Topic: Electrochemical Cells & Electrolysis (Grade 12 Curriculum)',
  },
  difficulty: 'Advanced',
  durationMinutes: 20,
  safetyLevel: 'caution',
  safetyWarning: {
    vi: 'Sử dụng nguồn điện một chiều DC (0 - 12V). Chú ý không để chập hai điện cực gây đoản mạch làm hỏng nguồn điện. Dung dịch sinh ra axit H₂SO₄ có tính ăn mòn.',
    en: 'Operates on DC voltage (0 - 12V). Prevent electrodes from shorting. In situ H₂SO₄ produced has corrosive properties.',
  },
  objectives: [
    {
      vi: 'Hiểu bản chất quá trình khử ion Cu²⁺ tại cực âm (Cathode) và quá trình oxi hóa nước tại cực dương (Anode).',
      en: 'Understand Cu²⁺ reduction at cathode and water oxidation at anode.',
    },
    {
      vi: 'Quan sát màu xanh của dung dịch CuSO₄ nhạt dần do nồng độ ion Cu²⁺ giảm liên tục theo thời gian.',
      en: 'Observe the blue color fading as Cu²⁺ ion concentration steadily declines.',
    },
    {
      vi: 'Áp dụng định luật Faraday để tính toán khối lượng Cu bám vào cực âm và thể tích khí O₂ thoát ra ở cực dương.',
      en: "Apply Faraday's law to calculate deposited Cu mass and evolved O₂ gas volume.",
    },
  ],
  equation: {
    raw: '2CuSO4 + 2H2O -> 2Cu + 2H2SO4 + O2',
    display: '2CuSO₄(aq) + 2H₂O(l) ──(đpdd)──> 2Cu(s)↓ (cathode) + 2H₂SO₄(aq) + O₂(g)↑ (anode)',
    ionicNet: 'Cathode (-): Cu²⁺ + 2e → Cu↓  |  Anode (+): 2H₂O → O₂↑ + 4H⁺ + 4e',
    type: {
      vi: 'Quá trình điện phân dung dịch có điện cực trơ',
      en: 'Solution electrolysis with inert electrodes',
    },
  },
  tools: [
    {
      id: 'tool_power_supply',
      name: { vi: 'Nguồn điện 1 chiều DC có Ampe kế', en: 'DC Power Supply with Ammeter' },
      type: 'power_supply',
      description: {
        vi: 'Cung cấp dòng điện ổn định 0.5A - 3.0A, có công tắc bật tắt và núm xoay',
        en: 'Delivers steady 0.5A - 3.0A DC current with ON/OFF switch and dial',
      },
    },
    {
      id: 'tool_electrodes',
      name: { vi: 'Bộ 2 điện cực than chì (Graphite)', en: 'Inert Graphite Electrode Pair' },
      type: 'flask',
      description: {
        vi: 'Điện cực trơ không tan trong quá trình điện phân',
        en: 'Inert electrodes that do not dissolve during electrolysis',
      },
    },
    {
      id: 'tool_cell_beaker',
      name: { vi: 'Bình điện phân chứa dd CuSO₄ 0.5 M', en: 'Electrolysis Cell with 0.5 M CuSO₄' },
      type: 'beaker',
      capacity: 300,
      currentVolume: 200,
      description: {
        vi: 'Dung dịch màu xanh lam đặc trưng của ion đồng hiđrat hóa [Cu(H₂O)₆]²⁺',
        en: 'Deep blue solution characteristic of hydrated [Cu(H₂O)₆]²⁺ ions',
      },
    },
  ],
  reagents: [
    {
      id: 'reagent_cuso4',
      formula: 'CuSO4',
      name: { vi: 'Đồng(II) sunfat (0.5 M)', en: 'Copper(II) Sulfate (0.5 M)' },
      concentration: '0.5 M',
      state: 'aqueous',
      color: '#0284c7', // Deep blue
      description: {
        vi: 'Chất điện li tan hoàn toàn cung cấp cation Cu²⁺ và anion SO₄²⁻',
        en: 'Strong electrolyte providing Cu²⁺ and SO₄²⁻ ions',
      },
    },
  ],
  phenomenaStages: [
    {
      stageId: 'off',
      thresholdCondition: 'Nguồn điện TẮT',
      title: { vi: 'Trạng thái tĩnh ban đầu', en: 'Initial Power OFF State' },
      observation: {
        vi: 'Dung dịch CuSO₄ màu xanh lam trong suốt. Hai điện cực than chì màu xám đen bóng, chưa có hiện tượng.',
        en: 'Clear deep blue solution. Graphite electrodes are clean dark-gray.',
      },
      explanation: {
        vi: 'Khi chưa cấp điện thế ngoài, các ion Cu²⁺ và SO₄²⁻ chuyển động nhiệt hỗn loạn trong dung dịch.',
        en: 'Without external voltage, ions move in random thermal motion.',
      },
    },
    {
      stageId: 'electrolyzing_start',
      thresholdCondition: 'Nguồn BẬT (0 < t <= 10s)',
      title: { vi: 'Bắt đầu quá trình điện cực', en: 'Electrolysis Initiation' },
      observation: {
        vi: 'Dòng điện I hiển thị trên Ampe kế. Tại cực âm (Cathode) bắt đầu xuất hiện ánh đỏ gạch. Tại cực dương (Anode) xuất hiện các bọt khí li ti không màu.',
        en: 'Current registers on ammeter. Cathode develops a subtle reddish gleam. Anode starts evolving tiny gas bubbles.',
      },
      explanation: {
        vi: 'Thế khử Cu²⁺/Cu (+0.34V) cao hơn H₂O (-0.83V) nên ion Cu²⁺ bị khử trước tại Cathode. Tại Anode, H₂O bị oxi hóa trước SO₄²⁻ sinh khí O₂.',
        en: 'Higher reduction potential of Cu²⁺/Cu (+0.34V) favors Cu²⁺ reduction over water at cathode. Water oxidizes at anode into O₂.',
      },
    },
    {
      stageId: 'copper_thickening',
      thresholdCondition: '10s < t <= 60s',
      title: { vi: 'Lớp đồng bám dày & Màu xanh nhạt dần', en: 'Copper Deposition & Fading Blue' },
      observation: {
        vi: 'Thanh Cathode được phủ một lớp đồng kim loại màu đỏ gạch rõ rệt và dày dần. Cực Anode sủi bọt khí O₂ liên tục nổi lên mặt nước. Màu xanh của dung dịch nhạt màu thấy rõ.',
        en: 'Cathode is coated with a distinct, thickening reddish-brown copper layer. Vigorous stream of O₂ bubbles. Blue solution visibly pales.',
      },
      explanation: {
        vi: 'Khối lượng đồng bám tuân theo định luật Faraday: m = (A·I·t)/(n·F) = (64·I·t)/(2·96500). Số mol Cu²⁺ trong dung dịch giảm làm cường độ hấp thụ ánh sáng giảm.',
        en: 'Mass deposited follows Faraday’s Law: m = (A·I·t)/(n·F). Decreasing Cu²⁺ concentration lowers blue color intensity.',
      },
    },
    {
      stageId: 'completed',
      thresholdCondition: 't > 60s hoặc Cu²⁺ cạn kiệt',
      title: { vi: 'Hoàn thành điện phân', en: 'Electrolysis End Phase' },
      observation: {
        vi: 'Dung dịch gần như không màu trong suốt, pH giảm sâu (tính axit mạnh do sinh H₂SO₄). Cực âm phủ kín lớp đồng óng ánh.',
        en: 'Solution becomes virtually colorless and strongly acidic (H₂SO₄ formed). Cathode is solidly plated with lustrous copper.',
      },
      explanation: {
        vi: 'Toàn bộ ion Cu²⁺ đã chuyển thành kim loại Cu bám vào cathode. Trong dung dịch còn lại acid H₂SO₄.',
        en: 'Virtually all Cu²⁺ ions are reduced to copper metal. The remaining bath is dilute sulfuric acid H₂SO₄.',
      },
    },
  ],
  instructions: [
    {
      step: 1,
      title: { vi: 'Rót dung dịch CuSO₄ vào bình điện phân', en: 'Pour CuSO₄ into Cell' },
      action: { vi: 'Rót khoảng 100 mL dung dịch CuSO₄ 0.5 M màu xanh lam vào cốc hoặc bình điện phân chữ U.', en: 'Pour 100 mL of 0.5 M blue CuSO₄ solution into electrolysis cell.' },
      detail: { vi: 'Dung dịch chứa cation Cu²⁺ và anion SO₄²⁻ tự do dẫn điện trong nước.', en: 'Aqueous solution contains free conducting Cu²⁺ and SO₄²⁻ ions.' },
    },
    {
      step: 2,
      title: { vi: 'Lắp điện cực trơ than chì', en: 'Insert Inert Graphite Electrodes' },
      action: { vi: 'Nhúng hai thanh than chì (graphite) sạch ngập khoảng 2/3 vào dung dịch, cách nhau khoảng 3 - 5 cm.', en: 'Immerse two clean graphite rods ~2/3 into solution, separated by 3-5 cm.' },
      detail: { vi: 'Cực than chì trơ không tham gia phản ứng điện hóa, chỉ đóng vai trò truyền dẫn electron.', en: 'Inert graphite does not dissolve, acting purely as electron conductor.' },
    },
    {
      step: 3,
      title: { vi: 'Nối nguồn điện một chiều DC và bật công tắc', en: 'Connect DC Power Supply & Turn On' },
      action: { vi: 'Nối cực âm của nguồn điện với Cathode, cực dương với Anode. Chỉnh dòng điện I = 1.5 - 2.0 A và bật công tắc.', en: 'Connect negative terminal to Cathode, positive to Anode. Set current to 1.5 - 2.0 A and turn on power.' },
      detail: { vi: 'Cathode (-) hút cation Cu²⁺ đến nhận 2e; Anode (+) là nơi nước bị oxi hóa giải phóng khí O₂.', en: 'Cathode (-) reduces Cu²⁺ to Cu; Anode (+) oxidizes water into O₂ gas.' },
    },
    {
      step: 4,
      title: { vi: 'Quan sát lớp đồng bám và khí O₂ thoát ra', en: 'Observe Copper Coating & O₂ Bubbles' },
      action: { vi: 'Quan sát lớp kim loại đồng màu đỏ gạch bám dày dần vào thanh Cathode, khí O₂ sủi bọt tại Anode và dung dịch nhạt màu dần.', en: 'Watch reddish copper metal coat the cathode, O₂ gas bubble at anode, and blue liquid pale.' },
      detail: { vi: 'Khối lượng đồng bám tuân theo định luật Faraday: m = (A·I·t) / (n·F).', en: 'Deposited copper mass precisely obeys Faraday’s Law: m = (A·I·t)/(n·F).' },
    },
  ],
  precautions: [
    {
      type: 'safety',
      title: { vi: 'An toàn nguồn điện một chiều', en: 'Electrical Safety Precautions' },
      content: { vi: 'Luôn ngắt nguồn điện trước khi tháo lắp, chỉnh sửa điện cực hoặc đổ dung dịch ra ngoài để tránh nguy cơ đoản mạch hoặc giật điện.', en: 'Always switch off power before adjusting electrodes to prevent short-circuits or shocks.' },
    },
    {
      type: 'technique',
      title: { vi: 'Đánh sạch bề mặt điện cực', en: 'Clean Electrode Surfaces' },
      content: { vi: 'Dùng giấy ráp mịn đánh sạch bề mặt thanh than chì trước khi bắt đầu để lớp kim loại đồng bám mịn, chắc và đồng đều.', en: 'Lightly polish graphite rods with sandpaper for uniform and adherent copper plating.' },
    },
    {
      type: 'misconception',
      title: { vi: 'Quy ước dấu điện cực trong điện phân', en: 'Electrolysis Electrode Polarity' },
      content: { vi: 'Trong bình điện phân: Cathode nối cực âm (-), nơi xảy ra quá trình khử Cu²⁺ + 2e ⟶ Cu; Anode nối cực dương (+), nơi xảy ra quá trình oxi hóa 2H₂O ⟶ O₂ + 4H⁺ + 4e.', en: 'In electrolysis: Cathode is negative (-) (reduction), Anode is positive (+) (oxidation).' },
    },
  ],
};
