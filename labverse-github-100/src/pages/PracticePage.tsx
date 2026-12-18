// src/pages/PracticePage.tsx
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sparkles,
  Scale,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Award,
  Zap,
  Atom,
  Dna
} from 'lucide-react';
import { checkEquationBalance } from '../services/chemistryParser';
import { BalanceCheckResult, QuizQuestion } from '../types';
import { quizBank } from '../data/quizzes';
import { storageService } from '../services/storage';
import { sound } from '../services/soundService';
import { MemeToast } from '../components/common/MemeToast';
import { ChemMeme, getMemeByTrigger } from '../data/memes';
import { PhysicsSimulatorModule } from '../components/practice/PhysicsSimulatorModule';
import { BiologySimulatorModule } from '../components/practice/BiologySimulatorModule';

interface PracticePageProps {
  memeMode: boolean;
}

export const PracticePage: React.FC<PracticePageProps> = ({ memeMode }) => {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language.startsWith('en') ? 'en' : 'vi') as 'vi' | 'en';
  const isEn = i18n.language.startsWith('en');
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<'balancer' | 'physics' | 'biology' | 'quiz'>(() => {
    const tab = searchParams.get('tab');
    return tab === 'physics' || tab === 'biology' || tab === 'quiz' ? tab : 'balancer';
  });

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'balancer' || tab === 'physics' || tab === 'biology' || tab === 'quiz') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Balancer state
  const [equationInput, setEquationInput] = useState('Fe + O2 -> Fe2O3');
  const [balanceResult, setBalanceResult] = useState<BalanceCheckResult | null>(() => checkEquationBalance('Fe + O2 -> Fe2O3'));

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Meme Toast
  const [activeMeme, setActiveMeme] = useState<ChemMeme | null>(null);

  const sampleEquations = [
    {
      label: currentLang === 'en' ? 'Fe + O₂ → Fe₂O₃ (Iron oxidation)' : 'Fe + O₂ → Fe₂O₃ (Sắt cháy trong oxi)',
      eq: 'Fe + O2 -> Fe2O3',
      balanced: '4Fe + 3O2 -> 2Fe2O3'
    },
    {
      label: currentLang === 'en' ? 'KMnO₄ + HCl → KCl + MnCl₂ + Cl₂ + H₂O (Redox reaction)' : 'KMnO₄ + HCl → KCl + MnCl₂ + Cl₂ + H₂O (Oxi hóa - khử)',
      eq: 'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O',
      balanced: '2KMnO4 + 16HCl -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O'
    },
    {
      label: currentLang === 'en' ? 'Al + H₂SO₄ → Al₂(SO₄)₃ + H₂ (Aluminum acid displacement)' : 'Al + H₂SO₄ → Al₂(SO₄)₃ + H₂ (Nhôm tác dụng acid)',
      eq: 'Al + H2SO4 -> Al2(SO4)3 + H2',
      balanced: '2Al + 3H2SO4 -> Al2(SO4)3 + 3H2'
    },
    {
      label: currentLang === 'en' ? 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O (Limewater turbid)' : 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O (Nước vôi trong vẩn đục)',
      eq: 'Ca(OH)2 + CO2 -> CaCO3 + H2O',
      balanced: 'Ca(OH)2 + CO2 -> CaCO3 + H2O'
    },
    // --- 7 PHƯƠNG TRÌNH THỰC HÀNH THPT (LỚP 10 - 11 - 12 CT GDPT 2018) ---
    {
      label: currentLang === 'en' 
        ? '[Grade 10] Na₂S₂O₃ + H₂SO₄ → Na₂SO₄ + S↓ + SO₂↑ + H₂O (Reaction Rate)' 
        : '[THPT Lớp 10] Na₂S₂O₃ + H₂SO₄ → Na₂SO₄ + S↓ + SO₂↑ + H₂O (Tốc độ phản ứng - Thí nghiệm dấu thập)',
      eq: 'Na2S2O3 + H2SO4 -> Na2SO4 + S + SO2 + H2O',
      balanced: 'Na2S2O3 + H2SO4 -> Na2SO4 + S + SO2 + H2O'
    },
    {
      label: currentLang === 'en'
        ? '[Grade 10] Cl₂ + NaBr → NaCl + Br₂ (Halogen Displacement)'
        : '[THPT Lớp 10] Cl₂ + NaBr → NaCl + Br₂ (Chlorine đẩy Bromine khỏi muối - Halogen)',
      eq: 'Cl2 + NaBr -> NaCl + Br2',
      balanced: 'Cl2 + 2NaBr -> 2NaCl + Br2'
    },
    {
      label: currentLang === 'en'
        ? '[Grade 11] CuSO₄ + NH₃ + H₂O → Cu(OH)₂↓ + (NH₄)₂SO₄ (Precipitate)'
        : '[THPT Lớp 11] CuSO₄ + NH₃ + H₂O → Cu(OH)₂↓ + (NH₄)₂SO₄ (Tạo kết tủa xanh nhạt Cu(OH)₂)',
      eq: 'CuSO4 + NH3 + H2O -> Cu(OH)2 + (NH4)2SO4',
      balanced: 'CuSO4 + 2NH3 + 2H2O -> Cu(OH)2 + (NH4)2SO4'
    },
    {
      label: currentLang === 'en'
        ? '[Grade 11] Cu(OH)₂ + NH₃ → [Cu(NH₃)₄](OH)₂ (Deep Blue Complex)'
        : '[THPT Lớp 11] Cu(OH)₂ + NH₃ → [Cu(NH₃)₄](OH)₂ (Hòa tan Cu(OH)₂ tạo phức xanh lam thẫm)',
      eq: 'Cu(OH)2 + NH3 -> [Cu(NH3)4](OH)2',
      balanced: 'Cu(OH)2 + 4NH3 -> [Cu(NH3)4](OH)2'
    },
    {
      label: currentLang === 'en'
        ? '[Grade 11] C₃H₅(OH)₃ + Cu(OH)₂ → [C₃H₅(OH)₂O]₂Cu + H₂O (Polyalcohol Complex)'
        : '[THPT Lớp 11] C₃H₅(OH)₃ + Cu(OH)₂ → [C₃H₅(OH)₂O]₂Cu + H₂O (Nhận biết Glycerol / Polyalcohol kề nhau)',
      eq: 'C3H5(OH)3 + Cu(OH)2 -> [C3H5(OH)2O]2Cu + H2O',
      balanced: '2C3H5(OH)3 + Cu(OH)2 -> [C3H5(OH)2O]2Cu + 2H2O'
    },
    {
      label: currentLang === 'en'
        ? '[Grade 12] C₆H₁₂O₆ + Cu(OH)₂ + NaOH → C₆H₁₁O₇Na + Cu₂O↓ + H₂O (Glucose Oxidation)'
        : '[THPT Lớp 12] C₆H₁₂O₆ + Cu(OH)₂ + NaOH → C₆H₁₁O₇Na + Cu₂O↓ + H₂O (Glucose khử Cu(OH)₂ khi đun nóng)',
      eq: 'C6H12O6 + Cu(OH)2 + NaOH -> C6H11O7Na + Cu2O + H2O',
      balanced: 'C6H12O6 + 2Cu(OH)2 + NaOH -> C6H11O7Na + Cu2O + 3H2O'
    },
    {
      label: currentLang === 'en'
        ? '[Grade 12] C₆H₅NH₂ + Br₂ → C₆H₂Br₃NH₂↓ + HBr (Aniline White Precipitate)'
        : '[THPT Lớp 12] C₆H₅NH₂ + Br₂ → C₆H₂Br₃NH₂↓ + HBr (Nhận biết Aniline bằng nước Bromine tạo kết tủa trắng)',
      eq: 'C6H5NH2 + Br2 -> C6H2Br3NH2 + HBr',
      balanced: 'C6H5NH2 + 3Br2 -> C6H2Br3NH2 + 3HBr'
    },
  ];

  const handleCheckBalance = () => {
    const res = checkEquationBalance(equationInput);
    setBalanceResult(res);

    if (res.isBalanced) {
      sound.playSuccessChime();
      storageService.recordQuizAnswer('balancing', true);
      if (memeMode) {
        const meme = getMemeByTrigger('balance_success');
        if (meme) setActiveMeme(meme);
      }
    } else {
      sound.playMemeBoing();
      storageService.recordQuizAnswer('balancing', false);
      if (memeMode) {
        const meme = getMemeByTrigger('balance_fail');
        if (meme) setActiveMeme(meme);
      }
    }
  };

  const currentQuestion: QuizQuestion = quizBank[currentQuizIndex];

  const handleSelectQuizOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitQuizAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);

    const isCorrect = selectedOption === currentQuestion.correctIndex;
    if (isCorrect) {
      sound.playSuccessChime();
      setQuizScore(prev => prev + 1);
      storageService.recordQuizAnswer(currentQuestion.topicId, true);
    } else {
      sound.playMemeBoing();
      storageService.recordQuizAnswer(currentQuestion.topicId, false);
    }
  };

  const handleNextQuizQuestion = () => {
    if (currentQuizIndex < quizBank.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setShowHint(false);
    } else {
      // Quiz finished
      if (quizScore >= quizBank.length - 1 && memeMode) {
        const meme = getMemeByTrigger('quiz_perfect');
        if (meme) setActiveMeme(meme);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
          <Zap className="w-3.5 h-3.5 text-cyan-600" />
          <span>{isEn ? 'Personalized Practice Module // GDPT 2018' : 'Module Luyện Tập Cá Nhân Hóa // GDPT 2018'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 tracking-tight">
          {t('practice.title')}
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-xl">
          {t('practice.subtitle')}
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('balancer')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'balancer'
            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
            : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
        >
          <Scale className="w-4 h-4" />
          <span>{t('practice.balancerTab')}</span>
        </button>

        <button
          onClick={() => setActiveTab('physics')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'physics'
            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
            : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
        >
          <Atom className="w-4 h-4 text-cyan-400" />
          <span>{isEn ? 'Physics Simulator' : 'Mô Phỏng Vật Lý KHTN'}</span>
        </button>

        <button
          onClick={() => setActiveTab('biology')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'biology'
            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
            : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
        >
          <Dna className="w-4 h-4 text-emerald-400" />
          <span>{isEn ? 'Biology Simulator' : 'Mô Phỏng Sinh Học KHTN'}</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'quiz'
            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-sm'
            : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{t('practice.quizTab')} ({quizBank.length} {isEn ? 'Qs' : 'câu'})</span>
        </button>
      </div>

      {/* TAB 1: CHEMICAL EQUATION BALANCER */}
      {activeTab === 'balancer' && (
        <div className="space-y-6">

          {/* Input Box Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-sm">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              {isEn
                ? 'Enter Chemical Equation to Verify (supports parentheses, brackets & subscripts):'
                : 'Nhập Phương Trình Cần Kiểm Tra (Hỗ trợ ngoặc đơn, ngoặc vuông và chỉ số):'}
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                value={equationInput}
                onChange={(e) => setEquationInput(e.target.value)}
                placeholder={t('practice.inputPlaceholder')}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 font-mono text-sm text-cyan-800 font-bold placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 shadow-sm w-full"
              />
              <button
                onClick={handleCheckBalance}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm transition-all flex items-center justify-center space-x-2 flex-shrink-0 active:scale-95"
              >
                <Scale className="w-4 h-4" />
                <span>{t('practice.checkBtn')}</span>
              </button>
            </div>

            {/* Sample equation suggestions */}
            <div className="pt-2">
              <span className="text-[11px] font-bold text-slate-500 block mb-2">
                {t('practice.sampleEquations')}
              </span>
              <div className="flex flex-wrap gap-2">
                {sampleEquations.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setEquationInput(sample.eq);
                      setBalanceResult(checkEquationBalance(sample.eq));
                    }}
                    className="text-[11px] px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors flex items-center space-x-1 font-medium hover:border-cyan-400"
                  >
                    <span>{sample.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Diagnostic Results Card */}
          {balanceResult && (
            <div className={`p-6 rounded-3xl border transition-all space-y-6 shadow-sm ${balanceResult.isBalanced
              ? 'bg-emerald-50/60 border-emerald-200'
              : 'bg-rose-50/60 border-rose-200'
              }`}>

              {/* Status Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${balanceResult.isBalanced
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                    : 'bg-rose-100 text-rose-700 border border-rose-300'
                    }`}>
                    {balanceResult.isBalanced ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {balanceResult.generalFeedback[currentLang]}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {balanceResult.nextStepPrompt[currentLang]}
                    </p>
                  </div>
                </div>

                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider ${balanceResult.isBalanced
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}>
                  {balanceResult.isBalanced ? (isEn ? 'BALANCED' : 'ĐÃ CÂN BẰNG') : (isEn ? 'UNBALANCED' : 'CHƯA CÂN BẰNG')}
                </span>
              </div>

              {/* Elements Comparison Table */}
              <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 px-4">{isEn ? 'Element' : 'Nguyên Tố'}</th>
                      <th className="py-2.5 px-4">{t('practice.lhsTitle')}</th>
                      <th className="py-2.5 px-4">{t('practice.rhsTitle')}</th>
                      <th className="py-2.5 px-4">{isEn ? 'Conservation Status' : 'Trạng Thái Bảo Toàn'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {Array.from(new Set([
                      ...Object.keys(balanceResult.lhsElements),
                      ...Object.keys(balanceResult.rhsElements)
                    ])).map(el => {
                      const lhs = balanceResult.lhsElements[el] || 0;
                      const rhs = balanceResult.rhsElements[el] || 0;
                      const match = lhs === rhs;

                      return (
                        <tr key={el} className={match ? 'hover:bg-slate-50' : 'bg-rose-50/50'}>
                          <td className="py-2.5 px-4 font-bold text-cyan-800">{el}</td>
                          <td className="py-2.5 px-4 text-slate-700">{lhs} {isEn ? 'atoms' : 'nguyên tử'}</td>
                          <td className="py-2.5 px-4 text-slate-700">{rhs} {isEn ? 'atoms' : 'nguyên tử'}</td>
                          <td className="py-2.5 px-4 font-sans">
                            {match ? (
                              <span className="text-emerald-700 font-bold flex items-center space-x-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{isEn ? 'Conserved (=)' : 'Bảo toàn (=)'}</span>
                              </span>
                            ) : (
                              <span className="text-rose-700 font-bold flex items-center space-x-1">
                                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                                <span>
                                  {isEn
                                    ? `Off by ${Math.abs(lhs - rhs)} (${lhs > rhs ? 'LHS excess' : 'RHS excess'})`
                                    : `Lệch ${Math.abs(lhs - rhs)} (${lhs > rhs ? 'Thừa trái' : 'Thừa phải'})`}
                                </span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mismatch hints list */}
              {balanceResult.mismatches.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                    {t('practice.unbalancedTitle')}
                  </div>
                  <div className="space-y-2">
                    {balanceResult.mismatches.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white border border-rose-200 text-xs text-slate-700 flex items-start space-x-2 shadow-sm"
                      >
                        <span className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                        <div>
                          <span className="font-bold text-cyan-800 mr-2">{m.element}:</span>
                          <span>{m.hint[currentLang]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      )}

      {/* TAB 2: PHYSICS SIMULATOR MODULE */}
      {activeTab === 'physics' && (
        <PhysicsSimulatorModule />
      )}

      {/* TAB 3: BIOLOGY SIMULATOR MODULE */}
      {activeTab === 'biology' && (
        <BiologySimulatorModule />
      )}

      {/* TAB 4: ADAPTIVE QUIZZES */}
      {activeTab === 'quiz' && (
        <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-6 shadow-sm">

          {/* Quiz Header & Progress */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold text-cyan-700 uppercase tracking-wider">
                {isEn ? `Question ${currentQuizIndex + 1} / ${quizBank.length}` : `Câu Hỏi ${currentQuizIndex + 1} / ${quizBank.length}`}
              </span>
              <div className="text-xs text-slate-500">
                {isEn ? 'Topic:' : 'Chuyên đề:'} {currentQuestion.topicId} | {isEn ? 'Difficulty:' : 'Mức độ:'} <span className="font-bold text-amber-600 uppercase">{currentQuestion.difficulty}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-xs font-mono font-bold text-slate-700">
              <Award className="w-4 h-4 text-amber-500" />
              <span>{isEn ? `Score: ${quizScore} / ${quizBank.length}` : `Điểm: ${quizScore} / ${quizBank.length}`}</span>
            </div>
          </div>

          {/* Question Prompt */}
          <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
            {currentQuestion.question[currentLang]}
          </div>

          {/* Options List */}
          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              let optionStyle = 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700';

              if (isAnswerSubmitted) {
                if (idx === currentQuestion.correctIndex) {
                  optionStyle = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold';
                } else if (isSelected) {
                  optionStyle = 'bg-rose-50 border-rose-300 text-rose-800';
                } else {
                  optionStyle = 'bg-slate-50 border-slate-100 text-slate-400 opacity-50';
                }
              } else if (isSelected) {
                optionStyle = 'bg-cyan-50 border-cyan-400 text-cyan-900 font-bold shadow-sm';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectQuizOption(idx)}
                  disabled={isAnswerSubmitted}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start space-x-3 ${optionStyle}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-xs flex-shrink-0 text-slate-700 shadow-sm">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed pt-0.5">
                    {opt[currentLang]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Socratic Hint drawer */}
          {showHint && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center space-x-1 text-amber-700">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{isEn ? 'Socratic Thinking Hint:' : 'Gợi Ý Tư Duy Socratic:'}</span>
              </div>
              <p>{currentQuestion.socraticHint[currentLang]}</p>
            </div>
          )}

          {/* Explanation after submission */}
          {isAnswerSubmitted && (
            <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-900 space-y-1">
              <div className="font-bold text-cyan-800">{isEn ? '💡 Detailed Explanation:' : '💡 Giải Thích Chi Tiết:'}</div>
              <p>{currentQuestion.explanation[currentLang]}</p>
            </div>
          )}

          {/* Actions Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              onClick={() => setShowHint(prev => !prev)}
              className="text-xs font-bold text-slate-500 hover:text-amber-600 transition-colors flex items-center space-x-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showHint ? (isEn ? 'Hide Hint' : 'Ẩn gợi ý') : (isEn ? 'Need a Hint?' : 'Cần gợi ý tư duy?')}</span>
            </button>

            {!isAnswerSubmitted ? (
              <button
                onClick={handleSubmitQuizAnswer}
                disabled={selectedOption === null}
                className="px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white transition-all shadow-sm active:scale-95"
              >
                {isEn ? 'Submit Answer' : 'Trả lời'}
              </button>
            ) : (
              <button
                onClick={handleNextQuizQuestion}
                className="px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white transition-all flex items-center space-x-1.5 shadow-sm active:scale-95"
              >
                <span>{currentQuizIndex < quizBank.length - 1 ? (isEn ? 'Next Question' : 'Câu tiếp theo') : (isEn ? 'Finish Quiz' : 'Hoàn thành bài tập')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>
      )}

      {/* Meme Mode Toast */}
      <MemeToast
        meme={activeMeme}
        onClose={() => setActiveMeme(null)}
      />

    </div>
  );
};

