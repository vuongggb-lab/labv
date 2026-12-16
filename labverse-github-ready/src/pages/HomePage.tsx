// src/pages/HomePage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  ArrowRight,
  GraduationCap,
  BookOpen,
  Atom,
  Play,
  Trophy,
  Sparkles,
  Flame,
  Bookmark,
  Star,
  FileText,
} from 'lucide-react';
import { allExperiments } from '../data/experiments';
import { LabVerseIcon } from '../components/common/LabVerseLogo';
import { HeroFlaskVisual } from '../components/Home/HeroFlaskVisual';

const PREVIEW_REACTIONS = [
  {
    id: 'complex',
    presetId: 'thpt_copper_ammonia_complex',
    tabLabel: { vi: 'Phức [Cu(NH₃)₄]²⁺', en: '[Cu(NH₃)₄]²⁺ Complex' },
    grade: { vi: 'Hóa 11', en: 'Grade 11' },
    title: { vi: 'Tạo phức Copper(II) – Ammonia', en: 'Copper(II) – Ammonia Complex Formation' },
    equation: 'Cu(OH)₂↓ + 4NH₃ ⟶ [Cu(NH₃)₄](OH)₂',
    phenomenon: {
      vi: 'Kết tủa xanh lam nhạt tan dần tạo dung dịch phức chất màu xanh lam thẫm.',
      en: 'Light blue precipitate dissolves into a deep royal-blue complex solution.',
    },
    liquidFrom: '#1d4ed8',
    liquidTo: '#312e81',
  },
  {
    id: 'glucose',
    presetId: 'thpt_glucose_cuoh2_heat',
    tabLabel: { vi: 'Glucose + Cu(OH)₂ (t°)', en: 'Glucose + Cu(OH)₂ (Δ)' },
    grade: { vi: 'Hóa 12', en: 'Grade 12' },
    title: { vi: 'Khử Cu(OH)₂ tạo kết tủa Cu₂O', en: 'Reduction of Cu(OH)₂ to Cu₂O' },
    equation: 'R-CHO + 2Cu(OH)₂ + NaOH —t°→ R-COONa + Cu₂O↓ + 3H₂O',
    phenomenon: {
      vi: 'Dung dịch xanh lam chuyển màu và xuất hiện kết tủa đỏ gạch Cu₂O lắng xuống đáy.',
      en: 'Blue solution turns and forms a brick-red Cu₂O precipitate settling at the bottom.',
    },
    liquidFrom: '#b91c1c',
    liquidTo: '#d97706',
  },
  {
    id: 'saponification',
    presetId: 'saponification',
    tabLabel: { vi: 'Xà phòng hóa', en: 'Saponification' },
    grade: { vi: 'Hóa 12', en: 'Grade 12' },
    title: { vi: 'Xà phòng hóa Chất béo (Ester + NaOH)', en: 'Fat Saponification (Ester + NaOH)' },
    equation: '(RCOO)₃C₃H₅ + 3NaOH —t°→ 3RCOONa + C₃H₅(OH)₃',
    phenomenon: {
      vi: 'Chất béo tan dần khi đun nóng với kiềm tạo hỗn hợp đồng nhất, tách lớp xà phòng.',
      en: 'Fat dissolves when heated with alkali to form a homogeneous mixture and soap layer.',
    },
    liquidFrom: '#0284c7',
    liquidTo: '#0d9488',
  },
];

export const HomePage: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const lang = isEn ? 'en' : 'vi';
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [rightTab, setRightTab] = useState<'popular' | 'new' | 'practice'>('popular');

  const activePreview = PREVIEW_REACTIONS[activePreviewIdx];

  const featuredList =
    rightTab === 'popular'
      ? allExperiments.slice(0, 3)
      : rightTab === 'new'
      ? allExperiments.slice(3, 6)
      : allExperiments.slice(6, 9);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef6ff] via-[#f7fbff] to-white text-slate-900 pb-16">
      {/* ====== HERO SECTION ====== */}
      <section className="relative pt-8 sm:pt-12 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200 shadow-sm text-xs font-bold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                {isEn
                  ? 'GDPT 2018 Curriculum • IUPAC Standard'
                  : 'Đổi mới Chương trình GDPT 2018 — Chuẩn IUPAC'}
              </span>
            </div>

            <div className="flex items-center space-x-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-blue-100 shadow-md flex items-center justify-center shrink-0">
                <LabVerseIcon className="w-11 h-11" />
              </div>
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900">
                Lab<span className="text-blue-600">Verse</span>
              </h1>
            </div>

            <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl font-medium">
              {isEn
                ? 'Visual 3D Virtual Chemistry Laboratory & Socratic AI Thinking Assistant for High School & University Students'
                : 'Phòng thí nghiệm Hóa học ảo 3D trực quan & Trợ lý AI gợi mở tư duy dành cho học sinh phổ thông và sinh viên'}
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/lab-3d"
                className="px-7 py-3.5 rounded-full font-extrabold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-600/25 flex items-center space-x-2 transition-all active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isEn ? 'Enter 3D Lab Now' : 'Vào Phòng Lab 3D Ngay'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/lectures"
                className="px-6 py-3.5 rounded-full font-bold text-sm bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-sm flex items-center space-x-2 transition-all active:scale-95"
              >
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>{isEn ? 'Online Lectures 2018' : 'Bài Giảng Online 2018'}</span>
              </Link>
            </div>
          </div>

          {/* Right Hero Animated Round-Bottom Flask Showcase */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-md h-[320px] sm:h-[360px] rounded-3xl bg-gradient-to-br from-sky-100/90 via-white to-indigo-100/80 border border-blue-200/80 shadow-xl overflow-hidden flex flex-col">
              <div className="flex-1 min-h-0">
                <HeroFlaskVisual />
              </div>
              <div className="pb-3 flex justify-center pointer-events-none bg-gradient-to-t from-white/80 to-transparent">
                <div className="px-4 py-1.5 rounded-full bg-white/95 border border-blue-200 shadow-sm text-xs font-extrabold text-blue-700 flex items-center space-x-1.5">
                  <Atom className="w-4 h-4 text-cyan-600" />
                  <span>{isEn ? 'Visual Chemistry Lab • GDPT 2018' : 'Phòng thí nghiệm Hóa học trực quan GDPT 2018'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ====== 4 QUICK ACTION FEATURE CARDS ====== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          <Link
            to="/lectures"
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <FlaskConical className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">{isEn ? 'Study Lectures' : 'Tra cứu kiến thức'}</div>
                <div className="text-xs text-slate-600">{isEn ? 'Learn anytime, anywhere' : 'Học mọi lúc, mọi nơi'}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/practice"
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-amber-300 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">{isEn ? 'Quick Practice' : 'Giải bài tập nhanh'}</div>
                <div className="text-xs text-slate-600">{isEn ? 'Balance & Quiz' : 'Rèn luyện hiệu quả'}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/game-map"
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">{isEn ? 'Science Map' : 'Bản đồ KHTN'}</div>
                <div className="text-xs text-slate-600">{isEn ? 'Challenge yourself' : 'Thử thách bản thân'}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/lab-3d"
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">{isEn ? '24/7 AI Tutor' : 'Trợ lý giải đáp 24/7'}</div>
                <div className="text-xs text-slate-600">{isEn ? 'Instant & accurate' : 'Hỗ trợ tức thì, chính xác'}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* ====== BOTTOM 2-COLUMN SHOWCASE SECTION ====== */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Visual Reaction Preview Card */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm font-extrabold text-slate-900 uppercase">
                <Bookmark className="w-4 h-4 text-blue-600" />
                <span>{isEn ? 'Visual Reaction Preview' : 'Xem trước phản ứng trực quan'}</span>
              </div>
              <Link to="/lab" className="text-xs font-bold text-blue-600 hover:underline flex items-center space-x-1">
                <span>{isEn ? 'See more' : 'Xem thêm'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Preview Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {PREVIEW_REACTIONS.map((rx, idx) => (
                <button
                  key={rx.id}
                  type="button"
                  onClick={() => setActivePreviewIdx(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    activePreviewIdx === idx
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {rx.tabLabel[lang]}
                </button>
              ))}
            </div>

            {/* Visual Beaker Preview */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white relative overflow-hidden flex flex-col items-center justify-center min-h-[210px] space-y-3">
              <div className="w-24 h-24 rounded-b-2xl border-4 border-sky-300/70 bg-white/10 flex flex-col justify-end overflow-hidden relative">
                <div
                  className="w-full h-14 transition-all duration-500"
                  style={{
                    background: `linear-gradient(to top, ${activePreview.liquidFrom}, ${activePreview.liquidTo})`,
                  }}
                />
              </div>
              <div className="text-center space-y-1">
                <div className="text-sm font-extrabold text-cyan-300">{activePreview.title[lang]}</div>
                <div className="text-xs font-mono text-emerald-300">{activePreview.equation}</div>
                <p className="text-xs text-slate-300">{activePreview.phenomenon[lang]}</p>
              </div>
              <Link
                to={`/lab-3d?preset=${activePreview.presetId}`}
                className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center space-x-1.5 shadow"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isEn ? 'Run 3D Simulation' : 'Chạy mô phỏng 3D'}</span>
              </Link>
            </div>
          </div>

          {/* Right: Tabbed Experiment Catalog */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setRightTab('popular')}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    rightTab === 'popular'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Popular' : 'Phổ biến'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('new')}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    rightTab === 'new'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{isEn ? 'New Labs' : 'Thí nghiệm mới'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('practice')}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    rightTab === 'practice'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Exam Prep' : 'Ôn thi THPT'}</span>
                </button>
              </div>

              <Link to="/lab" className="text-xs font-bold text-blue-600 hover:underline">
                {isEn ? `View all (${allExperiments.length}) →` : `Xem tất cả (${allExperiments.length} bài) →`}
              </Link>
            </div>

            {/* Real Experiment Cards */}
            <div className="space-y-3">
              {featuredList.map((exp) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-extrabold">
                        {isEn ? `Chemistry • Grade ${exp.grade}` : `Hóa học • Lớp ${exp.grade}`}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">{exp.curriculumTopic[lang]}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 truncate">{exp.title[lang]}</h3>
                    <p className="text-xs text-slate-600 line-clamp-1">{exp.subtitle[lang]}</p>
                  </div>
                  <Link
                    to={`/lab-3d?preset=${exp.id}`}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold whitespace-nowrap self-start sm:self-center flex items-center space-x-1"
                  >
                    <span>{isEn ? 'Launch 3D' : 'Vào Làm 3D'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
