// src/components/lab/LabReadouts.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Atom,
  Gauge,
  FlaskConical,
  Sparkles,
  Lightbulb,
  AlertCircle,
  CheckCircle2,
  Eye,
  BookOpen,
} from 'lucide-react';
import { ExperimentConfig, PhenomenonStage } from '../../types';

interface EquationDisplayProps {
  equation: ExperimentConfig['equation'];
}

export const EquationDisplay: React.FC<EquationDisplayProps> = ({ equation }) => {
  const { i18n } = useTranslation();
  const currentLang = (i18n.language === 'en' ? 'en' : 'vi') as 'vi' | 'en';

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2">
          <Atom className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Phương Trình Hóa Học GDPT 2018
          </span>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
          {equation.type[currentLang]}
        </span>
      </div>

      {/* Main Chemical Equation */}
      <div className="py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm sm:text-base text-sky-900 font-bold tracking-wide overflow-x-auto">
        {equation.display}
      </div>

      {/* Net Ionic Equation if available */}
      {equation.ionicNet && (
        <div className="text-xs text-slate-600 font-mono flex items-center space-x-2 pt-1">
          <span className="text-slate-500 font-sans font-semibold">Ion thu gọn:</span>
          <span className="text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
            {equation.ionicNet}
          </span>
        </div>
      )}
    </div>
  );
};

interface TelemetryItem {
  label: string;
  value: string | number;
  unit?: string;
  badge?: string;
  color?: string;
}

interface TelemetryPanelProps {
  title?: string;
  items: TelemetryItem[];
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  title = 'Thông Số Đo Lường Số (Live Telemetry)',
  items,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
      <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <Gauge className="w-4 h-4 text-sky-600" />
        <span>{title}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between"
          >
            <span className="text-[11px] text-slate-500 font-medium truncate mb-1">
              {item.label}
            </span>
            <div className="flex items-baseline space-x-1">
              <span
                className="font-mono text-lg sm:text-xl font-black"
                style={{ color: item.color || '#0284c7' }}
              >
                {item.value}
              </span>
              {item.unit && (
                <span className="text-xs text-slate-400 font-mono font-medium">{item.unit}</span>
              )}
            </div>
            {item.badge && (
              <span className="mt-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200 w-fit">
                {item.badge}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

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
