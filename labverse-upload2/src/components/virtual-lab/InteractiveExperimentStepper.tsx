// src/components/virtual-lab/InteractiveExperimentStepper.tsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Sparkles, 
  HelpCircle, 
  Flame, 
  Lightbulb, 
  Compass, 
  Zap,
  Droplets,
  Layers,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { GuidedStepAction, PresetExperiment } from '../../data/virtualLabData';
import { sound } from '../../services/soundService';

interface InteractiveExperimentStepperProps {
  activePreset: PresetExperiment | null;
  onExecuteStepAction: (action: GuidedStepAction) => void;
  onResetExperiment: () => void;
  onOpenPresetModal: () => void;
  isGuidedMode: boolean;
  onToggleGuidedMode: (enabled: boolean) => void;
}

export const InteractiveExperimentStepper: React.FC<InteractiveExperimentStepperProps> = ({
  activePreset,
  onExecuteStepAction,
  onResetExperiment,
  onOpenPresetModal,
  isGuidedMode,
  onToggleGuidedMode,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showPedagogy, setShowPedagogy] = useState<boolean>(true);

  // Reset step pointer when preset changes
  useEffect(() => {
    setCurrentStepIndex(0);
    setCompletedSteps(new Set());
  }, [activePreset?.id]);

  if (!activePreset) {
    return null;
  }

  const steps = activePreset.guidedSteps || [];
  const currentStep: GuidedStepAction | undefined = steps[currentStepIndex];
  const isLastStep = currentStepIndex === steps.length - 1;
  const isFirstStep = currentStepIndex === 0;

  const handleStepClick = (index: number) => {
    setCurrentStepIndex(index);
    sound.playBubblePop();
  };

  const handleExecuteCurrentStep = () => {
    if (!currentStep) return;
    onExecuteStepAction(currentStep);
    setCompletedSteps((prev) => new Set(prev).add(currentStepIndex));
    sound.playSuccessChime();

    // Auto advance to next step after a short moment if not last
    if (!isLastStep) {
      setTimeout(() => {
        setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
      }, 700);
    }
  };

  const handleNextStep = () => {
    if (!isLastStep) {
      setCurrentStepIndex((prev) => prev + 1);
      sound.playBubblePop();
    }
  };

  const handlePrevStep = () => {
    if (!isFirstStep) {
      setCurrentStepIndex((prev) => prev - 1);
      sound.playBubblePop();
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setCompletedSteps(new Set());
    onResetExperiment();
    sound.playBubblePop();
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden transition-all duration-300 text-slate-800">
      
      {/* Top Banner / Navigation Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-cyan-50/70 via-white to-indigo-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Left: Experiment Identity */}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-cyan-600 text-white shadow-2xs flex items-center space-x-1">
              <Compass className="w-3 h-3" />
              <span>{isEn ? 'Guided Experiment Lab' : 'Hướng Dẫn Thí Nghiệm'}</span>
            </span>
            {activePreset.gradeBadge && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {activePreset.gradeBadge}
              </span>
            )}
            <span className="text-xs font-mono font-bold text-slate-500">
              {isEn ? `Step ${currentStepIndex + 1} of ${steps.length}` : `Bước ${currentStepIndex + 1} / ${steps.length}`}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <span>{activePreset.title[currentLang] || activePreset.title.vi}</span>
          </h2>

          <p className="text-xs text-slate-500 font-medium">
            {activePreset.subtitle[currentLang] || activePreset.subtitle.vi}
          </p>
        </div>

        {/* Right: Mode & Experiment Switchers */}
        <div className="flex items-center space-x-2 shrink-0 self-start md:self-center">
          
          {/* Mode Toggle Button */}
          <button
            onClick={() => onToggleGuidedMode(!isGuidedMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              isGuidedMode 
                ? 'bg-cyan-50 text-cyan-700 border border-cyan-200 shadow-2xs'
                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
            title="Chuyển đổi giữa chế độ hướng dẫn và chế độ tự do"
          >
            <span>{isGuidedMode ? '🎯 Có Hướng Dẫn' : '🧪 Tự Do (Sandbox)'}</span>
          </button>

          {/* Change Preset Button */}
          <button
            onClick={onOpenPresetModal}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-cyan-700 bg-white border border-slate-200 hover:border-cyan-400 hover:bg-slate-50 shadow-2xs flex items-center space-x-1.5 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isEn ? 'Switch Lab' : 'Đổi Thí Nghiệm'}</span>
          </button>

          {/* Reset Experiment Button */}
          <button
            onClick={handleReset}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-500 bg-white border border-slate-200 hover:text-slate-900 hover:bg-slate-50 shadow-2xs transition-all active:scale-95"
            title="Làm lại thí nghiệm từ bước 1"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          </button>

        </div>

      </div>

      {/* Stepper Progress Bar & Interactive Pills */}
      {isGuidedMode && steps.length > 0 && (
        <div className="px-4 sm:px-6 pt-4 pb-2 border-b border-slate-100 bg-slate-50/60">
          
          {/* Step Pills Horizontal Bar */}
          <div className="flex items-center space-x-2 sm:space-x-3 overflow-x-auto no-scrollbar py-1">
            {steps.map((st, idx) => {
              const isActive = idx === currentStepIndex;
              const isDone = completedSteps.has(idx);

              return (
                <button
                  key={st.stepIndex}
                  onClick={() => handleStepClick(idx)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-cyan-600 text-white shadow-sm ring-2 ring-cyan-400 font-bold'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive
                        ? 'bg-white text-cyan-700'
                        : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isDone ? '✓' : idx + 1}
                  </span>
                  <span className="hidden sm:inline">
                    {st.stepTitle[currentLang] || st.stepTitle.vi}
                  </span>
                </button>
              );
            })}
          </div>

        </div>
      )}

      {/* Current Step Focus Body */}
      {isGuidedMode && currentStep ? (
        <div className="p-4 sm:p-6 space-y-4">
          
          {/* Step Instruction Card */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="space-y-1.5 flex-1 text-left">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wide text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-200">
                  {currentStep.stepTitle[currentLang] || currentStep.stepTitle.vi}
                </span>
                {completedSteps.has(currentStepIndex) && (
                  <span className="text-xs font-bold text-emerald-700 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isEn ? 'Completed' : 'Đã hoàn thành'}</span>
                  </span>
                )}
              </div>

              <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                {currentStep.stepInstruction[currentLang] || currentStep.stepInstruction.vi}
              </p>
            </div>

            {/* Quick 1-Click Action Button */}
            <div className="shrink-0">
              <button
                onClick={handleExecuteCurrentStep}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:brightness-105 text-white shadow-sm flex items-center justify-center space-x-2 transition-all active:scale-95 group"
              >
                <Zap className="w-4 h-4 text-white fill-white group-hover:scale-125 transition-transform" />
                <span>{currentStep.actionButtonLabel[currentLang] || currentStep.actionButtonLabel.vi}</span>
              </button>
            </div>
          </div>

          {/* Pedagogy / GDPT 2018 Chemistry Mechanism (Why do this?) */}
          {currentStep.pedagogyWhy && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 sm:p-4 text-xs text-amber-900 flex items-start space-x-3 text-left">
              <div className="w-7 h-7 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <Lightbulb className="w-4 h-4 text-amber-600" />
              </div>
              <div className="space-y-1 flex-1">
                <span className="font-extrabold text-amber-800 uppercase tracking-wider text-[11px] block">
                  {isEn ? '💡 Chemistry Rationale & Exam Note:' : '💡 Bản Chất Hóa Học & Lưu Ý Đề Thi GDPT 2018:'}
                </span>
                <p className="leading-relaxed font-medium text-amber-900">
                  {currentStep.pedagogyWhy[currentLang] || currentStep.pedagogyWhy.vi}
                </p>
              </div>
            </div>
          )}

          {/* Stepper Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handlePrevStep}
              disabled={isFirstStep}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                isFirstStep
                  ? 'text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed'
                  : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:scale-95 shadow-2xs'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{isEn ? 'Previous Step' : 'Bước Trước'}</span>
            </button>

            {/* Chemical Equation Bar */}
            <div className="hidden md:block text-center px-4">
              <span className="text-[11px] font-mono font-bold text-cyan-700 bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-2xs">
                {activePreset.equationDisplay}
              </span>
            </div>

            <button
              onClick={handleNextStep}
              disabled={isLastStep}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                isLastStep
                  ? 'text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed'
                  : 'text-white bg-cyan-600 border border-cyan-600 hover:bg-cyan-500 active:scale-95 shadow-2xs font-bold'
              }`}
            >
              <span>{isEn ? 'Next Step' : 'Bước Kế Tiếp'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      ) : (
        /* Sandbox Mode Info */
        <div className="p-4 sm:p-5 flex items-center justify-between bg-slate-50 border-t border-slate-100 text-left">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                {isEn ? 'Free Chemistry Sandbox Mode Active' : 'Đang ở Chế độ Thí Nghiệm Hóa Học Tự Do'}
              </p>
              <p className="text-[11px] text-slate-600">
                {isEn ? 'Add any chemicals from the cabinet to mix and test reactions.' : 'Thoải mái lấy hóa chất từ tủ bên trái để pha chế, đo đạc pH, nhiệt độ và quan sát phản ứng.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onToggleGuidedMode(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-600 text-white shadow-2xs hover:bg-cyan-500 transition-all active:scale-95"
          >
            {isEn ? 'Enable Step-by-Step Guide' : 'Bật Hướng Dẫn Từng Bước'}
          </button>
        </div>
      )}

    </div>
  );
};
