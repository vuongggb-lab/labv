// src/components/common/Footer.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { FlaskConical, ShieldCheck, Award, Heart, Atom, Sparkles, ArrowRight, BotMessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LabVerseLogo } from './LabVerseLogo';

export const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 py-14 px-4 sm:px-6 lg:px-8 mt-20 no-print relative z-10 shadow-sm">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 mb-10">

        {/* Brand Col */}
        <div className="md:col-span-5 space-y-5">
          <Link to="/" className="inline-block">
            <LabVerseLogo variant="light" size="md" showText={true} showBadge={true} />
          </Link>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            {isEn
              ? 'Pioneering STEM KHTN Virtual Simulation: Authentic physics, certified laboratory reagents, and 24/7 Socratic AI guidance tailored for high-stakes curriculum.'
              : 'Nền tảng thực nghiệm KHTN số hàng đầu: Mô phỏng vật lý chân thực, dụng cụ hóa chất chuẩn GDPT 2018 và Gia sư AI 24/7 bám sát chương trình.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
            <span className="flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isEn ? '100% Risk Free' : '100% An toàn'}</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-cyan-50 text-cyan-800 px-3 py-1.5 rounded-xl border border-cyan-200 font-medium">
              <BotMessageSquare className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isEn ? '24/7 AI Chemistry Tutor' : 'Gia sư AI 24/7'}</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-amber-50 text-amber-800 px-3 py-1.5 rounded-xl border border-amber-200 font-medium">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>STEM 2026</span>
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
            {isEn ? 'Navigation' : 'Tính Năng Nổi Bật'}
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li>
              <Link to="/virtual-lab" className="text-cyan-600 font-bold hover:text-cyan-700 transition-colors flex items-center space-x-1.5 group">
                <Atom className="w-3.5 h-3.5 text-cyan-600" />
                <span>{isEn ? 'Virtual Lab Workbench ✨' : 'Phòng Lab Ảo LabVerse ✨'}</span>
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-cyan-600" />
              </Link>
            </li>
            <li><Link to="/game-map" className="hover:text-cyan-600 transition-colors">{isEn ? 'Adventure Map' : 'Bản Đồ Hành Trình KHTN'}</Link></li>
            <li><Link to="/periodic-game" className="hover:text-cyan-600 transition-colors">{isEn ? 'Periodic Table Game' : 'Game Bảng Tuần Hoàn'}</Link></li>
            <li><Link to="/lab" className="hover:text-cyan-600 transition-colors">{isEn ? 'Core Experiments' : 'Bài thực hành THPT 2018'}</Link></li>
            <li><Link to="/practice" className="hover:text-cyan-600 transition-colors">{isEn ? 'Equation Balancer' : 'Cân bằng PTHH & Trắc nghiệm'}</Link></li>
            <li><Link to="/teacher" className="hover:text-cyan-600 transition-colors">{isEn ? 'Teacher Portal' : 'Bảng điều khiển giáo viên'}</Link></li>
          </ul>
        </div>

        {/* Curriculum Alignment */}
        <div className="md:col-span-4">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
            {isEn ? 'Curriculum Standard' : 'Chuẩn GDPT 2018'}
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            {isEn
              ? 'Fully aligned with KHTN 6-12 textbooks (Ket noi tri thuc, Canh dieu, Chan troi sang tao) and national exam requirements.'
              : 'Nội dung thiết kế bám sát SGK KHTN 6-12 (Kết nối tri thức, Cánh diều, Chân trời sáng tạo) và cấu trúc đề thi THPT.'}
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm text-xs text-slate-700 leading-relaxed italic">
            {isEn
              ? '"Science is an experimental journey. Never let the absence of a physical lab restrain your curiosity and passion."'
              : '"Khoa học tự nhiên là môn thực nghiệm. Đừng để sự thiếu thốn phòng lab ngăn cản ngọn lửa đam mê khoa học của bạn!"'}
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <p>© 2026 LabVerse. All rights reserved.</p>
        <p className="flex items-center space-x-1.5">
          <span>{isEn ? 'Designed with precision for STEM Education' : 'Phát triển với tâm huyết cho giáo dục KHTN Việt Nam'}</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
        </p>
      </div>
    </footer>
  );
};
