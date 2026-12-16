// src/pages/PricingPage.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Check, 
  X, 
  Crown, 
  GraduationCap, 
  Building2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  HelpCircle
} from 'lucide-react';
import { AppTier } from '../types';
import { storageService } from '../services/storage';
import { sound } from '../services/soundService';

interface PricingPageProps {
  currentTier: AppTier;
  onTierChange: (tier: AppTier) => void;
  onOpenUpgradeModal: () => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  currentTier,
  onTierChange,
  onOpenUpgradeModal,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const handleSelectStandard = () => {
    onTierChange('standard');
    storageService.setTier('standard');
    sound.playDropSound();
  };

  const handleSelectPremium = () => {
    onTierChange('premium');
    storageService.setTier('premium');
    sound.playSuccessChime();
  };

  const comparisonFeatures = [
    { 
      name: isEn ? 'Standard Curriculum Experiments (GDPT 2018)' : '14 bài thực hành & 7 thí nghiệm tiêu biểu GDPT 2018 (Lớp 10-12)', 
      free: true, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Virtual Laboratory Sandbox (Full Reagents)' : 'Phòng lab ảo tự do Sandbox (tủ hóa chất chuẩn GDPT & dụng cụ)', 
      free: true, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Physical Metal Reactions Simulation (Na, Zn, Cu, Fe)' : 'Mô phỏng phản ứng kim loại thực tế (H₂ sủi bọt, Na bốc cháy)', 
      free: true, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Chemical Equation Balancer & Atom Inspector' : 'Bộ phân tích cân bằng PTHH & trạng thái chất', 
      free: true, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Daily AI Chemistry Tutor queries' : 'Lượt hỏi Gia sư AI Socratic 24/7', 
      free: isEn ? '10 queries / day' : '10 lượt / ngày', 
      pro: isEn ? 'Unlimited' : 'Không giới hạn 24/7',
      school: isEn ? 'Unlimited' : 'Không giới hạn'
    },
    { 
      name: isEn ? 'University & Olympiad Labs (EDTA, UV-Vis)' : 'Mở khóa phòng lab Đại học & Chuyên đề HSG', 
      free: false, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Export Certified PDF Laboratory Reports' : 'Xuất báo cáo thực hành chuẩn PDF có biểu đồ chi tiết', 
      free: false, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Exam Question Trap Analysis & AI Explanations' : 'Phân tích bẫy đề thi THPTQG & gợi ý điểm rơi kiến thức', 
      free: false, 
      pro: true,
      school: true 
    },
    { 
      name: isEn ? 'Teacher LMS Classroom Dashboard & Grading' : 'Bảng điều khiển LMS Giáo viên, giao bài & chấm điểm tự động', 
      free: false, 
      pro: false,
      school: true 
    },
    { 
      name: isEn ? 'Bulk School License & STEM Integration' : 'Cấp tài khoản toàn trường, báo cáo dữ liệu định kỳ Sở GD&ĐT', 
      free: false, 
      pro: false,
      school: true 
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
          <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
          <span>{isEn ? 'Transparent Monetization & Tiers' : 'Mô Hình Gói Dịch Vụ & Bản Quyền'}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          {isEn ? 'Choose Your ' : 'Lựa Chọn Gói Học Tập '}<span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">LabVerse</span>
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          {isEn
            ? 'Affordable plans for individual students preparing for high school exams, and comprehensive institutional licenses for schools.'
            : 'Mức phí tối ưu cho từng học sinh ôn thi THPT, cùng giải pháp số hóa phòng thực hành toàn diện cho các trường THCS và THPT.'}
        </p>

        {/* Billing Cycle Toggle */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200 mt-4 shadow-sm">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              billingCycle === 'monthly'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isEn ? 'Monthly' : 'Thanh Toán Theo Tháng'}
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 ${
              billingCycle === 'yearly'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{isEn ? 'Yearly (Save 30%)' : 'Theo Năm (Tiết Kiệm 30%)'}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">Hot</span>
          </button>
        </div>
      </div>

      {/* 3 Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Tier 1: Free Starter */}
        <div className={`p-7 rounded-3xl bg-white border flex flex-col justify-between transition-all duration-300 hover:border-slate-300 shadow-sm ${
          currentTier === 'standard' ? 'border-cyan-400 shadow-md ring-1 ring-cyan-400' : 'border-slate-200'
        }`}>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200">
                <GraduationCap className="w-5 h-5" />
              </div>
              {currentTier === 'standard' && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                  {isEn ? 'Active Plan' : 'Gói Hiện Tại'}
                </span>
              )}
            </div>

            <div>
              <div className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">{isEn ? 'Starter' : 'Gói Trải Nghiệm'}</div>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">{isEn ? 'Free Student' : 'Học Sinh Cơ Bản'}</h3>
              <p className="text-xs text-slate-500 mt-1">{isEn ? 'Best for exploring basic experiments' : 'Dành cho học sinh làm quen các thí nghiệm cơ bản GDPT 2018'}</p>
            </div>

            <div className="flex items-baseline space-x-1 border-y border-slate-100 py-4">
              <span className="text-4xl font-black text-slate-900">0 đ</span>
              <span className="text-xs text-slate-500"> {isEn ? '/ lifetime free' : '/ trọn đời'}</span>
            </div>

            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Standard High School Experiments' : '6 bài thực hành cốt lõi GDPT 2018'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Virtual Laboratory Sandbox with 30+ reagents' : 'Phòng lab ảo tự do Sandbox (30+ hóa chất)'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? '10 AI Tutor queries / day' : '10 lượt hỏi Gia sư AI 24/7 mỗi ngày'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Interactive equation balancer' : 'Cân bằng phương trình hóa học local'}</span>
              </li>
            </ul>
          </div>

          <button
            onClick={handleSelectStandard}
            className={`w-full mt-8 py-3 rounded-2xl font-bold text-xs transition-all ${
              currentTier === 'standard'
                ? 'bg-slate-100 text-slate-400 cursor-default border border-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
            }`}
          >
            {currentTier === 'standard' ? (isEn ? 'Current Plan' : 'Đang Dùng Gói Này') : (isEn ? 'Select Free' : 'Chọn Gói Miễn Phí')}
          </button>
        </div>

        {/* Tier 2: Pro Student (Featured Card) */}
        <div className="p-7 rounded-3xl bg-white border-2 border-cyan-500 shadow-lg flex flex-col justify-between relative overflow-hidden group transition-all">
          <div className="absolute top-0 right-0 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white text-[10px] font-black px-3.5 py-1 rounded-bl-xl uppercase tracking-wider shadow-sm">
            {isEn ? 'Most Popular // Best Value' : 'Khuyên Dùng ★ Best Value'}
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                <Crown className="w-5 h-5 text-white" />
              </div>
              {currentTier === 'premium' && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                  {isEn ? 'Active Plan' : 'Đang Hoạt Động'}
                </span>
              )}
            </div>

            <div>
              <div className="text-xs font-mono font-bold text-cyan-700 uppercase tracking-wider">{isEn ? 'B2C Individual' : 'Gói Học Sinh Chuyên Sâu'}</div>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">{isEn ? 'Student Pro' : 'Học Sinh Pro'}</h3>
              <p className="text-xs text-slate-500 mt-1">{isEn ? 'Complete preparation for exams and contests' : 'Tối ưu bứt phá điểm số 9+ thi THPT và thi chọn HSG'}</p>
            </div>

            <div className="flex items-baseline space-x-1.5 border-y border-slate-100 py-4">
              <span className="text-4xl font-black text-cyan-700">
                {billingCycle === 'monthly' ? '59.000 đ' : '41.500 đ'}
              </span>
              <span className="text-xs text-slate-500">
                {billingCycle === 'monthly' ? (isEn ? '/ month' : '/ tháng') : (isEn ? '/ mo (499k/yr)' : '/ tháng (499k/năm)')}
              </span>
            </div>

            <ul className="space-y-3 text-xs text-slate-700">
              <li className="flex items-center space-x-2.5">
                <Zap className="w-4 h-4 text-cyan-600 flex-shrink-0" />
                <span className="font-semibold text-slate-900">{isEn ? 'Unlimited 24/7 AI Tutor Q&A' : 'Hỏi Gia sư AI 24/7 không giới hạn lượt'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Full University & Olympiad advanced labs' : 'Mở khóa toàn bộ phòng lab Đại học & Chuyên đề HSG'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Export Certified PDF Laboratory Reports' : 'Xuất báo cáo PDF chuẩn đồ thị điểm uốn & cân bằng'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Exam trap warnings & detailed rationale' : 'Nhắc nhở bẫy đề thi THPT & gợi ý Socratic'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Priority access to new chemical reaction engines' : 'Ưu tiên trải nghiệm phản ứng & tính năng mới'}</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => {
              if (currentTier === 'premium') return;
              handleSelectPremium();
            }}
            className={`w-full mt-8 py-3.5 rounded-2xl font-bold text-xs transition-all shadow-md active:scale-95 ${
              currentTier === 'premium'
                ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 cursor-default'
                : 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:brightness-105 text-white shadow-cyan-600/20'
            }`}
          >
            {currentTier === 'premium' ? (isEn ? 'Plan Active' : 'Đang Sử Dụng Bản Pro') : (isEn ? 'Upgrade to Pro Now' : 'Nâng Cấp Gói Pro Ngay')}
          </button>
        </div>

        {/* Tier 3: School B2B */}
        <div className="p-7 rounded-3xl bg-white border border-slate-200 flex flex-col justify-between transition-all duration-300 hover:border-amber-400 shadow-sm">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                B2B Enterprise
              </span>
            </div>

            <div>
              <div className="text-xs font-mono font-bold text-amber-700 uppercase tracking-wider">{isEn ? 'Institutional' : 'Gói Trường Học & Sở GD'}</div>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">{isEn ? 'School License' : 'Bản Quyền Trường Học'}</h3>
              <p className="text-xs text-slate-500 mt-1">{isEn ? 'Full institutional deployment for high schools & STEM centers' : 'Giải pháp chuyển đổi số toàn diện cho trường THPT và trung tâm GD'}</p>
            </div>

            <div className="flex items-baseline space-x-1.5 border-y border-slate-100 py-4">
              <span className="text-3xl font-black text-slate-900">15.000.000 đ</span>
              <span className="text-xs text-slate-500"> {isEn ? '/ school / year' : '/ trường / năm'}</span>
            </div>

            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="font-semibold text-slate-900">{isEn ? 'Bulk accounts for 1,000+ students' : 'Cấp tài khoản không giới hạn cho toàn trường'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Teacher LMS Dashboard with auto-grading' : 'Bảng điều khiển LMS quản lý bài tập & lớp học'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Curriculum integration & STEM workshops' : 'Tập huấn giáo viên & tích hợp giáo án STEM GDPT 2018'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isEn ? 'Dedicated technical support & SLA 99.9%' : 'Hỗ trợ kỹ thuật chuyên trách & cam kết bảo mật SLA'}</span>
              </li>
            </ul>
          </div>

          <a
            href="mailto:contact@labverse.edu.vn?subject=Yeu%20Cau%20Tu%20Van%20Ban%20Quyen%20Truong%20Hoc%20LabVerse"
            className="w-full mt-8 py-3 rounded-2xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white transition-all flex items-center justify-center space-x-1.5 text-center shadow-sm"
          >
            <span>{isEn ? 'Contact Sales' : 'Liên Hệ Báo Giá & Dùng Thử'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>

      {/* Feature Comparison Table */}
      <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h3 className="text-base font-bold text-slate-900">
            {isEn ? 'Comprehensive Feature Matrix' : 'Bảng So Sánh Tính Năng Chi Tiết (Feature Matrix)'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isEn ? 'Everything you need to master high school chemistry and excel in national exams' : 'Minh bạch từng tính năng giữa các gói học tập trên LabVerse'}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                <th className="p-4">{isEn ? 'Feature' : 'Tính Năng'}</th>
                <th className="p-4 text-center w-28 text-slate-700">{isEn ? 'Free' : 'Miễn Phí'}</th>
                <th className="p-4 text-center w-36 text-cyan-700 font-bold bg-cyan-50">{isEn ? 'Student Pro 👑' : 'Học Sinh Pro 👑'}</th>
                <th className="p-4 text-center w-36 text-amber-700 font-bold">{isEn ? 'School B2B' : 'Trường Học B2B'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {comparisonFeatures.map((feat, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-700">{feat.name}</td>
                  
                  {/* Free */}
                  <td className="p-4 text-center">
                    {typeof feat.free === 'boolean' ? (
                      feat.free ? (
                        <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-300 mx-auto" />
                      )
                    ) : (
                      <span className="text-slate-500 font-mono text-[11px]">{feat.free}</span>
                    )}
                  </td>

                  {/* Pro */}
                  <td className="p-4 text-center bg-cyan-50/50">
                    {typeof feat.pro === 'boolean' ? (
                      feat.pro ? (
                        <Check className="w-4 h-4 text-cyan-600 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-300 mx-auto" />
                      )
                    ) : (
                      <span className="text-cyan-700 font-mono font-bold text-[11px]">{feat.pro}</span>
                    )}
                  </td>

                  {/* School */}
                  <td className="p-4 text-center">
                    {typeof feat.school === 'boolean' ? (
                      feat.school ? (
                        <Check className="w-4 h-4 text-amber-600 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-300 mx-auto" />
                      )
                    ) : (
                      <span className="text-amber-700 font-mono font-bold text-[11px]">{feat.school}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

