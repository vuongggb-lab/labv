// src/pages/CurriculumPage.tsx
// Comprehensive KHTN 6 - 12 Curriculum Roadmap Aligned with GDPT 2018 (Vietnam Ministry of Education)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  Sparkles,
  FlaskConical,
  Atom,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Search,
  GraduationCap,
  Layers,
  ChevronRight,
  Zap,
} from 'lucide-react';

export interface CurriculumTopic {
  id: string;
  title: string;
  strand: 'Chất & Sự biến đổi' | 'Vật sống & Sinh học' | 'Năng lượng & Vật lý' | 'Trái đất & Bầu trời';
  description: string;
  keyPoints: string[];
  examTraps?: string;
  formula?: string;
  relatedLabId?: string;
  labLabel?: string;
}

export interface GradeCurriculum {
  grade: string;
  gradeLabel: string;
  subtitle: string;
  badgeColor: string;
  topics: CurriculumTopic[];
}

export const GDPT_CURRICULUM_DATA: GradeCurriculum[] = [
  // --- LỚP 6 ---
  {
    grade: '6',
    gradeLabel: 'Khoa Học Tự Nhiên 6',
    subtitle: 'Khởi đầu khám phá thế giới tự nhiên: Đo lường, Các thể của chất, Tách chất & Tế bào sống',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    topics: [
      {
        id: 'khtn6_ch1',
        title: 'Mở đầu KHTN & Kỹ năng đo lường',
        strand: 'Năng lượng & Vật lý',
        description: 'Làm quen với các dụng cụ đo cơ bản: thước đo chiều dài, cân đồng hồ, bình chia độ đo thể tích và nhiệt kế.',
        keyPoints: [
          'Quy tắc an toàn trong phòng thực hành KHTN',
          'Đo thể tích chất lỏng bằng ống đong chia độ (đọc ngang mặt khum)',
          'Đo khối lượng bằng cân và ước lượng độ chia nhỏ nhất (ĐCNN)',
        ],
        examTraps: 'Bẫy đọc thể tích: Phải đặt mắt ngang với đáy của mặt khum chất lỏng cong lõm (như nước).',
      },
      {
        id: 'khtn6_ch2',
        title: 'Các thể của chất & Sự chuyển thể',
        strand: 'Chất & Sự biến đổi',
        description: 'Ba thể rắn, lỏng, khí và các quá trình nóng chảy, đông đặc, bay hơi, ngưng tụ, sôi.',
        keyPoints: [
          'Chất rắn có hình dạng và thể tích xác định',
          'Chất khí lan tỏa, không có hình dạng và thể tích xác định, dễ nén',
          'Sự sôi xảy ra ở cả trên bề mặt và trong lòng khối chất lỏng',
        ],
        formula: 'Chất rắn ⇄ Chất lỏng ⇄ Chất khí',
      },
      {
        id: 'khtn6_ch3',
        title: 'Chất tinh khiết, Hỗn hợp & Phương pháp tách chất',
        strand: 'Chất & Sự biến đổi',
        description: 'Phân biệt chất tinh khiết và hỗn hợp (đồng nhất / không đồng nhất); kỹ thuật lọc, cô cạn, chiết.',
        keyPoints: [
          'Tách chất rắn không tan ra khỏi chất lỏng bằng phương pháp LỌC',
          'Tách chất rắn tan ra khỏi dung dịch bằng phương pháp CÔ CẠN (đun sôi bay hơi nước)',
          'Tách hai chất lỏng không hòa tan vào nhau bằng phễu CHIẾT (nước và dầu ăn)',
        ],
        relatedLabId: 'free_sandbox',
        labLabel: 'Tách hỗn hợp dầu ăn & nước cất',
      },
    ],
  },

  // --- LỚP 7 ---
  {
    grade: '7',
    gradeLabel: 'Khoa Học Tự Nhiên 7',
    subtitle: 'Cấu trúc nguyên tử, 20 nguyên tố đầu, Liên kết hóa học & Tốc độ chuyển động',
    badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
    topics: [
      {
        id: 'khtn7_ch1',
        title: 'Nguyên tử & Bảng tuần hoàn (20 nguyên tố đầu)',
        strand: 'Chất & Sự biến đổi',
        description: 'Hạt nhân (proton, neutron) và lớp vỏ electron. Sơ lược bảng tuần hoàn các nguyên tố hóa học.',
        keyPoints: [
          'Nguyên tử trung hòa về điện: Số proton (p) = Số electron (e)',
          'Khối lượng nguyên tử tập trung hầu hết ở hạt nhân: m ≈ p + n (amu)',
          'Bảng tuần hoàn sắp xếp theo chiều tăng dần của điện tích hạt nhân',
        ],
        formula: 'Z = Số proton = Số electron (e^-)',
        relatedLabId: 'free_sandbox',
        labLabel: 'Tra cứu Đấu trường Bảng tuần hoàn',
      },
      {
        id: 'khtn7_ch2',
        title: 'Phân tử & Liên kết hóa học cơ bản',
        strand: 'Chất & Sự biến đổi',
        description: 'Liên kết ion (cho nhận electron giữa kim loại và phi kim) và liên kết cộng hóa trị (dùng chung electron giữa các phi kim).',
        keyPoints: [
          'Liên kết ion hình thành do lực hút tĩnh điện giữa cation (+) và anion (-)',
          'Liên kết cộng hóa trị hình thành do các cặp electron dùng chung',
          'Quy tắc bát tử (Octet): Xu hướng đạt lớp vỏ ngoài cùng 8 electron bền vững',
        ],
        formula: 'Na - 1e ⟶ Na⁺  |  Cl + 1e ⟶ Cl⁻ ⟹ NaCl',
      },
    ],
  },

  // --- LỚP 8 ---
  {
    grade: '8',
    gradeLabel: 'Khoa Học Tự Nhiên 8',
    subtitle: 'Định luật bảo toàn khối lượng, Mol khí, Acid - Base - Muối & Thang đo pH',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
    topics: [
      {
        id: 'khtn8_ch1',
        title: 'Phản ứng hóa học & Định luật bảo toàn khối lượng',
        strand: 'Chất & Sự biến đổi',
        description: 'Dấu hiệu nhận biết phản ứng hóa học (đổi màu, kết tủa, sinh bọt khí, tỏa nhiệt) và định luật bảo toàn khối lượng của Lavoisier.',
        keyPoints: [
          'Tổng khối lượng các chất tham gia bằng tổng khối lượng các chất sản phẩm',
          'Trong phản ứng hóa học, liên kết giữa các nguyên tử thay đổi nhưng số nguyên tử mỗi nguyên tố được bảo toàn',
        ],
        formula: 'm_A + m_B = m_C + m_D',
        relatedLabId: 'free_sandbox',
        labLabel: 'Cân phân tích kiểm chứng bảo toàn khối lượng',
      },
      {
        id: 'khtn8_ch2',
        title: 'Acid, Base, Muối & Thang đo pH',
        strand: 'Chất & Sự biến đổi',
        description: 'Phân loại dung dịch theo môi trường acid (pH < 7), trung tính (pH = 7) và kiềm (pH > 7) bằng giấy quỳ tím và phenolphthalein.',
        keyPoints: [
          'Acid làm quỳ tím hóa đỏ, tác dụng kim loại đứng trước H giải phóng khí H₂',
          'Base tan (kiềm) làm quỳ tím hóa xanh, làm phenolphthalein hóa hồng cánh sen',
          'Phản ứng trung hòa giữa acid và base luôn tạo thành muối và nước',
        ],
        formula: 'Acid + Base ⟶ Salt + H₂O',
        relatedLabId: 'free_sandbox',
        labLabel: 'Đo pH & Nhỏ quỳ tím / Phenolphthalein',
      },
    ],
  },

  // --- LỚP 9 ---
  {
    grade: '9',
    gradeLabel: 'Khoa Học Tự Nhiên 9',
    subtitle: 'Dãy hoạt động kim loại, Hóa học hữu cơ: Rượu etylic, Acetic acid & Chất béo',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    topics: [
      {
        id: 'khtn9_ch1',
        title: 'Dãy hoạt động hóa học của kim loại',
        strand: 'Chất & Sự biến đổi',
        description: 'Quy luật tính khử của kim loại: K, Na, Ca, Mg, Al, Zn, Fe, Pb, (H), Cu, Ag, Au.',
        keyPoints: [
          'Kim loại đứng trước Mg phản ứng với nước ở nhiệt độ thường (K, Na, Ca)',
          'Kim loại đứng trước H phản ứng với acid loãng (HCl, H₂SO₄ loãng) giải phóng khí H₂',
          'Kim loại đứng trước đẩy kim loại đứng sau ra khỏi dung dịch muối',
        ],
        formula: 'Fe + CuSO₄ ⟶ FeSO₄ + Cu↓',
        relatedLabId: 'free_sandbox',
        labLabel: 'Thử phản ứng Zn, Fe, Cu, Na với Acid & Nước',
      },
      {
        id: 'khtn9_ch2',
        title: 'Hóa hữu cơ cơ bản: Cồn, Acetic acid & Ester',
        strand: 'Chất & Sự biến đổi',
        description: 'Cấu tạo nhóm -OH (alcohol), nhóm -COOH (carboxylic acid) và phản ứng ester hóa tạo mùi thơm.',
        keyPoints: [
          'Ethanol (C₂H₅OH) cháy ngọn lửa xanh mờ, tác dụng với kim loại kiềm giải phóng H₂',
          'Acetic acid (CH₃COOH) mang đầy đủ tính chất của acid yếu, làm đỏ quỳ tím',
          'Phản ứng ester hóa giữa rượu và sulfuric acid đặc làm xúc tác tạo etyl acetate',
        ],
        formula: 'C₂H₅OH + CH₃COOH ⇌ CH₃COOC₂H₅ + H₂O',
        relatedLabId: 'free_sandbox',
        labLabel: 'Mô phỏng phản ứng ester hóa',
      },
    ],
  },

  // --- LỚP 10 (THPT) ---
  {
    grade: '10',
    gradeLabel: 'Hóa Học 10 (THPT)',
    subtitle: 'Nền tảng Hóa học hiện đại: Oxi hóa - Khử, Tốc độ phản ứng & Nhóm Halogen (VIIA)',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    topics: [
      {
        id: 'thpt10_kinetics',
        title: 'Tốc độ phản ứng & Các yếu tố ảnh hưởng (Thí nghiệm dấu thập)',
        strand: 'Chất & Sự biến đổi',
        description: 'Nghiên cứu ảnh hưởng của nồng độ và nhiệt độ đến tốc độ phản ứng tạo kết tủa keo sulfur S.',
        keyPoints: [
          'Tốc độ phản ứng tỷ lệ thuận với nồng độ chất phản ứng và nhiệt độ',
          'Sulfur S sinh ra dạng vẩn đục che khuất dấu chữ thập dưới đáy cốc đun',
          'Thời gian xuất hiện vẩn đục t càng ngắn ⟹ Tốc độ v = 1/t càng lớn',
        ],
        formula: 'Na₂S₂O₃ + H₂SO₄ ⟶ Na₂SO₄ + S↓ (vàng đục) + SO₂↑ + H₂O',
        relatedLabId: 'thpt_speed_thiosulfate',
        labLabel: 'Làm thí nghiệm Tốc độ phản ứng Na₂S₂O₃',
      },
      {
        id: 'thpt10_halogen',
        title: 'Tính chất nhóm Halogen: Nước Chlorine (Cl₂) đẩy Bromine (NaBr)',
        strand: 'Chất & Sự biến đổi',
        description: 'Quy luật tính oxi hóa giảm dần từ F₂ > Cl₂ > Br₂ > I₂ trong nhóm VIIA.',
        keyPoints: [
          'Chlorine có độ âm điện lớn hơn brom, tính oxi hóa mạnh hơn brom',
          'Chlorine đẩy ion Br⁻ ra khỏi muối giải phóng đơn chất Bromine màu vàng cam hổ phách',
        ],
        formula: 'Cl₂ + 2NaBr ⟶ 2NaCl + Br₂ (dung dịch hóa vàng cam)',
        relatedLabId: 'thpt_halogen_displacement',
        labLabel: 'Làm thí nghiệm Nước clo đẩy brom NaBr',
      },
    ],
  },

  // --- LỚP 11 (THPT) ---
  {
    grade: '11',
    gradeLabel: 'Hóa Học 11 (THPT)',
    subtitle: 'Cân bằng hóa học, Chuẩn độ dung dịch, Hóa học phức chất & Ancol đa chức',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    topics: [
      {
        id: 'thpt11_titration',
        title: 'Cân bằng trong dung dịch nước & Chuẩn độ Acid - Base',
        strand: 'Chất & Sự biến đổi',
        description: 'Phương pháp phân tích thể tích xác định chính xác nồng độ dung dịch HCl bằng dung dịch chuẩn NaOH kèm chỉ thị phenolphthalein.',
        keyPoints: [
          'Đồ thị đường cong chuẩn độ bước nhảy pH quanh điểm tương đương pH = 7',
          'Chỉ thị phenolphthalein đổi từ không màu sang hồng nhạt bền trong 30 giây',
        ],
        formula: 'HCl + NaOH ⟶ NaCl + H₂O (C_A · V_A = C_B · V_B)',
        relatedLabId: 'titration',
        labLabel: 'Làm thí nghiệm Chuẩn độ Acid - Base',
      },
      {
        id: 'thpt11_ammonia_complex',
        title: 'Phản ứng tạo Phức chất Đồng - Ammonia [Cu(NH₃)₄]²⁺',
        strand: 'Chất & Sự biến đổi',
        description: 'Chuyên đề phức chất hiện đại: Kết tủa Cu(OH)₂ xanh lam nhạt bị hòa tan bởi NH₃ dư tạo phức chất màu xanh lam thẫm rực rỡ.',
        keyPoints: [
          'Phân tử NH₃ có cặp electron tự do trên nguyên tử N đóng vai trò phối tử (ligand)',
          'Ion Cu²⁺ nhận các cặp electron tạo liên kết cho - nhận bền vững',
        ],
        formula: 'Cu(OH)₂ + 4NH₃ ⟶ [Cu(NH₃)₄](OH)₂ (xanh sapphire thẫm)',
        relatedLabId: 'thpt_copper_ammonia_complex',
        labLabel: 'Làm thí nghiệm Phức Đồng - Ammonia',
      },
      {
        id: 'thpt11_polyalcohol',
        title: 'Tính chất Ancol đa chức có nhóm -OH liền kề (Glycerol + Cu(OH)₂)',
        strand: 'Chất & Sự biến đổi',
        description: 'Phản ứng đặc trưng nhận biết polyalcohol (như glycerol, etylen glycol) phân biệt với ancol đơn chức.',
        keyPoints: [
          'Tạo phức đồng - glycerol tan trong nước có màu xanh lam thẫm đặc trưng',
          'Ancol đơn chức như ethanol không có phản ứng này ở điều kiện thường',
        ],
        formula: '2C₃H₅(OH)₃ + Cu(OH)₂ ⟶ [C₃H₅(OH)₂O]₂Cu + 2H₂O',
        relatedLabId: 'thpt_polyalcohol_glycerol',
        labLabel: 'Làm thí nghiệm Glycerol tác dụng Cu(OH)₂',
      },
    ],
  },

  // --- LỚP 12 (THPT) ---
  {
    grade: '12',
    gradeLabel: 'Hóa Học 12 (THPT)',
    subtitle: 'Carbohydrate, Hợp chất chứa Nitrogen (Amine), Pin điện hóa & Ăn mòn kim loại',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    topics: [
      {
        id: 'thpt12_glucose',
        title: 'Tính chất Glucose tác dụng Cu(OH)₂ (Nhiệt độ phòng & Đun nóng)',
        strand: 'Chất & Sự biến đổi',
        description: 'Chứng minh cấu trúc glucose vừa có tính chất ancol đa chức (tạo phức xanh lam), vừa có tính chất aldehyde (khử Cu²⁺ tạo kết tủa đỏ gạch Cu₂O).',
        keyPoints: [
          'Nhiệt độ phòng: Tạo phức đồng-glucose màu xanh lam thẫm',
          'Khi đun sôi: Xuất hiện kết tủa màu đỏ gạch của copper(I) oxide Cu₂O',
        ],
        formula: 'C₆H₁₂O₆ + 2Cu(OH)₂ + NaOH ⟶ C₆H₁₁O₇Na + Cu₂O↓ (đỏ gạch) + 3H₂O',
        relatedLabId: 'thpt_glucose_cuoh2_heat',
        labLabel: 'Làm thí nghiệm Glucose + Cu(OH)₂ đun nóng',
      },
      {
        id: 'thpt12_aniline',
        title: 'Phản ứng thế ở nhân thơm của Aniline tác dụng Nước Bromine (Br₂)',
        strand: 'Chất & Sự biến đổi',
        description: 'Ảnh hưởng của nhóm amino (-NH₂) làm tăng mật độ electron ở các vị trí ortho và para, tạo kết tủa trắng 2,4,6-tribromoaniline.',
        keyPoints: [
          'Aniline làm mất màu nước brom ngay ở điều kiện thường không cần xúc tác',
          'Sinh ra kết tủa trắng dùng làm thuốc thử nhận biết aniline',
        ],
        formula: 'C₆H₅NH₂ + 3Br₂ ⟶ C₆H₂Br₃NH₂↓ (kết tủa trắng) + 3HBr',
        relatedLabId: 'thpt_aniline_bromine',
        labLabel: 'Làm thí nghiệm Aniline + Nước Bromine',
      },
      {
        id: 'thpt12_corrosion',
        title: 'Hiện tượng Ăn mòn điện hóa học (Pin Fe - Cu trong Acid H₂SO₄)',
        strand: 'Chất & Sự biến đổi',
        description: 'Cơ chế ăn mòn điện hóa: Sắt (anode) bị ăn mòn mãnh liệt, electron truyền sang dây đồng (cathode) giải phóng khí H₂ ồ ạt.',
        keyPoints: [
          'Điều kiện ăn mòn điện hóa: Hai điện cực khác nhau tiếp xúc và cùng nhúng vào chất điện ly',
          'Khí H₂ thoát ra chủ yếu trên bề mặt kim loại đồng (cực dương)',
        ],
        formula: 'Anode (Fe): Fe ⟶ Fe²⁺ + 2e  |  Cathode (Cu): 2H⁺ + 2e ⟶ H₂↑',
        relatedLabId: 'thpt_electrochemical_corrosion',
        labLabel: 'Làm thí nghiệm Ăn mòn điện hóa Fe-Cu',
      },
    ],
  },
];

export const CurriculumPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');

  const [selectedGrade, setSelectedGrade] = useState<string>('10');
  const [searchQuery, setSearchQuery] = useState('');

  const activeGradeData = GDPT_CURRICULUM_DATA.find((g) => g.grade === selectedGrade) || GDPT_CURRICULUM_DATA[4];

  // Search filter across topics
  const filteredTopics = activeGradeData.topics.filter((topic) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      topic.title.toLowerCase().includes(q) ||
      topic.description.toLowerCase().includes(q) ||
      (topic.formula && topic.formula.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex-1 bg-slate-50 text-slate-800 flex flex-col py-8">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
              <BookOpen className="w-3.5 h-3.5 text-cyan-600" />
              <span>Chương Trình GDPT 2018 Toàn Diện // Lớp 6 – 12</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 tracking-tight">
              Khung Lộ Trình <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">Khoa Học Tự Nhiên</span>
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
              Mạch kiến thức chuẩn hóa theo 3 bộ SGK (Kết nối tri thức, Cánh diều, Chân trời sáng tạo) tích hợp trực tiếp liên kết thực hành phòng lab ảo tương ứng.
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm chủ đề, PTHH, hiện tượng..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 shadow-sm"
            />
          </div>
        </div>

        {/* 7 Grade Switcher Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-2">
          {GDPT_CURRICULUM_DATA.map((item) => {
            const isActive = selectedGrade === item.grade;
            return (
              <button
                key={item.grade}
                onClick={() => setSelectedGrade(item.grade)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/20 font-extrabold scale-105'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-xs'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>{item.gradeLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Grade Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-50/80 via-white to-blue-50/80 border border-cyan-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${activeGradeData.badgeColor}`}>
                {activeGradeData.gradeLabel}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {filteredTopics.length} chuyên đề trọng tâm
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              {activeGradeData.subtitle}
            </h2>
          </div>

          <Link
            to="/virtual-lab"
            className="self-start sm:self-auto px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm transition-all flex items-center space-x-1.5 shrink-0 active:scale-95"
          >
            <FlaskConical className="w-4 h-4" />
            <span>Mở Bàn Thực Nghiệm Ảo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Topics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredTopics.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400">
              <Search className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold">Không tìm thấy chuyên đề nào khớp với từ khóa "{searchQuery}"</p>
            </div>
          ) : (
            filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white rounded-3xl border border-slate-200 hover:border-cyan-400 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                      {topic.strand}
                    </span>
                    {topic.relatedLabId && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Có Lab Ảo</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
                    {topic.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {topic.description}
                  </p>

                  {/* Key points list */}
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-700 flex items-center space-x-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Kiến thức trọng tâm:</span>
                    </div>
                    <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc">
                      {topic.keyPoints.map((pt, i) => (
                        <li key={i} className="leading-tight">{pt}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Formula banner */}
                  {topic.formula && (
                    <div className="p-3 rounded-xl bg-cyan-50/50 border border-cyan-100 font-mono text-xs text-cyan-900 font-bold overflow-x-auto shadow-inner">
                      🧪 {topic.formula}
                    </div>
                  )}

                  {/* Exam Traps if any */}
                  {topic.examTraps && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start space-x-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Lưu ý đề thi: </strong>
                        <span>{topic.examTraps}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom CTA Button */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    GDPT 2018 Chuẩn
                  </span>

                  {topic.relatedLabId ? (
                    <Link
                      to={topic.relatedLabId.startsWith('thpt_') ? `/virtual-lab?preset=${topic.relatedLabId}` : topic.relatedLabId === 'titration' ? `/lab/titration` : `/virtual-lab`}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-xs transition-all active:scale-95"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>{topic.labLabel || 'Vào Bàn Thí Nghiệm'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link
                      to="/virtual-lab"
                      className="inline-flex items-center space-x-1 text-xs font-semibold text-cyan-600 hover:text-cyan-700"
                    >
                      <span>Mở phòng lab tự do</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default CurriculumPage;
