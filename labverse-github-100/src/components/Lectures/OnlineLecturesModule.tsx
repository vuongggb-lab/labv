// src/components/Lectures/OnlineLecturesModule.tsx
// Phân khu 1: Hệ thống Bài giảng Online chuẩn GDPT 2018 (Bố cục 3 cột + Responsive Mobile)
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  CheckCircle2,
  Play,
  ChevronRight,
  ChevronDown,
  FlaskConical,
  Video,
  FileText,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import { LECTURES_TREE, LectureLesson } from '../../data/lecturesDB';
import { ChemFormula } from '../common/ChemFormula';
import { useLab3DStore } from '../../store/lab3DStore';
import { useAuth } from '../../contexts/AuthContext';

export const OnlineLecturesModule: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const navigate = useNavigate();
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

  const [selectedLesson, setSelectedLesson] = useState<LectureLesson>(allLessons[0]);
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'summary' | 'reactions' | 'exercises'>('summary');
  const [openGrades, setOpenGrades] = useState<Record<string, boolean>>({ khtn8: true, hoa10: true });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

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

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Progress Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-cyan-800 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-200">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isEn ? 'Online Lectures System • GDPT 2018 Standard' : 'Hệ thống Bài giảng Online • Chuẩn GDPT 2018'}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
            {isEn ? 'Interactive Chemistry Lectures & Learning Hub' : 'Học Liệu & Bài Giảng Hóa Học Tương Tác'}
          </h1>
        </div>
        <div className="w-full sm:w-64 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>{isEn ? 'Completion Progress' : 'Tiến độ hoàn thành'}</span>
            <span className="text-cyan-700">{completedLessons.length}/{allLessons.length} {isEn ? 'lessons' : 'bài'} ({progressPercent}%)</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3-Column LMS Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* CỘT TRÁI: Cây chương trình (Curriculum Tree) */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 lg:max-h-[82vh] lg:overflow-y-auto">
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
                        <span>{grade.label}</span>
                        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-600" /> : <ChevronRight className="w-4 h-4 text-slate-600" />}
                      </button>
                      {isOpen && (
                        <div className="p-2 space-y-2 bg-white">
                          {grade.chapters.map((chap) => (
                            <div key={chap.id} className="space-y-1">
                              <div className="text-[11px] font-bold text-slate-600 px-1.5">
                                {chap.title}
                              </div>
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
                                        ? 'bg-cyan-600 text-white shadow-sm'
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

        {/* CỘT GIỮA: Trình phát Video + Tabs nội dung */}
        <section className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Teacher Video Selector */}
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <Video className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="text-sm font-bold truncate">{selectedLesson.title}</span>
              </div>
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
            </div>

            {/* Interactive Video Player Frame */}
            <div className="aspect-video bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 relative flex flex-col items-center justify-center p-6 text-center text-white">
              {selectedLesson.videos.length === 0 ? (
                <div className="space-y-3 max-w-md">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
                    <Video className="w-7 h-7" />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold">{isEn ? 'No Video Lecture Yet' : 'Chưa có video bài giảng'}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {isEn
                      ? 'This video slot is awaiting instructor upload. Meanwhile, explore Summary Cards, Reactions & Quick Exercises below or launch the 3D Lab.'
                      : 'Khung trình phát đang chờ video bài giảng thật từ giảng viên tải lên. Trong lúc chờ, bạn có thể học qua Tóm tắt, PTHH và Bài tập nhanh bên dưới hoặc mở Phòng Lab 3D.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => markLessonDone(selectedLesson.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold inline-flex items-center space-x-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isEn ? 'Mark as Completed' : 'Đánh dấu đã học xong'}</span>
                  </button>
                </div>
              ) : isPlayingVideo && activeVideo ? (
                <div className="space-y-3 max-w-md">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isEn ? `Playing Lecture • ${activeVideo.teacherName}` : `Đang phát bài giảng • ${activeVideo.teacherName}`}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold">{selectedLesson.title}</h3>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {selectedLesson.summaryCards[0]?.content}
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsPlayingVideo(false)}
                      className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold"
                    >
                      {isEn ? 'Pause' : 'Tạm dừng'}
                    </button>
                    <button
                      type="button"
                      onClick={() => markLessonDone(selectedLesson.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold flex items-center space-x-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isEn ? 'Mark as Completed' : 'Đánh dấu đã học xong'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setIsPlayingVideo(true)}
                    className="w-16 h-16 mx-auto rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                    aria-label={isEn ? 'Play lecture' : 'Phát bài giảng'}
                  >
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </button>
                  <div>
                    <p className="text-base font-extrabold">{activeVideo?.teacherName}</p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {isEn ? `Style: ${activeVideo?.style} • Duration: ${activeVideo?.duration}` : `Phong cách: ${activeVideo?.style} • Thời lượng: ${activeVideo?.duration}`}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Content Tabs */}
            <div className="border-t border-slate-200">
              <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setActiveTab('summary')}
                  className={`py-3 px-2 text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'summary'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>{isEn ? 'Summary' : 'Tóm tắt'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reactions')}
                  className={`py-3 px-2 text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'reactions'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>{isEn ? 'Equations & Phenomena' : 'PTHH & Hiện tượng'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('exercises')}
                  className={`py-3 px-2 text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                    activeTab === 'exercises'
                      ? 'border-cyan-600 text-cyan-800 bg-white'
                      : 'border-transparent text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{isEn ? 'Quick Exercises' : 'Bài tập nhanh'}</span>
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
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
                        <p className="text-sm text-slate-700 leading-relaxed">{card.content}</p>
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
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold uppercase text-cyan-800 bg-cyan-50 px-2.5 py-0.5 rounded-md border border-cyan-200">
                              {isEn ? `Q${idx + 1}` : `Câu ${idx + 1}`} • {ex.type === 'true_false' ? (isEn ? 'True / False' : 'Đúng / Sai') : (isEn ? 'Short Answer' : 'Trả lời ngắn')}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900">{ex.question}</p>

                          {ex.type === 'true_false' ? (
                            <div className="flex gap-2">
                              {['Đúng', 'Sai'].map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setAnswers((p) => ({ ...p, [ex.id]: opt }))}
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
                              onChange={(e) => setAnswers((p) => ({ ...p, [ex.id]: e.target.value }))}
                              placeholder={isEn ? 'Type short answer...' : 'Nhập đáp án ngắn...'}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-cyan-600"
                            />
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setCheckedExercises((p) => ({ ...p, [ex.id]: true }));
                              if (isCorrect) markLessonDone(selectedLesson.id);
                            }}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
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
                              {isCorrect ? <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" /> : <X className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />}
                              <div>
                                <div className="font-bold">
                                  {isCorrect
                                    ? (isEn ? 'Correct!' : 'Chính xác!')
                                    : (isEn ? `Incorrect. Answer: ${ex.correctAnswer}` : `Chưa đúng. Đáp án đúng: ${ex.correctAnswer}`)}
                                </div>
                                <div className="mt-0.5">{ex.explanation}</div>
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

        {/* CỘT PHẢI: Kết nối thực hành Lab 3D */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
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
                ? (isEn ? 'Lesson Completed' : 'Đã hoàn thành bài học')
                : (isEn ? 'Mark Complete' : 'Đánh dấu hoàn thành')}
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
};
