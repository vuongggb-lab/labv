// src/components/lab/EquationDisplay.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Atom } from 'lucide-react';
import { ExperimentConfig } from '../../types';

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
