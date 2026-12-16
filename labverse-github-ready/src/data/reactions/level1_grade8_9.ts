// src/data/reactions/level1_grade8_9.ts
// Benchmark Level 1 Chemical Reactions (Grades 8-9 KHTN GDPT 2018)
// Full JSON format with verification_status, excess_cases, misconceptions, and quizzes with "why" and "hint"

import { ChemicalReactionData } from '../../types/curriculum';

export const LEVEL1_REACTIONS: ChemicalReactionData[] = [
  // MẪU 1: CuSO4 + NaOH (Mục 4.3 đề bài)
  {
    id: 'RX-C1-001',
    grade: 8,
    level: 1,
    curriculum_ref: 'KHTN 8 - Chương 2: Acid - Base - Oxide - Muối (Bài Muối và Phản ứng trao đổi)',
    reactants: [
      {
        formula: 'CuSO4',
        name_vi: 'Copper(II) sulfate (Đồng(II) sunfat)',
        name_en: 'Copper(II) sulfate',
        state: 'aq',
        concentration: '0.5 M',
        amount: '10 mL',
      },
      {
        formula: 'NaOH',
        name_vi: 'Sodium hydroxide (Natri hiđroxit)',
        name_en: 'Sodium hydroxide',
        state: 'aq',
        concentration: '1.0 M',
        amount: '10 mL',
      },
    ],
    products: [
      {
        formula: 'Cu(OH)2',
        name_vi: 'Copper(II) hydroxide (Đồng(II) hiđroxit)',
        name_en: 'Copper(II) hydroxide',
        state: 's',
      },
      {
        formula: 'Na2SO4',
        name_vi: 'Sodium sulfate (Natri sunfat)',
        name_en: 'Sodium sulfate',
        state: 'aq',
      },
    ],
    conditions: 'Nhiệt độ phòng (25°C). Có thể đun nóng nhẹ ống nghiệm sau phản ứng.',
    equation: 'CuSO4 + 2NaOH -> Cu(OH)2 + Na2SO4',
    ionic_equation: 'Cu^2+ + 2OH^- -> Cu(OH)2',
    reaction_type: 'Phản ứng trao đổi trong dung dịch chất điện li (tạo kết tủa)',
    observation: {
      color_change: 'Dung dịch màu xanh lam ban đầu nhạt dần khi Cu²⁺ kết tủa.',
      precipitate: 'Xuất hiện kết tủa màu xanh lam dạng keo lơ lửng rồi lắng xuống đáy ống nghiệm (Cu(OH)₂).',
      gas: 'Không có hiện tượng sủi bọt khí.',
      temperature: 'Nhiệt độ dung dịch hầu như không đổi hoặc hơi ấm nhẹ (tỏa nhiệt rất ít).',
      sound_light: 'Không phát sáng hay nổ.',
      smell: 'Không có mùi đặc trưng.',
      other: 'Khi đem đun nóng trên ngọn lửa đèn cồn, kết tủa xanh lam Cu(OH)₂ bị nhiệt phân chuyển dần thành chất rắn màu đen CuO.',
    },
    particle_view: 'Các ion Cu²⁺ (mang màu xanh lam) khuếch tán va chạm với các anion OH⁻ tạo thành mạng tinh thể hydroxide Cu(OH)₂ không tan trong nước, tách ra khỏi dung dịch dạng keo. Các ion Na⁺ và SO₄²⁻ là ion khán giả tiếp tục tồn tại tự do trong dung dịch.',
    animation_steps: [
      {
        t: 0,
        text: 'Nhỏ từng giọt dung dịch NaOH không màu vào ống nghiệm chứa dung dịch CuSO₄ màu xanh lam.',
        visual: 'dropper_dispensing_clear_drops',
      },
      {
        t: 2,
        text: 'Ngay tại vị trí giọt chạm mặt thoáng, vệt kết tủa xanh lam lơ lửng xuất hiện tức thì.',
        visual: 'blue_gel_precipitate_spreading',
      },
      {
        t: 4,
        text: 'Lắc nhẹ ống nghiệm: Kết tủa Cu(OH)₂ xanh lam gom lại và lắng dần xuống đáy. Phần dung dịch phía trên trong hơn.',
        visual: 'precipitate_settling_bottom',
      },
    ],
    explanation: 'Đây là phản ứng trao đổi ion kinh điển thỏa mãn điều kiện xảy ra vì tạo thành chất kết tủa Cu(OH)₂ (tích số tan Ksp = 2.2 × 10⁻²⁰). Cu(OH)₂ là bazơ không tan, không bị hòa tan trong NaOH dư ở điều kiện thường (khác với Zn(OH)₂ hay Al(OH)₃). Khi đun nóng: Cu(OH)₂ -> CuO (đen) + H₂O.',
    excess_cases: 'NaOH dư không hòa tan kết tủa Cu(OH)₂ ở nhiệt độ thường. Nếu CuSO₄ dư, dung dịch sau phản ứng vẫn còn màu xanh lam của ion Cu²⁺ dư.',
    order_matters: 'Thứ tự cho NaOH vào CuSO₄ hay CuSO₄ vào NaOH đều cho ra kết tủa Cu(OH)₂ xanh lam giống nhau, không tạo muối phức tan ở nồng độ thông thường.',
    safety_note: 'Dung dịch NaOH có tính ăn mòn da và niêm mạc. Tránh để bắn vào mắt. Đeo kính bảo hộ và găng tay khi làm thực nghiệm.',
    safety_level: 2,
    misconceptions: [
      'Học sinh thường nhầm Cu(OH)₂ tan được trong NaOH dư giống Al(OH)₃ (thực tế Cu(OH)₂ không lưỡng tính ở điều kiện thường, chỉ tan trong dung dịch kiềm cực đặc 40-50% khi đun sôi).',
      'Học sinh nhầm màu dung dịch CuSO₄ và màu kết tủa Cu(OH)₂ (cả hai đều có màu xanh lam nhưng một bên là dung dịch trong suốt, một bên là hạt chất rắn lơ lửng).',
    ],
    quiz: [
      {
        question: 'Khi nhỏ dung dịch NaOH vào dung dịch CuSO₄ ở nhiệt độ phòng, hiện tượng quan sát được là gì?',
        options: [
          'Dung dịch đổi sang màu hồng và sủi bọt khí mạnh',
          'Xuất hiện kết tủa màu xanh lam lắng xuống',
          'Xuất hiện kết tủa màu nâu đỏ tan khi cho NaOH dư',
          'Dung dịch trở nên trong suốt không màu không có kết tủa',
        ],
        answer: 1,
        why: 'Ion Cu²⁺ kết hợp với ion OH⁻ tạo kết tủa Cu(OH)₂ màu xanh lam không tan trong nước.',
        hint: 'Hãy nhớ lại màu đặc trưng của các hợp chất đồng(II) và tính tan của hiđroxit kim loại nặng.',
      },
      {
        question: 'Nếu tiếp tục gạn lấy kết tủa màu xanh lam rồi đem đun nóng trên ngọn lửa đèn cồn, hiện tượng gì xảy ra?',
        options: [
          'Kết tủa tan hoàn toàn tạo dung dịch không màu',
          'Kết tủa chuyển dần từ màu xanh lam sang chất rắn màu đen',
          'Kết tủa phát sáng ngọn lửa màu vàng chói',
          'Không có hiện tượng gì vì Cu(OH)₂ bền với nhiệt',
        ],
        answer: 1,
        why: 'Cu(OH)₂ là bazơ không tan, kém bền nhiệt nên bị nhiệt phân tạo đồng(II) oxide (CuO) có màu đen và nước: Cu(OH)₂ -> CuO + H₂O.',
        hint: 'Các bazơ không tan của kim loại đứng sau Mg đều bị nhiệt phân hủy thành oxide bazơ tương ứng.',
      },
    ],
    verification_status: 'teacher_approved',
    teacher_notes: 'Thí nghiệm mẫu chuẩn mực Cấp 1. Minh họa hoàn hảo quy tắc phản ứng trao đổi tạo kết tủa và phản ứng nhiệt phân bazơ không tan.',
  },

  // MẪU 2: CO2 + Ca(OH)2 với xử lý tỉ lệ mol excess_cases (Mục 4.3 đề bài)
  {
    id: 'RX-C1-002',
    grade: 8,
    level: 1,
    curriculum_ref: 'KHTN 8 - Chương 2: Acid - Base - Oxide - Muối (Bài Oxide và Muối Carbonate)',
    reactants: [
      {
        formula: 'CO2',
        name_vi: 'Carbon dioxide (Khí cacbonic)',
        name_en: 'Carbon dioxide',
        state: 'g',
        amount: 'Sục liên tục',
      },
      {
        formula: 'Ca(OH)2',
        name_vi: 'Calcium hydroxide (Nước vôi trong)',
        name_en: 'Calcium hydroxide',
        state: 'aq',
        concentration: '0.02 M (Bão hòa)',
        amount: '20 mL',
      },
    ],
    products: [
      {
        formula: 'CaCO3',
        name_vi: 'Calcium carbonate (Canxi cacbonat)',
        name_en: 'Calcium carbonate',
        state: 's',
      },
      {
        formula: 'H2O',
        name_vi: 'Nước cất',
        name_en: 'Water',
        state: 'l',
      },
    ],
    conditions: 'Nhiệt độ phòng (25°C), sục từ từ dòng khí CO₂ qua ống dẫn khí có đầu xốp vào cốc nước vôi trong.',
    equation: 'CO2 + Ca(OH)2 -> CaCO3 + H2O',
    ionic_equation: 'CO2 + Ca^2+ + 2OH^- -> CaCO3 + H2O',
    reaction_type: 'Phản ứng giữa acidic oxide (oxit axit) và base kiềm',
    observation: {
      color_change: 'Dung dịch ban đầu trong suốt không màu.',
      precipitate: 'Xuất hiện vẩn đục màu trắng sữa (CaCO₃), sau đó vẩn đục tan dần khi sục CO₂ dư đến khi dung dịch trong trở lại.',
      gas: 'Dòng bọt khí CO₂ sục vào dung dịch.',
      temperature: 'Nhiệt độ hầu như không thay đổi.',
      sound_light: 'Âm thanh ùng ục nhẹ của bọt khí sục vào chất lỏng.',
      smell: 'Không có mùi.',
      other: 'Nếu đun nóng dung dịch trong suốt sau khi kết tủa đã tan hết (chứa Ca(HCO₃)₂), kết tủa trắng CaCO₃ sẽ xuất hiện trở lại và sủi bọt khí CO₂.',
    },
    particle_view: 'Giai đoạn đầu: Mỗi phân tử CO₂ phản ứng với 2 ion OH⁻ tạo CO₃²⁻, ion này gặp Ca²⁺ tạo tinh thể CaCO₃ không tan gây vẩn đục. Giai đoạn sau: Khi hết OH⁻, CO₂ dư kết hợp với CaCO₃ và H₂O tạo ra ion Ca²⁺ và HCO₃⁻ tan trong nước, làm nước vôi trong trở lại.',
    animation_steps: [
      {
        t: 0,
        text: 'Bắt đầu sục khí CO₂ vào cốc đựng nước vôi trong suốt Ca(OH)₂.',
        visual: 'gas_bubbling_in_clear_liquid',
      },
      {
        t: 2,
        text: 'Nước vôi trong nhanh chóng vẩn đục màu trắng sữa như nước vo gạo do tạo kết tủa CaCO₃.',
        visual: 'milky_white_cloudiness_forming',
      },
      {
        t: 5,
        text: 'Tiếp tục sục dư khí CO₂: Vẩn đục trắng tan dần từng phần.',
        visual: 'precipitate_gradually_clearing',
      },
      {
        t: 8,
        text: 'Kết tủa tan hoàn toàn, dung dịch thu được lại trong suốt như ban đầu (chứa muối tan Ca(HCO₃)₂).',
        visual: 'solution_turns_crystal_clear_again',
      },
    ],
    explanation: 'Phản ứng phụ thuộc chặt chẽ vào tỉ lệ số mol T = n(CO₂) / n(Ca(OH)₂). Giai đoạn 1 tạo muối trung hòa CaCO₃↓. Giai đoạn 2 khi CO₂ dư tiếp tục phản ứng theo phương trình: CaCO₃ + CO₂ + H₂O -> Ca(HCO₃)₂.',
    excess_cases: 'Xét tỉ lệ mol T = n(CO₂) / n(Ca(OH)₂):\n- T ≤ 1: Chỉ tạo kết tủa trắng CaCO₃, dung dịch vẩn đục cực đại khi T = 1.\n- 1 < T < 2: Tạo đồng thời hai muối CaCO₃↓ và Ca(HCO₃)₂ tan; kết tủa tan dần một phần.\n- T ≥ 2: Kết tủa trắng CaCO₃ tan hoàn toàn, tạo dung dịch muối tan Ca(HCO₃)₂ trong suốt trở lại.',
    order_matters: 'Phải sục CO₂ liên tục vào Ca(OH)₂ mới quan sát rõ chu trình "đục hóa rồi trong lại". Nếu chỉ thổi nhẹ lượng ít CO₂, chỉ quan sát được hiện tượng vẩn đục.',
    safety_note: 'Khí CO₂ không độc ở nồng độ thấp nhưng ở nồng độ cao trong phòng kín có thể gây ngạt thở. Đảm bảo phòng lab có thông gió tốt.',
    safety_level: 1,
    misconceptions: [
      'Học sinh thường nghĩ sục CO₂ vào Ca(OH)₂ chỉ có một hiện tượng duy nhất là vẩn đục trắng mà không biết rằng khi sục CO₂ dư thì kết tủa sẽ tan hoàn toàn.',
      'Học sinh nhầm lẫn bản chất tạo nhũ đá và măng đá trong hang động đá vôi (đây chính là chu trình thuận nghịch hòa tan và tái kết tủa của CaCO₃ trong tự nhiên).',
    ],
    quiz: [
      {
        question: 'Dẫn khí CO₂ từ từ đến dư vào dung dịch nước vôi trong Ca(OH)₂. Hiện tượng nào mô tả đầy đủ và chính xác nhất?',
        options: [
          'Dung dịch chỉ vẩn đục màu trắng rồi giữ nguyên không đổi',
          'Dung dịch vẩn đục trắng, sau đó kết tủa tan dần đến khi dung dịch trong suốt trở lại',
          'Xuất hiện kết tủa màu vàng không tan',
          'Dung dịch sủi bọt khí không màu và đổi sang màu hồng',
        ],
        answer: 1,
        why: 'Ban đầu tạo kết tủa CaCO₃ gây đục: CO₂ + Ca(OH)₂ -> CaCO₃↓ + H₂O. Khi CO₂ dư, kết tủa tan tạo muối axit: CaCO₃ + CO₂ + H₂O -> Ca(HCO₃)₂.',
        hint: 'Hãy chú ý từ khóa "đến dư" trong đề bài và xem xét khả năng phản ứng tiếp của muối carbonate với CO₂ và nước.',
      },
      {
        question: 'Nếu đun nóng dung dịch trong suốt thu được sau khi kết tủa đã tan hết ở thí nghiệm trên, hiện tượng tiếp tục diễn ra là gì?',
        options: [
          'Dung dịch vẫn trong suốt và không có biến đổi gì',
          'Dung dịch lại bị vẩn đục trắng trở lại và sủi bọt khí',
          'Dung dịch chuyển sang màu xanh lam',
          'Dung dịch bốc cháy với ngọn lửa màu vàng',
        ],
        answer: 1,
        why: 'Muối Ca(HCO₃)₂ kém bền nhiệt, khi đun nóng bị phân hủy tái tạo kết tủa CaCO₃ và giải phóng khí CO₂: Ca(HCO₃)₂ -> CaCO₃↓ + CO₂↑ + H₂O.',
        hint: 'Muối hiđrocacbonat (HCO₃⁻) rất nhạy cảm với nhiệt độ và dễ phân hủy thành muối trung hòa.',
      },
    ],
    verification_status: 'teacher_approved',
    teacher_notes: 'Thí nghiệm mẫu xử lý hoàn hảo trường hợp chất dư/thiếu (excess_cases). Minh họa trực quan hiện tượng phong hóa đá vôi và xâm thực địa chất karst.',
  },

  // MẪU 3: Fe + CuSO4 (Kim loại đẩy kim loại trong muối)
  {
    id: 'RX-C1-003',
    grade: 8,
    level: 1,
    curriculum_ref: 'KHTN 8 & 9 - Kim loại và Dãy hoạt động hóa học của kim loại',
    reactants: [
      {
        formula: 'Fe',
        name_vi: 'Iron (Đinh sắt/Bột sắt)',
        name_en: 'Iron',
        state: 's',
        amount: '1 chiếc đinh sạch',
      },
      {
        formula: 'CuSO4',
        name_vi: 'Copper(II) sulfate (Dung dịch đồng sunfat)',
        name_en: 'Copper(II) sulfate',
        state: 'aq',
        concentration: '0.5 M',
        amount: '15 mL',
      },
    ],
    products: [
      {
        formula: 'Cu',
        name_vi: 'Copper (Kim loại đồng)',
        name_en: 'Copper',
        state: 's',
      },
      {
        formula: 'FeSO4',
        name_vi: 'Iron(II) sulfate (Sắt(II) sunfat)',
        name_en: 'Iron(II) sulfate',
        state: 'aq',
      },
    ],
    conditions: 'Nhiệt độ phòng (25°C). Đinh sắt cần được đánh sạch gỉ bằng giấy ráp trước khi nhúng.',
    equation: 'Fe + CuSO4 -> FeSO4 + Cu',
    ionic_equation: 'Fe + Cu^2+ -> Fe^2+ + Cu',
    reaction_type: 'Phản ứng thế (Oxi hóa - khử trong dung dịch)',
    observation: {
      color_change: 'Dung dịch màu xanh lam đặc trưng của Cu²⁺ nhạt dần, chuyển dần sang màu lục rất nhạt của ion Fe²⁺.',
      precipitate: 'Có một lớp kim loại màu đỏ gạch/hồng sáng (Cu) bám chặt bên ngoài bề mặt đinh sắt.',
      gas: 'Không có khí thoát ra.',
      temperature: 'Nhiệt độ tăng nhẹ không đáng kể.',
      sound_light: 'Không có tiếng động hay phát sáng.',
      smell: 'Không mùi.',
      other: 'Nếu cân đinh sắt trước và sau phản ứng (đã rửa sạch và sấy khô), khối lượng đinh sắt tăng lên do khối lượng mol của Cu (64) lớn hơn Fe (56).',
    },
    particle_view: 'Nguyên tử Fe tại bề mặt kim loại nhường 2 electron chuyển thành cation Fe²⁺ tan vào dung dịch. Các ion Cu²⁺ trong dung dịch nhận 2 electron này trở thành nguyên tử Cu trung hòa bám ngay lên bề mặt Fe.',
    animation_steps: [
      {
        t: 0,
        text: 'Thả một chiếc đinh sắt sáng bóng vào ống nghiệm chứa dung dịch CuSO₄ màu xanh lam.',
        visual: 'iron_nail_immersed_in_blue_solution',
      },
      {
        t: 3,
        text: 'Sau 1-2 phút, lớp phủ màu đỏ gạch sáng bắt đầu xuất hiện và phủ kín phần đinh sắt ngập trong dung dịch.',
        visual: 'copper_red_layer_depositing_on_nail',
      },
      {
        t: 6,
        text: 'Màu xanh lam của dung dịch dần nhạt màu, nhường chỗ cho sắc lục rất nhạt của FeSO₄.',
        visual: 'solution_fades_from_blue_to_pale_green',
      },
    ],
    explanation: 'Theo dãy hoạt động hóa học của kim loại: Fe đứng trước Cu (thế điện cực E°(Fe²⁺/Fe) = -0.44V < E°(Cu²⁺/Cu) = +0.34V), do đó Sắt có tính khử mạnh hơn Đồng, đẩy được ion Cu²⁺ ra khỏi dung dịch muối tạo thành kim loại Cu tự do.',
    excess_cases: 'Nếu ngâm đinh sắt thật lâu trong dung dịch CuSO₄ thiếu, toàn bộ ion Cu²⁺ sẽ bị khử hết, dung dịch mất hoàn toàn màu xanh lam.',
    order_matters: 'Cần làm sạch dầu mỡ và lớp gỉ oxit trên đinh sắt để các nguyên tử Fe tiếp xúc trực tiếp với ion Cu²⁺.',
    safety_note: 'Dung dịch CuSO₄ có độc tính đối với sinh vật thủy sinh. Không đổ trực tiếp vào cống rãnh tự nhiên sau khi làm xong.',
    safety_level: 1,
    misconceptions: [
      'Học sinh thường nghĩ đinh sắt bị mòn đi thì khối lượng đinh phải giảm xuống. Thực tế: Cứ 1 mol Fe tan ra (56g) thì có 1 mol Cu bám vào (64g), do đó đinh sắt TĂNG khối lượng!',
      'Học sinh hay viết sản phẩm tạo muối Fe³⁺ (Fe₂(SO₄)₃). Cần nhấn mạnh Cu²⁺ chỉ có tính oxi hóa trung bình, chỉ oxi hóa Fe lên Fe²⁺.',
    ],
    quiz: [
      {
        question: 'Ngâm một lá sắt sạch trong 50 mL dung dịch CuSO₄. Sau một thời gian lấy lá sắt ra, rửa nhẹ và làm khô rồi đem cân. Khối lượng lá sắt thay đổi thế nào so với ban đầu?',
        options: [
          'Khối lượng lá sắt tăng lên',
          'Khối lượng lá sắt giảm đi',
          'Khối lượng lá sắt không thay đổi',
          'Không thể dự đoán được vì sắt bị ăn mòn',
        ],
        answer: 0,
        why: 'Phương trình: Fe + Cu²⁺ -> Fe²⁺ + Cu. Cứ 56 gam Fe tan vào dung dịch thì có tới 64 gam Cu giải phóng bám lên lá sắt (64 > 56), do đó khối lượng lá sắt chắc chắn tăng.',
        hint: 'Hãy so sánh khối lượng nguyên tử của Fe (56) và Cu (64) theo tỉ lệ mol 1:1 của phản ứng thế.',
      },
    ],
    verification_status: 'teacher_approved',
    teacher_notes: 'Thí nghiệm trọng tâm về dãy hoạt động kim loại và dạng bài toán tăng giảm khối lượng kinh điển trong chương trình THCS.',
  },

  // MẪU 4: HCl + NaHCO3 (Acid + Muối tạo bọt khí)
  {
    id: 'RX-C1-004',
    grade: 8,
    level: 1,
    curriculum_ref: 'KHTN 8 - Bài Tính chất hóa học của Acid và Muối (Ứng dụng thuốc đau dạ dày / Baking soda)',
    reactants: [
      {
        formula: 'HCl',
        name_vi: 'Hydrochloric acid (Axit clohiđric)',
        name_en: 'Hydrochloric acid',
        state: 'aq',
        concentration: '1.0 M',
        amount: '10 mL',
      },
      {
        formula: 'NaHCO3',
        name_vi: 'Sodium hydrogen carbonate (Baking soda)',
        name_en: 'Sodium hydrogen carbonate',
        state: 's',
        amount: '1.0 g',
      },
    ],
    products: [
      {
        formula: 'NaCl',
        name_vi: 'Sodium chloride (Muối ăn)',
        name_en: 'Sodium chloride',
        state: 'aq',
      },
      {
        formula: 'CO2',
        name_vi: 'Carbon dioxide',
        name_en: 'Carbon dioxide',
        state: 'g',
      },
      {
        formula: 'H2O',
        name_vi: 'Nước',
        name_en: 'Water',
        state: 'l',
      },
    ],
    conditions: 'Nhiệt độ phòng (25°C).',
    equation: 'HCl + NaHCO3 -> NaCl + CO2 + H2O',
    ionic_equation: 'H^+ + HCO3^- -> CO2 + H2O',
    reaction_type: 'Phản ứng trao đổi tạo chất khí và chất điện li yếu',
    observation: {
      color_change: 'Dung dịch trong suốt không đổi màu.',
      precipitate: 'Không có kết tủa; bột trắng NaHCO₃ tan hoàn toàn.',
      gas: 'Sủi bọt khí CO₂ rất mạnh, bọt khí dâng trào nhanh trong ống nghiệm.',
      temperature: 'Cảm giác thành ống nghiệm hơi mát nhẹ (phản ứng thu nhiệt nhẹ).',
      sound_light: 'Tiếng xèo xèo xì xào của bọt khí sủi trào lên mặt thoáng.',
      smell: 'Không mùi khó chịu.',
      other: 'Đưa tàn đóm đỏ hoặc que diêm đang cháy lại gần miệng ống nghiệm, ngọn lửa bị dập tắt ngay lập tức.',
    },
    particle_view: 'Ion H⁺ từ acid mạnh tấn công anion lưỡng tính HCO₃⁻ tạo acid carbonic H₂CO₃ kém bền, chất này phân rã tức thì thành phân tử khí CO₂ bay lên và phân tử H₂O.',
    animation_steps: [
      {
        t: 0,
        text: 'Cho một thìa nhỏ bột trắng baking soda (NaHCO₃) vào đáy cốc thủy tinh.',
        visual: 'white_powder_in_beaker',
      },
      {
        t: 2,
        text: 'Rót dung dịch HCl 1M vào cốc: bọt khí CO₂ lập tức sủi trào dữ dội.',
        visual: 'vigorous_effervescence_bubbles',
      },
      {
        t: 4,
        text: 'Đưa que đóm đang cháy lại gần miệng cốc: ngọn lửa lập tức tắt phụt chứng minh sinh khí CO₂.',
        visual: 'flame_extinguished_at_rim',
      },
    ],
    explanation: 'Acid HCl mạnh hơn acid H₂CO₃ nên đẩy được acid carbonic ra khỏi muối. H₂CO₃ kém bền lập tức phân hủy thành CO₂↑ và H₂O. Đây là cơ chế của viên thuốc sủi đau dạ dày trung hòa acid dịch vị thừa.',
    excess_cases: 'Khi cho đủ acid, toàn bộ bột NaHCO₃ tan hết thu được dung dịch NaCl trung tính.',
    order_matters: 'Thêm acid từ từ để tránh bọt khí trào bọt ra ngoài mặt bàn thí nghiệm.',
    safety_note: 'Bọt khí sủi mạnh có thể bắn các giọt dung dịch acid ra ngoài. Giữ khoảng cách quan sát an toàn.',
    safety_level: 1,
    misconceptions: [
      'Học sinh thường viết sản phẩm là H₂CO₃ thay vì phân rã thành CO₂ + H₂O.',
      'Nhiều em nghĩ phản ứng này tỏa nhiệt nóng bừng (như kim loại kiềm với nước), trong khi thực tế phản ứng H⁺ + HCO₃⁻ -> CO₂ + H₂O là phản ứng thu nhiệt nhẹ khiến dung dịch mát đi.',
    ],
    quiz: [
      {
        question: 'Vì sao muối NaHCO₃ (baking soda) được dùng làm thuốc chữa chứng ợ chua do thừa acid trong dạ dày?',
        options: [
          'Vì NaHCO₃ là acid mạnh giúp tiêu hóa nhanh thức ăn',
          'Vì ion HCO₃⁻ phản ứng trung hòa bớt ion H⁺ dư thừa trong dịch vị dạ dày',
          'Vì NaHCO₃ diệt khuẩn toàn bộ đường tiêu hóa',
          'Vì NaHCO₃ tạo chất kết tủa tráng bảo vệ thành dạ dày',
        ],
        answer: 1,
        why: 'Trong dịch vị dạ dày có acid HCl. Ion HCO₃⁻ nhận proton H⁺ theo phản ứng: H⁺ + HCO₃⁻ -> CO₂ + H₂O, giúp nâng pH dạ dày về mức an toàn.',
        hint: 'Hãy liên hệ tính lưỡng tính nhận proton của ion hiđrocacbonat (HCO₃⁻).',
      },
    ],
    verification_status: 'teacher_approved',
    teacher_notes: 'Thí nghiệm gắn liền với đời sống thực tế: ứng dụng làm bánh nở, chữa ợ chua dạ dày và bình chữa cháy bọt khí.',
  },

  // MẪU 5: BaCl2 + H2SO4 (Phản ứng nhận biết ion sulfate đặc trưng)
  {
    id: 'RX-C1-005',
    grade: 8,
    level: 1,
    curriculum_ref: 'KHTN 8 - Bài Muối và Nhận biết các ion trong dung dịch',
    reactants: [
      {
        formula: 'BaCl2',
        name_vi: 'Barium chloride (Bari clorua)',
        name_en: 'Barium chloride',
        state: 'aq',
        concentration: '0.2 M',
        amount: '10 mL',
      },
      {
        formula: 'H2SO4',
        name_vi: 'Sulfuric acid (Axit sunfuric loãng)',
        name_en: 'Sulfuric acid',
        state: 'aq',
        concentration: '0.5 M',
        amount: '10 mL',
      },
    ],
    products: [
      {
        formula: 'BaSO4',
        name_vi: 'Barium sulfate (Bari sunfat)',
        name_en: 'Barium sulfate',
        state: 's',
      },
      {
        formula: 'HCl',
        name_vi: 'Hydrochloric acid',
        name_en: 'Hydrochloric acid',
        state: 'aq',
      },
    ],
    conditions: 'Nhiệt độ phòng (25°C).',
    equation: 'BaCl2 + H2SO4 -> BaSO4 + 2HCl',
    ionic_equation: 'Ba^2+ + SO4^2- -> BaSO4',
    reaction_type: 'Phản ứng trao đổi tạo kết tủa siêu bền',
    observation: {
      color_change: 'Dung dịch từ trong suốt chuyển sang có vẩn đục trắng đục dày đặc.',
      precipitate: 'Xuất hiện kết tủa trắng tinh thể mịn BaSO₄ lắng nhanh xuống đáy.',
      gas: 'Không sủi bọt khí.',
      temperature: 'Nhiệt độ ổn định.',
      sound_light: 'Không.',
      smell: 'Không mùi.',
      other: 'Nếu nhỏ thêm acid mạnh dư (HCl, HNO₃), kết tủa trắng BaSO₄ trơ tuyệt đối, không tan.',
    },
    particle_view: 'Cation Ba²⁺ có ái lực cực mạnh với anion SO₄²⁻, ngay khi gặp nhau tạo thành mạng tinh thể BaSO₄ với năng lượng mạng lưới rất lớn và tích số tan cực nhỏ (Ksp ≈ 1.1 × 10⁻¹⁰), tách ra khỏi dung dịch ngay lập tức.',
    animation_steps: [
      {
        t: 0,
        text: 'Ống nghiệm chứa dung dịch BaCl₂ trong suốt không màu.',
        visual: 'clear_bacl2_solution',
      },
      {
        t: 2,
        text: 'Nhỏ từng giọt dung dịch H₂SO₄ loãng vào: từng vệt trắng như sữa hình thành ngay lập tức.',
        visual: 'dense_white_precipitate_curtains',
      },
      {
        t: 4,
        text: 'Thử thêm vài giọt acid HCl đặc vào ống nghiệm: kết tủa trắng BaSO₄ vẫn trơ trọi, hoàn toàn không tan.',
        visual: 'precipitate_persists_in_acid',
      },
    ],
    explanation: 'Phản ứng tạo muối BaSO₄ kết tủa trắng không tan trong nước và không tan trong cả acid mạnh. Đây là phản ứng đặc trưng hàng đầu dùng để nhận biết ion Ba²⁺ hoặc ion sulfate SO₄²⁻ trong hóa học phân tích.',
    excess_cases: 'Dù chất nào dư, kết tủa BaSO₄ vẫn giữ nguyên khối lượng theo chất phản ứng hết.',
    order_matters: 'Thứ tự thêm không ảnh hưởng đến kết quả phản ứng.',
    safety_note: 'Muối BaCl₂ hòa tan có độc tính cao nếu nuốt phải. Cần thu gom chất thải barium sau thực nghiệm đúng quy định.',
    safety_level: 2,
    misconceptions: [
      'Học sinh hay nhầm kết tủa BaSO₄ với CaCO₃ hoặc BaCO₃ (CaCO₃ và BaCO₃ tan sủi bọt trong HCl, còn BaSO₄ thì hoàn toàn không tan trong HCl).',
    ],
    quiz: [
      {
        question: 'Thuốc thử tốt nhất để phân biệt hai lọ dung dịch mất nhãn đựng Na₂SO₄ và NaCl là gì?',
        options: [
          'Dung dịch NaOH',
          'Dung dịch BaCl₂',
          'Quỳ tím',
          'Dung dịch phenolphthalein',
        ],
        answer: 1,
        why: 'BaCl₂ tác dụng với Na₂SO₄ tạo kết tủa trắng BaSO₄ không tan: Ba²⁺ + SO₄²⁻ -> BaSO₄↓; trong khi BaCl₂ không phản ứng với NaCl.',
        hint: 'Hãy tìm cation tạo được kết tủa đặc trưng không tan trong acid với anion sulfate SO₄²⁻.',
      },
    ],
    verification_status: 'teacher_approved',
    teacher_notes: 'Thí nghiệm chuẩn mực trong bài nhận biết ion sulfate (SO₄²⁻) của chương trình Hóa học THCS & THPT.',
  },
];

