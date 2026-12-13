// src/pages/HomePage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  Sparkles,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  BookOpen,
  Atom,
  Scale,
  Thermometer,
  Play,
  Eye,
  Beaker,
  TestTube2,
  Flame,
  Award,
  Users,
  TrendingUp,
  Star,
  ChevronRight,
  BotMessageSquare,
} from 'lucide-react';
import { allExperiments } from '../data/experiments';
import { LabVerseIcon } from '../components/common/LabVerseLogo';

// Floating molecule decoration component
const FloatingMolecule: React.FC<{
  emoji: string;
  style: React.CSSProperties;
  className?: string;
}> = ({ emoji, style, className = '' }) => (
  <div
    className={`absolute pointer-events-none select-none text-xl sm:text-2xl opacity-[0.14] animate-molecule-float ${className}`}
    style={style}
  >
    {emoji}
  </div>
);

// Animated counter
const AnimatedStat: React.FC<{
  value: string;
  label: string;
  icon: React.ElementType;
  color: string;
}> = ({ value, label, icon: Icon, color }) => (
  <div className="flex flex-col items-center space-y-2 p-5 rounded-3xl bg-white border border-slate-200 shadow-sm hover:border-cyan-400 hover:shadow-md transition-all card-hover-lift">
    <div className={`w-11 h-11 rounded-2xl ${color} flex items-center justify-center shadow-sm`}>
      <Icon className="w-5 h-5" />
    </div>
    <div className="text-3xl font-black text-slate-900 font-mono tracking-tight">
      {value}
    </div>
    <div className="text-xs text-slate-500 font-medium text-center leading-tight">
      {label}
    </div>
  </div>
);

export const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  return (
    <div className="space-y-20 sm:space-y-28 pb-16 relative z-10">

      {/* ====== HERO SECTION ====== */}
      <section className="relative pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        
        {/* Ambient subtle light blur */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-cyan-500/15 via-blue-500/10 to-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Floating molecule decorations */}
        <FloatingMolecule emoji="⚗️" style={{ top: '8%', left: '6%', '--duration': '9s', '--delay': '0s' } as React.CSSProperties} />
        <FloatingMolecule emoji="🧪" style={{ top: '15%', right: '8%', '--duration': '11s', '--delay': '1.5s' } as React.CSSProperties} />
        <FloatingMolecule emoji="⚛️" style={{ bottom: '15%', left: '10%', '--duration': '13s', '--delay': '3s' } as React.CSSProperties} />
        <FloatingMolecule emoji="🔬" style={{ bottom: '20%', right: '12%', '--duration': '10s', '--delay': '2s' } as React.CSSProperties} />
        <FloatingMolecule emoji="💎" style={{ top: '35%', left: '88%', '--duration': '14s', '--delay': '4s' } as React.CSSProperties} />

        <div className="max-w-6xl mx-auto text-center relative z-10">

          {/* Official LabVerse Emblem Showcase (No background) */}
          <div className="flex justify-center mb-5 animate-fade-in-down">
            <LabVerseIcon
              variant="light"
              className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-sm hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-[70px] font-black tracking-tight text-slate-900 max-w-5xl mx-auto leading-[1.1] mb-8 animate-fade-in-up">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600">
              LabVerse
            </span>
          </h1>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 animate-fade-in-up delay-300">
            <Link
              to="/virtual-lab"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white hover:brightness-105 shadow-md shadow-cyan-600/20 transition-all flex items-center justify-center space-x-2.5 group active:scale-95"
            >
              <Atom className="w-5 h-5 text-cyan-100 group-hover:rotate-180 transition-transform duration-700" />
              <span>{isEn ? 'Enter Virtual Lab' : 'Vào Phòng Lab Ảo Ngay'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </Link>

            <Link
              to="/game-map"
              className="w-full sm:w-auto px-7 py-4 rounded-2xl font-bold text-sm bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm hover:border-cyan-400 transition-all flex items-center justify-center space-x-2 group active:scale-95"
            >
              <FlaskConical className="w-4 h-4 text-cyan-600" />
              <span>{isEn ? 'KHTN Adventure Map' : 'Bản Đồ Hành Trình KHTN'}</span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Equipment Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto animate-fade-in-up delay-400">
            {[
              { 
                icon: FlaskConical, 
                label: isEn ? 'Lab Glassware' : 'Dụng Cụ Thủy Tinh', 
                sub: isEn ? 'Beakers, flasks, test tubes' : 'Cốc chia vạch, bình tam giác, ống nghiệm', 
                bg: 'bg-cyan-50 border border-cyan-200 text-cyan-700', 
                glow: 'shadow-sm'
              },
              { 
                icon: Flame, 
                label: isEn ? 'Heating & Stirring' : 'Gia Nhiệt & Khuấy Từ', 
                sub: isEn ? 'Bunsen burner, magnetic stirrer' : 'Đèn Bunsen, bếp từ tự động', 
                bg: 'bg-amber-50 border border-amber-200 text-amber-700', 
                glow: 'shadow-sm'
              },
              { 
                icon: Scale, 
                label: isEn ? 'Precision Balance' : 'Cân Điện Tử Phân Tích', 
                sub: isEn ? '0.01g tare accuracy' : 'Độ chính xác cao có trừ bì', 
                bg: 'bg-emerald-50 border border-emerald-200 text-emerald-700', 
                glow: 'shadow-sm'
              },
              { 
                icon: BotMessageSquare, 
                label: isEn ? '24/7 AI Science Tutor' : 'Gia Sư AI 24/7', 
                sub: isEn ? 'Socratic guidance' : 'Gợi mở tư duy chuẩn GDPT 2018', 
                bg: 'bg-indigo-50 border border-indigo-200 text-indigo-700', 
                glow: 'shadow-sm'
              },
            ].map(({ icon: Icon, label, sub, bg, glow }, idx) => (
              <div
                key={label}
                className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center space-x-3 card-hover-lift text-left hover:border-cyan-400"
              >
                <div className={`w-10 h-10 rounded-2xl ${bg} ${glow} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 truncate">{label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{sub}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ====== FEATURED VIRTUAL LAB SHOWCASE ====== */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-white via-cyan-50/20 to-blue-50/30 border border-slate-200 shadow-xl relative overflow-hidden">

          {/* Background Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">

            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-800 bg-cyan-50 px-3 py-1.5 rounded-full border border-cyan-200 shadow-sm">
                  ✨ {isEn ? 'Core Virtual Sandbox' : 'Tính Năng Đột Phá'}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                {isEn ? (
                  <>
                    Full Interactive Workbench & <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">Certified Reagents</span>
                  </>
                ) : (
                  <>
                    Phòng Lab Ảo Đầy Đủ <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">Thiết Bị & Tủ Hóa Chất</span>
                  </>
                )}
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {isEn
                  ? 'Move beyond passive video lectures. Freely select acids, bases, metal chips, and indicators. Observe authentic precipitate crystals, gas effervescence, and color transitions in real time.'
                  : 'Xóa bỏ việc học chay chỉ nhìn video. Học sinh tự tay lựa chọn hóa chất, định lượng nồng độ, bật đèn đun sôi, quan sát hiện tượng kết tủa mưa vàng, gương bạc Ag, màu tím Biuret chân thực.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {(isEn ? [
                  'Inorganic & Organic Reagents (Grade 10-12)',
                  'Bunsen Burner & Magnetic Heating Stirrer',
                  'Digital pH Pen & Temperature Sensor Telemetry',
                  'Automatic Reaction & Equation Detection',
                  'Silver Mirror & Protein Biuret Color Simulation',
                  '24/7 Socratic AI Tutor Guidance On Demand',
                ] : [
                  'Tủ hóa chất Vô cơ & Hữu cơ chuẩn GDPT 2018',
                  'Đèn Bunsen & Bếp gia nhiệt khuấy từ tự động',
                  'Bút đo pH điện tử & Cảm biến nhiệt độ nhúng',
                  'Tự động nhận diện PTHH & Hiện tượng thực tế',
                  'Mô phỏng tráng bạc, Biuret tím, hồ tinh bột, este',
                  'Gia sư AI 24/7 giải thích bản chất câu hỏi thi',
                ]).map((text) => (
                  <div key={text} className="flex items-center space-x-2 text-xs text-slate-700 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3">
                <Link
                  to="/virtual-lab"
                  className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-600/20 transition-all group active:scale-95"
                >
                  <Play className="w-4 h-4 text-white fill-white" />
                  <span>{isEn ? 'Open Virtual Lab Now' : 'Mở Phòng Lab Ngay'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Visual Lab Preview Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm p-6 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-4">
                
                {/* Mac-style window bar */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-rose-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-cyan-700">LABVERSE BENCH v2.5</span>
                </div>

                {/* Simulated Mini Beaker */}
                <div className="h-44 rounded-2xl bg-slate-50 flex flex-col items-center justify-end p-4 relative overflow-hidden border border-slate-200">
                  <div className="w-28 h-32 rounded-b-2xl border-4 border-slate-300 bg-white/70 shadow-inner flex flex-col justify-end overflow-hidden relative">
                    <div className="w-full h-20 bg-gradient-to-t from-cyan-400/70 to-blue-400/40 relative animate-wave shadow-sm">
                      <div className="absolute inset-x-0 bottom-0 h-8 bg-cyan-500/80 shadow-sm" />
                      {/* Rising bubbles */}
                      <div className="w-2 h-2 rounded-full bg-white/80 absolute bottom-2 left-6 animate-bubble" />
                      <div className="w-1.5 h-1.5 rounded-full bg-white/80 absolute bottom-1 right-8 animate-bubble" style={{ animationDelay: '0.8s' }} />
                    </div>
                    <div className="absolute inset-y-0 left-1 w-2 bg-gradient-to-r from-white/60 to-transparent pointer-events-none" />
                  </div>
                  <div className="w-36 h-2 bg-slate-300 rounded-full mt-2 shadow-sm" />
                </div>

                {/* Telemetry readout */}
                <div className="flex items-center justify-between text-xs text-slate-700 pt-1 font-mono bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
                  <span>pH: <strong className="text-cyan-700">8.35</strong></span>
                  <span className="w-px h-3 bg-slate-200" />
                  <span>T: <strong className="text-amber-700">65.0°C</strong></span>
                  <span className="w-px h-3 bg-slate-200" />
                  <span>m: <strong className="text-emerald-700">148.2g</strong></span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ====== STATS SECTION ====== */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <AnimatedStat 
            value={isEn ? 'Full' : 'Đầy đủ'} 
            label={isEn ? 'Certified Reagents' : 'Tủ hóa chất GDPT 2018'} 
            icon={FlaskConical} 
            color="bg-cyan-50 text-cyan-600 border border-cyan-200" 
          />
          <AnimatedStat 
            value="30+" 
            label={isEn ? 'Simulated Reactions' : 'Phản ứng mô phỏng 60 FPS'} 
            icon={Zap} 
            color="bg-amber-50 text-amber-600 border border-amber-200" 
          />
          <AnimatedStat 
            value="14" 
            label={isEn ? 'Standard Lab Modules' : 'Bài thực hành & Sandbox'} 
            icon={GraduationCap} 
            color="bg-emerald-50 text-emerald-600 border border-emerald-200" 
          />
          <AnimatedStat 
            value="100%" 
            label={isEn ? 'Risk-Free Safety' : 'An toàn tuyệt đối'} 
            icon={ShieldCheck} 
            color="bg-indigo-50 text-indigo-600 border border-indigo-200" 
          />
        </div>
      </section>

      {/* ====== 7 THPT CORE EXPERIMENTS SHOWCASE (GDPT 2018) ====== */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{isEn ? 'High School Practical Catalog // Grade 10 - 12' : 'Trọng Tâm Thực Hành THPT // Lớp 10 – 11 – 12'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {isEn ? '7 Certified High School ' : '7 Thí Nghiệm Tiêu Biểu '}<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">{isEn ? 'Curriculum Labs' : 'Chương Trình THPT'}</span>
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isEn
              ? 'Aligned 100% with Vietnam GDPT 2018 textbook curriculum. Pre-loaded with chemicals, step-by-step Socratic pedagogy, and real-time reaction physics.'
              : 'Chuẩn 100% khung chương trình 3 bộ SGK GDPT 2018. Tự động nạp sẵn hóa chất, hướng dẫn cách làm chi tiết từng bước và lưu ý an toàn.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allExperiments.filter(e => e.id.startsWith('thpt_')).map((exp) => (
            <div
              key={exp.id}
              className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-cyan-400 shadow-sm hover:shadow-md card-hover-lift flex flex-col justify-between group transition-all relative overflow-hidden"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                    {exp.grade === '12' ? 'Hóa Học 12' : exp.grade === '11' ? 'Hóa Học 11' : 'Hóa Học 10'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono flex items-center space-x-1">
                    <span>{exp.durationMinutes} phút</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-600 transition-colors leading-snug">
                    {exp.title[currentLang] || exp.title.vi}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {exp.subtitle[currentLang] || exp.subtitle.vi}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-cyan-800 font-bold truncate shadow-inner">
                  {exp.equation.raw}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-5 gap-2">
                <Link
                  to={`/lab/${exp.id}`}
                  className="text-xs font-semibold text-slate-600 hover:text-cyan-600 flex items-center space-x-1 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Hướng dẫn & Lý thuyết</span>
                </Link>

                <Link
                  to={`/virtual-lab?preset=${exp.id}`}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm transition-all active:scale-95"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Vào Bàn Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====== CORE EXPERIMENTS PREVIEW ====== */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-800 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-200 shadow-sm">
            {isEn ? 'National High School Exam Aligned' : 'Chương Trình GDPT 2018'}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
            {isEn ? 'High-Yield ' : 'Bài Thực Hành '}<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">{isEn ? 'Exam Experiments' : 'Trọng Tâm KHTN'}</span>
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            {isEn
              ? 'Acid-base titration, alkali metal water reactions, and solution electrolysis with real-time graphs and telemetry.'
              : 'Chuẩn độ axit-bazơ, phản ứng kim loại kiềm với nước và điện phân dung dịch có đồ thị thời gian thực.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {allExperiments.filter(e => !e.isPremium).map((exp, idx) => (
            <div
              key={exp.id}
              className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-cyan-400 shadow-sm hover:shadow-md card-hover-lift flex flex-col justify-between group transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                    {exp.grade === '12' ? 'Lớp 12' : exp.grade === '11' ? 'Lớp 11' : `Lớp ${exp.grade}`}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {exp.durationMinutes} {isEn ? 'mins' : 'phút'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-cyan-600 transition-colors">
                    {exp.title[currentLang] || exp.title.vi}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {exp.subtitle[currentLang] || exp.subtitle.vi}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-cyan-800 font-semibold truncate">
                  {exp.equation.raw}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex items-center justify-between mt-6">
                <span className="text-xs font-semibold text-emerald-600 flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Standard Free' : 'Bản Miễn Phí'}</span>
                </span>
                <Link
                  to={`/lab/${exp.id}`}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-sm"
                >
                  <span>{isEn ? 'Start Lab' : 'Làm Thí Nghiệm'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====== 24/7 AI CHEMISTRY TUTOR SHOWCASE ====== */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-indigo-50/40 via-white to-slate-50 border border-indigo-200 shadow-xl relative overflow-hidden">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-6 space-y-4 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-200 shadow-sm">
                🤖 {isEn ? '24/7 AI Science Tutor' : 'Gia Sư Trí Tuệ Nhân Tạo 24/7'}
              </span>

              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                {isEn ? (
                  <>
                    Never Study Alone: <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-cyan-600 to-emerald-600">
                      Socratic AI Guidance For GDPT 2018
                    </span>
                  </>
                ) : (
                  <>
                    Không Bao Giờ Phải Tự Bơi: <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-cyan-600 to-emerald-600">
                      Gia Sư AI Giải Thích Hiện Tượng 24/7
                    </span>
                  </>
                )}
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed">
                {isEn
                  ? 'Ask any question while running experiments. Our AI explains reaction mechanisms, balances complex redox equations, and highlights exact National Exam trap patterns.'
                  : 'Hỏi đáp tức thì trong lúc làm thí nghiệm. Gia sư AI của LabVerse giải thích bản chất electron, cơ chế phản ứng, chỉ ra bẫy câu hỏi trắc nghiệm thực hành chuẩn ma trận đề thi THPT.'}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-xs px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-mono shadow-sm">
                  💡 {isEn ? 'Socratic Dialogue' : 'Gợi mở Socratic'}
                </span>
                <span className="text-xs px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-mono shadow-sm">
                  ⚡ {isEn ? 'Equation Breakdown' : 'Cơ chế Ion & Electron'}
                </span>
                <span className="text-xs px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-mono shadow-sm">
                  🎯 {isEn ? 'Exam Trap Alerts' : 'Bẫy đề thi THPT'}
                </span>
              </div>
            </div>

            {/* Mockup Chat Card */}
            <div className="lg:col-span-6">
              <div className="p-6 rounded-3xl bg-white border border-indigo-200 shadow-xl space-y-4 text-left">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-600 flex items-center justify-center text-white shadow-sm">
                      <BotMessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">LabVerse AI Tutor</div>
                      <div className="text-[10px] text-emerald-600 flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Online 24/7</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-700 font-bold px-2 py-0.5 rounded bg-cyan-50 border border-cyan-200">
                    GDPT 2018
                  </span>
                </div>

                {/* User Bubble */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] p-3.5 rounded-2xl rounded-tr-none bg-blue-50 border border-blue-200 text-xs text-blue-900">
                    {isEn
                      ? 'Why does adding sodium metal to water generate vigorous bubbling?'
                      : 'Thưa thầy, tại sao khi cho kim loại Natri vào nước lại sủi bọt mạnh?'}
                  </div>
                </div>

                {/* AI Bubble */}
                <div className="flex justify-start">
                  <div className="max-w-[92%] p-3.5 rounded-2xl rounded-tl-none bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-2">
                    <p>
                      {isEn
                        ? 'Sodium reacts vigorously with water because it has very low ionization energy. It displaces hydrogen gas rapidly:'
                        : 'Natri là kim loại kiềm có tính khử rất mạnh, phản ứng mãnh liệt với nước tạo dung dịch kiềm NaOH và giải phóng khí H₂:'}
                    </p>
                    <div className="p-2 rounded-xl bg-white border border-cyan-200 font-mono text-cyan-800 font-bold text-center text-[11px] shadow-sm">
                      2Na + 2H₂O ⟶ 2NaOH + H₂↑
                    </div>
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                      <strong>⚠️ Bẫy đề thi THPT:</strong> Na nhẹ hơn nước (d = 0.97 g/cm³) nên nổi và cuộn tròn thành viên bi bạc chạy tròn trên mặt nước do khí H₂ đẩy, nhiệt phản ứng làm nóng chảy Na!
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
