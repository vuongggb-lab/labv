// src/pages/AuthPage.tsx
import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  UserCheck,
  UserPlus,
  LogIn,
  Shield,
  GraduationCap,
  Users,
  AlertCircle,
  CheckCircle2,
  LogOut,
  FlaskConical,
  Award,
  Activity,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

export const AuthPage: React.FC<{ defaultMode?: 'login' | 'register'; stayOnCurrentRoute?: boolean }> = ({
  defaultMode,
  stayOnCurrentRoute = false,
}) => {
  const { user, login, register, logout, isAdmin } = useAuth();
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = defaultMode || (searchParams.get('tab') === 'login' ? 'login' : 'register');

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [grade, setGrade] = useState('10');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(username, password);
        if (!stayOnCurrentRoute) {
          if (loggedUser.role === 'admin') navigate('/admin/logs');
          else if (loggedUser.role === 'teacher') navigate('/teacher');
          else navigate('/');
        }
      } else {
        const newUser = await register({ username, password, fullName, email, role, grade });
        if (!stayOnCurrentRoute) {
          if (newUser.role === 'teacher') navigate('/teacher');
          else navigate('/');
        }
      }
    } catch (err: any) {
      setError(err?.message || (isEn ? 'An error occurred, please try again.' : 'Có lỗi xảy ra, vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700 font-black text-xl">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{user.fullName}</h1>
                <p className="text-sm text-slate-700 font-medium">
                  @{user.username} •{' '}
                  <span className="font-bold text-cyan-700">
                    {user.role === 'admin'
                      ? (isEn ? 'Administrator' : 'Quản trị viên')
                      : user.role === 'teacher'
                      ? (isEn ? 'Teacher' : 'Giáo viên')
                      : (isEn ? `Student${user.grade ? ` (Grade ${user.grade})` : ''}` : `Học sinh${user.grade ? ` (Lớp ${user.grade})` : ''}`)}
                  </span>
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-sm flex items-center justify-center space-x-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{isEn ? 'Sign Out' : 'Đăng xuất'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center space-x-2 text-slate-700 text-xs font-bold mb-1">
                <FlaskConical className="w-4 h-4 text-cyan-600" />
                <span>{isEn ? 'Lab Sessions' : 'Lượt thực hành Lab'}</span>
              </div>
              <div className="text-2xl font-black text-slate-900">{user.stats?.labRunsCount || 0}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center space-x-2 text-slate-700 text-xs font-bold mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{isEn ? 'Questions Answered' : 'Câu hỏi đã trả lời'}</span>
              </div>
              <div className="text-2xl font-black text-slate-900">
                {user.stats?.correctAnswersCount || 0}/{user.stats?.totalQuestionsAnswered || 0}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center space-x-2 text-slate-700 text-xs font-bold mb-1">
                <Award className="w-4 h-4 text-amber-600" />
                <span>{isEn ? 'Experience Points (XP)' : 'Điểm kinh nghiệm (XP)'}</span>
              </div>
              <div className="text-2xl font-black text-slate-900">{user.stats?.xp || 0}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/teacher"
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm flex items-center space-x-2"
            >
              <Users className="w-4 h-4" />
              <span>{user.role === 'teacher' ? (isEn ? 'Manage Classrooms & Materials' : 'Quản lý Lớp học & Học liệu') : (isEn ? 'My Classrooms' : 'Lớp học của tôi')}</span>
            </Link>
            {isAdmin && (
              <Link
                to="/admin/logs"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center space-x-2"
              >
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>{isEn ? 'View Access Logs (Admin)' : 'Xem Nhật ký truy cập (Admin)'}</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y">
      <div className="max-w-lg mx-auto px-4 sm:px-6 pt-5 sm:pt-12 pb-24 sm:pb-14">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-lg space-y-5 sm:space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
            {mode === 'login' ? <LogIn className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            {mode === 'login' ? (isEn ? 'Sign In to LabVerse' : 'Đăng nhập LabVerse') : (isEn ? 'Create New Account' : 'Đăng ký tài khoản mới')}
          </h1>
          <p className="text-sm text-slate-700">
            {mode === 'login'
              ? (isEn ? 'Save lab progress, join classrooms, and sync real results.' : 'Lưu tiến độ thí nghiệm, tham gia lớp học và đồng bộ kết quả thực tế.')
              : (isEn ? 'Create a Student or Teacher account for full access.' : 'Tạo tài khoản Học sinh hoặc Giáo viên để sử dụng đầy đủ tính năng.')}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isEn ? 'Sign In' : 'Đăng nhập'}
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isEn ? 'Sign Up' : 'Đăng ký tài khoản'}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">{isEn ? 'Your Role' : 'Vai trò của bạn'}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`p-3 rounded-2xl border text-sm font-bold flex items-center justify-center space-x-2 transition-all ${
                      role === 'student'
                        ? 'bg-cyan-50 border-cyan-500 text-cyan-900 ring-2 ring-cyan-500/20'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>{isEn ? 'Student' : 'Học sinh'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`p-3 rounded-2xl border text-sm font-bold flex items-center justify-center space-x-2 transition-all ${
                      role === 'teacher'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-2 ring-indigo-500/20'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{isEn ? 'Teacher' : 'Giáo viên'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">{isEn ? 'Full Name' : 'Họ và tên'}</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isEn ? 'e.g., Alex Morgan' : 'Ví dụ: Nguyễn Văn An'}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">{isEn ? 'Personal Email (optional)' : 'Email cá nhân (tùy chọn)'}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'you@gmail.com (optional)' : 'tenban@gmail.com (không bắt buộc)'}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-cyan-600"
                  />
                  <p className="text-[11px] text-slate-600 mt-1">
                    {isEn ? 'No school email required — use any email or leave blank.' : 'Không cần email trường, dùng email bất kỳ hoặc bỏ trống.'}
                  </p>
                </div>
                {role === 'student' && (
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">{isEn ? 'Grade / Level' : 'Khối lớp / Trình độ'}</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm bg-white focus:outline-none focus:border-cyan-600"
                    >
                      <option value="6">{isEn ? 'Grade 6 (Natural Science)' : 'Lớp 6 (KHTN)'}</option>
                      <option value="7">{isEn ? 'Grade 7 (Natural Science)' : 'Lớp 7 (KHTN)'}</option>
                      <option value="8">{isEn ? 'Grade 8 (Natural Science)' : 'Lớp 8 (KHTN)'}</option>
                      <option value="9">{isEn ? 'Grade 9 (Natural Science)' : 'Lớp 9 (KHTN)'}</option>
                      <option value="10">{isEn ? 'Grade 10 (Chemistry)' : 'Lớp 10 (Hóa học)'}</option>
                      <option value="11">{isEn ? 'Grade 11 (Chemistry)' : 'Lớp 11 (Hóa học)'}</option>
                      <option value="12">{isEn ? 'Grade 12 (Chemistry)' : 'Lớp 12 (Hóa học)'}</option>
                      <option value="Đại học">{isEn ? 'University (Chemistry / STEM)' : 'Đại học (Hóa học / KHTN)'}</option>
                    </select>
                  </div>
                )}
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1">{isEn ? 'Username or Email' : 'Tên đăng nhập'}</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={isEn ? 'Lowercase letters, numbers (min 3 chars)' : 'Chữ thường, số (tối thiểu 3 ký tự)'}
              autoComplete="username"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1">{isEn ? 'Password' : 'Mật khẩu'}</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEn ? 'At least 6 characters' : 'Tối thiểu 6 ký tự'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
          >
            {submitting
              ? (isEn ? 'Processing...' : 'Đang xử lý...')
              : mode === 'login'
              ? (isEn ? 'Sign In Now' : 'Đăng nhập ngay')
              : (isEn ? 'Create Account' : 'Tạo tài khoản')}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 flex items-center justify-center space-x-1.5">
          <Shield className="w-3.5 h-3.5 text-cyan-600" />
          <span>{isEn ? 'Passwords are encrypted securely on the server.' : 'Mật khẩu được mã hóa an toàn trên máy chủ.'}</span>
        </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
