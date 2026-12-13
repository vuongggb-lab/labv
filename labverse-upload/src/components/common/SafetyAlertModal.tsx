// src/components/common/SafetyAlertModal.tsx
import React from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { sound } from '../../services/soundService';

interface SafetyAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  chemicalName?: string;
}

export const SafetyAlertModal: React.FC<SafetyAlertModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  chemicalName,
}) => {
  const { t } = useTranslation();

  React.useEffect(() => {
    if (isOpen) {
      sound.playHazardWarning();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md p-6 rounded-3xl bg-white border border-rose-200 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hazard Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
              Quy Tắc An Toàn Phòng Thí Nghiệm
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              {title || t('common.safetyModalTitle')}
            </h3>
          </div>
        </div>

        {chemicalName && (
          <div className="mb-3 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 inline-flex items-center space-x-2 text-xs font-mono text-rose-800 font-bold">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Hóa chất nguy cơ: {chemicalName}</span>
          </div>
        )}

        <div className="text-sm text-slate-700 space-y-2 mb-6 leading-relaxed">
          <p>{message || t('common.safetyWarning')}</p>
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <div className="font-bold text-amber-800">⚠️ Lưu ý an toàn thực tế:</div>
            <div>• Luôn đeo kính bảo hộ che kín mắt, găng tay chống ăn mòn và áo blouse.</div>
            <div>• Chỉ thực hiện dưới sự giám sát trực tiếp của giáo viên bộ môn!</div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-all"
        >
          {t('common.understand')}
        </button>
      </div>
    </div>
  );
};
