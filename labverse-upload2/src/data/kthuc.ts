// src/data/kthuc.ts
export interface Lesson {
  id: string;
  title: string;
  content: string;
  formula?: string; // optional LaTeX or plain formula
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

export const curriculum: Chapter[] = [
  {
    id: 'ch1',
    title: 'Chương 1: Định luật bảo toàn khối lượng',
    lessons: [
      {
        id: 'l1',
        title: 'Định luật 1 của Lavoisier',
        content: 'Khối lượng các chất phản ứng trong một phản ứng hoá học luôn bằng khối lượng các chất thu được, nếu không có sự trao đổi khối lượng với môi trường.',
        formula: 'm_{reactants}=m_{products}'
      },
      {
        id: 'l2',
        title: 'Ứng dụng trong thực nghiệm',
        content: 'Thí nghiệm đốt nến trong ống kín, thu thập khối lượng trước và sau phản ứng để chứng minh định luật.'
      }
    ]
  },
  {
    id: 'ch2',
    title: 'Chương 2: Phản ứng oxi hoá khử',
    lessons: [
      {
        id: 'l3',
        title: 'Khái niệm oxi hoá - khử',
        content: 'Chất khử là chất nhường (cho) electron (số oxi hóa tăng). Chất oxi hoá là chất nhận electron (số oxi hóa giảm). Quá trình oxi hóa là quá trình nhường electron; quá trình khử là quá trình nhận electron (quy tắc ghi nhớ: "Khử cho - O nhận").',
        formula: 'Chất khử \rightarrow Sản phẩm oxi hóa + ne^-  |  Chất oxi hóa + me^- \rightarrow Sản phẩm khử'
      }
    ]
  },
  {
    id: 'ch3',
    title: 'Chương 3: Cân bằng phương trình hoá học',
    lessons: [
      {
        id: 'l4',
        title: 'Nguyên tắc bảo toàn nguyên tử',
        content: 'Số nguyên tử của mỗi nguyên tố ở vế trái và vế phải phải bằng nhau.',
        formula: '\\sum n_{i}^{reactants}=\\sum n_{i}^{products}'
      },
      {
        id: 'l5',
        title: 'Cách cân bằng bằng phương pháp khử trừ',
        content: 'Cân bằng các nguyên tố trong các bước, cuối cùng cân bằng O và H bằng H2O và H+ (hoặc OH-).'
      }
    ]
  },
  {
    id: 'ch4',
    title: 'Chương 4: Hóa hữu cơ cơ bản',
    lessons: [
      {
        id: 'l6',
        title: 'Cấu trúc alkan',
        content: 'Alkan là hợp chất chỉ có liên kết đơn C–C và C–H, công thức chung C_nH_{2n+2}.',
        formula: 'C_nH_{2n+2}'
      },
      {
        id: 'l7',
        title: 'Công thức nhóm chức –OH (Alcohol)',
        content: 'Nhóm –OH gắn vào nguyên tử carbon tạo thành rượu.',
        formula: 'R–OH'
      }
    ]
  },
  {
    id: 'ch5',
    title: 'Chương 5: An toàn hoá học trong phòng thí nghiệm',
    lessons: [
      {
        id: 'l8',
        title: 'Biện pháp phòng ngừa cháy nổ',
        content: 'Sử dụng nguồn lửa cầm tay, không để chất dễ cháy gần nguồn nhiệt cao, luôn có bình cứu hỏa.'
      },
      {
        id: 'l9',
        title: 'Xử lý chất tràn',
        content: 'Dùng vật liệu hấp thụ thích hợp, thu gom vào bình chứa chịu được phản ứng, thông báo cho người chịu trách nhiệm.',
        formula: 'Absorbent + Spill \rightarrow Safe Disposal'
      }
    ]
  }
];
