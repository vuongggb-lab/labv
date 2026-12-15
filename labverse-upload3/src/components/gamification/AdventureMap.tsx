// src/components/gamification/AdventureMap.tsx
// Gamified Adventure Map across 4 Educational Zones with Stages, Bosses, Leitner Box & Badges

import React, { useState } from 'react';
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
  Calendar,
  Layers,
  ChevronRight,
  X,
  Play,
  RotateCcw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useNavigate } from 'react-router-dom';
import { BADGES_CATALOG, UNLOCK_REWARDS, gamificationEngine } from '../../data/gamificationConfig';
import { STAGE_CHALLENGES } from '../../data/adventureChallenges';
import { StageMission, StarRating } from '../../types/gamification';
import { sound } from '../../services/soundService';
import { useAuth } from '../../contexts/AuthContext';

export const ZONES_MOCK_DATA = [
  {
    id: 'zone1',
    title: 'Vùng 1: Khởi Nguyên Khoa Học & Thế Giới Vi Mô',
    subtitle: 'KHTN Lớp 6 – 7: Kính hiển vi, Tách chất, 20 Nguyên tố đầu, Tế bào & Quang hợp',
    badge: 'Lớp 6–7',
    color: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    borderColor: 'border-emerald-500/40',
    accentColor: 'text-emerald-400',
    stages: [
      {
        id: 'S-Z1-01',
        title: 'Mắt Thần Kính Hiển Vi',
        subtitle: 'Khám phá tế bào vảy hành tây với độ phóng đại thị kính × vật kính',
        grade: 6,
        baseXP: 100,
        stars: 0 as StarRating,
        isUnlocked: true,
        type: 'biology',
      },
      {
        id: 'S-Z1-02',
        title: 'Bí Thuật Tách Muối & Cát',
        subtitle: 'Kỹ thuật hòa tan, lọc phễu và cô cạn tách hỗn hợp',
        grade: 6,
        baseXP: 120,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'chemistry',
      },
      {
        id: 'S-Z1-03',
        title: 'Giải Mã 20 Nguyên Tố Đầu',
        subtitle: 'Khám phá bảng tuần hoàn từ Hydrogen đến Calcium',
        grade: 7,
        baseXP: 140,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'periodic_table',
      },
      {
        id: 'S-Z1-04',
        title: 'Nhà Máy Quang Hợp Lá Cây',
        subtitle: 'Mô phỏng ánh sáng, CO₂ và giải phóng khí O₂',
        grade: 7,
        baseXP: 150,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'biology',
      },
      {
        id: 'S-Z1-BOSS',
        title: '👑 BOSS VÙNG 1: Thần Cân Bằng Tự Nhiên',
        subtitle: 'Bài kiểm tra tổng hợp kiến thức KHTN 6–7 mở khóa Vùng 2',
        grade: 7,
        baseXP: 300,
        stars: 0 as StarRating,
        isUnlocked: false,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
  {
    id: 'zone2',
    title: 'Vùng 2: Vương Quốc Biến Đổi & Năng Lượng',
    subtitle: 'KHTN Lớp 8 – 9: Acid - Base - Muối, Thang pH, Dòng điện, Archimedes & Mendel',
    badge: 'Lớp 8–9',
    color: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    borderColor: 'border-cyan-500/40',
    accentColor: 'text-cyan-400',
    stages: [
      {
        id: 'S-Z2-01',
        title: 'Vũ Điệu Acid & Base (Thang pH)',
        subtitle: 'Chỉ thị phenolphthalein, quỳ tím và đổi màu ion',
        grade: 8,
        baseXP: 150,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'chemistry',
      },
      {
        id: 'S-Z2-02',
        title: 'Lực Đẩy Ác-si-mét & Áp Suất',
        subtitle: 'Đo lực đẩy chất lỏng đẩy vật nổi và vật chìm',
        grade: 8,
        baseXP: 160,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'physics',
      },
      {
        id: 'S-Z2-03',
        title: 'Mạch Điện Nối Tiếp & Song Song',
        subtitle: 'Đo cường độ I và hiệu điện thế U qua định luật Ohm',
        grade: 9,
        baseXP: 180,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'physics',
      },
      {
        id: 'S-Z2-04',
        title: 'Khu Vườn Lai Di Truyền Mendel',
        subtitle: 'Kiểm chứng tỉ lệ kiểu hình 3:1 và 9:3:3:1 trên đậu Hà Lan',
        grade: 9,
        baseXP: 200,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'biology',
      },
      {
        id: 'S-Z2-BOSS',
        title: '👑 BOSS VÙNG 2: Titan Năng Lượng & Điện Học',
        subtitle: 'Hóa giải nghịch lý mạch điện và bài toán chuỗi phản ứng',
        grade: 9,
        baseXP: 400,
        stars: 0 as StarRating,
        isUnlocked: false,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
  {
    id: 'zone3',
    title: 'Vùng 3: Thung Lũng Cấu Trúc & Động Lực Học',
    subtitle: 'THPT Lớp 10 – 11: Cấu hình electron, Nhóm Halogen, Newton, Khúc xạ & Hóa hữu cơ',
    badge: 'Lớp 10–11',
    color: 'from-indigo-500/20 via-purple-500/10 to-transparent',
    borderColor: 'border-indigo-500/40',
    accentColor: 'text-indigo-400',
    stages: [
      {
        id: 'S-Z3-01',
        title: 'Quỹ Đạo Orbital & Cấu Hình Electron',
        subtitle: 'Quy tắc Hund, nguyên lý Pauli và trường hợp đặc biệt của Cr, Cu',
        grade: 10,
        baseXP: 220,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'chemistry',
      },
      {
        id: 'S-Z3-02',
        title: 'Thế Trận Halogen Đẩy Nhau',
        subtitle: 'Thí nghiệm Cl₂ đẩy Br₂, Br₂ đẩy I₂ ra khỏi dung dịch muối',
        grade: 10,
        baseXP: 240,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'chemistry',
      },
      {
        id: 'S-Z3-03',
        title: 'Mặt Phẳng Nghiêng & Lực Ma Sát',
        subtitle: 'Chứng minh gia tốc trượt a không phụ thuộc vào khối lượng m',
        grade: 10,
        baseXP: 250,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'physics',
      },
      {
        id: 'S-Z3-04',
        title: 'Cân Bằng Hóa Học & Chuyển Dịch Le Chatelier',
        subtitle: 'Khảo sát yếu tố nồng độ, nhiệt độ và áp suất đối với cân bằng',
        grade: 11,
        baseXP: 280,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'chemistry',
      },
      {
        id: 'S-Z3-BOSS',
        title: '👑 BOSS VÙNG 3: Đại Sứ Lượng Tử & Động Lực',
        subtitle: 'Chinh phục bài toán động lực học Newton và cơ chế hữu cơ',
        grade: 11,
        baseXP: 500,
        stars: 0 as StarRating,
        isUnlocked: false,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
  {
    id: 'zone4',
    title: 'Vùng 4: Đỉnh Cao Ứng Dụng & Chinh Phục Vũ Trụ',
    subtitle: 'THPT Lớp 12 & Ôn Thi Quốc Gia: Pin điện, Điện phân, Sóng hạt nhân, DNA phiên mã',
    badge: 'Lớp 12 & Ôn Thi',
    color: 'from-amber-500/20 via-orange-500/10 to-transparent',
    borderColor: 'border-amber-500/40',
    accentColor: 'text-amber-400',
    stages: [
      {
        id: 'S-Z4-01',
        title: 'Pin Điện Hóa Daniell & Ăn Mòn Kim Loại',
        subtitle: 'Đo suất điện động chuẩn pin Zn–Cu và định luật Nernst',
        grade: 12,
        baseXP: 300,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'chemistry',
      },
      {
        id: 'S-Z4-02',
        title: 'Bán Rã Phóng Xạ & Năng Lượng Hạt Nhân',
        subtitle: 'Mô phỏng ngẫu nhiên Monte-Carlo phân rã đồng vị hạt nhân',
        grade: 12,
        baseXP: 320,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'physics',
      },
      {
        id: 'S-Z4-03',
        title: 'Cỗ Máy Sao Chép & Dịch Mã DNA',
        subtitle: 'Mã di truyền bộ ba chuẩn AUG, UAA, UAG, UGA',
        grade: 12,
        baseXP: 350,
        stars: 0 as StarRating,
        isUnlocked: false,
        type: 'biology',
      },
      {
        id: 'S-Z4-BOSS',
        title: '👑 BOSS CUỐI: Chúa Tể Không Thời Gian (Vạn Vật)',
        subtitle: 'Thử thách tối hậu liên môn KHTN toàn diện 6–12',
        grade: 12,
        baseXP: 1000,
        stars: 0 as StarRating,
        isUnlocked: false,
        bossStage: true,
        type: 'boss_battle',
      },
    ],
  },
];

export const AdventureMap: React.FC = () => {
  const navigate = useNavigate();
  const { user, recordProgress } = useAuth();
  const [activeTab, setActiveTab] = useState<'map' | 'badges' | 'rewards' | 'leitner'>('map');
  const [activeStageModal, setActiveStageModal] = useState<any | null>(null);

  // Real persisted progress (no fake 850 XP)
  const [localProgress, setLocalProgress] = useState<{
    xp: number;
    stageStars: Record<string, number>;
    leitnerBox1: string[];
  }>(() => {
    try {
      const saved = localStorage.getItem('labverse_adventure_progress');
      return saved ? JSON.parse(saved) : { xp: 0, stageStars: {}, leitnerBox1: [] };
    } catch {
      return { xp: 0, stageStars: {}, leitnerBox1: [] };
    }
  });

  const mergedStageStars = { ...localProgress.stageStars, ...(user?.stats?.stageStars || {}) };
  const userTotalXP = Math.max(localProgress.xp, user?.stats?.xp || 0);
  const levelInfo = gamificationEngine.getLevelInfo(userTotalXP);
  const completedStagesCount = Object.values(mergedStageStars).filter((s) => s > 0).length;

  // Compute real unlocked & star state across all stages sequentially
  const allStageIds = ZONES_MOCK_DATA.flatMap((z) => z.stages.map((s) => s.id));
  const zonesWithProgress = ZONES_MOCK_DATA.map((zone) => ({
    ...zone,
    stages: zone.stages.map((st) => {
      const idx = allStageIds.indexOf(st.id);
      const prevId = idx > 0 ? allStageIds[idx - 1] : null;
      const isUnlocked = idx === 0 || (prevId ? (mergedStageStars[prevId] || 0) > 0 : false) || (mergedStageStars[st.id] || 0) > 0;
      return {
        ...st,
        stars: (mergedStageStars[st.id] || 0) as StarRating,
        isUnlocked,
      };
    }),
  }));

  // Stage Modal Quiz State
  const [quizAnswerSelected, setQuizAnswerSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleOpenStage = (st: any) => {
    if (!st.isUnlocked) return;
    setActiveStageModal(st);
    setQuizAnswerSelected(null);
    setShowExplanation(false);
    setShowHint(false);
  };

  const handleAnswerStage = (stageId: string, baseXP: number, isCorrect: boolean) => {
    if (isCorrect) {
      const earnedStars = showHint ? 2 : 3;
      const alreadyPassed = (mergedStageStars[stageId] || 0) > 0;
      const xpGain = alreadyPassed ? 0 : baseXP;
      const nextProgress = {
        xp: localProgress.xp + xpGain,
        stageStars: {
          ...localProgress.stageStars,
          [stageId]: Math.max(localProgress.stageStars[stageId] || 0, earnedStars),
        },
        leitnerBox1: localProgress.leitnerBox1.filter((id) => id !== stageId),
      };
      setLocalProgress(nextProgress);
      try {
        localStorage.setItem('labverse_adventure_progress', JSON.stringify(nextProgress));
      } catch {
        // ignore
      }
      recordProgress({
        xpDelta: xpGain,
        questionsDelta: 1,
        correctDelta: 1,
        stageId,
        stars: earnedStars,
      });
    } else {
      const nextLeitner = localProgress.leitnerBox1.includes(stageId)
        ? localProgress.leitnerBox1
        : [...localProgress.leitnerBox1, stageId];
      const nextProgress = { ...localProgress, leitnerBox1: nextLeitner };
      setLocalProgress(nextProgress);
      try {
        localStorage.setItem('labverse_adventure_progress', JSON.stringify(nextProgress));
      } catch {
        // ignore
      }
      recordProgress({ questionsDelta: 1, correctDelta: 0 });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Top Banner: Player Identity & Level Progress Curve */}
      <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-0.5 shadow-md shadow-cyan-600/20">
              <div className="w-full h-full bg-white rounded-2xl flex items-center justify-center text-2xl font-black text-cyan-700">
                {levelInfo.currentLevel}
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
                  Cấp {levelInfo.currentLevel}
                </span>
                <span className="text-xs font-bold text-amber-600">
                  {levelInfo.currentLevelTitle}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                Lộ Trình Phiêu Lưu <span className="text-cyan-700">Khoa Học Tự Nhiên</span>
              </h1>
              <p className="text-xs text-slate-500">
                Chinh phục 4 Vùng đất tri thức từ Lớp 6 đến Lớp 12 qua các màn chơi 10–15 phút.
              </p>
            </div>
          </div>

          {/* XP Progress Bar & Streak */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl min-w-[220px]">
              <div className="flex justify-between text-xs font-mono font-bold mb-1.5">
                <span className="text-slate-500">Tiến độ cấp</span>
                <span className="text-cyan-700">{userTotalXP} XP</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-1 text-right">
                Cần thêm {levelInfo.xpNeededForNextLevel - levelInfo.xpIntoCurrentLevel} XP để lên Cấp {levelInfo.currentLevel + 1}
              </div>
            </div>

            {/* Completed Stages Counter (Real) */}
            <div className="bg-orange-50 border border-orange-200 px-4 py-3 rounded-2xl flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 border border-orange-300 flex items-center justify-center">
                <Flame className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <div className="text-[10px] text-orange-700 font-bold uppercase font-mono">Chặng Đã Qua</div>
                <div className="text-lg font-black text-slate-900">{completedStagesCount} / {allStageIds.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 border-t border-slate-100 pt-4 mt-6">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'map'
                ? 'bg-cyan-600 text-white font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Bản Đồ 4 Vùng Đất</span>
          </button>

          <button
            onClick={() => setActiveTab('badges')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'badges'
                ? 'bg-cyan-600 text-white font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Tủ Huy Hiệu (16)</span>
          </button>

          <button
            onClick={() => setActiveTab('rewards')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'rewards'
                ? 'bg-cyan-600 text-white font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Phần Thưởng Mở Khóa</span>
          </button>

          <button
            onClick={() => setActiveTab('leitner')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'leitner'
                ? 'bg-cyan-600 text-white font-bold shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Hộp Ôn Tập Leitner</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ADVENTURE MAP */}
      {activeTab === 'map' && (
        <div className="space-y-8">
          {zonesWithProgress.map((zone, zIdx) => (
            <div
              key={zone.id}
              className={`p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800`}>
                    {zone.badge}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">{zone.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{zone.subtitle}</p>
                </div>
              </div>

              {/* Stages Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {zone.stages.map((st, sIdx) => {
                  return (
                    <button
                      key={st.id}
                      onClick={() => handleOpenStage(st)}
                      disabled={!st.isUnlocked}
                      className={`text-left p-4 rounded-2xl border transition-all relative flex flex-col justify-between ${
                        st.bossStage
                          ? 'bg-amber-50/60 border-amber-300 shadow-sm'
                          : st.isUnlocked
                          ? 'bg-slate-50 border-slate-200 hover:border-cyan-400 hover:bg-white shadow-sm group'
                          : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                      }`}
                    >
                      <div>
                        {/* Top Stage Indicators */}
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200">
                            Màn {sIdx + 1}
                          </span>
                          {st.isUnlocked ? (
                            <div className="flex items-center space-x-0.5">
                              {[1, 2, 3].map(starNum => (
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

                        <div className={`text-sm font-bold leading-snug ${st.isUnlocked ? 'text-slate-900 group-hover:text-cyan-700' : 'text-slate-400'}`}>
                          {st.title}
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                          {st.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-cyan-700 font-bold">+{st.baseXP} XP</span>
                        {st.isUnlocked && (
                          <span className="text-slate-500 group-hover:text-cyan-700 flex items-center space-x-1">
                            <span>Vào</span>
                            <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: BADGES CABINET */}
      {activeTab === 'badges' && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Tủ Trưng Bày Huy Hiệu Khoa Học (16 Danh Hiệu)</h2>
            <p className="text-xs text-slate-500">Mỗi huy hiệu ghi nhận một cột mốc năng lực và phẩm chất nghiên cứu.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {BADGES_CATALOG.map((b, idx) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-cyan-300 transition-all space-y-2 group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 group-hover:scale-110 transition-transform">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                    b.rarity === 'legendary' ? 'bg-amber-50 text-amber-800 border border-amber-300' :
                    b.rarity === 'epic' ? 'bg-purple-50 text-purple-800 border border-purple-300' :
                    b.rarity === 'rare' ? 'bg-blue-50 text-blue-800 border border-blue-300' :
                    'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}>
                    {b.rarity}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
                  {b.name}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{b.description}</p>
                <div className="text-[10px] text-slate-400 pt-1 font-mono">{b.requirementDescription}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: UNLOCKABLE REWARDS */}
      {activeTab === 'rewards' && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Phần Thưởng Mở Khóa Độc Quyền</h2>
            <p className="text-xs text-slate-500">Các giao diện phòng lab, dụng cụ cao cấp và trang phục nghiên cứu (không khóa nội dung học tập bắt buộc).</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {UNLOCK_REWARDS.map(r => (
              <div key={r.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 shadow-sm">
                <span className="text-[10px] font-mono text-cyan-700 uppercase font-bold">{r.category}</span>
                <div className="text-sm font-bold text-slate-900">{r.name}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
                <div className="text-[11px] text-amber-600 font-mono pt-2">Điều kiện: {r.unlockCondition}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: LEITNER SPACED REPETITION BOX */}
      {activeTab === 'leitner' && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Hệ Thống Ôn Tập Ngắt Quãng Leitner 5 Mức</h2>
              <p className="text-xs text-slate-500">Tự động lưu các câu hỏi bạn từng làm sai để nhắc ôn theo chu kì khoa học: 1 ngày → 3 ngày → 7 ngày → 14 ngày → 30 ngày.</p>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-cyan-50 border border-cyan-200 text-xs font-bold text-cyan-800">
              Hôm nay cần ôn: {localProgress.leitnerBox1.length} thẻ
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map(boxNum => (
              <div key={boxNum} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2 shadow-sm">
                <div className="text-xs font-mono font-bold text-cyan-700">HỘP {boxNum}</div>
                <div className="text-2xl font-black text-slate-900">{boxNum === 1 ? localProgress.leitnerBox1.length : 0}</div>
                <div className="text-[11px] text-slate-600">Chu kì: {boxNum === 1 ? '1 ngày' : boxNum === 2 ? '3 ngày' : boxNum === 3 ? '7 ngày' : boxNum === 4 ? '14 ngày' : '30 ngày'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STAGE PLAY MODAL (Stage-specific GDPT 2018 interactive challenge) */}
      {activeStageModal && (() => {
        const challenge = STAGE_CHALLENGES[activeStageModal.id] || STAGE_CHALLENGES['S-Z1-01'];
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveStageModal(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
                {activeStageModal.id} // Lớp {activeStageModal.grade}
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2">{activeStageModal.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{activeStageModal.subtitle}</p>
            </div>

            {/* Quick concept */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-cyan-800 flex items-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5 text-cyan-600" />
                <span>Kiến Thức Cốt Lõi</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                {challenge.concept}
              </p>
            </div>

            {/* Interactive Concept Quiz */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                <span>Câu hỏi mở khóa màn chơi:</span>
                <button
                  onClick={() => setShowHint(true)}
                  className="text-xs text-amber-700 font-bold hover:underline flex items-center space-x-1"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>Cần gợi ý?</span>
                </button>
              </div>

              {showHint && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  💡 Gợi ý: {challenge.hint}
                </div>
              )}

              <p className="text-sm font-semibold text-slate-900">
                {challenge.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {challenge.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setQuizAnswerSelected(idx);
                      setShowExplanation(true);
                      handleAnswerStage(activeStageModal.id, activeStageModal.baseXP, opt.isCorrect);
                      if (opt.isCorrect) {
                        sound.playSuccessChime();
                        confetti({ particleCount: 40, spread: 60 });
                      } else {
                        sound.playBeep();
                      }
                    }}
                    className={`p-3 rounded-xl text-xs font-bold border text-left transition-all ${
                      quizAnswerSelected === idx
                        ? opt.isCorrect
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-rose-50 border-rose-400 text-rose-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {showExplanation && (
                <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-900 leading-relaxed animate-fade-in">
                  <span className="font-bold">Giải thích khoa học:</span> {challenge.explanation}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end space-x-3">
              <button
                onClick={() => setActiveStageModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  sound.playSuccessChime();
                  setActiveStageModal(null);
                  navigate('/lab-3d');
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:brightness-105 shadow-sm flex items-center space-x-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Vào Phòng Lab 3D</span>
              </button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
};

