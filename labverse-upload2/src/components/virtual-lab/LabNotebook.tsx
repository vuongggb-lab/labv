// src/components/virtual-lab/LabNotebook.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  BookOpen, 
  Printer, 
  Sparkles, 
  Clock, 
  FileText, 
  CheckCircle2, 
  Info,
  ChevronRight,
  Flame,
} from 'lucide-react';
import { LabReactionResult } from '../../services/virtualLabEngine';

export interface LogEntry {
  id: string;
  time: string;
  text: string;
  type: 'add' | 'reaction' | 'telemetry' | 'clear';
}

interface LabNotebookProps {
  logs: LogEntry[];
  physics: LabReactionResult;
  vesselName: string;
  onClearLogs: () => void;
}

export const LabNotebook: React.FC<LabNotebookProps> = ({
  logs,
  physics,
  vesselName,
  onClearLogs,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [studentNote, setStudentNote] = useState('');

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-md flex flex-col h-full overflow-hidden text-slate-800">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold shadow-2xs">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {t('virtualLab.notebook.title', 'Sổ Nhật Ký Thực Nghiệm')}
            </h3>
            <p className="text-[11px] text-slate-500">
              {t('virtualLab.notebook.subtitle', 'Ghi nhận hiện tượng & Phương trình phản ứng')}
            </p>
          </div>
        </div>

        <button
          onClick={handlePrintReport}
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 flex items-center space-x-1.5 shadow-2xs transition-colors no-print"
        >
          <Printer className="w-3.5 h-3.5 text-cyan-600" />
          <span>{t('virtualLab.notebook.printBtn', 'In Báo Cáo')}</span>
        </button>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[460px]">
        
        {/* Identified Chemical Equations */}
        {physics.activeEquations.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-cyan-50/80 border border-cyan-200 space-y-2">
            <div className="flex items-center space-x-1.5 text-cyan-800 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <span>{t('virtualLab.notebook.detectedEquations', 'Phương Trình Phản Ứng Đã Nhận Diện:')}</span>
            </div>
            {physics.activeEquations.map((eq, idx) => (
              <div key={idx} className="bg-white p-3 rounded-xl border border-cyan-200 text-xs shadow-2xs">
                <div className="font-mono font-bold text-cyan-800 leading-relaxed">{eq.equation}</div>
                <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                  <span className="font-bold text-slate-900">{eq.title}</span>
                  <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md text-[10px] text-slate-700 font-medium">
                    {eq.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Real-time Indicator Observations */}
        {physics.indicatorEffect && (
          <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs space-y-1">
            <div className="font-bold text-purple-900 flex items-center space-x-1">
              <span>{t('virtualLab.notebook.indicatorObservation', 'Hiện tượng chỉ thị màu:')} {physics.indicatorEffect.name}</span>
            </div>
            <div className="text-purple-800 font-medium">
              {isEn ? 'Observed state:' : 'Màu sắc ghi nhận:'} <span className="font-bold text-slate-900">{physics.indicatorEffect.observedColor}</span>
            </div>
            <div className="text-[11px] text-purple-700">{physics.indicatorEffect.note}</div>
          </div>
        )}

        {/* Observation Logs Stream */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {isEn ? 'Chronological Action Log' : 'Nhật Ký Thao Tác Thời Gian Thực'}
            </span>
            <button
              onClick={onClearLogs}
              className="text-[10px] text-slate-500 hover:text-rose-600 font-medium transition-colors"
            >
              {isEn ? 'Clear log' : 'Xóa nhật ký'}
            </button>
          </div>

          <div className="space-y-1.5 font-mono text-xs">
            {logs.length === 0 ? (
              <div className="text-center py-6 text-slate-400 font-sans text-xs">
                {t('virtualLab.notebook.emptyLog', 'Chưa có thao tác nào.')}
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className={`p-2 rounded-xl text-xs flex items-start space-x-2 border ${
                    log.type === 'reaction'
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : log.type === 'add'
                      ? 'bg-slate-50 text-slate-800 border-slate-200'
                      : 'bg-slate-50/60 text-slate-600 border-slate-200'
                  }`}
                >
                  <span className="text-cyan-700 text-[10px] shrink-0 mt-0.5">{log.time}</span>
                  <span className="flex-1 leading-relaxed font-sans">{log.text}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Student Notes Area */}
        <div className="pt-2 border-t border-slate-200">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            {isEn ? 'Personal Lab Notes & Deductions' : 'Ghi Chú Quan Sát Cá Nhân'}
          </label>
          <textarea
            value={studentNote}
            onChange={(e) => setStudentNote(e.target.value)}
            rows={3}
            placeholder={t('virtualLab.notebook.notesPlaceholder', 'Ghi chú quan sát cá nhân của em về màu sắc, mùi hoặc hiện tượng...')}
            className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all shadow-inner resize-none"
          />
        </div>
      </div>
    </div>
  );
};
