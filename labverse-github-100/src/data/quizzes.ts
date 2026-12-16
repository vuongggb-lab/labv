// src/data/quizzes.ts
import { QuizQuestion } from '../types';

export const quizBank: QuizQuestion[] = [
  // --- CHỦ ĐỀ CHUẨN ĐỘ AXIT - BAZƠ ---
  {
    id: 'q_titr_1',
    topicId: 'titration',
    experimentId: 'titration',
    difficulty: 'easy',
    question: {
      vi: 'Trong phép chuẩn độ dung dịch HCl bằng dung dịch chuẩn NaOH, thời điểm kết thúc chuẩn độ được nhận biết khi dung dịch có màu gì?',
      en: 'In titrating HCl with standard NaOH solution, what color signifies the endpoint using phenolphthalein?',
    },
    options: [
      { vi: 'Không màu chuyển sang màu hồng nhạt bền vững', en: 'Colorless turns into faint permanent pink' },
      { vi: 'Màu hồng chuyển sang không màu', en: 'Pink turns into colorless' },
      { vi: 'Màu vàng chuyển sang màu đỏ gạch', en: 'Yellow turns into brick red' },
      { vi: 'Màu xanh lam chuyển sang màu tím sẫm', en: 'Blue turns into dark purple' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Phenolphthalein không màu trong môi trường axit (pH < 8.2). Khi vừa qua điểm tương đương một lượng cực nhỏ OH⁻ dư, pH tăng lên khoảng 8.3 làm dung dịch chuyển sang màu hồng nhạt.',
      en: 'Phenolphthalein is colorless in acid (pH < 8.2). Right past equivalence point, slight excess OH⁻ raises pH to ~8.3, giving faint pink.',
    },
    socraticHint: {
      vi: 'Hãy nhớ lại khoảng đổi màu của chỉ thị phenolphthalein trong môi trường axit và bazơ.',
      en: 'Recall the transition pH range of phenolphthalein between acid and base.',
    },
  },
  {
    id: 'q_titr_2',
    topicId: 'titration',
    experimentId: 'titration',
    difficulty: 'medium',
    question: {
      vi: 'Chuẩn độ 25.0 mL dung dịch HCl 0.1 M bằng dung dịch NaOH 0.1 M. Khi đã nhỏ 25.0 mL NaOH vào bình tam giác, pH lý thuyết của dung dịch thu được bằng bao nhiêu?',
      en: 'Titrating 25.0 mL of 0.1 M HCl with 0.1 M NaOH. At precisely 25.0 mL NaOH added, what is the theoretical pH?',
    },
    options: [
      { vi: 'pH = 1.0', en: 'pH = 1.0' },
      { vi: 'pH = 7.0', en: 'pH = 7.0' },
      { vi: 'pH = 8.3', en: 'pH = 8.3' },
      { vi: 'pH = 13.0', en: 'pH = 13.0' },
    ],
    correctIndex: 1,
    explanation: {
      vi: 'Tại điểm tương đương chính xác, n(NaOH) = n(HCl) = 0.0025 mol. Phản ứng tạo muối NaCl trung tính không bị thủy phân, nước có pH = 7.0 (ở 25°C).',
      en: 'At the exact equivalence point, n(NaOH) = n(HCl). Neutral NaCl salt does not hydrolyze, resulting in neutral pH = 7.0.',
    },
    socraticHint: {
      vi: 'Muối NaCl tạo thành từ axit mạnh và bazơ mạnh có làm biến đổi pH của nước hay không?',
      en: 'Does NaCl formed from strong acid and strong base alter the neutral water pH?',
    },
  },
  {
    id: 'q_titr_3',
    topicId: 'titration',
    experimentId: 'titration',
    difficulty: 'hard',
    question: {
      vi: 'Nếu học sinh nhỏ lỡ tay làm thể tích NaOH thêm vào là 26.0 mL (dư 1.0 mL), nồng độ OH⁻ dư trong bình có thể tích 51.0 mL xấp xỉ bằng bao nhiêu?',
      en: 'If a student over-titrates adding 26.0 mL NaOH (1.0 mL excess), what is the approximate excess [OH⁻] in the 51.0 mL total volume?',
    },
    options: [
      { vi: '≈ 1.96 × 10⁻³ M (pH ≈ 11.29)', en: '≈ 1.96 × 10⁻³ M (pH ≈ 11.29)' },
      { vi: '≈ 0.1 M (pH = 13.0)', en: '≈ 0.1 M (pH = 13.0)' },
      { vi: '≈ 1.0 × 10⁻⁷ M (pH = 7.0)', en: '≈ 1.0 × 10⁻⁷ M (pH = 7.0)' },
      { vi: '≈ 5.0 × 10⁻² M (pH = 12.7)', en: '≈ 5.0 × 10⁻² M (pH = 12.7)' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'n(OH⁻ dư) = 1.0 mL × 0.1 M = 0.0001 mol. V_total = 25 + 26 = 51 mL = 0.051 L. [OH⁻] = 0.0001 / 0.051 ≈ 1.96 × 10⁻³ M. pOH = -log(1.96e-3) ≈ 2.71 => pH ≈ 11.29.',
      en: 'n(excess OH⁻) = 1.0 mL × 0.1 M = 0.0001 mol. Total volume = 51 mL. [OH⁻] = 0.0001 / 0.051 ≈ 1.96 × 10⁻³ M, yielding pH ≈ 11.29.',
    },
    socraticHint: {
      vi: 'Hãy tính số mol OH⁻ dư sau khi đã trung hòa hết 25 mL HCl, rồi chia cho tổng thể tích của cả hai dung dịch.',
      en: 'Calculate moles of unneutralized OH⁻, then divide by total combined liquid volume.',
    },
  },

  // --- CHỦ ĐỀ KIM LOẠI KIỀM NA + H2O ---
  {
    id: 'q_na_1',
    topicId: 'alkali',
    experimentId: 'sodium-water',
    difficulty: 'easy',
    question: {
      vi: 'Vì sao mẩu Natri khi thả vào nước lại tự động vo tròn thành một viên bi bạc lướt trên mặt nước?',
      en: 'Why does sodium spontaneously melt into a spherical silver bead darting on water?',
    },
    options: [
      { vi: 'Do phản ứng tỏa nhiệt mạnh làm nóng chảy Na (t°nc = 97.8°C) và khí H₂ đẩy phản lực', en: 'Exothermic heat melts Na (mp = 97.8°C) and escaping H₂ provides thrust' },
      { vi: 'Do nước có sức căng bề mặt ép dẹt Natri', en: 'Surface tension flattens sodium' },
      { vi: 'Do Natri nặng hơn nước và chìm xuống đáy phản ứng', en: 'Sodium is heavier than water and sinks' },
      { vi: 'Do Natri bị oxi hóa thành khí màu nâu đỏ', en: 'Sodium oxidizes into brown gas' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Khối lượng riêng của Na (0.97 g/cm³) nhẹ hơn nước nên nổi. Phản ứng tỏa nhiệt lớn làm nóng chảy mẩu kim loại kiềm, sức căng bề mặt kim loại lỏng kéo nó thành hình cầu, và tia khí H₂ đẩy nó chuyển động.',
      en: 'Density of Na (0.97 g/cm³) is lower than water so it floats. High reaction enthalpy melts Na into a sphere with H₂ jet propulsion.',
    },
    socraticHint: {
      vi: 'Hãy so sánh nhiệt độ nóng chảy của Natri với nhiệt độ sinh ra từ phản ứng hóa học tỏa nhiệt.',
      en: 'Compare sodium’s low melting point with the heat emitted by the reaction.',
    },
  },
  {
    id: 'q_na_2',
    topicId: 'alkali',
    experimentId: 'sodium-water',
    difficulty: 'medium',
    question: {
      vi: 'Trong phản ứng: 2Na + 2H₂O → 2NaOH + H₂↑, chất nào đóng vai trò là chất oxi hóa?',
      en: 'In the reaction: 2Na + 2H₂O → 2NaOH + H₂↑, which species acts as the oxidizing agent?',
    },
    options: [
      { vi: 'H₂O (nguyên tử H⁺ nhận electron giảm số oxi hóa từ +1 xuống 0)', en: 'H₂O (H⁺ gains electrons, reducing from +1 to 0)' },
      { vi: 'Na (nhường electron tăng số oxi hóa từ 0 lên +1)', en: 'Na (loses electrons, oxidizing from 0 to +1)' },
      { vi: 'NaOH', en: 'NaOH' },
      { vi: 'H₂', en: 'H₂' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Chất oxi hóa là chất nhận e và có số oxi hóa giảm sau phản ứng: 2H⁺ (+1) + 2e → H₂ (0) trong phân tử H₂O.',
      en: 'The oxidizing agent gains electrons: 2H⁺ (+1) + 2e → H₂ (0) in H₂O.',
    },
    socraticHint: {
      vi: 'Ghi nhớ câu khẩu quyết: "Khử cho - O nhận". Hãy xác định số oxi hóa của từng nguyên tố trước và sau phản ứng.',
      en: 'Remember OIL RIG: Oxidation is Loss, Reduction is Gain. Track oxidation states before and after.',
    },
  },

  // --- CHỦ ĐỀ ĐIỆN PHÂN DUNG DỊCH CUSO4 ---
  {
    id: 'q_elec_1',
    topicId: 'electrolysis',
    experimentId: 'electrolysis',
    difficulty: 'easy',
    question: {
      vi: 'Trong bình điện phân dung dịch CuSO₄ với điện cực trơ than chì, tại Cathode (cực âm) xảy ra quá trình nào?',
      en: 'In electrolysis of CuSO₄ solution with inert electrodes, what process occurs at the cathode (-)?',
    },
    options: [
      { vi: 'Quá trình khử ion Cu²⁺ thành kim loại Cu: Cu²⁺ + 2e → Cu↓', en: 'Reduction of Cu²⁺ to copper metal: Cu²⁺ + 2e → Cu↓' },
      { vi: 'Quá trình oxi hóa H₂O thành khí O₂', en: 'Oxidation of H₂O to O₂ gas' },
      { vi: 'Quá trình oxi hóa ion SO₄²⁻', en: 'Oxidation of SO₄²⁻ ions' },
      { vi: 'Quá trình hòa tan điện cực than chì', en: 'Dissolution of graphite electrode' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Cathode hút cation (Cu²⁺). Tại cực âm luôn xảy ra quá trình khử: Cu²⁺ + 2e → Cu (đồng kim loại màu đỏ gạch bám vào điện cực).',
      en: 'Cathode attracts cations. Reduction always occurs at the cathode: Cu²⁺ + 2e → Cu metal layer.',
    },
    socraticHint: {
      vi: 'Cực âm hút ion mang điện tích dương nào, và electron từ nguồn điện sẽ được cấp cho ion nào?',
      en: 'Which positive ion migrates to the negative electrode to gain electrons?',
    },
  },
  {
    id: 'q_elec_2',
    topicId: 'electrolysis',
    experimentId: 'electrolysis',
    difficulty: 'hard',
    question: {
      vi: 'Điện phân dung dịch chứa CuSO₄ với dòng điện không đổi I = 2.0 A trong thời gian 965 giây. Biết A(Cu) = 64, hằng số Faraday F = 96500 C/mol. Khối lượng Cu bám vào cathode là:',
      en: 'Electrolyzing CuSO₄ with steady 2.0 A current for 965 seconds (A_Cu = 64, F = 96500 C/mol). The mass of Cu deposited on cathode is:',
    },
    options: [
      { vi: '0.64 gam', en: '0.64 grams' },
      { vi: '1.28 gam', en: '1.28 grams' },
      { vi: '0.32 gam', en: '0.32 grams' },
      { vi: '6.40 gam', en: '6.40 grams' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Áp dụng định luật Faraday: m = (A·I·t) / (n·F) = (64 × 2.0 × 965) / (2 × 96500) = 123520 / 193000 = 0.64 gam.',
      en: "By Faraday's law: m = (A·I·t)/(n·F) = (64 × 2 × 965)/(2 × 96500) = 0.64 grams.",
    },
    socraticHint: {
      vi: 'Công thức định luật Faraday: m = (A × I × t) / (n × F), với n là số electron trao đổi của Cu²⁺ (n = 2).',
      en: 'Recall m = (A × I × t) / (n × F), where n = 2 for Cu²⁺ ion.',
    },
  },

  // --- CHỦ ĐỀ THPT: TỐC ĐỘ PHẢN ỨNG (LỚP 10) ---
  {
    id: 'q_thpt_rate_1',
    topicId: 'reaction-rate',
    experimentId: 'thpt_speed_thiosulfate',
    difficulty: 'medium',
    question: {
      vi: 'Trong thí nghiệm khảo sát ảnh hưởng của nồng độ đến tốc độ phản ứng giữa Na₂S₂O₃ và H₂SO₄, dấu thập (+) dưới đáy bình bị che khuất là do sự xuất hiện của chất nào?',
      en: 'In studying the effect of concentration on the rate of reaction between Na₂S₂O₃ and H₂SO₄, what substance causes the cross mark at the bottom to disappear?',
    },
    options: [
      { vi: 'Lưu huỳnh (S) sinh ra dạng hạt keo mịn lơ lửng làm dung dịch hóa đục', en: 'Colloidal sulfur (S) particles suspended in liquid causing turbidity' },
      { vi: 'Khí SO₂ thoát ra làm mờ thủy tinh', en: 'SO₂ gas escaping causing fogged glass' },
      { vi: 'Muối Na₂SO₄ kết tinh màu trắng', en: 'Na₂SO₄ salt precipitating in white crystals' },
      { vi: 'Nước tạo thành làm loãng dung dịch', en: 'Water formed dilutes the mixture' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Phản ứng: Na₂S₂O₃ + H₂SO₄ → Na₂SO₄ + S↓ (vàng nhạt keo) + SO₂↑ + H₂O. Các hạt lưu huỳnh phân tán siêu nhỏ tán xạ ánh sáng khiến dung dịch mờ đục dần cho đến khi che lấp hoàn toàn dấu thập.',
      en: 'Reaction: Na₂S₂O₃ + H₂SO₄ → Na₂SO₄ + S↓ + SO₂↑ + H₂O. Tiny suspended colloidal sulfur particles scatter light, rendering solution turbid.',
    },
    socraticHint: {
      vi: 'Chất kết tủa nào là đơn chất phi kim có màu vàng được giải phóng trong phản ứng phân hủy thiosunfat trong môi trường axit?',
      en: 'Which yellow non-metal precipitate is liberated when thiosulfate decomposes in acid?',
    },
  },

  // --- CHỦ ĐỀ THPT: HỢP CHẤT HỮU CƠ & PHỨC CHẤT (LỚP 11 & 12) ---
  {
    id: 'q_thpt_polyol_1',
    topicId: 'polyalcohol-complex',
    experimentId: 'thpt_polyalcohol_glycerol',
    difficulty: 'medium',
    question: {
      vi: 'Thuốc thử đặc trưng nào dùng để phân biệt dung dịch glycerol (propan-1,2,3-triol) với ethanol (rượu etylic)?',
      en: 'Which characteristic reagent distinguishes glycerol (propan-1,2,3-triol) from ethanol?',
    },
    options: [
      { vi: 'Cu(OH)₂ ở nhiệt độ thường (Glycerol hòa tan tạo phức xanh lam thẫm, ethanol không phản ứng)', en: 'Cu(OH)₂ at room temp (Glycerol dissolves Cu(OH)₂ to form deep blue complex, ethanol does not)' },
      { vi: 'Dung dịch AgNO₃ trong NH₃ đun nóng', en: 'AgNO₃ in NH₃ with heat' },
      { vi: 'Kim loại Natri', en: 'Sodium metal' },
      { vi: 'Quỳ tím', en: 'Litmus paper' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Các polyalcohol có ít nhất hai nhóm -OH kề nhau (vicinal diols/polyols như glycerol, ethylen glycol) có khả năng hòa tan kết tủa Cu(OH)₂ ở nhiệt độ thường tạo phức chelate màu xanh lam thẫm đặc trưng: 2C₃H₅(OH)₃ + Cu(OH)₂ → [C₃H₅(OH)₂O]₂Cu + 2H₂O.',
      en: 'Polyols with adjacent -OH groups dissolve Cu(OH)₂ at ambient temperature to form soluble deep blue chelate complexes.',
    },
    socraticHint: {
      vi: 'Hãy nghĩ tới tính chất tạo phức chelate đặc trưng của các phân tử có từ 2 nhóm -OH gắn vào 2 nguyên tử cacbon cạnh nhau.',
      en: 'Think of chelation by compounds possessing adjacent hydroxyl (-OH) groups.',
    },
  },
  {
    id: 'q_thpt_glucose_1',
    topicId: 'carbohydrate',
    experimentId: 'thpt_glucose_cuoh2_heat',
    difficulty: 'hard',
    question: {
      vi: 'Khi đun nóng dung dịch glucose với Cu(OH)₂ trong môi trường kiềm (hoặc thuốc thử Fehling), xuất hiện hiện tượng gì?',
      en: 'When heating a glucose solution with Cu(OH)₂ in alkaline medium, what phenomenon is observed?',
    },
    options: [
      { vi: 'Tạo kết tủa màu đỏ gạch của đồng(I) oxide (Cu₂O)', en: 'Formation of brick-red precipitate of copper(I) oxide (Cu₂O)' },
      { vi: 'Tạo lớp gương bạc sáng bóng bám vào thành ống nghiệm', en: 'Formation of a shiny silver mirror coating' },
      { vi: 'Dung dịch chuyển sang màu tím hoa cà', en: 'Solution turns to violet color' },
      { vi: 'Sinh ra khí không màu làm dập tắt que đóm', en: 'Liberation of colorless gas extinguishing flame' },
    ],
    correctIndex: 0,
    explanation: {
      vi: 'Ở nhiệt độ phòng, glucose hòa tan Cu(OH)₂ tạo dung dịch phức xanh lam thẫm (do tính chất polyol). Khi đun nóng (t° > 65°C), nhóm aldehyde (-CHO) của glucose khử Cu(II) thành Cu(I) tạo kết tủa đỏ gạch Cu₂O: CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH → CH₂OH(CHOH)₄COONa + Cu₂O↓ (đỏ gạch) + 3H₂O.',
      en: 'At room temperature, glucose dissolves Cu(OH)₂ to blue chelate. Upon heating, the aldehyde (-CHO) group reduces Cu(II) to Cu(I), depositing brick-red Cu₂O precipitate.',
    },
    socraticHint: {
      vi: 'Nhóm chức aldehyde (-CHO) trong phân tử glucose có tính khử; Cu(II) bị khử xuống số oxi hóa +1 trong oxide nào?',
      en: 'The aldehyde group in glucose has reducing properties; Cu(II) reduces to +1 state in which oxide?',
    },
  },
];
