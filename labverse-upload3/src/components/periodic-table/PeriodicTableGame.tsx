// src/components/periodic-table/PeriodicTableGame.tsx
// Interactive 4-Mode Periodic Table Gamified Learning Module for Grades 7-10

import React, { useState, useEffect, useMemo } from 'react';
import {
  Atom,
  Sparkles,
  Trophy,
  RotateCcw,
  Timer,
  Eye,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronRight,
  Flame,
  Zap,
  Info,
  Clock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PERIODIC_ELEMENTS_DATA } from '../../data/periodicTableData';
import { PeriodicElementData } from '../../types/curriculum';
import { sound } from '../../services/soundService';

export type GameMode = 'drag_drop' | 'group_match' | 'guesser' | 'time_attack';
export type GradeFilter = 'grade7' | 'grade8_9' | 'grade10';

export const PeriodicTableGame: React.FC = () => {
  // Game Setup State
  const [activeMode, setActiveMode] = useState<GameMode>('guesser');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('grade7');
  const [selectedElement, setSelectedElement] = useState<PeriodicElementData | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  // Filtered elements according to selected grade
  const targetElements = useMemo(() => {
    if (gradeFilter === 'grade7') {
      // 20 first elements
      return PERIODIC_ELEMENTS_DATA.filter(e => e.atomicNumber <= 20);
    }
    // Grades 8-10 includes extended elements
    return PERIODIC_ELEMENTS_DATA;
  }, [gradeFilter]);

  // Mode 3: Guesser State
  const [guesserTarget, setGuesserTarget] = useState<PeriodicElementData>(() => targetElements[0]);
  const [cluesRevealed, setCluesRevealed] = useState(1);
  const [guesserOptions, setGuesserOptions] = useState<PeriodicElementData[]>([]);
  const [guesserFeedback, setGuesserFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Mode 2: Group Matching State
  const [currentGroupMatch, setCurrentGroupMatch] = useState<{
    groupType: PeriodicElementData['groupType'];
    labelVi: string;
    description: string;
  }>({
    groupType: 'halogen',
    labelVi: 'Nhóm Halogen (Nhóm 7A)',
    description: 'Chọn tất cả các nguyên tố phi kim hoạt động mạnh thuộc nhóm 7A.',
  });
  const [selectedGroupElementSymbols, setSelectedGroupElementSymbols] = useState<string[]>([]);
  const [groupFeedback, setGroupFeedback] = useState<string | null>(null);

  // Mode 4: Time Attack State
  const [isTimerEnabled, setIsTimerEnabled] = useState(true);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isTimeAttackRunning, setIsTimeAttackRunning] = useState(false);
  const [timeAttackQuestionsAnswered, setTimeAttackQuestionsAnswered] = useState(0);

  // Sound Mute Toggle
  const [isSoundMuted, setIsSoundMuted] = useState(false);

  // Setup new round for Guesser Mode
  const initGuesserRound = () => {
    const randomTarget = targetElements[Math.floor(Math.random() * targetElements.length)];
    setGuesserTarget(randomTarget);
    setCluesRevealed(1);
    setGuesserFeedback(null);

    // Pick 3 random distractors
    const distractors = targetElements
      .filter(e => e.symbol !== randomTarget.symbol)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    const options = [randomTarget, ...distractors].sort(() => 0.5 - Math.random());
    setGuesserOptions(options);
  };

  useEffect(() => {
    initGuesserRound();
  }, [gradeFilter, targetElements]);

  // Timer logic for Time Attack
  useEffect(() => {
    if (!isTimeAttackRunning || !isTimerEnabled) return;

    if (timeLeft <= 0) {
      setIsTimeAttackRunning(false);
      sound.playSuccessChime();
      confetti({ particleCount: 70, spread: 60 });
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimeAttackRunning, timeLeft, isTimerEnabled]);

  // Handle Guesser Answer
  const handleGuessSubmit = (chosen: PeriodicElementData) => {
    if (guesserFeedback !== null) return;

    if (chosen.symbol === guesserTarget.symbol) {
      setGuesserFeedback('correct');
      const pointsEarned = Math.max(10, 50 - (cluesRevealed - 1) * 12);
      setScore(prev => prev + pointsEarned);
      setStreak(prev => prev + 1);
      sound.playSuccessChime();

      if (streak + 1 >= 3) {
        confetti({ particleCount: 40, spread: 50 });
      }

      setTimeout(() => {
        initGuesserRound();
      }, 1500);
    } else {
      setGuesserFeedback('wrong');
      setStreak(0);
      sound.playBeep();
      setTimeout(() => {
        setGuesserFeedback(null);
      }, 1200);
    }
  };

  // Group Matching Verification
  const handleVerifyGroup = () => {
    const requiredElements = targetElements.filter(e => e.groupType === currentGroupMatch.groupType);
    const requiredSymbols = new Set(requiredElements.map(e => e.symbol));
    const userSymbols = new Set(selectedGroupElementSymbols);

    let isAllCorrect = true;
    for (const sym of requiredSymbols) {
      if (!userSymbols.has(sym)) {
        isAllCorrect = false;
        break;
      }
    }
    for (const sym of userSymbols) {
      if (!requiredSymbols.has(sym)) {
        isAllCorrect = false;
        break;
      }
    }

    if (isAllCorrect) {
      setGroupFeedback('Chính xác tuyệt đối! Bạn đã tìm đúng toàn bộ nguyên tố trong nhóm.');
      setScore(prev => prev + 60);
      sound.playSuccessChime();
      confetti({ particleCount: 50, spread: 70 });
    } else {
      setGroupFeedback('Chưa chính xác hoàn toàn. Hãy xem lại cấu hình electron hoặc vị trí cột!');
      sound.playBeep();
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Top Header & Navigation Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-200 mb-1.5">
            <Atom className="w-3.5 h-3.5 text-cyan-600" />
            <span>Đấu Trường Bảng Tuần Hoàn // GDPT 2018</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Game Bảng Tuần Hoàn <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">Hóa Học</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Khám phá 20 nguyên tố đầu tiên & kim loại chuyển tiếp qua 4 chế độ tương tác sinh động.
          </p>
        </div>

        {/* Score & Streak Stats */}
        <div className="flex items-center space-x-3 shrink-0">
          <div className="bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
            <Trophy className="w-4 h-4 text-amber-600" />
            <div>
              <div className="text-[10px] text-amber-700 uppercase font-mono font-bold">Điểm</div>
              <div className="text-base font-black text-amber-700">{score}</div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 px-4 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
            <Flame className="w-4 h-4 text-orange-500" />
            <div>
              <div className="text-[10px] text-orange-700 uppercase font-mono font-bold">Combo</div>
              <div className="text-base font-black text-orange-600">{streak}x</div>
            </div>
          </div>

          <button
            onClick={() => setIsSoundMuted(!isSoundMuted)}
            className="p-2.5 rounded-2xl bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors shadow-sm"
            title={isSoundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-600" />}
          </button>
        </div>
      </div>

      {/* Mode & Level Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-3 rounded-2xl shadow-sm">
        {/* Game Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveMode('guesser')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeMode === 'guesser'
                ? 'bg-cyan-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>1. Đoán Nguyên Tố</span>
          </button>

          <button
            onClick={() => setActiveMode('group_match')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeMode === 'group_match'
                ? 'bg-cyan-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>2. Ghép Theo Nhóm</span>
          </button>

          <button
            onClick={() => setActiveMode('drag_drop')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeMode === 'drag_drop'
                ? 'bg-cyan-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Atom className="w-3.5 h-3.5" />
            <span>3. Lưới Tuần Hoàn</span>
          </button>

          <button
            onClick={() => {
              setActiveMode('time_attack');
              setTimeLeft(60);
              setIsTimeAttackRunning(false);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeMode === 'time_attack'
                ? 'bg-amber-500 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>4. Đua Thời Gian</span>
          </button>
        </div>

        {/* Grade Filters */}
        <div className="flex items-center space-x-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setGradeFilter('grade7')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
              gradeFilter === 'grade7'
                ? 'bg-cyan-100 text-cyan-800 border border-cyan-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lớp 7 (20 nguyên tố)
          </button>
          <button
            onClick={() => setGradeFilter('grade8_9')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
              gradeFilter === 'grade8_9'
                ? 'bg-cyan-100 text-cyan-800 border border-cyan-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lớp 8–9 (Hóa trị & Nhóm)
          </button>
          <button
            onClick={() => setGradeFilter('grade10')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
              gradeFilter === 'grade10'
                ? 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lớp 10 (Cấu hình e & Bán kính)
          </button>
        </div>
      </div>

      {/* Main Interactive Play Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Main Game Canvas: 8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* MODE 1: GUESSER GAME */}
          {activeMode === 'guesser' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center">
                    <HelpCircle className="w-4 h-4 text-cyan-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Thử Thách: Đoán Nguyên Tố Bí Ẩn</h3>
                    <p className="text-xs text-slate-500">
                      Mỗi manh mối hé lộ sẽ giảm điểm thưởng. Hãy đoán khi bạn đã nắm chắc!
                    </p>
                  </div>
                </div>
                <button
                  onClick={initGuesserRound}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Đổi câu khác</span>
                </button>
              </div>

              {/* Progressive Clue Cards */}
              <div className="space-y-3">
                {/* Clue 1: General Category & Period */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 font-bold mb-1 flex items-center justify-between">
                    <span>Manh Mối 1: Vị Trí & Khối Lượng</span>
                    <span className="text-emerald-600 font-bold">50 Điểm</span>
                  </div>
                  <div className="text-sm text-slate-700">
                    Thuộc <span className="text-cyan-800 font-semibold">Chu kì {guesserTarget.period}</span>,{' '}
                    <span className="text-cyan-800 font-semibold">Nhóm {guesserTarget.group}</span>. Khối lượng nguyên tử xấp xỉ{' '}
                    <span className="font-mono text-amber-700 font-bold">{guesserTarget.atomicMass}</span> amu.
                  </div>
                </div>

                {/* Clue 2: Electron Configuration */}
                {cluesRevealed >= 2 ? (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-indigo-200 animate-fade-in">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-700 font-bold mb-1 flex items-center justify-between">
                      <span>Manh Mối 2: Cấu Hình Electron & Trạng Thái</span>
                      <span className="text-emerald-600 font-bold">38 Điểm</span>
                    </div>
                    <div className="text-sm text-slate-700">
                      Cấu hình electron: <span className="font-mono text-cyan-800 font-bold">{guesserTarget.electronConfiguration}</span>. Ở 25°C là chất{' '}
                      <span className="text-amber-700 font-semibold">{guesserTarget.standardState === 'gas' ? 'khí' : guesserTarget.standardState === 'liquid' ? 'lỏng' : 'rắn'}</span>.
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setCluesRevealed(2)}
                    className="w-full p-3 rounded-2xl border border-dashed border-slate-300 hover:border-cyan-500 bg-slate-50 text-xs font-bold text-slate-600 hover:text-cyan-700 flex items-center justify-center space-x-2 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Mở Manh Mối 2: Cấu hình electron (-12 điểm thưởng)</span>
                  </button>
                )}

                {/* Clue 3: Properties & Applications */}
                {cluesRevealed >= 3 ? (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-amber-200 animate-fade-in">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-bold mb-1 flex items-center justify-between">
                      <span>Manh Mối 3: Ứng Dụng Thực Tiễn</span>
                      <span className="text-emerald-600 font-bold">26 Điểm</span>
                    </div>
                    <div className="text-sm text-slate-700 leading-relaxed">
                      {guesserTarget.applications}
                    </div>
                  </div>
                ) : (
                  cluesRevealed >= 2 && (
                    <button
                      onClick={() => setCluesRevealed(3)}
                      className="w-full p-3 rounded-2xl border border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 text-xs font-bold text-slate-600 hover:text-amber-700 flex items-center justify-center space-x-2 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Mở Manh Mối 3: Ứng dụng đời sống (-12 điểm thưởng)</span>
                    </button>
                  )
                )}

                {/* Clue 4: Verified Fun Fact */}
                {cluesRevealed >= 4 ? (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-emerald-200 animate-fade-in">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-bold mb-1 flex items-center justify-between">
                      <span>Manh Mối 4: Sự Thật Thú Vị</span>
                      <span className="text-emerald-600 font-bold">14 Điểm</span>
                    </div>
                    <div className="text-sm text-slate-700 leading-relaxed italic">
                      "{guesserTarget.verifiedFunFact}"
                    </div>
                  </div>
                ) : (
                  cluesRevealed >= 3 && (
                    <button
                      onClick={() => setCluesRevealed(4)}
                      className="w-full p-3 rounded-2xl border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 text-xs font-bold text-slate-600 hover:text-emerald-700 flex items-center justify-center space-x-2 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Mở Manh Mối 4: Sự thật đặc biệt (-12 điểm thưởng)</span>
                    </button>
                  )
                )}
              </div>

              {/* Feedback Alert */}
              {guesserFeedback === 'correct' && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 flex items-center space-x-2 text-sm font-bold animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Chính xác tuyệt vời! Đó chính là {guesserTarget.name_vi} ({guesserTarget.symbol}).</span>
                </div>
              )}
              {guesserFeedback === 'wrong' && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 flex items-center space-x-2 text-sm font-bold animate-fade-in">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>Chưa đúng! Hãy đọc kỹ lại các manh mối và thử chọn đáp án khác.</span>
                </div>
              )}

              {/* 4 Multiple Choice Options */}
              <div className="grid grid-cols-2 gap-3.5 pt-2">
                {guesserOptions.map(opt => (
                  <button
                    key={opt.symbol}
                    onClick={() => handleGuessSubmit(opt)}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-cyan-400 hover:bg-white transition-all flex items-center justify-between group active:scale-98 shadow-sm"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-lg font-black text-cyan-700 font-mono group-hover:scale-110 transition-transform shadow-sm">
                        {opt.symbol}
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
                          {opt.name_iupac}
                        </div>
                        <div className="text-xs text-slate-500">{opt.name_vi}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODE 2: GROUP MATCHING GAME */}
          {activeMode === 'group_match' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{currentGroupMatch.labelVi}</h3>
                  <p className="text-xs text-slate-500">{currentGroupMatch.description}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    className="bg-slate-50 text-xs font-bold text-cyan-700 border border-slate-200 rounded-xl px-3 py-1.5"
                    value={currentGroupMatch.groupType}
                    onChange={(e) => {
                      const val = e.target.value as PeriodicElementData['groupType'];
                      setSelectedGroupElementSymbols([]);
                      setGroupFeedback(null);
                      if (val === 'alkali') {
                        setCurrentGroupMatch({
                          groupType: 'alkali',
                          labelVi: 'Kim Loại Kiềm (Nhóm 1A)',
                          description: 'Gồm Li, Na, K... rất mềm, phản ứng mãnh liệt với nước.',
                        });
                      } else if (val === 'alkaline_earth') {
                        setCurrentGroupMatch({
                          groupType: 'alkaline_earth',
                          labelVi: 'Kim Loại Kiềm Thổ (Nhóm 2A)',
                          description: 'Gồm Be, Mg, Ca, Ba... tạo ion điện tích 2+.',
                        });
                      } else if (val === 'halogen') {
                        setCurrentGroupMatch({
                          groupType: 'halogen',
                          labelVi: 'Nhóm Halogen (Nhóm 7A)',
                          description: 'Gồm F, Cl, Br, I... có 7 electron lớp ngoài cùng.',
                        });
                      } else if (val === 'noble_gas') {
                        setCurrentGroupMatch({
                          groupType: 'noble_gas',
                          labelVi: 'Nhóm Khí Hiếm (Nhóm 8A)',
                          description: 'Gồm He, Ne, Ar... lớp ngoài cùng bão hòa 8 electron cực bền.',
                        });
                      }
                    }}
                  >
                    <option value="halogen">Nhóm Halogen (7A)</option>
                    <option value="alkali">Kim Loại Kiềm (1A)</option>
                    <option value="alkaline_earth">Kiềm Thổ (2A)</option>
                    <option value="noble_gas">Khí Hiếm (8A)</option>
                  </select>
                </div>
              </div>

              {/* Element Chips for Group Matching */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
                {targetElements.map(elem => {
                  const isSelected = selectedGroupElementSymbols.includes(elem.symbol);
                  return (
                    <button
                      key={elem.symbol}
                      onClick={() => {
                        setSelectedGroupElementSymbols(prev =>
                          isSelected ? prev.filter(s => s !== elem.symbol) : [...prev, elem.symbol]
                        );
                        setGroupFeedback(null);
                      }}
                      className={`p-3 rounded-2xl flex flex-col items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-gradient-to-b from-cyan-600 to-blue-600 text-white font-bold shadow-md scale-105 border-2 border-cyan-400'
                          : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-[10px] opacity-70 font-mono">{elem.atomicNumber}</span>
                      <span className="text-base font-black font-mono">{elem.symbol}</span>
                      <span className="text-[10px] truncate max-w-full">{elem.name_iupac}</span>
                    </button>
                  );
                })}
              </div>

              {groupFeedback && (
                <div className="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-900 text-xs font-bold">
                  {groupFeedback}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={handleVerifyGroup}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:brightness-105 shadow-sm flex items-center space-x-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kiểm tra kết quả nhóm</span>
                </button>
              </div>
            </div>
          )}

          {/* MODE 3: DRAG & DROP / PERIODIC GRID OVERVIEW */}
          {activeMode === 'drag_drop' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Lưới Bảng Tuần Hoàn (Nhấp để xem chi tiết)</h3>
                <span className="text-xs text-cyan-700 font-mono">Đầy đủ 20 nguyên tố đầu + mở rộng</span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {targetElements.map(el => (
                  <button
                    key={el.symbol}
                    onClick={() => setSelectedElement(el)}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-cyan-400 hover:bg-white transition-all text-center group shadow-sm"
                  >
                    <div className="text-[9px] text-slate-400 font-mono">{el.atomicNumber}</div>
                    <div className="text-lg font-black text-cyan-700 font-mono group-hover:scale-110 transition-transform">
                      {el.symbol}
                    </div>
                    <div className="text-[10px] text-slate-700 truncate">{el.name_iupac}</div>
                    <div className="text-[9px] text-amber-700 font-mono">{el.atomicMass}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODE 4: TIME ATTACK */}
          {activeMode === 'time_attack' && (
            <div className="bg-white border border-amber-200 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Chế Độ: Đua Thời Gian 60 Giây</h3>
                  <p className="text-xs text-slate-500">Trả lời nhanh nhất có thể. Không bị phạt khi chọn sai.</p>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setIsTimerEnabled(!isTimerEnabled)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                      isTimerEnabled
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isTimerEnabled ? 'Đang bật đồng hồ' : 'Chế độ thư giãn (Tắt giờ)'}
                  </button>

                  {isTimerEnabled && (
                    <div className="flex items-center space-x-1.5 text-base font-mono font-black text-amber-700 bg-amber-50 px-3.5 py-1.5 rounded-xl border border-amber-200">
                      <Clock className="w-4 h-4" />
                      <span>{timeLeft}s</span>
                    </div>
                  )}
                </div>
              </div>

              {!isTimeAttackRunning ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                    <Timer className="w-8 h-8 text-amber-600" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900">Sẵn Sàng Thử Thách Tốc Độ?</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Bạn sẽ có 60 giây để trả lời hàng loạt câu hỏi nhận diện ký hiệu, hóa trị và vị trí nguyên tố.
                  </p>
                  <button
                    onClick={() => {
                      setTimeLeft(60);
                      setIsTimeAttackRunning(true);
                      setTimeAttackQuestionsAnswered(0);
                    }}
                    className="px-6 py-3 rounded-2xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:brightness-105 shadow-sm active:scale-95"
                  >
                    BẮT ĐẦU ĐUA NGAY
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                    <span className="text-xs text-amber-700 font-mono uppercase font-bold">Câu hỏi tốc độ</span>
                    <div className="text-lg font-black text-slate-900">
                      Nguyên tố <span className="text-cyan-700">{guesserTarget.name_vi}</span> có ký hiệu hóa học là gì?
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {guesserOptions.map(opt => (
                      <button
                        key={opt.symbol}
                        onClick={() => {
                          if (opt.symbol === guesserTarget.symbol) {
                            setScore(prev => prev + 25);
                            setTimeAttackQuestionsAnswered(prev => prev + 1);
                            sound.playSuccessChime();
                          } else {
                            sound.playBeep();
                          }
                          initGuesserRound();
                        }}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-400 text-center font-mono text-xl font-bold text-amber-700 hover:bg-white transition-all shadow-sm"
                      >
                        {opt.symbol}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column (Element Inspector Details Card: 4 cols) */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4 sticky top-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5" />
                <span>Thẻ Chi Tiết Nguyên Tố</span>
              </span>
              <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-bold">
                Đã duyệt
              </span>
            </div>

            {selectedElement || guesserTarget ? (
              (() => {
                const elem = selectedElement || guesserTarget;
                return (
                  <div className="space-y-4">
                    {/* Big Atomic Box */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-cyan-200 text-center space-y-1">
                      <div className="text-xs text-slate-500 font-mono">Số hiệu Z = {elem.atomicNumber}</div>
                      <div className="text-4xl font-black text-cyan-700 font-mono tracking-wider">
                        {elem.symbol}
                      </div>
                      <div className="text-base font-bold text-slate-900">{elem.name_iupac}</div>
                      <div className="text-xs text-slate-500">{elem.name_vi}</div>
                      <div className="inline-block mt-1 text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                        {elem.atomicMass} amu
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-500 uppercase">Chu kì</div>
                        <div className="font-bold text-slate-800">Chu kì {elem.period}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-500 uppercase">Nhóm</div>
                        <div className="font-bold text-slate-800">Nhóm {elem.group}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
                        <div className="text-[10px] text-slate-500 uppercase">Cấu hình electron</div>
                        <div className="font-mono font-bold text-cyan-800 text-xs">{elem.electronConfiguration}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-500 uppercase">Hóa trị thường gặp</div>
                        <div className="font-bold text-amber-700">{elem.commonValences.join(', ')}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] text-slate-500 uppercase">Độ âm điện</div>
                        <div className="font-bold text-slate-800">{elem.electronegativity ?? 'Không có'}</div>
                      </div>
                    </div>

                    {/* Applications */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="font-bold text-cyan-800 text-[11px]">Ứng dụng:</div>
                      <p className="text-slate-600 leading-relaxed text-[11px]">{elem.applications}</p>
                    </div>

                    {/* Fun Fact */}
                    <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs space-y-1">
                      <div className="font-bold text-amber-800 text-[11px] flex items-center space-x-1">
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        <span>Sự thật thú vị:</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed text-[11px] italic">"{elem.verifiedFunFact}"</p>
                    </div>
                  </div>
                );
              })()
            ) : (
              <p className="text-xs text-slate-500 text-center py-8">Nhấp vào một nguyên tố để xem thông tin chi tiết.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

