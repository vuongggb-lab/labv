// src/data/experiments/sodium-water.ts
import { ExperimentConfig } from '../../types';

export const sodiumWaterExperiment: ExperimentConfig = {
  id: 'sodium-water',
  title: {
    vi: 'Kim Loại Kiềm + Nước (Na + H₂O)',
    en: 'Alkali Metal + Water (Na + H₂O)',
  },
  subtitle: {
    vi: 'Quan sát Na nóng chảy vo tròn, sủi bọt khí H₂ và vệt đổi màu phenolphthalein',
    en: 'Observe molten Na darting across water, H₂ fizzing & pink phenolphthalein trail',
  },
  grade: '12',
  curriculumTopic: {
    vi: 'Chủ đề: Nguyên tố nhóm IA (Kim loại kiềm - Hóa học 12 GDPT 2018)',
    en: 'Topic: Group IA Elements (Alkali Metals - Grade 12 Curriculum)',
  },
  difficulty: 'Basic',
  durationMinutes: 10,
  safetyLevel: 'danger',
  safetyWarning: {
    vi: 'NGUY HIỂM CAO: Phản ứng tỏa nhiệt dữ dội (ΔH = -368.4 kJ/mol). Tuyệt đối chỉ dùng mẩu Natri nhỏ bằng hạt đậu xanh. Mẩu Na lớn sẽ gây nổ văng mảnh kim loại nóng chảy và bốc cháy ngọn lửa màu vàng chói!',
    en: 'HIGH HAZARD: Highly exothermic (ΔH = -368.4 kJ/mol). In real labs, only use a pea-sized sodium piece. Large pieces explode and spray molten sodium with blinding yellow flames!',
  },
  objectives: [
    {
      vi: 'Quan sát tính khử cực mạnh và nhiệt độ nóng chảy thấp (97.8°C) của kim loại kiềm Natri.',
      en: 'Demonstrate extremely strong reducing property and low melting point (97.8°C) of Sodium.',
    },
    {
      vi: 'Giải thích hiện tượng viên bi Na tự vo tròn và lướt nhanh trên mặt nước do phản lực khí H₂.',
      en: 'Explain why sodium forms a spherical bead darting on water driven by H₂ gas propulsion.',
    },
    {
      vi: 'Nhận biết môi trường bazơ (NaOH) tạo thành làm phenolphthalein hóa hồng rực rỡ.',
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
        vi: 'Dùng để gắp mẩu Natri thấm khô dầu khoáng và thả vào cốc',
        en: 'Used to handle sodium piece, blot off mineral oil and drop into water',
      },
    },
    {
      id: 'tool_shield',
      name: { vi: 'Tấm kính chắn bảo hộ', en: 'Acrylic Safety Shield' },
      type: 'flask',
      description: {
        vi: 'Bảo vệ người làm thí nghiệm khỏi nguy cơ giọt dung dịch kiềm bắn ra',
        en: 'Protects user against potential alkali splashes',
      },
    },
  ],
  reagents: [
    {
      id: 'reagent_sodium',
      formula: 'Na',
      name: { vi: 'Natri kim loại (ngâm dầu khoáng)', en: 'Sodium Metal (in mineral oil)' },
      state: 'solid',
      color: '#cbd5e1',
      description: {
        vi: 'Kim loại kiềm màu trắng bạc, mềm như sáp, cắt được bằng dao',
        en: 'Silvery-white alkali metal, soft enough to cut with a butter knife',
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
        vi: 'Mẩu Natri nổi trên mặt nước (d = 0.97 g/cm³), lập tức nóng chảy vo tròn thành viên bi bạc lấp lánh, chạy lướt nhanh và phát tiếng xèo xèo sủi bọt khí H₂ liên tục.',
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
        vi: 'Nhiệt độ tích tụ cực cao làm khí H₂ bốc cháy, ngọn lửa phát quang màu VÀNG CHÓI của Natri (vạch phát xạ 589 nm), kèm tiếng nổ "BỐP!" làm văng giọt dung dịch.',
        en: 'Trapped heat ignites H₂ gas with brilliant yellow sodium flame (589 nm emission) and a sharp pop explosion!',
      },
      explanation: {
        vi: 'Mẩu Na lớn không tản nhiệt kịp khiến nhiệt độ vượt quá điểm bắt cháy của H₂ trong không khí. Đây là lý do giáo viên không bao giờ cho học sinh làm thử mẩu lớn ngoài đời thực!',
        en: 'Poor heat dissipation in larger pieces ignites H₂ gas. This is why physical labs strictly forbid large alkali pieces!',
      },
    },
  ],
  instructions: [
    {
      step: 1,
      title: { vi: 'Chuẩn bị chậu nước và chỉ thị', en: 'Prepare Water & Indicator' },
      action: { vi: 'Rót khoảng 150 mL nước cất vào chậu thủy tinh hoặc cốc 250 mL, nhỏ thêm 2 - 3 giọt dung dịch phenolphthalein.', en: 'Pour 150 mL distilled water into a beaker or crystallization dish, add 2-3 drops phenolphthalein.' },
      detail: { vi: 'Phenolphthalein giúp hiển thị trực quan ion kiềm OH⁻ sinh ra theo vệt di chuyển của mẩu natri.', en: 'Phenolphthalein visually tracks hydroxide generation behind the moving sodium bead.' },
    },
    {
      step: 2,
      title: { vi: 'Cắt mẩu Natri chuẩn an toàn', en: 'Cut Standard Sodium Bead' },
      action: { vi: 'Dùng kẹp gắp miếng Natri từ lọ dầu hỏa ra đĩa sứ, thấm sạch dầu bằng giấy lọc. Cắt một mẩu nhỏ bằng hạt đỗ xanh.', en: 'Retrieve sodium from kerosene with tweezers, blot dry with filter paper, cut a pea-sized piece.' },
      detail: { vi: 'Natri là kim loại kiềm rất mềm, có thể dễ dàng cắt bằng dao thép mỏng.', en: 'Sodium is very soft and can be smoothly sliced with a stainless steel spatula.' },
    },
    {
      step: 3,
      title: { vi: 'Che chắn kính an toàn và thả Natri', en: 'Shield with Glass & Drop Sodium' },
      action: { vi: 'Đặt tấm kính bảo hộ phía trên chậu nước, dùng kẹp thả nhanh mẩu Natri vào nước rồi lùi xa 1 mét.', en: 'Position a protective glass sheet over the dish, use tweezers to drop sodium and step back 1 meter.' },
      detail: { vi: 'Tuyệt đối không dùng tay trần chạm vào kim loại Natri vì mồ hôi tay có thể gây phản ứng bỏng nhiệt.', en: 'Never handle sodium with bare fingers as moisture on skin causes caustic thermal burns.' },
    },
    {
      step: 4,
      title: { vi: 'Quan sát hiện tượng nóng chảy và chuyển động', en: 'Observe Molten Bead & Pink Trail' },
      action: { vi: 'Quan sát Natri nóng chảy vo tròn thành viên bi bạc lướt nhanh trên mặt nước và vệt hồng tím fuchsia rực rỡ.', en: 'Watch sodium melt into a spherical silvery bead darting over the water leaving vibrant pink trails.' },
      detail: { vi: 'Khí H₂ đẩy phản lực và nhiệt lượng tỏa ra mạnh (t°nc = 97.8°C) làm nóng chảy kim loại.', en: 'Escaping H₂ provides thrust, while high reaction enthalpy melts the metal.' },
    },
  ],
  precautions: [
    {
      type: 'safety',
      title: { vi: 'Tuyệt đối không lấy mẩu Natri to', en: 'Never Use Large Sodium Pieces' },
      content: { vi: 'Mẩu natri lớn hơn hạt đỗ xanh sẽ tỏa nhiệt tích tụ cục bộ cực nhanh, làm bốc cháy khí H₂ phát nổ văng mảnh kim loại nóng chảy và dung dịch kiềm gây bỏng nặng.', en: 'Large sodium pieces cause thermal runaway, igniting H₂ and creating dangerous flying molten metal.' },
    },
    {
      type: 'technique',
      title: { vi: 'Thấm sạch dầu hỏa trước khi thả', en: 'Blot Kerosene Completely' },
      content: { vi: 'Natri được bảo quản chìm trong dầu hỏa để cách li với oxy và hơi ẩm. Cần dùng giấy lọc thấm sạch lớp dầu bên ngoài mẩu natri trước khi cho vào nước.', en: 'Thoroughly remove residual kerosene with filter paper so sodium makes immediate contact with water.' },
    },
    {
      type: 'misconception',
      title: { vi: 'Natri nhẹ hơn nước', en: 'Sodium Density vs Water' },
      content: { vi: 'Nhiều học sinh tưởng kim loại luôn nặng và chìm xuống đáy; thực tế Natri có khối lượng riêng d = 0.97 g/cm³, nhẹ hơn nước nên nổi và lướt trên mặt nước.', en: 'Sodium density (0.97 g/cm³) is lower than water; it floats and skitters rather than sinking.' },
    },
  ],
};
