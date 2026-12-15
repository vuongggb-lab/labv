// src/pages/AdminLogPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Activity,
  RefreshCw,
  Search,
  Download,
  Users,
  Clock,
  LogIn,
  LogOut,
  UserPlus,
  Eye,
  FlaskConical,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient, AccessLogEntry, AuthUser } from '../services/api';

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  LOGIN: { label: 'Đăng nhập', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  LOGOUT: { label: 'Đăng xuất', color: 'bg-slate-100 text-slate-800 border-slate-300' },
  REGISTER: { label: 'Đăng ký mới', color: 'bg-cyan-100 text-cyan-800 border-cyan-300' },
  LOGIN_FAILED: { label: 'Đăng nhập lỗi', color: 'bg-rose-100 text-rose-800 border-rose-300' },
  PAGE_VIEW: { label: 'Truy cập trang', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  LAB_EXPERIMENT: { label: 'Thực hành Lab', color: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
  CLASS_ACTION: { label: 'Lớp học', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  QUIZ_SUBMIT: { label: 'Nộp bài', color: 'bg-purple-100 text-purple-800 border-purple-300' },
};

export const AdminLogPage: React.FC = () => {
  const { user, isAdmin, isLoading } = useAuth();
  const [logs, setLogs] = useState<AccessLogEntry[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [error, setError] = useState('');
  const [fetching, setFetching] = useState(false);

  const fetchLogs = useCallback(async () => {
    if (!isAdmin) return;
    setFetching(true);
    setError('');
    try {
      const [logsRes, usersRes] = await Promise.all([
        apiClient.getAdminLogs({ action: actionFilter, search, limit: 300 }),
        apiClient.getAdminUsers(),
      ]);
      setLogs(logsRes.logs);
      setTotalLogs(logsRes.totalLogs);
      setUsers(usersRes.users);
      setLastUpdated(new Date().toLocaleTimeString('vi-VN'));
    } catch (err: any) {
      setError(err?.message || 'Không thể tải nhật ký.');
    } finally {
      setFetching(false);
    }
  }, [isAdmin, actionFilter, search]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    if (!isAdmin || !autoRefresh) return;
    const timer = setInterval(fetchLogs, 5000);
    return () => clearInterval(timer);
  }, [isAdmin, autoRefresh, fetchLogs]);

  const handleExportCsv = () => {
    const header = ['Thời gian', 'Tên đăng nhập', 'Họ tên', 'Vai trò', 'Hành động', 'Chi tiết', 'Trang', 'IP'];
    const rows = logs.map((l) => [
      new Date(l.timestamp).toLocaleString('vi-VN'),
      l.username,
      l.fullName,
      l.role,
      l.action,
      `"${(l.detail || '').replace(/"/g, '""')}"`,
      l.page,
      l.ip,
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `labverse-nhat-ky-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-700 font-semibold">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">Khu vực riêng tư của Quản trị viên</h1>
          <p className="text-sm text-slate-700 leading-relaxed">
            Nhật ký ra/vào hệ thống chỉ dành riêng cho tài khoản Quản trị viên (Admin). Học sinh và giáo viên khác không thể xem dữ liệu này.
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800"
          >
            Đăng nhập tài khoản Quản trị
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <Activity className="w-3.5 h-3.5" />
            <span>Chỉ dành riêng cho Quản trị viên • Cập nhật thời gian thực</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            Nhật Ký Ra / Vào Hệ Thống
          </h1>
          <p className="text-sm text-slate-700 mt-1">
            Theo dõi toàn bộ lượt đăng nhập, đăng xuất, đăng ký và thao tác người dùng theo thời gian thực.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded text-cyan-600"
            />
            <span>Tự động cập nhật (5s)</span>
          </label>
          <button
            onClick={fetchLogs}
            disabled={fetching}
            className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${fetching ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
            <Users className="w-4 h-4 text-cyan-600" />
            <span>Tài khoản đã đăng ký</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{users.length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
            <Activity className="w-4 h-4 text-emerald-600" />
            <span>Tổng sự kiện ghi nhận</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalLogs}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
            <LogIn className="w-4 h-4 text-blue-600" />
            <span>Lượt đăng nhập</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {logs.filter((l) => l.action === 'LOGIN').length}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Cập nhật lúc</span>
          </div>
          <div className="text-lg font-black text-slate-900 mt-1">{lastUpdated || '—'}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên đăng nhập, họ tên, trang hoặc chi tiết..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:border-cyan-600"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 bg-white focus:outline-none focus:border-cyan-600"
        >
          <option value="ALL">Tất cả hoạt động</option>
          <option value="LOGIN">Đăng nhập</option>
          <option value="LOGOUT">Đăng xuất</option>
          <option value="REGISTER">Đăng ký mới</option>
          <option value="LOGIN_FAILED">Đăng nhập thất bại</option>
          <option value="PAGE_VIEW">Truy cập trang</option>
          <option value="LAB_EXPERIMENT">Thực hành Lab</option>
          <option value="CLASS_ACTION">Tương tác lớp học</option>
          <option value="QUIZ_SUBMIT">Nộp bài</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase">
              <tr>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-4 py-3">Hành động</th>
                <th className="px-4 py-3">Chi tiết</th>
                <th className="px-4 py-3">Trang</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-600 font-medium">
                    Chưa có nhật ký nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const badge = ACTION_LABELS[log.action] || {
                    label: log.action,
                    color: 'bg-slate-100 text-slate-800 border-slate-300',
                  };
                  return (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-700">
                        {new Date(log.timestamp).toLocaleString('vi-VN')}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{log.fullName}</div>
                        <div className="text-xs text-slate-600">@{log.username} ({log.role})</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-800 max-w-xs truncate" title={log.detail}>
                        {log.detail || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-700">
                        {log.page || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-600">
                        {log.ip}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Users Table */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">Danh sách tài khoản đã đăng ký</h2>
          <span className="text-xs font-bold text-slate-600">{users.length} tài khoản</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase">
              <tr>
                <th className="px-4 py-3">Họ tên</th>
                <th className="px-4 py-3">Tên đăng nhập</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Hoạt động gần nhất</th>
                <th className="px-4 py-3">Lượt Lab / XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">@{u.username}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300">
                      {u.role === 'admin' ? 'Quản trị' : u.role === 'teacher' ? 'Giáo viên' : `Học sinh${u.grade ? ` (${u.grade})` : ''}`}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleString('vi-VN') : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-slate-800">
                    {u.stats?.labRunsCount || 0} lượt / {u.stats?.xp || 0} XP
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

export default AdminLogPage;
