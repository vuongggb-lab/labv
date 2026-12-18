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
  type: 'true_false' | 'short_answer' | 'mcq';
  question: string;
  options?: string[];
  correctAnswer: string; // 'Đúng' | 'Sai', exact short answer, or exact option string / index
  explanation: string;
  yccd?: string;
  source?: string;
}

export interface LessonStepGuide {
  title: string;
  instruction: string;
  observation: string;
  takeaway: string;
}

export interface LessonReaction {
  equation: string;
  phenomenon: string;
}

export interface LectureLesson {
  id: string;
  title: string;
  interactiveSimId?: 'khtn6_b16' | 'khtn6_b17' | 'khtn6_all';
  stepGuides?: LessonStepGuide[];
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
        id: 'khtn6',
        label: 'KHTN Lớp 6 (Kết nối tri thức)',
        chapters: [
          {
            id: 'khtn6_c4',
            title: 'Chương IV: Hỗn hợp • Tách chất ra khỏi hỗn hợp',
            lessons: [
              {
                id: 'khtn6_b16',
                title: 'Bài 16: Hỗn hợp các chất',
                interactiveSimId: 'khtn6_b16',
                videos: makeDefaultVideos('Hỗn hợp các chất'),
                stepGuides: [
                  {
                    title: 'Bước 1: Phân biệt Chất tinh khiết & Hỗn hợp (Hình 16.1)',
                    instruction: 'So sánh nước cất pha tiêm, thìa bạc, bình khí O₂ với nước đường, nước cam và nước biển; kéo thanh pha thêm nước vào cốc nước cam.',
                    observation: 'Nước cất chỉ có 1 chất duy nhất (sôi đúng 100°C). Nước cam khi pha thêm nước thì màu và vị nhạt dần.',
                    takeaway: 'Chất tinh khiết chỉ gồm 1 chất duy nhất. Hỗn hợp gồm từ 2 chất trở lên, tính chất phụ thuộc thành phần.',
                  },
                  {
                    title: 'Bước 2: Hòa tan Đường/Muối bằng Đũa khuấy (Hình 16.2)',
                    instruction: 'Xúc thìa đường vào cốc nước rồi cầm đũa thủy tinh khuấy đều trong lòng cốc.',
                    observation: 'Hạt đường tách thành những hạt vô cùng nhỏ phân bố đồng đều trong nước, tạo dung dịch trong suốt.',
                    takeaway: 'Đường là chất tan, nước là dung môi, nước đường là dung dịch (hỗn hợp đồng nhất).',
                  },
                  {
                    title: 'Bước 3: So sánh Dung dịch · Huyền phù · Nhũ tương (Hình 16.3)',
                    instruction: 'Khuấy/lắc 3 cốc: Nước đường, Nước bột sắn dây, Dầu ăn + Nước rồi bấm "Để yên 30 phút".',
                    observation: 'Nước đường vẫn trong suốt; bột sắn dây (huyền phù) lắng xuống đáy; dầu ăn + nước (nhũ tương) tách thành 2 lớp.',
                    takeaway: 'Dung dịch đồng nhất; huyền phù (rắn-lỏng) và nhũ tương (lỏng-lỏng) là hỗn hợp không đồng nhất.',
                  },
                  {
                    title: 'Bước 4: Yếu tố ảnh hưởng độ tan & Bể cá Oxygen (Hình 16.4 – 16.5)',
                    instruction: 'Thử độ tan trong 3 ống nghiệm, tăng nhiệt độ nước hòa tan đường (20°C → 100°C), và bật/tắt máy sục O₂ trong bể cá.',
                    observation: 'Đường/muối tan, bột đá vôi không tan. Nước nóng làm đường tan nhiều hơn (204g → 487g) nhưng làm khí O₂ thoát ra khiến cá ngạt.',
                    takeaway: 'Khi tăng nhiệt độ: chất rắn thường tan nhiều & nhanh hơn, ngược lại chất khí tan ít hơn.',
                  },
                ],
                summaryCards: [
                  {
                    title: '1. Chất tinh khiết và Hỗn hợp (SGK trang 56)',
                    formula: 'Chất tinh khiết = 1 chất duy nhất  |  Hỗn hợp ≥ 2 chất trộn lẫn',
                    content: 'Chất tinh khiết có tính chất vật lí xác định (VD: nước tinh khiết sôi ở 100°C, nóng chảy ở 0°C; khí O₂ hóa lỏng ở -183°C). Hỗn hợp (nước cam, nước biển, nước đường) có tính chất thay đổi tùy thuộc thành phần các chất.',
                  },
                  {
                    title: '2. Dung dịch — Huyền phù — Nhũ tương (SGK trang 56–57)',
                    formula: 'Dung dịch (Đồng nhất) = Dung môi + Chất tan',
                    content: '• Dung dịch: Hỗn hợp đồng nhất, trong suốt (VD: nước đường, nước muối, giấm ăn).\n• Huyền phù: Hạt chất rắn lơ lửng trong chất lỏng, đục, để yên lắng đáy (VD: nước phù sa, nước bột sắn dây).\n• Nhũ tương: Giọt chất lỏng lơ lửng trong chất lỏng khác, không đồng nhất (VD: sữa tươi, dầu ăn lắc với nước — vì vậy hộp sữa thường ghi "Lắc đều trước khi sử dụng").',
                  },
                  {
                    title: '3. Khả năng tan & Yếu tố ảnh hưởng (SGK trang 58–59)',
                    formula: 'Ở 20°C: 100 mL nước hòa tan 204 g đường  |  Ở 100°C: hòa tan 487 g đường',
                    content: '• Rắn, lỏng, khí đều có thể tan trong nước (đường tan nhiều, muối tan khá nhiều, đá vôi hầu như không tan).\n• Chất rắn tan nhanh và nhiều hơn khi: Tăng nhiệt độ, Khuấy trộn, Nghiền nhỏ mịn.\n• Ngược lại, chất khí (O₂ trong bể cá, CO₂ trong nước ngọt) tan ÍT HƠN khi nhiệt độ tăng!',
                  },
                  {
                    title: '4. Em có biết? — Hòn Trống Mái (Vịnh Hạ Long)',
                    formula: '1 m³ nước chỉ hòa tan khoảng 15 g đá vôi (CaCO₃)',
                    content: 'Đá vôi được coi là không tan trong nước vì tan cực ít. Tuy nhiên qua hàng triệu năm, nước mưa, nước sông và nước biển vẫn bào mòn núi đá vôi tạo nên những kỳ quan thiên nhiên như Hòn Trống Mái (Hạ Long).',
                  },
                ],
                reactions: [
                  {
                    equation: 'Đường (Chất tan) + Nước (Dung môi) ──(Khuấy đũa)──> Nước đường (Dung dịch đồng nhất)',
                    phenomenon: 'Quá trình hòa tan vật lí: đường tách thành hạt vô cùng nhỏ phân bố đều, không biến đổi thành chất khác.',
                  },
                  {
                    equation: 'Bột sắn dây (Rắn) + Nước ──(Khuấy)──> Huyền phù trắng đục ──(Để yên 30 phút)──> Lắng cặn trắng ở đáy',
                    phenomenon: 'Các hạt bột rắn không tan lơ lửng làm đục nước, sau 30 phút tự lắng xuống đáy cốc.',
                  },
                  {
                    equation: 'Dầu ăn + Nước ──(Lắc mạnh)──> Nhũ tương đục vàng ──(Để yên)──> Tách 2 lớp (Dầu nổi trên, Nước ở dưới)',
                    phenomenon: 'Hai chất lỏng không tan vào nhau tạo các giọt dầu lơ lửng tạm thời rồi tách lớp theo khối lượng riêng.',
                  },
                  {
                    equation: 'O₂(khí) ⇌ O₂(hòa tan trong nước bể cá)   [Nhiệt độ tăng → O₂ thoát ra, cá bị ngạt]',
                    phenomenon: 'Bật máy sục khí O₂ và giữ nước mát giúp cá bơi khỏe; tắt sục khí hoặc đun nước nóng làm O₂ giảm mạnh khiến cá ngoi đầu và chết ngạt.',
                  },
                ],
                exercises: [
                  {
                    id: 'k6_b16_q1',
                    type: 'mcq',
                    yccd: 'Nêu được khái niệm hỗn hợp, chất tinh khiết.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 56, Hình 16.1)',
                    question: 'Trong các vật thể sau: nước cất dùng pha thuốc tiêm, nước cam, nước đường, nước biển. Vật thể nào là chất tinh khiết?',
                    options: [
                      'Nước cất dùng pha thuốc tiêm (chỉ chứa một chất duy nhất là nước)',
                      'Nước đường (chứa nước và đường)',
                      'Nước cam (chứa nước, đường, acid hữu cơ, tinh dầu...)',
                      'Nước biển (chứa nước, muối ăn và các muối khoáng)',
                    ],
                    correctAnswer: 'Nước cất dùng pha thuốc tiêm (chỉ chứa một chất duy nhất là nước)',
                    explanation: 'Chất tinh khiết chỉ gồm một chất duy nhất và có tính chất xác định (sôi ở 100°C, đông đặc ở 0°C). Ba mẫu còn lại chứa từ 2 chất trở lên nên là hỗn hợp.',
                  },
                  {
                    id: 'k6_b16_q2',
                    type: 'mcq',
                    yccd: 'Nêu được tính chất của hỗn hợp phụ thuộc thành phần.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 56, Câu hỏi 1)',
                    question: 'Khi pha thêm nước lọc vào cốc nước cam, màu sắc và vị nước cam nhạt dần. Điều này chứng tỏ:',
                    options: [
                      'Tính chất của hỗn hợp thay đổi tùy thuộc vào thành phần các chất trong hỗn hợp',
                      'Hỗn hợp luôn có tính chất cố định không đổi',
                      'Nước cam là một chất tinh khiết',
                      'Đường trong nước cam đã biến đổi thành chất khí',
                    ],
                    correctAnswer: 'Tính chất của hỗn hợp thay đổi tùy thuộc vào thành phần các chất trong hỗn hợp',
                    explanation: 'Theo SGK trang 56: Khi thay đổi tỉ lệ nước trong nước cam, màu và vị đều thay đổi — chứng tỏ tính chất hỗn hợp phụ thuộc thành phần.',
                  },
                  {
                    id: 'k6_b16_q3',
                    type: 'mcq',
                    yccd: 'Nhận ra dung môi, dung dịch, chất tan và chất không tan.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 57, Mục II)',
                    question: 'Khi hòa tan đường vào nước tạo thành nước đường, phát biểu nào sau đây ĐÚNG?',
                    options: [
                      'Đường là chất tan, nước là dung môi, nước đường là dung dịch; đường không bị biến đổi thành chất khác',
                      'Nước là chất tan, đường là dung môi, nước đường là huyền phù',
                      'Đường đã bị biến đổi hóa học thành chất mới',
                      'Nước đường là hỗn hợp không đồng nhất',
                    ],
                    correctAnswer: 'Đường là chất tan, nước là dung môi, nước đường là dung dịch; đường không bị biến đổi thành chất khác',
                    explanation: 'Đường tan tạo dung dịch đồng nhất và vẫn giữ nguyên bản chất (cô cạn nước sẽ thu lại được đường/muối ban đầu).',
                  },
                  {
                    id: 'k6_b16_q4',
                    type: 'mcq',
                    yccd: 'Phân biệt dung dịch, huyền phù, nhũ tương qua quan sát.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 57, Hình 16.3)',
                    question: 'Khuấy 1 thìa đường vào cốc 1 và 1 thìa bột sắn dây vào cốc 2 rồi để yên 30 phút. Hiện tượng đúng là:',
                    options: [
                      'Cốc 1 (dung dịch) vẫn trong suốt đồng nhất; cốc 2 (huyền phù) ban đầu đục, sau 30 phút bột lắng xuống đáy',
                      'Cả hai cốc đều trong suốt và không lắng cặn',
                      'Cốc 1 bị lắng đường xuống đáy, cốc 2 trong suốt',
                      'Cốc 2 tách thành hai lớp chất lỏng như dầu với nước',
                    ],
                    correctAnswer: 'Cốc 1 (dung dịch) vẫn trong suốt đồng nhất; cốc 2 (huyền phù) ban đầu đục, sau 30 phút bột lắng xuống đáy',
                    explanation: 'Nước đường là dung dịch đồng nhất; nước bột sắn dây là huyền phù gồm các hạt rắn lơ lửng nên để yên sẽ lắng đáy.',
                  },
                  {
                    id: 'k6_b16_q5',
                    type: 'mcq',
                    yccd: 'Phân biệt được nhũ tương trong thực tiễn.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 57 & 59)',
                    question: 'Sữa tươi hoặc hỗn hợp dầu ăn lắc mạnh với nước thuộc loại nào sau đây?',
                    options: [
                      'Nhũ tương (các giọt chất lỏng lơ lửng trong một chất lỏng khác, không đồng nhất)',
                      'Dung dịch đồng nhất',
                      'Chất tinh khiết',
                      'Huyền phù chất rắn',
                    ],
                    correctAnswer: 'Nhũ tương (các giọt chất lỏng lơ lửng trong một chất lỏng khác, không đồng nhất)',
                    explanation: 'Nhũ tương là hỗn hợp lỏng-lỏng không đồng nhất, vì vậy trên vỏ hộp sữa thường có dòng chữ "Lắc đều trước khi sử dụng".',
                  },
                  {
                    id: 'k6_b16_q6',
                    type: 'mcq',
                    yccd: 'Nêu được các yếu tố ảnh hưởng đến độ tan chất rắn và sự hòa tan chất khí.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 58–59, Hình 16.4 & 16.5)',
                    question: 'Khi tăng nhiệt độ của nước, độ tan của chất rắn (đường) và chất khí (oxygen O₂ trong bể cá) thay đổi thế nào?',
                    options: [
                      'Chất rắn tan nhiều và nhanh hơn (204g → 487g/100mL), ngược lại chất khí tan ít hơn',
                      'Cả chất rắn và chất khí đều tan nhiều hơn',
                      'Chất rắn tan ít hơn, chất khí tan nhiều hơn',
                      'Nhiệt độ không ảnh hưởng tới sự hòa tan',
                    ],
                    correctAnswer: 'Chất rắn tan nhiều và nhanh hơn (204g → 487g/100mL), ngược lại chất khí tan ít hơn',
                    explanation: 'Theo SGK trang 59: Khi tăng nhiệt độ, đa số chất rắn tan nhiều và nhanh hơn, còn chất khí tan ít hơn.',
                  },
                  {
                    id: 'k6_b16_q7',
                    type: 'short_answer',
                    yccd: 'Đọc và vận dụng số liệu độ tan trong SGK.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 59, Em có biết?)',
                    question: 'Theo SGK KHTN 6, ở 100°C thì 100 mL nước hòa tan tối đa được bao nhiêu gam đường? (Chỉ nhập số)',
                    correctAnswer: '487',
                    explanation: 'Ở 20°C, 100 mL nước hòa tan được 204 g đường; ở 100°C hòa tan được tới 487 g đường.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'cuso4_heating',
                    title: 'Hòa tan & Đun nóng muối trong Phòng Lab 3D',
                    description: 'Trải nghiệm thao tác cốc thủy tinh, đũa khuấy và đèn cồn trong không gian 3D.',
                  },
                ],
              },
              {
                id: 'khtn6_b17',
                title: 'Bài 17: Tách chất khỏi hỗn hợp',
                interactiveSimId: 'khtn6_b17',
                videos: makeDefaultVideos('Tách chất khỏi hỗn hợp'),
                stepGuides: [
                  {
                    title: 'Bước 1: Phương pháp Cô cạn — Tách chất rắn tan (Hình 17.5)',
                    instruction: 'Hòa tan đường hoặc muối ăn vào cốc nước bằng đũa khuấy, sau đó bật đèn cồn đun sôi cho nước bay hơi hết.',
                    observation: 'Hơi nước bốc lên liên tục, mực nước cạn dần đến 0 mL, dưới đáy cốc kết tinh lại lớp tinh thể muối/đường trắng.',
                    takeaway: 'Cô cạn dùng để tách chất rắn tan (khó bay hơi) ra khỏi dung môi dễ bay hơi (ứng dụng: làm muối từ nước biển).',
                  },
                  {
                    title: 'Bước 2: Phương pháp Lắng, Gạn và Lọc — Tách chất rắn không tan (Hình 17.2 – 17.4)',
                    instruction: 'Để yên cốc nước lẫn bùn đất cho hạt nặng lắng xuống, sau đó gạn rót dọc theo đũa thủy tinh vào phễu lót giấy lọc.',
                    observation: 'Bùn đất có kích thước lớn hơn lỗ giấy lọc bị giữ lại trên phễu; nước lọc nhỏ giọt xuống cốc hứng trong vắt.',
                    takeaway: 'Lọc dùng để tách chất rắn không tan ra khỏi chất lỏng (ứng dụng: máy lọc nước gia đình, khẩu trang lọc bụi mịn).',
                  },
                  {
                    title: 'Bước 3: Phương pháp Chiết — Tách hai chất lỏng không tan vào nhau (Hình 17.6)',
                    instruction: 'Rót hỗn hợp dầu ăn và nước vào phễu chiết, để yên cho tách thành 2 lớp, mở khóa từ từ cho nước chảy xuống rồi khóa lại đúng lúc.',
                    observation: 'Nước nặng hơn nằm ở lớp dưới chảy xuống cốc trước; đóng khóa ngay khi lớp dầu vàng chạm tới khóa sẽ tách riêng hoàn toàn 2 chất lỏng.',
                    takeaway: 'Chiết dùng để tách các chất lỏng không tan vào nhau và tách lớp theo khối lượng riêng (ứng dụng: tách dầu mỏ khỏi nước biển).',
                  },
                ],
                summaryCards: [
                  {
                    title: '1. Nguyên tắc tách chất (SGK trang 60)',
                    formula: 'Dựa vào sự khác nhau về tính chất vật lí (kích thước hạt, độ tan, khả năng bay hơi, khối lượng riêng)',
                    content: 'Ví dụ tự nhiên & đời sống: Phù sa nặng hơn nước tự lắng xuống đáy sông; phơi nước biển dưới nắng gió cho nước bay hơi thu được muối ăn rắn.',
                  },
                  {
                    title: '2. Ba phương pháp tách chất cơ bản (SGK trang 61–62)',
                    formula: 'Lắng – Lọc (Rắn không tan / Lỏng)  |  Cô cạn (Rắn tan / Lỏng)  |  Chiết (2 chất lỏng không tan)',
                    content: '• Lọc: Dùng phễu lót giấy lọc giữ lại hạt rắn không tan có kích thước lớn hơn lỗ lọc.\n• Cô cạn: Đun nóng làm dung môi bay hơi hết, thu được chất rắn không bay hơi còn lại.\n• Chiết: Dùng phễu chiết mở khóa từ từ tách hai lớp chất lỏng không tan vào nhau (như dầu ăn và nước).',
                  },
                  {
                    title: '3. Em có biết? — Máy lọc nước gia đình (SGK trang 63)',
                    formula: 'Nước có tạp chất ──> Hệ thống các cột lõi lọc (màng lọc khe siêu nhỏ) ──> Nước sạch',
                    content: 'Trái tim của máy lọc nước là các cột lọc chứa màng lọc có kích thước lỗ siêu nhỏ khác nhau, giữ lại bùn đất, tạp chất để cho ra nguồn nước sạch an toàn.',
                  },
                ],
                reactions: [
                  {
                    equation: 'Nước lẫn bùn đất ──(1. Để lắng → 2. Gạn → 3. Phễu giấy lọc)──> Nước lọc trong suốt + Bùn trên giấy lọc',
                    phenomenon: 'Nước gạn còn hơi đục, nhưng sau khi đi qua giấy lọc thu được nước lọc trong vắt.',
                  },
                  {
                    equation: 'Dung dịch Nước muối / Nước đường ──(Đun đèn cồn cô cạn, t°)──> H₂O↑ (bay hơi) + Tinh thể Muối / Đường rắn',
                    phenomenon: 'Dung môi nước sôi và bay hơi hết, chất tan rắn không bay hơi kết tinh trắng dưới đáy dụng cụ.',
                  },
                  {
                    equation: 'Hỗn hợp Dầu ăn + Nước ──(Phễu chiết: mở khóa từ từ)──> Lớp nước (dưới) chảy ra cốc + Lớp dầu ăn (trên) ở lại phễu',
                    phenomenon: 'Nước nặng hơn (d = 1,0 g/mL) nằm dưới chảy ra trước; dầu ăn nhẹ hơn (d ≈ 0,91 g/mL) nổi ở trên.',
                  },
                ],
                exercises: [
                  {
                    id: 'k6_b17_q1',
                    type: 'mcq',
                    yccd: 'Sử dụng dụng cụ cơ bản tách chất bằng cách lọc.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 61, Hình 17.2–17.4)',
                    question: 'Để tách bùn đất không tan ra khỏi mẫu nước sông bị đục, phương pháp phù hợp nhất là:',
                    options: [
                      'Để lắng, gạn lớp nước phía trên rồi rót qua phễu có lót giấy lọc (phương pháp lắng, gạn và lọc)',
                      'Dùng phễu chiết để chiết hai lớp chất lỏng',
                      'Đun cô cạn cho toàn bộ nước bay hơi hết',
                      'Khuấy mạnh liên tục để bùn tan vào nước',
                    ],
                    correctAnswer: 'Để lắng, gạn lớp nước phía trên rồi rót qua phễu có lót giấy lọc (phương pháp lắng, gạn và lọc)',
                    explanation: 'Bùn đất là chất rắn không tan trong nước nên dùng phương pháp lắng, gạn và lọc qua giấy lọc để thu nước trong.',
                  },
                  {
                    id: 'k6_b17_q2',
                    type: 'mcq',
                    yccd: 'Trình bày phương pháp cô cạn và ứng dụng thực tiễn.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 62, Câu hỏi 1)',
                    question: 'Quá trình làm muối ăn từ nước biển của diêm dân sử dụng phương pháp tách chất nào?',
                    options: [
                      'Phương pháp cô cạn (dùng năng lượng nắng, gió làm nước bay hơi thu muối rắn)',
                      'Phương pháp lọc qua giấy lọc',
                      'Phương pháp chiết bằng phễu chiết',
                      'Phương pháp lắng phù sa',
                    ],
                    correctAnswer: 'Phương pháp cô cạn (dùng năng lượng nắng, gió làm nước bay hơi thu muối rắn)',
                    explanation: 'Muối ăn tan hoàn toàn trong nước biển và không bay hơi, nên khi nước bay hơi hết dưới nắng gió sẽ thu được muối kết tinh.',
                  },
                  {
                    id: 'k6_b17_q3',
                    type: 'mcq',
                    yccd: 'Đề xuất quy trình tách hỗn hợp nhiều thành phần dựa trên tính chất vật lí.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 62, Câu hỏi 2)',
                    question: 'Có một mẫu muối ăn bị lẫn cát bẩn. Quy trình đúng để tách thu được muối ăn sạch là:',
                    options: [
                      'Hòa tan vào nước → Lọc qua giấy lọc để loại bỏ cát không tan → Đun cô cạn nước lọc để thu muối ăn kết tinh',
                      'Dùng phễu chiết tách cát ra khỏi muối rắn ngay lập tức',
                      'Đun nóng hỗn hợp khô trên đèn cồn cho cát bay hơi',
                      'Chỉ cần lọc hỗn hợp bột khô qua giấy lọc',
                    ],
                    correctAnswer: 'Hòa tan vào nước → Lọc qua giấy lọc để loại bỏ cát không tan → Đun cô cạn nước lọc để thu muối ăn kết tinh',
                    explanation: 'Muối tan trong nước còn cát không tan. Hòa tan rồi lọc sẽ giữ cát trên giấy lọc; cô cạn dung dịch nước muối trong suốt sẽ thu lại muối sạch.',
                  },
                  {
                    id: 'k6_b17_q4',
                    type: 'mcq',
                    yccd: 'Sử dụng phễu chiết để tách hai chất lỏng không tan vào nhau.',
                    source: 'SGK KHTN 6 — Kết nối tri thức (trang 62–63, Hình 17.6)',
                    question: 'Khi tách dầu ăn khỏi nước bằng phễu chiết, chất lỏng nào nằm ở lớp dưới và vì sao phải mở khóa phễu chiết từ từ?',
                    options: [
                      'Nước nặng hơn nằm ở lớp dưới; mở khóa từ từ để kiểm soát dòng chảy và đóng khóa kịp thời ngay khi lớp dầu chạm tới khóa',
                      'Dầu ăn nặng hơn nằm ở lớp dưới; mở khóa thật mạnh cho chảy nhanh',
                      'Nước nhẹ hơn nằm ở lớp trên; không cần đóng khóa',
                      'Hai chất trộn đều không phân lớp trong phễu chiết',
                    ],
                    correctAnswer: 'Nước nặng hơn nằm ở lớp dưới; mở khóa từ từ để kiểm soát dòng chảy và đóng khóa kịp thời ngay khi lớp dầu chạm tới khóa',
                    explanation: 'Nước nặng hơn dầu ăn nên ở dưới. Mở khóa từ từ tránh xoáy trộn và giúp khóa chính xác tại mặt phân cách giữa dầu và nước.',
                  },
                ],
                relatedLab3DIds: [
                  {
                    presetId: 'cuso4_heating',
                    title: 'Thực hành Đun Nóng & Cô Cạn trên Phòng Lab 3D',
                    description: 'Sử dụng phễu chiết, cốc chịu nhiệt, kiềng 3 chân và đèn cồn trong Lab 3D.',
                  },
                ],
              },
            ],
          },
        ],
      },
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
