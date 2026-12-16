// src/data/experiments/titration.ts
import { ExperimentConfig } from '../../types';

export const titrationExperiment: ExperimentConfig = {
  id: 'titration',
  title: {
    vi: 'Chuẩn độ Axit - Bazơ (NaOH + HCl)',
    en: 'Acid-Base Titration (NaOH + HCl)',
  },
  subtitle: {
    vi: 'Xác định điểm tương đương với chất chỉ thị Phenolphthalein',
    en: 'Determine equivalence point with Phenolphthalein indicator',
  },
  grade: '11',
  curriculumTopic: {
    vi: 'Chủ đề 2: Cân bằng trong dung dịch nước (Hóa học 11 GDPT 2018)',
    en: 'Topic 2: Equilibria in Aqueous Solution (Grade 11 Curriculum)',
  },
  difficulty: 'Intermediate',
  durationMinutes: 15,
  safetyLevel: 'caution',
  safetyWarning: {
    vi: 'NaOH và HCl có tính ăn mòn. Khi thao tác thực tế cần đeo kính bảo hộ và găng tay, tránh để dung dịch bắn vào mắt.',
    en: 'NaOH and HCl are corrosive. Always wear safety goggles and gloves to prevent splashes in real lab.',
  },
  objectives: [
    {
      vi: 'Hiểu nguyên tắc phản ứng trung hòa giữa axit mạnh và bazơ mạnh.',
      en: 'Understand neutralization principle between strong acid and strong base.',
    },
    {
      vi: 'Rèn luyện kỹ năng điều chỉnh tốc độ nhỏ giọt trên khóa burette.',
      en: 'Practice drop rate control using the burette stopcock.',
    },
    {
      vi: 'Xác định chính xác bước nhảy pH và thời điểm dung dịch đổi sang màu hồng nhạt bền.',
      en: 'Detect the pH jump and permanent faint pink endpoint with Phenolphthalein.',
    },
  ],
  equation: {
    raw: 'NaOH + HCl -> NaCl + H2O',
    display: 'NaOH(aq) + HCl(aq) → NaCl(aq) + H₂O(l)',
    ionicNet: 'H⁺(aq) + OH⁻(aq) → H₂O(l)',
    type: {
      vi: 'Phản ứng trung hòa axit - bazơ',
      en: 'Acid-base neutralization reaction',
    },
  },
  tools: [
    {
      id: 'tool_burette',
      name: { vi: 'Burette 50 mL chia vạch', en: '50 mL Graduated Burette' },
      type: 'burette',
      capacity: 50,
      currentVolume: 50,
      description: {
        vi: 'Chứa dung dịch chuẩn NaOH 0.1 M, có khóa điều chỉnh giọt',
        en: 'Contains 0.1 M NaOH titrant with fine stopcock valve',
      },
    },
    {
      id: 'tool_flask',
      name: { vi: 'Bình tam giác (Erlenmeyer) 250 mL', en: '250 mL Erlenmeyer Flask' },
      type: 'flask',
      capacity: 250,
      currentVolume: 25,
      description: {
        vi: 'Chứa 25.0 mL dung dịch HCl 0.1 M và 3 giọt phenolphthalein',
        en: 'Contains 25.0 mL 0.1 M HCl and 3 drops of phenolphthalein',
      },
    },
    {
      id: 'tool_stirrer',
      name: { vi: 'Máy khuấy từ xoay', en: 'Magnetic Stirrer' },
      type: 'stirrer',
      description: {
        vi: 'Tạo dòng xoáy nhẹ trong bình tam giác giúp phản ứng phân tán đều',
        en: 'Creates a gentle vortex to ensure homogeneous solution mixing',
      },
    },
  ],
  reagents: [
    {
      id: 'reagent_naoh',
      formula: 'NaOH',
      name: { vi: 'Natri hiđroxit (0.1 M)', en: 'Sodium Hydroxide (0.1 M)' },
      concentration: '0.1 M',
      state: 'aqueous',
      color: '#e2e8f0',
      description: {
        vi: 'Dung dịch bazơ mạnh chuẩn trong burette',
        en: 'Standard strong base solution in burette',
      },
      hazardIcons: ['corrosive'],
    },
    {
      id: 'reagent_hcl',
      formula: 'HCl',
      name: { vi: 'Axit clohiđric (0.1 M)', en: 'Hydrochloric Acid (0.1 M)' },
      concentration: '0.1 M',
      state: 'aqueous',
      color: '#f8fafc',
      description: {
        vi: 'Dung dịch axit mạnh cần chuẩn độ trong bình tam giác',
        en: 'Target strong acid solution in Erlenmeyer flask',
      },
      hazardIcons: ['corrosive'],
    },
    {
      id: 'reagent_phenolphthalein',
      formula: 'C20H14O4',
      name: { vi: 'Chỉ thị Phenolphthalein', en: 'Phenolphthalein Indicator' },
      state: 'liquid',
      color: '#f43f5e',
      description: {
        vi: 'Không màu trong axit (pH < 8.2), hồng cánh sen trong bazơ (pH > 8.2)',
        en: 'Colorless in acid (pH < 8.2), pink in alkaline (pH > 8.2)',
      },
    },
  ],
  phenomenaStages: [
    {
      stageId: 'initial',
      thresholdCondition: 'V = 0 mL',
      title: { vi: 'Dung dịch axit ban đầu', en: 'Initial Acid Solution' },
      observation: {
        vi: 'Dung dịch trong bình tam giác hoàn toàn trong suốt không màu. pH đo được ≈ 1.0.',
        en: 'Solution in flask is crystal clear and colorless. Measured pH ≈ 1.0.',
      },
      explanation: {
        vi: 'Dung dịch HCl 0.1 M phân li hoàn toàn sinh ion H⁺. Chỉ thị phenolphthalein tồn tại ở dạng phân tử không màu trong môi trường axit.',
        en: '0.1 M HCl completely dissociates to produce H⁺. Phenolphthalein remains colorless in acidic environment.',
      },
    },
    {
      stageId: 'pre_equivalence',
      thresholdCondition: '0 < V < 24.8 mL',
      title: { vi: 'Giai đoạn thêm kiềm', en: 'Pre-Equivalence Titration' },
      observation: {
        vi: 'Mỗi giọt NaOH rơi xuống tạo vệt hồng thoáng qua rồi biến mất ngay khi máy khuấy từ hoạt động. pH tăng chậm từ 1.0 lên khoảng 3.0 - 4.0.',
        en: 'Each NaOH drop creates a brief pink swirl that quickly disperses upon stirring. pH gradually rises to ~3.0 - 4.0.',
      },
      explanation: {
        vi: 'Lượng ion H⁺ vẫn còn dư nhiều trong bình tam giác, ngay lập tức trung hòa lượng OH⁻ vừa nhỏ vào.',
        en: 'Excess H⁺ ions quickly neutralize incoming OH⁻ ions.',
      },
    },
    {
      stageId: 'near_equivalence',
      thresholdCondition: '24.8 <= V < 25.0 mL',
      title: { vi: 'Sát điểm tương đương (Bước nhảy pH)', en: 'Approaching Equivalence Point' },
      observation: {
        vi: 'Vệt hồng tan chậm hơn rất nhiều, cần chỉnh tốc độ nhỏ từng giọt chậm rãi.',
        en: 'Pink swirls take noticeably longer to fade. Slow down to dropwise addition.',
      },
      explanation: {
        vi: 'Nồng độ H⁺ còn lại rất nhỏ, chỉ cần thêm 1 vài giọt OH⁻ nữa là toàn bộ H⁺ sẽ được trung hòa hết.',
        en: 'H⁺ concentration is depleted to trace levels; only a few drops will finish neutralization.',
      },
    },
    {
      stageId: 'endpoint',
      thresholdCondition: '25.0 <= V <= 25.2 mL',
      title: { vi: 'Điểm tương đương - Điểm dừng chuẩn độ', en: 'Equivalence Endpoint Reached' },
      observation: {
        vi: 'Toàn bộ dung dịch trong bình tam giác chuyển sang màu HỒNG NHẠT bền vững trong ít nhất 30 giây! pH nhảy vọt từ ~4 lên ~8.3.',
        en: 'The entire flask turns FAINT PERMANENT PINK lasting >30 seconds! pH abruptly jumps to ~8.3.',
      },
      explanation: {
        vi: 'Lượng NaOH thêm vào vừa đủ để trung hòa hoàn toàn 25.0 mL HCl. Một giọt NaOH dư tiếp theo làm pH vượt ngưỡng 8.2, biến phenolphthalein sang dạng ion mang màu hồng.',
        en: 'NaOH precisely neutralized HCl. A microscopic excess of OH⁻ pushes pH above 8.2, converting phenolphthalein to its pink quinoid ion.',
      },
    },
    {
      stageId: 'overtitrated',
      thresholdCondition: 'V > 25.2 mL',
      title: { vi: 'Chuẩn độ quá điểm tương đương', en: 'Over-Titrated (Excess Base)' },
      observation: {
        vi: 'Dung dịch chuyển sang màu hồng đậm / cánh sen huỳnh quang sẫm. Thể tích NaOH bị dư thừa, kết quả sai số lớn.',
        en: 'Solution turns deep vibrant magenta/fuchsia. Excess NaOH causes significant titration error.',
      },
      explanation: {
        vi: 'Dung dịch chứa nhiều ion OH⁻ tự do dư thừa, pH > 10. Học sinh cần làm lại để canh đúng thời điểm hồng nhạt.',
        en: 'Excess free OH⁻ raises pH above 10. The titration should be repeated to stop at faint pink.',
      },
    },
  ],
  instructions: [
    {
      step: 1,
      title: { vi: 'Chuẩn bị burette dung dịch chuẩn NaOH', en: 'Prepare NaOH Burette' },
      action: { vi: 'Tráng burette bằng nước cất, sau đó tráng lại bằng một lượng nhỏ dung dịch NaOH 0.1 M. Nạp đầy dung dịch NaOH vào burette đến vạch 0.0 mL.', en: 'Rinse burette with distilled water then with 0.1 M NaOH. Fill burette to 0.0 mL mark.' },
      detail: { vi: 'Đảm bảo đuổi hết bọt khí ở đuôi khóa burette trước khi tiến hành chuẩn độ.', en: 'Ensure air bubbles are expelled from the stopcock tip before starting.' },
    },
    {
      step: 2,
      title: { vi: 'Lấy mẫu dung dịch HCl và chỉ thị', en: 'Dispense HCl & Indicator' },
      action: { vi: 'Dùng pipette lấy chính xác 25.0 mL dung dịch HCl 0.1 M cho vào bình tam giác 250 mL. Nhỏ thêm 2 - 3 giọt dung dịch phenolphthalein.', en: 'Use pipette to deliver 25.0 mL 0.1 M HCl into 250 mL flask, then add 2-3 drops of phenolphthalein.' },
      detail: { vi: 'Dung dịch ban đầu trong suốt không màu vì phenolphthalein không màu trong môi trường axit (pH < 8.2).', en: 'Initial solution is colorless because phenolphthalein is uncolored at pH < 8.2.' },
    },
    {
      step: 3,
      title: { vi: 'Mở khóa burette và khuấy đều', en: 'Titrate with Constant Swirling' },
      action: { vi: 'Mở khóa burette cho NaOH chảy vào bình tam giác, tay thuận lắc tròn đều đáy bình hoặc bật máy khuấy từ nhẹ.', en: 'Open stopcock to deliver NaOH into flask while gently swirling or using magnetic stirrer.' },
      detail: { vi: 'Khi gần đạt thể tích 24 mL, điều chỉnh khóa burette nhỏ từng giọt chậm rãi.', en: 'Slow down to dropwise addition as volume approaches 24 mL.' },
    },
    {
      step: 4,
      title: { vi: 'Xác định điểm tương đương', en: 'Detect Equivalence Endpoint' },
      action: { vi: 'Dừng chuẩn độ ngay khi toàn bộ dung dịch chuyển sang màu HỒNG NHẠT bền vững trong ít nhất 30 giây. Đọc thể tích NaOH đã dùng.', en: 'Stop titration immediately when the solution turns faint permanent pink lasting 30 seconds. Read NaOH volume.' },
      detail: { vi: 'Ghi lại thể tích V(NaOH) tại điểm tương đương (lý thuyết là 25.0 mL) để tính toán nồng độ mol.', en: 'Record V(NaOH) at equivalence to calculate exact molarity.' },
    },
  ],
  precautions: [
    {
      type: 'safety',
      title: { vi: 'Hóa chất ăn mòn NaOH và HCl', en: 'Corrosive Chemicals Safety' },
      content: { vi: 'Dung dịch NaOH và HCl đều có tính ăn mòn da và mắt. Bắt buộc đeo kính bảo hộ khi thao tác nạp hóa chất vào burette ở tầm cao mắt.', en: 'NaOH and HCl are corrosive. Safety goggles must be worn when filling burette at eye level.' },
    },
    {
      type: 'technique',
      title: { vi: 'Kỹ thuật dùng nền giấy trắng', en: 'White Background Technique' },
      content: { vi: 'Đặt một tờ giấy trắng sạch dưới đáy bình tam giác để dễ dàng quan sát sự chuyển màu hồng nhạt tinh tế nhất tại điểm tương đương.', en: 'Place a white tile or paper underneath the flask to detect subtle faint pink transitions.' },
    },
    {
      type: 'misconception',
      title: { vi: 'Tránh chuẩn độ quá điểm tương đương', en: 'Avoid Over-Titration' },
      content: { vi: 'Học sinh hay xả dung dịch quá nhanh làm dung dịch chuyển sang màu hồng cánh sen sẫm / tím huỳnh quang (quá điểm tương đương), gây sai số thể tích thừa.', en: 'Avoid rapid addition near the end point that yields dark magenta, causing excessive volume error.' },
    },
  ],
};
