// src/components/Lectures/OnlineLecturesModule.tsx
// Phân khu 1: Hệ thống Bài giảng Online Tương tác Từng bước chuẩn GDPT 2018 (Bố cục 3 cột + Mô phỏng trực tiếp)
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  CheckCircle2,
  Play,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  FlaskConical,
  Video,
  FileText,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Check,
  X,
  ListChecks,
  Award,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { LECTURES_TREE, LectureLesson } from '../../data/lecturesDB';
import { ChemFormula } from '../common/ChemFormula';
import { useLab3DStore } from '../../store/lab3DStore';
import { useAuth } from '../../contexts/AuthContext';
import { Khtn6InteractiveLectureStage } from './Khtn6InteractiveLectureStage';

export const OnlineLecturesModule: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loadPresetInto3D } = useLab3DStore();
  const { user, recordProgress } = useAuth();

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('labverse_completed_lessons');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const allLessons = useMemo(() => {
    const list: LectureLesson[] = [];
    for (const lv of LECTURES_TREE) {
      for (const gr of lv.grades) {
        for (const ch of gr.chapters) {
          for (const ls of ch.lessons) list.push(ls);
        }
      }
    }
    return list;
  }, []);

  const [selectedLesson, setSelectedLesson] = useState<LectureLesson>(() => {
    const qId = searchParams.get('lesson');
    if (qId) {
      const found = allLessons.find((l) => l.id === qId);
      if (found) return found;
    }
    return allLessons[0];
  });

  useEffect(() => {
    const qId = searchParams.get('lesson');
    if (qId) {
      const found = allLessons.find((l) => l.id === qId);
      if (found) setSelectedLesson(found);
    }
  }, [searchParams, allLessons]);

  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'steps' | 'summary' | 'reactions' | 'exercises'>('steps');
  const [openGrades, setOpenGrades] = useState<Record<string, boolean>>({
    khtn6: true,
    khtn8: true,
    hoa10: true,
  });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isTheaterWide, setIsTheaterWide] = useState(false);

  // Build interactive step-by-step slides for lessons without external video
  const interactiveSlides = useMemo(() => {
    const slides: Array<{ badge: string; title: string; formula?: string; body: string }> = [];
    selectedLesson.summaryCards.forEach((c, idx) => {
      slides.push({
        badge: `Bước ${idx + 1} • Lý thuyết trọng tâm`,
        title: c.title,
        formula: c.formula,
        body: c.content,
      });
    });
    selectedLesson.reactions.forEach((r, idx) => {
      slides.push({
        badge: `Bước ${selectedLesson.summaryCards.length + idx + 1} • Hiện tượng & Bản chất`,
        title: r.equation,
        body: `Hiện tượng quan sát: ${r.phenomenon}`,
      });
    });
    return slides;
  }, [selectedLesson]);

  useEffect(() => {
    setSlideIdx(0);
  }, [selectedLesson.id]);

  // Auto-build stepGuides fallback for any lesson so every lesson has a Step-by-Step roadmap!
  const effectiveStepGuides = useMemo(() => {
    if (selectedLesson.stepGuides && selectedLesson.stepGuides.length > 0) {
      return selectedLesson.stepGuides;
    }
    return [
      ...selectedLesson.summaryCards.map((c, idx) => ({
        title: `Bước ${idx + 1}: Nắm vững — ${c.title}`,
        instruction: c.formula ? `Ghi nhớ công thức / quy tắc: ${c.formula}` : 'Đọc kỹ định nghĩa và phân loại trọng tâm.',
        observation: c.content,
        takeaway: 'Áp dụng trực tiếp vào giải thích hiện tượng và làm bài tập chuẩn GDPT 2018.',
      })),
      ...(selectedLesson.reactions.length > 0
        ? [
            {
              title: `Bước ${selectedLesson.summaryCards.length + 1}: Quan sát PTHH & Thực hành 3D`,
              instruction: 'Đối chiếu phương trình hóa học với màu sắc kết tủa/khí và bấm mở Phòng Lab 3D ở cột phải.',
              observation: selectedLesson.reactions.map((r) => `${r.equation} → ${r.phenomenon}`).join(' | '),
              takeaway: 'Hoàn thành phần Bài tập nhanh để ghi nhận tiến độ bài học (+30 XP).',
            },
          ]
        : []),
    ];
  }, [selectedLesson]);

  const progressPercent = allLessons.length
    ? Math.round((completedLessons.length / allLessons.length) * 100)
    : 0;

  const markLessonDone = (lessonId: string) => {
    if (!completedLessons.includes(lessonId)) {
      const next = [...completedLessons, lessonId];
      setCompletedLessons(next);
      try {
        localStorage.setItem('labverse_completed_lessons', JSON.stringify(next));
      } catch {
        // ignore
      }
      if (user) {
        recordProgress({ xpDelta: 30, completedExperimentId: lessonId });
      }
    }
  };

  const handleOpenInLab3D = (presetId: string) => {
    loadPresetInto3D(presetId);
    navigate('/lab-3d');
  };

  const activeVideo = selectedLesson.videos[selectedVideoIdx] || selectedLesson.videos[0];
  const activeSlide = interactiveSlides[slideIdx] || interactiveSlides[0];

  return (
    <div className="w-full max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-7 xl:px-8 py-4 sm:py-5 space-y-5">
      {/* Top Progress Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-cyan-800 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-200">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isEn ? 'Interactive Lectures • GDPT 2018 & KNTT Textbook' : 'Hệ thống Bài giảng Tương tác Từng bước • Chuẩn GDPT 2018'}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
            {isEn ? 'Interactive Chemistry & Science Lectures Hub' : 'Học Liệu & Mô Phỏng Bài Giảng Tương Tác Trực Quan'}
          </h1>
        </div>
        <div className="w-full sm:w-64 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>{isEn ? 'Completion Progress' : 'Tiến độ hoàn thành'}</span>
            <span className="text-cyan-700">
              {completedLessons.length}/{allLessons.length} {isEn ? 'lessons' : 'bài'} ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3-Column Widescreen LMS Layout (tận dụng tối đa chiều ngang màn hình lớn, ưu tiên không gian mô phỏng ở giữa) */}
      <div
        className={
          isTheaterWide
            ? 'grid grid-cols-1 gap-5 items-start'
            : 'grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-[280px_minmax(0,1fr)_300px] 2xl:grid-cols-[310px_minmax(0,1fr)_330px] gap-4 xl:gap-5 items-start'
        }
      >
        {/* CỘT TRÁI: Cây chương trình (Curriculum Tree) */}
        {!isTheaterWide && (
        <aside className="lg:col-span-3 xl:col-span-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 lg:max-h-[86vh] lg:overflow-y-auto">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2">
            {isEn ? '2018 Curriculum Tree' : 'Cây Chương Trình 2018'}
          </h2>
          <div className="space-y-3">
            {LECTURES_TREE.map((level) => (
              <div key={level.id} className="space-y-1.5">
                <div className="text-xs font-black text-cyan-800 bg-cyan-50 px-2.5 py-1 rounded-lg border border-cyan-200">
                  {level.label}
                </div>
                {level.grades.map((grade) => {
                  const isOpen = !!openGrades[grade.id];
                  return (
                    <div key={grade.id} className="border border-slate-200 rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenGrades((prev) => ({ ...prev, [grade.id]: !isOpen }))}
                        className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-left text-xs font-bold text-slate-900"
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{grade.label}</span>
                          {grade.id === 'khtn6' && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-black">
                              TƯƠNG TÁC
                            </span>
                          )}
                        </span>
                        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-600" /> : <ChevronRight className="w-4 h-4 text-slate-600" />}
                      </button>
                      {isOpen && (
                        <div className="p-2 space-y-2 bg-white">
                          {grade.chapters.map((chap) => (
                            <div key={chap.id} className="space-y-1">
                              <div className="text-[11px] font-bold text-slate-600 px-1.5">{chap.title}</div>
                              {chap.lessons.map((lesson) => {
                                const active = selectedLesson.id === lesson.id;
                                const done = completedLessons.includes(lesson.id);
                                return (
                                  <button
                                    key={lesson.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedLesson(lesson);
                                      setSelectedVideoIdx(0);
                                      setIsPlayingVideo(false);
                                    }}
                                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-start justify-between gap-2 transition-colors ${
                                      active
                                        ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-sm'
                                        : 'text-slate-800 hover:bg-slate-100'
                                    }`}
                                  >
                                    <span className="leading-snug">{lesson.title}</span>
                                    {done && (
                                      <CheckCircle2
                                        className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-200' : 'text-emerald-600'}`}
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>
        )}

        {/* CỘT GIỮA: Mô phỏng Bài giảng Tương tác + Lộ trình từng bước + Bài tập */}
        <section className={`${isTheaterWide ? 'col-span-1' : 'lg:col-span-6 xl:col-span-1'} space-y-4 min-w-0`}>
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Lesson Title Header */}
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800">
              <div className="flex items-center space-x-2 min-w-0">
                {selectedLesson.interactiveSimId ? (
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Video className="w-4 h-4 text-cyan-400 shrink-0" />
                )}
                <span className="text-sm sm:text-base font-extrabold truncate">{selectedLesson.title}</span>
              </div>
              <div className="flex items-center flex-wrap gap-2 shrink-0">
                {selectedLesson.interactiveSimId ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-extrabold shrink-0">
                    🧪 Thực hành tương tác trực tiếp
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedLesson.videos.map((v, idx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVideoIdx(idx);
                          setIsPlayingVideo(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                          selectedVideoIdx === idx
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {v.teacherName}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setIsTheaterWide((v) => !v)}
                  className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-200 text-[11px] font-extrabold transition-colors"
                  title={isTheaterWide ? 'Hiện lại 2 cột bên' : 'Mở rộng tối đa khung mô phỏng bài giảng'}
                >
                  {isTheaterWide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  <span>{isTheaterWide ? (isEn ? 'Exit Wide' : 'Hiện cột bên') : (isEn ? 'Expand Stage' : 'Mở rộng khung')}</span>
                </button>
              </div>
            </div>

            {/* MAIN INTERACTIVE STAGE */}
            {selectedLesson.interactiveSimId ? (
              <Khtn6InteractiveLectureStage
                lessonId={selectedLesson.interactiveSimId}
                onCompleteLesson={() => markLessonDone(selectedLesson.id)}
              />
            ) : selectedLesson.videos.length === 0 ? (
              /* Interactive Step-by-Step Visual Slide Player for all other lessons */
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-5 sm:p-6 text-white space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold">
                    {activeSlide?.badge || 'Bài giảng tương tác'}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-300">
                    Bước {slideIdx + 1} / {Math.max(1, interactiveSlides.length)}
                  </span>
                </div>

                {/* Progress dots */}
                <div className="flex gap-1.5">
                  {interactiveSlides.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        i === slideIdx ? 'flex-1 bg-cyan-400' : i < slideIdx ? 'w-6 bg-emerald-400/70' : 'w-6 bg-slate-700'
                      }`}
                      aria-label={`Bước ${i + 1}`}
                    />
                  ))}
                </div>

                {activeSlide && (
                  <div className="p-4 rounded-2xl bg-slate-900/85 border border-slate-700/80 space-y-2.5 min-h-[155px] flex flex-col justify-center">
                    <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                      <ChemFormula formula={activeSlide.title} />
                    </h3>
                    {activeSlide.formula && (
                      <div className="px-3 py-2 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-cyan-200 text-xs sm:text-sm font-bold">
                        <ChemFormula formula={activeSlide.formula} />
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {activeSlide.body}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={slideIdx === 0}
                    onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Bước trước</span>
                  </button>

                  {slideIdx < interactiveSlides.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setSlideIdx((s) => Math.min(interactiveSlides.length - 1, s + 1))}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
                    >
                      <span>Bước tiếp theo</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        markLessonDone(selectedLesson.id);
                        setActiveTab('exercises');
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Hoàn thành & Làm bài tập</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="aspect-video bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 relative flex flex-col items-center justify-center p-6 text-center text-white">
                {isPlayingVideo && activeVideo ? (
                  <div className="space-y-3 max-w-md">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{`Đang phát bài giảng • ${activeVideo.teacherName}`}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold">{selectedLesson.title}</h3>
                    <p className="text-sm text-slate-200 leading-relaxed">{selectedLesson.summaryCards[0]?.content}</p>
                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsPlayingVideo(false)}
                        className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold"
                      >
                        Tạm dừng
                      </button>
                      <button
                        type="button"
                        onClick={() => markLessonDone(selectedLesson.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold flex items-center space-x-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đánh dấu đã học xong</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setIsPlayingVideo(true)}
                      className="w-16 h-16 mx-auto rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                    >
                      <Play className="w-7 h-7 fill-current ml-0.5" />
                    </button>
                    <p className="text-base font-extrabold">{activeVideo?.teacherName}</p>
                  </div>
                )}
              </div>
            )}

            {/* Content Tabs: Lộ trình từng bước | Tóm tắt | Hiện tượng | Bài tập chuẩn YCCĐ */}
            <div className="border-t border-slate-200">
              <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setActiveTab('steps')}
                  className={`py-3 px-2 text-xs font-extrabold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'steps'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <ListChecks className="w-4 h-4" />
                  <span>{isEn ? 'Step-by-Step' : 'Hướng dẫn từng bước'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('summary')}
                  className={`py-3 px-2 text-xs font-extrabold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'summary'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>{isEn ? 'Summary' : 'Tóm tắt SGK'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reactions')}
                  className={`py-3 px-2 text-xs font-extrabold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'reactions'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>{isEn ? 'Phenomena' : 'PTHH & Hiện tượng'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('exercises')}
                  className={`py-3 px-2 text-xs font-extrabold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'exercises'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>{isEn ? 'YCCĐ Quiz' : `Bài test (${selectedLesson.exercises.length})`}</span>
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {activeTab === 'steps' && (
                  <div className="space-y-3">
                    {effectiveStepGuides.map((st, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-gradient-to-br from-cyan-50/60 to-slate-50 border border-cyan-200/80 space-y-2 relative"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-cyan-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-900">{st.title}</h3>
                        </div>
                        <div className="text-xs text-slate-800 space-y-1.5 pl-8 leading-relaxed">
                          <p>
                            <strong className="text-cyan-800">👉 Thao tác thực hiện: </strong>
                            {st.instruction}
                          </p>
                          <p>
                            <strong className="text-amber-800">👀 Hiện tượng quan sát: </strong>
                            {st.observation}
                          </p>
                          <p className="p-2 rounded-xl bg-white border border-emerald-200 text-emerald-950 font-semibold">
                            💡 <strong>Chốt kiến thức:</strong> {st.takeaway}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'summary' && (
                  <div className="space-y-3">
                    {selectedLesson.summaryCards.map((card, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <h3 className="text-sm font-extrabold text-slate-900">{card.title}</h3>
                        {card.formula && (
                          <div className="px-3 py-2 rounded-xl bg-white border border-cyan-200 text-cyan-900 text-sm font-bold">
                            <ChemFormula formula={card.formula} />
                          </div>
                        )}
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{card.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'reactions' && (
                  <div className="space-y-3">
                    {selectedLesson.reactions.map((rx, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="text-sm font-bold text-slate-900 bg-white px-3 py-2 rounded-xl border border-slate-200">
                          <ChemFormula formula={rx.equation} />
                        </div>
                        <p className="text-sm text-slate-700">
                          <span className="font-bold text-slate-900">{isEn ? 'Observation: ' : 'Hiện tượng: '}</span>
                          {rx.phenomenon}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'exercises' && (
                  <div className="space-y-4">
                    {selectedLesson.exercises.map((ex, idx) => {
                      const userAns = answers[ex.id] || '';
                      const isChecked = !!checkedExercises[ex.id];
                      const isCorrect =
                        userAns.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase();

                      return (
                        <div key={ex.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-xs font-extrabold uppercase text-cyan-800 bg-cyan-50 px-2.5 py-0.5 rounded-md border border-cyan-200">
                              {isEn ? `Q${idx + 1}` : `Câu ${idx + 1}`} •{' '}
                              {ex.type === 'mcq'
                                ? 'Trắc nghiệm 4 lựa chọn'
                                : ex.type === 'true_false'
                                ? 'Đúng / Sai'
                                : 'Trả lời ngắn'}
                            </span>
                            {ex.source && (
                              <span className="text-[11px] font-semibold text-slate-500">
                                📚 {ex.source}
                              </span>
                            )}
                          </div>
                          {ex.yccd && (
                            <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
                              🎯 Yêu cầu cần đạt: {ex.yccd}
                            </div>
                          )}
                          <p className="text-sm font-bold text-slate-900 leading-snug">{ex.question}</p>

                          {ex.type === 'mcq' && ex.options ? (
                            <div className="space-y-2">
                              {ex.options.map((opt, oIdx) => {
                                const picked = userAns === opt;
                                const rightOpt = opt === ex.correctAnswer;
                                let cls = 'bg-white text-slate-800 border-slate-200 hover:border-cyan-500';
                                if (isChecked) {
                                  if (rightOpt) cls = 'bg-emerald-50 text-emerald-950 border-emerald-500 font-bold';
                                  else if (picked) cls = 'bg-rose-50 text-rose-900 border-rose-400';
                                } else if (picked) {
                                  cls = 'bg-cyan-50 text-cyan-950 border-cyan-500 font-bold';
                                }
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => {
                                      setAnswers((p) => ({ ...p, [ex.id]: opt }));
                                      setCheckedExercises((p) => ({ ...p, [ex.id]: false }));
                                    }}
                                    className={`w-full p-3 rounded-xl text-left text-xs sm:text-sm border transition-all flex items-start gap-2.5 ${cls}`}
                                  >
                                    <span className="font-mono font-black">{String.fromCharCode(65 + oIdx)}.</span>
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          ) : ex.type === 'true_false' ? (
                            <div className="flex gap-2">
                              {['Đúng', 'Sai'].map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    setAnswers((p) => ({ ...p, [ex.id]: opt }));
                                    setCheckedExercises((p) => ({ ...p, [ex.id]: false }));
                                  }}
                                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                                    userAns === opt
                                      ? 'bg-cyan-600 text-white border-cyan-600'
                                      : 'bg-white text-slate-800 border-slate-300 hover:border-cyan-500'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={userAns}
                              onChange={(e) => {
                                setAnswers((p) => ({ ...p, [ex.id]: e.target.value }));
                                setCheckedExercises((p) => ({ ...p, [ex.id]: false }));
                              }}
                              placeholder={isEn ? 'Type short answer...' : 'Nhập đáp án ngắn...'}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-cyan-600"
                            />
                          )}

                          <button
                            type="button"
                            disabled={!userAns}
                            onClick={() => {
                              setCheckedExercises((p) => ({ ...p, [ex.id]: true }));
                              if (isCorrect) markLessonDone(selectedLesson.id);
                            }}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold"
                          >
                            {isEn ? 'Check Answer' : 'Kiểm tra đáp án'}
                          </button>

                          {isChecked && (
                            <div
                              className={`p-3 rounded-xl text-xs font-medium border flex items-start space-x-2 ${
                                isCorrect
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                  : 'bg-rose-50 border-rose-200 text-rose-900'
                              }`}
                            >
                              {isCorrect ? (
                                <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                              ) : (
                                <X className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                              )}
                              <div>
                                <div className="font-bold">
                                  {isCorrect
                                    ? isEn
                                      ? 'Correct!'
                                      : 'Chính xác!'
                                    : isEn
                                    ? `Incorrect. Answer: ${ex.correctAnswer}`
                                    : `Chưa đúng. Đáp án đúng: ${ex.correctAnswer}`}
                                </div>
                                <div className="mt-0.5 leading-relaxed">{ex.explanation}</div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CỘT PHẢI: Kết nối thực hành Lab 3D & Chuyển nhanh Bài 16 <-> Bài 17 */}
        {!isTheaterWide && (
        <aside className="lg:col-span-3 xl:col-span-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
          {selectedLesson.interactiveSimId && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="text-xs font-black uppercase text-amber-900">Chuyển nhanh Chương IV (KHTN 6)</div>
              <div className="space-y-1.5">
                {allLessons
                  .filter((l) => l.interactiveSimId)
                  .map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setSelectedLesson(l)}
                      className={`w-full px-3 py-2 rounded-xl text-left text-xs font-extrabold transition-all ${
                        selectedLesson.id === l.id
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'bg-white hover:bg-amber-100/60 text-amber-950 border border-amber-200'
                      }`}
                    >
                      {l.title}
                    </button>
                  ))}
              </div>
            </div>
          )}

          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2">
            {isEn ? 'Linked 3D Experiments' : 'Kết Nối Thực Hành 3D'}
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed">
            {isEn
              ? 'Launch related experiments directly in the 3D Lab — glassware and reagents will auto-load for this lesson.'
              : 'Mở trực tiếp thí nghiệm liên quan trong Phòng Lab 3D — hệ thống sẽ tự động nạp sẵn hóa chất và dụng cụ của bài học này.'}
          </p>

          <div className="space-y-3">
            {selectedLesson.relatedLab3DIds.map((lab) => (
              <div
                key={lab.presetId}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-50 to-indigo-50/50 border border-cyan-200 space-y-2.5"
              >
                <div className="text-sm font-extrabold text-slate-900">{lab.title}</div>
                <p className="text-xs text-slate-700 leading-relaxed">{lab.description}</p>
                <button
                  type="button"
                  onClick={() => handleOpenInLab3D(lab.presetId)}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white text-xs font-extrabold flex items-center justify-center space-x-1.5 shadow-sm transition-all"
                >
                  <span>{isEn ? 'Open in 3D Lab' : 'Mở trong Phòng Lab 3D'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => markLessonDone(selectedLesson.id)}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center space-x-1.5 transition-colors ${
              completedLessons.includes(selectedLesson.id)
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {completedLessons.includes(selectedLesson.id)
                ? isEn
                  ? 'Lesson Completed'
                  : 'Đã hoàn thành bài học (+30 XP)'
                : isEn
                ? 'Mark Complete'
                : 'Đánh dấu hoàn thành'}
            </span>
          </button>
        </aside>
        )}
      </div>
    </div>
  );
};
