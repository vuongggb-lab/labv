// src/components/periodic-table/PeriodicTableGame.tsx
// Interactive 4-Mode Periodic Table Arena (100% Bilingual VI/EN, True 18-Column Layout, Placement Game, Animated Bohr Model & Zero Spoilers)

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Atom,
  Sparkles,
  Trophy,
  RotateCcw,
  Timer,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronRight,
  Flame,
  Info,
  Clock,
  Volume2,
  VolumeX,
  Search,
  Target,
  Award,
  Layers,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PERIODIC_ELEMENTS_DATA } from '../../data/periodicTableData';
import { PeriodicElementData } from '../../types';
import { sound } from '../../services/soundService';
import { useAuth } from '../../contexts/AuthContext';

export type GameMode = 'guesser' | 'group_match' | 'periodic_grid' | 'time_attack';
export type GradeFilter = 'grade7' | 'grade8_9' | 'grade10';

const FAMILY_META: Record<
  PeriodicElementData['groupType'],
  {
    vi: string;
    en: string;
    clueVi: string;
    clueEn: string;
    tileBg: string;
    badgeBg: string;
    accentHex: string;
  }
> = {
  alpotassium: {
    vi: 'Kim loại kiềm (1A)',
    en: 'Alpotassium Metals (1A)',
    clueVi: 'Kim loại mềm, có 1 electron lớp ngoài cùng (ns¹), phản ứng mãnh liệt với nước tạo kiềm và khí H₂.',
    clueEn: 'Very soft metals with 1 valence electron (ns¹) that react vigorously with water to form alkalis and H₂.',
    tileBg: 'bg-rose-50 border-rose-300 text-rose-900 hover:border-rose-500',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-300',
    accentHex: '#e11d48',
  },
  alkaline_earth: {
    vi: 'Kim loại kiềm thổ (2A)',
    en: 'Alkaline Earth (2A)',
    clueVi: 'Kim loại có 2 electron lớp ngoài cùng (ns²), hóa trị II bền vững, tạo ion M²⁺.',
    clueEn: 'Reactive metals with 2 valence electrons (ns²) forming stable +2 cations.',
    tileBg: 'bg-orange-50 border-orange-300 text-orange-900 hover:border-orange-500',
    badgeBg: 'bg-orange-100 text-orange-800 border-orange-300',
    accentHex: '#ea580c',
  },
  transition: {
    vi: 'Kim loại chuyển tiếp (Nhóm B)',
    en: 'Transition Metals (Group B)',
    clueVi: 'Nguyên tố họ d ở giữa bảng tuần hoàn, thường có nhiều số oxi hóa và tạo ion/phức chất có màu đẹp.',
    clueEn: 'd-block metals in the center of the table, often showing multiple oxidation states and colorful complexes.',
    tileBg: 'bg-amber-50 border-amber-300 text-amber-900 hover:border-amber-500',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
    accentHex: '#d97706',
  },
  post_transition: {
    vi: 'Kim loại sau chuyển tiếp',
    en: 'Post-Transition Metals',
    clueVi: 'Kim loại nhóm p (nhóm 3A, 4A) như kim loại nhẹ tạo màng oxide bền hoặc kim loại dễ nóng chảy.',
    clueEn: 'p-block metals (Groups 3A/4A), typically malleable with lower melting points than transition metals.',
    tileBg: 'bg-teal-50 border-teal-300 text-teal-900 hover:border-teal-500',
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-300',
    accentHex: '#0d9488',
  },
  metalloid: {
    vi: 'Á kim (Bán kim loại)',
    en: 'Metalloids',
    clueVi: 'Nằm dọc đường bậc thang giữa kim loại và phi kim; là vật liệu cốt lõi cho chip bán dẫn và thủy tinh Pyrex.',
    clueEn: 'Lie along the staircase border between metals and nonmetals; essential in semiconductors and Pyrex glass.',
    tileBg: 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:border-emerald-500',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    accentHex: '#059669',
  },
  reactive_nonmetal: {
    vi: 'Phi kim điển hình',
    en: 'Reactive Nonmetals',
    clueVi: 'Phi kim nền tảng tạo nên sự sống, khí quyển và acid (thuộc nhóm 1A(H), 4A, 5A, 6A).',
    clueEn: 'Essential nonmetals forming life, air, and major acids (H, and Groups 4A, 5A, 6A).',
    tileBg: 'bg-sky-50 border-sky-300 text-sky-900 hover:border-sky-500',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-300',
    accentHex: '#0284c7',
  },
  halogen: {
    vi: 'Nhóm Halogen (7A)',
    en: 'Halogens (Group 7A)',
    clueVi: 'Phi kim hoạt động mạnh có 7 electron lớp ngoài cùng (ns²np⁵), tính oxi hóa mạnh tạo muối halide.',
    clueEn: 'Highly reactive nonmetals with 7 valence electrons (ns²np⁵) that form halide salts with metals.',
    tileBg: 'bg-indigo-50 border-indigo-300 text-indigo-900 hover:border-indigo-500',
    badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    accentHex: '#4f46e5',
  },
  noble_gas: {
    vi: 'Nhóm Khí hiếm (8A)',
    en: 'Noble Gases (Group 8A)',
    clueVi: 'Đơn nguyên tử cực bền, lớp vỏ ngoài cùng bão hòa electron (2e hoặc 8e), hầu như không phản ứng.',
    clueEn: 'Monatomic inert gases with complete outer electron shells (duet or octet), almost completely unreactive.',
    tileBg: 'bg-purple-50 border-purple-300 text-purple-900 hover:border-purple-500',
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-300',
    accentHex: '#7c3aed',
  },
};

const GROUP_MATCH_FAMILIES: PeriodicElementData['groupType'][] = [
  'halogen',
  'alpotassium',
  'alkaline_earth',
  'noble_gas',
  'reactive_nonmetal',
  'transition',
];

// Exact Bohr electron shell distribution for all 33 elements
const SHELL_MAP: Record<number, number[]> = {
  1: [1], 2: [2],
  3: [2, 1], 4: [2, 2], 5: [2, 3], 6: [2, 4], 7: [2, 5], 8: [2, 6], 9: [2, 7], 10: [2, 8],
  11: [2, 8, 1], 12: [2, 8, 2], 13: [2, 8, 3], 14: [2, 8, 4], 15: [2, 8, 5], 16: [2, 8, 6], 17: [2, 8, 7], 18: [2, 8, 8],
  19: [2, 8, 8, 1], 20: [2, 8, 8, 2],
  24: [2, 8, 13, 1], 25: [2, 8, 13, 2], 26: [2, 8, 14, 2], 29: [2, 8, 18, 1], 30: [2, 8, 18, 2], 35: [2, 8, 18, 7],
  47: [2, 8, 18, 18, 1], 50: [2, 8, 18, 18, 4], 53: [2, 8, 18, 18, 7],
  56: [2, 8, 18, 18, 8, 2], 79: [2, 8, 18, 32, 18, 1], 80: [2, 8, 18, 32, 18, 2], 82: [2, 8, 18, 32, 18, 4],
};

function getShells(z: number): number[] {
  return SHELL_MAP[z] || [2, Math.max(1, z - 2)];
}

// Animated SVG Bohr Atom Visualizer
const BohrAtomSvg: React.FC<{ element: PeriodicElementData }> = ({ element }) => {
  const shells = getShells(element.atomicNumber);
  const accent = FAMILY_META[element.groupType].accentHex;
  const cx = 96;
  const cy = 96;
  const maxR = 82;
  const minR = 24;
  const step = shells.length > 1 ? (maxR - minR) / (shells.length - 1) : 0;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 192 192" className="w-40 h-40">
        {/* Concentric electron shells */}
        {shells.map((eCount, sIdx) => {
          const r = shells.length === 1 ? 42 : minR + sIdx * step;
          const isOuter = sIdx === shells.length - 1;
          const dotsToDraw = Math.min(eCount, 18); // crisp visual density
          return (
            <g key={sIdx}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={isOuter ? accent : '#cbd5e1'}
                strokeWidth={isOuter ? 1.6 : 1}
                strokeDasharray={isOuter ? undefined : '3 3'}
                opacity={isOuter ? 0.75 : 0.7}
              />
              {Array.from({ length: dotsToDraw }).map((_, eIdx) => {
                const angle = (eIdx / dotsToDraw) * Math.PI * 2 - Math.PI / 2;
                const ex = cx + Math.cos(angle) * r;
                const ey = cy + Math.sin(angle) * r;
                return (
                  <circle
                    key={eIdx}
                    cx={ex}
                    cy={ey}
                    r={isOuter ? 3.8 : 2.6}
                    fill={isOuter ? accent : '#0284c7'}
                    stroke="#ffffff"
                    strokeWidth="0.9"
                  />
                );
              })}
            </g>
          );
        })}
        {/* Nucleus */}
        <circle cx={cx} cy={cy} r={16} fill={accent} opacity="0.16" />
        <circle cx={cx} cy={cy} r={12} fill={accent} />
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          fill="#ffffff"
          fontSize="10"
          fontWeight="800"
          fontFamily="monospace"
        >
          {element.symbol}
        </text>
      </svg>
      <div className="text-[11px] font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
        {shells.join(' · ')} e⁻
      </div>
    </div>
  );
};

interface BlitzQuestion {
  promptVi: string;
  promptEn: string;
  target: PeriodicElementData;
  options: Array<{ label: string; isCorrect: boolean }>;
}

export const PeriodicTableGame: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { recordProgress } = useAuth();

  // Core Game State
  const [activeMode, setActiveMode] = useState<GameMode>('guesser');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('grade7');
  const [selectedElement, setSelectedElement] = useState<PeriodicElementData | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isSoundMuted, setIsSoundMuted] = useState(false);

  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('labverse_periodic_highscore') || '0');
    } catch {
      return 0;
    }
  });

  const [masteredSymbols, setMasteredSymbols] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('labverse_periodic_mastered');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const playSuccess = useCallback(() => {
    if (!isSoundMuted) sound.playSuccessChime();
  }, [isSoundMuted]);

  const playFail = useCallback(() => {
    if (!isSoundMuted) sound.playBeep();
  }, [isSoundMuted]);

  const addPoints = useCallback(
    (pts: number, masteredSym?: string) => {
      setScore((prev) => {
        const next = prev + pts;
        if (next > highScore) {
          setHighScore(next);
          try {
            localStorage.setItem('labverse_periodic_highscore', String(next));
          } catch {
            // ignore
          }
        }
        return next;
      });
      if (masteredSym) {
        setMasteredSymbols((prev) => {
          if (prev.includes(masteredSym)) return prev;
          const next = [...prev, masteredSym];
          try {
            localStorage.setItem('labverse_periodic_mastered', JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
      if (pts > 0) {
        recordProgress({ xpDelta: Math.max(5, Math.round(pts / 4)), questionsDelta: 1, correctDelta: 1 });
      }
    },
    [highScore, recordProgress]
  );

  // Filtered pool by grade
  const targetElements = useMemo(() => {
    if (gradeFilter === 'grade7') {
      return PERIODIC_ELEMENTS_DATA.filter((e) => e.atomicNumber <= 20);
    }
    return PERIODIC_ELEMENTS_DATA;
  }, [gradeFilter]);

  // ==================== MODE 1: ELEMENT DETECTIVE (GUESSER) ====================
  const [guesserTarget, setGuesserTarget] = useState<PeriodicElementData>(() => targetElements[0]);
  const [cluesRevealed, setCluesRevealed] = useState(1);
  const [guesserOptions, setGuesserOptions] = useState<PeriodicElementData[]>([]);
  const [guesserFeedback, setGuesserFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [guesserPickedSym, setGuesserPickedSym] = useState<string | null>(null);
  const [lastSolvedElement, setLastSolvedElement] = useState<PeriodicElementData | null>(null);

  const initGuesserRound = useCallback(
    (avoidSym?: string) => {
      const pool = targetElements.length > 1 && avoidSym
        ? targetElements.filter((e) => e.symbol !== avoidSym)
        : targetElements;
      const randomTarget = pool[Math.floor(Math.random() * pool.length)];
      setGuesserTarget(randomTarget);
      setCluesRevealed(1);
      setGuesserFeedback(null);
      setGuesserPickedSym(null);

      const distractors = targetElements
        .filter((e) => e.symbol !== randomTarget.symbol)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      setGuesserOptions([randomTarget, ...distractors].sort(() => 0.5 - Math.random()));
    },
    [targetElements]
  );

  useEffect(() => {
    initGuesserRound();
  }, [initGuesserRound]);

  const handleGuessSubmit = (chosen: PeriodicElementData) => {
    if (guesserFeedback === 'correct') return;
    setGuesserPickedSym(chosen.symbol);

    if (chosen.symbol === guesserTarget.symbol) {
      setGuesserFeedback('correct');
      setLastSolvedElement(guesserTarget);
      const basePts = Math.max(14, 50 - (cluesRevealed - 1) * 12);
      const bonus = streak >= 2 ? 10 : 0;
      addPoints(basePts + bonus, guesserTarget.symbol);
      setStreak((prev) => prev + 1);
      playSuccess();
      if (streak + 1 >= 3) {
        confetti({ particleCount: 45, spread: 55 });
      }
    } else {
      setGuesserFeedback('wrong');
      setStreak(0);
      playFail();
      recordProgress({ questionsDelta: 1, correctDelta: 0 });
    }
  };

  // ==================== MODE 2: CHEMICAL FAMILY SORTER ====================
  const availableFamilies = useMemo(
    () =>
      GROUP_MATCH_FAMILIES.filter((f) => targetElements.some((e) => e.groupType === f)),
    [targetElements]
  );
  const [currentFamily, setCurrentFamily] = useState<PeriodicElementData['groupType']>('halogen');
  const [selectedFamilySyms, setSelectedFamilySyms] = useState<string[]>([]);
  const [familySubmitted, setFamilySubmitted] = useState(false);
  const [familyResultMsg, setFamilyResultMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!availableFamilies.includes(currentFamily)) {
      setCurrentFamily(availableFamilies[0] || 'halogen');
    }
    setSelectedFamilySyms([]);
    setFamilySubmitted(false);
    setFamilyResultMsg(null);
  }, [availableFamilies, currentFamily]);

  const handleVerifyGroup = () => {
    const required = targetElements.filter((e) => e.groupType === currentFamily);
    const reqSet = new Set(required.map((e) => e.symbol));
    const userSet = new Set(selectedFamilySyms);

    let hits = 0;
    let wrongPicks = 0;
    userSet.forEach((sym) => {
      if (reqSet.has(sym)) hits++;
      else wrongPicks++;
    });
    const missed = required.length - hits;
    setFamilySubmitted(true);

    if (hits === required.length && wrongPicks === 0) {
      setFamilyResultMsg({
        ok: true,
        text: isEn
          ? `Flawless! You found all ${required.length} elements in ${FAMILY_META[currentFamily].en} (+60 pts)!`
          : `Chính xác tuyệt đối! Bạn đã tìm đủ ${required.length} nguyên tố thuộc ${FAMILY_META[currentFamily].vi} (+60 điểm)!`,
      });
      addPoints(60);
      setStreak((s) => s + 1);
      playSuccess();
      confetti({ particleCount: 55, spread: 70 });
    } else {
      setFamilyResultMsg({
        ok: false,
        text: isEn
          ? `Found ${hits}/${required.length} • Wrong picks: ${wrongPicks} • Missed: ${missed}. Green = correct, Red = wrong, Amber dashed = missed.`
          : `Đúng ${hits}/${required.length} • Chọn nhầm: ${wrongPicks} • Bỏ sót: ${missed}. Xanh = đúng, Đỏ = nhầm, Vàng nét đứt = bỏ sót.`,
      });
      setStreak(0);
      playFail();
    }
  };

  const handleNextFamily = () => {
    const idx = availableFamilies.indexOf(currentFamily);
    const next = availableFamilies[(idx + 1) % availableFamilies.length];
    setCurrentFamily(next);
    setSelectedFamilySyms([]);
    setFamilySubmitted(false);
    setFamilyResultMsg(null);
  };

  // ==================== MODE 3: 18-COLUMN TABLE & PLACEMENT CHALLENGE ====================
  const [gridSubMode, setGridSubMode] = useState<'explore' | 'place'>('explore');
  const [gridSearch, setGridSearch] = useState('');
  const [highlightFamily, setHighlightFamily] = useState<PeriodicElementData['groupType'] | 'all'>('all');
  const [placedSymbols, setPlacedSymbols] = useState<string[]>([]);
  const [placeTarget, setPlaceTarget] = useState<PeriodicElementData | null>(null);
  const [placeFeedback, setPlaceFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const pickNextPlaceTarget = useCallback(
    (alreadyPlaced: string[]) => {
      const remaining = targetElements.filter((e) => !alreadyPlaced.includes(e.symbol));
      if (remaining.length === 0) {
        setPlaceTarget(null);
        return;
      }
      setPlaceTarget(remaining[Math.floor(Math.random() * remaining.length)]);
    },
    [targetElements]
  );

  useEffect(() => {
    setPlacedSymbols([]);
    setPlaceFeedback(null);
    pickNextPlaceTarget([]);
  }, [gradeFilter, pickNextPlaceTarget]);

  const handlePlaceSlotClick = (period: number, col: number, expectedEl: PeriodicElementData | undefined) => {
    if (!placeTarget || !expectedEl) return;
    if (placedSymbols.includes(expectedEl.symbol)) return;

    if (expectedEl.symbol === placeTarget.symbol) {
      const nextPlaced = [...placedSymbols, placeTarget.symbol];
      setPlacedSymbols(nextPlaced);
      setLastSolvedElement(placeTarget);
      addPoints(35, placeTarget.symbol);
      setStreak((s) => s + 1);
      playSuccess();
      setPlaceFeedback({
        ok: true,
        msg: isEn
          ? `Bullseye! ${placeTarget.name_iupac} (${placeTarget.symbol}) snapped into Period ${period}, Group ${placeTarget.group}!`
          : `Chuẩn xác! ${placeTarget.name_vi} (${placeTarget.symbol}) đã khớp vào Chu kì ${period}, Nhóm ${placeTarget.group}!`,
      });
      if (nextPlaced.length === targetElements.length) {
        confetti({ particleCount: 100, spread: 80 });
      }
      pickNextPlaceTarget(nextPlaced);
    } else {
      setStreak(0);
      playFail();
      setPlaceFeedback({
        ok: false,
        msg: isEn
          ? `Not quite! That slot is Period ${period}, Group ${expectedEl.group}. Hint: ${placeTarget.symbol} is in Period ${placeTarget.period}!`
          : `Chưa đúng! Ô đó thuộc Chu kì ${period}, Nhóm ${expectedEl.group}. Gợi ý: ${placeTarget.symbol} thuộc Chu kì ${placeTarget.period}!`,
      });
    }
  };

  // ==================== MODE 4: 60s BLITZ ARENA ====================
  const [isTimerEnabled, setIsTimerEnabled] = useState(true);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isTimeAttackRunning, setIsTimeAttackRunning] = useState(false);
  const [blitzAnswered, setBlitzAnswered] = useState(0);
  const [blitzCorrect, setBlitzCorrect] = useState(0);
  const [blitzRunScore, setBlitzRunScore] = useState(0);
  const [blitzFinished, setBlitzFinished] = useState(false);
  const [blitzQ, setBlitzQ] = useState<BlitzQuestion | null>(null);
  const [blitzFlash, setBlitzFlash] = useState<'correct' | 'wrong' | null>(null);

  const generateBlitzQuestion = useCallback((): BlitzQuestion => {
    const target = targetElements[Math.floor(Math.random() * targetElements.length)];
    const distractors = targetElements
      .filter((e) => e.symbol !== target.symbol)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    const kind = Math.floor(Math.random() * 5);

    if (kind === 0) {
      return {
        promptVi: `Nguyên tố "${target.name_vi}" có kí hiệu hóa học là gì?`,
        promptEn: `What is the chemical symbol of "${target.name_iupac}"?`,
        target,
        options: [target, ...distractors]
          .map((e) => ({ label: e.symbol, isCorrect: e.symbol === target.symbol }))
          .sort(() => 0.5 - Math.random()),
      };
    }
    if (kind === 1) {
      return {
        promptVi: `Kí hiệu "${target.symbol}" là của nguyên tố nào (chuẩn IUPAC)?`,
        promptEn: `Which element corresponds to symbol "${target.symbol}"?`,
        target,
        options: [target, ...distractors]
          .map((e) => ({ label: isEn ? e.name_iupac : e.name_vi, isCorrect: e.symbol === target.symbol }))
          .sort(() => 0.5 - Math.random()),
      };
    }
    if (kind === 2) {
      return {
        promptVi: `Nguyên tố có số hiệu nguyên tử Z = ${target.atomicNumber} là?`,
        promptEn: `Which element has atomic number Z = ${target.atomicNumber}?`,
        target,
        options: [target, ...distractors]
          .map((e) => ({ label: `${e.symbol} (${e.name_iupac})`, isCorrect: e.symbol === target.symbol }))
          .sort(() => 0.5 - Math.random()),
      };
    }
    if (kind === 3) {
      return {
        promptVi: `Nguyên tố ở Chu kì ${target.period}, Nhóm ${target.group} (M ≈ ${target.atomicMass}) là?`,
        promptEn: `Which element sits at Period ${target.period}, Group ${target.group} (M ≈ ${target.atomicMass})?`,
        target,
        options: [target, ...distractors]
          .map((e) => ({ label: `${e.symbol} — ${e.name_iupac}`, isCorrect: e.symbol === target.symbol }))
          .sort(() => 0.5 - Math.random()),
      };
    }
    return {
      promptVi: `Cấu hình electron "${target.electronConfiguration}" thuộc về nguyên tố nào?`,
      promptEn: `Which element has electron configuration "${target.electronConfiguration}"?`,
      target,
      options: [target, ...distractors]
        .map((e) => ({ label: `${e.symbol} (Z=${e.atomicNumber})`, isCorrect: e.symbol === target.symbol }))
        .sort(() => 0.5 - Math.random()),
    };
  }, [targetElements, isEn]);

  useEffect(() => {
    if (!isTimeAttackRunning || !isTimerEnabled) return;
    if (timeLeft <= 0) {
      setIsTimeAttackRunning(false);
      setBlitzFinished(true);
      playSuccess();
      confetti({ particleCount: 80, spread: 70 });
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [isTimeAttackRunning, timeLeft, isTimerEnabled, playSuccess]);

  const startBlitz = () => {
    setTimeLeft(60);
    setBlitzAnswered(0);
    setBlitzCorrect(0);
    setBlitzRunScore(0);
    setBlitzFinished(false);
    setStreak(0);
    setIsTimeAttackRunning(true);
    setBlitzQ(generateBlitzQuestion());
  };

  const handleBlitzPick = (isCorrect: boolean) => {
    if (!blitzQ) return;
    setBlitzAnswered((n) => n + 1);
    if (isCorrect) {
      const nextStreak = streak + 1;
      const mult = nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
      const pts = 20 * mult;
      setBlitzCorrect((n) => n + 1);
      setBlitzRunScore((s) => s + pts);
      setStreak(nextStreak);
      setLastSolvedElement(blitzQ.target);
      addPoints(pts, blitzQ.target.symbol);
      playSuccess();
      setBlitzFlash('correct');
    } else {
      setStreak(0);
      playFail();
      setBlitzFlash('wrong');
      recordProgress({ questionsDelta: 1, correctDelta: 0 });
    }
    setTimeout(() => {
      setBlitzFlash(null);
      setBlitzQ(generateBlitzQuestion());
    }, 220);
  };

  // ==================== INSPECTOR CARD VISIBILITY (ZERO SPOILERS!) ====================
  const isSpoilerHidden =
    (activeMode === 'guesser' && guesserFeedback !== 'correct') ||
    (activeMode === 'time_attack' && isTimeAttackRunning) ||
    (activeMode === 'periodic_grid' && gridSubMode === 'place' && placeTarget !== null && !lastSolvedElement);

  const inspectedElement: PeriodicElementData | null = useMemo(() => {
    if (activeMode === 'periodic_grid' && gridSubMode === 'explore') {
      return selectedElement || targetElements[0];
    }
    if (activeMode === 'group_match') {
      return selectedElement || lastSolvedElement || null;
    }
    if (isSpoilerHidden) return null;
    return lastSolvedElement || selectedElement || null;
  }, [activeMode, gridSubMode, selectedElement, targetElements, lastSolvedElement, isSpoilerHidden]);

  // Build 18-column Periodic Table lookup map (with resilient group->column fallback)
  const periodsToShow = gradeFilter === 'grade7' ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6];
  const cellLookup = useMemo(() => {
    const GROUP_TO_COL: Record<string, number> = {
      '1A': 1, '2A': 2, '3B': 3, '4B': 4, '5B': 5, '6B': 6, '7B': 7, '8B': 8,
      '1B': 11, '2B': 12, '3A': 13, '4A': 14, '5A': 15, '6A': 16, '7A': 17, '8A': 18,
    };
    const map = new Map<string, PeriodicElementData>();
    targetElements.forEach((el) => {
      const col = el.column ?? GROUP_TO_COL[el.group];
      if (col) {
        map.set(`${el.period}-${col}`, el);
      }
    });
    return map;
  }, [targetElements]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-5">
      {/* ==================== TOP HEADER & SCOREBOARD ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-200 mb-1.5">
            <Atom className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isEn ? 'Periodic Table Arena • IUPAC Standard' : 'Đấu Trường Bảng Tuần Hoàn • Chuẩn GDPT 2018'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {isEn ? (
              <>Periodic Table <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">Chemistry Game</span></>
            ) : (
              <>Game Bảng Tuần Hoàn <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">Hóa Học</span></>
            )}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isEn
              ? 'Master 33 core elements with Bohr atomic shells, a real 18-column placement challenge, family sorting & 60s Blitz.'
              : 'Chinh phục 33 nguyên tố trọng tâm với mô hình nguyên tử Bohr, lưới 18 cột chuẩn IUPAC, ghép họ & đua tốc độ 60 giây.'}
          </p>
        </div>

        {/* Live Score, Best Record, Combo, Mastered & Sound */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
            <Trophy className="w-4 h-4 text-amber-600" />
            <div>
              <div className="text-[10px] text-amber-700 uppercase font-mono font-bold">{isEn ? 'Score' : 'Điểm'}</div>
              <div className="text-base font-black text-amber-700 leading-tight">{score}</div>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 px-3.5 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
            <Award className="w-4 h-4 text-indigo-600" />
            <div>
              <div className="text-[10px] text-indigo-700 uppercase font-mono font-bold">{isEn ? 'Best' : 'Kỷ lục'}</div>
              <div className="text-base font-black text-indigo-700 leading-tight">{highScore}</div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 px-3.5 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
            <Flame className="w-4 h-4 text-orange-500" />
            <div>
              <div className="text-[10px] text-orange-700 uppercase font-mono font-bold">Combo</div>
              <div className="text-base font-black text-orange-600 leading-tight">{streak}x</div>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <div>
              <div className="text-[10px] text-emerald-700 uppercase font-mono font-bold">{isEn ? 'Mastered' : 'Thuộc'}</div>
              <div className="text-base font-black text-emerald-700 leading-tight">
                {masteredSymbols.length}/{PERIODIC_ELEMENTS_DATA.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !isSoundMuted;
              setIsSoundMuted(next);
              sound.setMuted(next);
            }}
            className="p-2.5 rounded-2xl bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors shadow-sm"
            title={isSoundMuted ? (isEn ? 'Unmute sound' : 'Bật âm thanh') : (isEn ? 'Mute sound' : 'Tắt âm thanh')}
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-cyan-600" />}
          </button>
        </div>
      </div>

      {/* ==================== MODE & GRADE BAR ==================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-3 rounded-2xl shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'guesser' as const, icon: HelpCircle, label: isEn ? '1. Element Detective' : '1. Thám Tử Nguyên Tố' },
            { id: 'group_match' as const, icon: Sparkles, label: isEn ? '2. Family Sorter' : '2. Ghép Theo Họ' },
            { id: 'periodic_grid' as const, icon: Layers, label: isEn ? '3. 18-Col Table & Placement' : '3. Bảng 18 Cột & Đặt Ô' },
            { id: 'time_attack' as const, icon: Timer, label: isEn ? '4. 60s Blitz' : '4. Đua 60 Giây' },
          ].map((m) => {
            const Icon = m.icon;
            const isActive = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveMode(m.id);
                  if (m.id === 'time_attack') {
                    setTimeLeft(60);
                    setIsTimeAttackRunning(false);
                    setBlitzFinished(false);
                  }
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  isActive
                    ? m.id === 'time_attack'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                      : 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Grade Scope Selector */}
        <div className="flex items-center space-x-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
          {[
            { id: 'grade7' as const, label: isEn ? 'Grade 7 (First 20)' : 'Lớp 7 (20 nguyên tố)' },
            { id: 'grade8_9' as const, label: isEn ? 'Grades 8–9 (33 Core)' : 'Lớp 8–9 (33 nguyên tố)' },
            { id: 'grade10' as const, label: isEn ? 'Grade 10+ (Orbitals)' : 'Lớp 10+ (Cấu hình e)' },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGradeFilter(g.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                gradeFilter === g.id
                  ? 'bg-cyan-100 text-cyan-800 border border-cyan-300'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== MAIN ARENA LAYOUT ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: ACTIVE GAME MODE (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* ---------- MODE 1: ELEMENT DETECTIVE ---------- */}
          {activeMode === 'guesser' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-cyan-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {isEn ? 'Mystery Element Detective' : 'Thử Thách: Thám Tử Nguyên Tố Bí Ẩn'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isEn
                        ? 'Fewer clues = higher reward! Inspector card unlocks once you crack the mystery.'
                        : 'Đoán càng ít manh mối điểm càng cao! Thẻ nguyên tử Bohr sẽ mở khóa ngay khi bạn đoán đúng.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => initGuesserRound(guesserTarget.symbol)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200 flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Skip / New' : 'Đổi câu khác'}</span>
                </button>
              </div>

              {/* Progressive 4-Clue Stack */}
              <div className="space-y-2.5">
                {/* Clue 1 */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 font-bold mb-1 flex items-center justify-between">
                    <span>{isEn ? 'Clue 1: Position & Atomic Mass' : 'Manh Mối 1: Vị Trí & Khối Lượng'}</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">50 pts</span>
                  </div>
                  <div className="text-sm text-slate-700">
                    {isEn ? (
                      <>
                        Located in <strong className="text-cyan-800">Period {guesserTarget.period}</strong>,{' '}
                        <strong className="text-cyan-800">Group {guesserTarget.group}</strong> ({FAMILY_META[guesserTarget.groupType].en}). Atomic mass ≈{' '}
                        <strong className="font-mono text-amber-700">{guesserTarget.atomicMass} amu</strong>.
                      </>
                    ) : (
                      <>
                        Thuộc <strong className="text-cyan-800">Chu kì {guesserTarget.period}</strong>,{' '}
                        <strong className="text-cyan-800">Nhóm {guesserTarget.group}</strong> ({FAMILY_META[guesserTarget.groupType].vi}). Nguyên tử khối ≈{' '}
                        <strong className="font-mono text-amber-700">{guesserTarget.atomicMass} amu</strong>.
                      </>
                    )}
                  </div>
                </div>

                {/* Clue 2 */}
                {cluesRevealed >= 2 ? (
                  <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200 animate-fade-in">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-700 font-bold mb-1 flex items-center justify-between">
                      <span>{isEn ? 'Clue 2: Electron Config & State' : 'Manh Mối 2: Cấu Hình Electron & Thể'}</span>
                      <span className="text-emerald-700 font-bold">38 pts</span>
                    </div>
                    <div className="text-sm text-slate-700">
                      {isEn ? (
                        <>
                          Electron configuration: <strong className="font-mono text-cyan-800">{guesserTarget.electronConfiguration}</strong>. At 25°C:{' '}
                          <strong className="text-amber-700">{guesserTarget.colorAtRoomTemp_en || guesserTarget.standardState}</strong>.
                        </>
                      ) : (
                        <>
                          Cấu hình electron: <strong className="font-mono text-cyan-800">{guesserTarget.electronConfiguration}</strong>. Ở 25°C:{' '}
                          <strong className="text-amber-700">{guesserTarget.colorAtRoomTemp}</strong>.
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCluesRevealed(2)}
                    className="w-full p-3 rounded-2xl border border-dashed border-slate-300 hover:border-cyan-500 bg-slate-50 text-xs font-bold text-slate-600 hover:text-cyan-700 flex items-center justify-center space-x-2 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Reveal Clue 2: Electron Config (−12 pts)' : 'Mở Manh Mối 2: Cấu hình electron (−12 điểm)'}</span>
                  </button>
                )}

                {/* Clue 3 */}
                {cluesRevealed >= 3 ? (
                  <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 animate-fade-in">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-bold mb-1 flex items-center justify-between">
                      <span>{isEn ? 'Clue 3: Real-World Applications' : 'Manh Mối 3: Ứng Dụng Thực Tiễn'}</span>
                      <span className="text-emerald-700 font-bold">26 pts</span>
                    </div>
                    <div className="text-sm text-slate-700 leading-relaxed">
                      {isEn ? (guesserTarget.applications_en || guesserTarget.applications) : guesserTarget.applications}
                    </div>
                  </div>
                ) : (
                  cluesRevealed >= 2 && (
                    <button
                      type="button"
                      onClick={() => setCluesRevealed(3)}
                      className="w-full p-3 rounded-2xl border border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 text-xs font-bold text-slate-600 hover:text-amber-700 flex items-center justify-center space-x-2 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Reveal Clue 3: Applications (−12 pts)' : 'Mở Manh Mối 3: Ứng dụng thực tiễn (−12 điểm)'}</span>
                    </button>
                  )
                )}

                {/* Clue 4 */}
                {cluesRevealed >= 4 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 animate-fade-in">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-bold mb-1 flex items-center justify-between">
                      <span>{isEn ? 'Clue 4: Verified Fun Fact' : 'Manh Mối 4: Sự Thật Thú Vị'}</span>
                      <span className="text-emerald-700 font-bold">14 pts</span>
                    </div>
                    <div className="text-sm text-slate-700 leading-relaxed italic">
                      "{isEn ? (guesserTarget.verifiedFunFact_en || guesserTarget.verifiedFunFact) : guesserTarget.verifiedFunFact}"
                    </div>
                  </div>
                ) : (
                  cluesRevealed >= 3 && (
                    <button
                      type="button"
                      onClick={() => setCluesRevealed(4)}
                      className="w-full p-3 rounded-2xl border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 text-xs font-bold text-slate-600 hover:text-emerald-700 flex items-center justify-center space-x-2 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Reveal Clue 4: Fun Fact (−12 pts)' : 'Mở Manh Mối 4: Sự thật thú vị (−12 điểm)'}</span>
                    </button>
                  )
                )}
              </div>

              {/* Feedback Banner */}
              {guesserFeedback === 'correct' && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 flex flex-wrap items-center justify-between gap-2 text-sm font-bold animate-fade-in">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      {isEn
                        ? `Spot on! It’s ${guesserTarget.name_iupac} (${guesserTarget.symbol}, Z=${guesserTarget.atomicNumber})!`
                        : `Chính xác tuyệt vời! Đó chính là ${guesserTarget.name_vi} (${guesserTarget.symbol}, Z=${guesserTarget.atomicNumber})!`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => initGuesserRound(guesserTarget.symbol)}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center space-x-1"
                  >
                    <span>{isEn ? 'Next Mystery' : 'Câu tiếp theo'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {guesserFeedback === 'wrong' && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 flex items-center space-x-2 text-xs sm:text-sm font-bold animate-fade-in">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>
                    {isEn
                      ? 'Not quite! Open another clue or try a different element.'
                      : 'Chưa đúng! Hãy mở thêm manh mối hoặc chọn lại đáp án khác.'}
                  </span>
                </div>
              )}

              {/* 4 Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {guesserOptions.map((opt) => {
                  const isSolved = guesserFeedback === 'correct';
                  const isCorrectOpt = opt.symbol === guesserTarget.symbol;
                  const wasWrongPick = guesserPickedSym === opt.symbol && !isCorrectOpt;
                  return (
                    <button
                      key={opt.symbol}
                      type="button"
                      disabled={isSolved}
                      onClick={() => handleGuessSubmit(opt)}
                      className={`p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                        isSolved && isCorrectOpt
                          ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                          : wasWrongPick
                          ? 'bg-rose-50 border-rose-400'
                          : 'bg-slate-50 border-slate-200 hover:border-cyan-400 hover:bg-white shadow-sm'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-lg font-black text-cyan-700 font-mono group-hover:scale-105 transition-transform shadow-sm">
                          {opt.symbol}
                        </div>
                        <div className="text-left">
                          <div className="text-sm font-extrabold text-slate-900">{opt.name_iupac}</div>
                          {!isEn && <div className="text-xs text-slate-500">{opt.name_vi}</div>}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------- MODE 2: CHEMICAL FAMILY SORTER ---------- */}
          {activeMode === 'group_match' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className={`inline-block text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border mb-1 ${FAMILY_META[currentFamily].badgeBg}`}>
                    {isEn ? 'Target Chemical Family' : 'Họ Nguyên Tố Mục Tiêu'}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    {isEn ? FAMILY_META[currentFamily].en : FAMILY_META[currentFamily].vi}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isEn ? FAMILY_META[currentFamily].clueEn : FAMILY_META[currentFamily].clueVi}
                  </p>
                </div>

                <select
                  className="bg-slate-50 text-xs font-bold text-cyan-800 border border-slate-300 rounded-xl px-3 py-2 shrink-0"
                  value={currentFamily}
                  onChange={(e) => {
                    setCurrentFamily(e.target.value as PeriodicElementData['groupType']);
                    setSelectedFamilySyms([]);
                    setFamilySubmitted(false);
                    setFamilyResultMsg(null);
                  }}
                >
                  {availableFamilies.map((fam) => (
                    <option key={fam} value={fam}>
                      {isEn ? FAMILY_META[fam].en : FAMILY_META[fam].vi}
                    </option>
                  ))}
                </select>
              </div>

              {/* Element Tile Picker */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {targetElements.map((elem) => {
                  const isSelected = selectedFamilySyms.includes(elem.symbol);
                  const belongs = elem.groupType === currentFamily;
                  let cls = isSelected
                    ? 'bg-gradient-to-b from-cyan-600 to-blue-600 text-white border-cyan-500 shadow-md scale-[1.03]'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-cyan-300';

                  if (familySubmitted) {
                    if (isSelected && belongs) cls = 'bg-emerald-500 text-white border-emerald-600 shadow-md';
                    else if (isSelected && !belongs) cls = 'bg-rose-500 text-white border-rose-600';
                    else if (!isSelected && belongs) cls = 'bg-amber-50 border-2 border-dashed border-amber-500 text-amber-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400 opacity-50';
                  }

                  return (
                    <button
                      key={elem.symbol}
                      type="button"
                      onClick={() => {
                        setSelectedElement(elem);
                        if (familySubmitted) return;
                        setSelectedFamilySyms((prev) =>
                          isSelected ? prev.filter((s) => s !== elem.symbol) : [...prev, elem.symbol]
                        );
                        setFamilyResultMsg(null);
                      }}
                      className={`p-2.5 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${cls}`}
                    >
                      <span className="text-[9px] opacity-75 font-mono">{elem.atomicNumber}</span>
                      <span className="text-base font-black font-mono leading-tight">{elem.symbol}</span>
                      <span className="text-[9px] truncate max-w-full">{elem.name_iupac}</span>
                    </button>
                  );
                })}
              </div>

              {familyResultMsg && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs font-bold ${
                    familyResultMsg.ok
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  {familyResultMsg.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs text-slate-500 font-medium">
                  {isEn ? `Selected: ${selectedFamilySyms.length} element(s)` : `Đã chọn: ${selectedFamilySyms.length} nguyên tố`}
                </span>
                <div className="flex items-center gap-2">
                  {familySubmitted ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFamilySyms([]);
                          setFamilySubmitted(false);
                          setFamilyResultMsg(null);
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800"
                      >
                        {isEn ? 'Retry' : 'Thử lại'}
                      </button>
                      <button
                        type="button"
                        onClick={handleNextFamily}
                        className="px-5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-cyan-600 to-blue-600 text-white flex items-center space-x-1.5 shadow-sm"
                      >
                        <span>{isEn ? 'Next Family' : 'Họ Tiếp Theo'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleVerifyGroup}
                      className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm flex items-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isEn ? 'Verify Family Selection' : 'Kiểm Tra Kết Quả'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------- MODE 3: TRUE 18-COLUMN PERIODIC TABLE + PLACEMENT GAME ---------- */}
          {activeMode === 'periodic_grid' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
              {/* Submode Switcher: Explore vs Place-Element Challenge */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setGridSubMode('explore')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      gridSubMode === 'explore' ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🔍 {isEn ? 'Explore 18-Col Table' : 'Khám Phá 18 Cột'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGridSubMode('place');
                      setLastSolvedElement(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
                      gridSubMode === 'place' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Target className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Placement Challenge' : 'Thử Thách Đặt Ô'}</span>
                  </button>
                </div>

                {gridSubMode === 'explore' ? (
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={gridSearch}
                      onChange={(e) => setGridSearch(e.target.value)}
                      placeholder={isEn ? 'Search H, Fe, Gold, 26...' : 'Tìm H, Fe, Đồng, 26...'}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-lg border border-cyan-200">
                      {placedSymbols.length}/{targetElements.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacedSymbols([]);
                        setPlaceFeedback(null);
                        pickNextPlaceTarget([]);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isEn ? 'Reset' : 'Làm mới'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Placement Challenge Prompt Card */}
              {gridSubMode === 'place' && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-50 via-sky-50 to-indigo-50 border border-cyan-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {placeTarget ? (
                    <>
                      <div className="flex items-center space-x-3">
                        <div className="w-14 h-14 rounded-2xl bg-white border-2 border-cyan-400 shadow flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] font-mono text-slate-500">Z={placeTarget.atomicNumber}</span>
                          <span className="text-xl font-black font-mono text-cyan-700 leading-none">{placeTarget.symbol}</span>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-cyan-800 uppercase tracking-wider">
                            {isEn ? 'Click the exact cell for this element:' : 'Nhấp vào đúng ô của nguyên tố sau:'}
                          </div>
                          <div className="text-base font-black text-slate-900">
                            {isEn ? placeTarget.name_iupac : placeTarget.name_vi}
                          </div>
                          <div className="text-xs font-mono text-slate-600">
                            {placeTarget.electronConfiguration} • {isEn ? FAMILY_META[placeTarget.groupType].en : FAMILY_META[placeTarget.groupType].vi}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => pickNextPlaceTarget(placedSymbols)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-cyan-400 text-xs font-bold text-slate-700 self-start sm:self-center"
                      >
                        {isEn ? 'Skip' : 'Đổi nguyên tố'}
                      </button>
                    </>
                  ) : (
                    <div className="w-full text-center py-2 font-extrabold text-emerald-800 text-sm">
                      🎉 {isEn ? 'Incredible! You placed EVERY element accurately on the Periodic Table!' : 'Xuất sắc! Bạn đã xếp chuẩn xác TOÀN BỘ nguyên tố lên Bảng Tuần Hoàn!'}
                    </div>
                  )}
                </div>
              )}

              {gridSubMode === 'place' && placeFeedback && (
                <div
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold ${
                    placeFeedback.ok ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  {placeFeedback.msg}
                </div>
              )}

              {/* Family Color Legend (Explore mode) */}
              {gridSubMode === 'explore' && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHighlightFamily('all')}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      highlightFamily === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isEn ? 'All Families' : 'Tất cả họ'}
                  </button>
                  {(Object.keys(FAMILY_META) as PeriodicElementData['groupType'][]).map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      onClick={() => setHighlightFamily(highlightFamily === fam ? 'all' : fam)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${
                        highlightFamily === fam ? 'ring-2 ring-slate-900 ' + FAMILY_META[fam].badgeBg : FAMILY_META[fam].badgeBg + ' opacity-85 hover:opacity-100'
                      }`}
                    >
                      {isEn ? FAMILY_META[fam].en : FAMILY_META[fam].vi}
                    </button>
                  ))}
                </div>
              )}

              {/* TRUE 18-COLUMN PERIODIC TABLE GRID */}
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[680px] space-y-1">
                  {/* Column Group Headers (1..18) */}
                  <div className="grid grid-cols-[26px_repeat(18,minmax(0,1fr))] gap-1 text-center text-[9px] font-mono font-bold text-slate-400">
                    <div />
                    {Array.from({ length: 18 }, (_, i) => (
                      <div key={i + 1}>{i + 1}</div>
                    ))}
                  </div>

                  {periodsToShow.map((period) => (
                    <div key={period} className="grid grid-cols-[26px_repeat(18,minmax(0,1fr))] gap-1 items-center">
                      <div className="text-[10px] font-mono font-black text-slate-400 text-center">P{period}</div>
                      {Array.from({ length: 18 }, (_, cIdx) => {
                        const col = cIdx + 1;
                        const el = cellLookup.get(`${period}-${col}`);
                        if (!el) {
                          return <div key={col} className="h-11 rounded-lg bg-slate-50/40" />;
                        }

                        if (gridSubMode === 'place') {
                          const isPlaced = placedSymbols.includes(el.symbol);
                          return (
                            <button
                              key={col}
                              type="button"
                              onClick={() => handlePlaceSlotClick(period, col, el)}
                              className={`h-11 rounded-lg border flex flex-col items-center justify-center transition-all ${
                                isPlaced
                                  ? FAMILY_META[el.groupType].tileBg + ' font-bold shadow-xs'
                                  : 'bg-slate-100 border-dashed border-slate-300 hover:border-cyan-500 hover:bg-cyan-50 text-slate-400'
                              }`}
                              title={isPlaced ? `${el.symbol} - ${el.name_iupac}` : `P${period}, C${col}`}
                            >
                              {isPlaced ? (
                                <>
                                  <span className="text-[8px] font-mono leading-none opacity-75">{el.atomicNumber}</span>
                                  <span className="text-xs font-black font-mono leading-tight">{el.symbol}</span>
                                </>
                              ) : (
                                <span className="text-[9px] font-mono font-bold">?</span>
                              )}
                            </button>
                          );
                        }

                        // Explore Mode Tile
                        const q = gridSearch.trim().toLowerCase();
                        const matchesSearch =
                          !q ||
                          el.symbol.toLowerCase().includes(q) ||
                          el.name_iupac.toLowerCase().includes(q) ||
                          el.name_vi.toLowerCase().includes(q) ||
                          String(el.atomicNumber) === q;
                        const matchesFam = highlightFamily === 'all' || el.groupType === highlightFamily;
                        const isDimmed = !matchesSearch || !matchesFam;
                        const isSelected = selectedElement?.symbol === el.symbol;

                        return (
                          <button
                            key={col}
                            type="button"
                            onClick={() => setSelectedElement(el)}
                            className={`h-11 rounded-lg border flex flex-col items-center justify-center transition-all ${
                              FAMILY_META[el.groupType].tileBg
                            } ${isSelected ? 'ring-2 ring-slate-900 scale-110 z-10 shadow-md' : ''} ${
                              isDimmed ? 'opacity-20' : 'opacity-100'
                            }`}
                            title={`${el.atomicNumber} ${el.symbol} - ${isEn ? el.name_iupac : el.name_vi}`}
                          >
                            <span className="text-[8px] font-mono leading-none opacity-75">{el.atomicNumber}</span>
                            <span className="text-xs font-black font-mono leading-tight">{el.symbol}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------- MODE 4: 60s BLITZ ARENA ---------- */}
          {activeMode === 'time_attack' && (
            <div className="bg-white border border-amber-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {isEn ? '60-Second Chemistry Blitz' : 'Đấu Trường Tốc Độ 60 Giây'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isEn
                      ? '5 rotating question formats! Build combos for ×2 and ×3 score multipliers.'
                      : 'Xoay vòng 5 dạng câu hỏi (kí hiệu, tên, số Z, vị trí, cấu hình e). Giữ chuỗi combo để nhân ×2 / ×3 điểm!'}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsTimerEnabled(!isTimerEnabled)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      isTimerEnabled
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {isTimerEnabled
                      ? (isEn ? 'Timer ON' : 'Đang bật đồng hồ')
                      : (isEn ? 'Relaxed (No Timer)' : 'Thư giãn (Tắt giờ)')}
                  </button>

                  {isTimerEnabled && (
                    <div className={`flex items-center space-x-1.5 text-base font-mono font-black px-3.5 py-1.5 rounded-xl border ${
                      timeLeft <= 10 && isTimeAttackRunning
                        ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      <Clock className="w-4 h-4" />
                      <span>{timeLeft}s</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Countdown Bar */}
              {isTimeAttackRunning && isTimerEnabled && (
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      timeLeft <= 10 ? 'bg-rose-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'
                    }`}
                    style={{ width: `${(timeLeft / 60) * 100}%` }}
                  />
                </div>
              )}

              {blitzFinished ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-100 border border-amber-300 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-amber-600" />
                  </div>
                  <h4 className="text-2xl font-black text-slate-900">
                    {isEn ? 'Time’s Up! Blitz Complete!' : 'Hết Giờ! Hoàn Thành Đường Đua!'}
                  </h4>
                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                      <div className="text-[10px] font-mono uppercase text-amber-700 font-bold">{isEn ? 'Run Score' : 'Điểm Lượt'}</div>
                      <div className="text-xl font-black text-amber-800">{blitzRunScore}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] font-mono uppercase text-emerald-700 font-bold">{isEn ? 'Correct' : 'Đúng'}</div>
                      <div className="text-xl font-black text-emerald-800">{blitzCorrect}/{blitzAnswered}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-cyan-50 border border-cyan-200">
                      <div className="text-[10px] font-mono uppercase text-cyan-700 font-bold">{isEn ? 'Accuracy' : 'Chính xác'}</div>
                      <div className="text-xl font-black text-cyan-800">
                        {blitzAnswered ? Math.round((blitzCorrect / blitzAnswered) * 100) : 0}%
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={startBlitz}
                    className="px-6 py-3 rounded-2xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:brightness-105 shadow-md"
                  >
                    {isEn ? 'PLAY AGAIN' : 'CHƠI LẠI PHÁ KỶ LỤC'}
                  </button>
                </div>
              ) : !isTimeAttackRunning ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                    <Timer className="w-8 h-8 text-amber-600" />
                  </div>
                  <h4 className="text-lg font-black text-slate-900">
                    {isEn ? 'Ready for the 60-Second Blitz?' : 'Sẵn Sàng Thử Thách Tốc Độ 60 Giây?'}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {isEn
                      ? 'Answer rapid-fire questions on symbols, IUPAC names, atomic numbers, groups, and electron configurations.'
                      : 'Trả lời liên hoàn câu hỏi về kí hiệu, tên IUPAC, số hiệu Z, vị trí ô và cấu hình electron.'}
                  </p>
                  <button
                    type="button"
                    onClick={startBlitz}
                    className="px-7 py-3 rounded-2xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:brightness-105 shadow-md active:scale-95"
                  >
                    {isEn ? 'START BLITZ NOW' : 'BẮT ĐẦU ĐUA NGAY'}
                  </button>
                </div>
              ) : (
                blitzQ && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                      <span>{isEn ? `Answered: ${blitzAnswered}` : `Đã trả lời: ${blitzAnswered}`}</span>
                      <span className="text-amber-700 font-mono">
                        {isEn ? `Multiplier: ×${streak >= 6 ? 3 : streak >= 3 ? 2 : 1}` : `Hệ số điểm: ×${streak >= 6 ? 3 : streak >= 3 ? 2 : 1}`}
                      </span>
                    </div>

                    <div
                      className={`p-5 rounded-2xl border-2 text-center space-y-2 transition-colors ${
                        blitzFlash === 'correct'
                          ? 'bg-emerald-50 border-emerald-400'
                          : blitzFlash === 'wrong'
                          ? 'bg-rose-50 border-rose-400'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <span className="text-[11px] text-amber-700 font-mono uppercase font-bold">
                        {isEn ? 'Rapid-Fire Question' : 'Câu Hỏi Tốc Độ'}
                      </span>
                      <div className="text-base sm:text-lg font-black text-slate-900">
                        {isEn ? blitzQ.promptEn : blitzQ.promptVi}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {blitzQ.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleBlitzPick(opt.isCorrect)}
                          className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 hover:border-amber-400 hover:bg-white text-center font-mono text-base font-extrabold text-slate-900 transition-all shadow-sm active:scale-98"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {!isTimerEnabled && (
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setIsTimeAttackRunning(false);
                            setBlitzFinished(true);
                          }}
                          className="text-xs font-bold text-slate-500 hover:text-slate-900 underline"
                        >
                          {isEn ? 'Finish & View Summary' : 'Kết thúc & Xem tổng kết'}
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* ==================== RIGHT COLUMN: BOHR ATOM & ELEMENT INSPECTOR (NO SPOILERS!) ==================== */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4 sticky top-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5" />
                <span>{isEn ? 'Element & Bohr Inspector' : 'Thẻ Nguyên Tố & Mô Hình Bohr'}</span>
              </span>
              <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-bold">
                IUPAC
              </span>
            </div>

            {inspectedElement ? (
              <div className="space-y-4">
                {/* Bohr Model + Atomic Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                  <BohrAtomSvg element={inspectedElement} />
                  <div className="pt-1">
                    <div className="text-xs text-slate-500 font-mono">
                      Z = {inspectedElement.atomicNumber} • {inspectedElement.atomicMass} amu
                    </div>
                    <div className="text-lg font-black text-slate-900">{inspectedElement.name_iupac}</div>
                    {!isEn && <div className="text-xs text-slate-500">{inspectedElement.name_vi}</div>}
                    <span className={`inline-block mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${FAMILY_META[inspectedElement.groupType].badgeBg}`}>
                      {isEn ? FAMILY_META[inspectedElement.groupType].en : FAMILY_META[inspectedElement.groupType].vi}
                    </span>
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 uppercase">{isEn ? 'Period' : 'Chu kì'}</div>
                    <div className="font-bold text-slate-800">
                      {isEn ? `Period ${inspectedElement.period}` : `Chu kì ${inspectedElement.period}`}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 uppercase">{isEn ? 'Group' : 'Nhóm'}</div>
                    <div className="font-bold text-slate-800">
                      {isEn ? `Group ${inspectedElement.group}` : `Nhóm ${inspectedElement.group}`}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
                    <div className="text-[10px] text-slate-500 uppercase">{isEn ? 'Electron Configuration' : 'Cấu hình electron'}</div>
                    <div className="font-mono font-bold text-cyan-800 text-xs">{inspectedElement.electronConfiguration}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 uppercase">{isEn ? 'Valences' : 'Hóa trị'}</div>
                    <div className="font-bold text-amber-700">{inspectedElement.commonValences.join(', ')}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 uppercase">{isEn ? 'Electronegativity' : 'Độ âm điện'}</div>
                    <div className="font-bold text-slate-800">
                      {inspectedElement.electronegativity ?? (isEn ? 'N/A' : 'Không có')}
                    </div>
                  </div>
                </div>

                {/* Applications */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="font-bold text-cyan-800 text-[11px]">{isEn ? 'Applications:' : 'Ứng dụng:'}</div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    {isEn ? (inspectedElement.applications_en || inspectedElement.applications) : inspectedElement.applications}
                  </p>
                </div>

                {/* Fun Fact */}
                <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs space-y-1">
                  <div className="font-bold text-amber-800 text-[11px] flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>{isEn ? 'Verified Fun Fact:' : 'Sự thật thú vị:'}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed text-[11px] italic">
                    "{isEn ? (inspectedElement.verifiedFunFact_en || inspectedElement.verifiedFunFact) : inspectedElement.verifiedFunFact}"
                  </p>
                </div>
              </div>
            ) : (
              /* Anti-Spoiler Locked Mystery Vault */
              <div className="py-10 px-4 text-center space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-200/80 flex items-center justify-center text-slate-500">
                  {isSpoilerHidden ? <EyeOff className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
                </div>
                <div className="text-sm font-extrabold text-slate-800">
                  {isEn ? 'Mystery Answer Locked' : 'Đang Che Đáp Án Bí Ẩn'}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isEn
                    ? 'Solve the current challenge to unlock the interactive Bohr Atomic Model and full element dossier!'
                    : 'Hãy trả lời đúng câu hỏi hiện tại để mở khóa mô hình lớp vỏ electron Bohr và hồ sơ chi tiết nguyên tố!'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
