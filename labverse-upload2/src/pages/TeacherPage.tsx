// src/pages/TeacherPage.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Users, 
  Printer, 
  BarChart3, 
  CheckCircle2, 
  Bot, 
  GraduationCap,
  Sparkles,
  FlaskConical,
  BookOpen,
  ArrowUpRight,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { teacherMockClasses, ClassData } from '../data/teacherMock';

export const TeacherPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = (isEn ? 'en' : 'vi') as 'vi' | 'en';

  const [selectedClassId, setSelectedClassId] = useState<string>(teacherMockClasses[0].id);

  const selectedClass: ClassData = teacherMockClasses.find(c => c.id === selectedClassId) || teacherMockClasses[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Print Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isEn ? 'Teacher LMS Dashboard // GDPT 2018' : 'Bảng Điều Khiển Sư Phạm Số // LMS GDPT 2018'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 tracking-tight">
            {isEn ? 'Institutional ' : 'Quản Lý Lớp Học & '}<span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">{isEn ? 'Analytics' : 'Học Liệu Số'}</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            {isEn
              ? 'Real-time telemetry, student mastery analytics, AI pedagogical recommendations, and curriculum reporting.'
              : 'Theo dõi tiến độ thực hành, phân tích điểm rơi kiến thức học sinh và tự động tạo báo cáo chuyên môn theo phân phối chương trình.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          {/* Class Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-cyan-500 font-bold shadow-sm cursor-pointer"
            >
              {teacherMockClasses.map(c => (
                <option key={c.id} value={c.id} className="bg-white text-slate-800">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Export PDF / Print Button */}
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white flex items-center space-x-2 shadow-sm transition-all active:scale-95"
          >
            <Printer className="w-4 h-4 text-white" />
            <span>{isEn ? 'Export Certified PDF' : 'Xuất Báo Cáo Sở GD&ĐT'}</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Total Students */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2 relative overflow-hidden group hover:border-cyan-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>{isEn ? 'Total Students' : 'Tổng Số Học Sinh'}</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-200 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            156 <span className="text-xs font-normal text-slate-500">{isEn ? 'students' : 'học sinh'}</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-600 flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>100% tài khoản đã kích hoạt</span>
          </div>
        </div>

        {/* Card 2: Total Lab Runs */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2 relative overflow-hidden group hover:border-cyan-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>{isEn ? 'Total Lab Sessions' : 'Lượt Làm Thí Nghiệm'}</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
              <FlaskConical className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            847 <span className="text-xs font-normal text-slate-500">{isEn ? 'runs' : 'lượt'}</span>
          </div>
          <div className="text-[11px] font-semibold text-cyan-700 flex items-center space-x-1">
            <Activity className="w-3.5 h-3.5" />
            <span>Trung bình 5.4 lượt / học sinh</span>
          </div>
        </div>

        {/* Card 3: Avg Score */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2 relative overflow-hidden group hover:border-cyan-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>{isEn ? 'Average Assessment Score' : 'Điểm Trắc Nghiệm TB'}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-600">
            {selectedClass.averageQuizScore} <span className="text-xs font-normal text-slate-500">/ 10</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-600 flex items-center space-x-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+0.6 so với trung bình toàn khối</span>
          </div>
        </div>

        {/* Card 4: Active Classes */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2 relative overflow-hidden group hover:border-cyan-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>{isEn ? 'Active Classes' : 'Số Lớp Đang Quản Lý'}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            5 <span className="text-xs font-normal text-slate-500">{isEn ? 'classes' : 'lớp'}</span>
          </div>
          <div className="text-[11px] font-semibold text-indigo-600 flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>12 bộ đề thực hành được giao</span>
          </div>
        </div>

      </div>

      {/* AI Pedagogical Advice Box */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-50 via-blue-50/50 to-indigo-50 border border-cyan-200 space-y-3 shadow-sm relative overflow-hidden">
        <div className="flex items-center space-x-2 text-cyan-800 text-xs font-mono font-bold uppercase tracking-wider relative z-10">
          <Bot className="w-4 h-4 text-cyan-600" />
          <span>{isEn ? 'AI Pedagogical Insight & Intervention' : 'Khuyến Nghị Sư Phạm Từ Trí Tuệ Nhân Tạo (AI Pedagogical Insight)'}</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed font-medium relative z-10">
          {selectedClass.aiPedagogicalAdvice[currentLang]}
        </p>
      </div>

      {/* Error Breakdown Analytics Chart */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-800">
            <BarChart3 className="w-4 h-4 text-cyan-600" />
            <span>{isEn ? 'Topic Error Breakdown Analytics' : 'Biểu Đồ Tỉ Lệ Sai Theo Chuyên Đề & Nguy Cơ Mất Điểm'}</span>
          </div>
          <span className="text-xs text-rose-700 font-bold px-3 py-1 rounded-full bg-rose-50 border border-rose-200">
            Tỉ lệ sai cao = Trọng tâm ôn tập
          </span>
        </div>

        <div className="space-y-4">
          {selectedClass.errorBreakdown.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">
                  {currentLang === 'en' ? item.topicEn : item.topicVi}
                </span>
                <span className="font-mono font-bold text-rose-600">{item.errorRate}% sai</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-3 rounded-full bg-slate-100 border border-slate-200 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.errorRate > 50
                      ? 'bg-gradient-to-r from-rose-500 to-red-500'
                      : item.errorRate > 30
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                      : 'bg-gradient-to-r from-cyan-600 to-blue-600'
                  }`}
                  style={{ width: `${item.errorRate}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-500 italic">
                Lỗi thường gặp: {item.sampleMisconception}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Students Roster Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Danh Sách Học Sinh Tiêu Biểu ({selectedClass.students.length} học sinh)
          </h3>
          <span className="text-xs text-cyan-700 font-mono flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Dữ liệu thời gian thực</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase text-[10px]">
                <th className="py-3 px-3">Học Sinh</th>
                <th className="py-3 px-3">Lab Hoàn Thành</th>
                <th className="py-3 px-3">Điểm Trắc Nghiệm TB</th>
                <th className="py-3 px-3">Chuyên Đề Cần Cải Thiện</th>
                <th className="py-3 px-3">Hoạt Động Gần Nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {selectedClass.students.map(st => (
                <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900 flex items-center space-x-2.5">
                    <span className="text-base">{st.avatar}</span>
                    <span>{st.name}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200 font-mono font-bold">
                      {st.completedCount}/3 lab
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-amber-600">
                    {st.quizAverage} / 10
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-medium">
                    {st.weakestTopic === 'None' ? (
                      <span className="text-emerald-600 font-bold">Vững toàn bộ</span>
                    ) : (
                      <span className="text-rose-600">{st.weakestTopic}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-500 font-mono">
                    {st.lastActive}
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

