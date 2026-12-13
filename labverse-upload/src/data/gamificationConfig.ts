// src/data/gamificationConfig.ts
// Configuration, formulas, simulated level curve, badges, rewards, and Leitner intervals

import { BadgeDefinition, UnlockRewardItem, StarRating } from '../types/gamification';

export interface LevelThreshold {
  level: number;
  xpRequired: number; // Cumulative XP needed to reach this level
  approxStagesNeeded: number;
  title_vi: string;
}

// Default Level Curve Simulation Table
export const LEVEL_PROGRESSION_TABLE: LevelThreshold[] = [
  { level: 1,  xpRequired: 0,     approxStagesNeeded: 0,  title_vi: 'Tập Sự Khoa Học' },
  { level: 2,  xpRequired: 120,   approxStagesNeeded: 1,  title_vi: 'Người Quan Sát' },
  { level: 3,  xpRequired: 280,   approxStagesNeeded: 2,  title_vi: 'Trợ Tá Phòng Thí Nghiệm' },
  { level: 4,  xpRequired: 500,   approxStagesNeeded: 4,  title_vi: 'Kỹ Thuật Viên Sơ Cấp' },
  { level: 5,  xpRequired: 800,   approxStagesNeeded: 6,  title_vi: 'Nhà Thực Nghiệm Trẻ' },
  { level: 6,  xpRequired: 1200,  approxStagesNeeded: 9,  title_vi: 'Nhà Thám Hiểm Tự Nhiên' },
  { level: 7,  xpRequired: 1750,  approxStagesNeeded: 13, title_vi: 'Chuyên Viên Phân Tích' },
  { level: 8,  xpRequired: 2450,  approxStagesNeeded: 17, title_vi: 'Thạc Sĩ Phòng Lab' },
  { level: 9,  xpRequired: 3350,  approxStagesNeeded: 23, title_vi: 'Nhà Nghiên Cứu Cao Cấp' },
  { level: 10, xpRequired: 4500,  approxStagesNeeded: 30, title_vi: 'Bậc Thầy Khoa Học Tự Nhiên' },
  { level: 11, xpRequired: 5900,  approxStagesNeeded: 38, title_vi: 'Nhà Khoa Học Xuất Chúng' },
  { level: 12, xpRequired: 7600,  approxStagesNeeded: 47, title_vi: 'Viện Sĩ Hàn Lâm' },
  { level: 13, xpRequired: 9700,  approxStagesNeeded: 58, title_vi: 'Đại Sứ STEM Toàn Năng' },
  { level: 14, xpRequired: 12300, approxStagesNeeded: 70, title_vi: 'Huyền Thoại Khoa Học' },
  { level: 15, xpRequired: 15500, approxStagesNeeded: 85, title_vi: 'Kỷ Nguyên Mới Nobel' },
];

// Spaced repetition Leitner interval config (in days)
export const LEITNER_INTERVAL_DAYS: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1,   // Review tomorrow
  2: 3,   // Review after 3 days
  3: 7,   // Review after 1 week
  4: 14,  // Review after 2 weeks
  5: 30,  // Review after 1 month
};

// Gamification Calculation Engine functions
export const gamificationEngine = {
  /**
   * Determine star rating based on score percentage and hints used
   */
  calculateStars(scorePercent: number, hintsUsed: number): StarRating {
    if (scorePercent >= 90 && hintsUsed <= 1) return 3;
    if (scorePercent >= 70) return 2;
    return 1; // Completed the stage
  },

  /**
   * Calculate combo multiplier
   */
  getComboMultiplier(consecutiveCorrect: number): number {
    if (consecutiveCorrect >= 8) return 1.3;
    if (consecutiveCorrect >= 5) return 1.2;
    if (consecutiveCorrect >= 3) return 1.1;
    return 1.0;
  },

  /**
   * Calculate final stage XP
   */
  calculateStageXP(baseXP: number, stars: StarRating, comboMultiplier: number): number {
    const starMultiplier = 0.6 + 0.2 * stars; // 1 star: 0.8, 2 stars: 1.0, 3 stars: 1.2
    const safeCombo = Math.min(1.5, Math.max(1.0, comboMultiplier));
    return Math.round(baseXP * starMultiplier * safeCombo);
  },

  /**
   * Get user level and progress percentage from total accumulated XP
   */
  getLevelInfo(totalXP: number): {
    currentLevel: number;
    currentLevelTitle: string;
    xpIntoCurrentLevel: number;
    xpNeededForNextLevel: number;
    progressPercent: number;
  } {
    let currentLevel = 1;
    let title = LEVEL_PROGRESSION_TABLE[0].title_vi;

    for (let i = LEVEL_PROGRESSION_TABLE.length - 1; i >= 0; i--) {
      if (totalXP >= LEVEL_PROGRESSION_TABLE[i].xpRequired) {
        currentLevel = LEVEL_PROGRESSION_TABLE[i].level;
        title = LEVEL_PROGRESSION_TABLE[i].title_vi;
        break;
      }
    }

    const currentThreshold = LEVEL_PROGRESSION_TABLE.find(t => t.level === currentLevel)?.xpRequired || 0;
    const nextThresholdItem = LEVEL_PROGRESSION_TABLE.find(t => t.level === currentLevel + 1);

    if (!nextThresholdItem) {
      // Max level reached
      return {
        currentLevel,
        currentLevelTitle: title,
        xpIntoCurrentLevel: totalXP - currentThreshold,
        xpNeededForNextLevel: 1000,
        progressPercent: 100,
      };
    }

    const xpIntoCurrentLevel = totalXP - currentThreshold;
    const xpSpan = nextThresholdItem.xpRequired - currentThreshold;
    const progressPercent = Math.min(100, Math.max(0, Math.round((xpIntoCurrentLevel / xpSpan) * 100)));

    return {
      currentLevel,
      currentLevelTitle: title,
      xpIntoCurrentLevel,
      xpNeededForNextLevel: xpSpan,
      progressPercent,
    };
  },
};

// 16 Badges definition
export const BADGES_CATALOG: BadgeDefinition[] = [
  {
    id: 'badge_novice_alchemist',
    name: 'Nhà Giả Kim Tập Sự',
    description: 'Thực hiện thành công 3 thí nghiệm đổi màu đầu tiên.',
    rarity: 'common',
    iconName: 'FlaskConical',
    requirementDescription: 'Hoàn thành 3 bài lab Hóa học bất kỳ.',
  },
  {
    id: 'badge_acid_base_master',
    name: 'Bậc Thầy Acid – Base',
    description: 'Nắm vững thang pH và đổi màu chỉ thị mà không sai câu hỏi nào.',
    rarity: 'rare',
    iconName: 'Droplets',
    requirementDescription: 'Đạt 3 sao ở bài Chuẩn độ và Thang pH.',
  },
  {
    id: 'badge_electric_lord',
    name: 'Chúa Tể Điện Học',
    description: 'Lắp ráp chuẩn xác mạch nối tiếp và song song mà không cháy cầu chì.',
    rarity: 'rare',
    iconName: 'Zap',
    requirementDescription: 'Vượt qua Lab Mạch điện lớp 8 và 9.',
  },
  {
    id: 'badge_element_detective',
    name: 'Thám Tử Nguyên Tố',
    description: 'Đoán đúng 10 nguyên tố trong chế độ Gợi ý tăng dần với số manh mối tối thiểu.',
    rarity: 'epic',
    iconName: 'Search',
    requirementDescription: 'Chế độ Đoán nguyên tố đạt trên 500 điểm.',
  },
  {
    id: 'badge_mendel_sower',
    name: 'Người Gieo Hạt Mendel',
    description: 'Lai tạo 100 cá thể đậu Hà Lan và kiểm chứng tỉ lệ 3:1 và 9:3:3:1.',
    rarity: 'rare',
    iconName: 'Sprout',
    requirementDescription: 'Hoàn thành bài thực hành Lai di truyền Mendel.',
  },
  {
    id: 'badge_photosynthesis_expert',
    name: 'Nhà Quang Hợp Học',
    description: 'Điều chỉnh cường độ sáng và CO₂ đạt đỉnh hiệu suất quang hợp.',
    rarity: 'common',
    iconName: 'Sun',
    requirementDescription: 'Hoàn thành Lab Quang hợp lớp 7 & 10.',
  },
  {
    id: 'badge_halogen_hunter',
    name: 'Thợ Săn Halogen',
    description: 'Cho Cl₂ đẩy Br₂ và Br₂ đẩy I₂ ra khỏi muối thành công.',
    rarity: 'rare',
    iconName: 'Flame',
    requirementDescription: 'Hoàn thành chuỗi phản ứng thế Halogen Cấp 2.',
  },
  {
    id: 'badge_ptable_speedster',
    name: 'Kỷ Lục Gia Tuần Hoàn',
    description: 'Kéo thả 20 nguyên tố đầu tiên vào đúng ô trong dưới 60 giây.',
    rarity: 'epic',
    iconName: 'Timer',
    requirementDescription: 'Đua thời gian Bảng tuần hoàn mức 1 đạt < 60s.',
  },
  {
    id: 'badge_friction_breaker',
    name: 'Kẻ Phá Hủy Ma Sát',
    description: 'Khảo sát góc nghiêng và hệ số ma sát trượt chính xác đến 2 chữ số thập phân.',
    rarity: 'rare',
    iconName: 'Activity',
    requirementDescription: 'Hoàn thành Lab Mặt phẳng nghiêng lớp 10.',
  },
  {
    id: 'badge_cell_warrior',
    name: 'Chiến Binh Tế Bào',
    description: 'Nhận diện chính xác 4 kì Nguyên phân dưới kính hiển vi ảo.',
    rarity: 'common',
    iconName: 'Shield',
    requirementDescription: 'Đạt điểm tuyệt đối bài phân bào Lớp 10.',
  },
  {
    id: 'badge_battery_crafter',
    name: 'Nhà Chế Tác Pin Điện',
    description: 'Lắp ráp pin điện hóa Zn–Cu tạo ra đúng suất điện động 1.10 V.',
    rarity: 'epic',
    iconName: 'BatteryCharging',
    requirementDescription: 'Hoàn thành Lab Pin điện Lớp 12.',
  },
  {
    id: 'badge_balance_wizard',
    name: 'Phù Thủy Cân Bằng',
    description: 'Cân bằng đúng 10 phương trình hóa học liên tiếp không dùng gợi ý.',
    rarity: 'epic',
    iconName: 'Sparkles',
    requirementDescription: 'Đạt chuỗi combo 10 tại phòng Luyện Cân Bằng.',
  },
  {
    id: 'badge_microscope_eye',
    name: 'Mắt Thần Kính Hiển Vi',
    description: 'Chỉnh đúng tiêu cự vật kính 40x và thị kính 10x quan sát tế bào hành tây.',
    rarity: 'common',
    iconName: 'Eye',
    requirementDescription: 'Hoàn thành Lab Kính hiển vi quang học Lớp 6.',
  },
  {
    id: 'badge_radioactivity_shield',
    name: 'Lá Chắn Hạt Nhân',
    description: 'Mô phỏng chu kì bán rã đồng vị phóng xạ với mẫu 1000 hạt nhân.',
    rarity: 'epic',
    iconName: 'Radio',
    requirementDescription: 'Vượt qua Lab Phóng xạ Lớp 12.',
  },
  {
    id: 'badge_boss_vanquisher',
    name: 'Người Chinh Phục Boss',
    description: 'Hạ gục Boss Cuối Vùng của cả 4 Vùng đất tri thức.',
    rarity: 'legendary',
    iconName: 'Trophy',
    requirementDescription: 'Hoàn thành tất cả 4 trận Boss Vùng 1, 2, 3, 4.',
  },
  {
    id: 'badge_stem_omnimaster',
    name: 'Bậc Thầy KHTN Toàn Năng',
    description: 'Đạt 3 sao tất cả các màn chơi từ Lớp 6 đến Lớp 12.',
    rarity: 'legendary',
    iconName: 'Crown',
    requirementDescription: 'Đạt 100% 3 sao toàn bộ lộ trình học tập.',
  },
];

// 12 Unlockable Rewards (Không khóa nội dung bắt buộc)
export const UNLOCK_REWARDS: UnlockRewardItem[] = [
  {
    id: 'skin_cyber_lab',
    name: 'Không Gian Lab Tương Lai Cyberpunk',
    category: 'lab_theme',
    description: 'Bàn thí nghiệm phát sáng đèn LED neon cyan và tím mộng mơ.',
    thumbnail: 'theme-cyber',
    unlockCondition: 'Vượt qua Vùng 1 (Đạt Cấp 3).',
  },
  {
    id: 'skin_orbital_station',
    name: 'Trạm Vũ Trụ Orbital Zero-G',
    category: 'lab_theme',
    description: 'Phòng thí nghiệm trên quỹ đạo ngắm nhìn Trái Đất từ cửa sổ tròn.',
    thumbnail: 'theme-orbital',
    unlockCondition: 'Đạt Cấp 7 hoặc vượt qua Boss Vùng 2.',
  },
  {
    id: 'skin_oxford_vintage',
    name: 'Phòng Viện Hàn Lâm Cổ Điển',
    category: 'lab_theme',
    description: 'Bàn gỗ sồi cổ kính phong cách phòng lab của Isaac Newton và Faraday.',
    thumbnail: 'theme-vintage',
    unlockCondition: 'Mở khóa khi đạt 5 huy hiệu bất kỳ.',
  },
  {
    id: 'tool_crystal_pipette',
    name: 'Ống Nhỏ Giọt Thủy Tinh Thạch Anh',
    category: 'tool',
    description: 'Dụng cụ lấy hóa chất chính xác đến 0.05 mL với hoạt ảnh phát quang.',
    thumbnail: 'tool-pipette',
    unlockCondition: 'Đạt 3 sao tại màn Thang pH & Chuẩn độ.',
  },
  {
    id: 'tool_quantum_burner',
    name: 'Đèn Khò Lượng Tử Plasma',
    category: 'tool',
    description: 'Ngọn lửa plasma xanh ngọc điều chỉnh nhiệt độ siêu tốc.',
    thumbnail: 'tool-plasma-burner',
    unlockCondition: 'Đạt Cấp 5.',
  },
  {
    id: 'chem_bismuth_crystal',
    name: 'Tinh Thể Bismuth Cầu Vồng',
    category: 'chemical',
    description: 'Mẫu vật kim loại Bismuth nguyên chất óng ánh sắc cầu vồng trong tủ mẫu.',
    thumbnail: 'chem-bismuth',
    unlockCondition: 'Ghép đúng toàn bộ nhóm kim loại chuyển tiếp trong Bảng tuần hoàn.',
  },
  {
    id: 'chem_aerogel',
    name: 'Mẫu Khói Băng Siêu Nhẹ (Aerogel)',
    category: 'chemical',
    description: 'Vật liệu rắn nhẹ nhất thế giới có khả năng cách nhiệt tuyệt đối.',
    thumbnail: 'chem-aerogel',
    unlockCondition: 'Vượt qua bài học Vật liệu và Chuyển thể Lớp 6.',
  },
  {
    id: 'outfit_white_coat_gold',
    name: 'Áo Blouse Viền Vàng Hoàng Gia',
    category: 'avatar',
    description: 'Trang phục trang trọng của các giáo sư viện sĩ viện hàn lâm.',
    thumbnail: 'avatar-royal-blouse',
    unlockCondition: 'Đạt 1500 XP.',
  },
  {
    id: 'outfit_hologram_goggles',
    name: 'Kính Bảo Hộ Hologram AR',
    category: 'avatar',
    description: 'Kính hiển thị thông số phân tử trực tiếp trong tầm mắt.',
    thumbnail: 'avatar-ar-goggles',
    unlockCondition: 'Duy trì chuỗi học tập (Streak) 7 ngày liên tục.',
  },
  {
    id: 'outfit_astronaut_suit',
    name: 'Bộ Đồ Du Hành Không Gian',
    category: 'avatar',
    description: 'Bộ đồ du hành khám phá các vì sao và bầu trời.',
    thumbnail: 'avatar-astronaut',
    unlockCondition: 'Hoàn thành bài Hệ Mặt Trời Lớp 6.',
  },
  {
    id: 'zone_master_trophy',
    name: 'Cúp Vinh Danh Nhà Sáng Tạo',
    category: 'tool',
    description: 'Vật phẩm đặt trang trọng trên bàn lab thể hiện thành tựu vượt trội.',
    thumbnail: 'trophy-master',
    unlockCondition: 'Vượt qua Boss Vùng 4 (Lớp 12).',
  },
  {
    id: 'lab_magnetic_levitator',
    name: 'Đế Đệm Từ Nâng Bình Thí Nghiệm',
    category: 'tool',
    description: 'Bình thí nghiệm lơ lửng giữa không trung nhờ đệm từ trường siêu dẫn.',
    thumbnail: 'tool-maglev',
    unlockCondition: 'Đạt Cấp 10.',
  },
];

