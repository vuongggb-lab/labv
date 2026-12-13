// src/data/teacherMock.ts

export interface ClassData {
  id: string;
  name: string;
  grade: '11' | '12';
  totalStudents: number;
  completedLabsCount: number;
  averageQuizScore: number; // /10
  errorBreakdown: {
    topic: string;
    topicVi: string;
    topicEn: string;
    errorRate: number; // percentage
    sampleMisconception: string;
  }[];
  aiPedagogicalAdvice: {
    vi: string;
    en: string;
  };
  students: {
    id: string;
    name: string;
    avatar: string;
    completedCount: number;
    quizAverage: number;
    weakestTopic: string;
    lastActive: string;
  }[];
}

export const teacherMockClasses: ClassData[] = [
  {
    id: 'class_12a3',
    name: 'Lớp 12A3 - Khối Tự Nhiên (THPT Chu Văn An)',
    grade: '12',
    totalStudents: 42,
    completedLabsCount: 38,
    averageQuizScore: 7.8,
    errorBreakdown: [
      {
        topic: 'Redox Balancing',
        topicVi: 'Cân bằng phản ứng Oxi hóa - Khử phức tạp',
        topicEn: 'Complex Redox Equation Balancing',
        errorRate: 68,
        sampleMisconception: 'Thường quên nhân hệ số electron trao đổi chéo giữa 2 bán phản ứng (như KMnO4 + HCl).',
      },
      {
        topic: 'Electrolysis Faraday',
        topicVi: 'Vận dụng Định luật Faraday tính m và V khí',
        topicEn: "Applying Faraday's Law for Mass & Gas",
        errorRate: 45,
        sampleMisconception: 'Nhầm lẫn số electron trao đổi n = 2 của Cu²⁺ với n = 4 của quá trình oxi hóa nước tại Anot.',
      },
      {
        topic: 'Titration Endpoint',
        topicVi: 'Nhận diện điểm tương đương chuẩn độ',
        topicEn: 'Identifying Titration Equivalence Point',
        errorRate: 28,
        sampleMisconception: 'Nhỏ quá đà làm dung dịch chuyển sang màu hồng cánh sen đậm thay vì dừng ở hồng nhạt bền.',
      },
      {
        topic: 'Alkali Metals',
        topicVi: 'Hiện tượng & tính chất kim loại kiềm',
        topicEn: 'Alkali Metal Properties & Reactions',
        errorRate: 14,
        sampleMisconception: 'Nhầm chất đóng vai trò oxi hóa trong phản ứng Na + H2O là phân tử Na.',
      },
    ],
    aiPedagogicalAdvice: {
      vi: 'Gợi ý từ AI: 68% học sinh lớp 12A3 đang gặp khó khăn khi xác định chất oxi hóa - chất khử trong môi trường axit (đặc biệt là HCl vừa là môi trường vừa là chất khử). Thầy/Cô nên dành 15 phút đầu tiết tới ôn lại "Quy tắc 4 bước thăng bằng electron" và cho học sinh thực hành trực tiếp công cụ Balancer trên LabVerse.',
      en: 'AI Recommendation: 68% of class 12A3 struggle identifying redox agents in acidic media (especially HCl acting as both medium and reducing agent). Dedicate 15 minutes of the next session to reinforce the 4-step electron balance method using the LabVerse Balancer tool.',
    },
    students: [
      { id: 'st_1', name: 'Nguyễn Hoàng Minh', avatar: '👨‍🎓', completedCount: 3, quizAverage: 9.2, weakestTopic: 'None', lastActive: '2 giờ trước' },
      { id: 'st_2', name: 'Trần Thảo Linh', avatar: '👩‍🎓', completedCount: 3, quizAverage: 8.5, weakestTopic: 'Electrolysis', lastActive: 'Hôm nay' },
      { id: 'st_3', name: 'Lê Quốc Bảo', avatar: '👨‍🎓', completedCount: 2, quizAverage: 6.4, weakestTopic: 'Redox Balancing', lastActive: 'Hôm qua' },
      { id: 'st_4', name: 'Phạm Phương Anh', avatar: '👩‍🎓', completedCount: 3, quizAverage: 8.8, weakestTopic: 'Titration', lastActive: '3 giờ trước' },
      { id: 'st_5', name: 'Đỗ Đức Trọng', avatar: '👨‍🎓', completedCount: 1, quizAverage: 5.5, weakestTopic: 'Redox Balancing', lastActive: '3 ngày trước' },
      { id: 'st_6', name: 'Vũ Hải Yến', avatar: '👩‍🎓', completedCount: 3, quizAverage: 9.0, weakestTopic: 'None', lastActive: 'Hôm nay' },
    ],
  },
  {
    id: 'class_11a1',
    name: 'Lớp 11A1 - Ban KHTN (THPT Chuyên Hà Nội - Amsterdam)',
    grade: '11',
    totalStudents: 36,
    completedLabsCount: 35,
    averageQuizScore: 8.6,
    errorBreakdown: [
      {
        topic: 'Titration Endpoint',
        topicVi: 'Bước nhảy pH & Điểm cuối chuẩn độ',
        topicEn: 'pH Jump & Titration Endpoint',
        errorRate: 32,
        sampleMisconception: 'Hiểu nhầm pH tại điểm tương đương của mọi phép chuẩn độ luôn luôn bằng 7.0.',
      },
      {
        topic: 'Acid-Base Equilibria',
        topicVi: 'Thuyết Brønsted–Lowry về Axit - Bazơ',
        topicEn: 'Brønsted–Lowry Acid-Base Theory',
        errorRate: 24,
        sampleMisconception: 'Nhầm lẫn cặp axit - bazơ liên hợp của các ion lưỡng tính như HCO3⁻.',
      },
      {
        topic: 'Redox Balancing',
        topicVi: 'Cân bằng phản ứng Oxi hóa - Khử',
        topicEn: 'Redox Equation Balancing',
        errorRate: 20,
        sampleMisconception: 'Chưa quen cân bằng phương trình ion thu gọn.',
      },
    ],
    aiPedagogicalAdvice: {
      vi: 'Gợi ý từ AI: Học sinh lớp 11A1 có nền tảng tư duy rất tốt (điểm TB 8.6). Lỗi phổ biến nhất là quan niệm "điểm tương đương luôn có pH = 7.0". Thầy/Cô có thể đặt câu hỏi gợi mở: "Nếu chuẩn độ axit yếu CH3COOH bằng bazơ mạnh NaOH thì muối tạo thành có môi trường gì?" để học sinh liên hệ hiện tượng thủy phân ion.',
      en: 'AI Recommendation: Class 11A1 shows strong conceptual mastery (8.6 average). The primary misconception is assuming equivalence pH is universally 7.0. Pose a Socratic question regarding weak acid - strong base titration to explore salt hydrolysis.',
    },
    students: [
      { id: 'st_11', name: 'Hoàng Mai Chi', avatar: '👩‍🎓', completedCount: 2, quizAverage: 9.6, weakestTopic: 'None', lastActive: '1 giờ trước' },
      { id: 'st_12', name: 'Bùi Tuấn Kiệt', avatar: '👨‍🎓', completedCount: 2, quizAverage: 8.8, weakestTopic: 'Titration Endpoint', lastActive: 'Hôm nay' },
      { id: 'st_13', name: 'Ngô Thanh Hà', avatar: '👩‍🎓', completedCount: 2, quizAverage: 9.0, weakestTopic: 'None', lastActive: 'Hôm nay' },
    ],
  },
];
