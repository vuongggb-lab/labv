# ĐỀ CƯƠNG VẤN ĐÁP LABVERSE (GÓC NHÌN BAN GIÁM KHẢO)
**Dành cho người thuyết trình chưa có nền tảng lập trình — Chuẩn bị bảo vệ dự án Khoa học Kỹ thuật / Khởi nghiệp STEM (GDPT 2018)**

---

## MẸO CỐT LÕI TRƯỚC KHI VÀO PHÒNG VẤN ĐÁP
1. **Không cố gắng "học thuộc vẹt code" hay bịa thuật ngữ IT:** Nếu Giám khảo hỏi chi tiết code quá sâu, hãy trả lời theo **nguyên lý hoạt động & giá trị sư phạm**, dùng đúng các từ khóa cốt lõi đã chuẩn bị dưới đây.
2. **Luôn nhấn mạnh 3 trụ cột giá trị của LabVerse:**
   - **An toàn tuyệt đối & Tiết kiệm chi phí** (làm được cả các phản ứng nguy hiểm như $\text{Na}$ nổ trong nước, $\text{Cl}_2$, $\text{Br}_2$, axit đặc).
   - **Chính xác khoa học 100% theo GDPT 2018** (danh pháp IUPAC, tính toán $\text{pH}$, kết tủa, định luật Faraday, định luật Ohm, Liebig, Mendel — không vẽ hiệu ứng giả).
   - **Gia sư AI Socratic không "giải hộ"** (hỏi gợi mở để học sinh tự hiểu bản chất).
3. **Trung thực về phạm vi MVP:** Thừa nhận thẳng thắn phần nào đang chạy cục bộ (`localStorage`, dữ liệu lớp học mẫu `teacherMock.ts`) để tối ưu chi phí 0 đồng cho trường học, và nêu rõ hướng mở rộng ở giai đoạn tiếp theo.

---

## NHÓM 1: TÍNH MỚI, Ý NGHĨA THỰC TIỄN & SƯ PHẠM

### Câu 1: Trên mạng đã có PhET Colorado (Mỹ) hoặc video thí nghiệm trên YouTube. Vậy LabVerse có điểm gì mới và khác biệt?
- **Gợi ý trả lời:**
  - *YouTube* chỉ là xem video **thụ động**, học sinh không tự tay pha trộn, không được thử sai hay thay đổi nồng độ/nhiệt độ.
  - *PhET Colorado* rất tốt nhưng thuần tiếng Anh hoặc dịch chưa bám sát phân phối chương trình Việt Nam, chưa có các bài đặc thù thi THPT Quốc gia như phản ứng Anilin với nước Brom, Glixerol với $\text{Cu(OH)}_2$, hay Glucose đun nóng tạo $\text{Cu}_2\text{O}$ đỏ gạch.
  - **LabVerse** được thiết kế **riêng cho Chương trình GDPT 2018 tại Việt Nam** (đồng bộ 3 bộ SGK: Kết nối tri thức, Cánh diều, Chân trời sáng tạo), dùng **danh pháp quốc tế IUPAC** kèm giải thích tiếng Việt, tích hợp **Gia sư AI Socratic tiếng Việt** nhận biết trực tiếp trạng thái bình thí nghiệm, và có yếu tố **Gamification** (Bản đồ phiêu lưu, Đấu trường Bảng tuần hoàn, điểm XP).

### Câu 2: Làm sao các em chứng minh được sản phẩm bám sát Chương trình GDPT 2018?
- **Gợi ý trả lời:**
  - Toàn bộ lộ trình trên trang **Lộ Trình KHTN (`/curriculum`)** chia rõ từ **Lớp 6 đến Lớp 12**.
  - Trang **Danh Mục Thí Nghiệm (`/lab`)** tích hợp **7 thí nghiệm tiêu biểu bậc THPT** (Lớp 10–12) đúng trọng tâm thi cử: Tốc độ phản ứng $\text{Na}_2\text{S}_2\text{O}_3 + \text{H}_2\text{SO}_4$ (thí nghiệm dấu thập), Nước Clo đẩy Brom, Phức chất $[\text{Cu(NH}_3)_4]^{2+}$, Glixerol hòa tan $\text{Cu(OH)}_2$, Glucose khử $\text{Cu(OH)}_2$ khi đun nóng, Anilin + $\text{Br}_2$, và Ăn mòn điện hóa $\text{Fe}-\text{Cu}$.
  - Mỗi bài đều đi kèm **hướng dẫn từng bước**, **lưu ý an toàn**, và **47+ hóa chất** có sẵn ngay khi mở Phòng Lab ảo (`/virtual-lab`).

### Câu 3: Nếu học sinh chỉ bấm chuột làm thí nghiệm ảo thì có làm thui chột kỹ năng cầm ống nghiệm thật ở phòng lab không?
- **Gợi ý trả lời:**
  - LabVerse **không thay thế hoàn toàn** phòng thí nghiệm thật mà đóng vai trò **"bước đệm tiền thực hành"** (Pre-lab) và **"giải pháp thay thế an toàn"** ở những nơi thiếu hóa chất hoặc đối với phản ứng độc hại/dễ cháy nổ.
  - Học sinh làm quen trước quy trình, thứ tự nhỏ hóa chất, cách bật đèn cồn/khuấy từ, nhận diện rủi ro (ví dụ nhỏ quá nhanh gây trào, hoặc cho quá điểm tương đương trong chuẩn độ) trên LabVerse rồi mới ra phòng thật thao tác — giúp giảm vỡ dụng cụ và giảm tai nạn phòng lab.

---

## NHÓM 2: TÍNH CHÍNH XÁC KHOA HỌC TỰ NHIÊN (HÓA - LÝ - SINH)

### Câu 4: Các hiện tượng đổi màu, sủi bọt khí trên web là "lập trình cứng hiệu ứng cho đẹp" hay dựa trên quy luật khoa học thật?
- **Gợi ý trả lời:**
  - Mọi hiện tượng đều được tính toán bằng **động cơ toán - hóa - lý thực tế** chứ không vẽ ngẫu nhiên:
    - Trong **Hóa học (`virtualLabEngine.ts`)**: Hệ thống gom tổng lượng chất hiện có trong bình, tính nồng độ ion $\text{H}^+$ và $\text{OH}^-$ để suy ra **chỉ số $\text{pH}$**, từ đó quyết định màu của chất chỉ thị (Quỳ tím, Phenolphthalein); kiểm tra các cặp chất phản ứng để sinh đúng **màu dung dịch**, **kết tủa** ($\text{Cu(OH)}_2$ xanh lam, $\text{Cu}_2\text{O}$ đỏ gạch, $\text{S}$ vàng đục, $\text{AgCl}$ trắng...) và **cường độ khí thoát ra**.
    - Trong **Điện phân $\text{CuSO}_4$**: Khối lượng đồng bám lên catot tính theo **định luật Faraday**: $m = \frac{A \cdot I \cdot t}{n \cdot F}$ phụ thuộc cường độ dòng điện $I$ và thời gian $t$.
    - Trong **Vật lý (`physicsEngine.ts`)**: Dùng đúng phương trình động học, định luật II Newton, định luật Ohm mạch nối tiếp/song song.
    - Trong **Sinh học (`biologyEngine.ts`)**: Mô phỏng quang hợp theo **định luật tối thiểu Liebig**, thẩm thấu co nguyên sinh và xác suất Mendel.

### Câu 5: Giám khảo thử hỏi nhanh kiến thức một bài thí nghiệm trên web: *"Trong thí nghiệm Glucose tác dụng $\text{Cu(OH)}_2$, vì sao lúc đầu lại có màu xanh lam thẫm rồi khi đun nóng mới ra đỏ gạch?"*
- **Gợi ý trả lời:**
  - Vì phân tử Glucose ($\text{CH}_2\text{OH[CHOH]}_4\text{CHO}$) vừa có **nhiều nhóm $-\text{OH}$ kề nhau** (tính chất của ancol đa chức/polyalcohol), vừa có **nhóm chức $-\text{CHO}$** (anđehit):
    - Ở **nhiệt độ thường**: các nhóm $-\text{OH}$ kề nhau hòa tan $\text{Cu(OH)}_2$ tạo phức chất đồng-glucose màu **xanh lam thẫm**.
    - Khi **đun nóng ($\ge 65^\circ\text{C}$)**: nhóm $-\text{CHO}$ thể hiện tính khử, khử $\text{Cu(OH)}_2$ trong môi trường kiềm thành kết tủa đồng(I) oxit $\text{Cu}_2\text{O}$ màu **đỏ gạch**.

### Câu 6: Trong mô phỏng Vật lý Mặt phẳng nghiêng (`/practice`), tại sao khi tăng khối lượng $m$ của vật từ $2\text{ kg}$ lên $10\text{ kg}$ mà gia tốc trượt $a$ vẫn không thay đổi?
- **Gợi ý trả lời:**
  - Khi vật trượt xuống mặt phẳng nghiêng góc $\theta$, lực kéo xuống là $P_1 = m g \sin\theta$, còn lực ma sát trượt là $F_{ms} = \mu_k m g \cos\theta$.
  - Theo định luật II Newton: $a = \frac{P_1 - F_{ms}}{m} = \frac{m g (\sin\theta - \mu_k \cos\theta)}{m} = g(\sin\theta - \mu_k \cos\theta)$.
  - Đại lượng khối lượng $m$ tự triệt tiêu ở cả tử và mẫu, nên gia tốc $a$ **hoàn toàn độc lập với khối lượng vật**. LabVerse hiển thị trực tiếp nhận định này ngay dưới mô hình để học sinh ghi nhớ bẫy đề thi.

---

## NHÓM 3: CÔNG NGHỆ, KIẾN TRÚC & CƠ CHẾ HOẠT ĐỘNG

### Câu 7: Trang web này được viết bằng công nghệ gì? Chi phí duy trì máy chủ (Server) hàng tháng có đắt không?
- **Gợi ý trả lời:**
  - Web được xây dựng theo kiến trúc **Ứng dụng Web một trang (SPA - Single Page Application)** chạy hoàn toàn phía trình duyệt (Frontend) với bộ công nghệ hiện đại: **React 18 + TypeScript + Tailwind CSS + Vite 5**.
  - Vì toàn bộ phép tính mô phỏng, kiểm tra phương trình và tổng hợp âm thanh đều chạy trực tiếp trên thiết bị của người học (điện thoại/laptop), dự án **không cần thuê máy chủ tính toán hay cơ sở dữ liệu đắt đỏ**. Có thể triển khai miễn phí trên Vercel hoặc GitHub Pages với chi phí vận hành gần như bằng **0 đồng**.

### Câu 8: Gia sư AI hoạt động thế nào? Làm sao để AI không đưa thẳng đáp án giúp học sinh gian lận? Và nếu mất mạng hoặc hết lượt API thì sao?
- **Gợi ý trả lời:**
  - Hệ thống dùng cơ chế **AI Socratic 2 lớp (`src/services/ai.ts`)**:
    - **Lớp 1 (Online - Google Gemini 1.5 Flash):** Khi có `VITE_GEMINI_API_KEY`, hệ thống gửi kèm **ngữ cảnh thí nghiệm thực tế** (tên bài, hiện tượng đang xảy ra, thông số $\text{pH}$, thể tích) cùng một **bộ quy tắc sư phạm (`SOCRATIC_SYSTEM_PROMPT`)** ép AI *tuyệt đối không tiết lộ đáp án ở lần đầu*, mỗi lượt chỉ được đặt 1 câu hỏi gợi mở dưới 60 từ.
    - **Lớp 2 (Dự phòng thông minh - Offline Mock Engine):** Nếu người dùng không có API key, hết hạn mức hoặc bị rớt mạng, hệ thống tự động chuyển về bộ máy gợi ý Socratic tích hợp sẵn (`runSmartMockSocraticEngine`) nên Gia sư AI vẫn hoạt động liên tục 100%, không bị gián đoạn bài học.

### Câu 9: Công cụ Cân bằng phương trình hóa học (`/practice`) xử lý các công thức có dấu ngoặc phức tạp như $\text{Fe}_2(\text{SO}_4)_3$ hay $[\text{Cu(NH}_3)_4](\text{OH})_2$ bằng cách nào?
- **Gợi ý trả lời:**
  - Công cụ (`chemistryParser.ts`) sử dụng thuật toán **Ngăn xếp (Stack)** để đọc chuỗi công thức từ trái sang phải.
  - Khi gặp dấu mở ngoặc `(` hoặc `[`, hệ thống mở một tầng đếm tạm thời mới; khi gặp dấu đóng ngoặc kèm chỉ số phía sau (ví dụ `)3`), hệ thống nhân toàn bộ số nguyên tử bên trong ngoặc với `3` rồi cộng dồn ra ngoài.
  - Sau đó bảng chẩn đoán liệt kê số nguyên tử từng nguyên tố ở **vế trái vs vế phải**, báo rõ nguyên tố nào đang lệch bao nhiêu nguyên tử để học sinh tự cân bằng chứ không làm hộ hết.

### Câu 10: Âm thanh tiếng giọt nước, bọt khí sủi tăm và tiếng leng keng trên web lấy từ file MP3 nào? Có làm web nặng không?
- **Gợi ý trả lời:**
  - Không dùng bất kỳ file `.mp3` hay `.wav` nào từ bên ngoài! Hệ thống dùng **HTML5 Web Audio API (`soundService.ts`)** để **tổng hợp sóng âm trực tiếp bằng toán học** (tạo sóng sin ở tần số hợp âm Đô trưởng cho tiếng chúc mừng, hoặc giảm tần số nhanh từ `1200 Hz` xuống `600 Hz` cho tiếng giọt nước rơi). Nhờ vậy web tải cực nhẹ và không tốn băng thông.

### Câu 11: Học sinh dùng điện thoại có truy cập được không?
- **Gợi ý trả lời:**
  - Hoàn toàn được. Giao diện được thiết kế **Responsive** bằng Tailwind CSS (tự co giãn theo màn hình điện thoại, máy tính bảng và máy tính bàn). Riêng khi vào Phòng thí nghiệm ảo (`/virtual-lab`) trên màn hình điện thoại dọc, hệ thống còn tự hiện thanh nhắc học sinh **xoay ngang màn hình** để thao tác kéo-thả cốc thủy tinh thoải mái nhất.

---

## NHÓM 4: CÂU HỎI PHẢN BIỆN KHÓ ("BẮT BẺ" TỪ GIÁM KHẢO)

### Câu 12: Các em lưu điểm và tiến độ học tập bằng `localStorage` của trình duyệt — vậy nếu học sinh đổi máy hoặc xóa dữ liệu trình duyệt là mất sạch dữ liệu đúng không?
- **Cách trả lời chuẩn mực (Không né tránh):**
  - *"Dạ đúng ạ. Trong phiên bản hiện tại, chúng em chủ động lưu cục bộ bằng `localStorage` để học sinh vào là thực hành được ngay mà không cần tạo tài khoản, không cần máy chủ backend, đảm bảo chi phí bằng 0 cho các trường vùng khó khăn. Tuy nhiên, đây cũng là giới hạn của bản MVP. Ở giai đoạn tiếp theo, chúng em đã thiết kế tách riêng tầng lưu trữ (`storage.ts`) để có thể cắm thêm cơ sở dữ liệu đám mây (như Supabase/Firebase) giúp học sinh đăng nhập và đồng bộ dữ liệu giữa điện thoại và máy tính."*

### Câu 13: Số liệu học sinh trên trang Quản lý của Giáo viên (`/teacher`) là số liệu thật thu thập từ trường học hay là dữ liệu giả lập?
- **Cách trả lời chuẩn mực:**
  - *"Dạ, trong phạm vi bản trình diễn hiện tại, số liệu thống kê lớp học đang sử dụng bộ dữ liệu mô phỏng (`teacherMock.ts`) để thể hiện đầy đủ quy trình giúp giáo viên nhìn thấy tỷ lệ hoàn thành, điểm rơi kiến thức và xuất báo cáo PDF chuẩn Sở GD&ĐT. Khi triển khai thực tế tại nhà trường, chỉ cần nối bảng dữ liệu này với hệ thống đăng nhập lớp học hoặc LMS như VnEdu/SMAS/Google Classroom."*

### Câu 14: Nếu đặt khóa `VITE_GEMINI_API_KEY` trực tiếp trên Frontend thì người rành kỹ thuật có mở F12 trên trình duyệt để xem trộm key được không?
- **Cách trả lời chuẩn mực:**
  - *"Dạ hoàn toàn có rủi ro đó nếu triển khai thẳng trên Frontend công cộng. Chính vì vậy, trong dự án chúng em đã thực hiện 2 lớp bảo vệ: (1) Tách khóa vào file `.env` và đưa vào `.gitignore` để tuyệt đối không đẩy khóa lên GitHub công khai; (2) Đã cấu hình sẵn đường dẫn chuyển tiếp `/api/...` trong `vercel.json` để khi đưa lên môi trường thật cho hàng nghìn học sinh dùng, khóa API sẽ được giấu kín ở lớp máy chủ trung gian (Serverless Proxy), trình duyệt không thể nhìn thấy."*

---

## NHÓM 5: TRIỂN KHAI & PHÁT TRIỂN TƯƠNG LAI

### Câu 15: Nhóm dự kiến phát triển sản phẩm theo mô hình kinh doanh hay cộng đồng nào?
- **Gợi ý trả lời:**
  - Theo mô hình **Freemium (Miễn phí cho học sinh phổ thông - Thu phí gói nâng cao/Nhà trường)** như trình bày ở trang `/pricing`:
    - **Gói Standard (Miễn phí):** Dùng toàn bộ thí nghiệm cốt lõi GDPT 2018, Phòng Lab ảo 47+ hóa chất, bộ cân bằng PTHH và giới hạn lượt hỏi AI hàng ngày.
    - **Gói Pro / Trường học (Institutional):** Mở khóa không giới hạn Gia sư AI 24/7, thí nghiệm chuyên đề Đại học/HSG (như chuẩn độ phức chất EDTA), xuất báo cáo PDF và bảng điều khiển LMS cho giáo viên.

---

## NHÓM 6: 10 CÂU HỎI ĐÀO SÂU VỀ CODE WEB (BAN GIÁM KHẢO IT HAY HỎI XOÁY NHẤT!)

### Câu 16: Nếu em không tự gõ từng dòng code (hoặc có dùng AI hỗ trợ), em hiểu gì về cấu trúc web này?
- **Gợi ý trả lời:** "Dạ, nhóm em nắm vai trò thiết kế kiến trúc sản phẩm, kiểm định 100% tính đúng khoa học GDPT 2018 và hiểu rõ toàn bộ luồng dữ liệu 4 lớp của web: `src/data/` lưu kho dữ liệu hóa chất/bài học, `src/services/` chứa công thức tính toán, `src/components/` & `src/pages/` vẽ giao diện, và `src/App.tsx` điều hướng đường dẫn."

### Câu 17: Tại sao dùng React + TypeScript mà không dùng HTML + JavaScript thuần?
- **Gợi ý trả lời:** HTML/JS thuần rất khó quản lý khi dự án có tới ~87 file mã nguồn và nhiều màn hình tương tác. **React** chia giao diện thành từng khối ghép Lego tái sử dụng được, còn **TypeScript** tự kiểm tra lỗi chính tả/kiểu dữ liệu ngay lúc biên dịch để web không bị lỗi sập giữa chừng.

### Câu 18: Cụ thể máy tính tính ra chỉ số pH trong cốc thí nghiệm bằng cách nào?
- **Gợi ý trả lời:** Trong `src/services/virtualLabEngine.ts` (hàm `computeVesselPhysics`), hệ thống cộng dồn lượng axit (HCl, H₂SO₄, HNO₃, CH₃COOH) để ra ion $\text{H}^+$ và bazơ (NaOH, KOH, NH₃...) để ra ion $\text{OH}^-$, trừ bù cho nhau để xác định môi trường dư axit hay dư bazơ rồi tính ra `phValue` và màu chỉ thị tương ứng.

### Câu 19: Làm sao trình duyệt vẽ được hàng trăm bọt khí hay viên Natri chạy lướt mượt mà không bị giật lag?
- **Gợi ý trả lời:** Dùng **HTML5 Canvas** kết hợp vòng lặp `requestAnimationFrame` (`SodiumWaterSim.tsx`, `TitrationSim.tsx`). Trình duyệt tính tọa độ, vận tốc từng hạt và vẽ lại khung hình tới **60 lần/giây (60 FPS)** nên chuyển động rất mượt.

### Câu 20: Khi bấm nút chuyển từ Tiếng Việt sang Tiếng Anh (`VI / EN`), làm sao cả trang web đổi ngôn ngữ ngay lập tức?
- **Gợi ý trả lời:** Nhờ thư viện **`i18next`** (`src/i18n/index.ts`) lưu bộ từ điển song ngữ gồm 2 cột `vi` và `en`. Khi bấm nút đổi ngôn ngữ, React cập nhật giao diện tức thì và lưu lựa chọn vào `localStorage('labverse_lang')`.

### Câu 21: `package.json` và `node_modules` khác nhau chỗ nào? Tại sao không đẩy `node_modules` lên GitHub?
- **Gợi ý trả lời:** `package.json` là "danh sách thư viện" nhẹ vài KB, còn `node_modules` là "kho chứa mã nguồn thư viện" nặng hàng trăm MB. Khi đẩy lên GitHub chỉ cần đẩy `package.json`; người khác tải về chỉ cần chạy `npm install` là máy tự tải lại đúng thư viện.

### Câu 22: Khi bấm "Vào Làm" từ Danh mục bài học (`/lab`), làm sao Phòng Lab ảo biết cần nạp sẵn đúng hóa chất của bài đó?
- **Gợi ý trả lời:** Nhờ truyền tham số trên đường dẫn URL (ví dụ `/virtual-lab?preset=thpt_speed_thiosulfate`). Trang `VirtualLabPage.tsx` đọc mã sau `?preset=`, tra trong `PRESET_EXPERIMENTS` và nạp sẵn đúng lượng hóa chất vào cốc.

### Câu 23: Khi chạy lệnh `npm run build` thì hệ thống làm công việc gì?
- **Gợi ý trả lời:** Chạy 2 bước: (1) `tsc` kiểm tra lỗi kiểu dữ liệu toàn bộ code TypeScript; (2) `vite build` gộp và nén hàng chục file code thành vài file tối ưu trong thư mục `dist/` để web tải siêu nhanh.

### Câu 24: Nếu Giám khảo muốn thêm 1 câu hỏi trắc nghiệm hoặc 1 hóa chất mới ngay tại chỗ thì sửa ở đâu?
- **Gợi ý trả lời:** Không cần sửa logic mô phỏng; chỉ cần mở `src/data/quizzes.ts` hoặc `src/data/virtualLabData.ts` và thêm 1 khối dữ liệu theo đúng mẫu sẵn có (mất chưa tới 2 phút).

### Câu 25: Bản PDF ôn tập của tài liệu này nằm ở đâu?
- **Gợi ý:** Xem trực tiếp tại `docs/ON_TAP_VAN_DAP_VA_CO_CHE_CODE_LABVERSE.pdf`.
