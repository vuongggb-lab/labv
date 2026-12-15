// src/data/experiments/index.ts
import { ExperimentConfig } from '../../types';
import { titrationExperiment } from './titration';
import { sodiumWaterExperiment } from './sodium-water';
import { electrolysisExperiment } from './electrolysis';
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
      action: { vi: 'Hút 50.0 mL mẫu nước cần xác định độ cứng vào bình tam giác 250 mL, thêm 2 mL dung dịch đệm amoniac (pH = 10).', en: 'Pipette 50.0 mL water sample into flask and add 2 mL NH₃/NH₄Cl buffer (pH 10).' },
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
      title: { vi: 'Mùi amoniac trong đệm pH 10', en: 'Ammonia Odor Caution' },
      content: { vi: 'Dung dịch đệm amoniac bốc mùi cay xốc; thao tác đóng mở nắp nhanh chóng hoặc làm việc dưới tủ hút.', en: 'Ammonium buffer emits pungent fumes; handle promptly or under fume hoods.' },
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
