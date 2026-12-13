# TÀI LIỆU HỌC TỪ SỐ 0: CƠ CHẾ HOẠT ĐỘNG & CÁCH CODE WEB LABVERSE
**Dành cho người chưa từng học lập trình — Đọc xong hiểu ngay bản chất trang web đang chạy như thế nào**

---

## PHẦN 1: TƯ DUY TỔNG QUAN — TRANG WEB HOẠT ĐỘNG GIỐNG MỘT "QUÁN CÀ PHÊ" (HOẶC "PHÒNG LAB THẬT")

Để hiểu cách code của web **LabVerse**, bạn đừng nghĩ đến những dòng chữ khó hiểu. Hãy tưởng tượng trang web giống như **một ngôi nhà / phòng thí nghiệm** được dựng từ 4 lớp vật liệu:

1. **HTML (`index.html`) = Bộ khung xương bê tông**
   - Là file gốc duy nhất trình duyệt mở lên đầu tiên. Nó chỉ chứa một cái khung trống tên là `<div id="root"></div>`, giống như mảnh đất trống chờ lắp ghép nội thất vào.
2. **CSS / Tailwind CSS (`src/index.css`, `tailwind.config.js`) = Sơn tường, đèn điện & nội thất**
   - Quyết định chữ màu xanh hay đen, nút bấm bo tròn hay vuông, bóng đổ, hiệu ứng di chuột, và tự thu nhỏ gọn gàng khi mở trên điện thoại.
   - Thay vì viết hàng nghìn dòng CSS riêng, dự án dùng **Tailwind CSS**: chỉ cần gắn các từ khóa ngắn trực tiếp vào thẻ (ví dụ `bg-cyan-600` là nền xanh ngọc, `rounded-2xl` là bo góc tròn, `hidden sm:block` là ẩn trên điện thoại nhưng hiện trên máy tính).
3. **TypeScript + React (`src/**/*.tsx`) = Các mảnh ghép Lego thông minh + Bộ não điều khiển**
   - **React** chia trang web thành từng **Component (mảnh ghép)** tái sử dụng được: Thanh menu (`Navbar.tsx`), Logo (`LabVerseLogo.tsx`), Chân trang (`Footer.tsx`), Cốc thí nghiệm, Khung chat AI...
   - **TypeScript (`.ts` / `.tsx`)** thực chất là ngôn ngữ **JavaScript** (ngôn ngữ giúp web tương tác, bấm nút là phản hồi) nhưng có thêm "người kiểm tra chính tả dữ liệu". Ví dụ: một hóa chất bắt buộc phải có `tên`, `công thức`, `màu sắc` — nếu người code viết thiếu, hệ thống báo lỗi ngay lúc biên dịch (`tsc`) chứ không để web chạy rồi mới sập.
4. **Vite (`vite.config.ts`, `package.json`) = Nhà máy đóng gói**
   - Lúc lập trình, code được chia thành gần 90 file nhỏ cho dễ sửa. Khi chạy lệnh `npm run build`, **Vite** sẽ gộp và nén tất cả thành vài file gọn nhẹ trong thư mục `dist/` để trình duyệt tải cực nhanh.

---

## PHẦN 2: BẢN ĐỒ THƯ MỤC DỰ ÁN (`e:\web-stem`)

Nếu mở thư mục `e:\web-stem`, bạn sẽ thấy các phần chính sau (đọc tên thư mục là biết vai trò):

| Thư mục / File | Vai trò thực tế |
| :--- | :--- |
| `package.json` | **"Sổ danh bạ thư viện"**: liệt kê dự án đang dùng những công cụ nào (`react`, `lucide-react` lấy icon, `tailwindcss` làm đẹp, `i18next` đổi tiếng Việt/Anh) và các lệnh chạy (`dev`, `build`, `preview`). |
| `public/` | Chứa các tệp tĩnh gắn trực tiếp lên web như icon tab trình duyệt (`favicon.svg`) và file logo vector (`logo-labverse.svg`). |
| `src/App.tsx` | **"Tổng đài điều phối"**: quy định người dùng gõ đường dẫn nào (`/`, `/virtual-lab`, `/lab`, `/curriculum`, `/practice`, `/teacher`...) thì hiển thị trang nào. |
| `src/pages/` | **Các trang màn hình chính**: mỗi đường dẫn URL ứng với 1 file ở đây (`HomePage.tsx`, `LabListPage.tsx`, `CurriculumPage.tsx`, `PracticePage.tsx`, `VirtualLabPage.tsx`...). |
| `src/components/` | **Kho mảnh ghép giao diện**: các bộ phận dùng chung (`Navbar.tsx`, `Footer.tsx`, `LabVerseLogo.tsx`), khung phòng thí nghiệm (`LabverseFuturisticWorkspace.tsx`), mô phỏng Vật lý (`PhysicsSimulatorModule.tsx`), Sinh học (`BiologySimulatorModule.tsx`)... |
| `src/data/` | **Kho sách giáo khoa & dữ liệu tĩnh**: danh sách 47+ hóa chất (`virtualLabData.ts`), 7 bài thí nghiệm THPT (`thptExperiments.ts`), ngân hàng câu hỏi (`quizzes.ts`), bảng tuần hoàn (`periodicTableData.ts`). *(Muốn thêm bài hay thêm hóa chất chỉ cần sửa ở đây!)* |
| `src/services/` | **"Bộ não xử lý toán - lý - hóa - AI"**: chứa các công thức tính toán chạy ngầm phía sau (chi tiết ở Phần 3). |

---

## PHẦN 3: GIẢI PHẪU 5 CƠ CHẾ CỐT LÕI CỦA WEB

Khi giám khảo hỏi: *"Bên dưới giao diện đẹp kia, hệ thống xử lý như thế nào?"*, dưới đây là 5 cơ chế chính đang chạy:

### 1. Cơ chế chuyển trang không cần tải lại (`react-router-dom` trong `src/App.tsx`)
- Với web cổ điển ngày xưa, mỗi lần bấm sang trang mới là trình duyệt trắng màn hình chờ tải lại từ đầu.
- LabVerse dùng kỹ thuật **SPA (Single Page Application)**: toàn bộ khung trang nằm sẵn trong trình duyệt. Khi bạn bấm vào *"Luyện Tập & PTHH"* (`/practice`), `App.tsx` chỉ tráo phần nội dung ở giữa sang `PracticePage.tsx` trong vài mili-giây, giữ nguyên trải nghiệm mượt mà như một ứng dụng di động.

### 2. Cơ chế mô phỏng Phản ứng Hóa học (`src/services/virtualLabEngine.ts`)
Khi học sinh đang ở Phòng Lab ảo (`LabverseFuturisticWorkspace.tsx`), mọi thứ trên bàn thí nghiệm (cốc đang chứa chất gì, bao nhiêu mL, đèn cồn có đang bật không, máy khuấy quay tốc độ nào) được lưu trong một "bộ nhớ tạm" gọi là **`VesselState` (Trạng thái bình chứa)**.
- **Luồng chạy mỗi khi bạn bấm `+ Thêm hóa chất` hoặc `Bật đèn cồn`:**
  1. Danh sách hóa chất trong `VesselState` được cập nhật.
  2. Giao diện lập tức gọi hàm **`computeVesselPhysics(state)`** trong `virtualLabEngine.ts`.
  3. Hàm này chạy tuần tự:
     - Gom tổng thể tích (mL) và khối lượng (gam) của tất cả chất trong cốc.
     - Đọc lượng axit ($\text{HCl}$, $\text{H}_2\text{SO}_4$, $\text{HNO}_3$, $\text{CH}_3\text{COOH}$) và bazơ ($\text{NaOH}$, $\text{KOH}$, $\text{NH}_3$...) để tính độ **`phValue`**.
     - Kiểm tra các cặp chất có phản ứng với nhau không (ví dụ: có $\text{CuSO}_4$ + $\text{NH}_3$ dư $\rightarrow$ tạo phức xanh lam thẫm; có $\text{Na}_2\text{S}_2\text{O}_3$ + $\text{H}_2\text{SO}_4$ $\rightarrow$ kết tủa lưu huỳnh vàng đục + khí $\text{SO}_2$).
     - Trả về một gói kết quả (`LabReactionResult`) gồm: màu nước (`apparentLiquidColor`), kết tủa (`precipitateEffect`), bọt khí (`gasEffect`), phương trình đang xảy ra (`activeEquations`).
  4. React nhận gói kết quả đó và **tự động đổi màu chất lỏng, hiện lớp kết tủa dưới đáy cốc, thổi bọt khí bay lên và đẩy phương trình vào khung chat AI**!

### 3. Cơ chế Gia sư AI Socratic 2 lớp (`src/services/ai.ts`)
Thay vì để AI trả lời chung chung như ChatGPT thông thường, hàm **`askSocraticTutor(ctx)`** hoạt động theo luồng thông minh:
1. Mỗi khi học sinh hỏi, web tự gói kèm **Bối cảnh thực tế (`SocraticTutorContext`)**: học sinh đang làm bài nào, hiện tượng đang diễn ra là gì, số liệu $\text{pH}$ / thể tích hiện tại bao nhiêu.
2. Hệ thống kiểm tra xem trong máy có **API Key của Google Gemini** (`VITE_GEMINI_API_KEY` trong file `.env`) hay không:
   - **Nếu CÓ key hợp lệ & có mạng:** Gọi thẳng tới mô hình **Google Gemini 1.5 Flash** kèm bản chỉ thị **`SOCRATIC_SYSTEM_PROMPT`** (ra lệnh bắt buộc: không giải hộ ngay lần đầu, mỗi lượt chỉ hỏi 1 câu gợi mở dưới 60 từ theo chuẩn SGK GDPT 2018).
   - **Nếu KHÔNG CÓ key hoặc rớt mạng:** Tự động chuyển (`catch`) sang **`runSmartMockSocraticEngine(ctx)`** — một bộ não quy tắc viết sẵn bằng code để vẫn đối đáp gợi mở chính xác theo từng thí nghiệm.

### 4. Cơ chế Đếm nguyên tử & Cân bằng PTHH (`src/services/chemistryParser.ts`)
Làm sao máy tính hiểu được công thức hóa học có ngoặc kép như `Fe2(SO4)3` hay `[Cu(NH3)4](OH)2`?
- Hàm `parseFormula()` dùng cấu trúc **Ngăn xếp (Stack)** — tưởng tượng giống chồng đĩa:
  - Đọc từng ký tự từ trái qua phải: gặp chữ in hoa (`F`) kèm chữ thường (`e`) là nhận diện nguyên tố `Fe`, đọc số đứng sau (`2`) để biết có 2 nguyên tử `Fe`.
  - Khi gặp dấu mở ngoặc `(` hoặc `[`: đặt một "chiếc đĩa mới" lên trên cùng để đếm riêng các nguyên tử bên trong ngoặc.
  - Khi gặp dấu đóng ngoặc `)` hoặc `]` kèm hệ số phía sau (ví dụ `)3`): nhấc chiếc đĩa trên cùng ra, nhân toàn bộ số nguyên tử trong đó cho `3` rồi gộp vào đĩa bên dưới.
  - Cuối cùng so sánh số nguyên tử từng nguyên tố ở **vế trái** và **vế phải** để chỉ ra chất nào đang thiếu/thừa.

### 5. Cơ chế Vật lý, Sinh học, Âm thanh & Lưu trữ cục bộ
- **Vật lý (`src/services/physicsEngine.ts`) & Sinh học (`src/services/biologyEngine.ts`):** Là các "máy tính bỏ túi khoa học" chứa sẵn hàm công thức chuẩn (ví dụ `calculateInclinedPlaneMotion`, `calculateSeriesCircuit`, `calculatePhotosyntheticRate`, `calculateOsmosisEffect`, `simulateMendelMonohybridCross`). Khi bạn kéo thanh trượt trên màn hình, giao diện chỉ việc đưa số vào hàm và nhận kết quả vẽ lên hình SVG tức thì.
- **Âm thanh không cần file MP3 (`src/services/soundService.ts`):** Dùng **Web Audio API** có sẵn trong mọi trình duyệt để tạo ra tiếng giọt nước rơi, tiếng bọt khí, tiếng leng keng chúc mừng bằng cách phát sóng âm điện tử (Oscillator) ở các tần số nốt nhạc Đô – Mi – Son – Đô.
- **Lưu tiến độ không cần Server (`src/services/storage.ts`):** Dùng bộ nhớ **`localStorage`** của chính trình duyệt để ghi nhớ bạn đã hoàn thành bài nào, làm đúng bao nhiêu câu quiz, đang bật hay tắt Meme Mode.

---

## PHẦN 4: LỘ TRÌNH 4 BƯỚC ĐỂ BẠN TỰ HỌC & LÀM CHỦ CODE WEB NÀY

Nếu bạn muốn bắt đầu hiểu và tự sửa được web từ con số 0, hãy đi đúng theo 4 bước nhẹ nhàng sau (không cần học lý thuyết hàn lâm dài dòng):

### Bước 1: Làm quen với 2 lệnh chạy web trên máy
Mở Terminal (hoặc PowerShell) tại thư mục `e:\web-stem`:
- `npm run dev` — Chạy bản nháp phát triển; **hễ bạn sửa và lưu (Ctrl+S) bất kỳ chữ nào trong code, trình duyệt tự đổi ngay lập tức** để bạn nhìn thấy kết quả.
- `npm run build` — Kiểm tra toàn bộ lỗi chính tả code (TypeScript) và đóng gói thành bản hoàn chỉnh (`dist/`).

### Bước 2: Thử sửa giao diện chữ & màu sắc (Mức độ Dễ nhất)
- Mở file `src/pages/HomePage.tsx` hoặc `src/components/common/Navbar.tsx`.
- Bạn sẽ thấy những đoạn text tiếng Việt quen thuộc nằm giữa các thẻ HTML như `<h1>...</h1>`, `<span>...</span>`. Hãy thử đổi một câu slogan, lưu lại và xem trình duyệt thay đổi — bạn sẽ hiểu ngay **HTML/JSX trong React hoạt động thế nào**.
- Nhìn vào thuộc tính `className="..."`: thử đổi `text-cyan-600` thành `text-rose-600` để thấy cách **Tailwind CSS** đổi màu tức thì.

### Bước 3: Thử thêm dữ liệu mới mà không cần viết thuật toán
- Mở `src/data/quizzes.ts` (ngân hàng câu hỏi trắc nghiệm) hoặc `src/data/experiments/thptExperiments.ts` (7 bài thí nghiệm THPT).
- Dữ liệu trong các file này được viết theo kiểu liệt kê từng mục (Object / Array) rất giống điền vào bảng Excel: mỗi bài có `id`, `title`, `equation`, `steps`... Bạn chỉ cần copy một khối bài mẫu, dán xuống dưới và sửa nội dung là có ngay một bài học mới trên web!

### Bước 4: Học 2 khái niệm vàng của React (`useState` và `onClick`)
Sau khi quen 3 bước trên, bạn chỉ cần tìm hiểu thêm đúng 2 khái niệm này trên YouTube/Google (khoảng 30 phút):
1. **`useState` (Trạng thái):** Là biến nhớ của màn hình. Ví dụ trong `PracticePage.tsx`: `const [activeTab, setActiveTab] = useState('balancer')` — ghi nhớ người dùng đang bấm vào tab nào.
2. **`onClick` (Sự kiện bấm):** Khi người dùng bấm nút, `onClick={() => setActiveTab('physics')}` sẽ đổi biến nhớ sang `'physics'`, và React tự động vẽ lại giao diện tab Vật lý cho bạn.

> **Tóm tắt 1 câu để nhớ:** Trong web này, **`src/data/` là Sách giáo khoa**, **`src/services/` là Bộ não tính toán**, **`src/components/` & `src/pages/` là Giao diện bày lên màn hình**, còn **`src/App.tsx` là Người chỉ đường**.
