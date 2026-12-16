// src/components/lab/ExperimentGuideModal.tsx
// Comprehensive Step-by-Step Instructions & Safety Precautions Modal for LabVerse Experiments

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  X,
  ClipboardList,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Atom,
  ArrowRight,
  Clock,
  FlaskConical,
  Flame,
  Info,
  Lightbulb
} from 'lucide-react';
import { ExperimentConfig } from '../../types';

interface ExperimentGuideModalProps {
  experiment: ExperimentConfig | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ExperimentGuideModal: React.FC<ExperimentGuideModalProps> = ({
  experiment,
  isOpen,
  onClose,
}) => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  const [activeTab, setActiveTab] = useState<'instructions' | 'precautions' | 'objectives'>('instructions');

  if (!isOpen || !experiment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-cyan-50 via-sky-50/50 to-indigo-50/50 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/80 border border-transparent hover:border-slate-200 transition-all shadow-xs"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-2 pr-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-cyan-600 text-white shadow-xs">
                {experiment.grade === 'University' ? (isEn ? 'University' : 'Đại học') : `${isEn ? 'Grade' : 'Lớp'} ${experiment.grade}`}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-white border border-cyan-200 text-cyan-800">
                {experiment.curriculumTopic[currentLang]}
              </span>
              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${
                experiment.safetyLevel === 'danger'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : experiment.safetyLevel === 'caution'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {experiment.safetyLevel === 'danger' ? '⚠️ Nguy hiểm' : experiment.safetyLevel === 'caution' ? '⚡ Cần lưu ý' : '✓ An toàn'}
              </span>
              <span className="flex items-center space-x-1 text-xs text-slate-500 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>{experiment.durationMinutes} {isEn ? 'mins' : 'phút'}</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {experiment.title[currentLang]}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {experiment.subtitle[currentLang]}
            </p>
          </div>

          {/* Equation Banner */}
          <div className="mt-4 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between gap-3">
            <div className="font-mono text-xs sm:text-sm text-cyan-800 font-bold truncate">
              {experiment.equation.display || experiment.equation.raw}
            </div>
            <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg shrink-0">
              {experiment.equation.type[currentLang]}
            </span>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center space-x-2 mt-4 pt-1">
            <button
              onClick={() => setActiveTab('instructions')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'instructions'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'bg-white/80 text-slate-600 hover:text-slate-900 border border-slate-200/80'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>{isEn ? 'Step-by-Step Instructions' : '📋 Hướng Dẫn Cách Làm'}</span>
            </button>
            <button
              onClick={() => setActiveTab('precautions')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'precautions'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white/80 text-slate-600 hover:text-slate-900 border border-slate-200/80'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{isEn ? 'Important Precautions' : '⚠️ Các Lưu Ý Khi Làm'}</span>
            </button>
            <button
              onClick={() => setActiveTab('objectives')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'objectives'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white/80 text-slate-600 hover:text-slate-900 border border-slate-200/80'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>{isEn ? 'Objectives & Apparatus' : '🎯 Mục Tiêu & Dụng Cụ'}</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 max-h-[50vh]">
          {/* TAB 1: STEP-BY-STEP INSTRUCTIONS */}
          {activeTab === 'instructions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                <span className="font-bold text-slate-700">Quy trình thực hành chuẩn GDPT 2018</span>
                <span>{(experiment.instructions || []).length} bước thực hiện</span>
              </div>

              {(experiment.instructions || []).map((inst) => (
                <div
                  key={inst.step}
                  className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 flex items-start space-x-4 hover:border-cyan-300 transition-all shadow-xs"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                    {inst.step}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        {inst.title[currentLang]}
                      </h4>
                      <span className="text-[10px] font-mono font-bold text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-md">
                        Bước {inst.step}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                      👉 {inst.action[currentLang]}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed bg-white/80 p-2 rounded-xl border border-slate-200/60">
                      💡 {inst.detail[currentLang]}
                    </p>
                  </div>
                </div>
              ))}

              {(!experiment.instructions || experiment.instructions.length === 0) && (
                <div className="p-6 text-center text-xs text-slate-500">
                  Đang cập nhật hướng dẫn chi tiết cho bài thực hành này.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: IMPORTANT PRECAUTIONS */}
          {activeTab === 'precautions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                <span className="font-bold text-slate-700">Lưu ý an toàn hóa chất & mẹo thao tác phòng thí nghiệm</span>
                <span>{(experiment.precautions || []).length} điểm cần nhớ</span>
              </div>

              {experiment.safetyWarning && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start space-x-3 text-rose-800 shadow-xs">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold uppercase tracking-wide text-rose-900">
                      Cảnh Báo An Toàn Đặc Biệt
                    </h5>
                    <p className="text-xs leading-relaxed">
                      {experiment.safetyWarning[currentLang]}
                    </p>
                  </div>
                </div>
              )}

              {(experiment.precautions || []).map((prec, idx) => {
                const isSafety = prec.type === 'safety';
                const isMisconception = prec.type === 'misconception';

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all shadow-xs space-y-1.5 ${
                      isSafety
                        ? 'bg-rose-50/50 border-rose-200 text-rose-950'
                        : isMisconception
                        ? 'bg-amber-50/50 border-amber-200 text-amber-950'
                        : 'bg-sky-50/50 border-sky-200 text-sky-950'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      {isSafety ? (
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      ) : isMisconception ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <Lightbulb className="w-4 h-4 text-sky-600 shrink-0" />
                      )}
                      <span className="text-xs font-bold">
                        {prec.title[currentLang]}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        isSafety 
                          ? 'bg-rose-100 text-rose-800' 
                          : isMisconception 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-sky-100 text-sky-800'
                      }`}>
                        {isSafety ? 'An Toàn' : isMisconception ? 'Lỗi Phổ Biến' : 'Kỹ Thuật Chuẩn'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-700 pl-6">
                      {prec.content[currentLang]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: OBJECTIVES & APPARATUS */}
          {activeTab === 'objectives' && (
            <div className="space-y-4">
              {/* Objectives */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Mục tiêu bài học cần đạt</span>
                </h4>
                <div className="space-y-2">
                  {experiment.objectives.map((obj, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start space-x-2">
                      <span className="font-bold text-cyan-600">{i + 1}.</span>
                      <span className="leading-relaxed">{obj[currentLang]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tools & Reagents Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-cyan-50/60 border border-cyan-200 space-y-2">
                  <span className="text-xs font-bold text-cyan-900 flex items-center space-x-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-cyan-600" />
                    <span>Hóa chất cần dùng ({experiment.reagents.length})</span>
                  </span>
                  <div className="space-y-1">
                    {experiment.reagents.map(r => (
                      <div key={r.id} className="text-xs font-mono text-cyan-800 flex items-center justify-between">
                        <span>{r.name[currentLang]}</span>
                        <span className="font-bold text-slate-600">{r.formula}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Dụng cụ thí nghiệm ({experiment.tools.length})</span>
                  </span>
                  <div className="space-y-1">
                    {experiment.tools.map(t => (
                      <div key={t.id} className="text-xs text-slate-600">
                        • {t.name[currentLang]}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-100 transition-all shadow-xs"
          >
            Đóng
          </button>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <Link
              to={`/lab/${experiment.id}`}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-all shadow-xs flex items-center space-x-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-500" />
              <span>{isEn ? 'Theory & AI Tutor' : 'Xem Lý Thuyết & Gia Sư AI'}</span>
            </Link>

            <Link
              to={`/virtual-lab?preset=${experiment.id}`}
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-600/20 flex items-center space-x-2 active:scale-95 transition-all"
            >
              <Atom className="w-4 h-4" />
              <span>{isEn ? 'Start Virtual Lab Now 🚀' : 'Vào Bàn Thí Nghiệm Ảo 🚀'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

