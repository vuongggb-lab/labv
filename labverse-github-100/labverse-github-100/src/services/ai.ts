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
        ai: 'Chào em! Khi vệt hồng vừa xuất hiện rồi biến mất, em hãy nghĩ xem trong bình tam giác lúc này lượng ion H⁺ (từ acid HCl) đang nhiều hơn hay ít hơn lượng ion OH⁻ vừa nhỏ vào?',
        pedagogyNote: 'Không đưa đáp án ngay, gợi mở học sinh so sánh tương quan nồng độ H+ và OH- trong bình.',
      },
      {
        turn: 2,
        user: 'Dạ lúc này acid HCl vẫn còn nhiều nên lượng H⁺ dư nhiều hơn OH⁻ ạ.',
        ai: 'Chính xác! Vậy khi lượng H⁺ còn dư rất nhiều thì các ion OH⁻ vừa nhỏ vào sẽ bị phản ứng gì triệt tiêu ngay lập tức, khiến môi trường vẫn mang tính acid và làm phenolphthalein mất màu?',
        pedagogyNote: 'Khen ngợi ngắn gọn ("Chính xác!"), dẫn dắt tiếp đến bản chất phản ứng trung hòa H+ + OH- -> H2O.',
      },
      {
        turn: 3,
        user: 'Dạ ion H⁺ sẽ trung hòa hết OH⁻ tạo thành H₂O, môi trường có pH < 7 nên phenolphthalein trở lại dạng không màu ạ!',
        ai: 'Rất xuất sắc! Em đã nắm trọn vẹn bản chất phản ứng trung hòa trong giai đoạn đầu của chuẩn độ acid - base.',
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
    title: 'Kịch bản 3: Sodium nóng chảy vo tròn lướt trên mặt nước',
    experimentId: 'sodium-water',
    description: 'Học sinh hỏi vì sao mẩu kim loại Sodium không chìm mà lại vo tròn thành viên bi chạy ngoằn ngoèo.',
    dialogue: [
      {
        turn: 1,
        user: 'Tại sao mẩu Sodium thả vào nước lại không chìm xuống đáy mà nổi lên rồi tự vo tròn thành viên bi bạc chạy lướt trên mặt nước vậy thầy?',
        ai: 'Chào em! Khối lượng riêng của Sodium là 0.97 g/cm³ (nhỏ hơn nước nên nổi). Còn về việc vo tròn, em hãy xem phản ứng này tỏa nhiệt hay thu nhiệt, và nhiệt độ nóng chảy của Sodium (97.8°C) so với nhiệt lượng sinh ra thế nào?',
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
    description: 'Học sinh hỏi vì sao giáo viên cấm tuyệt đối việc dùng mẩu Sodium lớn trong phòng thí nghiệm trường học.',
    dialogue: [
      {
        turn: 1,
        user: 'Em thấy trong mô phỏng khi chọn mẩu Na lớn thì cốc nước bốc cháy ngọn lửa vàng chói và phát nổ. Vì sao ngoài đời thầy cô không bao giờ cho học sinh làm mẩu to ạ?',
        ai: 'Câu hỏi thực tế rất hay! Khi mẩu Sodium quá lớn, lượng nhiệt tỏa ra không kịp truyền ra môi trường nước xung quanh, theo em khí H₂ sinh ra khi gặp nhiệt độ cực cao trong không khí sẽ xảy ra hiện tượng gì?',
        pedagogyNote: 'Khen ngợi, gợi mở về điều kiện bắt cháy của hỗn hợp khí H2 và oxi không khí.',
      },
      {
        turn: 2,
        user: 'Dạ khí H₂ sẽ tự bốc cháy với oxi trong không khí gây nổ và bắn các giọt kiềm NaOH ăn mòn vào người làm thí nghiệm!',
        ai: 'Hoàn toàn chính xác! Ngọn lửa vàng đặc trưng là vạch phát xạ 589 nm của Sodium. Đây là lý do an toàn sống còn: chỉ được dùng mẩu nhỏ bằng hạt đậu và bắt buộc có kính bảo hộ che mắt!',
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
        message: '📘 LỜI GIẢI KHOA HỌC CHI TIẾT (CHUẨN ĐỘ ACID - BASE):\n\n' +
          '1. Bản chất: Phản ứng trung hòa H⁺ + OH⁻ → H₂O. Ban đầu HCl phân li hoàn toàn tạo môi trường acid mạnh (pH ≈ 1.0), phenolphthalein ở dạng phân tử không màu.\n' +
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
        message: 'Chào em! Khi vệt hồng vừa xuất hiện rồi biến mất ngay, em hãy nghĩ xem trong bình tam giác lúc này lượng ion H⁺ (từ acid HCl) đang nhiều hơn hay ít hơn lượng ion OH⁻ vừa nhỏ vào?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('h+ dư') || query.includes('nhiều hơn') || query.includes('acid còn dư')) {
      return {
        message: 'Chính xác! Vậy khi lượng H⁺ còn dư rất nhiều thì các ion OH⁻ vừa nhỏ vào sẽ bị phản ứng gì triệt tiêu ngay lập tức, khiến môi trường vẫn mang tính acid và làm phenolphthalein mất màu?',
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
        message: 'Chào em! Khối lượng riêng của Sodium nhỏ hơn nước nên nó nổi. Còn về việc vo tròn, em hãy xem phản ứng 2Na + 2H₂O tỏa nhiệt hay thu nhiệt, và nhiệt độ nóng chảy của Na (97.8°C) so với nhiệt lượng sinh ra thế nào?',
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
        message: 'Chào em! Khí sinh ra là H₂. Khi thả mẩu Sodium quá lớn, nhiệt lượng không kịp tản ra nước khiến hỗn hợp H₂ và oxi không khí đạt tới nhiệt độ bắt cháy sinh ra hiện tượng nguy hiểm gì?',
        isGuidingHint: true,
        canRequestFullAnswer: true,
      };
    }
    if (query.includes('hồng') || query.includes('fuchsia') || query.includes('đổi màu')) {
      return {
        message: 'Chào em! Phản ứng giữa Na và H₂O sinh ra dung dịch NaOH có tính kiềm hay acid, và môi trường này làm chất chỉ thị phenolphthalein đổi sang màu gì?',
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

  // 3. XỬ LÝ CÂU HỎI HÓA HỌC CHUYÊN SÂU & NGỮ CẢNH PHÒNG LAB 3D THỜI GIAN THỰC
  // Kết hợp từ khóa câu hỏi (query) VÀ hóa chất thực tế đang có trong bình (stage) khi học sinh hỏi "tại sao / hiện tượng / khí gì / màu gì / giải thích"
  const stage = (ctx.currentStage || '').toLowerCase();
  const isContextFollowup =
    /tại sao|vì sao|giải thích|hiện tượng|phương trình|pthh|khí gì|màu gì|chất gì|kết tủa|bản chất|như thế nào|sao lại/.test(query);
  const effectiveText = isContextFollowup ? `${query} || ${stage}` : query;

  // Phản ứng khảo sát 1: H2SO4 đặc (98%) + Đường Saccharose / Glucose (Rắn Carbon đen)
  if (
    ((effectiveText.includes('saccharose') || effectiveText.includes('đường') || effectiveText.includes('than hóa') || effectiveText.includes('rắn carbon')) &&
      (effectiveText.includes('h2so4') || effectiveText.includes('h₂so₄') || effectiveText.includes('sulfuric')))
  ) {
    return {
      message:
        '🖤 Giải thích H₂SO₄ đặc (98%) + Đường Saccharose ("Rắn Carbon"):\n' +
        '1. Tính háo nước mãnh liệt: H₂SO₄ đặc chiếm nước kết cấu của carbohydrate tạo khối than (carbon) màu đen:\n' +
        '   C₁₂H₂₂O₁₁ ──(H₂SO₄ đặc)──> 12C (đen) + 11H₂O (tỏa nhiệt rất mạnh).\n' +
        '2. Tính oxi hóa mạnh: Ở nhiệt độ cao sinh ra, một phần C bị H₂SO₄ đặc oxi hóa sinh khí CO₂ và khí SO₂ mùi hắc:\n' +
        '   C + 2H₂SO₄(đặc) ──t°──> CO₂↑ + 2SO₂↑ + 2H₂O.\n' +
        '3. Hiện tượng cột than trào lên: Khí CO₂ và SO₂ thoát ra từ bên trong đẩy khối carbon nóng thành cột xốp đen dâng trào khỏi miệng cốc!',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Phản ứng khảo sát 2: Cu + HNO3 đặc (68%) hoặc HNO3 loãng
  if (
    (effectiveText.includes('cu') || effectiveText.includes('đồng')) &&
    (effectiveText.includes('hno3') || effectiveText.includes('hno₃') || effectiveText.includes('nitric') || effectiveText.includes('no2') || effectiveText.includes('nâu đỏ'))
  ) {
    return {
      message:
        '🟤 Giải thích Đồng (Cu) + Nitric acid (HNO₃):\n' +
        '• Với HNO₃ đặc (68%): Phản ứng xảy ra ngay ở nhiệt độ thường, đồng tan dần tạo dung dịch Cu(NO₃)₂ màu XANH LAM và thoát ra khí NO₂ màu NÂU ĐỎ, mùi hắc (rất độc):\n' +
        '   Cu + 4HNO₃(đặc) ⟶ Cu(NO₃)₂ + 2NO₂↑ (nâu đỏ) + 2H₂O.\n' +
        '• Với HNO₃ loãng: Sinh ra khí NO không màu, nhưng vừa ra khỏi miệng ống nghiệm gặp O₂ không khí lập tức hóa nâu đỏ (2NO + O₂ → 2NO₂):\n' +
        '   3Cu + 8HNO₃(loãng) ⟶ 3Cu(NO₃)₂ + 2NO↑ + 4H₂O.\n' +
        '• Bản chất: Cu đứng sau H nhưng HNO₃ có tính oxi hóa rất mạnh (do N⁺⁵) nên oxi hóa được Cu⁰ lên Cu⁺² (không giải phóng H₂!).',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Phản ứng khảo sát 4: Fe hoặc Al bị thụ động hóa trong H2SO4 đặc nguội / HNO3 đặc nguội
  if (
    (effectiveText.includes('thụ động') ||
      ((effectiveText.includes('fe') || effectiveText.includes('sắt') || effectiveText.includes('al') || effectiveText.includes('nhôm')) &&
        (effectiveText.includes('h2so4 đặc') || effectiveText.includes('h₂so₄ đặc') || effectiveText.includes('hno3 đặc') || effectiveText.includes('hno₃ đặc') || effectiveText.includes('đặc, nguội') || effectiveText.includes('đặc nguội'))))
  ) {
    return {
      message:
        '🛡️ Hiện tượng Thụ Động Hóa của Fe, Al, Cr trong H₂SO₄ đặc nguội & HNO₃ đặc nguội:\n' +
        '- Ở nhiệt độ thường (nguội): Fe, Al, Cr KHÔNG phản ứng với H₂SO₄ đặc nguội và HNO₃ đặc nguội do bề mặt kim loại lập tức tạo lớp màng oxide cực mỏng, bền chắc ngăn cản acid tiếp xúc kim loại bên trong.\n' +
        '- Ứng dụng thực tế: Dùng bình nhôm hoặc téc sắt để chuyên chở H₂SO₄ đặc nguội và HNO₃ đặc nguội!\n' +
        '- Khi ĐUN NÓNG (bật đèn cồn): Màng thụ động bị phá vỡ, phản ứng xảy ra mạnh giải phóng khí SO₂↑ (với H₂SO₄ đặc nóng) hoặc khí nâu đỏ NO₂↑ (với HNO₃ đặc nóng) đưa sắt lên thẳng Fe³⁺!',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Phản ứng khảo sát 3: Cu + H2SO4 đặc nóng
  if (
    (effectiveText.includes('cu') || effectiveText.includes('đồng')) &&
    (effectiveText.includes('h2so4') || effectiveText.includes('h₂so₄') || effectiveText.includes('sulfuric') || effectiveText.includes('so2'))
  ) {
    return {
      message:
        '🔵 Giải thích Đồng (Cu) + Sulfuric acid đặc (H₂SO₄ 98%):\n' +
        '- Ở nhiệt độ thường & với H₂SO₄ loãng: Cu đứng sau H trong dãy điện hóa nên KHÔNG phản ứng.\n' +
        '- Khi ĐUN NÓNG với H₂SO₄ đặc: S⁺⁶ đóng vai trò chất oxi hóa mạnh, hòa tan Cu tạo dung dịch CuSO₄ màu XANH LAM và sủi bọt khí SO₂ không màu, mùi hắc:\n' +
        '   Cu + 2H₂SO₄(đặc) ──t°──> CuSO₄ + SO₂↑ + 2H₂O.',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Phản ứng khảo sát 5: MnO2 + HCl đặc (12M) điều chế khí Cl2
  if (effectiveText.includes('mno2') || effectiveText.includes('mno₂') || effectiveText.includes('cl2') || effectiveText.includes('chlorine') || effectiveText.includes('vàng lục')) {
    return {
      message:
        '🟢 Điều chế khí Chlorine (MnO₂ + HCl đặc 12M):\n' +
        '- Phương trình: MnO₂(rắn, đen) + 4HCl(đặc) ──t°──> MnCl₂ + Cl₂↑ (vàng lục) + 2H₂O.\n' +
        '- Vai trò: MnO₂ là chất oxi hóa (Mn⁺⁴ xuống Mn⁺²), HCl đặc vừa là chất khử (2Cl⁻ → Cl₂ + 2e) vừa là môi trường tạo muối MnCl₂.\n' +
        '- Lưu ý an toàn: Khí Cl₂ màu vàng lục, mùi xốc rất độc — trong thực tế phải thực hiện trong tủ hút và dẫn khí dư qua dung dịch NaOH!',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Mưa vàng PbI2
  if (effectiveText.includes('pbi2') || effectiveText.includes('pbi₂') || effectiveText.includes('mưa vàng') || (effectiveText.includes('ki') && effectiveText.includes('pb'))) {
    return {
      message:
        '✨ Bản chất thí nghiệm "Cơn Mưa Vàng" (Pb(NO₃)₂ + 2KI ⟶ PbI₂↓ + 2KNO₃):\n' +
        '1. Khi mới trộn ở nhiệt độ thường: Xuất hiện kết tủa vàng đục PbI₂↓ dạng bột mịn vô định hình (chưa lấp lánh).\n' +
        '2. Khi đun nóng gần 100°C: Độ tan của PbI₂ tăng mạnh theo nhiệt độ nên kết tủa tan ra tạo dung dịch trong suốt.\n' +
        '3. Khi tắt đèn để nguội từ từ: Dung dịch trở nên quá bão hòa, PbI₂ kết tinh chậm thành các vảy tinh thể lục giác mỏng phản xạ ánh sáng lấp lánh như mưa vàng!',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Phản ứng Tráng bạc Tollens
  if (effectiveText.includes('tráng bạc') || effectiveText.includes('tráng gương') || effectiveText.includes('tollens') || (effectiveText.includes('glucose') && effectiveText.includes('ag'))) {
    return {
      message:
        '🪞 Bản chất Phản Ứng Tráng Bạc (Glucose + Thuốc thử Tollens [Ag(NH₃)₂]OH):\n' +
        '- Phương trình: CH₂OH[CHOH]₄CHO + 2[Ag(NH₃)₂]OH ──(60–70°C)──> CH₂OH[CHOH]₄COONH₄ + 2Ag↓ + 3NH₃ + H₂O.\n' +
        '- Vì sao phải ĐUN CÁCH THỦY (60–70°C) chứ không đun trực tiếp bằng đèn cồn? Vì đun cách thủy giữ nhiệt đều, không gây sôi bùng và giữ yên thành ống nghiệm giúp bạc kim loại (Ag) kết tủa chậm bám thành lớp gương sáng bóng (nếu đun sôi mạnh hoặc lắc ống nghiệm, Ag sẽ vón thành bột đen!).',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Điện phân NaCl (Có màng ngăn vs Không màng ngăn - Nước Javel)
  if ((effectiveText.includes('điện phân') || effectiveText.includes('màng ngăn') || effectiveText.includes('javel')) && (effectiveText.includes('nacl') || effectiveText.includes('muối ăn') || effectiveText.includes('màng ngăn') || effectiveText.includes('javel'))) {
    return {
      message:
        '⚡ So sánh Điện Phân Dung Dịch NaCl CÓ và KHÔNG có màng ngăn:\n' +
        '1. CÓ màng ngăn xốp: Ngăn không cho Cl₂ (sinh ra ở Anode +) tiếp xúc với NaOH (sinh ra ở Cathode −):\n' +
        '   2NaCl + 2H₂O ──(đpdd có màng ngăn)──> 2NaOH + H₂↑ + Cl₂↑.\n' +
        '2. KHÔNG có màng ngăn (bấm nút bỏ màng ngăn trên thanh công cụ): Khí Cl₂ tác dụng ngay với dd NaOH trong bình tạo Nước Javel (có tính tẩy màu, sát khuẩn):\n' +
        '   Cl₂ + 2NaOH ⟶ NaCl + NaClO + H₂O  ⇒ Tổng quát: NaCl + H₂O ──(đpdd không màng ngăn)──> NaClO + H₂↑.',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Tách nước Ethanol (140°C tạo Ether vs 170°C tạo Alkene)
  if (effectiveText.includes('ethanol') && (effectiveText.includes('140') || effectiveText.includes('170') || effectiveText.includes('ether') || effectiveText.includes('ethylene') || effectiveText.includes('h2so4'))) {
    return {
      message:
        '🌡️ Ảnh hưởng của Nhiệt độ tới phản ứng tách nước Ethanol (xúc tác H₂SO₄ đặc):\n' +
        '• Ở ~140°C (tách nước liên phân tử tạo Ether):\n' +
        '   2C₂H₅OH ──(H₂SO₄ đặc, 140°C)──> C₂H₅–O–C₂H₅ (Diethyl ether) + H₂O.\n' +
        '• Ở ~170°C (tách nước nội phân tử tạo Alkene):\n' +
        '   C₂H₅OH ──(H₂SO₄ đặc, 170°C)──> CH₂=CH₂↑ (khí Ethylene) + H₂O.\n' +
        '(Em có thể kéo thanh Nhiệt độ đun trên Lab 3D giữa 140°C và 170°C để kiểm chứng ngay!)',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // CaCO3 / Đá vôi + Acid
  if (effectiveText.includes('caco3') || effectiveText.includes('caco₃') || effectiveText.includes('đá vôi')) {
    return {
      message:
        '🫧 Đá vôi (CaCO₃) tác dụng với Acid:\n' +
        '- Phương trình: CaCO₃(rắn) + 2HCl ⟶ CaCl₂ + CO₂↑ + H₂O.\n' +
        '- Hiện tượng: Mẩu đá vôi tan dần, sủi bọt khí CO₂ không màu mạnh. Khí CO₂ không duy trì sự cháy (làm tắt que đóm đang cháy) và làm đục nước vôi trong Ca(OH)₂.',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // KHTN 6: Hỗn hợp, Dung dịch, Huyền phù, Nhũ tương, Tách chất (Lọc, Cô cạn, Chiết)
  if (effectiveText.includes('huyền phù') || effectiveText.includes('nhũ tương') || effectiveText.includes('phễu chiết') || effectiveText.includes('cô cạn') || effectiveText.includes('tinh khiết')) {
    return {
      message:
        '📘 Tóm tắt Hỗn hợp & Tách chất (KHTN 6 — Kết nối tri thức):\n' +
        '• Dung dịch: Hỗn hợp đồng nhất của dung môi và chất tan (VD: nước đường, nước muối).\n' +
        '• Huyền phù: Hạt chất rắn không tan lơ lửng trong chất lỏng, để yên lắng đáy (VD: nước bột sắn dây, nước phù sa) → Tách bằng LẮNG, GẠN, LỌC.\n' +
        '• Nhũ tương: Các giọt chất lỏng lơ lửng trong chất lỏng khác không tan vào nhau (VD: sữa, dầu ăn + nước) → Tách dầu ăn & nước bằng PHỄU CHIẾT.\n' +
        '• Tách muối/đường tan khỏi nước: Dùng phương pháp CÔ CẠN (nước bay hơi hết còn lại chất rắn).',
      isGuidingHint: false,
      canRequestFullAnswer: false,
    };
  }

  // Nhóm A: Phenolphthalein & NaOH / Base / pH
  if (query.includes('phenol') || query.includes('naoh') || query.includes('hồng') || query.includes('kiềm') || query.includes('chỉ thị')) {
    return {
      message:
        '💡 Giải đáp Phenolphthalein & Môi trường Kiềm (NaOH):\n' +
        '- Trong môi trường acid và trung tính (pH < 8.2), phenolphthalein không màu.\n' +
        '- Trong môi trường kiềm (pH ≥ 8.3, như NaOH, KOH), phenolphthalein chuyển màu HỒNG CÁNH SEN đặc trưng; khi nhỏ acid (HCl) trung hòa về pH ≤ 7 thì mất màu trở lại trong suốt.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm B: Phản ứng thế kim loại (Fe, Zn + CuSO4)
  if (query.includes('đinh sắt') || (effectiveText.includes('fe') && effectiveText.includes('cuso4')) || query.includes('thế kim loại')) {
    return {
      message:
        '🔬 Phản ứng thế kim loại (Fe + CuSO₄ ⟶ FeSO₄ + Cu↓):\n' +
        '- Fe mạnh hơn Cu trong dãy điện hóa nên khử Cu²⁺ thành kim loại Cu màu đỏ gạch bám ngoài đinh sắt; màu xanh lam của Cu²⁺ nhạt dần chuyển sang xanh lục nhạt của Fe²⁺.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm C: Kẽm / Magnesium tác dụng acid loãng (HCl, H2SO4 loãng) sinh khí H2 — KHÔNG bắt nhầm chữ "acid" chung chung!
  if (
    query.includes('kẽm') ||
    query.includes('zn') ||
    query.includes('magnesium') ||
    query.includes('khí h2') ||
    ((effectiveText.includes('zn') || effectiveText.includes('mg')) && (effectiveText.includes('hcl') || effectiveText.includes('h2so4_1m')))
  ) {
    return {
      message:
        '💨 Kim loại đứng trước H tác dụng Acid loãng (HCl, H₂SO₄ loãng):\n' +
        '- Phương trình: Zn + 2HCl ⟶ ZnCl₂ + H₂↑ (hoặc Mg + H₂SO₄(loãng) ⟶ MgSO₄ + H₂↑).\n' +
        '- Hiện tượng: Kim loại tan dần, sủi bọt khí H₂ không màu; thử bằng que đóm đang cháy ở miệng ống nghiệm nghe tiếng nổ "bốp" nhỏ.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm D: Nhôm (Al) tác dụng kiềm NaOH
  if ((query.includes('nhôm') || query.includes('al')) && (query.includes('naoh') || query.includes('kiềm') || stage.includes('naoh'))) {
    return {
      message:
        '⚡ Nhôm tan trong dung dịch kiềm:\n' +
        '- 2Al + 2NaOH + 2H₂O ⟶ 2NaAlO₂ + 3H₂↑ (hoặc viết dạng phức hydroxo: 2Na[Al(OH)₄]).\n' +
        '- Nhôm tan dần và sủi bọt khí H₂ mạnh không màu, tạo dung dịch trong suốt.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm E: Điện phân dung dịch CuSO4
  if (query.includes('điện phân') || query.includes('anot') || query.includes('catot') || query.includes('anode') || query.includes('cathode') || query.includes('faraday')) {
    return {
      message:
        '⚡ Nguyên lý Điện Phân Dung Dịch CuSO₄ (điện cực trơ):\n' +
        '- Tại Cathode (−): Cu²⁺ + 2e ⟶ Cu↓ (kim loại đồng màu đỏ bám lên cực âm).\n' +
        '- Tại Anode (+): 2H₂O ⟶ O₂↑ + 4H⁺ + 4e (sủi bọt khí O₂ không màu ở cực dương).\n' +
        '- Tổng quát: 2CuSO₄ + 2H₂O ──đpdd──> 2Cu↓ + O₂↑ + 2H₂SO₄ (pH dung dịch giảm dần do tạo H₂SO₄).\n' +
        '- Định luật Faraday: m = (A·I·t) / (n·F), với F = 96500 C/mol.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // Nhóm F: Quỳ tím & pH
  if (query.includes('quỳ tím') || query.includes('thang ph') || query.includes('độ ph')) {
    return {
      message:
        '🧪 Thang đo pH và Chất chỉ thị:\n' +
        '- pH < 7 (Môi trường Acid): Quỳ tím hóa ĐỎ, phenolphthalein không màu.\n' +
        '- pH = 7 (Môi trường Trung tính): Quỳ tím giữ màu TÍM.\n' +
        '- pH > 7 (Môi trường Base/Kiềm): Quỳ tím hóa XANH; khi pH ≥ 8.3 phenolphthalein hóa HỒNG.',
      isGuidingHint: false,
      canRequestFullAnswer: true,
    };
  }

  // 4. Phân tích trực tiếp phương trình và hóa chất đang có mặt trên bàn 3D (trả lời trúng ngữ cảnh thực tế!)
  if (ctx.currentStage && !ctx.currentStage.includes('chưa có hóa chất')) {
    return {
      message:
        `🔬 Giải tích trực tiếp thí nghiệm em đang thực hiện:\n` +
        `• Bàn thí nghiệm hiện tại: ${ctx.currentStage}\n` +
        `• Số liệu đo thời gian thực: ${ctx.telemetrySummary}\n\n` +
        `💡 Về câu hỏi "${ctx.studentQuestion}":\n` +
        (ctx.currentStage.includes('Phản ứng: Chưa có')
          ? `- Hiện các chất trong bình chưa thỏa điều kiện phản ứng ở ${ctx.telemetrySummary}. Em hãy thử kiểm tra xem phản ứng có cần ĐUN NÓNG (bật Đèn cồn / chỉnh nhiệt độ), ĐIỆN PHÂN, hay thêm thuốc thử tương ứng không nhé!`
          : `- Phản ứng đang diễn ra theo đúng phương trình ghi nhận ở trên. Em hãy đối chiếu hệ số mol, sự thay đổi độ pH và dấu hiệu kết tủa (↓) hoặc khí thoát ra (↑) để kết luận bản chất phản ứng nhé!`),
      isGuidingHint: false,
      canRequestFullAnswer: false,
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
