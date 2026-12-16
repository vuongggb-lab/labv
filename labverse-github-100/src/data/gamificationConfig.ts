// src/data/gamificationConfig.ts
// Configuration, formulas, level curve, bilingual badges, unlockable rewards, and Leitner intervals

import { BadgeDefinition, UnlockRewardItem, StarRating } from '../types/gamification';

export interface LevelThreshold {
  level: number;
  xpRequired: number;
  approxStagesNeeded: number;
  title_vi: string;
  title_en: string;
}

export const LEVEL_PROGRESSION_TABLE: LevelThreshold[] = [
  { level: 1,  xpRequired: 0,     approxStagesNeeded: 0,  title_vi: 'Tập Sự Khoa Học',          title_en: 'Science Apprentice' },
  { level: 2,  xpRequired: 120,   approxStagesNeeded: 1,  title_vi: 'Người Quan Sát',           title_en: 'Lab Observer' },
  { level: 3,  xpRequired: 280,   approxStagesNeeded: 2,  title_vi: 'Trợ Tá Phòng Thí Nghiệm',  title_en: 'Lab Assistant' },
  { level: 4,  xpRequired: 500,   approxStagesNeeded: 4,  title_vi: 'Kỹ Thuật Viên Sơ Cấp',     title_en: 'Junior Technician' },
  { level: 5,  xpRequired: 800,   approxStagesNeeded: 6,  title_vi: 'Nhà Thực Nghiệm Trẻ',      title_en: 'Young Experimenter' },
  { level: 6,  xpRequired: 1200,  approxStagesNeeded: 9,  title_vi: 'Nhà Thám Hiểm Tự Nhiên',   title_en: 'Nature Explorer' },
  { level: 7,  xpRequired: 1750,  approxStagesNeeded: 13, title_vi: 'Chuyên Viên Phân Tích',    title_en: 'Analytical Specialist' },
  { level: 8,  xpRequired: 2450,  approxStagesNeeded: 17, title_vi: 'Thạc Sĩ Phòng Lab',        title_en: 'Lab Master' },
  { level: 9,  xpRequired: 3350,  approxStagesNeeded: 23, title_vi: 'Nhà Nghiên Cứu Cao Cấp',   title_en: 'Senior Researcher' },
  { level: 10, xpRequired: 4500,  approxStagesNeeded: 30, title_vi: 'Bậc Thầy Khoa Học',        title_en: 'Master of Natural Sciences' },
  { level: 11, xpRequired: 5900,  approxStagesNeeded: 38, title_vi: 'Nhà Khoa Học Xuất Chúng',  title_en: 'Distinguished Scientist' },
  { level: 12, xpRequired: 7600,  approxStagesNeeded: 47, title_vi: 'Viện Sĩ Hàn Lâm',          title_en: 'Academy Fellow' },
  { level: 13, xpRequired: 9700,  approxStagesNeeded: 58, title_vi: 'Đại Sứ STEM Toàn Năng',    title_en: 'STEM Ambassador' },
  { level: 14, xpRequired: 12300, approxStagesNeeded: 70, title_vi: 'Huyền Thoại Khoa Học',     title_en: 'Science Legend' },
  { level: 15, xpRequired: 15500, approxStagesNeeded: 85, title_vi: 'Kỷ Nguyên Mới Nobel',      title_en: 'Nobel Visionary' },
];

export const LEITNER_INTERVAL_DAYS: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export const gamificationEngine = {
  calculateStars(scorePercent: number, hintsUsed: number): StarRating {
    if (scorePercent >= 95 && hintsUsed <= 1) return 3;
    if (scorePercent >= 66) return 2;
    return 1;
  },

  getComboMultiplier(consecutiveCorrect: number): number {
    if (consecutiveCorrect >= 8) return 1.3;
    if (consecutiveCorrect >= 5) return 1.2;
    if (consecutiveCorrect >= 3) return 1.1;
    return 1.0;
  },

  calculateStageXP(baseXP: number, stars: StarRating, comboMultiplier: number): number {
    const starMultiplier = 0.6 + 0.2 * stars;
    const safeCombo = Math.min(1.5, Math.max(1.0, comboMultiplier));
    return Math.round(baseXP * starMultiplier * safeCombo);
  },

  getLevelInfo(totalXP: number, lang: 'vi' | 'en' = 'vi'): {
    currentLevel: number;
    currentLevelTitle: string;
    xpIntoCurrentLevel: number;
    xpNeededForNextLevel: number;
    progressPercent: number;
  } {
    let currentLevel = 1;
    let entry = LEVEL_PROGRESSION_TABLE[0];

    for (let i = LEVEL_PROGRESSION_TABLE.length - 1; i >= 0; i--) {
      if (totalXP >= LEVEL_PROGRESSION_TABLE[i].xpRequired) {
        currentLevel = LEVEL_PROGRESSION_TABLE[i].level;
        entry = LEVEL_PROGRESSION_TABLE[i];
        break;
      }
    }

    const title = lang === 'en' ? entry.title_en : entry.title_vi;
    const currentThreshold = entry.xpRequired;
    const nextThresholdItem = LEVEL_PROGRESSION_TABLE.find(t => t.level === currentLevel + 1);

    if (!nextThresholdItem) {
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

export const BADGES_CATALOG: BadgeDefinition[] = [
  {
    id: 'badge_microscope_eye',
    name: 'Mắt Thần Kính Hiển Vi',
    name_en: 'Microscope Visionary',
    description: 'Làm chủ độ phóng đại thị kính × vật kính để khám phá tế bào sống.',
    description_en: 'Master eyepiece × objective magnification to explore living cells.',
    rarity: 'common',
    iconName: 'Eye',
    requirementDescription: 'Hoàn thành chặng Mắt Thần Kính Hiển Vi (Vùng 1).',
    requirementDescription_en: 'Complete the Optical Microscope stage (Zone 1).',
  },
  {
    id: 'badge_novice_alchemist',
    name: 'Nhà Giả Kim Tập Sự',
    name_en: 'Novice Alchemist',
    description: 'Vượt qua 3 chặng thử thách khoa học tự nhiên đầu tiên.',
    description_en: 'Conquer your first 3 Natural Science adventure stages.',
    rarity: 'common',
    iconName: 'FlaskConical',
    requirementDescription: 'Hoàn thành ít nhất 3 chặng bất kỳ.',
    requirementDescription_en: 'Complete at least 3 stages on the map.',
  },
  {
    id: 'badge_photosynthesis_expert',
    name: 'Nhà Quang Hợp Học',
    name_en: 'Photosynthesis Expert',
    description: 'Giải mã cơ chế quang hợp lục lạp, cân bằng CO₂ và khí O₂.',
    description_en: 'Decode chloroplast photosynthesis balancing CO₂ uptake and O₂ release.',
    rarity: 'common',
    iconName: 'Sun',
    requirementDescription: 'Hoàn thành chặng Nhà Máy Quang Hợp Lá Cây.',
    requirementDescription_en: 'Complete the Leaf Photosynthesis Factory stage.',
  },
  {
    id: 'badge_cell_warrior',
    name: 'Chiến Binh Tế Bào',
    name_en: 'Zone 1 Guardian',
    description: 'Đánh bại Boss Vùng 1 và mở cánh cổng sang Vương Quốc Năng Lượng.',
    description_en: 'Defeat the Zone 1 Boss and unlock the Kingdom of Energy.',
    rarity: 'rare',
    iconName: 'Shield',
    requirementDescription: 'Hạ gục Boss Vùng 1 (Thần Cân Bằng Tự Nhiên).',
    requirementDescription_en: 'Defeat Zone 1 Boss (Guardian of Natural Balance).',
  },
  {
    id: 'badge_acid_base_master',
    name: 'Bậc Thầy Acid – Base',
    name_en: 'Acid–Base Master',
    description: 'Đạt 3 sao hoàn hảo ở thử thách thang pH và chất chỉ thị màu.',
    description_en: 'Earn a flawless 3-star rating on the pH Scale & Indicators stage.',
    rarity: 'rare',
    iconName: 'Droplets',
    requirementDescription: 'Đạt 3★ tại chặng Vũ Điệu Acid & Base.',
    requirementDescription_en: 'Achieve 3★ on the Acid & Base Dance stage.',
  },
  {
    id: 'badge_electric_lord',
    name: 'Chúa Tể Điện Học',
    name_en: 'Lord of Circuits',
    description: 'Chinh phục định luật Ohm và các đoạn mạch nối tiếp – song song.',
    description_en: 'Master Ohm’s Law and series–parallel electric circuits.',
    rarity: 'rare',
    iconName: 'Zap',
    requirementDescription: 'Hoàn thành chặng Mạch Điện Nối Tiếp & Song Song.',
    requirementDescription_en: 'Complete the Series & Parallel Circuits stage.',
  },
  {
    id: 'badge_mendel_sower',
    name: 'Người Gieo Hạt Mendel',
    name_en: 'Mendel’s Sower',
    description: 'Kiểm chứng chính xác quy luật phân li 3:1 và 1:2:1 trên đậu Hà Lan.',
    description_en: 'Verify Mendel’s 3:1 and 1:2:1 inheritance ratios on pea plants.',
    rarity: 'rare',
    iconName: 'Sprout',
    requirementDescription: 'Hoàn thành chặng Khu Vườn Lai Di Truyền Mendel.',
    requirementDescription_en: 'Complete the Mendel’s Genetics Garden stage.',
  },
  {
    id: 'badge_element_detective',
    name: 'Thám Tử Nguyên Tố',
    name_en: 'Element Detective',
    description: 'Nắm vững 20 nguyên tố đầu bảng tuần hoàn hoặc đạt ≥ 300 điểm Game Bảng Tuần Hoàn.',
    description_en: 'Master the first 20 elements or score ≥ 300 pts in the Periodic Table Game.',
    rarity: 'epic',
    iconName: 'Search',
    requirementDescription: 'Đạt 3★ chặng 20 Nguyên Tố hoặc ≥ 300 điểm Game Bảng Tuần Hoàn.',
    requirementDescription_en: 'Earn 3★ on First 20 Elements or ≥ 300 pts in Periodic Game.',
  },
  {
    id: 'badge_halogen_hunter',
    name: 'Thợ Săn Halogen',
    name_en: 'Halogen Hunter',
    description: 'Làm chủ quy luật tính oxi hóa giảm dần F₂ > Cl₂ > Br₂ > I₂.',
    description_en: 'Master the halogen oxidizing strength trend F₂ > Cl₂ > Br₂ > I₂.',
    rarity: 'rare',
    iconName: 'Flame',
    requirementDescription: 'Hoàn thành chặng Thế Trận Halogen Đẩy Nhau.',
    requirementDescription_en: 'Complete the Halogen Displacement Arena stage.',
  },
  {
    id: 'badge_friction_breaker',
    name: 'Kẻ Phá Hủy Ma Sát',
    name_en: 'Friction Breaker',
    description: 'Chứng minh định luật II Newton trên mặt phẳng nghiêng và lực ma sát.',
    description_en: 'Prove Newton’s 2nd Law on inclined planes and kinetic friction.',
    rarity: 'rare',
    iconName: 'Activity',
    requirementDescription: 'Hoàn thành chặng Mặt Phẳng Nghiêng & Ma Sát.',
    requirementDescription_en: 'Complete the Inclined Plane & Friction stage.',
  },
  {
    id: 'badge_balance_wizard',
    name: 'Phù Thủy Cân Bằng',
    name_en: 'Equilibrium Wizard',
    description: 'Dự đoán chuẩn xác chiều chuyển dịch cân bằng Le Chatelier.',
    description_en: 'Predict Le Chatelier equilibrium shifts with precision.',
    rarity: 'epic',
    iconName: 'Sparkles',
    requirementDescription: 'Hoàn thành chặng Cân Bằng Hóa Học Le Chatelier.',
    requirementDescription_en: 'Complete the Le Chatelier Equilibrium stage.',
  },
  {
    id: 'badge_ptable_speedster',
    name: 'Kỷ Lục Gia Tuần Hoàn',
    name_en: 'Periodic Speedster',
    description: 'Chinh phục cấu hình electron ngoại lệ Cr (3d⁵4s¹) và Cu (3d¹⁰4s¹).',
    description_en: 'Master anomalous electron configurations of Cr (3d⁵4s¹) & Cu (3d¹⁰4s¹).',
    rarity: 'epic',
    iconName: 'Timer',
    requirementDescription: 'Đạt 3★ chặng Quỹ Đạo Orbital hoặc ≥ 600 điểm Game Tuần Hoàn.',
    requirementDescription_en: 'Earn 3★ on Electron Orbitals or ≥ 600 pts in Periodic Game.',
  },
  {
    id: 'badge_battery_crafter',
    name: 'Nhà Chế Tác Pin Điện',
    name_en: 'Electrochemistry Crafter',
    description: 'Phân biệt chính xác Anode/Cathode và tính suất điện động chuẩn pin Zn–Cu.',
    description_en: 'Distinguish Anode/Cathode and compute standard EMF of a Zn–Cu cell.',
    rarity: 'epic',
    iconName: 'BatteryCharging',
    requirementDescription: 'Hoàn thành chặng Pin Điện Hóa Daniell (Vùng 4).',
    requirementDescription_en: 'Complete the Daniell Galvanic Cell stage (Zone 4).',
  },
  {
    id: 'badge_radioactivity_shield',
    name: 'Lá Chắn Hạt Nhân',
    name_en: 'Nuclear Shield',
    description: 'Làm chủ định luật bán rã phóng xạ và năng lượng liên kết hạt nhân.',
    description_en: 'Master radioactive half-life decay and nuclear binding energy.',
    rarity: 'epic',
    iconName: 'Radio',
    requirementDescription: 'Hoàn thành chặng Bán Rã Phóng Xạ (Vùng 4).',
    requirementDescription_en: 'Complete the Radioactive Half-Life stage (Zone 4).',
  },
  {
    id: 'badge_boss_vanquisher',
    name: 'Người Chinh Phục Boss',
    name_en: 'Boss Vanquisher',
    description: 'Hạ gục toàn bộ 4 Boss Vùng từ Lớp 6 đến Lớp 12.',
    description_en: 'Defeat all 4 Zone Bosses spanning Grades 6 through 12.',
    rarity: 'legendary',
    iconName: 'Trophy',
    requirementDescription: 'Đánh bại tất cả 4 trận Boss Vùng 1, 2, 3, 4.',
    requirementDescription_en: 'Defeat all 4 Zone Bosses (Zones 1–4).',
  },
  {
    id: 'badge_stem_omnimaster',
    name: 'Bậc Thầy KHTN Toàn Năng',
    name_en: 'STEM Omnimaster',
    description: 'Đạt 3 sao trọn vẹn trên toàn bộ 19 chặng hành trình Khoa học Tự nhiên.',
    description_en: 'Achieve a flawless 3-star rating across all 19 Science Adventure stages.',
    rarity: 'legendary',
    iconName: 'Crown',
    requirementDescription: 'Đạt 57/57 sao (100% 3★) toàn lộ trình.',
    requirementDescription_en: 'Earn all 57/57 stars (100% 3★) across the roadmap.',
  },
];

export const UNLOCK_REWARDS: UnlockRewardItem[] = [
  {
    id: 'chem_aerogel',
    name: 'Mẫu Khói Băng Siêu Nhẹ (Aerogel)',
    name_en: 'Ultralight Silica Aerogel Sample',
    category: 'chemical',
    description: 'Vật liệu rắn nhẹ nhất thế giới có khả năng cách nhiệt siêu việt.',
    description_en: 'The world’s lightest solid with extraordinary thermal insulation.',
    thumbnail: 'theme-aerogel',
    unlockCondition: 'Hoàn thành ít nhất 1 chặng bất kỳ.',
    unlockCondition_en: 'Complete at least 1 adventure stage.',
  },
  {
    id: 'skin_cyber_lab',
    name: 'Huy Hiệu Lab Tương Lai Cyberpunk',
    name_en: 'Cyberpunk Future Lab Crest',
    category: 'lab_theme',
    description: 'Phong cách phòng nghiên cứu ánh sáng neon cyan – tím hiện đại.',
    description_en: 'Futuristic neon-cyan & indigo laboratory profile accent.',
    thumbnail: 'theme-cyber',
    unlockCondition: 'Đạt Cấp 3 hoặc hoàn thành 3 chặng.',
    unlockCondition_en: 'Reach Level 3 or complete 3 stages.',
  },
  {
    id: 'outfit_astronaut_suit',
    name: 'Danh Hiệu Du Hành Không Gian',
    name_en: 'Cosmic Explorer Title',
    category: 'avatar',
    description: 'Bộ trang bị thám hiểm không gian dành cho nhà khoa học tiên phong.',
    description_en: 'Spacefaring research crest for pioneering science explorers.',
    thumbnail: 'avatar-astronaut',
    unlockCondition: 'Đánh bại Boss Vùng 1.',
    unlockCondition_en: 'Defeat the Zone 1 Boss.',
  },
  {
    id: 'tool_crystal_pipette',
    name: 'Ống Nhỏ Giọt Thạch Anh Chuẩn 0.05 mL',
    name_en: 'Quartz Precision Pipette (0.05 mL)',
    category: 'tool',
    description: 'Dụng cụ định lượng siêu chính xác cho phép chuẩn độ hoàn mỹ.',
    description_en: 'Ultra-accurate quartz titration glassware for zero-error analysis.',
    thumbnail: 'tool-pipette',
    unlockCondition: 'Đạt 3★ tại chặng Vũ Điệu Acid & Base.',
    unlockCondition_en: 'Earn 3★ on the Acid & Base Dance stage.',
  },
  {
    id: 'tool_quantum_burner',
    name: 'Đèn Khò Lượng Tử Plasma',
    name_en: 'Quantum Plasma Burner',
    category: 'tool',
    description: 'Ngọn lửa plasma xanh ngọc điều chỉnh nhiệt độ tức thì.',
    description_en: 'Emerald plasma flame with instant precision temperature control.',
    thumbnail: 'tool-plasma-burner',
    unlockCondition: 'Đạt Cấp 5 (800 XP).',
    unlockCondition_en: 'Reach Level 5 (800 XP).',
  },
  {
    id: 'skin_oxford_vintage',
    name: 'Phòng Viện Hàn Lâm Cổ Điển',
    name_en: 'Royal Academy Vintage Crest',
    category: 'lab_theme',
    description: 'Phong cách bàn gỗ sồi cổ kính của Newton và Michael Faraday.',
    description_en: 'Classic oakwood laboratory style inspired by Newton & Faraday.',
    thumbnail: 'theme-vintage',
    unlockCondition: 'Mở khóa ít nhất 5 huy hiệu.',
    unlockCondition_en: 'Unlock at least 5 science badges.',
  },
  {
    id: 'skin_orbital_station',
    name: 'Trạm Vũ Trụ Orbital Zero-G',
    name_en: 'Orbital Zero-G Research Station',
    category: 'lab_theme',
    description: 'Phòng thí nghiệm quỹ đạo ngắm nhìn hành tinh xanh từ không gian.',
    description_en: 'Low-Earth orbit research theme overlooking the blue planet.',
    thumbnail: 'theme-orbital',
    unlockCondition: 'Đạt Cấp 7 hoặc đánh bại Boss Vùng 2.',
    unlockCondition_en: 'Reach Level 7 or defeat the Zone 2 Boss.',
  },
  {
    id: 'chem_bismuth_crystal',
    name: 'Tinh Thể Bismuth Cầu Vồng',
    name_en: 'Iridescent Bismuth Hopper Crystal',
    category: 'chemical',
    description: 'Tinh thể Bismuth nguyên chất óng ánh sắc cầu vồng trong tủ mẫu.',
    description_en: 'Geometric rainbow bismuth crystal specimen for your collection.',
    thumbnail: 'chem-bismuth',
    unlockCondition: 'Đạt ≥ 300 điểm tại Game Bảng Tuần Hoàn hoặc qua Vùng 2.',
    unlockCondition_en: 'Score ≥ 300 pts in Periodic Game or clear Zone 2.',
  },
  {
    id: 'outfit_white_coat_gold',
    name: 'Áo Blouse Viền Vàng Hoàng Gia',
    name_en: 'Golden-Trimmed Academy Lab Coat',
    category: 'avatar',
    description: 'Trang phục vinh dự dành cho nhà nghiên cứu đạt 1.500 XP.',
    description_en: 'Prestigious academy lab coat awarded at 1,500 XP.',
    thumbnail: 'avatar-royal-blouse',
    unlockCondition: 'Tích lũy 1.500 XP.',
    unlockCondition_en: 'Accumulate 1,500 XP.',
  },
  {
    id: 'outfit_hologram_goggles',
    name: 'Kính Bảo Hộ Hologram AR',
    name_en: 'Holographic AR Lab Goggles',
    category: 'avatar',
    description: 'Kính hiển thị thông số phân tử và quỹ đạo orbital ngay trong tầm mắt.',
    description_en: 'Augmented-reality goggles projecting molecular orbitals live.',
    thumbnail: 'avatar-ar-goggles',
    unlockCondition: 'Đạt tổng 25 sao trở lên trên Bản đồ KHTN.',
    unlockCondition_en: 'Earn 25+ total stars across the Science Map.',
  },
  {
    id: 'lab_magnetic_levitator',
    name: 'Đế Đệm Từ Nâng Bình Thí Nghiệm',
    name_en: 'Superconducting Maglev Flask Base',
    category: 'tool',
    description: 'Bình thí nghiệm lơ lửng giữa không trung nhờ từ trường siêu dẫn.',
    description_en: 'Levitate glassware in mid-air via superconducting magnetic fields.',
    thumbnail: 'tool-maglev',
    unlockCondition: 'Đạt Cấp 9 hoặc đánh bại Boss Vùng 3.',
    unlockCondition_en: 'Reach Level 9 or defeat the Zone 3 Boss.',
  },
  {
    id: 'zone_master_trophy',
    name: 'Cúp Vinh Danh Chúa Tể Khoa Học',
    name_en: 'Grand Science Master Trophy',
    category: 'tool',
    description: 'Chiếc cúp vàng đặt trang trọng tôn vinh người chinh phục toàn bộ lộ trình.',
    description_en: 'Golden trophy honoring conquerors of the entire 4-Zone roadmap.',
    thumbnail: 'trophy-master',
    unlockCondition: 'Đánh bại Boss Cuối Vùng 4 (Lớp 12).',
    unlockCondition_en: 'Defeat the Final Zone 4 Boss (Grade 12).',
  },
];
