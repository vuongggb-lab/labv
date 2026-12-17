// src/pages/TeacherPage.tsx
// Quản lý Lớp học & Học liệu số thực tế giữa Giáo viên và Học sinh (Zero mock/fabricated data)
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Users,
  Plus,
  BookOpen,
  FileText,
  CheckCircle2,
  GraduationCap,
  Send,
  KeyRound,
  AlertCircle,
  ClipboardList,
  RefreshCw,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient, ClassroomItem } from '../services/api';

export const TeacherPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { user, isTeacher, isAdmin, isLoading: authLoading } = useAuth();
  const [classes, setClasses] = useState<ClassroomItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Teacher: Create Class
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('10');
  const [newClassDesc, setNewClassDesc] = useState('');

  // Student: Join Class
  const [inviteCode, setInviteCode] = useState('');

  // Teacher: Add Material
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState<'document' | 'experiment' | 'video' | 'exercise'>('document');
  const [matContent, setMatContent] = useState('');

  // Teacher: Add Assignment
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgDue, setAsgDue] = useState('');

  // Student: Submit Assignment
  const [answerMap, setAnswerMap] = useState<Record<string, string>>({});

  // Teacher: Grade Submission
  const [gradeMap, setGradeMap] = useState<Record<string, { score: string; feedback: string }>>({});

  const loadClasses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.getClasses();
      setClasses(res.classes);
      if (res.classes.length > 0 && !res.classes.some((c) => c.id === selectedClassId)) {
        setSelectedClassId(res.classes[0].id);
      }
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách lớp học.');
    } finally {
      setLoading(false);
    }
  }, [user, selectedClassId]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0] || null;
  const canManage = isTeacher || isAdmin;

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const res = await apiClient.createClass({
        name: newClassName,
        grade: newClassGrade,
        description: newClassDesc,
      });
      setNewClassName('');
      setNewClassDesc('');
      setNotice(`Đã tạo lớp "${res.classItem.name}" với mã mời: ${res.classItem.inviteCode}`);
      await loadClasses();
      setSelectedClassId(res.classItem.id);
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo lớp học.');
    }
  };

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const res = await apiClient.joinClass(inviteCode);
      setInviteCode('');
      setNotice(`Đã tham gia lớp "${res.classItem.name}" thành công!`);
      await loadClasses();
      setSelectedClassId(res.classItem.id);
    } catch (err: any) {
      setError(err?.message || 'Mã lớp không hợp lệ.');
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass) return;
    setError('');
    try {
      await apiClient.addMaterial(selectedClass.id, {
        title: matTitle,
        type: matType,
        content: matContent,
      });
      setMatTitle('');
      setMatContent('');
      setNotice('Đã đăng học liệu mới lên lớp.');
      await loadClasses();
    } catch (err: any) {
      setError(err?.message || 'Không thể đăng học liệu.');
    }
  };

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass) return;
    setError('');
    try {
      await apiClient.addAssignment(selectedClass.id, {
        title: asgTitle,
        description: asgDesc,
        dueDate: asgDue,
      });
      setAsgTitle('');
      setAsgDesc('');
      setAsgDue('');
      setNotice('Đã giao bài tập mới cho học sinh.');
      await loadClasses();
    } catch (err: any) {
      setError(err?.message || 'Không thể giao bài tập.');
    }
  };

  const handleSubmitAssignment = async (assignmentId: string) => {
    const text = (answerMap[assignmentId] || '').trim();
    if (!text) return;
    setError('');
    try {
      await apiClient.submitAssignment(assignmentId, text);
      setNotice('Đã nộp bài thành công!');
      await loadClasses();
    } catch (err: any) {
      setError(err?.message || 'Không thể nộp bài.');
    }
  };

  const handleGrade = async (submissionId: string) => {
    const g = gradeMap[submissionId];
    if (!g || g.score === '') return;
    setError('');
    try {
      await apiClient.gradeSubmission(submissionId, Number(g.score), g.feedback || '');
      setNotice('Đã lưu điểm và nhận xét.');
      await loadClasses();
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu điểm.');
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-700 font-semibold">
        {isEn ? 'Loading account...' : 'Đang tải thông tin tài khoản...'}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
            <Users className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            {isEn ? 'Classroom & Digital Materials Hub' : 'Quản Lý Lớp Học & Học Liệu Số'}
          </h1>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isEn
              ? '100% real-data classroom workspace connecting Teachers and Students. Please sign in or create a Teacher / Student account to create classes or join via invite code.'
              : 'Hệ thống lớp học sử dụng dữ liệu thật 100% giữa Giáo viên và Học sinh. Vui lòng đăng nhập hoặc đăng ký tài khoản Giáo viên / Học sinh để tạo lớp hoặc tham gia lớp bằng mã mời.'}
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-sm"
          >
            <LogIn className="w-4 h-4" />
            <span>{isEn ? 'Sign In / Sign Up Now' : 'Đăng nhập / Đăng ký ngay'}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-cyan-800 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-200">
            <GraduationCap className="w-4 h-4" />
            <span>
              {canManage
                ? (isEn ? 'Teacher Workspace (Live Data)' : 'Không gian Giáo viên (Dữ liệu thật)')
                : (isEn ? 'Student Classrooms (Live Data)' : 'Lớp học của Học sinh (Dữ liệu thật)')}
            </span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {isEn ? 'Classroom & Digital Materials' : 'Quản Lý Lớp Học & Học Liệu Số'}
          </h1>
          <p className="text-sm text-slate-700 mt-1">
            {isEn ? 'Welcome,' : 'Xin chào'} <span className="font-bold text-slate-900">{user.fullName}</span> (@{user.username})
          </p>
        </div>

        <button
          type="button"
          onClick={loadClasses}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center space-x-1.5 shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{isEn ? 'Refresh Data' : 'Cập nhật dữ liệu'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      {/* Top Action Form: Teacher Create Class OR Student Join Class */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-5">
          {canManage ? (
            <form
              onSubmit={handleCreateClass}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
            >
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <Plus className="w-4 h-4 text-cyan-600" />
                <span>{isEn ? 'Create New Class' : 'Tạo lớp học mới'}</span>
              </h2>
              <input
                type="text"
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder={isEn ? 'Class name (e.g. Chemistry 11A1)' : 'Tên lớp (VD: Hóa 11A1 - THPT...)'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
              <select
                value={newClassGrade}
                onChange={(e) => setNewClassGrade(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
              >
                <option value="8">{isEn ? 'Grade 8 Science' : 'KHTN Lớp 8'}</option>
                <option value="9">{isEn ? 'Grade 9 Science' : 'KHTN Lớp 9'}</option>
                <option value="10">{isEn ? 'Grade 10 Chemistry' : 'Hóa học Lớp 10'}</option>
                <option value="11">{isEn ? 'Grade 11 Chemistry' : 'Hóa học Lớp 11'}</option>
                <option value="12">{isEn ? 'Grade 12 Chemistry' : 'Hóa học Lớp 12'}</option>
                <option value="Đại học">{isEn ? 'University Level' : 'Khối Đại học'}</option>
              </select>
              <input
                type="text"
                value={newClassDesc}
                onChange={(e) => setNewClassDesc(e.target.value)}
                placeholder={isEn ? 'Short description (optional)' : 'Mô tả ngắn (tùy chọn)'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm"
              >
                {isEn ? 'Create Class & Get Invite Code' : 'Tạo lớp & Lấy mã mời'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleJoinClass}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
            >
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <KeyRound className="w-4 h-4 text-cyan-600" />
                <span>{isEn ? 'Join Class with Invite Code' : 'Tham gia lớp bằng mã mời'}</span>
              </h2>
              <input
                type="text"
                required
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder={isEn ? 'Enter class code (e.g. LV4X9A)' : 'Nhập mã lớp (VD: LV4X9A)'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono uppercase text-slate-900"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm"
              >
                {isEn ? 'Join Classroom' : 'Tham gia lớp học'}
              </button>
            </form>
          )}

          {/* Class List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
            <h3 className="text-xs font-extrabold uppercase text-slate-700 px-1">
              {isEn ? `Classrooms (${classes.length})` : `Danh sách lớp (${classes.length})`}
            </h3>
            {classes.length === 0 ? (
              <p className="text-xs text-slate-600 px-1 py-3">
                {canManage
                  ? (isEn ? 'You have not created any classes yet.' : 'Bạn chưa tạo lớp nào. Hãy tạo lớp mới ở trên.')
                  : (isEn ? 'You have not joined any classes yet. Enter an invite code above.' : 'Bạn chưa tham gia lớp nào. Hãy nhập mã mời từ giáo viên.')}
              </p>
            ) : (
              classes.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selectedClass?.id === cls.id
                      ? 'bg-cyan-50 border-cyan-500 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-extrabold text-sm">{cls.name}</div>
                  <div className="text-xs text-slate-700 mt-0.5 flex items-center justify-between">
                    <span>Khối {cls.grade} • {cls.students.length} học sinh</span>
                    <span className="font-mono font-bold text-cyan-700">{cls.inviteCode}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Selected Class Workspace */}
        <div className="lg:col-span-8 space-y-6">
          {!selectedClass ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-600 text-sm">
              {isEn ? 'Select or create a classroom to view materials, assignments, and live progress.' : 'Chọn hoặc tạo một lớp học để xem học liệu, bài tập và tiến độ thực tế.'}
            </div>
          ) : (
            <>
              {/* Class Overview */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{selectedClass.name}</h2>
                  <p className="text-xs text-slate-700 mt-0.5">
                    {isEn ? 'Teacher:' : 'Giáo viên:'} <span className="font-bold">{selectedClass.teacherName}</span> • {isEn ? 'Enrolled:' : 'Sĩ số thực tế:'}{' '}
                    <span className="font-bold">{selectedClass.students.length}</span> {isEn ? 'students' : 'học sinh'}
                  </p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-cyan-50 border border-cyan-200 text-center">
                  <div className="text-[11px] font-bold text-cyan-800">{isEn ? 'Class Invite Code' : 'Mã mời vào lớp'}</div>
                  <div className="text-lg font-mono font-black text-cyan-900">{selectedClass.inviteCode}</div>
                </div>
              </div>

              {/* Teacher: Post Material + Assignment */}
              {canManage && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <form
                    onSubmit={handleAddMaterial}
                    className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
                  >
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
                      <BookOpen className="w-4 h-4 text-cyan-600" />
                      <span>{isEn ? 'Post Digital Material' : 'Đăng học liệu số'}</span>
                    </h3>
                    <input
                      type="text"
                      required
                      value={matTitle}
                      onChange={(e) => setMatTitle(e.target.value)}
                      placeholder={isEn ? 'Document / experiment title...' : 'Tiêu đề tài liệu / thí nghiệm...'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                    />
                    <select
                      value={matType}
                      onChange={(e) => setMatType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white"
                    >
                      <option value="document">{isEn ? 'Theory Document' : 'Tài liệu lý thuyết'}</option>
                      <option value="experiment">{isEn ? 'Lab Guide' : 'Hướng dẫn thí nghiệm'}</option>
                      <option value="video">{isEn ? 'Video Lecture' : 'Video bài giảng'}</option>
                      <option value="exercise">{isEn ? 'Worksheet' : 'Phiếu bài tập'}</option>
                    </select>
                    <textarea
                      rows={3}
                      value={matContent}
                      onChange={(e) => setMatContent(e.target.value)}
                      placeholder={isEn ? 'Guide notes, formulas, or resource link...' : 'Nội dung hướng dẫn, công thức hoặc link tài liệu...'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                      {isEn ? 'Publish Material' : 'Đăng học liệu'}
                    </button>
                  </form>

                  <form
                    onSubmit={handleAddAssignment}
                    className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
                  >
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
                      <ClipboardList className="w-4 h-4 text-indigo-600" />
                      <span>{isEn ? 'Assign Homework' : 'Giao bài tập cho học sinh'}</span>
                    </h3>
                    <input
                      type="text"
                      required
                      value={asgTitle}
                      onChange={(e) => setAsgTitle(e.target.value)}
                      placeholder={isEn ? 'Assignment title (e.g. Lab Equations)' : 'Tên bài tập (VD: Viết PTHH thực hành)'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                    />
                    <input
                      type="date"
                      value={asgDue}
                      onChange={(e) => setAsgDue(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                    />
                    <textarea
                      rows={3}
                      value={asgDesc}
                      onChange={(e) => setAsgDesc(e.target.value)}
                      placeholder={isEn ? 'Detailed instructions...' : 'Yêu cầu chi tiết bài làm...'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                    >
                      {isEn ? 'Assign Homework' : 'Giao bài tập'}
                    </button>
                  </form>
                </div>
              )}

              {/* Digital Materials List */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-cyan-600" />
                  <span>{isEn ? `Class Materials (${selectedClass.materials.length})` : `Học liệu số của lớp (${selectedClass.materials.length})`}</span>
                </h3>
                {selectedClass.materials.length === 0 ? (
                  <p className="text-xs text-slate-600">{isEn ? 'No materials posted in this class yet.' : 'Chưa có học liệu nào được đăng trong lớp này.'}</p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedClass.materials.map((m) => (
                      <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">{m.title}</span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-cyan-100 text-cyan-800">
                            {m.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 whitespace-pre-wrap">{m.content}</p>
                        <div className="text-[11px] text-slate-600">
                          Đăng bởi {m.authorName} • {new Date(m.createdAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Assignments & Real Submissions */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                  <ClipboardList className="w-4 h-4 text-indigo-600" />
                  <span>{isEn ? `Assignments & Submissions (${selectedClass.assignments.length})` : `Bài tập & Nộp bài (${selectedClass.assignments.length})`}</span>
                </h3>
                {selectedClass.assignments.length === 0 ? (
                  <p className="text-xs text-slate-600">{isEn ? 'No assignments posted yet.' : 'Chưa có bài tập nào được giao.'}</p>
                ) : (
                  <div className="space-y-4">
                    {selectedClass.assignments.map((asg) => {
                      const mySub = asg.submissions.find((s) => s.studentId === user.id);
                      return (
                        <div key={asg.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm font-extrabold text-slate-900">{asg.title}</div>
                            {asg.dueDate && (
                              <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-lg">
                                Hạn: {asg.dueDate}
                              </span>
                            )}
                          </div>
                          {asg.description && <p className="text-xs text-slate-700">{asg.description}</p>}

                          {/* Student Submission Box */}
                          {!canManage && (
                            <div className="space-y-2 pt-2 border-t border-slate-200">
                              <textarea
                                rows={2}
                                value={answerMap[asg.id] ?? mySub?.answerText ?? ''}
                                onChange={(e) => setAnswerMap((p) => ({ ...p, [asg.id]: e.target.value }))}
                                placeholder="Nhập câu trả lời hoặc kết quả thí nghiệm của em..."
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                              />
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSubmitAssignment(asg.id)}
                                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center space-x-1.5"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>{mySub ? 'Cập nhật bài nộp' : 'Nộp bài'}</span>
                                </button>
                                {mySub && (
                                  <span className="text-xs font-bold text-slate-800">
                                    {mySub.score !== null
                                      ? `Điểm: ${mySub.score}/10 ${mySub.teacherFeedback ? `• Nhận xét: ${mySub.teacherFeedback}` : ''}`
                                      : 'Đã nộp — Chờ giáo viên chấm'}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Teacher Grading View */}
                          {canManage && (
                            <div className="space-y-2 pt-2 border-t border-slate-200">
                              <div className="text-xs font-bold text-slate-700">
                                Bài đã nộp ({asg.submissions.length}):
                              </div>
                              {asg.submissions.length === 0 ? (
                                <p className="text-xs text-slate-600">Chưa có học sinh nào nộp bài.</p>
                              ) : (
                                asg.submissions.map((sub) => (
                                  <div key={sub.id} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                                    <div className="flex justify-between text-xs">
                                      <span className="font-bold text-slate-900">
                                        {sub.studentName} (@{sub.studentUsername})
                                      </span>
                                      <span className="text-slate-600">
                                        {new Date(sub.submittedAt).toLocaleString('vi-VN')}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-800 bg-slate-50 p-2 rounded-lg">
                                      {sub.answerText}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input
                                        type="number"
                                        min={0}
                                        max={10}
                                        step={0.5}
                                        placeholder="Điểm (0-10)"
                                        value={gradeMap[sub.id]?.score ?? (sub.score !== null ? String(sub.score) : '')}
                                        onChange={(e) =>
                                          setGradeMap((p) => ({
                                            ...p,
                                            [sub.id]: {
                                              score: e.target.value,
                                              feedback: p[sub.id]?.feedback ?? sub.teacherFeedback ?? '',
                                            },
                                          }))
                                        }
                                        className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Nhận xét của giáo viên..."
                                        value={gradeMap[sub.id]?.feedback ?? sub.teacherFeedback ?? ''}
                                        onChange={(e) =>
                                          setGradeMap((p) => ({
                                            ...p,
                                            [sub.id]: {
                                              score: p[sub.id]?.score ?? (sub.score !== null ? String(sub.score) : ''),
                                              feedback: e.target.value,
                                            },
                                          }))
                                        }
                                        className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleGrade(sub.id)}
                                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                                      >
                                        Lưu điểm
                                      </button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Real Students Roster */}
              {canManage && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {isEn ? `Enrolled Students (${selectedClass.students.length})` : `Danh sách học sinh thực tế (${selectedClass.students.length})`}
                  </h3>
                  {selectedClass.students.length === 0 ? (
                    <p className="text-xs text-slate-600">
                      {isEn ? 'No students enrolled yet. Share invite code ' : 'Chưa có học sinh nào tham gia lớp. Hãy chia sẻ mã mời '}
                      <span className="font-mono font-bold text-cyan-800">{selectedClass.inviteCode}</span>{' '}
                      {isEn ? 'with your students.' : 'cho học sinh.'}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 text-slate-700 font-bold uppercase">
                          <tr>
                            <th className="px-3 py-2">{isEn ? 'Student' : 'Học sinh'}</th>
                            <th className="px-3 py-2">{isEn ? 'Lab Runs' : 'Lượt Lab'}</th>
                            <th className="px-3 py-2">{isEn ? 'Submissions' : 'Bài đã nộp'}</th>
                            <th className="px-3 py-2">{isEn ? 'Avg Score' : 'Điểm TB'}</th>
                            <th className="px-3 py-2">{isEn ? 'Last Active' : 'Hoạt động cuối'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {selectedClass.students.map((st) => (
                            <tr key={st.id}>
                              <td className="px-3 py-2.5 font-bold text-slate-900">
                                {st.fullName} <span className="font-normal text-slate-600">(@{st.username})</span>
                              </td>
                              <td className="px-3 py-2.5 text-slate-800">{st.labRunsCount} lượt</td>
                              <td className="px-3 py-2.5 text-slate-800">{st.submissionsCount} bài</td>
                              <td className="px-3 py-2.5 font-bold text-cyan-800">
                                {st.averageScore !== null ? `${st.averageScore}/10` : 'Chưa chấm'}
                              </td>
                              <td className="px-3 py-2.5 text-slate-700">
                                {st.lastActiveAt ? new Date(st.lastActiveAt).toLocaleString('vi-VN') : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherPage;
