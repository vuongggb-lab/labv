// src/components/common/UpgradeModal.tsx
import React from 'react';
import { Crown, Check, Sparkles, X, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AppTier } from '../../types';
import { storageService } from '../../services/storage';
import { sound } from '../../services/soundService';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTierChange: (tier: AppTier) => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  onTierChange,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');

  if (!isOpen) return null;

  const handleSimulateUpgrade = () => {
    onTierChange('premium');
    storageService.setTier('premium');
    sound.playSuccessChime();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in no-print">
      <div className="relative w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl backdrop-blur-2xl">
        
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Crown Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-md">
            <Crown className="w-6 h-6 text-white font-bold" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xl font-black text-slate-900">LabVerse Pro</h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                PRO 👑
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {isEn ? 'For University Students, Chemistry Majors & Olympiad Scholars' : 'Dành cho Học sinh ôn thi 9+ THPTQG, Bách Khoa, Y Dược & Đội tuyển HSG'}
            </p>
          </div>
        </div>

        {/* Pricing tag */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-6 flex items-baseline justify-between shadow-2xs">
          <div>
            <span className="text-3xl font-black bg-gradient-to-r from-cyan-600 to-indigo-600 bg-clip-text text-transparent">
              {isEn ? '$2.40' : '59.000 đ'}
            </span>
            <span className="text-xs text-slate-500"> {isEn ? '/ month' : '/ tháng'}</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
            {isEn ? '1-Click Free Trial' : 'Kích Hoạt Nhanh 1-Click'}
          </span>
        </div>

        {/* Feature List */}
        <ul className="space-y-3 text-xs text-slate-700 mb-8">
          <li className="flex items-center space-x-3">
            <div className="w-5 h-5 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center flex-shrink-0 border border-cyan-200">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span><strong>{isEn ? 'Unlimited' : 'Không giới hạn'}</strong> {isEn ? '24/7 AI Chemistry Tutor queries.' : 'lượt hỏi Gia sư AI Socratic 24/7 mỗi ngày.'}</span>
          </li>
          <li className="flex items-center space-x-3">
            <div className="w-5 h-5 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center flex-shrink-0 border border-cyan-200">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{isEn ? 'Unlock advanced University labs: EDTA titration, UV-Vis spectroscopy.' : 'Mở khóa các bài thực hành Đại học: Chuẩn độ EDTA, Phổ quang UV-Vis.'}</span>
          </li>
          <li className="flex items-center space-x-3">
            <div className="w-5 h-5 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center flex-shrink-0 border border-cyan-200">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{isEn ? 'Export certified laboratory PDF reports with real-time graphs.' : 'Xuất báo cáo thực hành chuẩn PDF có biểu đồ đo lường chi tiết.'}</span>
          </li>
          <li className="flex items-center space-x-3">
            <div className="w-5 h-5 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center flex-shrink-0 border border-cyan-200">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{isEn ? 'National Olympiad & University entrance exam practical problem bank.' : 'Kho bài tập phân hóa cao cấu trúc đề thi ĐGNL và THPTQG mới.'}</span>
          </li>
        </ul>

        {/* Upgrade Action */}
        <button
          onClick={handleSimulateUpgrade}
          className="w-full py-3.5 rounded-2xl font-bold text-xs bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:brightness-105 text-white shadow-md transition-all flex items-center justify-center space-x-2 active:scale-95"
        >
          <Sparkles className="w-4 h-4 fill-white text-white" />
          <span>{isEn ? 'Activate LabVerse Pro (Demo)' : 'Kích Hoạt Bản Pro Ngay (Demo)'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
};

