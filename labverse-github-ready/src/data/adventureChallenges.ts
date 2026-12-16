// src/data/adventureChallenges.ts
// Ngân hàng thử thách chuẩn kiến thức GDPT 2018 cho từng chặng trên Bản đồ KHTN (IUPAC)

export interface StageChallenge {
  concept: string;
  question: string;
  hint: string;
  options: Array<{ text: string; isCorrect: boolean }>;
  explanation: string;
}

export const STAGE_CHALLENGES: Record<string, StageChallenge> = {
  'S-Z1-01': {
    concept: 'Độ phóng đại của kính hiển vi quang học bằng tích độ phóng đại của thị kính và vật kính.',
    question: 'Học sinh dùng kính hiển vi có thị kính 15x và vật kính 40x để quan sát tế bào vảy hành. Độ phóng đại tổng cộng là bao nhiêu?',
    hint: 'Nhân số ghi trên thị kính với số ghi trên vật kính.',
    options: [
      { text: '55 lần', isCorrect: false },
      { text: '600 lần', isCorrect: true },
      { text: '400 lần', isCorrect: false },
      { text: '25 lần', isCorrect: false },
    ],
    explanation: 'Độ phóng đại = 15 × 40 = 600 lần.',
  },
  'S-Z1-02': {
    concept: 'Để tách hỗn hợp muối ăn (tan trong nước) và cát (không tan trong nước), ta dùng phương pháp hòa tan, lọc qua phễu rồi cô cạn.',
    question: 'Bước nào giúp thu được muối ăn tinh thể từ dung dịch nước muối sau khi đã lọc bỏ cát?',
    hint: 'Làm bay hơi hết nước để giữ lại chất rắn tan.',
    options: [
      { text: 'Chiết bằng phễu chiết', isCorrect: false },
      { text: 'Cô cạn dung dịch', isCorrect: true },
      { text: 'Lắng gạn', isCorrect: false },
      { text: 'Dùng nam châm', isCorrect: false },
    ],
    explanation: 'Cô cạn làm nước bay hơi hết, để lại muối ăn (Sodium chloride) kết tinh.',
  },
  'S-Z1-03': {
    concept: 'Theo danh pháp IUPAC (GDPT 2018), 20 nguyên tố đầu gồm: H (Hydrogen), He, Li, Be, B, C (Carbon), N (Nitrogen), O (Oxygen), F, Ne, Na (Sodium), Mg, Al, Si, P, S (Sulfur), Cl (Chlorine), Ar, K (Potassium), Ca (Calcium).',
    question: 'Kí hiệu hóa học của nguyên tố Potassium và Sodium lần lượt là gì?',
    hint: 'Potassium lấy theo tên Latin Kalium, Sodium lấy theo Natrium.',
    options: [
      { text: 'P và S', isCorrect: false },
      { text: 'K và Na', isCorrect: true },
      { text: 'Po và So', isCorrect: false },
      { text: 'Pt và N', isCorrect: false },
    ],
    explanation: 'Potassium kí hiệu là K (Z=19) và Sodium kí hiệu là Na (Z=11).',
  },
  'S-Z1-04': {
    concept: 'Quang hợp ở thực vật diễn ra tại lục lạp: Nước + Carbon dioxide —(ánh sáng, diệp lục)→ Glucose + Oxygen.',
    question: 'Khí nào được cây xanh giải phóng ra môi trường trong quá trình quang hợp ban ngày?',
    hint: 'Khí duy trì sự hô hấp của sinh vật.',
    options: [
      { text: 'Carbon dioxide (CO₂)', isCorrect: false },
      { text: 'Oxygen (O₂)', isCorrect: true },
      { text: 'Nitrogen (N₂)', isCorrect: false },
      { text: 'Hydrogen (H₂)', isCorrect: false },
    ],
    explanation: 'Quá trình quang hợp hấp thụ CO₂ và giải phóng khí Oxygen (O₂).',
  },
  'S-Z1-BOSS': {
    concept: 'Tổng hợp KHTN 6–7: Nguyên tử trung hòa về điện (p = e), khối lượng hạt nhân ≈ p + n (amu).',
    question: 'Một nguyên tử Carbon có 6 proton, 6 neutron và 6 electron. Điện tích hạt nhân của nguyên tử Carbon là bao nhiêu?',
    hint: 'Hạt nhân chỉ chứa proton mang điện dương (+) và neutron không mang điện.',
    options: [
      { text: '+6', isCorrect: true },
      { text: '+12', isCorrect: false },
      { text: '0', isCorrect: false },
      { text: '-6', isCorrect: false },
    ],
    explanation: 'Điện tích hạt nhân bằng số proton = +6.',
  },
  'S-Z2-01': {
    concept: 'Thang pH dùng để đánh giá độ acid/base: pH < 7 (acid), pH = 7 (trung tính), pH > 7 (base). Phenolphthalein hóa hồng trong môi trường kiềm (pH > 8,2).',
    question: 'Nhỏ vài giọt Phenolphthalein vào dung dịch Sodium hydroxide (NaOH), dung dịch chuyển sang màu gì?',
    hint: 'NaOH là dung dịch kiềm mạnh.',
    options: [
      { text: 'Màu đỏ', isCorrect: false },
      { text: 'Màu hồng cánh sen', isCorrect: true },
      { text: 'Màu xanh lam', isCorrect: false },
      { text: 'Không màu', isCorrect: false },
    ],
    explanation: 'Phenolphthalein hóa hồng cánh sen trong môi trường kiềm (pH > 8,2).',
  },
  'S-Z2-02': {
    concept: 'Lực đẩy Archimedes tác dụng lên vật nhúng trong chất lỏng: F_A = d × V (với d là trọng lượng riêng chất lỏng, V là thể tích phần chất lỏng bị vật chiếm chỗ).',
    question: 'Một khối kim loại có thể tích 0,002 m³ nhúng chìm hoàn toàn trong nước (d = 10.000 N/m³). Độ lớn lực đẩy Archimedes là bao nhiêu?',
    hint: 'Áp dụng công thức F_A = d × V.',
    options: [
      { text: '20 N', isCorrect: true },
      { text: '200 N', isCorrect: false },
      { text: '5 N', isCorrect: false },
      { text: '2 N', isCorrect: false },
    ],
    explanation: 'F_A = 10.000 × 0,002 = 20 N.',
  },
  'S-Z2-03': {
    concept: 'Định luật Ohm: Cường độ dòng điện I = U / R. Trong đoạn mạch nối tiếp, I = I₁ = I₂ và R_tđ = R₁ + R₂.',
    question: 'Đặt hiệu điện thế U = 12 V vào hai đầu điện trở R = 6 Ω. Cường độ dòng điện chạy qua điện trở là bao nhiêu?',
    hint: 'Chia hiệu điện thế U cho điện trở R.',
    options: [
      { text: '0,5 A', isCorrect: false },
      { text: '2 A', isCorrect: true },
      { text: '72 A', isCorrect: false },
      { text: '6 A', isCorrect: false },
    ],
    explanation: 'I = U / R = 12 / 6 = 2 A.',
  },
  'S-Z2-04': {
    concept: 'Quy luật phân li của Mendel: Khi lai hai cơ thể dị hợp tử Aa × Aa (trội hoàn toàn), tỉ lệ kiểu hình ở F₁ là 3 trội : 1 lặn.',
    question: 'Phép lai Aa × Aa (tính trạng trội hoàn toàn) cho tỉ lệ kiểu gen ở đời con là bao nhiêu?',
    hint: 'Có 1 AA, 2 Aa và 1 aa.',
    options: [
      { text: '1 AA : 2 Aa : 1 aa', isCorrect: true },
      { text: '3 AA : 1 aa', isCorrect: false },
      { text: '1 Aa : 1 aa', isCorrect: false },
      { text: '100% Aa', isCorrect: false },
    ],
    explanation: 'Aa × Aa tạo ra 1 AA : 2 Aa : 1 aa (kiểu hình 3 trội : 1 lặn).',
  },
  'S-Z2-BOSS': {
    concept: 'Tổng hợp KHTN 8–9: Kim loại đứng trước Hydrogen đẩy được H₂ khỏi HCl/H₂SO₄ loãng; Copper (Cu) không tan trong HCl loãng.',
    question: 'Kim loại nào sau đây KHÔNG phản ứng với dung dịch Hydrochloric acid (HCl) loãng?',
    hint: 'Kim loại đứng sau Hydrogen trong dãy hoạt động hóa học.',
    options: [
      { text: 'Zinc (Zn)', isCorrect: false },
      { text: 'Iron (Fe)', isCorrect: false },
      { text: 'Copper (Cu)', isCorrect: true },
      { text: 'Magnesium (Mg)', isCorrect: false },
    ],
    explanation: 'Copper đứng sau H nên không đẩy được H₂ ra khỏi dung dịch HCl loãng.',
  },
  'S-Z3-01': {
    concept: 'Cấu hình electron nguyên tử: Các orbital phân lớp s tối đa 2e, p tối đa 6e, d tối đa 10e. Chromium (Z=24) và Copper (Z=29) có sự nhảy electron tạo phân lớp d bán bão hòa/bão hòa bền.',
    question: 'Cấu hình electron lớp ngoài cùng của nguyên tử Copper (Z = 29) ở trạng thái cơ bản là gì?',
    hint: 'Có sự chuyển 1e từ 4s² sang 3d⁹ để đạt cấu hình 3d¹⁰ bão hòa bền vững.',
    options: [
      { text: '3d⁹ 4s²', isCorrect: false },
      { text: '3d¹⁰ 4s¹', isCorrect: true },
      { text: '3d⁸ 4s²', isCorrect: false },
      { text: '3d¹⁰ 4s²', isCorrect: false },
    ],
    explanation: 'Copper (Z=29) có cấu hình [Ar] 3d¹⁰ 4s¹.',
  },
  'S-Z3-02': {
    concept: 'Tính oxi hóa của các đơn chất Halogen giảm dần từ Fluorine đến Iodine: F₂ > Cl₂ > Br₂ > I₂.',
    question: 'Khi dẫn khí Chlorine (Cl₂) vào dung dịch Sodium bromide (NaBr), hiện tượng xảy ra là gì?',
    hint: 'Cl₂ oxi hóa Br⁻ thành Br₂.',
    options: [
      { text: 'Không có phản ứng', isCorrect: false },
      { text: 'Dung dịch chuyển màu vàng cam do sinh ra Br₂', isCorrect: true },
      { text: 'Xuất hiện kết tủa trắng', isCorrect: false },
      { text: 'Sinh ra khí tím', isCorrect: false },
    ],
    explanation: 'Cl₂ + 2NaBr → 2NaCl + Br₂ (dung dịch màu vàng cam/nâu đỏ).',
  },
  'S-Z3-03': {
    concept: 'Định luật II Newton: a = F_hl / m. Trên mặt phẳng nghiêng không ma sát góc α, gia tốc trượt a = g·sin(α) không phụ thuộc khối lượng.',
    question: 'Một vật khối lượng 2 kg chịu hợp lực không đổi 10 N. Gia tốc của vật là bao nhiêu?',
    hint: 'a = F / m.',
    options: [
      { text: '20 m/s²', isCorrect: false },
      { text: '5 m/s²', isCorrect: true },
      { text: '0,2 m/s²', isCorrect: false },
      { text: '12 m/s²', isCorrect: false },
    ],
    explanation: 'a = F / m = 10 / 2 = 5 m/s².',
  },
  'S-Z3-04': {
    concept: 'Nguyên lí chuyển dịch cân bằng Le Chatelier: Khi tăng áp suất, cân bằng chuyển dịch theo chiều làm giảm số mol khí.',
    question: 'Với cân bằng: N₂(g) + 3H₂(g) ⇌ 2NH₃(g), khi tăng áp suất chung của hệ thì cân bằng chuyển dịch theo chiều nào?',
    hint: 'Vế trái có 4 mol khí, vế phải có 2 mol khí.',
    options: [
      { text: 'Chiều thuận (tạo NH₃)', isCorrect: true },
      { text: 'Chiều nghịch', isCorrect: false },
      { text: 'Không chuyển dịch', isCorrect: false },
      { text: 'Dừng lại hoàn toàn', isCorrect: false },
    ],
    explanation: 'Tăng áp suất làm cân bằng chuyển dịch về phía ít mol khí hơn (chiều thuận tạo NH₃).',
  },
  'S-Z3-BOSS': {
    concept: 'Tổng hợp THPT 10–11: Sulfur dioxide (SO₂) và Sulfuric acid đặc nóng.',
    question: 'Khi cho Copper tác dụng với Sulfuric acid đặc nóng, khí nào thoát ra?',
    hint: 'Khí có mùi hắc đặc trưng, là sản phẩm khử của S⁺⁶.',
    options: [
      { text: 'H₂', isCorrect: false },
      { text: 'SO₂', isCorrect: true },
      { text: 'O₂', isCorrect: false },
      { text: 'H₂S', isCorrect: false },
    ],
    explanation: 'Cu + 2H₂SO₄(đặc) —t°→ CuSO₄ + SO₂↑ + 2H₂O.',
  },
  'S-Z4-01': {
    concept: 'Trong pin điện hóa Zn – Cu: Zinc (anot, cực âm) bị oxi hóa Zn → Zn²⁺ + 2e; ion Cu²⁺ nhận e ở catot (cực dương).',
    question: 'Biết E°(Zn²⁺/Zn) = -0,76 V và E°(Cu²⁺/Cu) = +0,34 V. Suất điện động chuẩn của pin Zn–Cu là bao nhiêu?',
    hint: 'E°(pin) = E°(catot) - E°(anot).',
    options: [
      { text: '0,42 V', isCorrect: false },
      { text: '1,10 V', isCorrect: true },
      { text: '-1,10 V', isCorrect: false },
      { text: '0,76 V', isCorrect: false },
    ],
    explanation: 'E°(pin) = 0,34 - (-0,76) = 1,10 V.',
  },
  'S-Z4-02': {
    concept: 'Định luật phóng xạ: Sau mỗi chu kì bán rã T, số hạt nhân phóng xạ còn lại giảm đi một nửa: N = N₀ · 2^(-t/T).',
    question: 'Một mẫu chất phóng xạ có chu kì bán rã T = 10 ngày. Sau 20 ngày, phần trăm số hạt nhân còn lại chưa bị phân rã là bao nhiêu?',
    hint: '20 ngày = 2 chu kì bán rã.',
    options: [
      { text: '50%', isCorrect: false },
      { text: '25%', isCorrect: true },
      { text: '12,5%', isCorrect: false },
      { text: '0%', isCorrect: false },
    ],
    explanation: 'Sau 2 chu kì: (1/2)² = 1/4 = 25%.',
  },
  'S-Z4-03': {
    concept: 'Quá trình dịch mã tổng hợp chuỗi polypeptide bắt đầu tại bộ ba mở đầu AUG (mã hóa Methionine ở sinh vật nhân thực) và kết thúc tại UAA, UAG hoặc UGA.',
    question: 'Bộ ba nào trên mRNA đóng vai trò là mã mở đầu (Start codon)?',
    hint: 'Mã hóa axit amin mở đầu.',
    options: [
      { text: 'UAA', isCorrect: false },
      { text: 'AUG', isCorrect: true },
      { text: 'UGA', isCorrect: false },
      { text: 'UAG', isCorrect: false },
    ],
    explanation: 'AUG là bộ ba mở đầu quá trình dịch mã.',
  },
  'S-Z4-BOSS': {
    concept: 'Tổng hợp KHTN 6–12: Định luật Faraday m = (A·I·t)/(n·F) với F = 96.500 C/mol.',
    question: 'Điện phân dung dịch CuSO₄ với cường độ dòng điện I = 1,93 A trong 1000 giây (F = 96.500, Cu = 64). Khối lượng Copper bám ở catot là bao nhiêu?',
    hint: 'n = 2 với Cu²⁺ + 2e → Cu.',
    options: [
      { text: '0,64 g', isCorrect: true },
      { text: '1,28 g', isCorrect: false },
      { text: '0,32 g', isCorrect: false },
      { text: '6,40 g', isCorrect: false },
    ],
    explanation: 'm = (64 × 1,93 × 1000) / (2 × 96500) = 0,64 g.',
  },
};
