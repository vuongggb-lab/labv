# 🧪 LabVerse – Phòng thí nghiệm Hóa học ảo

> **Dự án chuyển đổi số giáo dục STEM dành cho học sinh THPT (Chương trình GDPT 2018) và sinh viên Đại học.**  
> *Được xây dựng cho cuộc thi Ý tưởng Khởi nghiệp Sáng tạo Trẻ 2026.*

---

## 🌟 1. Bối Cảnh & Mục Tiêu

- **Vấn đề thực tế**: Rất nhiều trường THPT thiếu hóa chất, dụng cụ chuẩn hoặc phòng thí nghiệm đạt chuẩn an toàn. Thầy cô e ngại cho học sinh thao tác trực tiếp các phản ứng nguy hiểm (kim loại kiềm gây nổ, axit đặc ăn mòn, sinh khí độc), dẫn đến việc học sinh phải học "chay", học vẹt phương trình.
- **Giải pháp LabVerse**:
  - Học sinh được trực tiếp "làm" thí nghiệm với độ chân thực 60fps trên trình duyệt (thao tác chuột và chạm trên máy tính bảng/laptop).
  - Hiện tượng tuân thủ 100% nguyên tắc hóa học thực tế (dữ liệu rule-based, không bịa đặt hiện tượng).
  - Tích hợp **Gia sư AI Socratic ("Vì sao sai?")** đặt câu hỏi gợi mở, giúp học sinh tự tìm ra bản chất khoa học thay vì chỉ nhận đáp án thụ động.

---

## 🚀 2. Công Nghệ Sử Dụng (Tech Stack)

- **Frontend Core**: Vite + React 18 + TypeScript
- **Styling**: Tailwind CSS với thiết kế Glassmorphism hiện đại, bảng màu khoa học cyan/orange, dark theme chuyên nghiệp.
- **Mô phỏng**: HTML5 Canvas (60fps particle physics) + SVG tương tác động.
- **Âm thanh**: Procedural Audio tổng hợp trực tiếp bằng **HTML5 Web Audio API** (không phụ thuộc file ngoài).
- **Đa ngôn ngữ**: Song ngữ Việt / Anh qua `i18next`.
- **Lưu trữ tiến độ**: `localStorage` (không cần backend).
- **Dịch vụ AI**: Tầng service độc lập (`src/services/ai.ts`), kết nối Google Gemini API và tự động fallback về **MOCK Socratic AI Engine** khi không có API key hoặc offline.

---

## 🔬 3. Ba Thí Nghiệm Cốt Lõi (Core MVP Experiments)

1. **Chuẩn độ Axit - Bazơ (NaOH 0.1M + HCl 0.1M, chỉ thị phenolphthalein)**:
   - Kéo-thả burette, khóa vặn điều chỉnh tốc độ nhỏ giọt từ từng giọt đến dòng chảy.
   - Máy khuấy từ quay tạo xoáy dung dịch.
   - Vệt hồng xuất hiện và tan dần, chuyển sang **hồng nhạt bền vững** chính xác tại điểm tương đương $V = 25.0\text{ mL}$.
   - Đồ thị SVG đường cong chuẩn độ $\text{pH}$ theo thể tích $V$ cập nhật trực tiếp theo thời gian thực.
2. **Kim loại kiềm + Nước ($\text{Na} + \text{H}_2\text{O}$)**:
   - Thả mẩu Natri vào cốc nước có phenolphthalein.
   - Natri nóng chảy ngay thành viên bi bạc do phản ứng tỏa nhiệt mạnh ($\Delta H = -368.4\text{ kJ/mol}$, $t^\circ_{\text{nc}} = 97.8^\circ\text{C}$).
   - Viên bi lướt nhanh hỗn loạn trên mặt nước do phản lực khí $\text{H}_2$, để lại dải màu hồng fuchsia rực rỡ.
   - Tùy chọn "Thử mẩu Na lớn" kích hoạt cháy ngọn lửa vàng đặc trưng ($589\text{ nm}$), nổ lách tách và cảnh báo an toàn phòng lab!
3. **Điện phân dung dịch $\text{CuSO}_4$ (Điện cực trơ Than chì)**:
   - Bộ nguồn DC có ampe kế, vôn kế, núm xoay dòng $I \in [0.5\text{A}, 3.0\text{A}]$ và đồng hồ bấm giờ.
   - Cực âm (Catot): $\text{Cu}^{2+} + 2\text{e} \rightarrow \text{Cu}\downarrow$ (lớp đồng đỏ gạch bám dày dần).
   - Cực dương (Anot): $2\text{H}_2\text{O} \rightarrow \text{O}_2\uparrow + 4\text{H}^+ + 4\text{e}$ (bọt khí oxy sủi liên tục).
   - Màu xanh lam của dung dịch nhạt dần theo định luật Faraday:
     $$m_{\text{Cu}} = \frac{64 \cdot I \cdot t}{2 \cdot 96500}$$

---

## 🤖 4. Các Module AI & Tính Năng Cá Nhân Hóa

- **Bộ kiểm tra cân bằng PTHH local**:
  - Parser phân tích cú pháp công thức hóa học hỗ trợ **ngoặc đơn/ngoặc vuông** (ví dụ $\text{Fe}_2(\text{SO}_4)_3$, $\text{Ca(OH)}_2$, $\text{KMnO}_4$), hệ số và chỉ số.
  - Phân tích chi tiết số nguyên tử vế trái vs vế phải, chỉ rõ nguyên tố bị lệch mà không spoil đáp án ngay.
- **Gia sư Socratic AI**:
  - Gợi ý từng bước bám sát SGK Hóa học 11 & 12 (GDPT 2018).
  - Nút "💡 Xem lời giải chi tiết" khi học sinh đã suy ngẫm kỹ.
- **Chế độ Meme Mode**:
  - Bật/tắt công tắc trên Navbar. Khi bật, xuất hiện pháo hoa confetti, hiệu ứng âm thanh tổng hợp và sticker khen thưởng dí dỏm.
- **Dashboard Giáo Viên (`/teacher`)**:
  - Dữ liệu lớp học mẫu, phân tích % học sinh mắc lỗi theo chuyên đề, khuyến nghị sư phạm từ AI và nút in/xuất báo cáo PDF.

---

## 🛠️ 5. Hướng Dẫn Cài Đặt & Chạy Ứng Dụng

### Yêu cầu môi trường
- Node.js version 18 trở lên (Khuyến nghị LTS 20.x).

### Các bước khởi chạy:
```bash
# 1. Cài đặt các thư viện phụ thuộc (đã được cấu hình sẵn trong package.json)
npm install

# 2. Cấu hình API key (Tùy chọn - nếu không có key hệ thống vẫn chạy mượt với Mock Engine)
cp .env.example .env
# Chỉnh sửa biến VITE_GEMINI_API_KEY trong file .env

# 3. Khởi chạy máy chủ phát triển
npm run dev
```

Sau khi chạy lệnh, mở trình duyệt tại: `http://localhost:5173`

---

## 🏆 6. Trình Diễn Pitching Khởi Nghiệp

- Bấm nút **"THPT 2018 / Premium"** trên thanh Navbar để mô phỏng chuyển đổi giữa gói học sinh và gói nâng cao cho sinh viên đại học.
- Bấm nút **"Meme Mode"** để bật/tắt pháo hoa và âm thanh tương tác.
- Bấm icon ngôn ngữ **"VI / EN"** để chuyển đổi toàn bộ giao diện sang tiếng Anh khi trình diễn cho giám khảo quốc tế.
