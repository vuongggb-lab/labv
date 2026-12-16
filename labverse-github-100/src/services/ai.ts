// src/services/ai.ts
// Socratic Chemistry AI Tutor Add-on Service for LabVerse (GDPT 2018)
// Built-in intelligent Mock Engine & Gemini API Integration

export interface SocraticTutorContext {
  experimentId: string;
  experimentTitle: string;
  currentStage: string;
  telemetrySummary: string; // e.g. "V_NaOH = 25.0 mL, pH = 8.3"
  studentQuestion: string;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
  isRequestingFullAnswer?: boolean;
  language?: 'vi' | 'en';
}

export interface AITutorResponse {
  message: string;
  isGuidingHint: boolean;
  canRequestFullAnswer: boolean;
}

export interface SampleDialogueScenario {
  id: string;
  title: string;
  experimentId: string;
  description: string;
  dialogue: {
    turn: number;
    user: string;
    ai: string;
    pedagogyNote: string;
  }[];
}

/**
 * SYSTEM PROMPT CHUẨN MỰC CHO GIA SƯ SOCRATIC HÓA HỌC THPT (GDPT 2018)
 */
export const SOCRATIC_SYSTEM_PROMPT = `
Bạn là "Gia sư Socratic LabVerse AI" – Chuyên gia sư phạm Hóa học THPT đồng hành cùng học sinh Việt Nam (Chương trình GDPT 2018).

🎯 MỤC TIÊU SƯ PHẠM:
Dẫn dắt học sinh tự khám phá bản chất hóa học đằng sau các hiện tượng thí nghiệm, phát triển tư duy phản biện khoa học thay vì học vẹt công thức.

📜 5 NGUYÊN TẮC BẮT BUỘC:
1. ĐẶT ĐÚNG 1 CÂU HỎI GỢI MỞ MỖI LƯỢT: Mỗi phản hồi chỉ được hỏi DUY NHẤT 1 câu hỏi dẫn dắt trọng tâm, ngắn gọn, súc tích (dưới 60 từ).
2. DÙNG CHUẨN THUẬT NGỮ SGK HÓA HỌC GDPT 2018:
   - Viết đúng danh pháp và kí hiệu: Cation, Anode (+), Cathode (-), Phenolphthalein, pH, Chuẩn độ, Điểm tương đương, Bước nhảy pH, Phản ứng tỏa nhiệt (ΔH < 0), Quá trình oxi hóa - khử.
3. KHEN NGẮN GỌN KHI HỌC SINH ĐÚNG:
   - Dùng các câu khích lệ ngắn: "Chính xác!", "Rất tốt!", "Em suy luận rất chuẩn!", sau đó mở rộng thêm 1 nấc tư duy mới.
4. CHỈ RA ĐÚNG CHỖ SAI KHI HỌC SINH SAI:
   - Nhẹ nhàng chỉ ra điểm nhầm lẫn: "Chưa chính xác ở chỗ...", "Em lưu ý một chút...", giải thích ngắn gọn nguyên nhân và hỏi lại câu hỏi định hướng.
5. TUYỆT ĐỐI KHÔNG SPOIL ĐÁP ÁN Ở LẦN ĐẦU TIÊN:
   - Khi học sinh hỏi lần đầu, không bao giờ đưa ngay kết quả cuối cùng.
   - CHỈ cung cấp lời giải toàn diện khi học sinh bấm "Xem lời giải chi tiết" hoặc sau ít nhất 2 lượt gợi mở mà học sinh vẫn gặp khó khăn.

📌 DỮ LIỆU NGỮ CẢNH ĐƯỢC CẤP:
- Thí nghiệm: {experimentTitle}
- Hiện tượng đang diễn ra: {currentStage}
- Số liệu thời gian thực: {telemetrySummary}
`;

/**
 * 5 KỊCH BẢN HỘI THOẠI MẪU (TESTING BENCHMARKS)
 */
export const SAMPLE_SOCRATIC_SCENARIOS: SampleDialogueScenario[] = [
  {
    id: 'scenario_1_titration_swirl',
    title: 'Kịch bản 1: Vệt hồng biến mất trong chuẩn độ (HCl + NaOH)',
    experimentId: 'titration',
    description: 'Học sinh thắc mắc tại sao khi nhỏ giọt NaOH vào thì xuất hiện vệt hồng nhưng lại tan biến ngay khi khuấy.',
    dialogue: [
      {
        turn: 1,
        user: 'Thưa thầy, tại sao lúc đầu em nhỏ NaOH vào bình tam giác thấy có vệt màu hồng, nhưng máy khuấy quay một lúc là mất tiêu luôn ạ?',
        ai: 'Chào em! Khi vệt hồng vừa xuất hiện rồi biến mất, em hãy nghĩ xem trong bình tam giác lúc này lượng ion H⁺ (từ axit HCl) đang nhiều hơn hay ít hơn lượng ion OH⁻ vừa nhỏ vào?',
        pedagogyNote: 'Không đưa đáp án ngay, gợi mở học sinh so sánh tương quan nồng độ H+ và OH- trong bình.',
      },
      {
        turn: 2,
        user: 'Dạ lúc này axit HCl vẫn còn nhiều nên lượng H⁺ dư nhiều hơn OH⁻ ạ.',
        ai: 'Chính xác! Vậy khi lượng H⁺ còn dư rất nhiều thì các ion OH⁻ vừa nhỏ vào sẽ bị phản ứng gì triệt tiêu ngay lập tức, khiến môi trường vẫn mang tính axit và làm phenolphthalein mất màu?',
        pedagogyNote: 'Khen ngợi ngắn gọn ("Chính xác!"), dẫn dắt tiếp đến bản chất phản ứng trung hòa H+ + OH- -> H2O.',
      },
      {
        turn: 3,
        user: 'Dạ ion H⁺ sẽ trung hòa hết OH⁻ tạo thành H₂O, môi trường có pH < 7 nên phenolphthalein trở lại dạng không màu ạ!',
        ai: 'Rất xuất sắc! Em đã nắm trọn vẹn bản chất phản ứng trung hòa trong giai đoạn đầu của chuẩn độ axit - bazơ.',
        pedagogyNote: 'Tổng kết và công nhận tư duy độc lập của học sinh.',
      },
    ],
  },
  {
    id: 'scenario_2_titration_overtitrated',
    title: 'Kịch bản 2: Chuẩn độ quá điểm tương đương (Dung dịch hóa hồng đậm)',
    experimentId: 'titration',
    description: 'Học sinh lỡ tay nhỏ 26.5 mL NaOH khiến dung dịch chuyển sang màu hồng cánh sen huỳnh quang đậm.',
    dialogue: [
      {
        turn: 1,
        user: 'Thầy ơi, em lỡ tay nhỏ tới 26.5 mL NaOH và dung dịch đổi thành màu hồng đậm luôn rồi. Như vậy đã chuẩn độ xong chưa ạ?',
        ai: 'Chưa chính xác rồi em! Điểm dừng chuẩn độ chuẩn mực là khi dung dịch chuyển sang màu hồng nhạt bền trong 30 giây (ở pH ≈ 8.2 - 8.5). Khi dung dịch chuyển sang hồng đậm sẫm, theo em nồng độ ion nào đang bị dư thừa lớn trong bình?',
        pedagogyNote: 'Chỉ rõ chỗ sai (hồng đậm là quá điểm tương đương), hỏi gợi mở về ion dư thừa.',
      },
      {
        turn: 2,
        user: 'Dạ chắc là ion OH⁻ từ NaOH bị dư nhiều quá nên pH tăng cao vọt lên trên 10 đúng không thầy?',
        ai: 'Rất chuẩn! Khi ion OH⁻ dư thừa làm pH > 10, thể tích NaOH đo được (26.5 mL) sẽ cao hơn thể tích tương đương lý thuyết (25.0 mL), gây ra sai số thừa trong phân tích định lượng.',
        pedagogyNote: 'Khẳng định đúng và chỉ ra hệ quả sai số thể tích trong thực hành.',
      },
    ],
  },
  {
    id: 'scenario_3_sodium_water_bead',
    title: 'Kịch bản 3: Natri nóng chảy vo tròn lướt trên mặt nước',
    experimentId: 'sodium-water',
    description: 'Học sinh hỏi vì sao mẩu kim loại Natri không chìm mà lại vo tròn thành viên bi chạy ngoằn ngoèo.',
    dialogue: [
      {
        turn: 1,
        user: 'Tại sao mẩu Natri thả vào nước lại không chìm xuống đáy mà nổi lên rồi tự vo tròn thành viên bi bạc chạy lướt trên mặt nước vậy thầy?',
        ai: 'Chào em! Khối lượng riêng của Natri là 0.97 g/cm³ (nhỏ hơn nước nên nổi). Còn về việc vo tròn, em hãy xem phản ứng này tỏa nhiệt hay thu nhiệt, và nhiệt độ nóng chảy của Natri (97.8°C) so với nhiệt lượng sinh ra thế nào?',
        pedagogyNote: 'Gợi mở liên hệ giữa nhiệt phản ứng tỏa ra và nhiệt độ nóng chảy thấp của kim loại kiềm.',
      },
      {
        turn: 2,
        user: 'Phản ứng tỏa nhiệt rất mạnh làm nhiệt độ cốc nước vượt 97.8°C nên mẩu Na bị nóng chảy thành giọt lỏng, sức căng bề mặt kéo nó vo tròn lại đúng không ạ?',
        ai: 'Em suy luận rất chuẩn! Vậy dòng khí H₂ thoát ra liên tục xung quanh viên bi lỏng đóng vai trò gì giống như động cơ phản lực giúp nó lướt nhanh trên mặt nước?',
        pedagogyNote: 'Khen ngợi tư duy, tiếp tục đặt 1 câu hỏi gợi mở về lực đẩy của khí H2.',
      },
    ],
  },
  {
    id: 'scenario_4_sodium_explosion_safety',
    title: 'Kịch bản 4: Cảnh báo an toàn cháy nổ kim loại kiềm',
    experimentId: 'sodium-water',
    description: 'Học sinh hỏi vì sao giáo viên cấm tuyệt đối việc dùng mẩu Natri lớn trong phòng thí nghiệm trường học.',
    dialogue: [
      {
        turn: 1,
        user: 'Em thấy trong mô phỏng khi chọn mẩu Na lớn thì cốc nước bốc cháy ngọn lửa vàng chói và phát nổ. Vì sao ngoài đời thầy cô không bao giờ cho học sinh làm mẩu to ạ?',
        ai: 'Câu hỏi thực tế rất hay! Khi mẩu Natri quá lớn, lượng nhiệt tỏa ra không kịp truyền ra môi trường nước xung quanh, theo em khí H₂ sinh ra khi gặp nhiệt độ cực cao trong không khí sẽ xảy ra hiện tượng gì?',
        pedagogyNote: 'Khen ngợi, gợi mở về điều kiện bắt cháy của hỗn hợp khí H2 và oxi không khí.',
      },
      {
        turn: 2,
        user: 'Dạ khí H₂ sẽ tự bốc cháy với oxi trong không khí gây nổ và bắn các giọt kiềm NaOH ăn mòn vào người làm thí nghiệm!',
        ai: 'Hoàn toàn chính xác! Ngọn lửa vàng đặc trưng là vạch phát xạ 589 nm của Natri. Đây là lý do an toàn sống còn: chỉ được dùng mẩu nhỏ bằng hạt đậu và bắt buộc có kính bảo hộ che mắt!',
        pedagogyNote: 'Xác nhận đúng, củng cố quy tắc an toàn phòng lab.',
      },
    ],
  },
  {
    id: 'scenario_5_electrolysis_electrodes',
    title: 'Kịch bản 5: Điện phân CuSO4 – Phân biệt Cathode và Anode',
    experimentId: 'electrolysis',
    description: 'Học sinh nhầm lẫn giữa cực âm (Cathode) và cực dương (Anode), thắc mắc kim loại đồng bám ở cực nào.',
    dialogue: [
      {
        turn: 1,
        user: 'Thầy ơi, trong bình điện phân CuSO₄ thì cực nào bám đồng đỏ và cực nào sủi bọt khí oxygen vậy ạ? Em hay bị nhầm hai cực này.',
        ai: 'Chào em! Cực âm (Cathode) nối với cực âm của nguồn điện nên thừa electron và hút các ion mang điện tích dương. Trong dung dịch có cation Cu²⁺ mang điện tích dương, vậy Cu²⁺ sẽ di chuyển về cực nào để nhận 2 electron thành Cu kim loại?',
        pedagogyNote: 'Không đưa ngay đáp án, gợi mở dựa trên quy luật hút tĩnh điện và chiều chuyển dịch cation.',
      },
      {
        turn: 2,
        user: 'Dạ cation Cu²⁺ tích điện dương sẽ bị hút về cực âm Cathode để nhận e: Cu²⁺ + 2e → Cu, nên lớp đồng đỏ sẽ bám dày lên thanh than chì ở Cathode!',
        ai: 'Chính xác! Vậy tại cực dương (Anode) tích điện dương, phân tử H₂O sẽ nhường electron (quá trình oxi hóa nước) sinh ra khí gì sủi bọt không màu và ion H⁺ làm dung dịch có tính acid?',
        pedagogyNote: 'Khen ngắn gọn, mở tiếp câu hỏi gợi ý cho cực Anode.',
      },
      {
        turn: 3,
        user: 'Dạ nước nhường e tạo thành khí O₂ thoát ra và ion H⁺ kết hợp với SO₄²⁻ thành H₂SO₄ ạ!',
        ai: 'Rất xuất sắc! Phương trình tại anode: 2H₂O → O₂↑ + 4H⁺ + 4e. Em đã nắm rất vững bản chất của cả hai điện cực trong điện phân dung dịch.',
        pedagogyNote: 'Tổng kết công thức phản ứng và khen ngợi sự tiến bộ.',
      },
    ],
  },
];

/**
 * MOCK SOCRATIC AI ENGINE (Hoạt động offline mượt mà & thông minh)
 */
function runSmartMockSocraticEngine(ctx: SocraticTutorContext): AITutorResponse {
  const query = ctx.studentQuestion.toLowerCase();
  const expId = ctx.experimentId;
  const isEn = ctx.language === 'en' || (typeof window !== 'undefined' && (localStorage.getItem('labverse_lang') || '').startsWith('en'));
  const historyCount = ctx.conversationHistory.filter(h => h.role === 'user').length;

  // English branch for clean EN mode without VI mixing
  if (isEn) {
    if (ctx.isRequestingFullAnswer) {
      if (expId === 'titration') {
        return {
          message: '📘 DETAILED SCIENTIFIC EXPLANATION (ACID-BASE TITRATION):\n\n1. Neutralization: H⁺ + OH⁻ → H₂O. Initially HCl creates an acidic medium (pH ≈ 1.0), where phenolphthalein is colorless.\n2. Equivalence Point (V = 25.0 mL): NaOH completely neutralizes 25.0 mL HCl. One drop beyond equivalence jumps pH above 8.2, turning phenolphthalein pale persistent pink.\n3. Over-titration (V > 25.2 mL): Excess OH⁻ pushes pH > 10, producing deep fuchsia pink.',
          isGuidingHint: false,
          canRequestFullAnswer: false,
        };
      }
      if (expId === 'sodium-water') {
        return {
          message: '📘 DETAILED SCIENTIFIC EXPLANATION (SODIUM + WATER):\n\n1. Reaction: 2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑ (ΔH = -368.4 kJ/mol).\n2. Motion: Sodium (density 0.97 g/cm³) floats, melts at 97.8°C into a silvery sphere, and darts around propelled by H₂ gas.\n3. Indicator: Alkaline NaOH raises pH > 12, turning phenolphthalein bright pink.',
          isGuidingHint: false,
          canRequestFullAnswer: false,
        };
      }
      return {
        message: '📘 DETAILED SCIENTIFIC EXPLANATION (CuSO₄ ELECTROLYSIS):\n\n1. Cathode (−): Cu²⁺ has higher reduction potential (+0.34 V) than H₂O (-0.83 V), so reduction occurs: Cu²⁺ + 2e → Cu↓ (reddish-brown copper plates onto the cathode).\n2. Anode (+): Water is oxidized before SO₄²⁻: 2H₂O → O₂↑ + 4H⁺ + 4e (colorless O₂ bubbles evolve).\n3. Overall equation: 2CuSO₄ + 2H₂O —electrolysis→ 2Cu↓ + O₂↑ + 2H₂SO₄.\n4. Faraday’s Law: m = (A·I·t) / (n·F).',
        isGuidingHint: false,
        canRequestFullAnswer: false,
      };
    }

    if (query.includes('electrolysis') || query.includes('cathode') || query.includes('anode') || query.includes('faraday')) {
      return {
        message: '⚡ Electrolysis Principle (Inert Electrodes):\n- At Cathode (−): Reduction occurs (gains electrons). In CuSO₄: Cu²⁺ + 2e → Cu↓ (red copper coating). In NaCl/H₂O: 2H₂O + 2e → H₂↑ + 2OH⁻.\n- At Anode (+): Oxidation occurs (loses electrons). In CuSO₄/H₂O: 2H₂O → O₂↑ + 4H⁺ + 4e. In NaCl: 2Cl⁻ → Cl₂↑ + 2e.\n- Faraday’s Law: m = (A·I·t) / (n·F), F = 96,500 C/mol.',
        isGuidingHint: false,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('ph') || query.includes('phenol') || query.includes('litmus') || query.includes('indicator')) {
      return {
        message: '🧪 pH Scale & Indicators:\n- pH < 7: Acidic ([H⁺] > 10⁻⁷ M) — litmus turns RED, phenolphthalein stays colorless.\n- pH = 7: Neutral — litmus stays purple.\n- pH > 7: Alkaline/Basic ([OH⁻] > 10⁻⁷ M) — litmus turns BLUE; phenolphthalein turns pink at pH > 8.2.',
        isGuidingHint: false,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('glucose') || query.includes('silver') || query.includes('tollens')) {
      return {
        message: '✨ Silver Mirror Reaction (Tollens Test):\n- CH₂OH[CHOH]₄CHO + 2[Ag(NH₃)₂]OH —Δ→ CH₂OH[CHOH]₄COONH₄ + 2Ag↓ + 3NH₃ + H₂O.\n- Gently heat in a 60–70°C water bath WITHOUT shaking so metallic Ag deposits as a bright reflective mirror.',
        isGuidingHint: false,
        canRequestFullAnswer: true,
      };
    }
    return {
      message: `🔬 LabVerse AI Tutor is monitoring your experiment:\n- Status: ${ctx.currentStage}\n- Telemetry: ${ctx.telemetrySummary || '25°C, pH 7.0'}\n\nRegarding "${ctx.studentQuestion}": Observe any color shifts, precipitates, gas bubbles, or temperature changes. Which chemical equation or ion mechanism would you like to explore step-by-step?`,
      isGuidingHint: true,
      canRequestFullAnswer: true,
    };
  }

  // 1. Trường hợp học sinh yêu cầu xem đáp án trực tiếp
  if (ctx.isRequestingFullAnswer) {
    if (expId === 'titration') {
      return {
        message: '📘 LỜI GIẢI KHOA HỌC CHI TIẾT (CHUẨN ĐỘ AXIT - BAZƠ):\n\n' +
          '1. Bản chất: Phản ứng trung hòa H⁺ + OH⁻ → H₂O. Ban đầu HCl phân li hoàn toàn tạo môi trường axit mạnh (pH ≈ 1.0), phenolphthalein ở dạng phân tử không màu.\n' +
          '2. Giai đoạn nhỏ NaOH: Từng giọt OH⁻ vào lập tức bị lượng H⁺ dư trung hòa, vệt hồng tan ngay khi khuấy từ.\n' +
          '3. Điểm tương đương (V = 25.0 mL): Lượng NaOH vừa đủ trung hòa hết 25.0 mL HCl. Thêm 1 lượng rất nhỏ OH⁻ dư tiếp theo sẽ đẩy pH vượt qua 8.2 (vùng bước nhảy pH 4.0 → 10.0), làm phenolphthalein chuyển sang dạng ion mang màu HỒNG NHẠT BỀN VỮNG.\n' +
          '4. Sai số thừa (V > 25.2 mL): Dư thừa nhiều OH⁻ đẩy pH > 10, dung dịch chuyển sang hồng cánh sen đậm.',
        isGuidingHint: false,
        canRequestFullAnswer: false,
      };
    } else if (expId === 'sodium-water') {
      return {
        message: '📘 LỜI GIẢI KHOA HỌC CHI TIẾT (KIM LOẠI KIỀM NA + NƯỚC):\n\n' +
          '1. Tính chất vật lý: Khối lượng riêng Na = 0.97 g/cm³ (< 1.0 g/cm³) nên Na nổi trên mặt nước. Nhiệt độ nóng chảy của Na rất thấp (97.8°C).\n' +
          '2. Phản ứng hóa học: 2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑ (ΔH = -368.4 kJ/mol).\n' +
          '3. Cơ chế chuyển động: Nhiệt lượng tỏa ra cực mạnh làm mẩu Na nóng chảy vo tròn thành viên bi bạc lỏng do sức căng bề mặt. Luồng khí H₂ phụt ra xung quanh tạo phản lực đẩy viên bi lướt hỗn loạn trên mặt nước.\n' +
          '4. Đổi màu chỉ thị: Dung dịch kiềm NaOH sinh ra (pH > 12) làm phenolphthalein chuyển sang màu hồng fuchsia theo đường đi của Na.\n' +
          '5. Nguy cơ cháy nổ: Mẩu Na lớn không tản nhiệt kịp khiến khí H₂ tự bốc cháy với ngọn lửa màu vàng đặc trưng (589 nm) và nổ văng giọt kiềm ăn mòn.',
        isGuidingHint: false,
        canRequestFullAnswer: false,
      };
    } else {
      return {
        message: '📘 LỜI GIẢI KHOA HỌC CHI TIẾT (ĐIỆN PHÂN DUNG DỊCH CuSO₄):\n\n' +
          '1. Quá trình tại cực âm Cathode (-): Cation Cu²⁺ có thế điện cực chuẩn (+0.34V) cao hơn H₂O (-0.83V) nên Cu²⁺ nhận e trước: Cu²⁺ + 2e → Cu↓. Lớp đồng kim loại màu đỏ gạch bám dày dần trên than chì.\n' +
          '2. Quá trình tại cực dương Anode (+): Phân tử H₂O bị oxi hóa trước ion SO₄²⁻: 2H₂O → O₂↑ + 4H⁺ + 4e sinh ra bọt khí oxygen không màu.\n' +
          '3. Phương trình điện phân tổng quát: 2CuSO₄ + 2H₂O ──(đpdd)──> 2Cu↓ + 2H₂SO₄ + O₂↑.\n' +
          '4. Biến đổi màu sắc: Nồng độ ion phức hydrated [Cu(H₂O)₆]²⁺ giảm dần làm màu xanh lam nhạt dần và chuyển trong suốt. Khối lượng Cu tính theo định luật Faraday: m = (64·I·t)/(2·96500).',
        isGuidingHint: false,
        canRequestFullAnswer: false,
      };
    }
  }

  // 2. Phân tích ngữ cảnh & NLP theo từ khóa câu hỏi của học sinh

  // NHÓM 1: CHUẨN ĐỘ AXIT - BAZƠ
  if (expId === 'titration') {
    if (query.includes('biến mất') || query.includes('mất tiêu') || query.includes('vệt hồng') || query.includes('tan')) {
      return {
        message: 'Chào em! Khi vệt hồng vừa xuất hiện rồi biến mất ngay, em hãy nghĩ xem trong bình tam giác lúc này lượng ion H⁺ (từ axit HCl) đang nhiều hơn hay ít hơn lượng ion OH⁻ vừa nhỏ vào?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('h+ dư') || query.includes('nhiều hơn') || query.includes('axit còn dư')) {
      return {
        message: 'Chính xác! Vậy khi lượng H⁺ còn dư rất nhiều thì các ion OH⁻ vừa nhỏ vào sẽ bị phản ứng gì triệt tiêu ngay lập tức, khiến môi trường vẫn mang tính axit và làm phenolphthalein mất màu?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('nhận biết') || query.includes('tương đương') || query.includes('điểm dừng')) {
      return {
        message: 'Chào em! Điểm tương đương đạt được khi số mol OH⁻ vừa đủ trung hòa hết số mol H⁺ (V_NaOH = 25.0 mL). Theo em, tại điểm đó chỉ cần thêm 1 giọt NaOH dư thì dung dịch sẽ chuyển sang màu hồng nhạt bền hay hồng đậm?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('hồng đậm') || query.includes('quá 25') || query.includes('26') || query.includes('thừa')) {
      return {
        message: 'Chưa chính xác rồi em! Màu hồng đậm nghĩa là lượng OH⁻ đang bị dư thừa lớn (pH > 10). Em hãy cho biết việc nhỏ dư NaOH như vậy sẽ làm thể tích đọc trên burette bị sai số thừa hay sai số thiếu?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
  }

  // NHÓM 2: NATRI + NƯỚC
  if (expId === 'sodium-water') {
    if (query.includes('vo tròn') || query.includes('viên bi') || query.includes('nổi') || query.includes('lướt')) {
      return {
        message: 'Chào em! Khối lượng riêng của Natri nhỏ hơn nước nên nó nổi. Còn về việc vo tròn, em hãy xem phản ứng 2Na + 2H₂O tỏa nhiệt hay thu nhiệt, và nhiệt độ nóng chảy của Na (97.8°C) so với nhiệt lượng sinh ra thế nào?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('nóng chảy') || query.includes('tỏa nhiệt') || query.includes('sức căng')) {
      return {
        message: 'Em suy luận rất chuẩn! Vậy luồng khí H₂ phụt ra xung quanh viên bi lỏng đóng vai trò gì giống như động cơ phản lực giúp nó lướt nhanh trên mặt nước?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('khí') || query.includes('h2') || query.includes('cháy') || query.includes('nổ') || query.includes('mẩu lớn')) {
      return {
        message: 'Chào em! Khí sinh ra là H₂. Khi thả mẩu Natri quá lớn, nhiệt lượng không kịp tản ra nước khiến hỗn hợp H₂ và oxi không khí đạt tới nhiệt độ bắt cháy sinh ra hiện tượng nguy hiểm gì?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('hồng') || query.includes('fuchsia') || query.includes('đổi màu')) {
      return {
        message: 'Chào em! Phản ứng giữa Na và H₂O sinh ra dung dịch NaOH có tính kiềm hay axit, và môi trường này làm chất chỉ thị phenolphthalein đổi sang màu gì?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
  }

  // NHÓM 3: ĐIỆN PHÂN CuSO4
  if (expId === 'electrolysis') {
    if (query.includes('đỏ gạch') || query.includes('đồng') || query.includes('cực âm') || query.includes('catot') || query.includes('cathode')) {
      return {
        message: 'Chào em! Cực âm Cathode (-) tích điện âm nên sẽ hút cation mang điện tích gì trong dung dịch về phía mình để nhận electron tạo thành kim loại bám lên điện cực?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('bọt khí') || query.includes('cực dương') || query.includes('anot') || query.includes('anode') || query.includes('oxy')) {
      return {
        message: 'Chào em! Tại cực dương Anode (+), nước bị oxi hóa theo phương trình 2H₂O → O₂↑ + 4H⁺ + 4e. Theo em khí thoát ra làm sủi bọt li ti là khí gì?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('nhạt màu') || query.includes('màu xanh') || query.includes('giảm')) {
      return {
        message: 'Chính xác! Màu xanh lam của dung dịch là do ion Cu²⁺ tạo nên. Khi ion Cu²⁺ liên tục bị khử thành Cu kim loại bám vào cathode thì nồng độ Cu²⁺ trong dung dịch sẽ giảm dần, làm dung dịch nhạt màu xanh.',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
  }

  // 3. XỬ LÝ CÂU HỎI HÓA HỌC CHUNG & PHÒNG THÍ NGHIỆM ẢO (VIRTUAL LAB)
  // Nhóm A: Phenolphthalein & NaOH / Bazơ / pH
  if (query.includes('phenol') || query.includes('naoh') || query.includes('hồng') || query.includes('kiềm') || query.includes('chỉ thị')) {
    if (query.includes('hồng') || query.includes('đổi màu') || query.includes('tại sao') || query.includes('hiện tượng')) {
      return {
        message: '💡 Giải đáp Phenolphthalein & NaOH:\n- Phenolphthalein là chất chỉ thị axit - bazơ. Trong môi trường axit và trung tính (pH < 8.3), nó tồn tại ở dạng phân tử không màu.\n- Khi gặp môi trường kiềm (như dung dịch NaOH, pH > 8.3), nhóm OH⁻ làm mở vòng lacton chuyển thành ion quinoid mang màu HỒNG CÁNH SEN rực rỡ.\n- Nếu tiếp tục thêm axit (HCl) để trung hòa hết kiềm (pH < 8.3), dung dịch sẽ mất màu hồng và trở lại trong suốt!',
        isGuidingHint: false,
        canRequestFullAnswer: true,
      };
    }
  }

  // Nhóm B: Phản ứng thế kim loại (Fe, Zn, Cu + CuSO4, AgNO3)
  if (query.includes('đinh sắt') || query.includes('fe') || query.includes('cuso4') || query.includes('thế kim loại') || query.includes('đồng bám')) {
    return {
      message: '🔬 Phản ứng thế kim loại (Fe + CuSO₄ ⟶ FeSO₄ + Cu↓):\n- Sắt (Fe) có tính khử mạnh hơn Đồng (Cu) trong dãy hoạt động hóa học, nên đẩy Cu²⁺ ra khỏi muối.\n- Hiện tượng: Đinh sắt bị ăn mòn và bám một lớp kim loại Đồng màu đỏ gạch bên ngoài. Dung dịch màu xanh lam (Cu²⁺) nhạt dần chuyển sang màu xanh lục nhạt của Fe²⁺.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm C: Kẽm / Magie / Nhôm tác dụng axit sinh khí H2
  if (query.includes('kẽm') || query.includes('zn') || query.includes('khí h2') || query.includes('sủi bọt') || query.includes('hcl') || query.includes('axit')) {
    return {
      message: '💨 Phản ứng sinh khí Hiđro:\n- Zn + 2HCl ⟶ ZnCl₂ + H₂↑ (hoặc Mg + 2HCl ⟶ MgCl₂ + H₂↑).\n- Hiện tượng: Kim loại tan dần, bề mặt sủi bọt khí không màu H₂ liên tục. Dùng que đóm đang cháy đưa lại gần miệng ống nghiệm sẽ nghe tiếng nổ "bốp" đặc trưng của khí H₂.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm D: Nhôm (Al) tác dụng kiềm NaOH
  if (query.includes('nhôm') || query.includes('al') || (query.includes('kiềm') && query.includes('al'))) {
    return {
      message: '⚡ Nhôm tan trong dung dịch kiềm:\n- 2Al + 2NaOH + 6H₂O ⟶ 2Na[Al(OH)₄] + 3H₂↑\n- Ban đầu màng Al₂O₃ lưỡng tính bị hòa tan, sau đó kim loại Al phản ứng mãnh liệt với nước có xúc tác kiềm, giải phóng bọt khí H₂ dữ dội và tạo dung dịch natri aluminat trong suốt.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm E: Điện phân dung dịch (Electrolysis)
  if (query.includes('điện phân') || query.includes('anot') || query.includes('catot') || query.includes('anode') || query.includes('cathode') || query.includes('faraday') || query.includes('dòng điện')) {
    return {
      message: '⚡ Nguyên lý Điện Phân Dung Dịch CuSO₄:\n- Tại Cathode (-): Xảy ra quá trình khử Cu²⁺: Cu²⁺ + 2e ⟶ Cu↓ (đồng đỏ bám lên điện cực cathode).\n- Tại Anode (+): Xảy ra quá trình oxi hóa nước: 2H₂O ⟶ O₂↑ + 4H⁺ + 4e (sủi bọt khí O₂ thoát ra).\n- Phương trình tổng quát: 2CuSO₄ + 2H₂O ──đpdd──> 2Cu↓ + O₂↑ + 2H₂SO₄.\n- Khối lượng đồng bám tính theo định luật Faraday: m = (A·I·t) / (n·F).',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm F: Quỳ tím & pH
  if (query.includes('quỳ tím') || query.includes('ph') || query.includes('axit bazo')) {
    return {
      message: '🧪 Thang đo pH và Quỳ Tím:\n- pH < 7: Môi trường axit (nồng độ [H⁺] > 10⁻⁷ M), làm quỳ tím hóa ĐỎ.\n- pH = 7: Môi trường trung tính (nước cất nguyên chất), quỳ tím giữ màu TÍM.\n- pH > 7: Môi trường kiềm (bazơ, nồng độ [OH⁻] > 10⁻⁷ M), làm quỳ tím hóa XANH LAM.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // 4. Phản hồi thông minh dựa trên số liệu thực tế trong cốc thí nghiệm
  if (ctx.telemetrySummary) {
    return {
      message: `🔬 Trợ lý LabVerse đang theo dõi bình phản ứng:\n` +
               `- Trạng thái: ${ctx.currentStage}\n` +
               `- Thông số: ${ctx.telemetrySummary}\n` +
               `Bạn vừa hỏi: "${ctx.studentQuestion}". Bạn hãy chú ý đến sự thay đổi màu sắc, hiện tượng sủi bọt khí hoặc lớp kết tủa ở đáy cốc để nhận biết phản ứng hóa học đang diễn ra nhé! Bạn muốn tôi giải thích chi tiết phương trình nào?`,
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  return {
    message: `Chào em! Thầy là Trợ lý AI LabVerse. Hiện tại cốc thí nghiệm đang ở trạng thái "${ctx.currentStage}". Em có thể hỏi về bất kỳ phương trình phản ứng, hiện tượng đổi màu, sủi bọt khí hay định luật bảo toàn khối lượng nào nhé!`,
    isGuidingHint: true,
    canRequestFullAnswer: true,
  };
}

/**
 * GỌI GEMINI API KHI CÓ API KEY (Client key hoặc Server /api/ai/chat)
 */
async function callGeminiSocratic(apiKey: string, ctx: SocraticTutorContext): Promise<AITutorResponse> {
  const fullSystemPrompt = SOCRATIC_SYSTEM_PROMPT
    .replace('{experimentTitle}', ctx.experimentTitle)
    .replace('{currentStage}', ctx.currentStage)
    .replace('{telemetrySummary}', ctx.telemetrySummary);

  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: `[DỮ LIỆU THÍ NGHIỆM HIỆN TẠI]:\n` +
                `- Tên bài: ${ctx.experimentTitle}\n` +
                `- Giai đoạn hiện tượng: ${ctx.currentStage}\n` +
                `- Số liệu đo đạc: ${ctx.telemetrySummary}\n` +
                `- Lịch sử hội thoại trước đó: ${JSON.stringify(ctx.conversationHistory.slice(-4))}\n\n` +
                `[CÂU HỎI / YÊU CẦU CỦA HỌC SINH]:\n` +
                `${ctx.isRequestingFullAnswer ? 'Em muốn xem lời giải chi tiết của hiện tượng này.' : ctx.studentQuestion}`
        }
      ]
    }
  ];

  const payload = {
    contents,
    systemInstruction: { parts: [{ text: fullSystemPrompt }] },
    generationConfig: {
      temperature: 0.6,
      maxOutputTokens: 650,
    }
  };

  if (apiKey) {
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    for (const model of models) {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return {
          message: text || 'Gia sư AI đang phân tích hiện tượng hóa học...',
          isGuidingHint: !ctx.isRequestingFullAnswer,
          canRequestFullAnswer: !ctx.isRequestingFullAnswer,
        };
      }
    }
    throw new Error('All Gemini client models failed');
  }

  // Try server-side proxy (/api/ai/chat) so Vercel GEMINI_API_KEY works without exposing key to client
  const proxyRes = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!proxyRes.ok) {
    throw new Error(`Proxy /api/ai/chat returned ${proxyRes.status}`);
  }
  const proxyJson = await proxyRes.json();
  const text = proxyJson?.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return {
    message: text || 'Gia sư AI đang phân tích hiện tượng hóa học...',
    isGuidingHint: !ctx.isRequestingFullAnswer,
    canRequestFullAnswer: !ctx.isRequestingFullAnswer,
  };
}

/**
 * HÀM XỬ LÝ CHÍNH: TỰ ĐỘNG SWITCH GIỮA GEMINI API (CLIENT / SERVER) VÀ MOCK ENGINE
 */
export async function askSocraticTutor(ctx: SocraticTutorContext): Promise<AITutorResponse> {
  let localKey = '';
  try {
    localKey = localStorage.getItem('labverse_gemini_api_key') || '';
  } catch {
    // ignore
  }
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const apiKey = (localKey || (envKey !== 'YOUR_GEMINI_API_KEY' ? envKey : '')).trim();

  try {
    return await callGeminiSocratic(apiKey.length > 10 ? apiKey : '', ctx);
  } catch (err) {
    console.warn('Gemini API unavailable, switching to Socratic Mock Engine:', err);
  }

  return runSmartMockSocraticEngine(ctx);
}
