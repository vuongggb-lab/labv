// src/components/common/GlobalAITutor.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BotMessageSquare,
  X,
  Send,
  Sparkles,
  BookOpen,
  GraduationCap,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Flame,
  Atom,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { sound } from '../../services/soundService';

interface GlobalAITutorProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

interface ExamLabGuide {
  id: string;
  title: string;
  titleEn: string;
  grade: string;
  chemicalEquation: string;
  phenomenon: string;
  phenomenonEn: string;
  examTrap: string;
  examTrapEn: string;
  presetLink?: string;
}

export const GlobalAITutor: React.FC<GlobalAITutorProps> = ({
  isOpen,
  onClose,
  onOpen,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');

  const [activeTab, setActiveTab] = useState<'chat' | 'curriculum' | 'examQuiz'>('chat');
  const [inputQuestion, setInputQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: isEn
        ? 'Hello! I am your 24/7 LabVerse Chemistry AI Tutor. Ask me any question regarding high school chemistry (Grade 10-12), chemical mechanisms, redox balance, or experimental exam questions!'
        : 'Chào em! Thầy là Gia sư Hóa học LabVerse AI 24/7. Thầy luôn ở đây để giúp em giải đáp mọi thắc mắc về Hóa học 10, 11, 12, giải thích hiện tượng thí nghiệm, cơ chế phản ứng và các bẫy đề thi THPT Quốc Gia môn Hóa. Em cần thầy hỗ trợ nội dung nào?',
      time: new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Exam core labs database
  const examGuides: ExamLabGuide[] = [
    {
      id: 'silver_mirror',
      title: '1. Thí nghiệm tráng bạc của Glucose (Hóa 12)',
      titleEn: '1. Silver Mirror Reaction of Glucose (Grade 12)',
      grade: 'Hóa 12 — Trọng Tâm Đề Thi',
      chemicalEquation: 'CH₂OH[CHOH]₄CHO + 2[Ag(NH₃)₂]OH ──t°──> CH₂OH[CHOH]₄COONH₄ + 2Ag↓ + 3NH₃ + H₂O',
      phenomenon: 'Thành trong ống nghiệm sáng bóng như gương soi do bạc kim loại kết tủa bám chặt.',
      phenomenonEn: 'Inner test tube wall forms a bright reflective silver mirror of metallic Ag.',
      examTrap: '⚠️ Bẫy đề thi: (1) Phải rửa ống nghiệm thật sạch bằng kiềm/nước cất. (2) Đun cách thủy ở 60-70°C, TUYỆT ĐỐI không lắc ống nghiệm (nếu lắc bạc sẽ bị vẩn đen dạng hạt không bám gương). (3) Fructose cũng có phản ứng tráng bạc vì trong môi trường kiềm chuyển hóa thành Glucose.',
      examTrapEn: '⚠️ Exam Trap: Water bath heat only (60-70°C) WITHOUT shaking, otherwise black colloidal silver precipitates instead of a shiny mirror.',
      presetLink: '/virtual-lab',
    },
    {
      id: 'biuret_test',
      title: '2. Phản ứng màu Biuret nhận biết Protein (Hóa 12)',
      titleEn: '2. Biuret Color Test for Proteins (Grade 12)',
      grade: 'Hóa 12 — Trọng Tâm Đề Thi',
      chemicalEquation: 'Protein + Cu(OH)₂ / NaOH ⟶ Phức chất màu tím đặc trưng',
      phenomenon: 'Xuất hiện màu tím violet đặc trưng của phức đồng - peptit.',
      phenomenonEn: 'Characteristic violet-purple coloration of copper-peptide coordination complex.',
      examTrap: '⚠️ Bẫy đề thi: (1) Phải có từ 2 liên kết peptit trở lên (tripeptit trở lên mới có phản ứng Biuret; đipeptit KHÔNG CÓ). (2) Cu(OH)₂ phải được tạo mới bằng cách nhỏ CuSO₄ vào NaOH dư.',
      examTrapEn: '⚠️ Exam Trap: Dipeptides do NOT give Biuret reaction (minimum 2 peptide bonds / tripeptide required).',
      presetLink: '/virtual-lab',
    },
    {
      id: 'ester_synth',
      title: '3. Điều chế Este Etyl Axetat (Hóa 12)',
      titleEn: '3. Ethyl Acetate Ester Synthesis (Grade 12)',
      grade: 'Hóa 12 — Câu Hỏi Thực Nghiệm',
      chemicalEquation: 'CH₃COOH + C₂H₅OH ⇌ H₂SO₄ đ, t° ⇌ CH₃COOC₂H₅ + H₂O',
      phenomenon: 'Chất lỏng tách 2 lớp rõ rệt, lớp este nhẹ nổi lên trên có mùi thơm ngọt hoa quả.',
      phenomenonEn: 'Immiscible two-layer phase separation; upper fragrant ester layer floats on aqueous phase.',
      examTrap: '⚠️ Bẫy đề thi: (1) Vai trò H₂SO₄ đặc: vừa xúc tác vừa hút nước chuyển dịch cân bằng thuận. (2) Đá bọt: điều hòa sôi tránh trào. (3) Thêm NaCl bão hòa để tăng tỉ trọng dung dịch giúp este dễ tách lớp và giảm độ tan este. (4) Ống sinh hàn: nước làm mát đi vào từ đầu dưới, ra ở đầu trên.',
      examTrapEn: '⚠️ Exam Trap: Saturated NaCl increases aqueous density aiding phase separation; condenser water enters bottom and exits top.',
      presetLink: '/virtual-lab',
    },
    {
      id: 'saponification_lab',
      title: '4. Thí nghiệm Xà phòng hóa chất béo (Hóa 12)',
      titleEn: '4. Fat Saponification & Soap Making (Grade 12)',
      grade: 'Hóa 12 — Trọng Tâm Đề Thi',
      chemicalEquation: '(RCOO)₃C₃H₅ + 3NaOH ──t°──> 3RCOONa (Xà phòng đóng bánh) + C₃H₅(OH)₃',
      phenomenon: 'Sau khi thêm dung dịch NaCl bão hòa, xà phòng màu trắng ngà kết tinh đóng bánh nổi lên trên mặt nước.',
      phenomenonEn: 'Adding saturated NaCl salts out creamy white soap curds floating on the surface.',
      examTrap: '⚠️ Bẫy đề thi: Trong quá trình đun phải liên tục thêm nước cất để giữ thể tích không đổi tránh hỗn hợp bị cạn cháy; NaCl bão hòa dùng để kết tinh tách xà phòng (muối natri của axit béo).',
      examTrapEn: '⚠️ Exam Trap: Add distilled water periodically to prevent dry scorching; NaCl salts out insoluble soap.',
      presetLink: '/virtual-lab',
    },
    {
      id: 'starch_iodine_lab',
      title: '5. Phản ứng màu Hồ tinh bột + Iốt (Hóa 12)',
      titleEn: '5. Starch - Iodine Color Reaction (Grade 12)',
      grade: 'Hóa 12 — Thực Nghiệm',
      chemicalEquation: 'Tinh bột + I₂ ⇌ Phức chất màu xanh tím (mất màu khi đun t° > 60°C)',
      phenomenon: 'Dung dịch xuất hiện màu xanh tím đậm. Đun nóng mất màu, làm nguội lại hiện màu xanh tím.',
      phenomenonEn: 'Deep blue-violet complex forms. Decolorizes cleanly on heating and returns on cooling.',
      examTrap: '⚠️ Bẫy đề thi: Đây là hiện tượng vật lý do phân tử I₂ chui vào khoảng trống lòng xoắn của amilozơ, KHÔNG PHẢI phản ứng hóa học phá vỡ liên kết.',
      examTrapEn: '⚠️ Exam Trap: Physical inclusion complex within helical amylose coils, NOT chemical covalent bonding.',
      presetLink: '/virtual-lab',
    },
    {
      id: 'titration_lab',
      title: '6. Chuẩn độ Axit - Bazơ (HCl + NaOH) (Hóa 11)',
      titleEn: '6. Acid - Base Titration (Grade 11)',
      grade: 'Hóa 11 — Chuẩn Độ Thực Nghiệm',
      chemicalEquation: 'HCl + NaOH ⟶ NaCl + H₂O  [Bước nhảy pH 4.0 → 10.0]',
      phenomenon: 'Tại điểm tương đương (pH ≈ 7), 1 giọt NaOH dư làm phenolphthalein từ không màu đổi sang màu hồng nhạt bền trong 30 giây.',
      phenomenonEn: 'At equivalence point, one drop of excess NaOH turns clear solution to persistent faint pink.',
      examTrap: '⚠️ Bẫy đề thi: Điểm kết thúc chuẩn độ dừng ở màu HỒNG NHẠT BỀN VỮNG. Nếu dung dịch hóa HỒNG ĐẬM nghĩa là đã nhỏ dư nhiều NaOH gây sai số thừa!',
      examTrapEn: '⚠️ Exam Trap: Stop titration at faint persistent pink (pH ~8.3). Vivid magenta pink means overtitrated!',
      presetLink: '/virtual-lab',
    },
  ];

  // Practice Quiz Questions (Standard 4-statement True/False format)
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, boolean>>({});

  const sampleExamQuestion = {
    prompt: isEn
      ? 'Practical Question (National Exam Format): Conduct an experiment to prepare ethyl acetate by adding 2 mL of absolute ethanol, 2 mL of glacial acetic acid, and 1 mL of concentrated H₂SO₄ into a test tube containing boiling chips. Heat gently in a water bath at 65-70°C for 10 minutes, cool down, and add 2 mL of saturated NaCl solution. Which of the following statements are TRUE (Đ) or FALSE (S)?'
      : 'Câu hỏi thực hành (Định dạng đề thi THPTQG mới): Tiến hành thí nghiệm điều chế etyl axetat: Cho vào ống nghiệm 2 mL ancol etylic nguyên chất, 2 mL axit axetic băng và 1 mL H₂SO₄ đặc, thêm vài viên đá bọt. Lắc đều rồi đun cách thủy ở 65-70°C trong 10-15 phút. Sau đó để nguội, thêm 2 mL dung dịch NaCl bão hòa. Cho các phát biểu sau:',
    statements: [
      {
        id: 's1',
        text: isEn ? '(a) Concentrated H₂SO₄ acts both as a catalyst and a dehydrating agent to shift equilibrium favorably.' : '(a) Axit H₂SO₄ đặc vừa đóng vai trò là chất xúc tác, vừa hút nước làm cân bằng chuyển dịch theo chiều thuận.',
        isCorrect: true,
        explanation: isEn ? 'TRUE. H₂SO₄ absorbs water formed, shifting equilibrium to produce more ester.' : 'ĐÚNG. H₂SO₄ đặc hút nước sinh ra, theo nguyên lý Le Chatelier cân bằng chuyển dịch tạo thêm este.',
      },
      {
        id: 's2',
        text: isEn ? '(b) Boiling chips prevent violent localized bumping and ensure smooth boiling.' : '(b) Thêm các viên đá bọt nhằm mục đích làm chất xúc tác cho phản ứng este hóa.',
        isCorrect: false,
        explanation: isEn ? 'FALSE. Boiling chips regulate vapor nucleation and prevent liquid eruption, NOT a catalyst.' : 'SAI. Đá bọt là chất trơ điều hòa quá trình sôi tránh sôi cục bộ gây trào hỗn hợp, không có tính xúc tác.',
      },
      {
        id: 's3',
        text: isEn ? '(c) Saturated NaCl is added to increase the density of the aqueous layer, facilitating ester layer separation.' : '(c) Thêm dung dịch NaCl bão hòa để tăng khối lượng riêng lớp chất lỏng bên dưới, giúp este dễ tách lớp.',
        isCorrect: true,
        explanation: isEn ? 'TRUE. Ester has lower density (~0.90 g/mL) than brine (~1.20 g/mL) and lower solubility in salt water.' : 'ĐÚNG. Etyl axetat nhẹ hơn nước muối và ít tan trong dung dịch muối nên dễ dàng nổi lên trên thành lớp riêng biệt.',
      },
      {
        id: 's4',
        text: isEn ? '(d) Replacing glacial acetic acid with dilute vinegar (5%) will significantly increase the reaction yield.' : '(d) Có thể thay axit axetic nguyên chất bằng giấm ăn 5% thì hiệu suất phản ứng este hóa sẽ tăng cao hơn.',
        isCorrect: false,
        explanation: isEn ? 'FALSE. Vinegar contains 95% water, which shifts equilibrium backwards according to Le Chatelier principle.' : 'SAI. Giấm ăn chứa 95% nước, làm cân bằng chuyển dịch mạnh theo chiều nghịch (thủy phân este) khiến hiệu suất giảm mạnh.',
      },
    ],
  };

  const handleSelectQuiz = (statementId: string, value: boolean) => {
    setSelectedAnswers(prev => ({ ...prev, [statementId]: value }));
  };

  const handleSendQuestion = (textToSend?: string) => {
    const q = (textToSend || inputQuestion).trim();
    if (!q) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q,
      time: new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setIsTyping(true);
    sound.playDropSound();

    // Intelligent AI response generation
    setTimeout(() => {
      let aiText = '';
      const lower = q.toLowerCase();

      if (lower.includes('tráng bạc') || lower.includes('glucose') || lower.includes('silver')) {
        aiText = isEn
          ? '💡 Silver Mirror Mechanism (Grade 12):\nGlucose carries a terminal aldehyde group (-CHO). Under gentle heating with Tollens reagent [Ag(NH₃)₂]OH, the aldehyde is oxidized to ammonium gluconate while Ag⁺ ions are reduced to elemental silver: C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH ──t°──> C₅H₁₁O₅-COONH₄ + 2Ag↓ + 3NH₃ + H₂O. The silver forms a brilliant reflective mirror on clean glass!'
          : '💡 Giải thích hiện tượng Tráng Bạc của Glucose (Hóa 12):\nGlucose ở dạng mạch hở chứa nhóm chức andehit (-CHO). Khi đun nóng nhẹ với thuốc thử Tollens [Ag(NH₃)₂]OH, nhóm -CHO bị oxi hóa thành muối amoni gluconat, đồng thời cation Ag⁺ bị khử thành kim loại bạc Ag: C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH ──t°──> C₅H₁₁O₅-COONH₄ + 2Ag↓ + 3NH₃ + H₂O. Lớp bạc sinh ra bám chặt vào thành ống nghiệm nhẵn bóng tạo thành lớp gương soi lấp lánh!';
      } else if (lower.includes('biuret') || lower.includes('protein') || lower.includes('lòng trắng')) {
        aiText = isEn
          ? '💡 Biuret Color Test Mechanism (Grade 12):\nIn an alkaline medium (NaOH), Cu(OH)₂ reacts with molecules possessing two or more peptide bonds (-CO-NH-) to form a chelate coordination complex with a striking royal violet-purple color. Key exam trap: Dipeptides do NOT give this test; tripeptides and proteins do!'
          : '💡 Cơ chế Phản ứng màu Biuret với Protein (Hóa 12):\nTrong môi trường kiềm (NaOH), Cu(OH)₂ phản ứng với các phân tử có từ 2 liên kết peptit (-CO-NH-) trở lên tạo thành phức chất màu tím violet đặc trưng giữa Cu²⁺ và các nguyên tử nitơ. Chú ý đề thi hay bẫy: Đipeptit chỉ có 1 liên kết peptit nên KHÔNG CÓ phản ứng Biuret; tripeptit và protein (lòng trắng trứng) có phản ứng màu tím!';
      } else if (lower.includes('este') || lower.includes('etyl axetat') || lower.includes('nacl')) {
        aiText = isEn
          ? '💡 Esterification & Saturated NaCl Role:\nEthyl acetate CH₃COOC₂H₅ has low density (~0.90 g/mL). Saturated NaCl increases the density of the bottom aqueous layer (~1.20 g/mL) and reduces ester solubility (salting out), causing the sweet-smelling ester to cleanly separate as the upper floating layer!'
          : '💡 Vai trò của NaCl bão hòa trong điều chế Este & Xà phòng hóa:\nEtyl axetat có khối lượng riêng nhỏ hơn nước (~0.90 g/mL). Thêm dung dịch NaCl bão hòa giúp tăng khối lượng riêng của lớp nước bên dưới (~1.20 g/mL) và làm giảm độ tan của este, khiến este tách lớp nổi hẳn lên trên bề mặt rất rõ rệt và thu được mùi thơm hoa quả!';
      } else if (lower.includes('oxi hóa') || lower.includes('thăng bằng') || lower.includes('cân bằng') || lower.includes('redox')) {
        aiText = isEn
          ? '💡 4-Step Electron Balance Method for Redox Reactions:\n1. Identify elements with changing oxidation numbers.\n2. Write oxidation and reduction half-reactions.\n3. Determine balancing multiplier so: Total e lost = Total e gained.\n4. Place coefficients into equation and balance spectator ions (metals -> non-metals -> H -> check O).'
          : '💡 Quy tắc 4 bước Thăng bằng Electron (Chuẩn GDPT 2018):\nBước 1: Xác định các nguyên tố có số oxi hóa thay đổi trước và sau phản ứng.\nBước 2: Viết các quá trình oxi hóa (nhường e) và quá trình khử (nhận e).\nBước 3: Tìm bội chung nhỏ nhất để: Tổng số electron nhường = Tổng số electron nhận.\nBước 4: Đặt hệ số vào phương trình và cân bằng theo thứ tự: Kim loại ⟶ Gốc axit/Phi kim ⟶ Môi trường H⁺ ⟶ Kiểm tra lại bằng số nguyên tử Oxi.';
      } else {
        aiText = isEn
          ? `Great question regarding "${q}"! In the 2018 Chemistry curriculum, this phenomenon is rooted in electronic structure and chemical equilibrium. Would you like me to guide you step-by-step through the reaction equation or explain the molecular orbital changes?`
          : `Thắc mắc rất hay của em về "${q}"! Trong chương trình Hóa học GDPT 2018, bản chất của hiện tượng này gắn liền với cân bằng hóa học và liên kết nguyên tử. Em muốn thầy phân tích sâu hơn về phương trình ion thu gọn hay các câu hỏi bẫy trắc nghiệm liên quan đến phần này?`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiText,
          time: new Date().toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
      sound.playSuccessChime();
    }, 700);
  };

  return (
    <>
      {/* Floating Trigger Widget at Bottom-Right */}
      <button
        onClick={onOpen}
        className="fixed bottom-6 right-6 z-40 group flex items-center space-x-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white p-3.5 sm:px-4 sm:py-3.5 rounded-full shadow-xl shadow-blue-500/25 border border-white/20 transition-all duration-300 hover:scale-105 active:scale-95 no-print"
        title="Mở Gia sư Hóa học LabVerse AI 24/7"
      >
        <div className="relative">
          <BotMessageSquare className="w-5 h-5 text-white" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse" />
        </div>
        <div className="hidden sm:block text-left pr-1">
          <div className="text-xs font-black tracking-tight leading-none">
            LabVerse AI 24/7
          </div>
          <div className="text-[10px] text-cyan-200 font-medium leading-tight mt-0.5">
            {isEn ? 'Live Chemistry Mentor' : 'Gia Sư Hóa Học THPT'}
          </div>
        </div>
      </button>

      {/* Slide-out AI Tutor Drawer Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in no-print">
          <div className="bg-white w-full sm:max-w-xl h-full sm:h-[92vh] sm:rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-slide-in-right">
            
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-white text-slate-900 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shadow-md shadow-cyan-600/20">
                  <BotMessageSquare className="w-5 h-5 text-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-sm tracking-tight text-slate-900">
                      {t('aiTutor.title', 'Gia Sư Khoa Học LabVerse AI 24/7')}
                    </h3>
                    <span className="text-[9px] uppercase font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      24/7 Live
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {t('aiTutor.subtitle', 'Đồng hành cùng học sinh THCS-THPT — Chuẩn GDPT 2018')}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="p-2 border-b border-slate-200 bg-slate-50 flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                  activeTab === 'chat'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <BotMessageSquare className="w-3.5 h-3.5" />
                <span>{t('aiTutor.tabChat', 'Hỏi Đáp 24/7')}</span>
              </button>

              <button
                onClick={() => setActiveTab('curriculum')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                  activeTab === 'curriculum'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{t('aiTutor.tabCurriculum', 'Thí Nghiệm Trọng Tâm')}</span>
              </button>

              <button
                onClick={() => setActiveTab('examQuiz')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                  activeTab === 'examQuiz'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t('aiTutor.tabPractice', 'Trắc Nghiệm Đúng/Sai')}</span>
              </button>
            </div>

            {/* TAB 1: 24/7 CHAT */}
            {activeTab === 'chat' && (
              <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
                
                {/* Messages stream */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap shadow-sm ${
                          m.sender === 'user'
                            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-xs font-medium'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex items-center space-x-1.5 p-3 rounded-2xl bg-white border border-slate-200 w-24 shadow-sm">
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" />
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce delay-150" />
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce delay-300" />
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Prompts Chips */}
                <div className="p-3 border-t border-slate-200 bg-white">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-cyan-600" />
                    <span>{t('aiTutor.quickPromptsTitle', 'Câu hỏi trọng tâm ôn thi KHTN & THPT 2018:')}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-1">
                    {[
                      t('aiTutor.q1', 'Giải thích hiện tượng tráng bạc của Glucose và ứng dụng?'),
                      t('aiTutor.q2', 'Cách phân biệt phản ứng màu Biuret với ancol đa chức?'),
                      t('aiTutor.q3', 'Tại sao khi xà phòng hóa phải thêm dung dịch NaCl bão hòa?'),
                      t('aiTutor.q4', 'Quy tắc 4 bước thăng bằng electron cho phản ứng oxi hóa khử?'),
                    ].map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendQuestion(chip)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-50 hover:bg-cyan-50 hover:text-cyan-800 text-slate-700 whitespace-nowrap transition-colors border border-slate-200 hover:border-cyan-300"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Bar */}
                <div className="p-3 border-t border-slate-200 bg-white flex items-center space-x-2">
                  <input
                    type="text"
                    value={inputQuestion}
                    onChange={(e) => setInputQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendQuestion()}
                    placeholder={t('aiTutor.askPlaceholder', 'Hỏi thầy AI: Vì sao Cu tan trong HNO3 nhưng không tan trong HCl?...')}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-sm"
                  />
                  <button
                    onClick={() => handleSendQuestion()}
                    disabled={!inputQuestion.trim()}
                    className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white font-bold transition-all shadow-sm active:scale-95"
                    title={t('aiTutor.send', 'Gửi câu hỏi')}
                  >
                    <Send className="w-4 h-4 text-white" />
                  </button>
                </div>

              </div>
            )}

            {/* TAB 2: EXAM CORE LABS (THPTQG 2018) */}
            {activeTab === 'curriculum' && (
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
                <div className="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-900 leading-relaxed">
                  {t('aiTutor.examAlert', '💡 Mẹo đề thi: Câu hỏi thực nghiệm thường bẫy về thứ tự cho hóa chất, vai trò của đá bọt và hiện tượng quan sát bằng mắt thường.')}
                </div>

                {examGuides.map((guide) => (
                  <div
                    key={guide.id}
                    className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-cyan-300 transition-all space-y-2.5 shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-200">
                          {guide.grade}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 mt-1.5">
                          {isEn ? guide.titleEn : guide.title}
                        </h4>
                      </div>
                    </div>

                    <div className="font-mono text-xs font-semibold text-cyan-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-inner">
                      {guide.chemicalEquation}
                    </div>

                    <div className="text-xs text-slate-700 space-y-1.5">
                      <div>
                        <span className="font-bold text-slate-900">
                          {isEn ? 'Visual Phenomenon:' : 'Hiện tượng quan sát:'}
                        </span>{' '}
                        <span>{isEn ? guide.phenomenonEn : guide.phenomenon}</span>
                      </div>
                      <div className="text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 mt-1.5 font-medium leading-relaxed">
                        {isEn ? guide.examTrapEn : guide.examTrap}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: EXAM PRACTICAL QUIZ (ĐÚNG / SAI THEO Ý A, B, C, D) */}
            {activeTab === 'examQuiz' && (
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-cyan-600 text-white font-mono">
                      {isEn ? 'Format 2025/2026' : 'Ma Trận THPT Mới'}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {isEn ? 'True/False 4-Statement Item' : 'Câu hỏi Đúng / Sai theo 4 ý'}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-slate-800 leading-relaxed">
                    {sampleExamQuestion.prompt}
                  </p>

                  <div className="space-y-3 pt-2">
                    {sampleExamQuestion.statements.map((stmt) => {
                      const userChoice = selectedAnswers[stmt.id];
                      const isCorrect = userChoice === stmt.isCorrect;

                      return (
                        <div
                          key={stmt.id}
                          className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                        >
                          <div className="text-xs text-slate-700 leading-relaxed font-medium">
                            {stmt.text}
                          </div>

                          <div className="flex items-center space-x-3 pt-1">
                            <button
                              onClick={() => handleSelectQuiz(stmt.id, true)}
                              disabled={quizSubmitted}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                userChoice === true
                                  ? 'bg-cyan-600 text-white shadow-sm'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {isEn ? 'True (Đúng)' : 'Đúng'}
                            </button>
                            <button
                              onClick={() => handleSelectQuiz(stmt.id, false)}
                              disabled={quizSubmitted}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                userChoice === false
                                  ? 'bg-cyan-600 text-white shadow-sm'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {isEn ? 'False (Sai)' : 'Sai'}
                            </button>

                            {quizSubmitted && (
                              <span
                                className={`text-xs font-bold flex items-center space-x-1 ${
                                  isCorrect ? 'text-emerald-600' : 'text-rose-600'
                                  }`}
                              >
                                {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                                <span>{isCorrect ? (isEn ? 'Correct!' : 'Chính xác!') : (isEn ? 'Incorrect!' : 'Chưa đúng!')}</span>
                              </span>
                            )}
                          </div>

                          {quizSubmitted && (
                            <div className="text-[11px] text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 mt-1 shadow-sm">
                              {stmt.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    {!quizSubmitted ? (
                      <button
                        onClick={() => {
                          setQuizSubmitted(true);
                          sound.playSuccessChime();
                        }}
                        disabled={Object.keys(selectedAnswers).length < 4}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition-all active:scale-95"
                      >
                        {isEn ? 'Check Answers & View AI Analysis' : 'Kiểm Tra Đáp Án & Xem Lời Giải Thích AI'}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setQuizSubmitted(false);
                          setSelectedAnswers({});
                        }}
                        className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-sm"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Try Again' : 'Làm Lại Bài Này'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
};
