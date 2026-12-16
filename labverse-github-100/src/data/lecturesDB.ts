// src/data/lecturesDB.ts
// Dữ liệu Hệ thống Bài giảng Online chuẩn Chương trình GDPT 2018 (Danh pháp IUPAC)

export interface TeacherVideoOption {
  id: string;
  teacherName: string;
  style: string;
  duration: string;
  embedUrl: string; // YouTube embed URL or interactive canvas lecture fallback
}

export interface LessonExercise {
  id: string;
  type: 'true_false' | 'short_answer';
  question: string;
  correctAnswer: string; // 'Đúng' | 'Sai' or exact short answer
  explanation: string;
}

export interface LessonReaction {
  equation: string;
  phenomenon: string;
}

export interface LectureLesson {
  id: string;
  title: string;
  videos: TeacherVideoOption[];
  summaryCards: Array<{ title: string; formula?: string; content: string }>;
  reactions: LessonReaction[];
  exercises: LessonExercise[];
  relatedLab3DIds: Array<{ presetId: string; title: string; description: string }>;
}

export interface LectureChapter {
  id: string;
  title: string;
  lessons: LectureLesson[];
}

export interface LectureGrade {
  id: string;
  label: string;
  chapters: LectureChapter[];
}

export interface LectureLevel {
  id: 'thcs' | 'thpt' | 'daihoc';
  label: string;
  grades: LectureGrade[];
}

const makeDefaultVideos = (_topic: string): TeacherVideoOption[] => [];

export const LECTURES_TREE: LectureLevel[] = [
  {
    id: 'thcs',
    label: 'THCS (Môn KHTN — Phân môn Hóa)',
    grades: [
      {
        id: 'khtn8',
        label: 'KHTN Lớp 8',
        chapters: [
          {
            id: 'khtn8_c1',
            title: 'Phản ứng hóa học, Mol & Tỉ khối',
            lessons: [
              {
                id: 'khtn8_l1',
                title: 'Biến đổi hóa học & Định luật bảo toàn khối lượng',
                videos: makeDefaultVideos('Biến đổi hóa học'),
                summaryCards: [
                  {
                    title: 'Định luật Bảo toàn khối lượng',
                    formula: 'm(chất tham gia) = m(sản phẩm)',
                    content: 'Trong một phản ứng hóa học, tổng khối lượng của các chất sản phẩm bằng tổng khối lượng của các chất tham gia phản ứng.',
                  },
                  {
                    title: 'Khái niệm Mol & Tỉ khối khí',
                    formula: 'n = m / M  |  d(A/B) = M(A) / M(B)',
                    content: '1 mol chứa 6,022 × 10²³ hạt vi mô. Ở điều kiện chuẩn (25°C, 1 bar), 1 mol khí chiếm thể tích 24,79 lít.',
                  },
                ],
                reactions: [
                  { equation: 'Zn + 2HCl → ZnCl₂ + H₂↑', phenomenon: 'Zinc tan dần, sủi bọt khí Hydrogen không màu.' },
                  { equation: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl', phenomenon: 'Xuất hiện kết tủa trắng Barium sulfate.' },
                ],
                exercises: [
                  {
                    id: 'ex1',
                    type: 'true_false',
                    question: 'Ở điều kiện chuẩn (25°C, 1 bar), thể tích của 1 mol bất kỳ chất khí nào đều bằng 24,79 lít.',
                    correctAnswer: 'Đúng',
                    explanation: 'Theo GDPT 2018, thể tích mol chất khí ở điều kiện chuẩn (25°C, 1 bar) là 24,79 L/mol.',
                  },
                  {
                    id: 'ex2',
                    type: 'short_answer',
                    question: 'Tính khối lượng mol (g/mol) của Sodium hydroxide (NaOH) biết Na=23, O=16, H=1:',
                    correctAnswer: '40',
                    explanation: 'M(NaOH) = 23 + 16 + 1 = 40 g/mol.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'naoh_cuso4_precipitate',
                    title: 'Phản ứng tạo kết tủa Cu(OH)₂',
                    description: 'Kiểm chứng định luật bảo toàn khối lượng với phản ứng trao đổi ion.',
                  },
                ],
              },
            ],
          },
          {
            id: 'khtn8_c2',
            title: 'Dung dịch & Acid - Base - Muối - Oxide',
            lessons: [
              {
                id: 'khtn8_l2',
                title: 'Acid, Base, Thang pH và Chỉ thị màu',
                videos: makeDefaultVideos('Acid Base pH'),
                summaryCards: [
                  {
                    title: 'Acid & Base theo GDPT 2018',
                    formula: 'pH < 7 (Acid) | pH = 7 (Trung tính) | pH > 7 (Base)',
                    content: 'Acid làm quỳ tím hóa đỏ. Base tan (kiềm) làm quỳ tím hóa xanh và Phenolphthalein hóa hồng cánh sen.',
                  },
                  {
                    title: 'Phân loại 4 nhóm Oxide, Acid, Base & Muối',
                    formula: 'Oxide base / Oxide acid / Oxide lưỡng tính (Al₂O₃, ZnO) / Oxide trung tính (CO, NO)',
                    content: 'Acid làm quỳ tím hóa đỏ. Base tan (kiềm: KOH, NaOH, Ba(OH)₂, Ca(OH)₂) làm quỳ tím hóa xanh và Phenolphthalein hóa hồng. Base không tan (Cu(OH)₂, Fe(OH)₃) không đổi màu chỉ thị và bị nhiệt phân. Hydroxide lưỡng tính (Al(OH)₃, Zn(OH)₂) tan trong cả acid và kiềm.',
                  },
                  {
                    title: 'Điều kiện Phản ứng Trao đổi ion',
                    formula: 'Sản phẩm có ít nhất 1 chất: Kết tủa (↓) | Chất khí (↑) | Điện li yếu (H₂O)',
                    content: 'Nếu sản phẩm đều tan và phân li mạnh thì không xảy ra phản ứng. Ví dụ: FeCl₃ (vàng nâu) + 3NaOH → Fe(OH)₃↓ (nâu đỏ) + 3NaCl; AlCl₃ + 3NaOH → Al(OH)₃↓ (keo trắng), nếu NaOH dư kết tủa tan tạo Na[Al(OH)₄].',
                  },
                ],
                reactions: [
                  { equation: 'NaOH + HCl → NaCl + H₂O', phenomenon: 'Phản ứng trung hòa, dung dịch chứa Phenolphthalein mất màu hồng.' },
                  { equation: '2NaOH + CuSO₄ → Cu(OH)₂↓ + Na₂SO₄', phenomenon: 'Xuất hiện kết tủa keo xanh lam Copper(II) hydroxide.' },
                  { equation: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl', phenomenon: 'Xuất hiện kết tủa nâu đỏ Iron(III) hydroxide.' },
                  { equation: 'AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl  (dư NaOH: Al(OH)₃ + NaOH → Na[Al(OH)₄])', phenomenon: 'Kết tủa keo trắng xuất hiện đến cực đại rồi tan dần khi NaOH dư.' },
                ],
                exercises: [
                  {
                    id: 'ex3',
                    type: 'true_false',
                    question: 'Dung dịch Sodium hydroxide (NaOH) làm chất chỉ thị Phenolphthalein chuyển sang màu hồng.',
                    correctAnswer: 'Đúng',
                    explanation: 'Môi trường kiềm (pH > 8,2) làm Phenolphthalein chuyển màu hồng cánh sen.',
                  },
                  {
                    id: 'ex4',
                    type: 'short_answer',
                    question: 'Giá trị pH của nước cất tinh khiết ở 25°C là bao nhiêu?',
                    correctAnswer: '7',
                    explanation: 'Nước cất trung tính có pH = 7.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'acid_base_titration',
                    title: 'Trung hòa NaOH bằng HCl',
                    description: 'Thực hành nhỏ giọt HCl vào NaOH có chỉ thị Phenolphthalein trong Lab 3D.',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'khtn9',
        label: 'KHTN Lớp 9',
        chapters: [
          {
            id: 'khtn9_c1',
            title: 'Kim loại, Phi kim & Hợp chất hữu cơ',
            lessons: [
              {
                id: 'khtn9_l1',
                title: 'Dãy hoạt động hóa học của kim loại',
                videos: makeDefaultVideos('Dãy hoạt động kim loại'),
                summaryCards: [
                  {
                    title: 'Dãy hoạt động hóa học & Bẫy Kim loại + Muối',
                    formula: 'K, Na, Ba, Ca, Mg, Al, Zn, Fe, Ni, Sn, Pb, (H), Cu, Hg, Ag, Pt, Au',
                    content: 'Kim loại đứng trước H đẩy được H₂ khỏi HCl, H₂SO₄ loãng (Fe chỉ lên hóa trị II). CẢNH BÁO BẪY: Cho kim loại tan trong nước (K, Na, Ca, Ba) vào dung dịch muối CuSO₄ thì kim loại tác dụng với nước trước tạo kiềm + H₂↑, sau đó kiềm tác dụng với muối tạo kết tủa Cu(OH)₂↓ xanh lơ!',
                  },
                  {
                    title: 'Nhiệt phân chất rắn (Base không tan & Muối Carbonate)',
                    formula: '2Fe(OH)₃ —t°→ Fe₂O₃ (đỏ nâu) + 3H₂O  |  CaCO₃ —t°→ CaO + CO₂↑',
                    content: 'Muối carbonate kim loại kiềm (Na₂CO₃, K₂CO₃) bền với nhiệt, không bị nhiệt phân.',
                  },
                ],
                reactions: [
                  { equation: 'Fe + CuSO₄ → FeSO₄ + Cu↓', phenomenon: 'Copper màu đỏ cam bám lên thanh Iron, dung dịch xanh lam nhạt dần sang xanh lục nhạt.' },
                  { equation: '2Na + 2H₂O → 2NaOH + H₂↑', phenomenon: 'Sodium nóng chảy chạy trên mặt nước, tỏa nhiệt và sủi bọt khí Hydrogen.' },
                  { equation: '2NaOH + CuSO₄ → Cu(OH)₂↓ + Na₂SO₄', phenomenon: 'Kết tủa xanh lơ Cu(OH)₂ tạo thành khi cho Na vào dung dịch CuSO₄.' },
                ],
                exercises: [
                  {
                    id: 'ex5',
                    type: 'true_false',
                    question: 'Kim loại Copper (Cu) tan được trong dung dịch Hydrochloric acid (HCl) loãng giải phóng khí H₂.',
                    correctAnswer: 'Sai',
                    explanation: 'Copper đứng sau Hydrogen trong dãy hoạt động hóa học nên không phản ứng với HCl loãng.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'fe_cuso4_displacement',
                    title: 'Iron đẩy Copper khỏi CuSO₄',
                    description: 'Quan sát lớp Copper đỏ cam kết tủa trên bề mặt thanh Iron.',
                  },
                  {
                    presetId: 'na_water_exothermic',
                    title: 'Sodium tác dụng với nước',
                    description: 'Mô phỏng phản ứng tỏa nhiệt của kim loại kiềm với H₂O.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'thpt',
    label: 'THPT (Môn Hóa học — GDPT 2018)',
    grades: [
      {
        id: 'hoa10',
        label: 'Hóa học Lớp 10',
        chapters: [
          {
            id: 'hoa10_c1',
            title: 'Cấu tạo nguyên tử, Bảng tuần hoàn & Liên kết',
            lessons: [
              {
                id: 'hoa10_l1',
                title: 'Cấu hình electron & Quy luật biến đổi tuần hoàn',
                videos: makeDefaultVideos('Cấu tạo nguyên tử'),
                summaryCards: [
                  {
                    title: 'Thứ tự mức năng lượng & Lớp vỏ',
                    formula: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰...',
                    content: 'Số thứ tự ô = Z = p = e. Số thứ tự chu kì = số lớp electron. Số electron hóa trị quyết định tính chất hóa học đặc trưng.',
                  },
                ],
                reactions: [
                  { equation: 'Na → Na⁺ + 1e  |  Cl + 1e → Cl⁻', phenomenon: 'Hình thành liên kết ion giữa kim loại kiềm và halogen.' },
                ],
                exercises: [
                  {
                    id: 'ex6',
                    type: 'short_answer',
                    question: 'Nguyên tử Sodium (Z = 11) có bao nhiêu electron ở lớp ngoài cùng?',
                    correctAnswer: '1',
                    explanation: 'Cấu hình electron của Na (Z=11) là 1s² 2s² 2p⁶ 3s¹, có 1 electron lớp ngoài cùng.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'na_water_exothermic',
                    title: 'Tính khử mạnh của Sodium (Nhóm IA)',
                    description: 'Minh họa tính kim loại mạnh của nguyên tố nhóm IA.',
                  },
                ],
              },
            ],
          },
          {
            id: 'hoa10_c2',
            title: 'Phản ứng Oxi hóa - Khử, Năng lượng, Tốc độ & Halogen',
            lessons: [
              {
                id: 'hoa10_l2',
                title: 'Phản ứng Oxi hóa - Khử & Nhóm Halogen',
                videos: makeDefaultVideos('Oxi hóa khử Halogen'),
                summaryCards: [
                  {
                    title: 'Chất khử - Chất oxi hóa',
                    formula: 'Khử cho — O nhận',
                    content: 'Chất khử nhường electron (số oxi hóa tăng). Chất oxi hóa nhận electron (số oxi hóa giảm).',
                  },
                  {
                    title: 'Nhận biết ion Halide (Cl⁻, Br⁻, I⁻) & Đẩy Halogen',
                    formula: 'Ag⁺ + Cl⁻ → AgCl↓ (trắng) | AgBr↓ (vàng nhạt) | AgI↓ (vàng đậm)',
                    content: 'Tính oxi hóa giảm dần: F₂ > Cl₂ > Br₂ > I₂. Cl₂ (vàng lục) đẩy được Br₂ (vàng cam) và I₂ (nâu sẫm) ra khỏi muối NaBr, NaI. Không dùng H₂SO₄ đặc điều chế HBr, HI tinh khiết vì chúng khử ngược H₂SO₄ đặc tạo Br₂/I₂ và SO₂/H₂S.',
                  },
                ],
                reactions: [
                  { equation: 'HCl + AgNO₃ → AgCl↓ + HNO₃', phenomenon: 'Tạo kết tủa trắng Silver chloride không tan trong acid mạnh.' },
                  { equation: 'Cl₂ + 2NaBr → 2NaCl + Br₂', phenomenon: 'Dung dịch chuyển từ không màu sang màu vàng cam.' },
                  { equation: 'Cl₂ + 2NaOH → NaCl + NaClO + H₂O', phenomenon: 'Khí Cl₂ vàng lục bị hấp thụ tạo nước Javel tẩy màu.' },
                ],
                exercises: [
                  {
                    id: 'ex7',
                    type: 'true_false',
                    question: 'Trong phản ứng Zn + 2HCl → ZnCl₂ + H₂, nguyên tử Zinc đóng vai trò là chất khử.',
                    correctAnswer: 'Đúng',
                    explanation: 'Số oxi hóa của Zn tăng từ 0 lên +2 (nhường 2 electron), nên Zn là chất khử.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'fe_cuso4_displacement',
                    title: 'Phản ứng Oxi hóa - Khử Fe + CuSO₄',
                    description: 'Quan sát quá trình Fe khử ion Cu²⁺ thành kim loại Cu.',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'hoa11',
        label: 'Hóa học Lớp 11',
        chapters: [
          {
            id: 'hoa11_c1',
            title: 'Cân bằng hóa học, Nitrogen - Sulfur & Hữu cơ',
            lessons: [
              {
                id: 'hoa11_l1',
                title: 'Sulfuric acid đặc & Chuẩn độ Acid - Base',
                videos: makeDefaultVideos('Sulfuric acid và chuẩn độ'),
                summaryCards: [
                  {
                    title: 'Sulfuric acid đặc & Nitrogen – Sulfur',
                    formula: 'Cu + 2H₂SO₄(đặc) —t°→ CuSO₄ + SO₂↑ + 2H₂O',
                    content: 'H₂SO₄ đặc có tính oxi hóa mạnh và tính háo nước (làm đường saccharose hóa đen và trào bọt). Al, Fe, Cr bị thụ động hóa trong HNO₃ đặc nguội và H₂SO₄ đặc nguội. Tuyệt đối không rót nước vào H₂SO₄ đặc.',
                  },
                  {
                    title: 'Phức chất Copper(II) – Ammonia & Phản ứng Hữu cơ lớp 11',
                    formula: 'Cu(OH)₂↓ + 4NH₃ → [Cu(NH₃)₄](OH)₂ (xanh lam thẫm)',
                    content: 'Quy tắc Markovnikov (cộng HX vào alkene bất đối), Alk-1-yne + AgNO₃/NH₃ tạo kết tủa vàng nhạt, Glycerol hòa tan Cu(OH)₂ tạo dung dịch xanh lam thẫm, Phenol + Br₂ tạo kết tủa trắng.',
                  },
                ],
                reactions: [
                  { equation: 'Cu + 2H₂SO₄(đặc) —t°→ CuSO₄ + SO₂↑ + 2H₂O', phenomenon: 'Khí SO₂ mùi hắc sủi bọt, dung dịch chuyển màu xanh lam.' },
                  { equation: 'NH₃ + HCl → NH₄Cl', phenomenon: 'Xuất hiện khói trắng dày đặc.' },
                  { equation: 'SO₂ + Br₂ + 2H₂O → H₂SO₄ + 2HBr', phenomenon: 'Nước Bromine màu vàng nâu bị mất màu hoàn toàn.' },
                ],
                exercises: [
                  {
                    id: 'ex8',
                    type: 'true_false',
                    question: 'Khi pha loãng Sulfuric acid đặc, phải rót từ từ nước vào acid.',
                    correctAnswer: 'Sai',
                    explanation: 'Phải rót từ từ acid vào nước và khuấy nhẹ để tránh sôi bắn acid gây bỏng.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'cu_h2so4_conc_heat',
                    title: 'Cu + H₂SO₄ đặc nóng',
                    description: 'Đun nóng Copper trong Sulfuric acid đặc bằng đèn cồn 3D.',
                  },
                  {
                    presetId: 'acid_base_titration',
                    title: 'Chuẩn độ NaOH bằng HCl',
                    description: 'Thực hành chuẩn độ acid - base với Phenolphthalein.',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'hoa12',
        label: 'Hóa học Lớp 12',
        chapters: [
          {
            id: 'hoa12_c1',
            title: 'Ester - Lipid, Carbohydrate, Pin điện & Kim loại',
            lessons: [
              {
                id: 'hoa12_l1',
                title: 'Pin điện hóa, Điện phân & Đại cương Kim loại',
                videos: makeDefaultVideos('Pin điện và Đại cương kim loại'),
                summaryCards: [
                  {
                    title: 'Thế điện cực chuẩn & Pin Galvani',
                    formula: 'E°(pin) = E°(cathode) - E°(anode)',
                    content: 'Tại cực âm (Anode) xảy ra quá trình oxi hóa; tại cực dương (Cathode) xảy ra quá trình khử.',
                  },
                  {
                    title: 'Quy tắc thứ tự Điện phân dung dịch (Điện cực trơ)',
                    formula: 'Cathode: Au³⁺ > Ag⁺ > Fe³⁺ > Cu²⁺ > H⁺ > ... > H₂O  |  Anode: S²⁻ > I⁻ > Br⁻ > Cl⁻ > OH⁻ > H₂O',
                    content: 'Ion IA, IIA, Al³⁺ không bị khử trong dung dịch mà H₂O bị khử tạo H₂↑ + 2OH⁻. Gốc SO₄²⁻, NO₃⁻, F⁻ không bị oxi hóa mà H₂O bị oxi hóa tạo O₂↑ + 4H⁺.',
                  },
                  {
                    title: 'Kim loại IA, IIA, Nước cứng & Phức chất (Hóa 12)',
                    formula: 'Màu ngọn lửa: Li⁺ (đỏ tía), Na⁺ (vàng), K⁺ (tím), Ca²⁺ (đỏ cam), Ba²⁺ (lục)',
                    content: 'Phức chất: [Cu(H₂O)₆]²⁺ (xanh lam) + 4NH₃ → [Cu(NH₃)₄]²⁺ (xanh lam thẫm); + 4Cl⁻ → [CuCl₄]²⁻ (vàng). Nhận biết Fe³⁺ bằng KSCN tạo phức đỏ máu [Fe(SCN)(H₂O)₅]²⁺.',
                  },
                  {
                    title: 'Hữu cơ 12: Ester, Carbohydrate, Amine – Protein & Polymer',
                    formula: 'Glucose + Cu(OH)₂/OH⁻ —t°→ Cu₂O↓ (đỏ gạch)  |  Biuret (tripeptide+) → tím',
                    content: 'Aniline + nước Br₂ tạo kết tủa trắng 2,4,6-tribromoaniline. Glucose, Fructose, Maltose tráng bạc; Saccharose chỉ hòa tan Cu(OH)₂ thành xanh lam chứ không tráng bạc.',
                  },
                ],
                reactions: [
                  { equation: 'Fe + Cu²⁺ → Fe²⁺ + Cu↓', phenomenon: 'Cặp oxi hóa - khử Fe²⁺/Fe có thế điện cực chuẩn nhỏ hơn Cu²⁺/Cu.' },
                  { equation: '2CuSO₄ + 2H₂O —đpdd→ 2Cu + O₂↑ + 2H₂SO₄', phenomenon: 'Đồng đỏ bám cathode, khí O₂ thoát ở anode, pH giảm.' },
                  { equation: '2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑', phenomenon: 'Nhôm tan trong kiềm và sủi bọt khí Hydrogen.' },
                ],
                exercises: [
                  {
                    id: 'ex9',
                    type: 'short_answer',
                    question: 'Hằng số Faraday F có giá trị gần đúng bằng bao nhiêu C/mol?',
                    correctAnswer: '96500',
                    explanation: 'Hằng số Faraday F = 96500 C/mol.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'fe_cuso4_displacement',
                    title: 'Thế điện cực cặp Fe - Cu',
                    description: 'Quan sát trực tiếp phản ứng giữa Fe và ion Cu²⁺.',
                  },
                ],
              },
              {
                id: 'hoa12_l2',
                title: 'Bảng màu Kết tủa, Dung dịch Ion, Chất khí & Mẹo phân biệt',
                videos: [],
                summaryCards: [
                  {
                    title: 'Bảng màu sắc các Chất kết tủa (Vô cơ & Hữu cơ)',
                    formula: 'Trắng: BaSO₄, AgCl, CaCO₃ | Keo trắng: Al(OH)₃ | Xanh lơ: Cu(OH)₂ | Nâu đỏ: Fe(OH)₃ | Đỏ gạch: Cu₂O',
                    content: 'Vàng nhạt: AgBr, AgC≡CAg, CHI₃ | Vàng đậm: AgI, PbI₂ | Vàng: S, Ag₃PO₄, BaCrO₄ | Trắng xanh (hóa nâu đỏ): Fe(OH)₂ | Đen: CuS, FeS, Ag₂S, PbS | Nâu đen: MnO₂ | Trắng hữu cơ: 2,4,6-tribromophenol & 2,4,6-tribromoaniline.',
                  },
                  {
                    title: 'Bảng màu Dung dịch Ion & Phức chất',
                    formula: 'Cu²⁺ (xanh lam) | [Cu(NH₃)₄]²⁺ (xanh lam thẫm) | [CuCl₄]²⁻ (vàng) | Fe²⁺ (xanh lục nhạt) | Fe³⁺ (vàng nâu) | [Fe(SCN)]²⁺ (đỏ máu)',
                    content: 'Cr³⁺ (xanh lục) | CrO₄²⁻ (vàng, kiềm) ⇌ Cr₂O₇²⁻ (da cam, acid) | MnO₄⁻ (tím) | Phức Biuret (tím) | Tinh bột + I₂ (xanh tím) | Nước Br₂ (vàng nâu).',
                  },
                  {
                    title: 'Nhận biết Chất khí & Mẹo phân biệt nhanh',
                    formula: 'Cl₂ (vàng lục) | NO₂ (nâu đỏ) | NO (hóa nâu ngoài KK) | SO₂ (mùi hắc, mất màu Br₂) | H₂S (trứng thối) | NH₃ (mùi khai, xanh quỳ)',
                    content: 'MẸO PHÂN BIỆT: (1) CO₂ vs SO₂ → dùng nước Br₂ hoặc KMnO₄ (SO₂ làm mất màu). (2) BaSO₄ vs AgCl → dùng NH₃ dư (AgCl tan). (3) Al(OH)₃ vs Mg(OH)₂ → dùng NaOH dư (Al(OH)₃ tan). (4) Fe²⁺ vs Fe³⁺ → dùng NaOH hoặc KMnO₄/H⁺.',
                  },
                ],
                reactions: [
                  { equation: 'Ag⁺ + Cl⁻ → AgCl↓ (trắng) | Ag⁺ + Br⁻ → AgBr↓ (vàng nhạt) | Ag⁺ + I⁻ → AgI↓ (vàng đậm)', phenomenon: 'Phân biệt các ion halide bằng dung dịch AgNO₃.' },
                  { equation: '[Fe(H₂O)₆]³⁺ + SCN⁻ → [Fe(SCN)(H₂O)₅]²⁺ (đỏ máu) + H₂O', phenomenon: 'Nhận biết siêu nhạy ion Fe³⁺ bằng KSCN.' },
                  { equation: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ (trắng) + 3HBr', phenomenon: 'Phenol làm mất màu nước Bromine và tạo kết tủa trắng.' },
                ],
                exercises: [
                  {
                    id: 'ex_tra1',
                    type: 'true_false',
                    question: 'Có thể dùng dung dịch nước Bromine (Br₂) để phân biệt hai khí CO₂ và SO₂.',
                    correctAnswer: 'Đúng',
                    explanation: 'SO₂ có tính khử nên làm mất màu nước Bromine, còn CO₂ không phản ứng.',
                  },
                  {
                    id: 'ex_tra2',
                    type: 'short_answer',
                    question: 'Nhỏ dung dịch KSCN vào dung dịch FeCl₃ thu được phức chất có màu gì?',
                    correctAnswer: 'đỏ máu',
                    explanation: 'Phức chất [Fe(SCN)(H₂O)₅]²⁺ có màu đỏ máu đặc trưng.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'kscn_fecl3_complex',
                    title: 'Phức đỏ máu Fe³⁺ + KSCN',
                    description: 'Thực hành nhận biết Fe³⁺ trong Phòng Lab 3D.',
                  },
                  {
                    presetId: 'saponification',
                    title: 'Phản ứng Xà phòng hóa chất béo',
                    description: 'Đun nóng chất béo với NaOH trong Phòng Lab 3D.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'daihoc',
    label: 'Đại học (Hóa Đại Cương & Chuyên Ngành)',
    grades: [
      {
        id: 'dh_daicuong',
        label: 'Hóa Đại Cương & Nhiệt Động Học',
        chapters: [
          {
            id: 'dh_dc_c1',
            title: 'Nhiệt động hóa học, Động hóa học & Cân bằng ion',
            lessons: [
              {
                id: 'dh_dc_l1',
                title: 'Biến thiên Enthalpy (ΔH), Entropy (ΔS) & Năng lượng tự do Gibbs (ΔG)',
                videos: [],
                summaryCards: [
                  {
                    title: 'Tiêu chuẩn tự diễn biến của phản ứng (ΔG)',
                    formula: 'ΔG = ΔH - T·ΔS',
                    content: 'Ở nhiệt độ T và áp suất không đổi: ΔG < 0 phản ứng tự diễn biến theo chiều thuận; ΔG = 0 hệ đạt trạng thái cân bằng.',
                  },
                  {
                    title: 'Phương trình Nernst cho điện cực',
                    formula: 'E = E° + (0,0592 / n) · lg([Ox]/[Kh]) (ở 25°C)',
                    content: 'Tính thế điện cực thực tế khi nồng độ ion khác 1M.',
                  },
                ],
                reactions: [
                  { equation: 'NaOH + HCl → NaCl + H₂O (ΔH° = -57,3 kJ/mol)', phenomenon: 'Phản ứng trung hòa acid mạnh - base mạnh tỏa nhiệt đặc trưng.' },
                ],
                exercises: [
                  {
                    id: 'ex_dh1',
                    type: 'true_false',
                    question: 'Ở điều kiện đẳng nhiệt đẳng áp, một phản ứng có ΔG < 0 thì có thể tự diễn biến theo chiều thuận.',
                    correctAnswer: 'Đúng',
                    explanation: 'Theo nhiệt động lực học, ΔG < 0 là điều kiện cần và đủ để quá trình tự diễn biến ở T, P không đổi.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'acid_base_titration',
                    title: 'Đo nhiệt & pH phản ứng trung hòa',
                    description: 'Theo dõi biến thiên pH và nhiệt độ tỏa ra trong Lab 3D.',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'dh_phantich',
        label: 'Hóa Phân Tích & Phức Chất',
        chapters: [
          {
            id: 'dh_pt_c1',
            title: 'Chuẩn độ Acid-Base, Kết tủa & Phức chất',
            lessons: [
              {
                id: 'dh_pt_l1',
                title: 'Đường cong chuẩn độ & Tích số tan (K_sp)',
                videos: [],
                summaryCards: [
                  {
                    title: 'Tích số tan (Solubility Product - K_sp)',
                    formula: 'AgCl(s) ⇌ Ag⁺ + Cl⁻  |  K_sp = [Ag⁺][Cl⁻] ≈ 1,8 × 10⁻¹⁰',
                    content: 'Kết tủa xuất hiện khi tích số ion vượt quá giá trị tích số tan K_sp ở nhiệt độ xác định.',
                  },
                ],
                reactions: [
                  { equation: 'Ag⁺ + Cl⁻ → AgCl↓ (trắng)', phenomenon: 'Tạo kết tủa Silver chloride trắng không tan trong HNO₃.' },
                  { equation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓ (trắng)', phenomenon: 'Tạo kết tủa Barium sulfate rất ít tan (K_sp ≈ 1,1 × 10⁻¹⁰).' },
                ],
                exercises: [
                  {
                    id: 'ex_dh2',
                    type: 'short_answer',
                    question: 'Kết tủa xuất hiện khi tích số ion Q so với tích số tan K_sp như thế nào? (Nhập: lớn hơn / nhỏ hơn)',
                    correctAnswer: 'lớn hơn',
                    explanation: 'Khi Q > K_sp, dung dịch quá bão hòa và xuất hiện kết tủa.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'naoh_cuso4_precipitate',
                    title: 'Thí nghiệm tạo kết tủa Cu(OH)₂',
                    description: 'Quan sát sự hình thành kết tủa trong Phòng Lab 3D.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
