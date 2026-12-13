// src/components/virtual-lab/PresetExperimentsModal.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Sparkles, ArrowRight, FlaskConical, CheckCircle2, GraduationCap } from 'lucide-react';
import { PRESET_EXPERIMENTS, PresetExperiment } from '../../data/virtualLabData';

interface PresetExperimentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: PresetExperiment) => void;
  currentPresetId: string | null;
}

export const PresetExperimentsModal: React.FC<PresetExperimentsModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  currentPresetId,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t('virtualLab.presetsModal.title', 'Thư Viện Thí Nghiệm Mẫu THPTQG 2018')}
              </h2>
              <p className="text-xs text-slate-500">
                {t('virtualLab.presetsModal.subtitle', 'Chọn thí nghiệm trọng tâm để tự động chuẩn bị hóa chất & quy trình chuẩn')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Experiment Cards Grid */}
        <div className="p-6 overflow-y-auto space-y-3">
          {PRESET_EXPERIMENTS.map((preset) => {
            const isCurrent = currentPresetId === preset.id;
            return (
              <div
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  isCurrent
                    ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-300/60 shadow-sm'
                    : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {preset.title[currentLang] || preset.title.vi}
                      </span>
                      {preset.gradeBadge && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                          {preset.gradeBadge}
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{t('virtualLab.presetsModal.currentlySelected', 'Đang Chọn')}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      {preset.subtitle[currentLang] || preset.subtitle.vi}
                    </p>
                    <div className="font-mono text-xs font-semibold text-blue-700 pt-1">
                      {preset.equationDisplay}
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Steps preview */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-2 text-[11px] text-slate-500">
                  <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium text-slate-700">
                    {preset.suggestedSteps.length} {t('virtualLab.presetsModal.stepsCount', 'bước hướng dẫn')}
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-md font-medium border border-emerald-200">
                    {(preset.expectedPhenomenon[currentLang] || preset.expectedPhenomenon.vi).slice(0, 52)}...
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
