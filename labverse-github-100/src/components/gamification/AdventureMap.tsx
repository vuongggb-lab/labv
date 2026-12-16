// src/components/gamification/AdventureMap.tsx
// Gamified Science Adventure Roadmap across 4 Educational Zones (Grades 6-12), Boss Battles, Live Badges, Equipable Rewards & Interactive Leitner 5-Box Review

import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Compass,
  Star,
  Lock,
  CheckCircle2,
  Trophy,
  Flame,
  Shield,
  Zap,
  ArrowRight,
  BookOpen,
  HelpCircle,
  Sparkles,
  Award,
  Layers,
  ChevronRight,
  X,
  Play,
  RotateCcw,
  Heart,
  Crown,
  FlaskConical,
  Atom,
  Dna,
  LayoutGrid,
  Check,
  Swords,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useNavigate } from 'react-router-dom';
import { BADGES_CATALOG, UNLOCK_REWARDS, gamificationEngine } from '../../data/gamificationConfig';
import { STAGE_CHALLENGES, BilingualText } from '../../data/adventureChallenges';
import { StarRating } from '../../types/gamification';
import { sound } from '../../services/soundService';
import { useAuth } from '../../contexts/AuthContext';

export interface AdventureStageDef {
  id: string;
  title: BilingualText;
  subtitle: BilingualText;
  grade: number;
  baseXP: number;
  bossStage?: boolean;
  type: 'biology' | 'chemistry' | 'physics' | 'periodic_table' | 'boss_battle';
}

export interface AdventureZoneDef {
  id: 'zone1' | 'zone2' | 'zone3' | 'zone4';
  title: BilingualText;
  subtitle: BilingualText;
  badge: BilingualText;
  headerGradient: string;
  pillClass: string;
  barGradient: string;
  ringClass: string;
  stages: AdventureStageDef[];
}

export const ZONES_DATA: AdventureZoneDef[] = [
  {
    id: 'zone1',
    title: {
      vi: 'Vùng 1: Khởi Nguyên Khoa Học & Thế Giới Vi Mô',
      en: 'Zone 1: Origins of Science & Microscopic World',
    },
    subtitle: {
      vi: 'KHTN Lớp 6 – 7: Kính hiển vi, Tách chất, 20 Nguyên tố đầu, Tế bào & Quang hợp',
      en: 'Grades 6–7 Science: Optical Microscope, Separation, First 20 Elements & Photosynthesis',
    },
    badge: { vi: 'Lớp 6–7', en: 'Grades 6–7' },
    headerGradient: 'from-emerald-50 via-teal-50/70 to-white',
    pillClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    barGradient: 'from-emerald-500 to-teal-500',
    ringClass: 'ring-emerald-400/50 border-emerald-400',
    stages: [
      {
        id: 'S-Z1-01',
        title: { vi: 'Mắt Thần Kính Hiển Vi', en: 'Optical Microscope Vision' },
        subtitle: { vi: 'Khám phá tế bào vảy hành tây với độ phóng đại thị kính × vật kính', en: 'Explore onion cells using eyepiece × objective magnification' },
        grade: 6,
        baseXP: 100,
        type: 'biology',
      },
      {
        id: 'S-Z1-02',
        title: { vi: 'Bí Thuật Tách Muối & Cát', en: 'Art of Separating Mixtures' },
        subtitle: { vi: 'Kỹ thuật hòa tan, lọc phễu, chiết dầu-nước và cô cạn', en: 'Dissolution, filtration, extraction & evaporation techniques' },
        grade: 6,
        baseXP: 120,
        type: 'chemistry',
      },
      {
        id: 'S-Z1-03',
        title: { vi: 'Giải Mã 20 Nguyên Tố Đầu', en: 'Decode the First 20 Elements' },
        subtitle: { vi: 'Chinh phục bảng tuần hoàn chuẩn IUPAC từ Hydrogen đến Calcium', en: 'Master IUPAC elements from Hydrogen (Z=1) to Calcium (Z=20)' },
        grade: 7,
        baseXP: 140,
        type: 'periodic_table',
      },
      {
        id: 'S-Z1-04',
        title: { vi: 'Nhà Máy Quang Hợp Lá Cây', en: 'Leaf Photosynthesis Factory' },
        subtitle: { vi: 'Cơ chế lục lạp hấp thụ ánh sáng, CO₂ và giải phóng khí O₂', en: 'Chloroplast light absorption, CO₂ uptake & O₂ evolution' },
        grade: 7,
        baseXP: 150,
        type: 'biology',
      },
      {
        id: 'S-Z1-BOSS',
        title: { vi: '👑 BOSS VÙNG 1: Thần Cân Bằng Tự Nhiên', en: '👑 ZONE 1 BOSS: Guardian of Natural Balance' },
        subtitle: { vi: 'Đại chiến tổng hợp KHTN 6–7 mở khóa Vùng 2', en: '4-hit Grades 6–7 boss battle to unlock Zone 2' },
        grade: 7,
        baseXP: 300,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
  {
    id: 'zone2',
    title: {
      vi: 'Vùng 2: Vương Quốc Biến Đổi & Năng Lượng',
      en: 'Zone 2: Kingdom of Matter & Energy',
    },
    subtitle: {
      vi: 'KHTN Lớp 8 – 9: Acid – Base – Muối, Thang pH, Archimedes, Định luật Ohm & Mendel',
      en: 'Grades 8–9 Science: Acids & Bases, pH Scale, Buoyancy, Ohm’s Law & Mendel’s Genetics',
    },
    badge: { vi: 'Lớp 8–9', en: 'Grades 8–9' },
    headerGradient: 'from-cyan-50 via-sky-50/70 to-white',
    pillClass: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    barGradient: 'from-cyan-500 to-blue-600',
    ringClass: 'ring-cyan-400/50 border-cyan-400',
    stages: [
      {
        id: 'S-Z2-01',
        title: { vi: 'Vũ Điệu Acid & Base (Thang pH)', en: 'Acid & Base Dance (pH Scale)' },
        subtitle: { vi: 'Chỉ thị phenolphthalein, quỳ tím và phản ứng trung hòa', en: 'Phenolphthalein, litmus transitions & neutralization' },
        grade: 8,
        baseXP: 150,
        type: 'chemistry',
      },
      {
        id: 'S-Z2-02',
        title: { vi: 'Lực Đẩy Archimedes & Áp Suất', en: 'Archimedes Buoyancy & Pressure' },
        subtitle: { vi: 'Tính lực đẩy chất lỏng và giải thích nguyên lí nổi tàu thép', en: 'Compute fluid buoyancy and why steel ships float' },
        grade: 8,
        baseXP: 160,
        type: 'physics',
      },
      {
        id: 'S-Z2-03',
        title: { vi: 'Mạch Điện Nối Tiếp & Song Song', en: 'Series & Parallel Electric Circuits' },
        subtitle: { vi: 'Định luật Ohm I = U/R và điện trở tương đương mạch điện', en: 'Ohm’s Law I = U/R and equivalent circuit resistance' },
        grade: 9,
        baseXP: 180,
        type: 'physics',
      },
      {
        id: 'S-Z2-04',
        title: { vi: 'Khu Vườn Lai Di Truyền Mendel', en: 'Mendel’s Genetics Garden' },
        subtitle: { vi: 'Kiểm chứng tỉ lệ kiểu hình 3:1, 1:2:1 và 9:3:3:1 trên đậu Hà Lan', en: 'Verify 3:1, 1:2:1 & 9:3:3:1 ratios on pea plants' },
        grade: 9,
        baseXP: 200,
        type: 'biology',
      },
      {
        id: 'S-Z2-BOSS',
        title: { vi: '👑 BOSS VÙNG 2: Titan Năng Lượng & Điện Học', en: '👑 ZONE 2 BOSS: Titan of Energy & Circuits' },
        subtitle: { vi: 'Hóa giải mạch song song, kết tủa và dãy hoạt động kim loại', en: 'Master parallel circuits, precipitates & metal reactivity' },
        grade: 9,
        baseXP: 400,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
  {
    id: 'zone3',
    title: {
      vi: 'Vùng 3: Thung Lũng Cấu Trúc & Động Lực Học',
      en: 'Zone 3: Valley of Orbitals & Dynamics',
    },
    subtitle: {
      vi: 'THPT Lớp 10 – 11: Cấu hình electron, Nhóm Halogen, Định luật Newton & Cân bằng Le Chatelier',
      en: 'Grades 10–11: Electron Orbitals, Halogens, Newton’s Laws & Le Chatelier Equilibrium',
    },
    badge: { vi: 'Lớp 10–11', en: 'Grades 10–11' },
    headerGradient: 'from-indigo-50 via-violet-50/70 to-white',
    pillClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    barGradient: 'from-indigo-500 to-purple-600',
    ringClass: 'ring-indigo-400/50 border-indigo-400',
    stages: [
      {
        id: 'S-Z3-01',
        title: { vi: 'Quỹ Đạo Orbital & Cấu Hình Electron', en: 'Orbitals & Electron Configurations' },
        subtitle: { vi: 'Quy tắc Hund, nguyên lí Pauli và ngoại lệ kinh điển Cr, Cu', en: 'Hund’s rule, Pauli exclusion & Cr/Cu anomalies' },
        grade: 10,
        baseXP: 220,
        type: 'chemistry',
      },
      {
        id: 'S-Z3-02',
        title: { vi: 'Thế Trận Halogen Đẩy Nhau', en: 'Halogen Displacement Arena' },
        subtitle: { vi: 'Tính oxi hóa F₂ > Cl₂ > Br₂ > I₂ và kết tủa bạc halide', en: 'Halogen oxidizing order & silver halide precipitates' },
        grade: 10,
        baseXP: 240,
        type: 'chemistry',
      },
      {
        id: 'S-Z3-03',
        title: { vi: 'Mặt Phẳng Nghiêng & Lực Ma Sát', en: 'Inclined Plane & Kinetic Friction' },
        subtitle: { vi: 'Định luật II Newton và gia tốc trượt độc lập khối lượng', en: 'Newton’s 2nd Law & mass-independent incline motion' },
        grade: 10,
        baseXP: 250,
        type: 'physics',
      },
      {
        id: 'S-Z3-04',
        title: { vi: 'Cân Bằng Hóa Học Le Chatelier', en: 'Le Chatelier Chemical Equilibrium' },
        subtitle: { vi: 'Khảo sát tác động nhiệt độ, áp suất, nồng độ & xúc tác', en: 'Analyze pressure, temperature, concentration & catalysts' },
        grade: 11,
        baseXP: 280,
        type: 'chemistry',
      },
      {
        id: 'S-Z3-BOSS',
        title: { vi: '👑 BOSS VÙNG 3: Đại Sứ Lượng Tử & Động Lực', en: '👑 ZONE 3 BOSS: Quantum & Dynamics Envoy' },
        subtitle: { vi: 'Chinh phục H₂SO₄ đặc, HNO₃, Phenol và phản ứng oxi hóa–khử', en: 'Conquer conc. H₂SO₄, HNO₃, Phenol & redox traps' },
        grade: 11,
        baseXP: 500,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
  {
    id: 'zone4',
    title: {
      vi: 'Vùng 4: Đỉnh Cao Ứng Dụng & Chinh Phục Vũ Trụ',
      en: 'Zone 4: Pinnacle of Science & National Exam Mastery',
    },
    subtitle: {
      vi: 'THPT Lớp 12 & Ôn Thi Quốc Gia: Pin Galvani, Điện phân (Anode/Cathode), Phóng xạ & DNA',
      en: 'Grade 12 & Exam Prep: Galvanic Cells, Electrolysis (Anode/Cathode), Radioactivity & DNA',
    },
    badge: { vi: 'Lớp 12 & Ôn Thi', en: 'Grade 12 & Exam' },
    headerGradient: 'from-amber-50 via-orange-50/70 to-white',
    pillClass: 'bg-amber-100 text-amber-800 border-amber-200',
    barGradient: 'from-amber-500 to-orange-600',
    ringClass: 'ring-amber-400/50 border-amber-400',
    stages: [
      {
        id: 'S-Z4-01',
        title: { vi: 'Pin Điện Hóa Daniell & Ăn Mòn', en: 'Daniell Galvanic Cell & Corrosion' },
        subtitle: { vi: 'Phân biệt Anode (−) / Cathode (+) và suất điện động chuẩn', en: 'Master Anode (−) / Cathode (+) polarity & standard EMF' },
        grade: 12,
        baseXP: 300,
        type: 'chemistry',
      },
      {
        id: 'S-Z4-02',
        title: { vi: 'Bán Rã Phóng Xạ & Hạt Nhân', en: 'Radioactive Half-Life & Nuclei' },
        subtitle: { vi: 'Định luật phóng xạ, tia alpha và tính bất biến chu kì bán rã', en: 'Exponential decay law, alpha particles & nuclear half-life' },
        grade: 12,
        baseXP: 320,
        type: 'physics',
      },
      {
        id: 'S-Z4-03',
        title: { vi: 'Cỗ Máy Phiên Mã & Dịch Mã DNA', en: 'DNA Transcription & Translation' },
        subtitle: { vi: 'Nguyên tắc bổ sung mRNA và mã di truyền AUG, UAA, UAG, UGA', en: 'mRNA base pairing & genetic code AUG, UAA, UAG, UGA' },
        grade: 12,
        baseXP: 350,
        type: 'biology',
      },
      {
        id: 'S-Z4-BOSS',
        title: { vi: '👑 BOSS CUỐI: Chúa Tể Không Thời Gian', en: '👑 FINAL BOSS: Lord of Spacetime' },
        subtitle: { vi: 'Thử thách tối hậu Điện phân Faraday, Phức chất & Tráng bạc', en: 'Ultimate Faraday Electrolysis, Complexes & Tollens Test' },
        grade: 12,
        baseXP: 1000,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
];

interface LeitnerCard {
  key: string; // `${stageId}::${questionId}`
  stageId: string;
  questionId: string;
  box: 1 | 2 | 3 | 4 | 5;
}

interface PersistedAdventureProgress {
  xp: number;
  stageStars: Record<string, number>;
  bestCombo: number;
  leitnerCards: Record<string, LeitnerCard>;
  equippedRewardId?: string;
}

const STORAGE_KEY = 'labverse_adventure_progress_v2';

function loadProgress(): PersistedAdventureProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        xp: parsed.xp || 0,
        stageStars: parsed.stageStars || {},
        bestCombo: parsed.bestCombo || 0,
        leitnerCards: parsed.leitnerCards || {},
        equippedRewardId: parsed.equippedRewardId,
      };
    }
    // Migrate v1 progress if present
    const v1 = localStorage.getItem('labverse_adventure_progress');
    if (v1) {
      const p1 = JSON.parse(v1);
      return {
        xp: p1.xp || 0,
        stageStars: p1.stageStars || {},
        bestCombo: 0,
        leitnerCards: {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return { xp: 0, stageStars: {}, bestCombo: 0, leitnerCards: {} };
}

function saveProgress(next: PersistedAdventureProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export const AdventureMap: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const lang: 'vi' | 'en' = isEn ? 'en' : 'vi';
  const navigate = useNavigate();
  const { user, recordProgress } = useAuth();

  const [activeTab, setActiveTab] = useState<'map' | 'badges' | 'rewards' | 'leitner'>('map');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<'all' | 'zone1' | 'zone2' | 'zone3' | 'zone4'>('all');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [localProgress, setLocalProgress] = useState<PersistedAdventureProgress>(loadProgress);

  // Stage Play Modal State
  const [activeStageModal, setActiveStageModal] = useState<(AdventureStageDef & { stars: StarRating; isUnlocked: boolean }) | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsedCount, setHintsUsedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionCombo, setSessionCombo] = useState(0);
  const [maxSessionCombo, setMaxSessionCombo] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [stageSummary, setStageSummary] = useState<{
    passed: boolean;
    stars: StarRating;
    xpEarned: number;
    correct: number;
    total: number;
    nextStageId: string | null;
  } | null>(null);

  // Leitner Interactive Review Modal State
  const [leitnerReviewQueue, setLeitnerReviewQueue] = useState<LeitnerCard[] | null>(null);
  const [leitnerIdx, setLeitnerIdx] = useState(0);
  const [leitnerPicked, setLeitnerPicked] = useState<number | null>(null);

  // Merge progress with Auth user stats
  const mergedStageStars = useMemo(
    () => ({ ...localProgress.stageStars, ...(user?.stats?.stageStars || {}) }),
    [localProgress.stageStars, user?.stats?.stageStars]
  );
  const userTotalXP = Math.max(localProgress.xp, user?.stats?.xp || 0);
  const levelInfo = gamificationEngine.getLevelInfo(userTotalXP, lang);

  const allStagesFlat = useMemo(() => ZONES_DATA.flatMap((z) => z.stages), []);
  const allStageIds = useMemo(() => allStagesFlat.map((s) => s.id), [allStagesFlat]);
  const totalPossibleStars = allStageIds.length * 3;
  const totalEarnedStars = useMemo(
    () => allStageIds.reduce((sum, id) => sum + (mergedStageStars[id] || 0), 0),
    [allStageIds, mergedStageStars]
  );
  const completedStagesCount = useMemo(
    () => allStageIds.filter((id) => (mergedStageStars[id] || 0) > 0).length,
    [allStageIds, mergedStageStars]
  );

  // Read Periodic Table High Score for cross-module badge unlocks
  const periodicHighScore = useMemo(() => {
    try {
      return Number(localStorage.getItem('labverse_periodic_highscore') || '0');
    } catch {
      return 0;
    }
  }, [activeTab]);

  // Compute sequential unlock state across all 19 stages
  const zonesWithProgress = useMemo(() => {
    return ZONES_DATA.map((zone) => {
      const stages = zone.stages.map((st) => {
        const idx = allStageIds.indexOf(st.id);
        const prevId = idx > 0 ? allStageIds[idx - 1] : null;
        const stars = (mergedStageStars[st.id] || 0) as StarRating;
        const isUnlocked = idx === 0 || (prevId ? (mergedStageStars[prevId] || 0) > 0 : false) || stars > 0;
        return { ...st, stars, isUnlocked };
      });
      const zoneCleared = stages.filter((s) => s.stars > 0).length;
      const zoneStars = stages.reduce((sum, s) => sum + s.stars, 0);
      return { ...zone, stages, zoneCleared, zoneStars, maxStars: stages.length * 3 };
    });
  }, [allStageIds, mergedStageStars]);

  // Frontier stage = first unlocked uncompleted stage (or last stage if all completed)
  const frontierStage = useMemo(() => {
    const flat = zonesWithProgress.flatMap((z) => z.stages);
    return flat.find((s) => s.isUnlocked && s.stars === 0) || flat[flat.length - 1];
  }, [zonesWithProgress]);

  // Real Badge Unlock Computation
  const unlockedBadgeIds = useMemo(() => {
    const set = new Set<string>();
    const s = (id: string) => mergedStageStars[id] || 0;
    if (s('S-Z1-01') > 0) set.add('badge_microscope_eye');
    if (completedStagesCount >= 3) set.add('badge_novice_alchemist');
    if (s('S-Z1-04') > 0) set.add('badge_photosynthesis_expert');
    if (s('S-Z1-BOSS') > 0) set.add('badge_cell_warrior');
    if (s('S-Z2-01') >= 3) set.add('badge_acid_base_master');
    if (s('S-Z2-03') > 0) set.add('badge_electric_lord');
    if (s('S-Z2-04') > 0) set.add('badge_mendel_sower');
    if (s('S-Z1-03') >= 3 || periodicHighScore >= 300) set.add('badge_element_detective');
    if (s('S-Z3-02') > 0) set.add('badge_halogen_hunter');
    if (s('S-Z3-03') > 0) set.add('badge_friction_breaker');
    if (s('S-Z3-04') > 0) set.add('badge_balance_wizard');
    if (s('S-Z3-01') >= 3 || periodicHighScore >= 600) set.add('badge_ptable_speedster');
    if (s('S-Z4-01') > 0) set.add('badge_battery_crafter');
    if (s('S-Z4-02') > 0) set.add('badge_radioactivity_shield');
    if (s('S-Z1-BOSS') > 0 && s('S-Z2-BOSS') > 0 && s('S-Z3-BOSS') > 0 && s('S-Z4-BOSS') > 0) {
      set.add('badge_boss_vanquisher');
    }
    if (totalEarnedStars >= totalPossibleStars && totalPossibleStars > 0) {
      set.add('badge_stem_omnimaster');
    }
    return set;
  }, [mergedStageStars, completedStagesCount, periodicHighScore, totalEarnedStars, totalPossibleStars]);

  // Real Reward Unlock Computation
  const unlockedRewardIds = useMemo(() => {
    const set = new Set<string>();
    const s = (id: string) => mergedStageStars[id] || 0;
    if (completedStagesCount >= 1) set.add('chem_aerogel');
    if (levelInfo.currentLevel >= 3 || completedStagesCount >= 3) set.add('skin_cyber_lab');
    if (s('S-Z1-BOSS') > 0) set.add('outfit_astronaut_suit');
    if (s('S-Z2-01') >= 3) set.add('tool_crystal_pipette');
    if (levelInfo.currentLevel >= 5) set.add('tool_quantum_burner');
    if (unlockedBadgeIds.size >= 5) set.add('skin_oxford_vintage');
    if (levelInfo.currentLevel >= 7 || s('S-Z2-BOSS') > 0) set.add('skin_orbital_station');
    if (periodicHighScore >= 300 || s('S-Z2-BOSS') > 0) set.add('chem_bismuth_crystal');
    if (userTotalXP >= 1500) set.add('outfit_white_coat_gold');
    if (totalEarnedStars >= 25) set.add('outfit_hologram_goggles');
    if (levelInfo.currentLevel >= 9 || s('S-Z3-BOSS') > 0) set.add('lab_magnetic_levitator');
    if (s('S-Z4-BOSS') > 0) set.add('zone_master_trophy');
    return set;
  }, [completedStagesCount, levelInfo.currentLevel, mergedStageStars, unlockedBadgeIds.size, periodicHighScore, userTotalXP, totalEarnedStars]);

  const equippedReward = useMemo(
    () => UNLOCK_REWARDS.find((r) => r.id === localProgress.equippedRewardId),
    [localProgress.equippedRewardId]
  );

  const handleEquipReward = (rewardId: string) => {
    const next = { ...localProgress, equippedRewardId: localProgress.equippedRewardId === rewardId ? undefined : rewardId };
    setLocalProgress(next);
    saveProgress(next);
    sound.playSuccessChime();
  };

  // Leitner Box Counts
  const leitnerByBox = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, LeitnerCard[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    Object.values(localProgress.leitnerCards).forEach((card) => {
      counts[card.box].push(card);
    });
    return counts;
  }, [localProgress.leitnerCards]);

  const allLeitnerDue = useMemo(
    () => [...leitnerByBox[1], ...leitnerByBox[2], ...leitnerByBox[3], ...leitnerByBox[4]],
    [leitnerByBox]
  );

  const openStage = (st: AdventureStageDef & { stars: StarRating; isUnlocked: boolean }) => {
    if (!st.isUnlocked) return;
    setActiveStageModal(st);
    setQIndex(0);
    setSelectedOptIdx(null);
    setShowHint(false);
    setHintsUsedCount(0);
    setCorrectCount(0);
    setSessionCombo(0);
    setMaxSessionCombo(0);
    setHearts(3);
    setStageSummary(null);
  };

  const handleSelectOption = (optIdx: number) => {
    if (!activeStageModal || selectedOptIdx !== null) return;
    const challenge = STAGE_CHALLENGES[activeStageModal.id] || STAGE_CHALLENGES['S-Z1-01'];
    const currentQ = challenge.questions[qIndex];
    const picked = currentQ.options[optIdx];
    setSelectedOptIdx(optIdx);

    if (picked.isCorrect) {
      sound.playSuccessChime();
      const nextCombo = sessionCombo + 1;
      setSessionCombo(nextCombo);
      setMaxSessionCombo((prev) => Math.max(prev, nextCombo));
      setCorrectCount((prev) => prev + 1);
      // Remove/promote from Leitner if previously missed
      const key = `${activeStageModal.id}::${currentQ.id}`;
      if (localProgress.leitnerCards[key]) {
        const curCard = localProgress.leitnerCards[key];
        const nextBox = Math.min(5, curCard.box + 1) as 1 | 2 | 3 | 4 | 5;
        const nextProg: PersistedAdventureProgress = {
          ...localProgress,
          leitnerCards: { ...localProgress.leitnerCards, [key]: { ...curCard, box: nextBox } },
        };
        setLocalProgress(nextProg);
        saveProgress(nextProg);
      }
      recordProgress({ questionsDelta: 1, correctDelta: 1 });
    } else {
      sound.playBeep();
      setSessionCombo(0);
      setHearts((prev) => Math.max(0, prev - 1));
      // Record mistake in Leitner Box 1
      const key = `${activeStageModal.id}::${currentQ.id}`;
      const nextProg: PersistedAdventureProgress = {
        ...localProgress,
        leitnerCards: {
          ...localProgress.leitnerCards,
          [key]: { key, stageId: activeStageModal.id, questionId: currentQ.id, box: 1 },
        },
      };
      setLocalProgress(nextProg);
      saveProgress(nextProg);
      recordProgress({ questionsDelta: 1, correctDelta: 0 });
    }
  };

  const handleNextQuestion = () => {
    if (!activeStageModal) return;
    const challenge = STAGE_CHALLENGES[activeStageModal.id] || STAGE_CHALLENGES['S-Z1-01'];
    const total = challenge.questions.length;

    // Check Boss defeat failure if out of hearts
    if (activeStageModal.bossStage && hearts <= 0) {
      setStageSummary({
        passed: false,
        stars: 0,
        xpEarned: 0,
        correct: correctCount,
        total,
        nextStageId: null,
      });
      return;
    }

    if (qIndex < total - 1) {
      setQIndex((prev) => prev + 1);
      setSelectedOptIdx(null);
      setShowHint(false);
      return;
    }

    // Finish stage & compute stars + XP
    const scorePct = Math.round((correctCount / total) * 100);
    const passed = activeStageModal.bossStage ? correctCount >= Math.ceil(total * 0.75) : correctCount >= Math.ceil(total * 0.6);

    if (!passed) {
      setStageSummary({
        passed: false,
        stars: 0,
        xpEarned: 0,
        correct: correctCount,
        total,
        nextStageId: null,
      });
      return;
    }

    const earnedStars = gamificationEngine.calculateStars(scorePct, hintsUsedCount);
    const prevStars = mergedStageStars[activeStageModal.id] || 0;
    const comboMult = gamificationEngine.getComboMultiplier(maxSessionCombo);
    const fullXP = gamificationEngine.calculateStageXP(activeStageModal.baseXP, earnedStars, comboMult);
    const xpGain = prevStars === 0 ? fullXP : earnedStars > prevStars ? Math.round(fullXP * 0.4) : 20;

    const nextProgress: PersistedAdventureProgress = {
      ...localProgress,
      xp: localProgress.xp + xpGain,
      bestCombo: Math.max(localProgress.bestCombo, maxSessionCombo),
      stageStars: {
        ...localProgress.stageStars,
        [activeStageModal.id]: Math.max(prevStars, earnedStars),
      },
    };
    setLocalProgress(nextProgress);
    saveProgress(nextProgress);

    recordProgress({
      xpDelta: xpGain,
      stageId: activeStageModal.id,
      stars: earnedStars,
    });

    confetti({
      particleCount: activeStageModal.bossStage ? 110 : 60,
      spread: activeStageModal.bossStage ? 90 : 65,
      origin: { y: 0.6 },
    });

    const curIdx = allStageIds.indexOf(activeStageModal.id);
    const nextStageId = curIdx >= 0 && curIdx < allStageIds.length - 1 ? allStageIds[curIdx + 1] : null;

    setStageSummary({
      passed: true,
      stars: earnedStars,
      xpEarned: xpGain,
      correct: correctCount,
      total,
      nextStageId,
    });
  };

  const getSubjectMeta = (type: AdventureStageDef['type']) => {
    switch (type) {
      case 'biology':
        return { label: isEn ? 'Biology' : 'Sinh học', icon: Dna, chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'chemistry':
        return { label: isEn ? 'Chemistry' : 'Hóa học', icon: FlaskConical, chip: 'bg-cyan-50 text-cyan-700 border-cyan-200' };
      case 'physics':
        return { label: isEn ? 'Physics' : 'Vật lý', icon: Atom, chip: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'periodic_table':
        return { label: isEn ? 'Periodic Table' : 'Tuần hoàn', icon: LayoutGrid, chip: 'bg-teal-50 text-teal-700 border-teal-200' };
      case 'boss_battle':
        return { label: isEn ? 'ZONE BOSS' : 'BOSS VÙNG', icon: Crown, chip: 'bg-amber-100 text-amber-800 border-amber-300' };
    }
  };

  const startLeitnerReview = (cards: LeitnerCard[]) => {
    if (cards.length === 0) return;
    setLeitnerReviewQueue(cards);
    setLeitnerIdx(0);
    setLeitnerPicked(null);
  };

  const visibleZones = selectedZoneFilter === 'all'
    ? zonesWithProgress
    : zonesWithProgress.filter((z) => z.id === selectedZoneFilter);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* ==================== TOP HERO PLAYER BANNER ==================== */}
      <div className="bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-gradient-to-br from-cyan-400/15 via-blue-400/10 to-indigo-400/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          {/* Player Identity */}
          <div className="flex items-start sm:items-center space-x-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-600/20">
                <div className="w-full h-full bg-white rounded-[14px] flex flex-col items-center justify-center">
                  <span className="text-[9px] font-mono font-bold text-slate-400 uppercase leading-none">LV</span>
                  <span className="text-2xl font-black text-cyan-700 leading-tight">{levelInfo.currentLevel}</span>
                </div>
              </div>
              {equippedReward && (
                <div
                  className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow"
                  title={isEn ? (equippedReward.name_en || equippedReward.name) : equippedReward.name}
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
                  {isEn ? `Level ${levelInfo.currentLevel}` : `Cấp ${levelInfo.currentLevel}`}
                </span>
                <span className="text-xs font-extrabold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {levelInfo.currentLevelTitle}
                </span>
                {equippedReward && (
                  <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                    ✨ {isEn ? (equippedReward.name_en || equippedReward.name) : equippedReward.name}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {isEn ? (
                  <>Natural Science <span className="text-cyan-700">Adventure Roadmap</span></>
                ) : (
                  <>Lộ Trình Phiêu Lưu <span className="text-cyan-700">Khoa Học Tự Nhiên</span></>
                )}
              </h1>
              <p className="text-xs text-slate-600 max-w-xl">
                {isEn
                  ? 'Conquer 4 Knowledge Zones from Grades 6 to 12 through multi-question quests, Boss Battles, hands-on 3D labs & Leitner spaced repetition.'
                  : 'Chinh phục 4 Vùng đất tri thức từ Lớp 6 đến Lớp 12 qua 19 chặng đa câu hỏi, Đại chiến Boss, phòng Lab 3D thực hành và hộp ôn tập Leitner.'}
              </p>
            </div>
          </div>

          {/* Right Stats + Quick Continue CTA */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* XP Bar */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl min-w-[210px]">
              <div className="flex justify-between text-xs font-mono font-bold mb-1.5">
                <span className="text-slate-500">{isEn ? 'Level Progress' : 'Tiến độ cấp'}</span>
                <span className="text-cyan-700">{userTotalXP} XP</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-500 mt-1 text-right font-medium">
                {isEn
                  ? `${levelInfo.xpNeededForNextLevel - levelInfo.xpIntoCurrentLevel} XP to Level ${levelInfo.currentLevel + 1}`
                  : `Cần thêm ${levelInfo.xpNeededForNextLevel - levelInfo.xpIntoCurrentLevel} XP lên Cấp ${levelInfo.currentLevel + 1}`}
              </div>
            </div>

            {/* Stars & Cleared Pills */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-amber-50 border border-amber-200 px-3 py-2.5 rounded-2xl flex items-center space-x-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500 shrink-0" />
                <div>
                  <div className="text-[10px] text-amber-700 font-bold uppercase font-mono">{isEn ? 'Stars' : 'Tổng Sao'}</div>
                  <div className="text-sm font-black text-slate-900">{totalEarnedStars}/{totalPossibleStars}</div>
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-200 px-3 py-2.5 rounded-2xl flex items-center space-x-2">
                <Flame className="w-5 h-5 text-orange-500 shrink-0" />
                <div>
                  <div className="text-[10px] text-orange-700 font-bold uppercase font-mono">{isEn ? 'Stages' : 'Đã Qua'}</div>
                  <div className="text-sm font-black text-slate-900">{completedStagesCount}/{allStageIds.length}</div>
                </div>
              </div>
            </div>

            {/* Continue Current Quest Button */}
            {frontierStage && (
              <button
                type="button"
                onClick={() => openStage(frontierStage)}
                className="px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-extrabold shadow-md shadow-cyan-600/20 flex items-center justify-center space-x-2 transition-all active:scale-95 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isEn ? 'Continue Quest' : 'Chơi Chặng Tiếp'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 mt-5">
          {[
            { id: 'map' as const, icon: Compass, label: isEn ? '4-Zone Map' : 'Bản Đồ 4 Vùng Đất' },
            { id: 'badges' as const, icon: Award, label: isEn ? `Badges (${unlockedBadgeIds.size}/${BADGES_CATALOG.length})` : `Tủ Huy Hiệu (${unlockedBadgeIds.size}/${BADGES_CATALOG.length})` },
            { id: 'rewards' as const, icon: Trophy, label: isEn ? `Rewards (${unlockedRewardIds.size}/${UNLOCK_REWARDS.length})` : `Phần Thưởng (${unlockedRewardIds.size}/${UNLOCK_REWARDS.length})` },
            { id: 'leitner' as const, icon: Layers, label: isEn ? `Leitner Review (${allLeitnerDue.length})` : `Ôn Tập Leitner (${allLeitnerDue.length})` },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                  active
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== TAB 1: ADVENTURE MAP ==================== */}
      {activeTab === 'map' && (
        <div className="space-y-6">
          {/* Quick Zone Jump Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedZoneFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                selectedZoneFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {isEn ? 'All 4 Zones (19 Stages)' : 'Tất cả 4 Vùng (19 chặng)'}
            </button>
            {zonesWithProgress.map((z, idx) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZoneFilter(z.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center space-x-1.5 ${
                  selectedZoneFilter === z.id
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-cyan-300'
                }`}
              >
                <span>{isEn ? `Zone ${idx + 1}` : `Vùng ${idx + 1}`}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  selectedZoneFilter === z.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {z.zoneCleared}/{z.stages.length}
                </span>
              </button>
            ))}
          </div>

          {visibleZones.map((zone) => {
            const pct = Math.round((zone.zoneCleared / zone.stages.length) * 100);
            return (
              <div
                key={zone.id}
                className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Themed Zone Banner */}
                <div className={`p-5 sm:p-6 bg-gradient-to-r ${zone.headerGradient} border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-mono font-bold uppercase tracking-wider px-3 py-0.5 rounded-full border ${zone.pillClass}`}>
                        {zone.badge[lang]}
                      </span>
                      <span className="text-xs font-bold text-amber-700 flex items-center space-x-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{zone.zoneStars} / {zone.maxStars}</span>
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900">{zone.title[lang]}</h2>
                    <p className="text-xs text-slate-600">{zone.subtitle[lang]}</p>
                  </div>

                  {/* Zone Mastery Bar */}
                  <div className="w-full md:w-52 shrink-0 space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>{isEn ? 'Zone Mastery' : 'Tiến độ vùng'}</span>
                      <span>{pct}% ({zone.zoneCleared}/{zone.stages.length})</span>
                    </div>
                    <div className="w-full h-2.5 bg-white/90 border border-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${zone.barGradient} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Connected Path Stage Cards */}
                <div className="p-5 sm:p-6 relative">
                  {/* Horizontal decorative journey connector on xl screens */}
                  <div className="hidden xl:block absolute top-1/2 left-10 right-10 h-1 bg-slate-100 -translate-y-1/2 z-0 rounded-full" />

                  <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${zone.stages.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-5'} gap-4 relative z-10`}>
                    {zone.stages.map((st, sIdx) => {
                      const subj = getSubjectMeta(st.type);
                      const SubjIcon = subj.icon;
                      const isFrontier = frontierStage?.id === st.id;
                      const isMastered = st.stars === 3;
                      const qCount = (STAGE_CHALLENGES[st.id]?.questions.length) || 3;

                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => openStage(st)}
                          disabled={!st.isUnlocked}
                          className={`text-left p-4 rounded-2xl border-2 transition-all relative flex flex-col justify-between min-h-[195px] ${
                            st.bossStage
                              ? st.isUnlocked
                                ? 'bg-gradient-to-b from-amber-50 to-orange-50/60 border-amber-400 hover:border-amber-500 hover:shadow-md group'
                                : 'bg-amber-50/30 border-amber-200/70 text-slate-400 cursor-not-allowed opacity-65'
                              : isFrontier
                              ? `bg-white ${zone.ringClass} ring-4 shadow-md hover:-translate-y-0.5 group`
                              : isMastered
                              ? 'bg-gradient-to-b from-emerald-50/50 to-white border-emerald-300 hover:border-emerald-400 shadow-sm group'
                              : st.isUnlocked
                              ? 'bg-white border-slate-200 hover:border-cyan-400 hover:shadow-md group'
                              : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-65'
                          }`}
                        >
                          {/* Active Frontier Beacon */}
                          {isFrontier && (
                            <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-cyan-600 text-white text-[10px] font-extrabold uppercase tracking-wider shadow animate-pulse">
                              {isEn ? 'Next Up' : 'Đang mở'}
                            </span>
                          )}

                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1">
                              <span className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${subj.chip}`}>
                                <SubjIcon className="w-3 h-3" />
                                <span>{subj.label}</span>
                              </span>

                              {st.isUnlocked ? (
                                <div className="flex items-center space-x-0.5">
                                  {[1, 2, 3].map((starNum) => (
                                    <Star
                                      key={starNum}
                                      className={`w-3.5 h-3.5 ${
                                        starNum <= st.stars
                                          ? 'text-amber-500 fill-amber-500'
                                          : 'text-slate-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                              ) : (
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </div>

                            <div className="text-[10px] font-mono text-slate-400 font-bold">
                              {isEn ? `Stage ${sIdx + 1} • Grade ${st.grade} • ${qCount} Qs` : `Chặng ${sIdx + 1} • Lớp ${st.grade} • ${qCount} câu`}
                            </div>

                            <div className={`text-sm font-extrabold leading-snug ${st.isUnlocked ? 'text-slate-900 group-hover:text-cyan-700' : 'text-slate-500'}`}>
                              {st.title[lang]}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                              {st.subtitle[lang]}
                            </p>
                          </div>

                          <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono">
                            <span className="text-cyan-700 font-extrabold">+{st.baseXP} XP</span>
                            {st.isUnlocked ? (
                              <span className="text-slate-600 group-hover:text-cyan-700 font-sans font-bold flex items-center space-x-0.5">
                                <span>{st.stars > 0 ? (isEn ? 'Replay' : 'Chơi lại') : (isEn ? 'Start' : 'Chinh phục')}</span>
                                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                              </span>
                            ) : (
                              <span className="text-[10px] font-sans text-slate-400">
                                {isEn ? 'Clear prev stage' : 'Qua chặng trước'}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 2: BADGES CABINET (LIVE UNLOCKED) ==================== */}
      {activeTab === 'badges' && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {isEn ? `Scientific Badges Cabinet (${unlockedBadgeIds.size}/${BADGES_CATALOG.length})` : `Tủ Trưng Bày Huy Hiệu Khoa Học (${unlockedBadgeIds.size}/${BADGES_CATALOG.length})`}
              </h2>
              <p className="text-xs text-slate-500">
                {isEn ? 'Each badge automatically unlocks as you master stages, Boss Battles, and the Periodic Table Game.' : 'Huy hiệu tự động mở khóa theo tiến độ thực tế khi bạn vượt chặng, hạ Boss và chinh phục Bảng Tuần Hoàn.'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {([
                { id: 'all', label: isEn ? 'All' : 'Tất cả' },
                { id: 'unlocked', label: isEn ? `Unlocked (${unlockedBadgeIds.size})` : `Đã mở (${unlockedBadgeIds.size})` },
                { id: 'locked', label: isEn ? `Locked (${BADGES_CATALOG.length - unlockedBadgeIds.size})` : `Chưa mở (${BADGES_CATALOG.length - unlockedBadgeIds.size})` },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBadgeFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    badgeFilter === f.id ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BADGES_CATALOG.filter((b) => {
              const isUnlocked = unlockedBadgeIds.has(b.id);
              if (badgeFilter === 'unlocked') return isUnlocked;
              if (badgeFilter === 'locked') return !isUnlocked;
              return true;
            }).map((b) => {
              const isUnlocked = unlockedBadgeIds.has(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border-2 transition-all space-y-2.5 ${
                    isUnlocked
                      ? 'bg-gradient-to-b from-cyan-50/70 to-white border-cyan-300 shadow-sm'
                      : 'bg-slate-50 border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                      isUnlocked
                        ? 'bg-cyan-600 border-cyan-500 text-white shadow-sm'
                        : 'bg-slate-200 border-slate-300 text-slate-400'
                    }`}>
                      {isUnlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div className="flex items-center space-x-1">
                      {isUnlocked && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          ✓ {isEn ? 'Owned' : 'Đã đạt'}
                        </span>
                      )}
                      <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                        b.rarity === 'legendary' ? 'bg-amber-50 text-amber-800 border-amber-300' :
                        b.rarity === 'epic' ? 'bg-purple-50 text-purple-800 border-purple-300' :
                        b.rarity === 'rare' ? 'bg-blue-50 text-blue-800 border-blue-300' :
                        'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {b.rarity}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {isEn ? (b.name_en || b.name) : b.name}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isEn ? (b.description_en || b.description) : b.description}
                  </p>
                  <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/70 font-medium">
                    🎯 {isEn ? (b.requirementDescription_en || b.requirementDescription) : b.requirementDescription}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: UNLOCKABLE & EQUIPABLE REWARDS ==================== */}
      {activeTab === 'rewards' && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-5 shadow-sm">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {isEn ? 'Exclusive Unlockable Rewards' : 'Phần Thưởng Mở Khóa Độc Quyền'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEn
                ? 'Unlock special lab crests, research equipment & titles through gameplay — equip any unlocked item to display on your profile!'
                : 'Mở khóa danh hiệu, huy hiệu phòng lab và mẫu vật hiếm bằng điểm XP & thành tích — bấm "Trang bị" để gắn lên hồ sơ của bạn!'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {UNLOCK_REWARDS.map((r) => {
              const isUnlocked = unlockedRewardIds.has(r.id);
              const isEquipped = localProgress.equippedRewardId === r.id;
              return (
                <div
                  key={r.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between space-y-3 transition-all ${
                    isEquipped
                      ? 'bg-gradient-to-b from-amber-50 to-white border-amber-400 shadow-md'
                      : isUnlocked
                      ? 'bg-white border-cyan-300 shadow-sm'
                      : 'bg-slate-50 border-slate-200 opacity-75'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full uppercase font-bold">
                        {r.category.replace('_', ' ')}
                      </span>
                      {isUnlocked ? (
                        <span className="text-[10px] font-bold text-emerald-700 flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Unlocked' : 'Đã mở'}</span>
                        </span>
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {isEn ? (r.name_en || r.name) : r.name}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? (r.description_en || r.description) : r.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-amber-700 font-medium">
                      {isEn ? (r.unlockCondition_en || r.unlockCondition) : r.unlockCondition}
                    </span>
                    {isUnlocked && (
                      <button
                        type="button"
                        onClick={() => handleEquipReward(r.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                          isEquipped
                            ? 'bg-amber-500 text-white shadow-sm'
                            : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                        }`}
                      >
                        {isEquipped ? (isEn ? 'Equipped ✓' : 'Đang dùng ✓') : (isEn ? 'Equip' : 'Trang bị')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: LEITNER SPACED REPETITION (INTERACTIVE!) ==================== */}
      {activeTab === 'leitner' && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {isEn ? 'Leitner 5-Box Spaced Repetition System' : 'Hệ Thống Ôn Tập Ngắt Quãng Leitner 5 Mức'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {isEn
                  ? 'Missed questions automatically enter Box 1. Answer correctly during review to promote them (Box 1 → 2 → 3 → 4 → 5) and earn +15 XP!'
                  : 'Câu hỏi bạn làm sai tự động lưu vào Hộp 1. Khi ôn lại đúng, thẻ thăng hạng lên hộp kế tiếp (1 → 3 → 7 → 14 → 30 ngày) và nhận +15 XP!'}
              </p>
            </div>
            <button
              type="button"
              disabled={allLeitnerDue.length === 0}
              onClick={() => startLeitnerReview(allLeitnerDue)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white text-xs font-extrabold shadow-sm flex items-center space-x-2 shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {isEn ? `Start Review (${allLeitnerDue.length} cards)` : `Ôn Tập Ngay (${allLeitnerDue.length} thẻ)`}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {([1, 2, 3, 4, 5] as const).map((boxNum) => {
              const cards = leitnerByBox[boxNum];
              const days = boxNum === 1 ? 1 : boxNum === 2 ? 3 : boxNum === 3 ? 7 : boxNum === 4 ? 14 : 30;
              return (
                <button
                  key={boxNum}
                  type="button"
                  disabled={cards.length === 0}
                  onClick={() => startLeitnerReview(cards)}
                  className={`p-4 rounded-2xl border-2 text-center space-y-1.5 transition-all ${
                    cards.length > 0
                      ? 'bg-cyan-50/60 border-cyan-300 hover:border-cyan-500 shadow-sm cursor-pointer'
                      : 'bg-slate-50 border-slate-200 cursor-default'
                  }`}
                >
                  <div className="text-xs font-mono font-extrabold text-cyan-700">
                    {isEn ? `BOX ${boxNum}` : `HỘP ${boxNum}`}
                  </div>
                  <div className="text-3xl font-black text-slate-900">{cards.length}</div>
                  <div className="text-[11px] text-slate-600 font-medium">
                    {isEn ? `Every ${days}d` : `Chu kì ${days} ngày`}
                  </div>
                </button>
              );
            })}
          </div>

          {allLeitnerDue.length === 0 && (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1.5">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-extrabold text-emerald-900">
                {isEn ? 'Zero pending review mistakes!' : 'Tuyệt vời! Hiện chưa có câu sai cần ôn lại.'}
              </div>
              <p className="text-xs text-emerald-700">
                {isEn
                  ? 'Keep conquering new stages on the 4-Zone Map — any tricky questions you miss will automatically appear here for spaced repetition.'
                  : 'Hãy tiếp tục chinh phục các chặng trên Bản đồ — mọi câu hỏi hóc búa bạn từng chọn nhầm sẽ tự động được gom về đây để luyện lại.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ==================== MULTI-QUESTION STAGE & BOSS BATTLE MODAL ==================== */}
      {activeStageModal && (() => {
        const challenge = STAGE_CHALLENGES[activeStageModal.id] || STAGE_CHALLENGES['S-Z1-01'];
        const total = challenge.questions.length;
        const currentQ = challenge.questions[qIndex] || challenge.questions[0];
        const bossHpPct = Math.max(0, Math.round(((total - correctCount) / total) * 100));

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 relative max-h-[92vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setActiveStageModal(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Stage Modal Header */}
              <div className="pr-10 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    activeStageModal.bossStage
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                  }`}>
                    {activeStageModal.id} • {isEn ? `Grade ${activeStageModal.grade}` : `Lớp ${activeStageModal.grade}`}
                  </span>
                  {sessionCombo >= 2 && !stageSummary && (
                    <span className="text-xs font-extrabold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                      🔥 {sessionCombo}x Combo
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">{activeStageModal.title[lang]}</h3>
                <p className="text-xs text-slate-600">{activeStageModal.subtitle[lang]}</p>
              </div>

              {/* Boss Battle HP & Player Hearts Bar */}
              {activeStageModal.bossStage && !stageSummary && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between text-xs font-extrabold text-rose-800">
                      <span className="flex items-center space-x-1">
                        <Swords className="w-3.5 h-3.5" />
                        <span>{isEn ? 'BOSS HP' : 'SINH LỰC BOSS'}</span>
                      </span>
                      <span className="font-mono">{bossHpPct}%</span>
                    </div>
                    <div className="w-full h-3 bg-white rounded-full border border-rose-200 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-500"
                        style={{ width: `${bossHpPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 shrink-0 bg-white px-3 py-1.5 rounded-xl border border-rose-200">
                    {[1, 2, 3].map((h) => (
                      <Heart
                        key={h}
                        className={`w-4 h-4 ${h <= hearts ? 'text-rose-500 fill-rose-500' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* === SUMMARY SCREEN === */}
              {stageSummary ? (
                <div className="py-5 text-center space-y-5">
                  <div className="flex items-center justify-center space-x-2">
                    {[1, 2, 3].map((starNum) => (
                      <Star
                        key={starNum}
                        className={`w-12 h-12 transition-all duration-500 ${
                          starNum <= stageSummary.stars
                            ? 'text-amber-400 fill-amber-400 drop-shadow scale-110'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-2xl font-black text-slate-900">
                      {stageSummary.passed
                        ? (activeStageModal.bossStage
                            ? (isEn ? '👑 BOSS DEFEATED!' : '👑 HẠ GỤC BOSS THÀNH CÔNG!')
                            : (isEn ? 'Stage Cleared!' : 'Hoàn Thành Chặng Xuất Sắc!'))
                        : (isEn ? 'Almost There — Try Again!' : 'Chưa Đạt Mốc Qua Chặng — Thử Lại Nhé!')}
                    </h4>
                    <p className="text-sm text-slate-600">
                      {isEn
                        ? `Correct answers: ${stageSummary.correct} / ${stageSummary.total}`
                        : `Số câu trả lời đúng: ${stageSummary.correct} / ${stageSummary.total}`}
                    </p>
                  </div>

                  {stageSummary.passed && (
                    <div className="inline-flex items-center space-x-4 px-5 py-3 rounded-2xl bg-cyan-50 border border-cyan-200 text-sm font-extrabold text-cyan-900">
                      <span>⚡ +{stageSummary.xpEarned} XP</span>
                      <span>•</span>
                      <span>★ {stageSummary.stars} / 3</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => openStage(activeStageModal)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center space-x-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Replay Stage' : 'Chơi lại lấy 3★'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveStageModal(null);
                        navigate(challenge.labRoute);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1.5"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>{challenge.labLabel[lang]}</span>
                    </button>

                    {stageSummary.passed && stageSummary.nextStageId && (
                      <button
                        type="button"
                        onClick={() => {
                          const flat = zonesWithProgress.flatMap((z) => z.stages);
                          const nxt = flat.find((s) => s.id === stageSummary.nextStageId);
                          if (nxt) openStage({ ...nxt, isUnlocked: true });
                        }}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-extrabold flex items-center space-x-1.5 shadow-sm"
                      >
                        <span>{isEn ? 'Next Stage' : 'Chặng Tiếp Theo'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Core Concept Card */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="text-xs font-extrabold text-cyan-800 flex items-center space-x-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-cyan-600" />
                      <span>{isEn ? 'Core Concept' : 'Kiến Thức Cốt Lõi'}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{challenge.concept[lang]}</p>
                  </div>

                  {/* Question Progress Dots */}
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <div className="flex items-center space-x-2">
                      <span>{isEn ? `Question ${qIndex + 1} / ${total}` : `Câu hỏi ${qIndex + 1} / ${total}`}</span>
                      <div className="flex items-center space-x-1">
                        {challenge.questions.map((q, i) => (
                          <span
                            key={q.id}
                            className={`h-2 rounded-full transition-all ${
                              i < qIndex ? 'w-4 bg-emerald-500' : i === qIndex ? 'w-6 bg-cyan-600' : 'w-2 bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!showHint) {
                          setShowHint(true);
                          setHintsUsedCount((c) => c + 1);
                        }
                      }}
                      className="text-xs text-amber-700 font-bold hover:underline flex items-center space-x-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Need a hint?' : 'Cần gợi ý?'}</span>
                    </button>
                  </div>

                  {showHint && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                      💡 <strong>{isEn ? 'Hint:' : 'Gợi ý:'}</strong> {currentQ.hint[lang]}
                    </div>
                  )}

                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                    {currentQ.question[lang]}
                  </p>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentQ.options.map((opt, idx) => {
                      const isPicked = selectedOptIdx === idx;
                      const isRevealed = selectedOptIdx !== null;
                      let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-cyan-400 hover:bg-white';
                      if (isRevealed) {
                        if (opt.isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                        else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                        else cls = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isRevealed}
                          onClick={() => handleSelectOption(idx)}
                          className={`p-3.5 rounded-xl text-xs sm:text-sm font-bold border-2 text-left transition-all flex items-start space-x-2.5 ${cls}`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-mono shrink-0 text-slate-700">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="leading-snug pt-0.5">{opt.text[lang]}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {selectedOptIdx !== null && (
                    <div className="p-3.5 rounded-xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-950 leading-relaxed animate-fade-in">
                      <span className="font-extrabold">{isEn ? 'Scientific Explanation:' : 'Giải thích khoa học:'}</span>{' '}
                      {currentQ.explanation[lang]}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStageModal(null);
                        navigate(challenge.labRoute);
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center space-x-1.5"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-cyan-600" />
                      <span>{challenge.labLabel[lang]}</span>
                    </button>

                    {selectedOptIdx !== null && (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm flex items-center space-x-1.5"
                      >
                        <span>
                          {qIndex < total - 1
                            ? (isEn ? 'Next Question' : 'Câu Tiếp Theo')
                            : (isEn ? 'View Stage Results' : 'Xem Kết Quả Chặng')}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* ==================== INTERACTIVE LEITNER REVIEW MODAL ==================== */}
      {leitnerReviewQueue && leitnerReviewQueue[leitnerIdx] && (() => {
        const card = leitnerReviewQueue[leitnerIdx];
        const challenge = STAGE_CHALLENGES[card.stageId];
        const q = challenge?.questions.find((item) => item.id === card.questionId);
        if (!q) return null;

        const handleLeitnerPick = (idx: number) => {
          if (leitnerPicked !== null) return;
          setLeitnerPicked(idx);
          const ok = q.options[idx].isCorrect;
          const nextBox = (ok ? Math.min(5, card.box + 1) : 1) as 1 | 2 | 3 | 4 | 5;
          const nextProg: PersistedAdventureProgress = {
            ...localProgress,
            xp: localProgress.xp + (ok ? 15 : 0),
            leitnerCards: {
              ...localProgress.leitnerCards,
              [card.key]: { ...card, box: nextBox },
            },
          };
          setLocalProgress(nextProg);
          saveProgress(nextProg);
          if (ok) {
            sound.playSuccessChime();
            recordProgress({ xpDelta: 15, questionsDelta: 1, correctDelta: 1 });
          } else {
            sound.playBeep();
            recordProgress({ questionsDelta: 1, correctDelta: 0 });
          }
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 relative">
              <button
                type="button"
                onClick={() => setLeitnerReviewQueue(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center space-x-2 text-xs font-mono font-bold text-cyan-700">
                <Layers className="w-4 h-4" />
                <span>
                  {isEn
                    ? `Leitner Box ${card.box} • Card ${leitnerIdx + 1}/${leitnerReviewQueue.length}`
                    : `Hộp Leitner ${card.box} • Thẻ ${leitnerIdx + 1}/${leitnerReviewQueue.length}`}
                </span>
              </div>

              <p className="text-base font-bold text-slate-900">{q.question[lang]}</p>

              <div className="space-y-2">
                {q.options.map((opt, idx) => {
                  const revealed = leitnerPicked !== null;
                  let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-cyan-400';
                  if (revealed) {
                    if (opt.isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    else if (leitnerPicked === idx) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleLeitnerPick(idx)}
                      className={`w-full p-3 rounded-xl border-2 text-left text-xs font-bold transition-all ${cls}`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt.text[lang]}
                    </button>
                  );
                })}
              </div>

              {leitnerPicked !== null && (
                <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-950">
                  {q.explanation[lang]}
                </div>
              )}

              <div className="flex justify-end pt-2">
                {leitnerPicked !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      if (leitnerIdx < leitnerReviewQueue.length - 1) {
                        setLeitnerIdx((i) => i + 1);
                        setLeitnerPicked(null);
                      } else {
                        setLeitnerReviewQueue(null);
                        confetti({ particleCount: 45, spread: 60 });
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold flex items-center space-x-1.5"
                  >
                    <span>
                      {leitnerIdx < leitnerReviewQueue.length - 1
                        ? (isEn ? 'Next Card' : 'Thẻ Tiếp Theo')
                        : (isEn ? 'Finish Review' : 'Hoàn Thành Ôn Tập')}
                    </span>
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
