// src/components/lab/PhenomenonCard.tsx
import React from 'react';
import { Eye, Lightbulb, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PhenomenonStage } from '../../types';

interface PhenomenonCardProps {
  currentStage: PhenomenonStage;
  allStages: PhenomenonStage[];
}

export const PhenomenonCard: React.FC<PhenomenonCardProps> = ({
  currentStage,
  allStages,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language === 'en' ? 'en' : 'vi') as 'vi' | 'en';

  const currentIndex = allStages.findIndex(s => s.stageId === currentStage.stageId);

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-4">
      
      {/* Header & Stage progress */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-slate-900">
              {t('common.phenomenon')}
            </h3>
            <span className="text-[10px] text-slate-500">
              Giai đoạn {currentIndex + 1} / {allStages.length}
            </span>
          </div>
        </div>

        {/* Stage dots indicator */}
        <div className="flex items-center space-x-1.5">
          {allStages.map((stage, idx) => (
            <div
              key={stage.stageId}
              title={`${stage.title[currentLang]} (${stage.thresholdCondition})`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex
                  ? 'w-7 bg-sky-600 ring-2 ring-sky-300 shadow-xs'
                  : idx < currentIndex
                  ? 'w-2.5 bg-emerald-500'
                  : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Observation Box */}
      <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-bold text-sky-800">
            <Sparkles className="w-3.5 h-3.5 text-sky-600 animate-pulse" />
            <span>{currentStage.title[currentLang]}</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-white text-sky-800 font-mono font-bold border border-sky-200">
            {currentStage.thresholdCondition}
          </span>
        </div>
        <p className="text-sm text-slate-800 leading-relaxed font-normal">
          {currentStage.observation[currentLang]}
        </p>
      </div>

      {/* Scientific Explanation Box */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-700">
          <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
          <span>{t('common.explanation')}</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          {currentStage.explanation[currentLang]}
        </p>
      </div>

    </div>
  );
};
