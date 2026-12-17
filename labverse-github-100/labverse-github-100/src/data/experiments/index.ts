// src/data/experiments/index.ts
import { ExperimentConfig } from '../../types';
import { thptExperiments } from './thptExperiments';
import { extraCurriculumExperiments } from './curriculumExperiments';

// Advanced University Labs for Premium Edition
export const universityEdtaExperiment: ExperimentConfig = {
  id: 'edta-complexometry',
  title: {
    vi: 'Chuẩn Độ Tạo Phức EDTA (Xác định độ cứng của nước)',
    en: 'EDTA Complexometric Titration (Water Hardness)',
  },
  subtitle: {
    vi: 'Chuẩn độ tạo phức ion Ca²⁺, Mg²⁺ với chỉ thị Eriochrome Black T (Bản Pro)',
    en: 'Complexometric assay of Ca²⁺/Mg²⁺ with Eriochrome Black T indicator (Pro)',
  },
  grade: 'University',
  curriculumTopic: {
    vi: 'Hóa Phân Tích Định Lượng (Đại học)',
    en: 'Quantitative Analytical Chemistry (University)',
  },
  difficulty: 'Advanced',
  durationMinutes: 30,
  isPremium: true,
  safetyLevel: 'safe',
  objectives: [
    {
      vi: 'Xác định nồng độ tổng ion Ca²⁺ và Mg²⁺ trong mẫu nước sinh hoạt.',
      en: 'Determine total hardness by titrating Ca²⁺ and Mg²⁺ with standard EDTA.',
    },
  ],
  equation: {
    raw: 'Ca2+ + H2Y2- -> CaY2- + 2H+',
    display: 'Ca²⁺(aq) + [H₂Y]²⁻(aq) ⇌ [CaY]²⁻(aq) + 2H⁺(aq)',
    type: { vi: 'Phản ứng tạo phức chelate', en: 'Chelate complex formation' },
  },
  tools: [],
  reagents: [],
  phenomenaStages: [],
  instructions: [
    {
      step: 1,
      title: { vi: 'Lấy mẫu nước và thêm đệm pH 10', en: 'Water Sample & pH 10 Buffer' },
      action: { vi: 'Hút 50.0 mL mẫu nước cần xác định độ cứng vào bình tam giác 250 mL, thêm 2 mL dung dịch đệm ammonia (pH = 10).', en: 'Pipette 50.0 mL water sample into flask and add 2 mL NH₃/NH₄Cl buffer (pH 10).' },
      detail: { vi: 'Dung dịch đệm duy trì pH = 10 để phức chất giữa ion kim loại và EDTA đạt độ bền tối ưu.', en: 'Buffer ensures pH 10 where metal-EDTA complexes achieve optimum stability.' },
    },
    {
      step: 2,
      title: { vi: 'Thêm chất chỉ thị Eriochrome Black T (NET)', en: 'Add Eriochrome Black T Indicator' },
      action: { vi: 'Thêm một lượng nhỏ chỉ thị Eriochrome Black T (hỗn hợp bột với NaCl hoặc dung dịch). Dung dịch có màu đỏ nho.', en: 'Add a small scoop of Eriochrome Black T indicator. Solution turns wine-red.' },
      detail: { vi: 'Chỉ thị tạo phức kém bền với ion Mg²⁺ sinh ra màu đỏ nho đặc trưng.', en: 'Indicator complexes with Mg²⁺ giving characteristic wine-red hue.' },
    },
    {
      step: 3,
      title: { vi: 'Chuẩn độ bằng dung dịch chuẩn Na₂EDTA', en: 'Titrate with Standard Na₂EDTA' },
      action: { vi: 'Nạp Na₂EDTA 0.01 M vào burette, nhỏ từ từ vào bình tam giác vừa nhỏ vừa lắc đều liên tục.', en: 'Fill burette with 0.01 M Na₂EDTA and titrate dropwise with constant swirling.' },
      detail: { vi: 'EDTA lần lượt chiếm chỗ và tạo phức chelate siêu bền với Ca²⁺ trước, sau đó đến Mg²⁺.', en: 'EDTA selectively chelates Ca²⁺ first, then displaces indicator from Mg²⁺.' },
    },
    {
      step: 4,
      title: { vi: 'Xác định điểm dừng đổi màu xanh lam thuần khiết', en: 'Detect Pure Blue Endpoint' },
      action: { vi: 'Dừng chuẩn độ ngay khi màu đỏ nho biến mất hoàn toàn, dung dịch chuyển sang màu XANH LAM DƯƠNG thuần khiết.', en: 'Stop titration when wine-red color vanishes, turning pure sky blue.' },
      detail: { vi: 'Chỉ thị NET được giải phóng ở dạng tự do [HIn²⁻] mang màu xanh lam đặc trưng.', en: 'Free uncomplexed indicator exists as blue [HIn²⁻] at pH 10.' },
    },
  ],
  precautions: [
    {
      type: 'safety',
      title: { vi: 'Mùi ammonia trong đệm pH 10', en: 'Ammonia Odor Caution' },
      content: { vi: 'Dung dịch đệm ammonia bốc mùi cay xốc; thao tác đóng mở nắp nhanh chóng hoặc làm việc dưới tủ hút.', en: 'Ammonium buffer emits pungent fumes; handle promptly or under fume hoods.' },
    },
    {
      type: 'technique',
      title: { vi: 'Không cho quá nhiều chất chỉ thị', en: 'Do Not Overdose Indicator' },
      content: { vi: 'Chỉ dùng một lượng cực nhỏ chất chỉ thị NET (chỉ vừa đủ nhìn thấy màu đỏ nho nhạt); nếu cho quá nhiều chỉ thị, điểm chuyển màu sẽ bị mờ và chậm đổi màu.', en: 'Use minimal indicator amount; excess indicator blurs the color transition.' },
    },
    {
      type: 'misconception',
      title: { vi: 'Phân biệt màu tím và màu xanh lam kết thúc', en: 'Distinguish Violet from Blue' },
      content: { vi: 'Nhiều sinh viên dừng chuẩn độ khi dung dịch mới chuyển sang màu tím hoa cà (vẫn còn ion kim loại chưa tạo phức hết); phải nhỏ thêm từng giọt cho đến khi đổi sang màu XANH LAM thuần khiết hoàn toàn.', en: 'Do not stop at violet transition state; titrate until complete pure blue is achieved.' },
    },
  ],
};

export const titrationExperiment: ExperimentConfig = {
  id: 'titration',
  title: {
    vi: 'Chuẩn độ Acid - Base (NaOH + HCl)',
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
      vi: 'Hiểu nguyên tắc phản ứng trung hòa giữa acid mạnh và base mạnh.',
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
      vi: 'Phản ứng trung hòa acid - base',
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
      name: { vi: 'Sodium hydroxide (0.1 M)', en: 'Sodium Hydroxide (0.1 M)' },
      concentration: '0.1 M',
      state: 'aqueous',
      color: '#e2e8f0',
      description: {
        vi: 'Dung dịch base mạnh chuẩn trong burette',
        en: 'Standard strong base solution in burette',
      },
      hazardIcons: ['corrosive'],
    },
    {
      id: 'reagent_hcl',
      formula: 'HCl',
      name: { vi: 'Hydrochloric acid (0.1 M)', en: 'Hydrochloric Acid (0.1 M)' },
      concentration: '0.1 M',
      state: 'aqueous',
      color: '#f8fafc',
      description: {
        vi: 'Dung dịch acid mạnh cần chuẩn độ trong bình tam giác',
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
        vi: 'Không màu trong acid (pH < 8.2), hồng cánh sen trong base (pH > 8.2)',
        en: 'Colorless in acid (pH < 8.2), pink in alkaline (pH > 8.2)',
      },
    },
  ],
  phenomenaStages: [
    {
      stageId: 'initial',
      thresholdCondition: 'V = 0 mL',
      title: { vi: 'Dung dịch acid ban đầu', en: 'Initial Acid Solution' },
      observation: {
        vi: 'Dung dịch trong bình tam giác hoàn toàn trong suốt không màu. pH đo được ≈ 1.0.',
        en: 'Solution in flask is crystal clear and colorless. Measured pH ≈ 1.0.',
      },
      explanation: {
        vi: 'Dung dịch HCl 0.1 M phân li hoàn toàn sinh ion H⁺. Chỉ thị phenolphthalein tồn tại ở dạng phân tử không màu trong môi trường acid.',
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
      detail: { vi: 'Dung dịch ban đầu trong suốt không màu vì phenolphthalein không màu trong môi trường acid (pH < 8.2).', en: 'Initial solution is colorless because phenolphthalein is uncolored at pH < 8.2.' },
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

export const sodiumWaterExperiment: ExperimentConfig = {
  id: 'sodium-water',
  title: {
    vi: 'Kim Loại Kiềm + Nước (Na + H₂O)',
    en: 'Alpotassium Metal + Water (Na + H₂O)',
  },
  subtitle: {
    vi: 'Quan sát Na nóng chảy vo tròn, sủi bọt khí H₂ và vệt đổi màu phenolphthalein',
    en: 'Observe molten Na darting across water, H₂ fizzing & pink phenolphthalein trail',
  },
  grade: '12',
  curriculumTopic: {
    vi: 'Chủ đề: Nguyên tố nhóm IA (Kim loại kiềm - Hóa học 12 GDPT 2018)',
    en: 'Topic: Group IA Elements (Alpotassium Metals - Grade 12 Curriculum)',
  },
  difficulty: 'Basic',
  durationMinutes: 10,
  safetyLevel: 'danger',
  safetyWarning: {
    vi: 'NGUY HIỂM CAO: Phản ứng tỏa nhiệt dữ dội (ΔH = -368.4 kJ/mol). Tuyệt đối chỉ dùng mẩu Sodium nhỏ bằng hạt đậu xanh. Mẩu Na lớn sẽ gây nổ văng mảnh kim loại nóng chảy và bốc cháy ngọn lửa màu vàng chói!',
    en: 'HIGH HAZARD: Highly exothermic (ΔH = -368.4 kJ/mol). In real labs, only use a pea-sized sodium piece. Large pieces explode and spray molten sodium with blinding yellow flames!',
  },
  objectives: [
    {
      vi: 'Quan sát tính khử cực mạnh và nhiệt độ nóng chảy thấp (97.8°C) của kim loại kiềm Sodium.',
      en: 'Demonstrate extremely strong reducing property and low melting point (97.8°C) of Sodium.',
    },
    {
      vi: 'Giải thích hiện tượng viên bi Na tự vo tròn và lướt nhanh trên mặt nước do phản lực khí H₂.',
      en: 'Explain why sodium forms a spherical bead darting on water driven by H₂ gas propulsion.',
    },
    {
      vi: 'Nhận biết môi trường base (NaOH) tạo thành làm phenolphthalein hóa hồng rực rỡ.',
      en: 'Observe pink phenolphthalein trail revealing alkaline NaOH solution formation.',
    },
  ],
  equation: {
    raw: '2Na + 2H2O -> 2NaOH + H2',
    display: '2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑  (ΔH < 0)',
    ionicNet: '2Na + 2H₂O → 2Na⁺ + 2OH⁻ + H₂↑',
    type: {
      vi: 'Phản ứng oxi hóa - khử tỏa nhiệt mạnh',
      en: 'Strongly exothermic redox reaction',
    },
  },
  tools: [
    {
      id: 'tool_beaker',
      name: { vi: 'Cốc thủy tinh chịu nhiệt 500 mL', en: '500 mL Borosilicate Beaker' },
      type: 'beaker',
      capacity: 500,
      currentVolume: 250,
      description: {
        vi: 'Chứa 250 mL nước cất và vài giọt chỉ thị phenolphthalein',
        en: 'Contains 250 mL distilled water and a few drops of phenolphthalein',
      },
    },
    {
      id: 'tool_tweezers',
      name: { vi: 'Kẹp gắp kim loại & dao cắt', en: 'Forceps & Chemical Scalpel' },
      type: 'tweezers',
      description: {
        vi: 'Dùng để gắp mẩu Sodium thấm khô dầu khoáng và thả vào cốc',
        en: 'Used to handle sodium piece, blot off mineral oil and drop into water',
      },
    },
    {
      id: 'tool_shield',
      name: { vi: 'Tấm kính chắn bảo hộ', en: 'Acrylic Safety Shield' },
      type: 'flask',
      description: {
        vi: 'Bảo vệ người làm thí nghiệm khỏi nguy cơ giọt dung dịch kiềm bắn ra',
        en: 'Protects user against potential alpotassium splashes',
      },
    },
  ],
  reagents: [
    {
      id: 'reagent_sodium',
      formula: 'Na',
      name: { vi: 'Sodium kim loại (ngâm dầu khoáng)', en: 'Sodium Metal (in mineral oil)' },
      state: 'solid',
      color: '#cbd5e1',
      description: {
        vi: 'Kim loại kiềm màu trắng bạc, mềm như sáp, cắt được bằng dao',
        en: 'Silvery-white alpotassium metal, soft enough to cut with a butter knife',
      },
      hazardIcons: ['flammable', 'corrosive', 'explosive'],
    },
    {
      id: 'reagent_water',
      formula: 'H2O',
      name: { vi: 'Nước cất (Distilled Water)', en: 'Distilled Water' },
      state: 'liquid',
      color: '#06b6d4',
      description: {
        vi: 'Nước cất nguyên chất chứa vài giọt phenolphthalein',
        en: 'Pure water containing phenolphthalein indicator',
      },
    },
  ],
  phenomenaStages: [
    {
      stageId: 'idle',
      thresholdCondition: 'Chưa thả Na',
      title: { vi: 'Cốc nước ban đầu', en: 'Initial Water Beaker' },
      observation: {
        vi: 'Cốc nước cất trong suốt, không màu. Chỉ thị phenolphthalein chưa đổi màu.',
        en: 'Clear, colorless water with neutral phenolphthalein.',
      },
      explanation: {
        vi: 'Nước cất trung tính (pH ≈ 7.0), phenolphthalein tồn tại ở dạng không màu.',
        en: 'Neutral water (pH ≈ 7.0) keeps phenolphthalein colorless.',
      },
    },
    {
      stageId: 'reacting',
      thresholdCondition: 'Đã thả Na (mẩu tiêu chuẩn)',
      title: { vi: 'Na nóng chảy vo tròn & lướt nhanh', en: 'Molten Na Bead Darting' },
      observation: {
        vi: 'Mẩu Sodium nổi trên mặt nước (d = 0.97 g/cm³), lập tức nóng chảy vo tròn thành viên bi bạc lấp lánh, chạy lướt nhanh và phát tiếng xèo xèo sủi bọt khí H₂ liên tục.',
        en: 'Sodium floats (d = 0.97 g/cm³), melts into a silvery bead, darts around energetically with continuous H₂ fizzing.',
      },
      explanation: {
        vi: 'Phản ứng tỏa nhiệt mạnh làm nóng chảy Na (nhiệt độ nóng chảy chỉ 97.8°C). Luồng khí H₂ phụt ra xung quanh tạo lực đẩy phản lực giúp viên bi Na chuyển động hỗn loạn.',
        en: 'High exothermic heat melts Na (mp = 97.8°C). Escaping H₂ gas creates thrust pushing the molten sphere.',
      },
    },
    {
      stageId: 'color_trail',
      thresholdCondition: 'Sau 3-5 giây phản ứng',
      title: { vi: 'Vệt hồng fuchsia rực rỡ lan tỏa', en: 'Vibrant Pink Trail Dispersion' },
      observation: {
        vi: 'Đường đi của viên bi Na để lại vệt màu hồng cánh sen đậm, sau đó lan tỏa đều ra toàn bộ cốc nước.',
        en: 'The moving sodium bead leaves behind vivid fuchsia trails that rapidly disperse throughout the beaker.',
      },
      explanation: {
        vi: 'Phản ứng sinh ra lượng lớn ion OH⁻ (tạo dung dịch kiềm mạnh NaOH, pH > 12), làm chỉ thị phenolphthalein chuyển sang màu hồng tím rực rỡ.',
        en: 'Accumulated OH⁻ ions (NaOH strong base, pH > 12) turn phenolphthalein into its intense pink-magenta ionic form.',
      },
    },
    {
      stageId: 'explosion_warning',
      thresholdCondition: 'Thả mẩu Na lớn (Option thử nghiệm)',
      title: { vi: 'Bốc cháy ngọn lửa vàng & Nổ lách tách', en: 'Yellow Flame & Flash Explosion' },
      observation: {
        vi: 'Nhiệt độ tích tụ cực cao làm khí H₂ bốc cháy, ngọn lửa phát quang màu VÀNG CHÓI của Sodium (vạch phát xạ 589 nm), kèm tiếng nổ "BỐP!" làm văng giọt dung dịch.',
        en: 'Trapped heat ignites H₂ gas with brilliant yellow sodium flame (589 nm emission) and a sharp pop explosion!',
      },
      explanation: {
        vi: 'Mẩu Na lớn không tản nhiệt kịp khiến nhiệt độ vượt quá điểm bắt cháy của H₂ trong không khí. Đây là lý do giáo viên không bao giờ cho học sinh làm thử mẩu lớn ngoài đời thực!',
        en: 'Poor heat dissipation in larger pieces ignites H₂ gas. This is why physical labs strictly forbid large alpotassium pieces!',
      },
    },
  ],
  instructions: [
    {
      step: 1,
      title: { vi: 'Chuẩn bị chậu nước và chỉ thị', en: 'Prepare Water & Indicator' },
      action: { vi: 'Rót khoảng 150 mL nước cất vào chậu thủy tinh hoặc cốc 250 mL, nhỏ thêm 2 - 3 giọt dung dịch phenolphthalein.', en: 'Pour 150 mL distilled water into a beaker or crystallization dish, add 2-3 drops phenolphthalein.' },
      detail: { vi: 'Phenolphthalein giúp hiển thị trực quan ion kiềm OH⁻ sinh ra theo vệt di chuyển của mẩu sodium.', en: 'Phenolphthalein visually tracks hydroxide generation behind the moving sodium bead.' },
    },
    {
      step: 2,
      title: { vi: 'Cắt mẩu Sodium chuẩn an toàn', en: 'Cut Standard Sodium Bead' },
      action: { vi: 'Dùng kẹp gắp miếng Sodium từ lọ dầu hỏa ra đĩa sứ, thấm sạch dầu bằng giấy lọc. Cắt một mẩu nhỏ bằng hạt đỗ xanh.', en: 'Retrieve sodium from kerosene with tweezers, blot dry with filter paper, cut a pea-sized piece.' },
      detail: { vi: 'Sodium là kim loại kiềm rất mềm, có thể dễ dàng cắt bằng dao thép mỏng.', en: 'Sodium is very soft and can be smoothly sliced with a stainless steel spatula.' },
    },
    {
      step: 3,
      title: { vi: 'Che chắn kính an toàn và thả Sodium', en: 'Shield with Glass & Drop Sodium' },
      action: { vi: 'Đặt tấm kính bảo hộ phía trên chậu nước, dùng kẹp thả nhanh mẩu Sodium vào nước rồi lùi xa 1 mét.', en: 'Position a protective glass sheet over the dish, use tweezers to drop sodium and step back 1 meter.' },
      detail: { vi: 'Tuyệt đối không dùng tay trần chạm vào kim loại Sodium vì mồ hôi tay có thể gây phản ứng bỏng nhiệt.', en: 'Never handle sodium with bare fingers as moisture on skin causes caustic thermal burns.' },
    },
    {
      step: 4,
      title: { vi: 'Quan sát hiện tượng nóng chảy và chuyển động', en: 'Observe Molten Bead & Pink Trail' },
      action: { vi: 'Quan sát Sodium nóng chảy vo tròn thành viên bi bạc lướt nhanh trên mặt nước và vệt hồng tím fuchsia rực rỡ.', en: 'Watch sodium melt into a spherical silvery bead darting over the water leaving vibrant pink trails.' },
      detail: { vi: 'Khí H₂ đẩy phản lực và nhiệt lượng tỏa ra mạnh (t°nc = 97.8°C) làm nóng chảy kim loại.', en: 'Escaping H₂ provides thrust, while high reaction enthalpy melts the metal.' },
    },
  ],
  precautions: [
    {
      type: 'safety',
      title: { vi: 'Tuyệt đối không lấy mẩu Sodium to', en: 'Never Use Large Sodium Pieces' },
      content: { vi: 'Mẩu sodium lớn hơn hạt đỗ xanh sẽ tỏa nhiệt tích tụ cục bộ cực nhanh, làm bốc cháy khí H₂ phát nổ văng mảnh kim loại nóng chảy và dung dịch kiềm gây bỏng nặng.', en: 'Large sodium pieces cause thermal runaway, igniting H₂ and creating dangerous flying molten metal.' },
    },
    {
      type: 'technique',
      title: { vi: 'Thấm sạch dầu hỏa trước khi thả', en: 'Blot Kerosene Completely' },
      content: { vi: 'Sodium được bảo quản chìm trong dầu hỏa để cách li với oxy và hơi ẩm. Cần dùng giấy lọc thấm sạch lớp dầu bên ngoài mẩu sodium trước khi cho vào nước.', en: 'Thoroughly remove residual kerosene with filter paper so sodium makes immediate contact with water.' },
    },
    {
      type: 'misconception',
      title: { vi: 'Sodium nhẹ hơn nước', en: 'Sodium Density vs Water' },
      content: { vi: 'Nhiều học sinh tưởng kim loại luôn nặng và chìm xuống đáy; thực tế Sodium có khối lượng riêng d = 0.97 g/cm³, nhẹ hơn nước nên nổi và lướt trên mặt nước.', en: 'Sodium density (0.97 g/cm³) is lower than water; it floats and skitters rather than sinking.' },
    },
  ],
};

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
    vi: 'Sử dụng nguồn điện một chiều DC (0 - 12V). Chú ý không để chập hai điện cực gây đoản mạch làm hỏng nguồn điện. Dung dịch sinh ra acid H₂SO₄ có tính ăn mòn.',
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
      name: { vi: 'Copper(II) sulfate (0.5 M)', en: 'Copper(II) Sulfate (0.5 M)' },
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
        vi: 'Dung dịch gần như không màu trong suốt, pH giảm sâu (tính acid mạnh do sinh H₂SO₄). Cực âm phủ kín lớp đồng óng ánh.',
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

export const allExperiments: ExperimentConfig[] = [
  ...extraCurriculumExperiments,
  ...thptExperiments,
  titrationExperiment,
  sodiumWaterExperiment,
  electrolysisExperiment,
  universityEdtaExperiment,
];

export function getExperimentById(id: string): ExperimentConfig | undefined {
  return allExperiments.find(exp => exp.id === id);
}
