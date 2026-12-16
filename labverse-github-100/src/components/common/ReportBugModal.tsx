// src/components/common/ReportBugModal.tsx
// Hộp thoại Báo cáo lỗi (Bug Report) toàn trang: tự động đính kèm ngữ cảnh trang & phòng Lab 3D,
// gửi về backend (/api/reports) và tự lưu dự phòng localStorage nếu chạy offline
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bug,
  CheckCircle2,
  Copy,
  Check,
  Send,
  X,
  AlertCircle,
  FlaskConical,
  Monitor,
  Gauge,
  Lightbulb,
  Box,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  apiClient,
  BugReportCategory,
  BugReportSeverity,
} from '../../services/api';
import { useLab3DStore } from '../../store/lab3DStore';
import { sound } from '../../services/soundService';

export const OPEN_REPORT_MODAL_EVENT = 'labverse:open-report-modal';

export function openReportBugModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_REPORT_MODAL_EVENT));
  }
}

interface ReportBugModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LOCAL_REPORTS_KEY = 'labverse_local_bug_reports';

export const ReportBugModal: React.FC<ReportBugModalProps> = ({ isOpen, onClose }) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const location = useLocation();
  const { user } = useAuth();

  const [category, setCategory] = useState<BugReportCategory>('graphics_3d');
  const [severity, setSeverity] = useState<BugReportSeverity>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<{ code: string; offline?: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSubmittedTicket(null);
      setCopied(false);
      setContact((prev) => prev || user?.email || '');
      if (location.pathname === '/lab-3d') {
        setCategory('graphics_3d');
      } else {
        setCategory('ui_ux');
      }
    }
  }, [isOpen, user?.email, location.pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories: Array<{ id: BugReportCategory; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'graphics_3d', label: isEn ? '3D Graphics' : 'Đồ họa / 3D', icon: Box },
    { id: 'chemistry', label: isEn ? 'Chemistry / Reaction' : 'Phản ứng hóa học', icon: FlaskConical },
    { id: 'ui_ux', label: isEn ? 'UI / Controls' : 'Giao diện / Nút bấm', icon: Monitor },
    { id: 'performance', label: isEn ? 'Lag / Performance' : 'Giật lag / Hiệu năng', icon: Gauge },
    { id: 'suggestion', label: isEn ? 'Suggestion' : 'Góp ý cải tiến', icon: Lightbulb },
  ];

  const severities: Array<{ id: BugReportSeverity; label: string; activeCls: string }> = [
    { id: 'low', label: isEn ? 'Low' : 'Nhẹ', activeCls: 'bg-sky-500/20 border-sky-400 text-sky-200' },
    { id: 'medium', label: isEn ? 'Medium' : 'Trung bình', activeCls: 'bg-amber-500/20 border-amber-400 text-amber-200' },
    { id: 'high', label: isEn ? 'Critical' : 'Nghiêm trọng', activeCls: 'bg-rose-500/20 border-rose-400 text-rose-200' },
  ];

  const buildDiagnosticContext = () => {
    const parts: string[] = [
      `Viewport: ${window.innerWidth}x${window.innerHeight} (DPR ${window.devicePixelRatio || 1})`,
    ];
    if (location.pathname === '/lab-3d') {
      const lab = useLab3DStore.getState();
      const activeVessel = lab.vessels.find((v) => v.id === lab.selectedVesselId) || lab.vessels[0];
      parts.push(`Mode: ${lab.interactionMode}`);
      if (lab.interactionMode === 'guided') {
        parts.push(`Preset: ${lab.activePresetId} (step ${lab.guidedStepIndex + 1})`);
      }
      if (activeVessel) {
        const chems = activeVessel.contents.map((c) => c.chemId).join(', ') || 'empty';
        parts.push(`Vessel: ${activeVessel.kind} (${activeVessel.liquidVolumeMl}mL, ${activeVessel.temperature}°C, pH ${activeVessel.ph}) [${chems}]`);
      }
    }
    return parts.join(' | ');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle || !cleanDesc) {
      setErrorMsg(isEn ? 'Please enter both a summary title and bug description.' : 'Vui lòng nhập đầy đủ tiêu đề và mô tả chi tiết lỗi.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const contextStr = includeContext ? buildDiagnosticContext() : '';
    const pagePath = `${location.pathname}${location.search}`;

    try {
      const res = await apiClient.submitBugReport({
        category,
        severity,
        title: cleanTitle,
        description: cleanDesc,
        contact: contact.trim(),
        page: pagePath,
        context: contextStr,
      });
      sound.playSuccessChime();
      setSubmittedTicket({ code: res.report.ticketCode, offline: false });
      setTitle('');
      setDescription('');
    } catch {
      // Fallback lưu cục bộ nếu backend chưa chạy hoặc môi trường tĩnh
      const fallbackCode = `RPT-${Math.floor(1000 + Math.random() * 9000)}`;
      try {
        const existing = JSON.parse(localStorage.getItem(LOCAL_REPORTS_KEY) || '[]');
        existing.unshift({
          ticketCode: fallbackCode,
          createdAt: new Date().toISOString(),
          category,
          severity,
          title: cleanTitle,
          description: cleanDesc,
          contact: contact.trim(),
          page: pagePath,
          context: contextStr,
        });
        localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(existing.slice(0, 50)));
      } catch {
        /* ignore storage quota */
      }
      sound.playSuccessChime();
      setSubmittedTicket({ code: fallbackCode, offline: true });
      setTitle('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!submittedTicket) return;
    navigator.clipboard?.writeText(submittedTicket.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[99999999] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700/90 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-rose-950/70 via-slate-900 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
              <Bug className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {isEn ? 'Report an Issue' : 'Báo Cáo Lỗi / Sự Cố'}
              </h2>
              <p className="text-xs text-slate-400">
                {isEn ? 'Help us improve LabVerse quickly' : 'Gửi phản hồi trực tiếp cho đội ngũ kỹ thuật LabVerse'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedTicket ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-white">
                {isEn ? 'Thank you! Report received.' : 'Cảm ơn bạn! Báo cáo lỗi đã được ghi nhận.'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {submittedTicket.offline
                  ? isEn
                    ? 'Saved locally on your device (API server offline).'
                    : 'Báo cáo đã được lưu cục bộ trên trình duyệt do máy chủ API chưa bật.'
                  : isEn
                    ? 'Our team has received your bug ticket and diagnostic log.'
                    : 'Đội ngũ quản trị đã tiếp nhận mã báo cáo cùng thông tin kỹ thuật để xử lý sớm nhất.'}
              </p>
            </div>

            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-950 border border-slate-700">
              <span className="text-xs text-slate-400">{isEn ? 'Ticket ID:' : 'Mã báo cáo:'}</span>
              <span className="font-mono font-extrabold text-sm text-cyan-300">{submittedTicket.code}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="p-1 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white"
                title={isEn ? 'Copy ticket ID' : 'Sao chép mã'}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="pt-2 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setSubmittedTicket(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
              >
                {isEn ? 'Submit Another' : 'Gửi báo cáo khác'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold"
              >
                {isEn ? 'Done' : 'Đóng lại'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-3 max-h-[85vh] overflow-y-auto">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-semibold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? 'Issue Category' : 'Phân loại lỗi'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center space-x-1.5 transition-all ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? 'Severity' : 'Mức độ ảnh hưởng'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {severities.map((sev) => (
                  <button
                    key={sev.id}
                    type="button"
                    onClick={() => setSeverity(sev.id)}
                    className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      severity === sev.id
                        ? sev.activeCls
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {sev.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? 'Short Summary *' : 'Tiêu đề tóm tắt lỗi *'}
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g. Reaction bubbles stop showing after heating...'
                    : 'VD: Đèn cồn không bật lửa khi đun ống nghiệm...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? 'Detailed Description *' : 'Mô tả chi tiết & các bước tái hiện *'}
              </label>
              <textarea
                required
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isEn
                    ? 'Describe what you did, what happened, and what you expected...'
                    : 'Mô tả bạn đã thao tác những gì, lỗi hiển thị ra sao để chúng tôi tái hiện và sửa nhanh nhất...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
              />
            </div>

            {/* Contact */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? 'Email / Contact (optional)' : 'Email / Liên hệ (không bắt buộc)'}
              </label>
              <input
                type="text"
                maxLength={120}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={isEn ? 'you@example.com' : 'email@vidu.com (nếu muốn nhận thông báo khi sửa xong)'}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Auto-attach context */}
            <label className="flex items-start space-x-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="mt-0.5 rounded accent-cyan-500"
              />
              <span className="text-[11px] text-slate-300 leading-relaxed">
                {isEn
                  ? `Attach diagnostic info automatically (Page: ${location.pathname}, viewport & active 3D state)`
                  : `Tự động đính kèm thông tin kỹ thuật (Trang: ${location.pathname}, độ phân giải & trạng thái phòng Lab 3D hiện tại)`}
              </span>
            </label>

            {/* Footer Actions */}
            <div className="pt-1 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                {isEn ? 'Cancel' : 'Hủy'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white text-xs font-extrabold flex items-center space-x-1.5 shadow-lg disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? (isEn ? 'Sending...' : 'Đang gửi...') : (isEn ? 'Submit Report' : 'Gửi báo cáo lỗi')}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
