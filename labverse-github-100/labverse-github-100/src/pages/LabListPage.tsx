// src/pages/LabListPage.tsx
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FlaskConical, 
  Search, 
  Lock, 
  ArrowRight, 
  Clock, 
  ShieldAlert, 
  Crown,
  Sparkles,
  Atom,
  CheckCircle2,
  BookOpen,
  ClipboardList
} from 'lucide-react';
import { allExperiments } from '../data/experiments';
import { AppTier, ExperimentConfig } from '../types';
import { ExperimentGuideModal } from '../components/lab/ExperimentGuideModal';

interface LabListPageProps {
  currentTier: AppTier;
  onOpenUpgradeModal: () => void;
}

export const LabListPage: React.FC<LabListPageProps> = ({
  currentTier,
  onOpenUpgradeModal,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  const [searchParams] = useSearchParams();
  const [selectedGrade, setSelectedGrade] = useState<'all' | '10' | '11' | '12' | 'University'>(() => {
    const g = searchParams.get('grade');
    return g === '10' || g === '11' || g === '12' || g === 'University' ? g : 'all';
  });

  useEffect(() => {
    const g = searchParams.get('grade');
    if (g === '10' || g === '11' || g === '12' || g === 'University') {
      setSelectedGrade(g);
    }
  }, [searchParams]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpForGuide, setSelectedExpForGuide] = useState<ExperimentConfig | null>(null);

  const filteredExperiments = allExperiments.filter(exp => {
    const matchesGrade = selectedGrade === 'all' || exp.grade === selectedGrade;
    const matchesSearch = exp.title[currentLang].toLowerCase().includes(searchQuery.toLowerCase()) ||
                          exp.subtitle[currentLang].toLowerCase().includes(searchQuery.toLowerCase()) ||
                          exp.equation.raw.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
            <FlaskConical className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isEn ? 'Experiments Library // GDPT 2018 Standard' : 'Thư Viện Bài Thực Hành // Chuẩn GDPT 2018'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 tracking-tight">
            {isEn ? 'Curriculum ' : 'Danh Mục Thí Nghiệm '}<span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">LabVerse</span>
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
            {isEn
              ? 'Select curriculum-certified experiments (Grade 11 & 12) aligned with the national high school exam, or freely test unlimited reactions in the Sandbox Lab.'
              : 'Các bài thực hành trọng tâm chương trình GDPT 2018 (Lớp 11 & 12), mô phỏng chính xác hiện tượng phục vụ ôn thi tốt nghiệp THPT và nghiên cứu học thuật.'}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? 'Search title, keyword, equation...' : 'Tìm bài học, hiện tượng, PTHH...'}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 shadow-sm transition-all"
          />
        </div>
      </div>

      {/* FEATURED BANNER: VIRTUAL LAB SANDBOX */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-cyan-50 via-blue-50/50 to-indigo-50 border border-cyan-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-cyan-100 border border-cyan-200 text-cyan-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{isEn ? 'Universal Sandbox: Full Reagents & Physical Instruments' : 'Mở Rộng: Phòng Thí Nghiệm Tự Do Toàn Năng (Tủ Hóa Chất Chuẩn GDPT 2018)'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            {isEn ? 'Interact Freely With All Apparatus & Chemicals' : 'Tự Do Thao Tác Với Mọi Dụng Cụ & Phối Trộn Hóa Chất'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            {isEn
              ? 'Furnished with borosilicate beakers, Erlenmeyer flasks, test tubes, Bunsen burner, magnetic stirrer hotplate, 0.01g analytical balance, and digital pH pen.'
              : 'Trang bị cốc becher thủy tinh borosilicate, bình tam giác, ống nghiệm, đèn Bunsen ngọn lửa xanh, máy khuấy từ gia nhiệt, cân 0.01g và cảm biến pH điện tử.'}
          </p>
        </div>

        <Link
          to="/lab-3d"
          className="self-start md:self-auto px-6 py-3.5 rounded-2xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white transition-all shadow-md shadow-cyan-600/20 flex items-center space-x-2 whitespace-nowrap active:scale-95 relative z-10"
        >
          <Atom className="w-4 h-4 text-white" />
          <span>{isEn ? 'Enter 3D Lab' : 'Vào Phòng Lab 3D Ngay'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grade Level Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: isEn ? 'All Experiments' : 'Tất cả bài thực hành' },
          { id: '10', label: isEn ? 'Grade 10 Chemistry' : 'Hóa học Lớp 10' },
          { id: '11', label: isEn ? 'Grade 11 Chemistry' : 'Hóa học Lớp 11' },
          { id: '12', label: isEn ? 'Grade 12 Chemistry' : 'Hóa học Lớp 12' },
          { id: 'University', label: isEn ? 'University / Pro 👑' : 'Đại học / Bản Pro 👑' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedGrade(tab.id as typeof selectedGrade)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedGrade === tab.id
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm border border-cyan-500'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Experiments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExperiments.map(exp => {
          const isLocked = exp.isPremium && currentTier !== 'premium';

          return (
            <div
              key={exp.id}
              className={`p-6 rounded-3xl bg-white border flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:translate-y-[-2px] ${
                isLocked 
                  ? 'border-amber-300 hover:border-amber-400 shadow-sm' 
                  : 'border-slate-200 hover:border-cyan-400 shadow-sm hover:shadow-md'
              }`}
            >
              {/* Premium Lock Overlay for un-upgraded users */}
              {isLocked ? (
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[10px] font-bold flex items-center space-x-1">
                  <Crown className="w-3 h-3 text-amber-500" />
                  <span>{isEn ? 'Pro Edition' : 'Bản Pro'}</span>
                </div>
              ) : (
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{isEn ? 'Standard' : 'Miễn Phí'}</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200">
                    {exp.grade === 'University' ? (isEn ? 'University' : 'Đại học') : `${isEn ? 'Grade' : 'Lớp'} ${exp.grade}`}
                  </span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    exp.safetyLevel === 'danger'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    {isEn
                      ? exp.difficulty
                      : exp.difficulty === 'Basic'
                      ? 'Cơ bản'
                      : exp.difficulty === 'Intermediate'
                      ? 'Trung bình'
                      : 'Nâng cao'}
                  </span>
                </div>

                <div 
                  onClick={() => setSelectedExpForGuide(exp)}
                  className="space-y-1.5 cursor-pointer"
                  title={isEn ? 'Click to view instructions & precautions' : 'Bấm để xem hướng dẫn cách làm & lưu ý'}
                >
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-cyan-600 transition-colors">
                    {exp.title[currentLang]}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {exp.subtitle[currentLang]}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-cyan-800 truncate shadow-inner">
                  {exp.equation.raw}
                </div>

                {/* Direct Action: View Instructions & Precautions */}
                <button
                  type="button"
                  onClick={() => setSelectedExpForGuide(exp)}
                  className="w-full py-2 px-3 rounded-xl bg-cyan-50/80 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-xs font-bold flex items-center justify-center space-x-1.5 transition-all shadow-xs active:scale-98"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-cyan-600" />
                  <span>{isEn ? 'View Instructions & Precautions' : '📋 Xem Hướng Dẫn & Lưu Ý'}</span>
                </button>

                {exp.safetyWarning && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-start space-x-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{exp.safetyWarning[currentLang]}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{exp.durationMinutes} {isEn ? 'mins' : 'phút'}</span>
                </div>

                {isLocked ? (
                  <button
                    onClick={onOpenUpgradeModal}
                    className="flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-white transition-all shadow-sm"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Unlock Pro' : 'Mở Khóa'}</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/lab-3d?preset=${exp.id}`}
                      className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white transition-all shadow-sm active:scale-95"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Start 3D Lab' : 'Vào Làm 3D'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedExpForGuide(exp)}
                      className="p-2 rounded-xl text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
                      title={isEn ? 'Step-by-step Guide' : 'Xem hướng dẫn từng bước'}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Experiment Step-by-Step Instructions & Precautions Modal */}
      <ExperimentGuideModal
        experiment={selectedExpForGuide}
        isOpen={!!selectedExpForGuide}
        onClose={() => setSelectedExpForGuide(null)}
      />

    </div>
  );
};

