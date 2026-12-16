// src/data/adventureChallenges.ts
// Ngân hàng thử thách đa câu hỏi chuẩn GDPT 2018 (IUPAC) — Song ngữ Việt / Anh cho toàn bộ 19 chặng Bản đồ KHTN

export interface BilingualText {
  vi: string;
  en: string;
}

export interface ChallengeQuestion {
  id: string;
  question: BilingualText;
  hint: BilingualText;
  options: Array<{ text: BilingualText; isCorrect: boolean }>;
  explanation: BilingualText;
}

export interface StageChallenge {
  concept: BilingualText;
  labRoute: string;
  labLabel: BilingualText;
  questions: ChallengeQuestion[];
}

export const STAGE_CHALLENGES: Record<string, StageChallenge> = {
  // ===================== ZONE 1 (GRADES 6-7) =====================
  'S-Z1-01': {
    concept: {
      vi: 'Độ phóng đại của kính hiển vi quang học bằng tích độ phóng đại của thị kính và vật kính: M = M(thị kính) × M(vật kính). Tế bào thực vật có thành cellulose, lục lạp và không bào trung tâm lớn.',
      en: 'Total magnification of an optical microscope equals eyepiece × objective magnification. Plant cells feature a rigid cellulose cell wall, chloroplasts, and a large central vacuole.',
    },
    labRoute: '/practice?tab=biology',
    labLabel: { vi: 'Mở Kính Hiển Vi Ảo', en: 'Open Virtual Microscope' },
    questions: [
      {
        id: 'z1_01_q1',
        question: {
          vi: 'Học sinh dùng kính hiển vi có thị kính 15× và vật kính 40× để quan sát tế bào vảy hành tây. Độ phóng đại tổng cộng là bao nhiêu?',
          en: 'A student uses a 15× eyepiece and a 40× objective lens to view onion epidermal cells. What is the total magnification?',
        },
        hint: {
          vi: 'Nhân độ phóng đại ghi trên thị kính với độ phóng đại ghi trên vật kính.',
          en: 'Multiply the eyepiece magnification by the objective magnification.',
        },
        options: [
          { text: { vi: '55 lần', en: '55×' }, isCorrect: false },
          { text: { vi: '600 lần', en: '600×' }, isCorrect: true },
          { text: { vi: '400 lần', en: '400×' }, isCorrect: false },
          { text: { vi: '25 lần', en: '25×' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Độ phóng đại tổng cộng = 15 × 40 = 600 lần.',
          en: 'Total magnification = 15 × 40 = 600×.',
        },
      },
      {
        id: 'z1_01_q2',
        question: {
          vi: 'Bộ phận nào giúp tế bào thực vật giữ được hình dạng cố định (khối đa giác đều) mà tế bào động vật KHÔNG có?',
          en: 'Which structure gives plant cells a rigid polygonal shape and is absent in animal cells?',
        },
        hint: {
          vi: 'Lớp vỏ cứng ngoài cùng cấu tạo từ cellulose.',
          en: 'The rigid outer layer composed of cellulose.',
        },
        options: [
          { text: { vi: 'Màng tế bào', en: 'Cell membrane' }, isCorrect: false },
          { text: { vi: 'Thành tế bào (Cell wall)', en: 'Cell wall' }, isCorrect: true },
          { text: { vi: 'Nhân tế bào', en: 'Nucleus' }, isCorrect: false },
          { text: { vi: 'Tế bào chất', en: 'Cytoplasm' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Thành tế bào bằng cellulose bao ngoài màng tế bào giúp tế bào thực vật cứng cáp và có hình dạng ổn định.',
          en: 'The cellulose cell wall surrounds the plasma membrane, providing structural rigidity to plant cells.',
        },
      },
      {
        id: 'z1_01_q3',
        question: {
          vi: 'Khi bắt đầu quan sát tiêu bản dưới kính hiển vi, ta nên chọn vật kính có độ phóng đại nào trước để dễ tìm mẫu?',
          en: 'When first focusing a slide under a microscope, which objective lens should you start with?',
        },
        hint: {
          vi: 'Trường nhìn càng rộng càng dễ định vị mẫu vật.',
          en: 'A wider field of view makes locating the specimen much easier.',
        },
        options: [
          { text: { vi: 'Vật kính nhỏ nhất (4× hoặc 10×)', en: 'Lowest magnification (4× or 10×)' }, isCorrect: true },
          { text: { vi: 'Vật kính lớn nhất (100×)', en: 'Highest magnification (100×)' }, isCorrect: false },
          { text: { vi: 'Tháo bỏ thị kính', en: 'Remove the eyepiece' }, isCorrect: false },
          { text: { vi: 'Đóng kín chắn sáng', en: 'Close the diaphragm completely' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Luôn bắt đầu ở vật kính nhỏ nhất (4×/10×) để có trường quan sát rộng, tìm thấy mẫu rồi mới chuyển sang vật kính lớn hơn.',
          en: 'Always begin at the lowest objective (4×/10×) for a wide field of view before switching to higher magnification.',
        },
      },
    ],
  },

  'S-Z1-02': {
    concept: {
      vi: 'Tách chất dựa trên sự khác nhau về tính chất vật lí: Lọc (tách rắn không tan khỏi lỏng), Cô cạn (tách rắn tan bền nhiệt khỏi dung dịch), Chiết (tách 2 chất lỏng không tan vào nhau như dầu ăn và nước).',
      en: 'Separation methods exploit physical differences: Filtration separates insoluble solids from liquids; Evaporation recovers dissolved heat-stable solids; Extraction separates immiscible liquids (like oil and water).',
    },
    labRoute: '/lab-3d',
    labLabel: { vi: 'Thao tác trong Lab 3D', en: 'Try in 3D Lab' },
    questions: [
      {
        id: 'z1_02_q1',
        question: {
          vi: 'Bước nào giúp thu được muối ăn tinh thể từ dung dịch nước muối sau khi đã lọc bỏ cát?',
          en: 'Which step recovers solid salt crystals from saltwater after sand has been filtered out?',
        },
        hint: {
          vi: 'Làm bay hơi hết nước để giữ lại chất rắn tan.',
          en: 'Vaporize the water to leave the dissolved solid behind.',
        },
        options: [
          { text: { vi: 'Chiết bằng phễu chiết', en: 'Separatory funnel extraction' }, isCorrect: false },
          { text: { vi: 'Cô cạn dung dịch', en: 'Evaporating the solution' }, isCorrect: true },
          { text: { vi: 'Lắng gạn', en: 'Decantation' }, isCorrect: false },
          { text: { vi: 'Dùng nam châm', en: 'Magnetic separation' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Cô cạn làm nước bay hơi hết, để lại tinh thể Sodium chloride (NaCl) bền với nhiệt.',
          en: 'Evaporation boils off water, leaving thermally stable Sodium chloride (NaCl) crystals.',
        },
      },
      {
        id: 'z1_02_q2',
        question: {
          vi: 'Dụng cụ nào chuyên dùng để tách hỗn hợp dầu ăn và nước (hai chất lỏng không tan vào nhau)?',
          en: 'Which piece of glassware is designed to separate oil and water (two immiscible liquids)?',
        },
        hint: {
          vi: 'Có khóa mở ở đáy để xả lớp nước nặng hơn trước.',
          en: 'It has a stopcock at the bottom to drain the denser lower layer first.',
        },
        options: [
          { text: { vi: 'Phễu chiết (Separatory funnel)', en: 'Separatory funnel' }, isCorrect: true },
          { text: { vi: 'Bát sứ cô cạn', en: 'Evaporating dish' }, isCorrect: false },
          { text: { vi: 'Nhiệt kế thủy ngân', en: 'Thermometer' }, isCorrect: false },
          { text: { vi: 'Kính lúp', en: 'Magnifying glass' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Dầu ăn nhẹ hơn nổi lên trên nước; mở khóa phễu chiết cho lớp nước chảy xuống trước để tách sạch hai pha.',
          en: 'Oil floats on top of water; opening the separatory funnel stopcock drains the heavier aqueous layer first.',
        },
      },
      {
        id: 'z1_02_q3',
        question: {
          vi: 'Để tách nhanh bột sắt (Fe) bị lẫn trong bột lưu huỳnh (S), cách đơn giản và hiệu quả nhất là gì?',
          en: 'What is the fastest way to separate iron (Fe) filings mixed with sulfur (S) powder?',
        },
        hint: {
          vi: 'Sắt có tính chất vật lí rất đặc trưng mà lưu huỳnh không có.',
          en: 'Iron has a distinctive magnetic property that sulfur lacks.',
        },
        options: [
          { text: { vi: 'Hòa vào nước rồi lọc', en: 'Dissolve in water and filter' }, isCorrect: false },
          { text: { vi: 'Đưa nam châm lại gần để hút bột sắt', en: 'Use a magnet to attract the iron filings' }, isCorrect: true },
          { text: { vi: 'Đun nóng hỗn hợp', en: 'Heat the mixture strongly' }, isCorrect: false },
          { text: { vi: 'Dùng giấy quỳ tím', en: 'Test with litmus paper' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Nam châm hút sắt (vật liệu sắt từ) và để lại bột lưu huỳnh. Chú ý không đun nóng vì Fe + S sẽ phản ứng hóa học tạo FeS!',
          en: 'A magnet attracts ferromagnetic iron leaving sulfur behind. Heating would trigger a chemical reaction (Fe + S → FeS)!',
        },
      },
    ],
  },

  'S-Z1-03': {
    concept: {
      vi: 'Theo danh pháp IUPAC (GDPT 2018), 20 nguyên tố đầu xếp theo chiều tăng điện tích hạt nhân Z từ 1 (Hydrogen) đến 20 (Calcium). Ô nguyên tố cho biết số hiệu Z, kí hiệu hóa học, tên và khối lượng nguyên tử.',
      en: 'Following IUPAC nomenclature, the first 20 elements are ordered by increasing atomic number Z from 1 (Hydrogen) to 20 (Calcium). Each tile shows Z, chemical symbol, name, and atomic mass.',
    },
    labRoute: '/periodic-game',
    labLabel: { vi: 'Chơi Game Bảng Tuần Hoàn', en: 'Play Periodic Table Game' },
    questions: [
      {
        id: 'z1_03_q1',
        question: {
          vi: 'Kí hiệu hóa học chuẩn của nguyên tố Potassium và Sodium lần lượt là gì?',
          en: 'What are the chemical symbols for Potassium and Sodium respectively?',
        },
        hint: {
          vi: 'Potassium lấy theo tiếng Latin Kalium, Sodium lấy theo Natrium.',
          en: 'Derived from Latin names Kalium and Natrium.',
        },
        options: [
          { text: { vi: 'P và S', en: 'P and S' }, isCorrect: false },
          { text: { vi: 'K và Na', en: 'K and Na' }, isCorrect: true },
          { text: { vi: 'Po và So', en: 'Po and So' }, isCorrect: false },
          { text: { vi: 'Pt và N', en: 'Pt and N' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Potassium kí hiệu là K (Z = 19) và Sodium kí hiệu là Na (Z = 11).',
          en: 'Potassium has symbol K (Z = 19) and Sodium has symbol Na (Z = 11).',
        },
      },
      {
        id: 'z1_03_q2',
        question: {
          vi: 'Nguyên tố nào ở Chu kì 2, Nhóm 8A là khí hiếm được dùng trong đèn quảng cáo phát sáng đỏ cam?',
          en: 'Which Period 2, Group 8A noble gas emits a bright red-orange glow in neon signs?',
        },
        hint: {
          vi: 'Số hiệu nguyên tử Z = 10.',
          en: 'Its atomic number is Z = 10.',
        },
        options: [
          { text: { vi: 'Helium (He)', en: 'Helium (He)' }, isCorrect: false },
          { text: { vi: 'Neon (Ne)', en: 'Neon (Ne)' }, isCorrect: true },
          { text: { vi: 'Argon (Ar)', en: 'Argon (Ar)' }, isCorrect: false },
          { text: { vi: 'Nitrogen (N)', en: 'Nitrogen (N)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Neon (Ne, Z = 10) nằm ở Chu kì 2, Nhóm 8A và phát quang đỏ cam rực rỡ khi phóng điện.',
          en: 'Neon (Ne, Z = 10) is in Period 2, Group 8A and glows red-orange under electric discharge.',
        },
      },
      {
        id: 'z1_03_q3',
        question: {
          vi: 'Trong 20 nguyên tố đầu tiên, nguyên tố nào có độ âm điện lớn nhất bảng tuần hoàn (3,98)?',
          en: 'Among the first 20 elements, which has the highest electronegativity on the entire periodic table (3.98)?',
        },
        hint: {
          vi: 'Halogen nhẹ nhất ở Chu kì 2, Nhóm 7A.',
          en: 'The lightest halogen in Period 2, Group 7A.',
        },
        options: [
          { text: { vi: 'Oxygen (O)', en: 'Oxygen (O)' }, isCorrect: false },
          { text: { vi: 'Chlorine (Cl)', en: 'Chlorine (Cl)' }, isCorrect: false },
          { text: { vi: 'Fluorine (F)', en: 'Fluorine (F)' }, isCorrect: true },
          { text: { vi: 'Carbon (C)', en: 'Carbon (C)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Fluorine (F, Z = 9) là phi kim hoạt động mạnh nhất với độ âm điện 3,98 (thang Pauling).',
          en: 'Fluorine (F, Z = 9) is the most electronegative element (3.98 Pauling) and strongest nonmetal.',
        },
      },
    ],
  },

  'S-Z1-04': {
    concept: {
      vi: 'Quang hợp ở thực vật diễn ra tại lục lạp (chứa diệp lục): 6CO₂ + 6H₂O —(ánh sáng, diệp lục)→ C₆H₁₂O₆ + 6O₂↑. Ánh sáng, nồng độ CO₂ và nhiệt độ quyết định cường độ quang hợp.',
      en: 'Photosynthesis occurs in chloroplasts: 6CO₂ + 6H₂O —(light, chlorophyll)→ C₆H₁₂O₆ + 6O₂↑. Light intensity, CO₂ concentration, and temperature govern its rate.',
    },
    labRoute: '/practice?tab=biology',
    labLabel: { vi: 'Mở Mô Phỏng Quang Hợp', en: 'Open Photosynthesis Sim' },
    questions: [
      {
        id: 'z1_04_q1',
        question: {
          vi: 'Khí nào được cây xanh giải phóng ra môi trường trong quá trình quang hợp ban ngày?',
          en: 'Which gas is released into the atmosphere by green plants during daytime photosynthesis?',
        },
        hint: {
          vi: 'Khí duy trì sự hô hấp của sinh vật hiếu khí.',
          en: 'The gas essential for aerobic respiration.',
        },
        options: [
          { text: { vi: 'Carbon dioxide (CO₂)', en: 'Carbon dioxide (CO₂)' }, isCorrect: false },
          { text: { vi: 'Oxygen (O₂)', en: 'Oxygen (O₂)' }, isCorrect: true },
          { text: { vi: 'Nitrogen (N₂)', en: 'Nitrogen (N₂)' }, isCorrect: false },
          { text: { vi: 'Hydrogen (H₂)', en: 'Hydrogen (H₂)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Quang hợp hấp thụ CO₂ cùng nước và giải phóng khí Oxygen (O₂) duy trì sự sống trên Trái Đất.',
          en: 'Photosynthesis consumes CO₂ and water while releasing O₂ gas that sustains life on Earth.',
        },
      },
      {
        id: 'z1_04_q2',
        question: {
          vi: 'Bào quan nào trong tế bào lá cây chứa sắc tố diệp lục trực tiếp thực hiện quang hợp?',
          en: 'Which organelle in leaf cells contains chlorophyll and directly performs photosynthesis?',
        },
        hint: {
          vi: 'Tên có nghĩa là "hạt màu xanh lục".',
          en: 'Its name literally comes from Greek words for "green" and "formed".',
        },
        options: [
          { text: { vi: 'Ti thể (Mitochondria)', en: 'Mitochondria' }, isCorrect: false },
          { text: { vi: 'Lục lạp (Chloroplast)', en: 'Chloroplast' }, isCorrect: true },
          { text: { vi: 'Ribosome', en: 'Ribosome' }, isCorrect: false },
          { text: { vi: 'Không bào', en: 'Vacuole' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Lục lạp chứa sắc tố diệp lục hấp thụ năng lượng ánh sáng để tổng hợp chất hữu cơ (glucose).',
          en: 'Chloroplasts house chlorophyll pigments that capture light energy to synthesize glucose.',
        },
      },
      {
        id: 'z1_04_q3',
        question: {
          vi: 'Trong thí nghiệm đếm bọt khí O₂ ở cành rong đuôi chó dưới nước, khi đưa đèn lại gần cốc nước hơn (tăng cường độ sáng vừa phải) thì số bọt khí thay đổi thế nào?',
          en: 'In an aquatic pondweed experiment, moving the lamp closer to increase light intensity causes the O₂ bubble rate to:',
        },
        hint: {
          vi: 'Ánh sáng mạnh hơn cung cấp nhiều quang năng hơn cho pha sáng.',
          en: 'More light energy accelerates light-dependent reactions.',
        },
        options: [
          { text: { vi: 'Tăng lên rõ rệt', en: 'Increase noticeably' }, isCorrect: true },
          { text: { vi: 'Ngừng hẳn ngay lập tức', en: 'Stop immediately' }, isCorrect: false },
          { text: { vi: 'Không thay đổi', en: 'Remain unchanged' }, isCorrect: false },
          { text: { vi: 'Đổi thành khí N₂', en: 'Turn into N₂ gas' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Trong giới hạn thích hợp, tăng cường độ ánh sáng giúp tăng tốc độ quang hợp nên bọt khí O₂ thoát ra nhanh hơn.',
          en: 'Up to the light saturation point, higher light intensity increases photosynthesis and O₂ bubble emission.',
        },
      },
    ],
  },

  'S-Z1-BOSS': {
    concept: {
      vi: '👑 TRẬN BOSS VÙNG 1 (Tổng hợp KHTN 6–7): Cấu tạo nguyên tử (p, n, e), Tách chất, Quang hợp & Kính hiển vi. Đánh trúng 4 câu để hạ gục Thần Cân Bằng Tự Nhiên!',
      en: '👑 ZONE 1 BOSS BATTLE (Grades 6–7): Atomic structure (p, n, e), Separation methods, Photosynthesis & Microscopy. Land 4 hits to defeat the Guardian of Natural Balance!',
    },
    labRoute: '/periodic-game',
    labLabel: { vi: 'Luyện Bảng Tuần Hoàn', en: 'Train Periodic Table' },
    questions: [
      {
        id: 'z1_b_q1',
        question: {
          vi: 'Một nguyên tử Carbon có 6 proton, 6 neutron và 6 electron. Điện tích hạt nhân của nguyên tử Carbon là bao nhiêu?',
          en: 'A Carbon atom has 6 protons, 6 neutrons, and 6 electrons. What is its nuclear charge?',
        },
        hint: {
          vi: 'Hạt nhân chỉ chứa proton mang điện (+) và neutron không mang điện.',
          en: 'The nucleus contains only positive protons and neutral neutrons.',
        },
        options: [
          { text: { vi: '+6', en: '+6' }, isCorrect: true },
          { text: { vi: '+12', en: '+12' }, isCorrect: false },
          { text: { vi: '0', en: '0' }, isCorrect: false },
          { text: { vi: '-6', en: '-6' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Điện tích hạt nhân bằng +Z = +6 (số proton trong hạt nhân).',
          en: 'Nuclear charge equals +Z = +6 (number of protons).',
        },
      },
      {
        id: 'z1_b_q2',
        question: {
          vi: 'Khối lượng của một nguyên tử Sodium (11 proton, 12 neutron, 11 electron) xấp xỉ bằng bao nhiêu amu?',
          en: 'What is the approximate atomic mass (in amu) of Sodium (11 protons, 12 neutrons, 11 electrons)?',
        },
        hint: {
          vi: 'Khối lượng electron quá nhỏ nên m ≈ p + n.',
          en: 'Electrons have negligible mass, so atomic mass ≈ p + n.',
        },
        options: [
          { text: { vi: '11 amu', en: '11 amu' }, isCorrect: false },
          { text: { vi: '22 amu', en: '22 amu' }, isCorrect: false },
          { text: { vi: '23 amu', en: '23 amu' }, isCorrect: true },
          { text: { vi: '34 amu', en: '34 amu' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Khối lượng nguyên tử tập trung chủ yếu ở hạt nhân: 11 + 12 = 23 amu.',
          en: 'Atomic mass is concentrated in the nucleus: 11 + 12 = 23 amu.',
        },
      },
      {
        id: 'z1_b_q3',
        question: {
          vi: 'Tại sao vào ban đêm KHÔNG nên để quá nhiều chậu cây xanh trong phòng ngủ đóng kín cửa?',
          en: 'Why should you avoid keeping many potted green plants in a tightly closed bedroom overnight?',
        },
        hint: {
          vi: 'Không có ánh sáng nên cây không quang hợp mà chỉ thực hiện quá trình gì?',
          en: 'Without light, plants stop photosynthesis but continue which metabolic process?',
        },
        options: [
          { text: { vi: 'Cây chỉ hô hấp, lấy khí O₂ và thải khí CO₂', en: 'Plants only respire, consuming O₂ and releasing CO₂' }, isCorrect: true },
          { text: { vi: 'Cây thải ra quá nhiều khí O₂ gây ngạt', en: 'Plants release too much O₂' }, isCorrect: false },
          { text: { vi: 'Cây hút hết hơi nước làm khô phòng', en: 'Plants dry out all air moisture' }, isCorrect: false },
          { text: { vi: 'Cây tỏa nhiệt rất lớn vào ban đêm', en: 'Plants emit intense heat at night' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Ban đêm không có ánh sáng nên cây ngừng quang hợp nhưng vẫn hô hấp tế bào liên tục: tiêu thụ O₂ và thải CO₂.',
          en: 'In darkness, photosynthesis stops while cellular respiration continues, consuming O₂ and releasing CO₂.',
        },
      },
      {
        id: 'z1_b_q4',
        question: {
          vi: 'Để tách sạch muối ăn từ hỗn hợp muối ăn lẫn cát biển, thứ tự đúng các thao tác là gì?',
          en: 'What is the correct sequence to recover pure salt from a salt-and-sand mixture?',
        },
        hint: {
          vi: 'Phải hòa tan muối trước khi tách cát ra khỏi nước muối.',
          en: 'Dissolve salt first, remove insoluble sand, then recover the dissolved salt.',
        },
        options: [
          { text: { vi: 'Cô cạn → Lọc → Hòa tan', en: 'Evaporate → Filter → Dissolve' }, isCorrect: false },
          { text: { vi: 'Hòa tan trong nước → Lọc bỏ cát → Cô cạn dung dịch', en: 'Dissolve in water → Filter sand → Evaporate solution' }, isCorrect: true },
          { text: { vi: 'Chiết → Lọc → Cô cạn', en: 'Extract → Filter → Evaporate' }, isCorrect: false },
          { text: { vi: 'Lọc khô → Chiết → Đun sôi', en: 'Dry filter → Extract → Boil' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Hòa tan giúp muối tan thành dung dịch, lọc giữ lại cát trên giấy lọc, cuối cùng cô cạn thu muối ăn kết tinh.',
          en: 'Dissolving puts salt into solution, filtration removes sand, and evaporation yields pure salt crystals.',
        },
      },
    ],
  },

  // ===================== ZONE 2 (GRADES 8-9) =====================
  'S-Z2-01': {
    concept: {
      vi: 'Thang pH đánh giá độ acid/base: pH < 7 (acid, quỳ hóa đỏ), pH = 7 (trung tính), pH > 7 (base/kiềm, quỳ hóa xanh). Phenolphthalein không màu ở pH < 8,2 và hóa hồng cánh sen trong môi trường kiềm.',
      en: 'The pH scale measures acidity/basicity: pH < 7 (acidic, red litmus), pH = 7 (neutral), pH > 7 (alkaline, blue litmus). Phenolphthalein turns fuchsia pink in base (pH > 8.2).',
    },
    labRoute: '/lab-3d?preset=titration',
    labLabel: { vi: 'Thực hành Chuẩn Độ 3D', en: 'Open 3D Titration Lab' },
    questions: [
      {
        id: 'z2_01_q1',
        question: {
          vi: 'Nhỏ vài giọt Phenolphthalein vào dung dịch Sodium hydroxide (NaOH), dung dịch chuyển sang màu gì?',
          en: 'Adding a few drops of Phenolphthalein to Sodium hydroxide (NaOH) turns the solution what color?',
        },
        hint: {
          vi: 'NaOH là dung dịch kiềm mạnh có pH > 12.',
          en: 'NaOH is a strong alkali with pH > 12.',
        },
        options: [
          { text: { vi: 'Màu đỏ', en: 'Red' }, isCorrect: false },
          { text: { vi: 'Màu hồng cánh sen', en: 'Fuchsia pink' }, isCorrect: true },
          { text: { vi: 'Màu xanh lam', en: 'Blue' }, isCorrect: false },
          { text: { vi: 'Không màu', en: 'Colorless' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Phenolphthalein chuyển sang màu hồng cánh sen rực rỡ trong môi trường kiềm (pH > 8,2).',
          en: 'Phenolphthalein shifts to vivid fuchsia pink in alkaline media (pH > 8.2).',
        },
      },
      {
        id: 'z2_01_q2',
        question: {
          vi: 'Dịch vị dạ dày người có pH khoảng 1,5 – 2,5 (chứa HCl). Khi nhỏ vào giấy quỳ tím, quỳ tím sẽ chuyển sang màu nào?',
          en: 'Human gastric juice has pH 1.5–2.5 (containing HCl). What color does purple litmus paper turn?',
        },
        hint: {
          vi: 'pH < 7 là môi trường acid.',
          en: 'pH < 7 indicates an acidic medium.',
        },
        options: [
          { text: { vi: 'Màu đỏ', en: 'Red' }, isCorrect: true },
          { text: { vi: 'Màu xanh lam', en: 'Blue' }, isCorrect: false },
          { text: { vi: 'Không đổi màu', en: 'Unchanged' }, isCorrect: false },
          { text: { vi: 'Màu đen', en: 'Black' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Acid mạnh làm quỳ tím hóa đỏ do nồng độ ion H⁺ cao.',
          en: 'Strong acids turn litmus paper red due to high H⁺ ion concentration.',
        },
      },
      {
        id: 'z2_01_q3',
        question: {
          vi: 'Phản ứng giữa acid HCl và base NaOH tạo thành muối NaCl và nước được gọi là phản ứng gì?',
          en: 'What type of reaction occurs when HCl reacts with NaOH to form NaCl and water?',
        },
        hint: {
          vi: 'Ion H⁺ kết hợp với ion OH⁻ tạo ra H₂O trung tính.',
          en: 'H⁺ combines with OH⁻ to form neutral H₂O.',
        },
        options: [
          { text: { vi: 'Phản ứng phân hủy', en: 'Decomposition reaction' }, isCorrect: false },
          { text: { vi: 'Phản ứng trung hòa', en: 'Neutralization reaction' }, isCorrect: true },
          { text: { vi: 'Phản ứng cháy', en: 'Combustion reaction' }, isCorrect: false },
          { text: { vi: 'Phản ứng quang hợp', en: 'Photosynthesis' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Acid + Base → Muối + Nước là phản ứng trung hòa (bản chất: H⁺ + OH⁻ → H₂O).',
          en: 'Acid + Base → Salt + Water is a neutralization reaction (net ionic: H⁺ + OH⁻ → H₂O).',
        },
      },
    ],
  },

  'S-Z2-02': {
    concept: {
      vi: 'Lực đẩy Archimedes: F_A = d × V (với d là trọng lượng riêng chất lỏng N/m³, V là thể tích phần chất lỏng bị vật chiếm chỗ m³). Vật nổi khi trọng lượng riêng của vật nhỏ hơn chất lỏng.',
      en: 'Archimedes’ buoyancy force: F_A = ρ·g·V = d·V, where d is liquid specific weight (N/m³) and V is displaced volume (m³). Objects float when less dense than the fluid.',
    },
    labRoute: '/practice?tab=physics',
    labLabel: { vi: 'Mở Mô Phỏng Vật Lý', en: 'Open Physics Simulator' },
    questions: [
      {
        id: 'z2_02_q1',
        question: {
          vi: 'Một khối kim loại có thể tích 0,002 m³ nhúng chìm hoàn toàn trong nước (d = 10.000 N/m³). Độ lớn lực đẩy Archimedes là bao nhiêu?',
          en: 'A metal block of volume 0.002 m³ is fully submerged in water (d = 10,000 N/m³). What is the buoyant force?',
        },
        hint: {
          vi: 'Áp dụng công thức F_A = d × V.',
          en: 'Apply F_A = d × V.',
        },
        options: [
          { text: { vi: '20 N', en: '20 N' }, isCorrect: true },
          { text: { vi: '200 N', en: '200 N' }, isCorrect: false },
          { text: { vi: '5 N', en: '5 N' }, isCorrect: false },
          { text: { vi: '2 N', en: '2 N' }, isCorrect: false },
        ],
        explanation: {
          vi: 'F_A = 10.000 × 0,002 = 20 N.',
          en: 'F_A = 10,000 × 0.002 = 20 N.',
        },
      },
      {
        id: 'z2_02_q2',
        question: {
          vi: 'Lực đẩy Archimedes tác dụng lên vật nhúng trong chất lỏng có phương và chiều như thế nào?',
          en: 'What is the direction of the Archimedes buoyant force acting on a submerged object?',
        },
        hint: {
          vi: 'Ngược chiều với trọng lực P.',
          en: 'Opposite to gravitational weight.',
        },
        options: [
          { text: { vi: 'Thẳng đứng, hướng từ dưới lên trên', en: 'Vertical, directed upward' }, isCorrect: true },
          { text: { vi: 'Thẳng đứng, hướng từ trên xuống dưới', en: 'Vertical, directed downward' }, isCorrect: false },
          { text: { vi: 'Nằm ngang sang phải', en: 'Horizontal to the right' }, isCorrect: false },
          { text: { vi: 'Nghiêng 45° so với mặt thoáng', en: 'Tilted 45° to the surface' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Lực đẩy Archimedes luôn có phương thẳng đứng và chiều hướng từ dưới lên trên.',
          en: 'Buoyant force always acts vertically upward opposing gravity.',
        },
      },
      {
        id: 'z2_02_q3',
        question: {
          vi: 'Tại sao tàu thủy làm bằng thép (nặng hơn nước) vẫn có thể nổi trên mặt biển?',
          en: 'Why can massive steel ships float on seawater even though steel is denser than water?',
        },
        hint: {
          vi: 'Khoang tàu rỗng chứa không khí làm giảm khối lượng riêng trung bình.',
          en: 'Hollow air-filled hulls dramatically lower the ship’s average density.',
        },
        options: [
          { text: { vi: 'Thân tàu rỗng chiếm thể tích nước lớn nên khối lượng riêng trung bình nhỏ hơn nước biển', en: 'Its hollow hull displaces huge water volume so average density is less than seawater' }, isCorrect: true },
          { text: { vi: 'Nước biển không có lực đẩy Archimedes', en: 'Seawater has no buoyant force' }, isCorrect: false },
          { text: { vi: 'Thép tự mất trọng lượng khi chạm muối', en: 'Steel loses weight in saltwater' }, isCorrect: false },
          { text: { vi: 'Do động cơ đẩy thẳng lên trời', en: 'Engines push the hull straight upward' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Khoang rỗng lớn giúp tàu chiếm thể tích nước rất lớn, tạo lực đẩy F_A cân bằng trọng lượng tàu (D_tb < D_nước).',
          en: 'The large hollow volume displaces enough water so buoyant force equals weight (average density < seawater).',
        },
      },
    ],
  },

  'S-Z2-03': {
    concept: {
      vi: 'Định luật Ohm: I = U / R. Đoạn mạch nối tiếp: I = I₁ = I₂, R_tđ = R₁ + R₂. Đoạn mạch song song: U = U₁ = U₂, 1/R_tđ = 1/R₁ + 1/R₂.',
      en: 'Ohm’s Law: I = U / R. Series circuit: I = I₁ = I₂, R_eq = R₁ + R₂. Parallel circuit: U = U₁ = U₂, 1/R_eq = 1/R₁ + 1/R₂.',
    },
    labRoute: '/practice?tab=physics',
    labLabel: { vi: 'Mở Mô Phỏng Mạch Điện', en: 'Open Circuit Simulator' },
    questions: [
      {
        id: 'z2_03_q1',
        question: {
          vi: 'Đặt hiệu điện thế U = 12 V vào hai đầu điện trở R = 6 Ω. Cường độ dòng điện chạy qua điện trở là bao nhiêu?',
          en: 'A voltage of U = 12 V is applied across a resistor R = 6 Ω. What is the electric current?',
        },
        hint: {
          vi: 'Chia hiệu điện thế U cho điện trở R.',
          en: 'Divide voltage U by resistance R.',
        },
        options: [
          { text: { vi: '0,5 A', en: '0.5 A' }, isCorrect: false },
          { text: { vi: '2 A', en: '2 A' }, isCorrect: true },
          { text: { vi: '72 A', en: '72 A' }, isCorrect: false },
          { text: { vi: '6 A', en: '6 A' }, isCorrect: false },
        ],
        explanation: {
          vi: 'I = U / R = 12 / 6 = 2 A.',
          en: 'I = U / R = 12 / 6 = 2 A.',
        },
      },
      {
        id: 'z2_03_q2',
        question: {
          vi: 'Mắc nối tiếp hai điện trở R₁ = 4 Ω và R₂ = 6 Ω. Điện trở tương đương của đoạn mạch là:',
          en: 'Two resistors R₁ = 4 Ω and R₂ = 6 Ω are connected in series. What is the equivalent resistance?',
        },
        hint: {
          vi: 'Trong mạch nối tiếp, R_tđ bằng tổng các điện trở thành phần.',
          en: 'In series, resistances simply add up.',
        },
        options: [
          { text: { vi: '2,4 Ω', en: '2.4 Ω' }, isCorrect: false },
          { text: { vi: '10 Ω', en: '10 Ω' }, isCorrect: true },
          { text: { vi: '2 Ω', en: '2 Ω' }, isCorrect: false },
          { text: { vi: '24 Ω', en: '24 Ω' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Mạch nối tiếp: R_tđ = R₁ + R₂ = 4 + 6 = 10 Ω.',
          en: 'Series circuit: R_eq = R₁ + R₂ = 4 + 6 = 10 Ω.',
        },
      },
      {
        id: 'z2_03_q3',
        question: {
          vi: 'Hai bóng đèn trong gia đình được mắc song song. Nếu một bóng bị cháy đứt dây tóc thì bóng kia sẽ thế nào?',
          en: 'Two household lamps are wired in parallel. If one bulb burns out, what happens to the other?',
        },
        hint: {
          vi: 'Trong mạch song song, mỗi nhánh có đường dẫn dòng điện độc lập.',
          en: 'Parallel branches operate independently across the same voltage.',
        },
        options: [
          { text: { vi: 'Vẫn sáng bình thường', en: 'Continues glowing normally' }, isCorrect: true },
          { text: { vi: 'Tắt ngay lập tức', en: 'Turns off immediately' }, isCorrect: false },
          { text: { vi: 'Nổ cầu chì ngay', en: 'Blows the fuse instantly' }, isCorrect: false },
          { text: { vi: 'Sáng chớp tắt liên tục', en: 'Flickers rapidly' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Mạch điện gia đình mắc song song nên các thiết bị hoạt động độc lập ở cùng hiệu điện thế 220 V.',
          en: 'Parallel wiring ensures each branch remains connected to the voltage source independently.',
        },
      },
    ],
  },

  'S-Z2-04': {
    concept: {
      vi: 'Quy luật phân li của Mendel: Phép lai một cặp tính trạng Aa × Aa (trội hoàn toàn) cho đời con F₂ có tỉ lệ kiểu gen 1 AA : 2 Aa : 1 aa và tỉ lệ kiểu hình 3 trội : 1 lặn.',
      en: 'Mendel’s Law of Segregation: A monohybrid cross Aa × Aa (complete dominance) yields a 1 AA : 2 Aa : 1 aa genotype ratio and 3 dominant : 1 recessive phenotype ratio.',
    },
    labRoute: '/practice?tab=biology',
    labLabel: { vi: 'Mở Mô Phỏng Mendel', en: 'Open Mendel Genetics Sim' },
    questions: [
      {
        id: 'z2_04_q1',
        question: {
          vi: 'Phép lai Aa × Aa (tính trạng trội hoàn toàn) cho tỉ lệ kiểu gen ở đời con là bao nhiêu?',
          en: 'What is the offspring genotype ratio of the cross Aa × Aa?',
        },
        hint: {
          vi: 'Lập bảng Punnett 2×2 với giao tử A và a.',
          en: 'Build a 2×2 Punnett square with gametes A and a.',
        },
        options: [
          { text: { vi: '1 AA : 2 Aa : 1 aa', en: '1 AA : 2 Aa : 1 aa' }, isCorrect: true },
          { text: { vi: '3 AA : 1 aa', en: '3 AA : 1 aa' }, isCorrect: false },
          { text: { vi: '1 Aa : 1 aa', en: '1 Aa : 1 aa' }, isCorrect: false },
          { text: { vi: '100% Aa', en: '100% Aa' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Aa × Aa tạo ra 1 AA : 2 Aa : 1 aa (kiểu hình 3 trội : 1 lặn).',
          en: 'Aa × Aa yields 1 AA : 2 Aa : 1 aa (3 dominant : 1 recessive phenotype).',
        },
      },
      {
        id: 'z2_04_q2',
        question: {
          vi: 'Phép lai phân tích (lai cá thể mang tính trạng trội chưa biết kiểu gen với cá thể đồng hợp lặn aa) nếu thu được tỉ lệ 1 trội : 1 lặn thì cá thể trội đem lai có kiểu gen là:',
          en: 'In a test cross with homozygous recessive (aa), obtaining a 1:1 phenotype ratio reveals the unknown dominant parent’s genotype is:',
        },
        hint: {
          vi: 'Cá thể trội phải tạo ra 2 loại giao tử A và a.',
          en: 'The dominant parent must produce both A and a gametes.',
        },
        options: [
          { text: { vi: 'AA (thuần chủng)', en: 'AA (homozygous)' }, isCorrect: false },
          { text: { vi: 'Aa (dị hợp tử)', en: 'Aa (heterozygous)' }, isCorrect: true },
          { text: { vi: 'aa', en: 'aa' }, isCorrect: false },
          { text: { vi: 'Không xác định được', en: 'Cannot be determined' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Aa × aa → 1 Aa (trội) : 1 aa (lặn). Nếu là AA × aa thì đời con đồng tính 100% trội.',
          en: 'Aa × aa gives 1 Aa : 1 aa, whereas AA × aa produces 100% dominant offspring.',
        },
      },
      {
        id: 'z2_04_q3',
        question: {
          vi: 'Trong phép lai hai cặp tính trạng phân li độc lập AaBb × AaBb (trội hoàn toàn), tỉ lệ kiểu hình ở F₂ là:',
          en: 'For a dihybrid cross AaBb × AaBb with independent assortment, what is the F₂ phenotype ratio?',
        },
        hint: {
          vi: 'Nhân phân phối (3 : 1) × (3 : 1).',
          en: 'Expand (3 : 1) × (3 : 1).',
        },
        options: [
          { text: { vi: '9 : 3 : 3 : 1', en: '9 : 3 : 3 : 1' }, isCorrect: true },
          { text: { vi: '1 : 2 : 1', en: '1 : 2 : 1' }, isCorrect: false },
          { text: { vi: '3 : 1', en: '3 : 1' }, isCorrect: false },
          { text: { vi: '1 : 1 : 1 : 1', en: '1 : 1 : 1 : 1' }, isCorrect: false },
        ],
        explanation: {
          vi: '(3 : 1) × (3 : 1) = 9 : 3 : 3 : 1 — tỉ lệ kinh điển của quy luật phân li độc lập Mendel.',
          en: '(3 : 1) × (3 : 1) = 9 : 3 : 3 : 1 — Mendel’s classic Law of Independent Assortment.',
        },
      },
    ],
  },

  'S-Z2-BOSS': {
    concept: {
      vi: '👑 TRẬN BOSS VÙNG 2 (Tổng hợp KHTN 8–9): Dãy hoạt động hóa học kim loại, Thang pH, Định luật Ohm & Di truyền Mendel. Đánh bại Titan Năng Lượng & Điện Học!',
      en: '👑 ZONE 2 BOSS BATTLE (Grades 8–9): Metal reactivity series, pH scale, Ohm’s Law & Mendelian genetics. Defeat the Titan of Energy & Electricity!',
    },
    labRoute: '/lab-3d',
    labLabel: { vi: 'Thử Phản Ứng Kim Loại 3D', en: 'Test Metal Reactions 3D' },
    questions: [
      {
        id: 'z2_b_q1',
        question: {
          vi: 'Kim loại nào sau đây KHÔNG phản ứng với dung dịch Hydrochloric acid (HCl) loãng?',
          en: 'Which metal does NOT react with dilute Hydrochloric acid (HCl)?',
        },
        hint: {
          vi: 'Kim loại đứng sau Hydrogen trong dãy hoạt động hóa học.',
          en: 'Look for the metal positioned below Hydrogen in the reactivity series.',
        },
        options: [
          { text: { vi: 'Zinc (Zn)', en: 'Zinc (Zn)' }, isCorrect: false },
          { text: { vi: 'Iron (Fe)', en: 'Iron (Fe)' }, isCorrect: false },
          { text: { vi: 'Copper (Cu)', en: 'Copper (Cu)' }, isCorrect: true },
          { text: { vi: 'Magnesium (Mg)', en: 'Magnesium (Mg)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Copper (Cu) đứng sau Hydrogen nên không đẩy được khí H₂ ra khỏi dung dịch HCl loãng.',
          en: 'Copper lies below Hydrogen in the activity series and cannot displace H₂ from dilute HCl.',
        },
      },
      {
        id: 'z2_b_q2',
        question: {
          vi: 'Hai điện trở R₁ = 6 Ω và R₂ = 3 Ω mắc song song. Điện trở tương đương R_tđ bằng bao nhiêu?',
          en: 'Two resistors R₁ = 6 Ω and R₂ = 3 Ω are wired in parallel. What is their equivalent resistance?',
        },
        hint: {
          vi: 'Dùng công thức R_tđ = (R₁ × R₂) / (R₁ + R₂).',
          en: 'Use R_eq = (R₁ × R₂) / (R₁ + R₂).',
        },
        options: [
          { text: { vi: '9 Ω', en: '9 Ω' }, isCorrect: false },
          { text: { vi: '2 Ω', en: '2 Ω' }, isCorrect: true },
          { text: { vi: '4,5 Ω', en: '4.5 Ω' }, isCorrect: false },
          { text: { vi: '1,5 Ω', en: '1.5 Ω' }, isCorrect: false },
        ],
        explanation: {
          vi: 'R_tđ = (6 × 3) / (6 + 3) = 18 / 9 = 2 Ω.',
          en: 'R_eq = (6 × 3) / (6 + 3) = 18 / 9 = 2 Ω.',
        },
      },
      {
        id: 'z2_b_q3',
        question: {
          vi: 'Nhỏ từ từ dung dịch BaCl₂ vào dung dịch Na₂SO₄ thấy xuất hiện hiện tượng nào?',
          en: 'Adding aqueous BaCl₂ to Na₂SO₄ produces which visible phenomenon?',
        },
        hint: {
          vi: 'BaSO₄ là muối không tan cả trong nước lẫn acid mạnh.',
          en: 'BaSO₄ is an insoluble white salt.',
        },
        options: [
          { text: { vi: 'Kết tủa trắng BaSO₄', en: 'White BaSO₄ precipitate' }, isCorrect: true },
          { text: { vi: 'Khí màu vàng lục', en: 'Yellow-green gas' }, isCorrect: false },
          { text: { vi: 'Kết tủa nâu đỏ', en: 'Reddish-brown precipitate' }, isCorrect: false },
          { text: { vi: 'Không có hiện tượng', en: 'No visible change' }, isCorrect: false },
        ],
        explanation: {
          vi: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ (trắng) + 2NaCl.',
          en: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ (white) + 2NaCl.',
        },
      },
      {
        id: 'z2_b_q4',
        question: {
          vi: 'Bỏ một đinh sắt (Fe) sạch vào dung dịch Copper(II) sulfate (CuSO₄) màu xanh lam. Sau một thời gian, hiện tượng quan sát được là gì?',
          en: 'Placing a clean iron nail (Fe) into blue Copper(II) sulfate (CuSO₄) solution produces what observation?',
        },
        hint: {
          vi: 'Fe đứng trước Cu nên đẩy Cu ra khỏi dung dịch muối.',
          en: 'Iron is more reactive than copper and displaces Cu²⁺ ions.',
        },
        options: [
          { text: { vi: 'Lớp đồng đỏ gạch bám lên đinh sắt, màu xanh lam của dung dịch nhạt dần', en: 'Reddish copper coats the nail and the blue solution fades' }, isCorrect: true },
          { text: { vi: 'Sủi bọt khí O₂ dữ dội', en: 'Vigorous O₂ gas bubbles' }, isCorrect: false },
          { text: { vi: 'Không có phản ứng xảy ra', en: 'No reaction occurs' }, isCorrect: false },
          { text: { vi: 'Dung dịch chuyển sang màu tím đậm', en: 'Solution turns deep purple' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Fe + CuSO₄ → FeSO₄ + Cu↓: đồng đỏ bám ngoài sắt, ion Cu²⁺ giảm làm dung dịch nhạt màu xanh lam.',
          en: 'Fe + CuSO₄ → FeSO₄ + Cu↓: metallic copper coats the iron nail as blue Cu²⁺ ions turn into pale-green Fe²⁺.',
        },
      },
    ],
  },

  // ===================== ZONE 3 (GRADES 10-11) =====================
  'S-Z3-01': {
    concept: {
      vi: 'Cấu hình electron tuân theo nguyên lí vững bền, nguyên lí Pauli (tối đa 2e mỗi orbital) và quy tắc Hund. Hai ngoại lệ nổi tiếng: Chromium (Z = 24: [Ar] 3d⁵ 4s¹) và Copper (Z = 29: [Ar] 3d¹⁰ 4s¹).',
      en: 'Electron configurations follow the Aufbau principle, Pauli exclusion principle (max 2e⁻/orbital), and Hund’s rule. Key anomalies: Chromium (Z = 24: [Ar] 3d⁵ 4s¹) and Copper (Z = 29: [Ar] 3d¹⁰ 4s¹).',
    },
    labRoute: '/periodic-game',
    labLabel: { vi: 'Xem Cấu Hình e & Mô Hình Bohr', en: 'Inspect Electron Shells' },
    questions: [
      {
        id: 'z3_01_q1',
        question: {
          vi: 'Cấu hình electron lớp ngoài cùng và phân lớp 3d của nguyên tử Copper (Z = 29) ở trạng thái cơ bản là gì?',
          en: 'What is the ground-state valence electron configuration of Copper (Z = 29)?',
        },
        hint: {
          vi: 'Có sự chuyển 1 electron từ 4s² sang 3d⁹ để đạt 3d¹⁰ bão hòa bền vững.',
          en: 'One electron promotes from 4s² to 3d⁹ to achieve a full 3d¹⁰ subshell.',
        },
        options: [
          { text: { vi: '3d⁹ 4s²', en: '3d⁹ 4s²' }, isCorrect: false },
          { text: { vi: '3d¹⁰ 4s¹', en: '3d¹⁰ 4s¹' }, isCorrect: true },
          { text: { vi: '3d⁸ 4s²', en: '3d⁸ 4s²' }, isCorrect: false },
          { text: { vi: '3d¹⁰ 4s²', en: '3d¹⁰ 4s²' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Copper (Z = 29) có cấu hình electron ngoại lệ [Ar] 3d¹⁰ 4s¹ nhờ độ bền của phân lớp 3d bão hòa.',
          en: 'Copper (Z = 29) adopts [Ar] 3d¹⁰ 4s¹ due to the extra stability of a filled 3d subshell.',
        },
      },
      {
        id: 'z3_01_q2',
        question: {
          vi: 'Số electron tối đa có thể chứa trong các phân lớp s, p, d lần lượt là bao nhiêu?',
          en: 'What is the maximum electron capacity of the s, p, and d subshells respectively?',
        },
        hint: {
          vi: 'Số orbital lần lượt là 1, 3, 5; mỗi orbital chứa tối đa 2 electron.',
          en: 'They have 1, 3, and 5 orbitals respectively, with 2 electrons per orbital.',
        },
        options: [
          { text: { vi: '2, 6, 10', en: '2, 6, 10' }, isCorrect: true },
          { text: { vi: '2, 8, 18', en: '2, 8, 18' }, isCorrect: false },
          { text: { vi: '1, 3, 5', en: '1, 3, 5' }, isCorrect: false },
          { text: { vi: '2, 4, 8', en: '2, 4, 8' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Phân lớp s tối đa 2e, p tối đa 6e, d tối đa 10e (và f tối đa 14e).',
          en: 'Subshells hold up to s: 2, p: 6, d: 10 (and f: 14) electrons.',
        },
      },
      {
        id: 'z3_01_q3',
        question: {
          vi: 'Nguyên tử Chromium (Z = 24) có cấu hình electron [Ar] 3d⁵ 4s¹. Hỏi Chromium có bao nhiêu electron độc thân ở trạng thái cơ bản?',
          en: 'Chromium (Z = 24) has configuration [Ar] 3d⁵ 4s¹. How many unpaired electrons does it have?',
        },
        hint: {
          vi: 'Theo quy tắc Hund, 5 electron ở 3d phân bố vào 5 orbital khác nhau, cộng thêm 1e ở 4s.',
          en: 'By Hund’s rule, all five 3d electrons are unpaired, plus one in 4s.',
        },
        options: [
          { text: { vi: '4', en: '4' }, isCorrect: false },
          { text: { vi: '5', en: '5' }, isCorrect: false },
          { text: { vi: '6', en: '6' }, isCorrect: true },
          { text: { vi: '1', en: '1' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Chromium có 5 electron độc thân ở 3d⁵ và 1 electron độc thân ở 4s¹ → tổng cộng 6 electron độc thân.',
          en: 'Chromium has 5 unpaired 3d electrons + 1 unpaired 4s electron = 6 unpaired electrons.',
        },
      },
    ],
  },

  'S-Z3-02': {
    concept: {
      vi: 'Tính oxi hóa của đơn chất Halogen (Nhóm 7A) giảm dần từ trên xuống dưới: F₂ > Cl₂ > Br₂ > I₂. Halogen đứng trước (từ Cl₂ trở đi) đẩy được halogen đứng sau ra khỏi dung dịch muối halide.',
      en: 'Oxidizing power of Group 7A Halogens decreases down the group: F₂ > Cl₂ > Br₂ > I₂. Cl₂ displaces Br⁻ and I⁻, and Br₂ displaces I⁻ from aqueous halide salts.',
    },
    labRoute: '/lab-3d?preset=thpt_halogen_displacement',
    labLabel: { vi: 'Chạy Lab Halogen 3D', en: 'Run 3D Halogen Lab' },
    questions: [
      {
        id: 'z3_02_q1',
        question: {
          vi: 'Khi dẫn khí Chlorine (Cl₂) vào dung dịch Sodium bromide (NaBr), hiện tượng xảy ra là gì?',
          en: 'Bubbling Chlorine gas (Cl₂) into colorless Sodium bromide (NaBr) solution causes what change?',
        },
        hint: {
          vi: 'Cl₂ oxi hóa Br⁻ thành đơn chất Br₂ tan trong nước.',
          en: 'Cl₂ oxidizes Br⁻ into elemental bromine (Br₂).',
        },
        options: [
          { text: { vi: 'Không có phản ứng', en: 'No reaction' }, isCorrect: false },
          { text: { vi: 'Dung dịch chuyển màu vàng cam / nâu đỏ do sinh ra Br₂', en: 'Solution turns orange-brown as Br₂ forms' }, isCorrect: true },
          { text: { vi: 'Xuất hiện kết tủa trắng', en: 'White precipitate forms' }, isCorrect: false },
          { text: { vi: 'Sinh ra khí không màu', en: 'Colorless gas evolves' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Cl₂ + 2NaBr → 2NaCl + Br₂ (nước bromine có màu vàng cam / nâu đỏ).',
          en: 'Cl₂ + 2NaBr → 2NaCl + Br₂ (aqueous bromine appears yellow-orange to reddish-brown).',
        },
      },
      {
        id: 'z3_02_q2',
        question: {
          vi: 'Để nhận biết ion Cl⁻, Br⁻, I⁻ trong dung dịch muối halide, người ta dùng dung dịch AgNO₃. Màu kết tủa của AgCl, AgBr, AgI lần lượt là:',
          en: 'Using AgNO₃ to test Cl⁻, Br⁻, and I⁻ yields AgCl, AgBr, and AgI precipitates colored respectively:',
        },
        hint: {
          vi: 'Màu đậm dần từ trắng đến vàng đậm theo chiều tăng khối lượng mol.',
          en: 'Color deepens progressively from white to deep yellow.',
        },
        options: [
          { text: { vi: 'Trắng → Vàng nhạt → Vàng đậm', en: 'White → Pale yellow → Deep yellow' }, isCorrect: true },
          { text: { vi: 'Vàng đậm → Trắng → Xanh lam', en: 'Deep yellow → White → Blue' }, isCorrect: false },
          { text: { vi: 'Đều có màu trắng', en: 'All white' }, isCorrect: false },
          { text: { vi: 'Đen → Nâu đỏ → Trắng', en: 'Black → Red-brown → White' }, isCorrect: false },
        ],
        explanation: {
          vi: 'AgCl (trắng), AgBr (vàng nhạt), AgI (vàng đậm); còn AgF tan hoàn toàn không tạo kết tủa.',
          en: 'AgCl is white, AgBr pale yellow, AgI deep yellow (while AgF is completely soluble).',
        },
      },
      {
        id: 'z3_02_q3',
        question: {
          vi: 'Trong các halogen F₂, Cl₂, Br₂, I₂, chất nào tồn tại ở thể LỎNG tại điều kiện nhiệt độ phòng 25°C?',
          en: 'Which halogen exists as a LIQUID at standard room temperature (25°C)?',
        },
        hint: {
          vi: 'Là phi kim duy nhất ở thể lỏng ở điều kiện thường.',
          en: 'It is the only nonmetal that is liquid at room temperature.',
        },
        options: [
          { text: { vi: 'Fluorine (F₂)', en: 'Fluorine (F₂)' }, isCorrect: false },
          { text: { vi: 'Chlorine (Cl₂)', en: 'Chlorine (Cl₂)' }, isCorrect: false },
          { text: { vi: 'Bromine (Br₂)', en: 'Bromine (Br₂)' }, isCorrect: true },
          { text: { vi: 'Iodine (I₂)', en: 'Iodine (I₂)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Ở 25°C: F₂ và Cl₂ là chất khí, Br₂ là chất lỏng màu nâu đỏ bốc khói, I₂ là tinh thể rắn màu tím đen.',
          en: 'At 25°C: F₂ & Cl₂ are gases, Br₂ is a reddish-brown liquid, and I₂ is a dark violet solid.',
        },
      },
    ],
  },

  'S-Z3-03': {
    concept: {
      vi: 'Định luật II Newton: a = F_hl / m. Trên mặt phẳng nghiêng góc α có hệ số ma sát trượt μ, gia tốc trượt a = g·(sin α − μ·cos α), không phụ thuộc vào khối lượng m của vật!',
      en: 'Newton’s Second Law: a = F_net / m. On an inclined plane at angle α with kinetic friction μ, sliding acceleration is a = g·(sin α − μ·cos α) — independent of mass m!',
    },
    labRoute: '/practice?tab=physics',
    labLabel: { vi: 'Mở Mô Phỏng Động Lực Học', en: 'Open Mechanics Simulator' },
    questions: [
      {
        id: 'z3_03_q1',
        question: {
          vi: 'Một vật khối lượng 2 kg chịu hợp lực không đổi 10 N. Gia tốc của vật là bao nhiêu?',
          en: 'A 2 kg object experiences a constant net force of 10 N. What is its acceleration?',
        },
        hint: {
          vi: 'Áp dụng a = F / m.',
          en: 'Apply a = F / m.',
        },
        options: [
          { text: { vi: '20 m/s²', en: '20 m/s²' }, isCorrect: false },
          { text: { vi: '5 m/s²', en: '5 m/s²' }, isCorrect: true },
          { text: { vi: '0,2 m/s²', en: '0.2 m/s²' }, isCorrect: false },
          { text: { vi: '12 m/s²', en: '12 m/s²' }, isCorrect: false },
        ],
        explanation: {
          vi: 'a = F / m = 10 / 2 = 5 m/s².',
          en: 'a = F / m = 10 / 2 = 5 m/s².',
        },
      },
      {
        id: 'z3_03_q2',
        question: {
          vi: 'Thả một vật trượt không ma sát trên mặt phẳng nghiêng góc α = 30° (lấy g = 10 m/s²). Gia tốc trượt của vật là:',
          en: 'An object slides down a frictionless 30° incline (g = 10 m/s²). What is its acceleration?',
        },
        hint: {
          vi: 'a = g × sin(30°) với sin(30°) = 0,5.',
          en: 'a = g × sin(30°), where sin(30°) = 0.5.',
        },
        options: [
          { text: { vi: '10 m/s²', en: '10 m/s²' }, isCorrect: false },
          { text: { vi: '5 m/s²', en: '5 m/s²' }, isCorrect: true },
          { text: { vi: '8,66 m/s²', en: '8.66 m/s²' }, isCorrect: false },
          { text: { vi: '2,5 m/s²', en: '2.5 m/s²' }, isCorrect: false },
        ],
        explanation: {
          vi: 'a = g·sin(30°) = 10 × 0,5 = 5 m/s².',
          en: 'a = g·sin(30°) = 10 × 0.5 = 5 m/s².',
        },
      },
      {
        id: 'z3_03_q3',
        question: {
          vi: 'Nếu tăng gấp đôi khối lượng vật trượt trên mặt phẳng nghiêng (giữ nguyên góc α và hệ số ma sát μ), gia tốc trượt a sẽ:',
          en: 'If you double the mass of a block sliding down an incline (same angle α and friction μ), its acceleration will:',
        },
        hint: {
          vi: 'Cả thành phần trọng lực và lực ma sát đều tỉ lệ thuận với m nên m tự triệt tiêu.',
          en: 'Both gravitational pull and friction scale with m, so m cancels out.',
        },
        options: [
          { text: { vi: 'Không đổi', en: 'Remain unchanged' }, isCorrect: true },
          { text: { vi: 'Tăng gấp đôi', en: 'Double' }, isCorrect: false },
          { text: { vi: 'Giảm một nửa', en: 'Halve' }, isCorrect: false },
          { text: { vi: 'Bằng 0', en: 'Drop to zero' }, isCorrect: false },
        ],
        explanation: {
          vi: 'a = g(sin α − μ cos α) hoàn toàn không phụ thuộc khối lượng m.',
          en: 'a = g(sin α − μ cos α) is completely independent of mass m.',
        },
      },
    ],
  },

  'S-Z3-04': {
    concept: {
      vi: 'Nguyên lí chuyển dịch cân bằng Le Chatelier: Khi hệ cân bằng chịu tác động từ bên ngoài (nồng độ, nhiệt độ, áp suất), cân bằng sẽ chuyển dịch theo chiều làm GIẢM tác động đó. Chất xúc tác KHÔNG làm chuyển dịch cân bằng.',
      en: 'Le Chatelier’s Principle: A system at equilibrium shifts to counteract external changes in concentration, temperature, or pressure. Catalysts speed up reaching equilibrium without shifting its position.',
    },
    labRoute: '/lab-3d?preset=cu_h2o_cl_complex',
    labLabel: { vi: 'Thử Cân Bằng Phức 3D', en: 'Test 3D Equilibrium' },
    questions: [
      {
        id: 'z3_04_q1',
        question: {
          vi: 'Với cân bằng: N₂(g) + 3H₂(g) ⇌ 2NH₃(g), khi tăng áp suất chung của hệ thì cân bằng chuyển dịch theo chiều nào?',
          en: 'For N₂(g) + 3H₂(g) ⇌ 2NH₃(g), increasing total pressure shifts the equilibrium in which direction?',
        },
        hint: {
          vi: 'Vế trái có 4 mol khí, vế phải có 2 mol khí.',
          en: 'Reactants have 4 moles of gas; products have 2 moles of gas.',
        },
        options: [
          { text: { vi: 'Chiều thuận (tạo thêm NH₃)', en: 'Forward (producing more NH₃)' }, isCorrect: true },
          { text: { vi: 'Chiều nghịch', en: 'Reverse' }, isCorrect: false },
          { text: { vi: 'Không chuyển dịch', en: 'No shift' }, isCorrect: false },
          { text: { vi: 'Dừng lại hoàn toàn', en: 'Stops completely' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Tăng áp suất làm cân bằng chuyển dịch về phía có số mol khí ít hơn (4 mol → 2 mol: chiều thuận).',
          en: 'Higher pressure favors the side with fewer gas moles (4 mol → 2 mol, forward).',
        },
      },
      {
        id: 'z3_04_q2',
        question: {
          vi: 'Phản ứng tổng hợp NH₃ là phản ứng tỏa nhiệt (ΔrH° < 0). Khi TĂNG nhiệt độ, cân bằng chuyển dịch theo chiều nào?',
          en: 'Ammonia synthesis is exothermic (ΔH < 0). Raising the temperature shifts the equilibrium:',
        },
        hint: {
          vi: 'Tăng nhiệt độ ưu tiên chiều thu nhiệt (giảm nhiệt).',
          en: 'Raising temperature favors the endothermic direction.',
        },
        options: [
          { text: { vi: 'Chiều nghịch (chiều thu nhiệt)', en: 'Reverse (endothermic direction)' }, isCorrect: true },
          { text: { vi: 'Chiều thuận (chiều tỏa nhiệt)', en: 'Forward (exothermic direction)' }, isCorrect: false },
          { text: { vi: 'Không chuyển dịch', en: 'No shift' }, isCorrect: false },
          { text: { vi: 'Hằng số Kc tăng gấp đôi', en: 'Kc doubles' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Khi tăng nhiệt độ, cân bằng chuyển dịch theo chiều thu nhiệt — tức là chiều nghịch đối với phản ứng tỏa nhiệt.',
          en: 'Adding heat shifts equilibrium toward the endothermic (reverse) reaction.',
        },
      },
      {
        id: 'z3_04_q3',
        question: {
          vi: 'Yếu tố nào sau đây KHÔNG làm chuyển dịch cân bằng hóa học?',
          en: 'Which factor does NOT shift the position of a chemical equilibrium?',
        },
        hint: {
          vi: 'Yếu tố làm tăng tốc độ chiều thuận và chiều nghịch như nhau.',
          en: 'It accelerates both forward and reverse rates equally.',
        },
        options: [
          { text: { vi: 'Thay đổi nồng độ chất phản ứng', en: 'Changing reactant concentration' }, isCorrect: false },
          { text: { vi: 'Thay đổi nhiệt độ', en: 'Changing temperature' }, isCorrect: false },
          { text: { vi: 'Thêm chất xúc tác (Catalyst)', en: 'Adding a catalyst' }, isCorrect: true },
          { text: { vi: 'Thay đổi áp suất (với hệ lệch mol khí)', en: 'Changing pressure (unequal gas moles)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Chất xúc tác chỉ giúp hệ đạt trạng thái cân bằng nhanh hơn chứ không làm chuyển dịch vị trí cân bằng.',
          en: 'A catalyst lowers activation energy for both directions equally, speeding equilibration without shifting it.',
        },
      },
    ],
  },

  'S-Z3-BOSS': {
    concept: {
      vi: '👑 TRẬN BOSS VÙNG 3 (Tổng hợp THPT 10–11): Sulfuric acid đặc nóng, Nitric acid, Halogen, Cân bằng hóa học & Động lực học Newton. Đánh bại Đại Sứ Lượng Tử!',
      en: '👑 ZONE 3 BOSS BATTLE (Grades 10–11): Conc. H₂SO₄, HNO₃, Halogens, Chemical Equilibrium & Newton’s Mechanics. Defeat the Quantum & Mechanics Envoy!',
    },
    labRoute: '/lab-3d?preset=cu_hno3_conc',
    labLabel: { vi: 'Xem Lab Cu + HNO₃ 3D', en: 'Watch 3D Cu + HNO₃ Lab' },
    questions: [
      {
        id: 'z3_b_q1',
        question: {
          vi: 'Khi cho Copper (Cu) tác dụng với Sulfuric acid (H₂SO₄) đặc nóng, khí nào thoát ra?',
          en: 'What gas evolves when Copper (Cu) reacts with hot concentrated Sulfuric acid (H₂SO₄)?',
        },
        hint: {
          vi: 'Khí mùi hắc, là sản phẩm khử của S⁺⁶.',
          en: 'A pungent gas formed by reduction of S⁺⁶.',
        },
        options: [
          { text: { vi: 'H₂', en: 'H₂' }, isCorrect: false },
          { text: { vi: 'SO₂', en: 'SO₂' }, isCorrect: true },
          { text: { vi: 'O₂', en: 'O₂' }, isCorrect: false },
          { text: { vi: 'H₂S', en: 'H₂S' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Cu + 2H₂SO₄(đặc) —t°→ CuSO₄ + SO₂↑ + 2H₂O.',
          en: 'Cu + 2H₂SO₄(conc.) —Δ→ CuSO₄ + SO₂↑ + 2H₂O.',
        },
      },
      {
        id: 'z3_b_q2',
        question: {
          vi: 'Cho Copper (Cu) vào dung dịch Nitric acid (HNO₃) đặc, khí nào thoát ra có màu nâu đỏ rất đặc trưng?',
          en: 'Adding Copper (Cu) to concentrated Nitric acid (HNO₃) releases which distinctive reddish-brown gas?',
        },
        hint: {
          vi: 'Nitrogen dioxide có công thức là gì?',
          en: 'What is the formula of nitrogen dioxide?',
        },
        options: [
          { text: { vi: 'NO₂', en: 'NO₂' }, isCorrect: true },
          { text: { vi: 'NO', en: 'NO' }, isCorrect: false },
          { text: { vi: 'N₂O', en: 'N₂O' }, isCorrect: false },
          { text: { vi: 'NH₃', en: 'NH₃' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Cu + 4HNO₃(đặc) → Cu(NO₃)₂ + 2NO₂↑ (nâu đỏ) + 2H₂O.',
          en: 'Cu + 4HNO₃(conc.) → Cu(NO₃)₂ + 2NO₂↑ (red-brown) + 2H₂O.',
        },
      },
      {
        id: 'z3_b_q3',
        question: {
          vi: 'Nhỏ nước Bromine (Br₂) vào dung dịch Phenol (C₆H₅OH) thấy hiện tượng đặc trưng nào?',
          en: 'Adding Bromine water (Br₂) to aqueous Phenol (C₆H₅OH) produces what signature result?',
        },
        hint: {
          vi: 'Phản ứng thế vào 3 vị trí ortho và para tạo 2,4,6-tribromophenol.',
          en: 'Substitution at ortho/para positions yields 2,4,6-tribromophenol.',
        },
        options: [
          { text: { vi: 'Mất màu nước Bromine và xuất hiện kết tủa trắng', en: 'Bromine water decolorizes with a white precipitate' }, isCorrect: true },
          { text: { vi: 'Tạo gương bạc sáng bóng', en: 'Forms a shiny silver mirror' }, isCorrect: false },
          { text: { vi: 'Dung dịch hóa xanh lam thẫm', en: 'Turns deep royal blue' }, isCorrect: false },
          { text: { vi: 'Không có phản ứng ở nhiệt độ thường', en: 'No reaction at room temperature' }, isCorrect: false },
        ],
        explanation: {
          vi: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ (trắng) + 3HBr.',
          en: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ (white) + 3HBr.',
        },
      },
      {
        id: 'z3_b_q4',
        question: {
          vi: 'Khi rót H₂SO₄ đặc vào cốc đường mía (saccharose C₁₂H₂₂O₁₁), đường nhanh chóng hóa đen phồng cao thành cột xốp là nhờ tính chất nào của H₂SO₄ đặc?',
          en: 'Pouring concentrated H₂SO₄ onto sucrose creates a rising black carbon column primarily due to which property?',
        },
        hint: {
          vi: 'H₂SO₄ đặc rút các nguyên tố H và O theo tỉ lệ của nước ra khỏi phân tử đường.',
          en: 'Conc. H₂SO₄ strips H and O in a 2:1 water ratio from carbohydrate molecules.',
        },
        options: [
          { text: { vi: 'Tính háo nước mạnh (than hóa) và tính oxi hóa mạnh', en: 'Powerful dehydrating (charring) and oxidizing ability' }, isCorrect: true },
          { text: { vi: 'Tính khử cực mạnh', en: 'Strong reducing ability' }, isCorrect: false },
          { text: { vi: 'Tính base mạnh', en: 'Strong basicity' }, isCorrect: false },
          { text: { vi: 'Khả năng đông đặc đường', en: 'Freezing the sugar crystals' }, isCorrect: false },
        ],
        explanation: {
          vi: 'H₂SO₄ đặc hút nước biến C₁₂H₂₂O₁₁ thành 12C + 11H₂O, sau đó oxi hóa một phần C tạo CO₂ và SO₂ đẩy khối carbon trào lên.',
          en: 'Conc. H₂SO₄ dehydrates sucrose to carbon + steam, then oxidizes some carbon into CO₂/SO₂ gases that foam the column upward.',
        },
      },
    ],
  },

  // ===================== ZONE 4 (GRADE 12 & NATIONAL EXAM) =====================
  'S-Z4-01': {
    concept: {
      vi: 'Trong pin điện hóa Galvani (Zn – Cu): Zinc đóng vai trò Anode (cực âm, bị oxi hóa: Zn → Zn²⁺ + 2e); Copper đóng vai trò Cathode (cực dương, nơi ion Cu²⁺ bị khử: Cu²⁺ + 2e → Cu). Suất điện động chuẩn: E°(pin) = E°(cathode) − E°(anode).',
      en: 'In a Zn–Cu Galvanic (Daniell) cell: Zinc is the Anode (−, oxidized: Zn → Zn²⁺ + 2e); Copper is the Cathode (+, reduction: Cu²⁺ + 2e → Cu). Standard EMF: E°(cell) = E°(cathode) − E°(anode).',
    },
    labRoute: '/lab-3d?preset=electrolysis_cuso4_preset',
    labLabel: { vi: 'Mở Lab Điện Hóa 3D', en: 'Open 3D Electrochemistry Lab' },
    questions: [
      {
        id: 'z4_01_q1',
        question: {
          vi: 'Biết E°(Zn²⁺/Zn) = −0,76 V và E°(Cu²⁺/Cu) = +0,34 V. Suất điện động chuẩn của pin điện hóa Zn–Cu là bao nhiêu?',
          en: 'Given E°(Zn²⁺/Zn) = −0.76 V and E°(Cu²⁺/Cu) = +0.34 V, what is the standard EMF of a Zn–Cu cell?',
        },
        hint: {
          vi: 'E°(pin) = E°(cathode) − E°(anode).',
          en: 'E°(cell) = E°(cathode) − E°(anode).',
        },
        options: [
          { text: { vi: '0,42 V', en: '0.42 V' }, isCorrect: false },
          { text: { vi: '1,10 V', en: '1.10 V' }, isCorrect: true },
          { text: { vi: '−1,10 V', en: '−1.10 V' }, isCorrect: false },
          { text: { vi: '0,76 V', en: '0.76 V' }, isCorrect: false },
        ],
        explanation: {
          vi: 'E°(pin) = E°(cathode) − E°(anode) = 0,34 − (−0,76) = 1,10 V.',
          en: 'E°(cell) = E°(cathode) − E°(anode) = +0.34 − (−0.76) = 1.10 V.',
        },
      },
      {
        id: 'z4_01_q2',
        question: {
          vi: 'Trong pin Galvani Zn – Cu, cực nào là Anode (cực âm) và xảy ra quá trình gì?',
          en: 'In a Zn–Cu Galvanic cell, which electrode is the Anode (−) and what reaction occurs there?',
        },
        hint: {
          vi: 'Kim loại có thế điện cực chuẩn âm hơn sẽ nhường electron (bị oxi hóa) tại Anode.',
          en: 'The more reactive metal with lower E° loses electrons (oxidation) at the Anode.',
        },
        options: [
          { text: { vi: 'Thanh Zn là Anode (−): xảy ra quá trình oxi hóa Zn → Zn²⁺ + 2e', en: 'Zn is Anode (−): oxidation Zn → Zn²⁺ + 2e' }, isCorrect: true },
          { text: { vi: 'Thanh Cu là Anode (−): xảy ra quá trình khử Cu²⁺ + 2e → Cu', en: 'Cu is Anode (−): reduction Cu²⁺ + 2e → Cu' }, isCorrect: false },
          { text: { vi: 'Thanh Zn là Cathode (+): xảy ra quá trình khử', en: 'Zn is Cathode (+): reduction occurs' }, isCorrect: false },
          { text: { vi: 'Không có electron di chuyển ở mạch ngoài', en: 'No electrons flow through the external circuit' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Luôn nhớ quy tắc: Tại Anode luôn xảy ra oxi hóa, tại Cathode luôn xảy ra khử. Trong pin Zn–Cu: Zn là Anode (−) bị oxi hóa, Cu là Cathode (+).',
          en: 'Always remember "An Ox, Red Cat": Oxidation occurs at the Anode (Zn, −) and Reduction at the Cathode (Cu, +).',
        },
      },
      {
        id: 'z4_01_q3',
        question: {
          vi: 'Để bảo vệ vỏ tàu biển bằng thép khỏi bị ăn mòn điện hóa, người ta gắn các tấm kim loại nào vào phần chìm dưới nước (phương pháp anode hy sinh)?',
          en: 'To protect steel ship hulls from galvanic corrosion (sacrificial anode protection), which metal plates are attached underwater?',
        },
        hint: {
          vi: 'Cần kim loại hoạt động hóa học mạnh hơn Iron (Fe) để nó làm Anode bị ăn mòn thay cho thép.',
          en: 'Choose a metal more reactive than Iron (Fe) so it oxidizes sacrificially as the Anode.',
        },
        options: [
          { text: { vi: 'Zinc (Zn)', en: 'Zinc (Zn)' }, isCorrect: true },
          { text: { vi: 'Copper (Cu)', en: 'Copper (Cu)' }, isCorrect: false },
          { text: { vi: 'Silver (Ag)', en: 'Silver (Ag)' }, isCorrect: false },
          { text: { vi: 'Lead (Pb)', en: 'Lead (Pb)' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Zinc (Zn) có thế điện cực âm hơn Iron (Fe), nên Zn đóng vai trò Anode hy sinh bị oxi hóa trước, bảo vệ vỏ tàu thép (Cathode).',
          en: 'Zinc has a more negative potential than iron, acting as a sacrificial Anode that corrodes first to protect the steel Cathode.',
        },
      },
    ],
  },

  'S-Z4-02': {
    concept: {
      vi: 'Định luật phóng xạ: Sau mỗi chu kì bán rã T, số hạt nhân phóng xạ còn lại giảm một nửa: N(t) = N₀ · 2^(−t/T). Độ phóng xạ H = λ·N với λ = ln(2)/T.',
      en: 'Radioactive Decay Law: After each half-life T, the remaining undecayed nuclei halve: N(t) = N₀ · 2^(−t/T). Activity H = λ·N where λ = ln(2)/T.',
    },
    labRoute: '/practice?tab=physics',
    labLabel: { vi: 'Mở Mô Phỏng Vật Lý', en: 'Open Physics Simulator' },
    questions: [
      {
        id: 'z4_02_q1',
        question: {
          vi: 'Một mẫu chất phóng xạ có chu kì bán rã T = 10 ngày. Sau 20 ngày, phần trăm số hạt nhân còn lại chưa bị phân rã là bao nhiêu?',
          en: 'A radioactive isotope has a half-life T = 10 days. After 20 days, what percentage of nuclei remain undecayed?',
        },
        hint: {
          vi: '20 ngày = 2 chu kì bán rã → (1/2)².',
          en: '20 days equals 2 half-lives → (1/2)².',
        },
        options: [
          { text: { vi: '50%', en: '50%' }, isCorrect: false },
          { text: { vi: '25%', en: '25%' }, isCorrect: true },
          { text: { vi: '12,5%', en: '12.5%' }, isCorrect: false },
          { text: { vi: '0%', en: '0%' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Sau 2 chu kì bán rã, tỉ lệ còn lại là (1/2)² = 1/4 = 25%.',
          en: 'After 2 half-lives, remaining fraction is (1/2)² = 1/4 = 25%.',
        },
      },
      {
        id: 'z4_02_q2',
        question: {
          vi: 'Hạt nhân phóng xạ phát ra tia alpha (α) thực chất là phóng ra hạt nhân của nguyên tử nào?',
          en: 'An alpha particle (α) emitted during radioactive decay is identical to the nucleus of which atom?',
        },
        hint: {
          vi: 'Gồm 2 proton và 2 neutron (Z = 2, A = 4).',
          en: 'Composed of 2 protons and 2 neutrons (Z = 2, A = 4).',
        },
        options: [
          { text: { vi: 'Helium (⁴₂He)', en: 'Helium-4 (⁴₂He)' }, isCorrect: true },
          { text: { vi: 'Hydrogen (¹₁H)', en: 'Hydrogen (¹₁H)' }, isCorrect: false },
          { text: { vi: 'Carbon (¹²₆C)', en: 'Carbon-12 (¹²₆C)' }, isCorrect: false },
          { text: { vi: 'Electron tự do', en: 'Free electron' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Tia α là dòng hạt nhân Helium-4 (⁴₂He) mang điện tích +2e.',
          en: 'Alpha radiation consists of Helium-4 nuclei (⁴₂He) with +2e charge.',
        },
      },
      {
        id: 'z4_02_q3',
        question: {
          vi: 'Nếu tăng nhiệt độ hoặc áp suất lên mẫu chất phóng xạ, chu kì bán rã T của đồng vị đó thay đổi như thế nào?',
          en: 'If you heat or compress a radioactive sample, how does its half-life T change?',
        },
        hint: {
          vi: 'Phóng xạ là quá trình tự phát bên trong hạt nhân.',
          en: 'Nuclear decay is an intrinsic nuclear process unaffected by chemical/thermal conditions.',
        },
        options: [
          { text: { vi: 'Hoàn toàn không thay đổi', en: 'Remains completely unchanged' }, isCorrect: true },
          { text: { vi: 'Giảm nhanh khi nóng hơn', en: 'Decreases when heated' }, isCorrect: false },
          { text: { vi: 'Tăng gấp đôi', en: 'Doubles' }, isCorrect: false },
          { text: { vi: 'Ngừng phóng xạ', en: 'Decay stops' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Chu kì bán rã T là hằng số đặc trưng của mỗi đồng vị phóng xạ, không phụ thuộc vào nhiệt độ, áp suất hay liên kết hóa học.',
          en: 'Half-life T depends solely on nuclear structure and is unaffected by external temperature or pressure.',
        },
      },
    ],
  },

  'S-Z4-03': {
    concept: {
      vi: 'Cơ chế di truyền phân tử: DNA → (phiên mã) → mRNA → (dịch mã) → Protein. Trên mRNA, bộ ba mở đầu là 5’-AUG-3’ (mã hóa Methionine ở sinh vật nhân thực), 3 bộ ba kết thúc là UAA, UAG, UGA.',
      en: 'Central Dogma of Molecular Biology: DNA → (transcription) → mRNA → (translation) → Protein. Start codon is 5’-AUG-3’ (Methionine in eukaryotes); stop codons are UAA, UAG, UGA.',
    },
    labRoute: '/practice?tab=biology',
    labLabel: { vi: 'Mở Mô Phỏng Sinh Học', en: 'Open Biology Simulator' },
    questions: [
      {
        id: 'z4_03_q1',
        question: {
          vi: 'Bộ ba nào trên mRNA đóng vai trò là mã mở đầu (Start codon)?',
          en: 'Which mRNA triplet serves as the universal Start codon?',
        },
        hint: {
          vi: 'Mã hóa amino acid Methionine ở sinh vật nhân thực.',
          en: 'Encodes Methionine in eukaryotes.',
        },
        options: [
          { text: { vi: 'UAA', en: 'UAA' }, isCorrect: false },
          { text: { vi: 'AUG', en: 'AUG' }, isCorrect: true },
          { text: { vi: 'UGA', en: 'UGA' }, isCorrect: false },
          { text: { vi: 'UAG', en: 'UAG' }, isCorrect: false },
        ],
        explanation: {
          vi: '5’-AUG-3’ là bộ ba mở đầu quá trình dịch mã tổng hợp chuỗi polypeptide.',
          en: '5’-AUG-3’ initiates polypeptide translation on the ribosome.',
        },
      },
      {
        id: 'z4_03_q2',
        question: {
          vi: 'Một mạch khuôn DNA có trình tự 3’-TAC-GGA-5’. Trình tự mRNA tương ứng được phiên mã theo nguyên tắc bổ sung là:',
          en: 'A DNA template strand reads 3’-TAC-GGA-5’. What is the complementary transcribed mRNA sequence?',
        },
        hint: {
          vi: 'Trong phiên mã tạo mRNA: A↔U, T↔A, G↔C, C↔G.',
          en: 'Transcription base-pairing: A→U, T→A, G→C, C→G.',
        },
        options: [
          { text: { vi: '5’-AUG-CCU-3’', en: '5’-AUG-CCU-3’' }, isCorrect: true },
          { text: { vi: '5’-ATG-CCT-3’', en: '5’-ATG-CCT-3’' }, isCorrect: false },
          { text: { vi: '5’-UAC-GGA-3’', en: '5’-UAC-GGA-3’' }, isCorrect: false },
          { text: { vi: '5’-AUG-CCA-3’', en: '5’-AUG-CCA-3’' }, isCorrect: false },
        ],
        explanation: {
          vi: '3’-T-A-C-G-G-A-5’ phiên mã bổ sung thành 5’-A-U-G-C-C-U-3’ (RNA dùng U thay vì T).',
          en: '3’-TAC-GGA-5’ transcribes to 5’-AUG-CCU-3’ (RNA uses Uracil instead of Thymine).',
        },
      },
      {
        id: 'z4_03_q3',
        question: {
          vi: 'Trong 64 bộ ba mã di truyền (4³), có bao nhiêu bộ ba mã hóa cho các amino acid (không tính 3 bộ ba kết thúc)?',
          en: 'Out of 64 genetic codons (4³), how many actually encode amino acids (excluding the 3 stop codons)?',
        },
        hint: {
          vi: 'Trừ đi UAA, UAG và UGA.',
          en: 'Subtract UAA, UAG, and UGA from 64.',
        },
        options: [
          { text: { vi: '64', en: '64' }, isCorrect: false },
          { text: { vi: '61', en: '61' }, isCorrect: true },
          { text: { vi: '60', en: '60' }, isCorrect: false },
          { text: { vi: '20', en: '20' }, isCorrect: false },
        ],
        explanation: {
          vi: '64 − 3 bộ ba kết thúc (UAA, UAG, UGA) = 61 bộ ba mã hóa cho 20 loại amino acid.',
          en: '64 minus 3 stop codons (UAA, UAG, UGA) leaves 61 amino-acid-coding codons.',
        },
      },
    ],
  },

  'S-Z4-BOSS': {
    concept: {
      vi: '👑 BOSS CUỐI — CHÚA TỂ KHÔNG THỜI GIAN (Tổng hợp KHTN 6–12 & Ôn Thi Quốc Gia): Điện phân Faraday (Cathode/Anode), Phức chất, Tráng bạc Glucose & Sinh học phân tử. Hạ gục Boss cuối để rinh Cúp Vinh Danh!',
      en: '👑 FINAL BOSS — LORD OF SPACETIME (Grades 6–12 Grand Challenge): Faraday Electrolysis (Cathode/Anode), Coordination Complexes, Silver Mirror & Molecular Biology. Defeat the Final Boss to claim the Grand Trophy!',
    },
    labRoute: '/lab-3d?preset=electrolysis_cuso4_preset',
    labLabel: { vi: 'Mở Phòng Lab 3D 4K', en: 'Enter 4K 3D Lab' },
    questions: [
      {
        id: 'z4_b_q1',
        question: {
          vi: 'Điện phân dung dịch CuSO₄ với dòng điện không đổi I = 1,93 A trong 1000 giây (F = 96.500 C/mol, Cu = 64). Khối lượng Copper bám ở Cathode (−) là bao nhiêu?',
          en: 'Electrolyzing CuSO₄ solution at I = 1.93 A for 1000 s (F = 96,500 C/mol, Cu = 64): what mass of Copper plates onto the Cathode (−)?',
        },
        hint: {
          vi: 'm = (A·I·t) / (n·F) với n = 2 cho bán phản ứng Cu²⁺ + 2e → Cu.',
          en: 'Use Faraday’s law m = (A·I·t) / (n·F) with n = 2 for Cu²⁺ + 2e → Cu.',
        },
        options: [
          { text: { vi: '0,64 g', en: '0.64 g' }, isCorrect: true },
          { text: { vi: '1,28 g', en: '1.28 g' }, isCorrect: false },
          { text: { vi: '0,32 g', en: '0.32 g' }, isCorrect: false },
          { text: { vi: '6,40 g', en: '6.40 g' }, isCorrect: false },
        ],
        explanation: {
          vi: 'm = (64 × 1,93 × 1000) / (2 × 96500) = 0,64 g đồng đỏ bám trên Cathode (−).',
          en: 'm = (64 × 1.93 × 1000) / (2 × 96,500) = 0.64 g of copper plated onto the Cathode (−).',
        },
      },
      {
        id: 'z4_b_q2',
        question: {
          vi: 'Khi điện phân dung dịch NaCl bão hòa có màng ngăn xốp với điện cực trơ, tại Anode (+) và Cathode (−) lần lượt thu được khí nào?',
          en: 'In diaphragm electrolysis of saturated NaCl brine with inert electrodes, which gases evolve at the Anode (+) and Cathode (−) respectively?',
        },
        hint: {
          vi: 'Anode (+) oxi hóa 2Cl⁻ → Cl₂↑ + 2e; Cathode (−) khử 2H₂O + 2e → H₂↑ + 2OH⁻.',
          en: 'Anode (+) oxidizes Cl⁻ to Cl₂; Cathode (−) reduces H₂O to H₂ + OH⁻.',
        },
        options: [
          { text: { vi: 'Anode (+): Cl₂↑  |  Cathode (−): H₂↑', en: 'Anode (+): Cl₂↑  |  Cathode (−): H₂↑' }, isCorrect: true },
          { text: { vi: 'Anode (+): H₂↑  |  Cathode (−): Cl₂↑', en: 'Anode (+): H₂↑  |  Cathode (−): Cl₂↑' }, isCorrect: false },
          { text: { vi: 'Anode (+): O₂↑  |  Cathode (−): Na', en: 'Anode (+): O₂↑  |  Cathode (−): Na' }, isCorrect: false },
          { text: { vi: 'Cả hai cực đều thoát O₂↑', en: 'Both electrodes evolve O₂↑' }, isCorrect: false },
        ],
        explanation: {
          vi: '2NaCl + 2H₂O —đpdd cmn→ 2NaOH + Cl₂↑ (Anode +) + H₂↑ (Cathode −).',
          en: '2NaCl + 2H₂O —diaphragm electrolysis→ 2NaOH + Cl₂↑ (Anode +) + H₂↑ (Cathode −).',
        },
      },
      {
        id: 'z4_b_q3',
        question: {
          vi: 'Khi nhỏ dung dịch KSCN vào dung dịch FeCl₃ loãng, dung dịch chuyển sang màu đỏ máu đặc trưng là do tạo thành phức chất nào?',
          en: 'Adding KSCN to dilute FeCl₃ turns the solution vivid blood-red due to forming which coordination complex?',
        },
        hint: {
          vi: 'Phối tử SCN⁻ thế chỗ 1 phân tử H₂O trong phức aqua [Fe(H₂O)₆]³⁺.',
          en: 'One SCN⁻ ligand substitutes for an H₂O molecule in [Fe(H₂O)₆]³⁺.',
        },
        options: [
          { text: { vi: '[Fe(SCN)(H₂O)₅]²⁺', en: '[Fe(SCN)(H₂O)₅]²⁺' }, isCorrect: true },
          { text: { vi: '[Cu(NH₃)₄]²⁺', en: '[Cu(NH₃)₄]²⁺' }, isCorrect: false },
          { text: { vi: '[Ag(NH₃)₂]⁺', en: '[Ag(NH₃)₂]⁺' }, isCorrect: false },
          { text: { vi: 'Fe(OH)₃↓', en: 'Fe(OH)₃↓' }, isCorrect: false },
        ],
        explanation: {
          vi: '[Fe(H₂O)₆]³⁺ + SCN⁻ ⇌ [Fe(SCN)(H₂O)₅]²⁺ (màu đỏ máu) + H₂O — phản ứng siêu nhạy nhận biết Fe³⁺.',
          en: '[Fe(H₂O)₆]³⁺ + SCN⁻ ⇌ [Fe(SCN)(H₂O)₅]²⁺ (blood-red) + H₂O — ultrasensitive Fe³⁺ test.',
        },
      },
      {
        id: 'z4_b_q4',
        question: {
          vi: 'Cặp carbohydrate nào sau đây ĐỀU tham gia phản ứng tráng bạc với thuốc thử Tollens [Ag(NH₃)₂]OH?',
          en: 'Which pair of carbohydrates BOTH give a positive Silver Mirror test with Tollens’ reagent [Ag(NH₃)₂]OH?',
        },
        hint: {
          vi: 'Saccharose và tinh bột không tráng bạc; Fructose tự đồng phân hóa thành Glucose trong môi trường kiềm.',
          en: 'Sucrose and starch do not react; Fructose isomerizes to Glucose under alkaline Tollens conditions.',
        },
        options: [
          { text: { vi: 'Glucose và Fructose', en: 'Glucose and Fructose' }, isCorrect: true },
          { text: { vi: 'Saccharose và Tinh bột', en: 'Sucrose and Starch' }, isCorrect: false },
          { text: { vi: 'Glucose và Cellulose', en: 'Glucose and Cellulose' }, isCorrect: false },
          { text: { vi: 'Saccharose và Fructose', en: 'Sucrose and Fructose' }, isCorrect: false },
        ],
        explanation: {
          vi: 'Cả Glucose và Fructose đều cho phản ứng tráng bạc (Fructose chuyển thành Glucose trong môi trường kiềm NH₃).',
          en: 'Both Glucose and Fructose reduce Tollens’ reagent (Fructose tautomerizes to Glucose in alkaline NH₃).',
        },
      },
    ],
  },
};
