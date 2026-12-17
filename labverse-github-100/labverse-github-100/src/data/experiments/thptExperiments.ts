// src/data/experiments/thptExperiments.ts
// 7 Representative High School (THPT - Grades 10, 11, 12) Practical Experiments per Vietnam GDPT 2018 Curriculum
// Fully enriched with step-by-step instructions (Hướng dẫn cách làm) and safety precautions (Các lưu ý khi làm)

import { ExperimentConfig } from '../../types';

export const thptExperiments: ExperimentConfig[] = [
  // 1. THPT Lớp 10: Tốc độ phản ứng - Thí nghiệm dấu thập
  {
    id: 'thpt_speed_thiosulfate',
    title: {
      vi: 'Tốc Độ Phản Ứng: Na₂S₂O₃ + H₂SO₄ (Thí Nghiệm Dấu Thập)',
      en: 'Reaction Kinetics: Na₂S₂O₃ + H₂SO₄ (Cross Mark Experiment)',
    },
    subtitle: {
      vi: 'Khảo sát ảnh hưởng của nồng độ đến tốc độ phản ứng tạo sulfur keo che khuất dấu thập',
      en: 'Investigate concentration effect on reaction rate via colloidal sulfur turbidity obscuring cross mark',
    },
    grade: '10',
    curriculumTopic: {
      vi: 'Chủ đề 6: Tốc độ phản ứng hóa học (Hóa học 10 GDPT 2018)',
      en: 'Topic 6: Chemical Reaction Kinetics (Grade 10 Curriculum)',
    },
    difficulty: 'Intermediate',
    durationMinutes: 12,
    isVirtualLabPreset: true,
    safetyLevel: 'caution',
    safetyWarning: {
      vi: 'Phản ứng sinh ra một lượng nhỏ khí SO₂ có mùi hắc. Không hít trực tiếp vào mũi; thực hiện nơi thoáng khí.',
      en: 'The reaction generates a trace amount of pungent SO₂ gas. Ensure good laboratory ventilation.',
    },
    objectives: [
      {
        vi: 'Xác định thời gian phản ứng từ lúc bắt đầu trộn hóa chất đến khi kết tủa sulfur S che mất dấu thập (+).',
        en: 'Measure reaction elapsed time until sulfur precipitate completely obscures the cross mark (+).',
      },
      {
        vi: 'Rút ra quy luật: nồng độ chất phản ứng càng lớn thì tốc độ phản ứng càng nhanh.',
        en: 'Deduce rate law: higher reactant concentration leads to significantly faster reaction rate.',
      },
    ],
    equation: {
      raw: 'Na2S2O3 + H2SO4 -> Na2SO4 + S + SO2 + H2O',
      display: 'Na₂S₂O₃(aq) + H₂SO₄(aq) ⟶ Na₂SO₄(aq) + S↓(vàng đục) + SO₂↑(khí) + H₂O(l)',
      ionicNet: 'S₂O₃²⁻(aq) + 2H⁺(aq) ⟶ S↓(vàng) + SO₂↑ + H₂O(l)',
      type: {
        vi: 'Phản ứng tự oxi hóa - tự khử (Disproportionation)',
        en: 'Disproportionation redox reaction',
      },
    },
    tools: [
      {
        id: 'beaker_100',
        name: { vi: 'Cốc thủy tinh chịu nhiệt 100 mL', en: '100 mL Borosilicate Beaker' },
        type: 'beaker',
        capacity: 100,
        description: { vi: 'Đặt trên tờ giấy có vẽ dấu chữ thập (+) đậm', en: 'Placed over a sheet marked with a cross (+)' },
      },
      {
        id: 'stirrer',
        name: { vi: 'Đũa thủy tinh / Khuấy từ', en: 'Glass Rod / Magnetic Stirrer' },
        type: 'stirrer',
        description: { vi: 'Khuấy đều khi bắt đầu bấm đồng hồ giây', en: 'Stir evenly upon starting stopwatch' },
      },
    ],
    reagents: [
      {
        id: 'na2s2o3',
        formula: 'Na₂S₂O₃',
        name: { vi: 'Sodium thiosulfate (0.1 M)', en: 'Sodium Thiosulfate (0.1 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Dung dịch trong suốt không màu', en: 'Clear colorless solution' },
      },
      {
        id: 'h2so4_1m',
        formula: 'H₂SO₄',
        name: { vi: 'Sulfuric acid (1.0 M)', en: 'Sulfuric Acid (1.0 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Dung dịch acid loãng cung cấp ion H⁺', en: 'Dilute acid providing H⁺ ions' },
        hazardIcons: ['corrosive'],
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Ban đầu',
        title: { vi: 'Dung dịch trong suốt', en: 'Clear Solutions' },
        observation: { vi: 'Dung dịch Na₂S₂O₃ trong suốt, nhìn rõ ràng dấu chữ thập (+) bên dưới đáy cốc.', en: 'Transparent Na₂S₂O₃ solution, cross mark (+) is distinctly visible from above.' },
        explanation: { vi: 'Các ion Na⁺ và S₂O₃²⁻ phân tán đều trong nước, không hấp thụ hay tán xạ ánh sáng nhìn thấy.', en: 'Dissociated ions in water do not absorb or scatter visible light.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Trộn acid H₂SO₄',
        title: { vi: 'Khởi đầu đục keo', en: 'Onset of Turbidity' },
        observation: { vi: 'Dung dịch bắt đầu chuyển sang màu trắng sữa mờ nhẹ, dấu thập bắt đầu nhạt nhòa.', en: 'Liquid turns milky opalescent; cross mark begins to blur.' },
        explanation: { vi: 'Ion H⁺ xúc tác phân hủy S₂O₃²⁻ giải phóng các hạt sulfur (S) kích thước keo nano.', en: 'Protons decompose thiosulfate into nano-sized elemental sulfur colloids.' },
      },
      {
        stageId: 'stage_3',
        thresholdCondition: 'Phản ứng hoàn tất',
        title: { vi: 'Che khuất hoàn toàn dấu thập', en: 'Cross Mark Completely Concealed' },
        observation: { vi: 'Dung dịch đục ngầu màu vàng sữa, hoàn toàn không còn nhìn thấy dấu thập từ trên xuống; có mùi SO₂ nhẹ.', en: 'Dense yellow milky suspension fully obscures cross mark; slight pungent odor of SO₂.' },
        explanation: { vi: 'Sulfur tích tụ đạt mật độ tán xạ quang học cực đại (hiệu ứng Tyndall), che khuất hoàn toàn đáy cốc.', en: 'Colloidal sulfur density reaches threshold optical scattering, fully shielding the bottom mark.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Chuẩn bị cốc và dấu thập (+)', en: 'Prepare Beaker and Cross Mark' },
        action: { vi: 'Đặt cốc thủy tinh 100 mL lên tờ giấy trắng có vẽ sẵn dấu chữ thập (+) bằng mực đen đậm.', en: 'Place a 100 mL glass beaker directly over a white sheet marked with a bold black cross (+).' },
        detail: { vi: 'Dấu chữ thập cần vẽ rõ nét ở chính giữa vị trí đặt đáy cốc để dễ đối chiếu độ trong suốt.', en: 'Ensure the cross is drawn boldly and centered under the beaker base.' },
      },
      {
        step: 2,
        title: { vi: 'Đong dung dịch Na₂S₂O₃', en: 'Measure Na₂S₂O₃ Solution' },
        action: { vi: 'Dùng ống đong lấy chính xác 30 mL dung dịch Sodium thiosulfate (Na₂S₂O₃ 0.1 M) cho vào cốc.', en: 'Measure exactly 30 mL of 0.1 M Na₂S₂O₃ solution and pour into the beaker.' },
        detail: { vi: 'Nhìn từ trên miệng cốc xuống, kiểm tra dấu thập (+) vẫn nhìn thấy hoàn toàn rõ ràng.', en: 'Verify that the cross mark is sharply visible through the transparent liquid.' },
      },
      {
        step: 3,
        title: { vi: 'Thêm acid H₂SO₄ và bấm giờ', en: 'Add H₂SO₄ & Start Timer' },
        action: { vi: 'Đong 20 mL dung dịch H₂SO₄ 1M. Đổ nhanh acid vào cốc, đồng thời bấm đồng hồ bấm giây và khuấy nhẹ 3 giây.', en: 'Measure 20 mL of 1M H₂SO₄, pour quickly into beaker, simultaneously start stopwatch and stir for 3 seconds.' },
        detail: { vi: 'Cần thao tác đổ nhanh và dứt khoát để thời điểm bắt đầu phản ứng được đồng bộ chính xác.', en: 'Pour swiftly to synchronize the initial reaction time across repeats.' },
      },
      {
        step: 4,
        title: { vi: 'Quan sát và dừng đồng hồ', en: 'Observe Turbidity & Stop Timer' },
        action: { vi: 'Nhìn thẳng đứng từ miệng cốc xuống đáy. Khi sulfur keo vừa che khuất hoàn toàn dấu thập (+), bấm dừng đồng hồ.', en: 'Look vertically down through the beaker. As soon as colloidal sulfur completely obscures the cross, stop the timer.' },
        detail: { vi: 'Ghi lại thời gian t (giây). Nồng độ càng lớn thì thời gian t càng ngắn, tốc độ phản ứng v = 1/t càng cao.', en: 'Record elapsed time t. Rate v ∝ 1/t. Higher reactant concentration yields faster sulfur opacity.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'Lưu ý khí SO₂ thoát ra', en: 'SO₂ Gas Evolution' },
        content: { vi: 'Phản ứng sinh ra một lượng nhỏ khí sulfur dioxide (SO₂) có mùi hắc cay. Tuyệt đối không cúi sát mặt hít sâu miệng cốc; tiến hành trong phòng thoáng khí hoặc gần cửa sổ thông gió.', en: 'A small quantity of pungent SO₂ gas is released. Do not lean directly over the beaker; work in a well-ventilated space.' },
      },
      {
        type: 'technique',
        title: { vi: 'Góc nhìn chuẩn trực diện', en: 'Vertical Viewing Angle' },
        content: { vi: 'Người quan sát phải giữ nguyên một góc nhìn thẳng đứng vuông góc từ trên miệng cốc xuống đáy cốc và giữ khoảng cách mắt cố định giữa các lần đo để tránh sai số cảm quan.', en: 'Always observe vertically from top to bottom at a consistent eye distance to eliminate parallax error.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Lỗi thao tác phổ biến', en: 'Common Pitfalls' },
        content: { vi: 'Học sinh hay đổ acid từ từ nhỏ giọt hoặc quên bấm đồng hồ cùng lúc khi đổ acid, dẫn đến sai lệch lớn khi vẽ đồ thị tốc độ phản ứng theo nồng độ.', en: 'Pouring acid too hesitantly or delayed stopwatch activation distorts kinetic data.' },
      },
    ],
  },

  // 2. THPT Lớp 10: Tính oxi hóa Halogen - Nước clo đẩy bromide
  {
    id: 'thpt_halogen_displacement',
    title: {
      vi: 'Nhóm Halogen: Nước Chlorine (Cl₂) Đẩy Bromide (NaBr)',
      en: 'Halogen Displacement: Chlorine Water (Cl₂) with NaBr',
    },
    subtitle: {
      vi: 'So sánh tính oxi hóa: Chlorine mạnh hơn Bromine, đẩy ion Br⁻ thành Bromine tự do có màu vàng cam rực rỡ',
      en: 'Demonstrate halogen redox reactivity: Chlorine oxidizes bromide ions into free orange bromine',
    },
    grade: '10',
    curriculumTopic: {
      vi: 'Chủ đề 7: Nguyên tố nhóm VIIA - Halogen (Hóa học 10 GDPT 2018)',
      en: 'Topic 7: Group VIIA Elements - Halogens (Grade 10 Curriculum)',
    },
    difficulty: 'Basic',
    durationMinutes: 10,
    isVirtualLabPreset: true,
    safetyLevel: 'caution',
    safetyWarning: {
      vi: 'Nước clo và dung dịch brom có tính oxi hóa mạnh và mùi cay xốc. Không ngửi trực tiếp miệng ống nghiệm.',
      en: 'Chlorine water and bromine solution release irritating vapors. Avoid direct inhalation.',
    },
    objectives: [
      {
        vi: 'Khẳng định quy luật tính oxi hóa giảm dần trong nhóm Halogen: Cl₂ > Br₂ > I₂.',
        en: 'Verify the decreasing oxidizing trend in Group 17: Cl₂ > Br₂ > I₂.',
      },
      {
        vi: 'Quan sát sự chuyển đổi màu sắc đặc trưng khi giải phóng đơn chất phi kim Bromine.',
        en: 'Observe the characteristic colorless to vibrant amber-orange color transition of elemental bromine.',
      },
    ],
    equation: {
      raw: 'Cl2 + 2NaBr -> 2NaCl + Br2',
      display: 'Cl₂(aq) + 2NaBr(aq) ⟶ 2NaCl(aq) + Br₂(aq)',
      ionicNet: 'Cl₂(aq) + 2Br⁻(aq) ⟶ 2Cl⁻(aq) + Br₂(aq)',
      type: {
        vi: 'Phản ứng oxi hóa - khử thế phi kim',
        en: 'Halogen single displacement redox reaction',
      },
    },
    tools: [
      {
        id: 'test_tube_1',
        name: { vi: 'Ống nghiệm thủy tinh 25 mL', en: '25 mL Borosilicate Test Tube' },
        type: 'test_tube',
        capacity: 25,
        description: { vi: 'Dùng quan sát biến đổi màu dung dịch', en: 'Used for observing fluid color transitions' },
      },
      {
        id: 'dropper',
        name: { vi: 'Ống nhỏ giọt Pasteur', en: 'Pasteur Pipette Dropper' },
        type: 'dropper',
        description: { vi: 'Nhỏ nước clo từng giọt', en: 'Dispensing chlorine water dropwise' },
      },
    ],
    reagents: [
      {
        id: 'nabr',
        formula: 'NaBr',
        name: { vi: 'Sodium bromide (0.5 M)', en: 'Sodium Bromide (0.5 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Dung dịch muối halogenua không màu', en: 'Clear colorless halide salt solution' },
      },
      {
        id: 'cl2_water',
        formula: 'Cl₂ (aq)',
        name: { vi: 'Nước Chlorine bão hòa', en: 'Chlorine Water' },
        state: 'aqueous',
        color: '#fef08a',
        description: { vi: 'Dung dịch màu vàng lục nhạt có mùi hắc đặc trưng', en: 'Pale yellow-green solution with characteristic chlorine odor' },
        hazardIcons: ['toxic'],
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Ban đầu',
        title: { vi: 'Dung dịch NaBr không màu', en: 'Colorless NaBr' },
        observation: { vi: 'Dung dịch NaBr trong suốt không màu trong ống nghiệm.', en: 'Clear colorless solution of sodium bromide in test tube.' },
        explanation: { vi: 'Ion Na⁺ và Br⁻ ngậm nước không có màu trong vùng quang phổ nhìn thấy.', en: 'Hydrated Na⁺ and Br⁻ ions have no absorption in visible light spectrum.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Nhỏ nước clo Cl₂',
        title: { vi: 'Dung dịch chuyển sang màu vàng cam', en: 'Amber-Orange Transformation' },
        observation: { vi: 'Ngay khi nhỏ nước clo, dung dịch lập tức chuyển sang màu vàng cam hổ phách rực rỡ.', en: 'Immediately upon adding chlorine water, solution turns radiant amber-orange.' },
        explanation: { vi: 'Chlorine nhận electron từ ion Br⁻: Cl₂ + 2Br⁻ ⟶ 2Cl⁻ + Br₂. Phân tử Br₂ hòa tan mang màu vàng cam đặc trưng.', en: 'Chlorine oxidizes Br⁻ to free Br₂, which imparts an intense orange-amber color.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Lấy dung dịch NaBr', en: 'Dispense NaBr Solution' },
        action: { vi: 'Rót khoảng 30 mL dung dịch muối Sodium bromide (NaBr 0.5 M) không màu vào ống nghiệm sạch.', en: 'Pour 30 mL of clear colorless sodium bromide (0.5 M) solution into a clean test tube.' },
        detail: { vi: 'Kiểm tra dung dịch trong suốt, ống nghiệm sạch không dính hóa chất cũ.', en: 'Ensure the tube is clean and the solution is completely clear.' },
      },
      {
        step: 2,
        title: { vi: 'Nhỏ nước clo (Cl₂)', en: 'Add Chlorine Water' },
        action: { vi: 'Dùng ống nhỏ giọt lấy khoảng 20 - 25 mL nước clo bão hòa màu vàng lục nhạt nhỏ từ từ vào ống nghiệm.', en: 'Add 20 - 25 mL of freshly prepared pale yellow-green chlorine water into the test tube.' },
        detail: { vi: 'Theo dõi sự biến đổi màu sắc ngay tại ranh giới tiếp xúc của giọt nước clo rơi xuống.', en: 'Watch for the immediate color change at the droplet interface.' },
      },
      {
        step: 3,
        title: { vi: 'Lắc nhẹ ống nghiệm', en: 'Agitate Gently' },
        action: { vi: 'Cầm phần trên của ống nghiệm, dùng cổ tay lắc nhẹ theo vòng cung để dung dịch hòa trộn đều.', en: 'Hold upper test tube and gently swirl with wrist movement for complete mixing.' },
        detail: { vi: 'Không dùng ngón tay bịt miệng ống nghiệm để lắc vì hóa chất có tính ăn mòn da.', en: 'Never thumb-seal the test tube opening to shake.' },
      },
      {
        step: 4,
        title: { vi: 'Ghi nhận hiện tượng Bromine tự do', en: 'Confirm Bromine Liberation' },
        action: { vi: 'Dung dịch lập tức chuyển sang màu vàng cam hổ phách rực rỡ của đơn chất Bromine (Br₂).', en: 'Observe the radiant amber-orange color of free dissolved bromine Br₂.' },
        detail: { vi: 'Kết luận: Tính oxi hóa của Chlorine mạnh hơn Bromine nên Cl₂ đã đẩy ion Br⁻ ra khỏi muối.', en: 'Conclusion: Cl₂ is a stronger oxidizing agent than Br₂, displacing Br⁻ from its salt.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'Độc tính của hơi Halogen', en: 'Halogen Vapor Toxicity' },
        content: { vi: 'Cả clo và brom đều là những phi kim có tính oxi hóa rất mạnh và hơi độc hại với niêm mạc mắt và đường hô hấp. Luôn đậy kín nắp lọ nước clo sau khi dùng.', en: 'Both chlorine and bromine are toxic irritants to respiratory tracts. Keep reagent bottles capped.' },
      },
      {
        type: 'technique',
        title: { vi: 'Độ tươi của nước clo', en: 'Freshness of Chlorine Water' },
        content: { vi: 'Nước clo phải được bảo quản trong lọ thủy tinh tối màu và pha mới. Nước clo để lâu ngoài ánh sáng sẽ tự phân hủy thành HCl và giải phóng O₂, làm mất hoạt tính oxi hóa.', en: 'Chlorine water decomposes under sunlight into HCl and O₂; use fresh stock stored in amber bottles.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Phân biệt màu sắc', en: 'Color Differentiation' },
        content: { vi: 'Tránh nhầm màu vàng lục nhạt của dung dịch nước clo ban đầu với màu vàng cam hổ phách đậm đặc trưng của đơn chất Bromine sinh ra.', en: 'Do not confuse the pale yellow-green tint of chlorine water with the rich orange of generated bromine.' },
      },
    ],
  },

  // 3. THPT Lớp 11: Phức chất Ammonia với Đồng(II)
  {
    id: 'thpt_copper_ammonia_complex',
    title: {
      vi: 'Phức Chất Của Đồng: Phản Ứng Giữa CuSO₄ và Dung Dịch NH₃',
      en: 'Copper-Ammonia Complexation: CuSO₄ + Aqueous NH₃',
    },
    subtitle: {
      vi: 'Tạo kết tủa Cu(OH)₂ rồi hòa tan trong NH₃ dư tạo dung dịch phức tetraamminecopper(II) xanh sapphire',
      en: 'Forming Cu(OH)₂ precipitate and dissolving in excess NH₃ into sapphire tetraamminecopper(II) complex',
    },
    grade: '11',
    curriculumTopic: {
      vi: 'Chủ đề 1: Nitrogen và Sulfur / Phức chất (Hóa học 11 GDPT 2018)',
      en: 'Topic 1: Nitrogen & Sulfur / Coordination Chemistry',
    },
    difficulty: 'Intermediate',
    durationMinutes: 12,
    isVirtualLabPreset: true,
    safetyLevel: 'safe',
    objectives: [
      {
        vi: 'Quan sát tính base yếu của dung dịch NH₃ tạo kết tủa Cu(OH)₂ màu xanh lam nhạt.',
        en: 'Observe weak basicity of aqueous NH₃ precipitating light blue Cu(OH)₂.',
      },
      {
        vi: 'Khám phá phản ứng tạo phức: kết tủa Cu(OH)₂ tan trong NH₃ dư tạo phức [Cu(NH₃)₄]²⁺ xanh lam thẫm.',
        en: 'Discover coordination complexation: Cu(OH)₂ dissolves in excess NH₃ forming royal blue [Cu(NH₃)₄]²⁺.',
      },
    ],
    equation: {
      raw: 'CuSO4 + 4NH3 + 2H2O -> [Cu(NH3)4]SO4 + 2H2O',
      display: 'CuSO₄(aq) + 4NH₃(aq) ⟶ [Cu(NH₃)₄]SO₄(aq) (Dung dịch phức xanh lam thẫm / sapphire)',
      ionicNet: 'Cu(OH)₂↓(xanh nhạt) + 4NH₃(aq) ⟶ [Cu(NH₃)₄]²⁺(aq) + 2OH⁻(aq)',
      type: {
        vi: 'Phản ứng tạo phức chất phối trí (Coordination Complexation)',
        en: 'Coordination complex formation reaction',
      },
    },
    tools: [
      {
        id: 'erlenmeyer_flask',
        name: { vi: 'Bình tam giác 150 mL', en: '150 mL Erlenmeyer Flask' },
        type: 'flask',
        capacity: 150,
        description: { vi: 'Dễ lắc trộn quan sát sự đổi màu', en: 'Ideal for swirling and observing color transition' },
      },
      {
        id: 'stirrer',
        name: { vi: 'Máy khuấy từ xoay', en: 'Magnetic Stirrer' },
        type: 'stirrer',
        description: { vi: 'Khuấy đều hỗ trợ tạo phức tan', en: 'Stirs to assist rapid complex dissolution' },
      },
    ],
    reagents: [
      {
        id: 'cuso4',
        formula: 'CuSO₄',
        name: { vi: 'Copper(II) sulfate (0.5 M)', en: 'Copper(II) Sulfate (0.5 M)' },
        state: 'aqueous',
        color: '#38bdf8',
        description: { vi: 'Dung dịch màu xanh lam đặc trưng của ion Cu²⁺ ngậm nước', en: 'Signature blue solution of hydrated Cu²⁺ ions' },
      },
      {
        id: 'nh3_aq',
        formula: 'NH₃ (aq)',
        name: { vi: 'Ammonia dung dịch (1.0 M)', en: 'Aqueous Ammonia (1.0 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Dung dịch kiềm yếu có mùi khai', en: 'Weak alkaline solution with pungent smell' },
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Ban đầu',
        title: { vi: 'Dung dịch CuSO₄ xanh lam', en: 'Blue CuSO₄ Solution' },
        observation: { vi: 'Dung dịch màu xanh lam sáng trong suốt của ion [Cu(H₂O)₆]²⁺.', en: 'Clear light blue solution of hexaquacopper(II) ions.' },
        explanation: { vi: 'Ion đồng tạo phức bát diện với 6 phân tử nước tạo màu xanh lam.', en: 'Copper ions coordinate with water molecules to produce aqua-blue hue.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Thêm vài giọt NH₃',
        title: { vi: 'Xuất hiện kết tủa Cu(OH)₂', en: 'Light Blue Cu(OH)₂ Precipitation' },
        observation: { vi: 'Dung dịch vẩn đục, lắng kết tủa keo màu xanh lam nhạt của Cu(OH)₂.', en: 'Turbid suspension with pale blue gelatinous precipitate of Cu(OH)₂.' },
        explanation: { vi: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻; ion OH⁻ kết hợp Cu²⁺ tạo kết tủa Cu(OH)₂ ít tan.', en: 'Ammonia generates OH⁻ which precipitates copper as Cu(OH)₂.' },
      },
      {
        stageId: 'stage_3',
        thresholdCondition: 'Thêm dư dung dịch NH₃',
        title: { vi: 'Tan tạo phức xanh lam thẫm (Sapphire)', en: 'Deep Royal Blue Complex Solution' },
        observation: { vi: 'Kết tủa tan hoàn toàn, dung dịch chuyển sang màu xanh lam thẫm (sapphire) trong suốt tuyệt đẹp.', en: 'Precipitate fully dissolves into a breathtaking, transparent deep royal sapphire solution.' },
        explanation: { vi: 'Phân tử NH₃ thế chỗ phối tử nước tạo ion phức tetraamminecopper(II) [Cu(NH₃)₄]²⁺ rất bền.', en: 'Ammonia acts as unidentate ligand replacing water to form stable [Cu(NH₃)₄]²⁺ complex.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Rót dung dịch CuSO₄', en: 'Pour CuSO₄ Solution' },
        action: { vi: 'Rót 20 mL dung dịch Copper(II) sulfate (CuSO₄ 0.5 M) màu xanh lam nhạt vào bình tam giác.', en: 'Dispense 20 mL of light blue CuSO₄ (0.5 M) into an Erlenmeyer flask.' },
        detail: { vi: 'Màu xanh ban đầu do phức bát diện ion đồng ngậm nước [Cu(H₂O)₆]²⁺ tạo nên.', en: 'The initial blue tint originates from hydrated [Cu(H₂O)₆]²⁺ complex ions.' },
      },
      {
        step: 2,
        title: { vi: 'Nhỏ giọt NH₃ tạo kết tủa', en: 'Add NH₃ to Form Precipitate' },
        action: { vi: 'Nhỏ từ từ 15 mL dung dịch NH₃ 1M vào bình. Quan sát xuất hiện kết tủa màu xanh lam nhạt Cu(OH)₂.', en: 'Add 15 mL 1M NH₃ dropwise until a pale blue gelatinous precipitate of Cu(OH)₂ appears.' },
        detail: { vi: 'Do NH₃ thủy phân sinh ion OH⁻: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻. Ion OH⁻ tạo kết tủa với Cu²⁺.', en: 'Ammonia hydrolysis produces OH⁻ ions which precipitate copper as Cu(OH)₂.' },
      },
      {
        step: 3,
        title: { vi: 'Thêm dư NH₃ và khuấy đều', en: 'Add Excess NH₃ & Swirl' },
        action: { vi: 'Tiếp tục rót thêm 30 mL dung dịch NH₃ dư vào bình và bật máy khuấy từ hoặc lắc đều.', en: 'Add an additional 30 mL of excess NH₃ and activate the magnetic stirrer.' },
        detail: { vi: 'Phân tử NH₃ đóng vai trò phối tử trung hòa có cặp electron tự do trên nguyên tử Nitơ.', en: 'NH₃ molecules act as unidentate ligands with lone pairs coordinating to Cu²⁺.' },
      },
      {
        step: 4,
        title: { vi: 'Chiêm ngưỡng màu xanh sapphire', en: 'Witness Deep Sapphire Solution' },
        action: { vi: 'Kết tủa tan hoàn toàn, dung dịch chuyển sang màu xanh lam thẫm (sapphire) trong suốt.', en: 'Precipitate completely dissolves into an intensely colored, transparent deep sapphire solution.' },
        detail: { vi: 'Tạo phức cation tetraamminecopper(II) [Cu(NH₃)₄]²⁺ có độ bền nhiệt động học cao.', en: 'Yields tetraamminecopper(II) [Cu(NH₃)₄]²⁺ complex of high thermodynamic stability.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'Mùi khai của ammonia', en: 'Pungent Ammonia Odor' },
        content: { vi: 'Dung dịch ammonia bốc mùi khai rất nồng. Tránh để dung dịch văng bắn vào da, không cúi sát mặt ngửi trực tiếp miệng bình.', en: 'Ammonia has a sharp pungent smell. Avoid skin contact and do not breathe vapors directly.' },
      },
      {
        type: 'technique',
        title: { vi: 'Nhỏ 2 giai đoạn riêng biệt', en: 'Two-Stage Reagent Addition' },
        content: { vi: 'Phải nhỏ NH₃ thành hai giai đoạn rõ rệt: lúc đầu nhỏ ít để học sinh quan sát rõ kết tủa keo, sau đó mới thêm lượng dư để quan sát kết tủa tan thành phức.', en: 'Add NH₃ sequentially: minimal first to display precipitate, then excess to demonstrate complexation.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Phân biệt dung dịch phức và kết tủa', en: 'Solution vs Precipitate' },
        content: { vi: 'Nhiều học sinh nhầm màu xanh lam thẫm là một kết tủa mới; thực tế đây là dung dịch đồng nhất trong suốt (phức chất tan trong nước).', en: 'Students often mistake the deep blue color for a new precipitate; it is a clear homogeneous solution.' },
      },
    ],
  },

  // 4. THPT Lớp 11: Nhận biết Ancol đa chức liền kề - Glycerol + Cu(OH)₂
  {
    id: 'thpt_polyalcohol_glycerol',
    title: {
      vi: 'Nhận Biết Ancol Đa Chức Liền Kề: Glycerol Tác Dụng Cu(OH)₂',
      en: 'Vicinal Polyol Test: Glycerol Reaction with Fresh Cu(OH)₂',
    },
    subtitle: {
      vi: 'Hòa tan kết tủa Cu(OH)₂ tạo phức chất chelate đồng(II)-glixerat màu xanh lam thẫm đặc trưng',
      en: 'Dissolve fresh Cu(OH)₂ to form characteristic royal blue copper-glycerate chelate complex',
    },
    grade: '11',
    curriculumTopic: {
      vi: 'Chủ đề 5: Dẫn xuất Halogen - Ancol - Phenol (Hóa học 11 GDPT 2018)',
      en: 'Topic 5: Halogen Derivatives - Alcohols - Phenols',
    },
    difficulty: 'Intermediate',
    durationMinutes: 10,
    isVirtualLabPreset: true,
    safetyLevel: 'safe',
    objectives: [
      {
        vi: 'Điều chế kết tủa tươi Cu(OH)₂ từ phản ứng giữa CuSO₄ và dung dịch kiềm NaOH.',
        en: 'Synthesize fresh Cu(OH)₂ precipitate from CuSO₄ and NaOH.',
      },
      {
        vi: 'Khắc sâu tính chất đặc trưng của polyalcohol có ít nhất 2 nhóm -OH kề nhau (như glycerol, etylen glycol).',
        en: 'Master signature test for polyols with adjacent -OH groups (glycerol, ethylene glycol).',
      },
    ],
    equation: {
      raw: '2C3H5(OH)3 + Cu(OH)2 -> [C3H5(OH)2O]2Cu + 2H2O',
      display: '2C₃H₅(OH)₃(aq) + Cu(OH)₂↓ ⟶ [C₃H₅(OH)₂O]₂Cu(aq) (Phức chất xanh lam thẫm) + 2H₂O(l)',
      type: {
        vi: 'Phản ứng tạo phức chelate vòng càng 5 cạnh',
        en: '5-membered chelate ring formation reaction',
      },
    },
    tools: [
      {
        id: 'test_tube_2',
        name: { vi: 'Ống nghiệm thủy tinh chia độ', en: 'Graduated Test Tube' },
        type: 'test_tube',
        capacity: 25,
        description: { vi: 'Dùng tạo kết tủa tươi và lắc phức', en: 'Used for fresh precipitation and swirling' },
      },
    ],
    reagents: [
      {
        id: 'cuso4',
        formula: 'CuSO₄',
        name: { vi: 'Copper(II) sulfate (0.5 M)', en: 'Copper(II) Sulfate (0.5 M)' },
        state: 'aqueous',
        color: '#38bdf8',
        description: { vi: 'Cung cấp ion Cu²⁺', en: 'Provides Cu²⁺ cations' },
      },
      {
        id: 'naoh_1m',
        formula: 'NaOH',
        name: { vi: 'Sodium hydroxide (1.0 M)', en: 'Sodium Hydroxide (1.0 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Tạo môi trường kiềm kết tủa Cu(OH)₂', en: 'Alkaline reagent for Cu(OH)₂' },
        hazardIcons: ['corrosive'],
      },
      {
        id: 'glycerol',
        formula: 'C₃H₅(OH)₃',
        name: { vi: 'Glycerol (Glycerol)', en: 'Glycerol (Propan-1,2,3-triol)' },
        state: 'liquid',
        color: '#ffffff',
        description: { vi: 'Chất lỏng sánh không màu, có 3 nhóm -OH kề nhau', en: 'Viscous colorless liquid with 3 adjacent -OH groups' },
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Trộn CuSO₄ + NaOH',
        title: { vi: 'Tạo kết tủa tươi Cu(OH)₂', en: 'Fresh Cu(OH)₂ Precipitate' },
        observation: { vi: 'Xuất hiện kết tủa màu xanh lam nhạt lơ lửng trong ống nghiệm.', en: 'Light blue gelatinous precipitate forms in suspension.' },
        explanation: { vi: 'Cu²⁺ + 2OH⁻ ⟶ Cu(OH)₂↓. Kết tủa mới sinh có hoạt tính phản ứng chelate hóa cao nhất.', en: 'Freshly precipitated Cu(OH)₂ provides high reactivity for chelation.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Thêm Glycerol và lắc đều',
        title: { vi: 'Tan hoàn toàn tạo phức xanh lam thẫm', en: 'Dissolves to Royal Blue Chelate' },
        observation: { vi: 'Kết tủa tan biến hoàn toàn, dung dịch chuyển sang màu xanh lam thẫm trong suốt.', en: 'Precipitate completely vanishes into brilliant royal blue clear liquid.' },
        explanation: { vi: 'Hai phân tử glycerol bọc lấy ion Cu²⁺ qua các nguyên tử oxi tạo phức chelate vòng càng bền.', en: 'Glycerol coordinates with copper forming an exceptionally stable bidentate chelate.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Tạo kết tủa tươi Cu(OH)₂', en: 'Prepare Fresh Cu(OH)₂' },
        action: { vi: 'Cho 15 mL CuSO₄ 0.5 M vào ống nghiệm, sau đó nhỏ 15 mL NaOH 1M để kết tủa Cu(OH)₂ mới sinh ra.', en: 'Add 15 mL CuSO₄ and 15 mL NaOH into a test tube to precipitate fresh Cu(OH)₂.' },
        detail: { vi: 'Cu(OH)₂ mới sinh ở trạng thái vô định hình có hoạt tính hóa học cao nhất để tạo phức.', en: 'Freshly formed amorphous Cu(OH)₂ exhibits highest reactivity for chelation.' },
      },
      {
        step: 2,
        title: { vi: 'Nhỏ Glycerol vào kết tủa', en: 'Add Glycerol to Precipitate' },
        action: { vi: 'Nhỏ 15 mL Glycerol (glycerol) lỏng sánh không màu vào ống nghiệm chứa kết tủa xanh.', en: 'Add 15 mL viscous glycerol liquid into the blue precipitate suspension.' },
        detail: { vi: 'Glycerol có 3 nhóm -OH gắn liền kề nhau trên mạch 3 carbon: CH₂OH-CHOH-CH₂OH.', en: 'Glycerol contains three contiguous hydroxyl groups on a propane skeleton.' },
      },
      {
        step: 3,
        title: { vi: 'Lắc đều ống nghiệm', en: 'Shake Tube Thoroughly' },
        action: { vi: 'Cầm ống nghiệm lắc nhẹ trong 10 - 15 giây để glycerol hòa trộn hoàn toàn với kết tủa.', en: 'Gently agitate the tube for 10 - 15 seconds for thorough interaction.' },
        detail: { vi: 'Phản ứng tạo phức chelate diễn ra ngay ở nhiệt độ phòng mà không cần đun nóng.', en: 'Chelation occurs rapidly at room temperature without requiring heat.' },
      },
      {
        step: 4,
        title: { vi: 'Quan sát dung dịch phức xanh thẫm', en: 'Observe Royal Blue Chelate' },
        action: { vi: 'Kết tủa Cu(OH)₂ tan biến hoàn toàn, thu được dung dịch đồng(II)-glixerat màu xanh lam thẫm.', en: 'Precipitate dissolves fully into a rich royal blue copper-glycerate solution.' },
        detail: { vi: 'Ứng dụng: Phản ứng đặc trưng dùng phân biệt ancol đơn chức (như ethanol không phản ứng) với ancol đa chức liền kề.', en: 'Characteristic test to differentiate monohydric alcohols from vicinal polyols.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'Kiềm ăn da NaOH', en: 'Caustic NaOH Caution' },
        content: { vi: 'Dung dịch kiềm NaOH có tính ăn mòn da. Nếu bị dính vào tay, hãy rửa sạch ngay dưới vòi nước chảy.', en: 'NaOH is caustic. Wash immediately under running water if skin contact occurs.' },
      },
      {
        type: 'technique',
        title: { vi: 'Phải dùng Cu(OH)₂ mới sinh', en: 'Use Freshly Prepared Cu(OH)₂' },
        content: { vi: 'Bắt buộc phải tạo kết tủa Cu(OH)₂ tươi ngay trước khi thử nghiệm. Nếu để lâu Cu(OH)₂ sẽ bị "già hóa" kết tinh làm giảm mạnh khả năng hòa tan tạo phức.', en: 'Always prepare Cu(OH)₂ freshly; aged crystalline precipitate dissolves poorly.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Điều kiện nhóm -OH kề nhau', en: 'Vicinal -OH Requirement' },
        content: { vi: 'Chỉ các ancol có ít nhất hai nhóm -OH liên kết với hai nguyên tử carbon CẠNH NHAU mới tạo được phức chelate vòng 5 cạnh bền vững (propan-1,3-diol không có phản ứng này).', en: 'Only vicinal diols/polyols with adjacent -OH groups can form the stable 5-membered chelate ring.' },
      },
    ],
  },

  // 5. THPT Lớp 12: Carbohydrate - Glucose khử Cu(OH)₂ khi đun nóng
  {
    id: 'thpt_glucose_cuoh2_heat',
    title: {
      vi: 'Carbohydrate: Phản Ứng Khử Cu(OH)₂ Của Glucose Khi Đun Nóng',
      en: 'Carbohydrate Chemistry: Glucose Reduction of Cu(OH)₂ with Heat',
    },
    subtitle: {
      vi: 'Nhận biết nhóm chức Aldehyde (-CHO) của Glucose qua kết tủa đỏ gạch Cu₂O khi đun sôi',
      en: 'Detect aldehyde (-CHO) group of Glucose via reduction to brick-red Cu₂O precipitate upon boiling',
    },
    grade: '12',
    curriculumTopic: {
      vi: 'Chủ đề 2: Carbohydrate (Hóa học 12 GDPT 2018)',
      en: 'Topic 2: Carbohydrates (Grade 12 Curriculum)',
    },
    difficulty: 'Advanced',
    durationMinutes: 15,
    isVirtualLabPreset: true,
    safetyLevel: 'caution',
    safetyWarning: {
      vi: 'Sử dụng kẹp gỗ giữ ống nghiệm khi đun trên ngọn lửa đèn Bunsen; hướng miệng ống nghiệm về phía không có người.',
      en: 'Use wooden test tube holder when heating over burner flame; direct tube opening away from people.',
    },
    objectives: [
      {
        vi: 'Quan sát tính chất đa chức của glucose ở nhiệt độ phòng (tạo phức xanh lam giống glycerol).',
        en: 'Verify polyhydric alcohol character of glucose at room temperature (blue chelate).',
      },
      {
        vi: 'Khám phá tính khử của nhóm aldehyde (-CHO): khử Cu(II) về Cu(I) tạo kết tủa đỏ gạch Cu₂O khi gia nhiệt.',
        en: 'Discover aldehyde reducing power: reducing Cu(II) to Cu(I) brick-red Cu₂O precipitate upon heating.',
      },
    ],
    equation: {
      raw: 'CH2OH(CHOH)4CHO + 2Cu(OH)2 + NaOH -> CH2OH(CHOH)4COONa + Cu2O + 3H2O',
      display: 'CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH ──t°──> CH₂OH(CHOH)₄COONa + Cu₂O↓(đỏ gạch) + 3H₂O',
      type: {
        vi: 'Phản ứng oxi hóa - khử hợp chất hữu cơ',
        en: 'Organic redox reaction (Aldehyde oxidation)',
      },
    },
    tools: [
      {
        id: 'test_tube_3',
        name: { vi: 'Ống nghiệm chịu nhiệt borosilicate', en: 'Borosilicate Heat-Resistant Tube' },
        type: 'test_tube',
        capacity: 25,
        description: { vi: 'Chịu nhiệt độ cao khi đun trên ngọn lửa', en: 'Withstands direct open flame heating' },
      },
      {
        id: 'bunsen_burner',
        name: { vi: 'Đèn Bunsen ngọn lửa xanh', en: 'Bunsen Burner' },
        type: 'burner',
        description: { vi: 'Cung cấp nhiệt lượng vượt ngưỡng 75°C', en: 'Provides high heating temperature above 75°C' },
      },
    ],
    reagents: [
      {
        id: 'cuso4',
        formula: 'CuSO₄',
        name: { vi: 'Copper(II) sulfate (0.5 M)', en: 'Copper(II) Sulfate (0.5 M)' },
        state: 'aqueous',
        color: '#38bdf8',
        description: { vi: 'Thuốc thử tạo Cu(OH)₂', en: 'Reagent for Cu(OH)₂ generation' },
      },
      {
        id: 'naoh_1m',
        formula: 'NaOH',
        name: { vi: 'Sodium hydroxide (1.0 M)', en: 'Sodium Hydroxide (1.0 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Tạo môi trường kiềm cho phản ứng khử', en: 'Provides alkaline medium for reduction' },
        hazardIcons: ['corrosive'],
      },
      {
        id: 'glucose',
        formula: 'C₆H₁₂O₆',
        name: { vi: 'Dung dịch Glucose (10%)', en: 'Glucose Solution (10%)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Dung dịch đường đơn chứa nhóm -CHO', en: 'Monosaccharide solution with aldehyde group' },
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Nhiệt độ phòng (25°C)',
        title: { vi: 'Tạo phức màu xanh lam thẫm', en: 'Royal Blue Chelate at Ambient Temp' },
        observation: { vi: 'Sau khi trộn Glucose với Cu(OH)₂/NaOH, kết tủa tan thành dung dịch màu xanh lam thẫm.', en: 'Upon mixing Glucose with Cu(OH)₂/NaOH, precipitate dissolves into rich dark blue solution.' },
        explanation: { vi: 'Các nhóm -OH kề nhau trong phân tử Glucose hòa tan Cu(OH)₂ tạo phức chelate ở nhiệt độ thường.', en: 'Adjacent -OH groups on glucose skeleton form soluble copper chelate at room temperature.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Đun nóng trên 75°C',
        title: { vi: 'Xuất hiện kết tủa màu đỏ gạch Cu₂O', en: 'Dense Brick-Red Cu₂O Precipitation' },
        observation: { vi: 'Màu xanh biến mất, xuất hiện kết tủa màu đỏ gạch của Cu₂O lắng xuống đáy ống nghiệm.', en: 'Deep blue color fades out; thick brick-red precipitate of Cu₂O settles at bottom.' },
        explanation: { vi: 'Nhiệt độ kích hoạt nhóm aldehyde (-CHO) khử Cu²⁺ về Cu⁺, tạo copper(I) oxide Cu₂O màu đỏ gạch không tan.', en: 'Thermal energy activates aldehyde oxidation, reducing Cu(II) to insoluble brick-red Cu(I) oxide.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Tạo dung dịch phức màu xanh ở nhiệt độ thường', en: 'Form Blue Complex at Room Temp' },
        action: { vi: 'Ống nghiệm chứa sẵn hỗn hợp Cu(OH)₂ tạo từ 15 mL CuSO₄ và 20 mL NaOH, sau đó thêm 25 mL Glucose.', en: 'Prepare alkaline Cu(OH)₂ mixture in test tube and add 25 mL glucose solution.' },
        detail: { vi: 'Ở nhiệt độ phòng, glucose đóng vai trò là một polyalcohol hòa tan Cu(OH)₂ tạo phức xanh lam thẫm.', en: 'At room temperature, glucose acts as a polyol dissolving Cu(OH)₂ into royal blue chelate.' },
      },
      {
        step: 2,
        title: { vi: 'Đun nóng bằng đèn Bunsen', en: 'Heat Over Bunsen Burner' },
        action: { vi: 'Bật ngọn lửa đèn Bunsen/đèn cồn để gia nhiệt ống nghiệm lên trên 75°C - 85°C.', en: 'Ignite the Bunsen burner flame to heat the mixture past 75°C - 85°C.' },
        detail: { vi: 'Nhiệt độ cung cấp năng lượng hoạt hóa để nhóm chức aldehyde (-CHO) oxi hóa thành muối cacboxylat.', en: 'Thermal energy overcomes activation barrier for aldehyde oxidation into carboxylate.' },
      },
      {
        step: 3,
        title: { vi: 'Lắc nhẹ khi đun', en: 'Swirl Gently During Heating' },
        action: { vi: 'Lắc nhẹ ống nghiệm liên tục để nhiệt phân bố đều và tránh trào sôi cục bộ.', en: 'Swirl the tube continuously to ensure uniform heat distribution and avoid bumping.' },
        detail: { vi: 'Hướng miệng ống nghiệm chếch 45° vào nơi an toàn không có người đứng.', en: 'Angle the tube opening at 45° pointing away from all individuals.' },
      },
      {
        step: 4,
        title: { vi: 'Quan sát kết tủa đỏ gạch Cu₂O', en: 'Observe Brick-Red Cu₂O' },
        action: { vi: 'Dung dịch màu xanh biến mất hoàn toàn, xuất hiện kết tủa màu đỏ gạch của Cu₂O lắng xuống đáy ống nghiệm.', en: 'Blue color fades completely; thick brick-red copper(I) oxide Cu₂O settles at the bottom.' },
        detail: { vi: 'Chứng minh phân tử Glucose có chứa nhóm chức aldehyde (-CHO) có tính khử mạnh.', en: 'Conclusively confirms the presence of the reducing aldehyde group in glucose.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'An toàn khi đun sôi hóa chất', en: 'Safe Boiling Techniques' },
        content: { vi: 'Chất lỏng kiềm sôi rất dễ bị trào sôi đột ngột (bumping) gây bỏng. Tuyệt đối không nhìn thẳng từ miệng ống nghiệm xuống và không hướng miệng ống vào người khác khi đang đun.', en: 'Boiling alkaline liquids easily bump. Never look down into the tube or point it toward anyone.' },
      },
      {
        type: 'technique',
        title: { vi: 'Hơ đều ống nghiệm trước khi đun tập trung', en: 'Pre-heat Tube Uniformly' },
        content: { vi: 'Cần hơ đi hơ lại dọc thân ống nghiệm trên ngọn lửa để nhiệt độ thủy tinh giãn nở đều, sau đó mới tập trung đun phần đáy chứa hóa chất để tránh nứt vỡ ống nghiệm.', en: 'Pass the entire tube back and forth through flame before focusing heat at the base to prevent cracking.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Bắt buộc phải có môi trường kiềm dư', en: 'Alkaline Medium Essential' },
        content: { vi: 'Phản ứng khử Cu(OH)₂ của glucose bắt buộc phải diễn ra trong môi trường kiềm dư (NaOH). Nếu thiếu kiềm, ion Cu²⁺ sẽ bị phân hủy nhiệt thành CuO màu đen thay vì kết tủa đỏ gạch Cu₂O.', en: 'Excess NaOH is mandatory; otherwise Cu(OH)₂ dehydrates into black CuO instead of brick-red Cu₂O.' },
      },
    ],
  },

  // 6. THPT Lớp 12: Nhận biết Amine thơm Aniline bằng nước Bromine
  {
    id: 'thpt_aniline_bromine',
    title: {
      vi: 'Hợp Chất Chứa Nitrogen: Nhận Biết Aniline Bằng Nước Bromine',
      en: 'Aromatic Amine Chemistry: Aniline Reaction with Bromine Water',
    },
    subtitle: {
      vi: 'Phản ứng thế nguyên tử hydro trong nhân thơm tạo kết tủa trắng vón 2,4,6-tribromoaniline',
      en: 'Electrophilic aromatic substitution yielding white 2,4,6-tribromoaniline precipitate',
    },
    grade: '12',
    curriculumTopic: {
      vi: 'Chủ đề 3: Hợp chất chứa Nitrogen (Hóa học 12 GDPT 2018)',
      en: 'Topic 3: Nitrogen-Containing Organic Compounds',
    },
    difficulty: 'Intermediate',
    durationMinutes: 10,
    isVirtualLabPreset: true,
    safetyLevel: 'caution',
    safetyWarning: {
      vi: 'Aniline và nước brom đều độc qua đường tiếp xúc da. Thao tác cẩn thận, tránh dây bẩn.',
      en: 'Both aniline and bromine cause chemical irritation on skin contact. Wear gloves.',
    },
    objectives: [
      {
        vi: 'Chứng minh ảnh hưởng của nhóm amin (-NH₂) làm tăng mật độ electron trong nhân thơm benzen.',
        en: 'Demonstrate ring-activation effect of amino (-NH₂) group boosting electron density at ortho/para sites.',
      },
      {
        vi: 'Nắm vững phản ứng đặc trưng phân biệt aniline với amin no và các hợp chất hydrocarbon thơm khác.',
        en: 'Master signature qualitative test distinguishing aniline from aliphatic amines.',
      },
    ],
    equation: {
      raw: 'C6H5NH2 + 3Br2 -> C6H2Br3NH2 + 3HBr',
      display: 'C₆H₅NH₂ + 3Br₂(aq) ⟶ C₆H₂Br₃NH₂↓(trắng vón) + 3HBr(aq)',
      type: {
        vi: 'Phản ứng thế electrophin vào nhân thơm (S_E Ar)',
        en: 'Electrophilic aromatic substitution reaction',
      },
    },
    tools: [
      {
        id: 'test_tube_4',
        name: { vi: 'Ống nghiệm thủy tinh 25 mL', en: '25 mL Glass Test Tube' },
        type: 'test_tube',
        capacity: 25,
        description: { vi: 'Quan sát hiện tượng mất màu và kết tủa trắng', en: 'For observing decolorization and white precipitation' },
      },
      {
        id: 'dropper',
        name: { vi: 'Ống nhỏ giọt thủy tinh', en: 'Glass Pipette Dropper' },
        type: 'dropper',
        description: { vi: 'Nhỏ nước brom vào aniline', en: 'Dispensing bromine water into aniline' },
      },
    ],
    reagents: [
      {
        id: 'aniline',
        formula: 'C₆H₅NH₂',
        name: { vi: 'Aniline (Phenylamin)', en: 'Aniline (Phenylamine)' },
        state: 'liquid',
        color: '#fef3c7',
        description: { vi: 'Chất lỏng dạng dầu màu vàng hổ phách rất nhạt, ít tan trong nước', en: 'Oily pale amber liquid, sparingly soluble in water' },
        hazardIcons: ['toxic'],
      },
      {
        id: 'br2_water',
        formula: 'Br₂ (aq)',
        name: { vi: 'Nước Bromine bão hòa', en: 'Bromine Water' },
        state: 'aqueous',
        color: '#ea580c',
        description: { vi: 'Dung dịch màu nâu đỏ / vàng cam đặc trưng', en: 'Characteristic orange-brown aqueous solution' },
        hazardIcons: ['corrosive', 'toxic'],
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Ban đầu',
        title: { vi: 'Aniline phân lớp trong nước', en: 'Aniline Oily Layer' },
        observation: { vi: 'Aniline tạo thành các giọt dầu lơ lửng hoặc lắng xuống đáy do nặng hơn nước.', en: 'Aniline forms distinct oily immiscible droplets.' },
        explanation: { vi: 'Phân tử có vòng benzen kị nước nên aniline ít tan trong nước ở nhiệt độ thường.', en: 'Hydrophobic aromatic ring renders aniline poorly soluble in water.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Nhỏ nước brom và lắc nhẹ',
        title: { vi: 'Mất màu và xuất hiện kết tủa trắng', en: 'Instant Decolorization & White Precipitate' },
        observation: { vi: 'Nước brom bị mất màu ngay lập tức; đồng thời xuất hiện kết tủa trắng vón 2,4,6-tribromoaniline.', en: 'Bromine color is bleached instantly; curd-like white precipitate of 2,4,6-tribromoaniline appears.' },
        explanation: { vi: 'Nhóm -NH₂ liên hợp mạnh kích hoạt vị trí 2,4,6 thế cả 3 nguyên tử Bromine mà không cần xúc tác.', en: 'Strong +R resonance from -NH₂ activates all ortho/para positions without catalyst.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Nạp Aniline vào ống nghiệm', en: 'Dispense Aniline' },
        action: { vi: 'Rót 15 mL Aniline nguyên chất (dạng dầu lỏng màu vàng nhạt) vào ống nghiệm sạch.', en: 'Dispense 15 mL of pure oily aniline into a clean test tube.' },
        detail: { vi: 'Aniline rất ít tan trong nước và tạo thành các giọt dầu lơ lửng.', en: 'Aniline is sparingly soluble in water, forming suspended oily droplets.' },
      },
      {
        step: 2,
        title: { vi: 'Nhỏ nước Bromine (Br₂)', en: 'Add Bromine Water' },
        action: { vi: 'Rót từ từ 30 mL dung dịch nước Bromine màu vàng cam vào ống nghiệm chứa Aniline.', en: 'Add 30 mL orange bromine water into the test tube containing aniline.' },
        detail: { vi: 'Cặp electron tự do trên nguyên tử Nito liên hợp với hệ pi thơm làm tăng mật độ điện tích âm ở vị trí ortho và para.', en: 'The nitrogen lone pair donates into the ring, highly activating the 2, 4, 6 positions.' },
      },
      {
        step: 3,
        title: { vi: 'Lắc nhẹ ống nghiệm', en: 'Swirl the Test Tube' },
        action: { vi: 'Lắc nhẹ đều tay để hai pha tiếp xúc với nhau hoàn toàn.', en: 'Swirl the tube gently to ensure intimate contact between both phases.' },
        detail: { vi: 'Phản ứng thế 3 nguyên tử hydro ở vị trí 2, 4, 6 diễn ra tức thời.', en: 'Instantaneous electrophilic substitution takes place at all three activated sites.' },
      },
      {
        step: 4,
        title: { vi: 'Quan sát kết tủa trắng 2,4,6-tribromoaniline', en: 'Observe White Curd Precipitate' },
        action: { vi: 'Màu vàng cam của nước brom biến mất, xuất hiện kết tủa trắng vón lắng xuống đáy ống nghiệm.', en: 'Bromine color disappears completely, depositing dense white curd precipitate of 2,4,6-tribromoaniline.' },
        detail: { vi: 'Đây là phản ứng định tính kinh điển nhận biết Aniline trong các đề thi THPT Quốc gia.', en: 'Signature qualitative test for aromatic amine identification.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'Độc tính cao của Aniline và Bromine', en: 'Severe Toxicity Warning' },
        content: { vi: 'Cả Aniline và nước Bromine đều rất độc, hấp thụ nhanh qua da và màng nhầy gây methemoglobin trong máu và bỏng da. Bắt buộc đeo găng tay bảo hộ khi làm thí nghiệm.', en: 'Both aniline and bromine are toxic and penetrate skin. Nitrile gloves and goggles are mandatory.' },
      },
      {
        type: 'technique',
        title: { vi: 'Lắc đều tiếp xúc pha', en: 'Phase Contact Agitation' },
        content: { vi: 'Do aniline dạng dầu không tan trong nước, cần lắc nhẹ đều tay để phản ứng diễn ra hoàn toàn, tránh dư brom chưa phản ứng.', en: 'Swirl gently but thoroughly to overcome liquid-liquid interfacial resistance.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Không cần chất xúc tác Fe', en: 'No Catalyst Required' },
        content: { vi: 'Khác với benzen cần bột sắt đun nóng mới thế brom, nhân thơm của Aniline đã được hoạt hóa cực mạnh bởi nhóm -NH₂ nên thế ngay 3 nguyên tử Bromine ở điều kiện thường mà không cần xúc tác.', en: 'Unlike benzene, aniline does not require Fe catalyst due to strong activating effect of -NH₂.' },
      },
    ],
  },

  // 7. THPT Lớp 12: Ăn mòn điện hóa học kim loại - Cặp Fe - Cu trong H₂SO₄
  {
    id: 'thpt_electrochemical_corrosion',
    title: {
      vi: 'Pin Điện: Ăn Mòn Điện Hóa Học Cặp Kim Loại Fe - Cu Trong H₂SO₄',
      en: 'Galvanic Cell: Electrochemical Corrosion of Fe-Cu Couple in H₂SO₄',
    },
    subtitle: {
      vi: 'Khảo sát cơ chế ăn mòn điện hóa: sự tăng tốc độ hòa tan Fe và khí H₂ thoát ra mãnh liệt trên dây Cu',
      en: 'Investigate galvanic corrosion: accelerated Fe dissolution and vigorous H₂ release exclusively at Cu',
    },
    grade: '12',
    curriculumTopic: {
      vi: 'Chủ đề 5: Pin điện và Ăn mòn kim loại (Hóa học 12 GDPT 2018)',
      en: 'Topic 5: Galvanic Cells and Electrochemical Corrosion',
    },
    difficulty: 'Intermediate',
    durationMinutes: 15,
    isVirtualLabPreset: true,
    safetyLevel: 'caution',
    objectives: [
      {
        vi: 'So sánh tốc độ thoát khí H₂ khi đinh sắt đứng riêng lẻ (ăn mòn hóa học) và khi chạm dây đồng (ăn mòn điện hóa).',
        en: 'Contrast H₂ evolution rates between isolated iron (chemical) and coupled with copper (electrochemical).',
      },
      {
        vi: 'Hiểu bản chất của pin điện vi mô: Fe là cực âm (anode) bị ăn mòn, Cu là cực dương (cathode) nơi H⁺ nhận electron.',
        en: 'Understand galvanic couple: Fe acts as sacrificial anode (-), Cu acts as cathode (+) releasing H₂.',
      },
    ],
    equation: {
      raw: 'Fe + H2SO4 -> FeSO4 + H2',
      display: 'Anode (-): Fe ⟶ Fe²⁺ + 2e (Fe tan nhanh) | Cathode (+): 2H⁺ + 2e ⟶ H₂↑ (Khí sủi bọt ồ ạt trên dây đồng Cu)',
      ionicNet: 'Fe(s) + 2H⁺(aq) ⟶ Fe²⁺(aq) + H₂↑(g)',
      type: {
        vi: 'Quá trình ăn mòn điện hóa học (Electrochemical Galvanic Corrosion)',
        en: 'Electrochemical galvanic corrosion process',
      },
    },
    tools: [
      {
        id: 'beaker_250',
        name: { vi: 'Cốc đun thủy tinh 250 mL', en: '250 mL Glass Beaker' },
        type: 'beaker',
        capacity: 250,
        description: { vi: 'Chứa dung dịch acid và hai thanh kim loại', en: 'Holds acid electrolyte and metal electrodes' },
      },
      {
        id: 'tweezers',
        name: { vi: 'Kẹp gắp kim loại', en: 'Laboratory Tweezers' },
        type: 'tweezers',
        description: { vi: 'Dùng gắp phôi sắt và dây đồng tiếp xúc nhau', en: 'Used to bring iron and copper into direct contact' },
      },
    ],
    reagents: [
      {
        id: 'h2so4_1m',
        formula: 'H₂SO₄',
        name: { vi: 'Sulfuric acid (1.0 M)', en: 'Sulfuric Acid (1.0 M)' },
        state: 'aqueous',
        color: '#f8fafc',
        description: { vi: 'Dung dịch chất điện li', en: 'Electrolyte solution' },
        hazardIcons: ['corrosive'],
      },
      {
        id: 'solid_fe',
        formula: 'Fe',
        name: { vi: 'Đinh sắt / Phôi sắt kim loại', en: 'Iron Granules / Nail' },
        state: 'solid',
        color: '#64748b',
        description: { vi: 'Kim loại hoạt động đóng vai trò Anode (-)', en: 'Active metal serving as Anode (-)' },
      },
      {
        id: 'solid_cu',
        formula: 'Cu',
        name: { vi: 'Dây đồng / Phôi đồng kim loại', en: 'Copper Wire / Shavings' },
        state: 'solid',
        color: '#b45309',
        description: { vi: 'Kim loại kém hoạt động đóng vai trò Cathode (+)', en: 'Less active metal serving as Cathode (+)' },
      },
    ],
    phenomenaStages: [
      {
        stageId: 'stage_1',
        thresholdCondition: 'Chỉ có thanh Sắt trong H₂SO₄',
        title: { vi: 'Ăn mòn hóa học thuần túy', en: 'Pure Chemical Corrosion' },
        observation: { vi: 'Khí H₂ sủi bọt chậm và thưa thớt trên bề mặt thanh sắt.', en: 'Slow and sparse H₂ bubbles form on iron surface.' },
        explanation: { vi: 'Bọt khí H₂ bám cản trở ion H⁺ tiếp cận bề mặt sắt, tốc độ phản ứng diễn ra từ từ.', en: 'H₂ bubble blanket hinders proton diffusion, resulting in modest corrosion rate.' },
      },
      {
        stageId: 'stage_2',
        thresholdCondition: 'Cho thanh Đồng tiếp xúc thanh Sắt',
        title: { vi: 'Ăn mòn điện hóa học bùng nổ', en: 'Vigorous Electrochemical Galvanic Corrosion' },
        observation: { vi: 'Khí H₂ lập tức chuyển sang thoát ra cực kỳ ào ạt trên bề mặt dây đồng; thanh sắt tan nhanh chóng.', en: 'H₂ evolution shifts vigorously to copper wire surface; iron dissolves dramatically faster.' },
        explanation: { vi: 'Tạo pin galvanic: electron từ Fe truyền sang Cu. Tại Cathode (Cu), H⁺ nhận e thoát ra tự do không bị nghẽn.', en: 'Galvanic cell forms: electrons travel from Fe to Cu, where H⁺ easily accepts e⁻ without passivating Fe.' },
      },
    ],
    instructions: [
      {
        step: 1,
        title: { vi: 'Nạp dung dịch acid vào cốc', en: 'Dispense Acid Solution' },
        action: { vi: 'Rót 50 mL dung dịch H₂SO₄ 1M loãng vào cốc thủy tinh 250 mL sạch.', en: 'Pour 50 mL of 1M dilute H₂SO₄ into a clean 250 mL beaker.' },
        detail: { vi: 'Dung dịch acid đóng vai trò là môi trường chất điện li dẫn điện ion.', en: 'The acid solution serves as the conducting electrolyte medium.' },
      },
      {
        step: 2,
        title: { vi: 'Khảo sát thanh Sắt đơn lẻ', en: 'Examine Isolated Iron' },
        action: { vi: 'Thả 1.5g đinh sắt (Fe) đã cạo sạch gỉ vào cốc. Quan sát bọt khí H₂ thoát ra chậm trên bề mặt sắt.', en: 'Add 1.5g cleaned iron into beaker; observe slow initial H₂ gas release on iron.' },
        detail: { vi: 'Ăn mòn hóa học đơn thuần: Bọt khí H₂ bao phủ bề mặt cản trở ion H⁺ tiếp xúc.', en: 'Pure chemical corrosion: H₂ bubbles coat the iron surface, retarding reaction.' },
      },
      {
        step: 3,
        title: { vi: 'Thả dây Đồng tiếp xúc trực tiếp', en: 'Introduce Copper Contact' },
        action: { vi: 'Cho 1.0g phôi dây đồng (Cu) sạch vào cốc sao cho đồng chạm trực tiếp vào đinh sắt.', en: 'Introduce 1.0g clean copper metal in direct electrical contact with iron.' },
        detail: { vi: 'Hình thành pin điện vi mô: Fe có thế điện cực chuẩn âm hơn (-0.44V) là cực âm (anode), Cu (+0.34V) là cực dương (cathode).', en: 'Forms a microscopic galvanic cell: Fe is anode (-), Cu is cathode (+).' },
      },
      {
        step: 4,
        title: { vi: 'Quan sát ăn mòn điện hóa mãnh liệt', en: 'Observe Vigorous Galvanic Corrosion' },
        action: { vi: 'Bọt khí H₂ chuyển sang sủi bọt cực kỳ ào ạt tại bề mặt kim loại Đồng (Cu); đinh sắt tan nhanh chóng.', en: 'H₂ gas erupts intensely from copper surface; iron dissolves rapidly.' },
        detail: { vi: 'Electron từ Fe truyền sang Cu. Tại Cu: 2H⁺ + 2e ⟶ H₂↑ giải phóng liên tục không bị nghẽn.', en: 'Electrons flow from Fe to Cu; protons reduce continuously at Cu cathode.' },
      },
    ],
    precautions: [
      {
        type: 'safety',
        title: { vi: 'Acid H₂SO₄ loãng ăn mòn', en: 'Dilute Acid Handling' },
        content: { vi: 'Acid H₂SO₄ loãng có tính ăn mòn da và làm mục quần áo. Luôn đeo găng tay bảo hộ và rửa ngay dưới vòi nước nếu vô tình dính phải.', en: 'Dilute H₂SO₄ causes skin irritation and fabric damage. Rinse with running water if splashed.' },
      },
      {
        type: 'technique',
        title: { vi: 'Đánh sạch bề mặt kim loại', en: 'Polish Metal Surfaces' },
        content: { vi: 'Đinh sắt và dây đồng phải được dùng giấy ráp đánh sạch lớp gỉ oxide trước khi làm thí nghiệm để đảm bảo tiếp xúc điện trở thấp giữa hai kim loại.', en: 'Polish iron and copper thoroughly with sandpaper to ensure minimal contact resistance.' },
      },
      {
        type: 'misconception',
        title: { vi: 'Bản chất sự thoát khí ở thanh đồng', en: 'Gas Mechanism on Copper' },
        content: { vi: 'Đồng KHÔNG phản ứng với H₂SO₄ loãng. Khí H₂ thoát ra trên bề mặt dây đồng là do electron từ sắt truyền sang dây đồng rồi cấp cho các ion H⁺ trong dung dịch acid!', en: 'Copper DOES NOT react with dilute acid. H₂ evolves on Cu solely because Cu acts as cathode transferring electrons from Fe to H⁺!' },
      },
    ],
  },
];
