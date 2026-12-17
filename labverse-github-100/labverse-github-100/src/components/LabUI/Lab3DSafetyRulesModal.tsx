// src/components/LabUI/Lab3DSafetyRulesModal.tsx
// 1. Hộp thoại Quy Tắc An Toàn Phòng Thí Nghiệm 3D (hiện khi bước vào Lab 3D)
// 2. Hộp thoại Thông Báo Nổ & Vỡ Bình khi trộn các hóa chất xung đột mạnh
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldAlert,
  Flame,
  Droplets,
  AlertTriangle,
  Eye,
  FlaskConical,
  CheckCircle2,
  RotateCcw,
  X,
  Sparkles,
} from 'lucide-react';
import { useLab3DStore } from '../../store/lab3DStore';
import { ChemFormula } from '../common/ChemFormula';

const SESSION_KEY = 'labverse_3d_safety_rules_ack_v1';

export const Lab3DSafetyRulesModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [dontShowAgain, setDontShowAgain] = useState(true);

  if (!open) return null;

  const rules = [
    {
      icon: Eye,
      color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/35',
      title: isEn ? '1. Wear PPE & Keep Distance' : '1. Trang bị bảo hộ (Kính, áo blouse, găng tay)',
      desc: isEn
        ? 'Always wear safety goggles and gloves when handling corrosive acids, strong alkalis, or heating glassware.'
        : 'Luôn đeo kính bảo hộ, găng tay kháng hóa chất khi thao tác với acid ăn mòn, kiềm mạnh hoặc đun nóng.',
    },
    {
      icon: Droplets,
      color: 'text-rose-400 bg-rose-500/15 border-rose-500/35',
      title: isEn ? '2. Golden Rule: Pour ACID into WATER' : '2. Quy tắc vàng: Rót ACID vào NƯỚC (Cấm làm ngược lại!)',
      desc: isEn
        ? 'Never pour water into concentrated H₂SO₄ — violent flash boiling can shatter the beaker and spray hot acid!'
        : 'Tuyệt đối KHÔNG rót nước vào H₂SO₄ đặc — nhiệt hydrat hóa cực lớn gây sôi bùng, nổ vỡ bình và bắn acid!',
    },
    {
      icon: AlertTriangle,
      color: 'text-amber-400 bg-amber-500/15 border-amber-500/35',
      title: isEn ? '3. Handle Alpotassium Metals (Na, K, Li) with Care' : '3. Cẩn trọng với Kim loại kiềm (Na, K, Li)',
      desc: isEn
        ? 'Use only tiny pieces (< 0.8g) in water. Never drop Na/K/Li into strong acids — explosive H₂ detonation will shatter the vessel.'
        : 'Chỉ dùng mẩu nhỏ (< 0.8g) trong nước. Không thả Na/K/Li trực tiếp vào acid mạnh vì sẽ kích nổ H₂ vỡ bình.',
    },
    {
      icon: Flame,
      color: 'text-orange-400 bg-orange-500/15 border-orange-500/35',
      title: isEn ? '4. Keep Oxidizers Away from Flammable Organics' : '4. Không trộn chất oxi hóa mạnh với chất hữu cơ dễ cháy',
      desc: isEn
        ? 'Mixing KMnO₄ + conc. H₂SO₄ or conc. HNO₃ with Ethanol/Glycerol/Sugar triggers violent exothermic explosions.'
        : 'Trộn KMnO₄ + H₂SO₄ đặc hoặc HNO₃ đặc với cồn Ethanol/Đường/Glycerol sẽ gây phản ứng oxi hóa tự bốc cháy nổ.',
    },
    {
      icon: FlaskConical,
      color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/35',
      title: isEn ? '5. Safe Heating & Boiling Control' : '5. An toàn khi đun nóng & quan sát sôi',
      desc: isEn
        ? 'Use ceramic wire gauze on a tripod or an electric hotplate for flammable liquids; turn off the burner when finished.'
        : 'Đặt bình trên lưới sứ + kiềng 3 chân hoặc bếp điện (đối với cồn/dầu); nhớ tắt đèn cồn ngay khi kết thúc.',
    },
    {
      icon: Sparkles,
      color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/35',
      title: isEn ? '6. 3D Lab Interactive Controls' : '6. Hướng dẫn tương tác phòng Lab 3D',
      desc: isEn
        ? 'Click any reagent bottle on the 360° shelves to pick & pour directly, drag to rotate 360°, and scroll to zoom.'
        : 'Nhấp trực tiếp vào bất kỳ chai hóa chất nào trên kệ 3 mặt để lấy rót ngay; kéo chuột để xoay 360° & cuộn để phóng to.',
    },
  ];

  const handleConfirm = () => {
    if (dontShowAgain) {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-cyan-500/40 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-cyan-950/60 to-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">
                {isEn ? '3D Chemistry Lab Safety Rules' : 'Quy Tắc An Toàn Phòng Thí Nghiệm 3D'}
              </h2>
              <p className="text-xs text-cyan-300 font-semibold">
                {isEn
                  ? 'Please review before performing experiments · LabVerse IUPAC Standard'
                  : 'Đọc kỹ trước khi thực hành · Tiêu chuẩn Phòng Lab Hóa học IUPAC'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleConfirm}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 6 Rules Grid */}
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[62vh] overflow-y-auto">
          {rules.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.title}
                className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-colors flex items-start space-x-3"
              >
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${r.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-white leading-snug">{r.title}</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-1">{r.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
            />
            <span>{isEn ? "Don't show again this session" : 'Không hiện lại trong phiên làm việc này'}</span>
          </label>
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isEn ? 'I Understand — Enter 3D Lab' : 'Tôi đã hiểu — Vào Phòng Lab 3D'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export function shouldShowSafetyRulesOnEntry(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

/* ------------------------------------------------------------------ */
/* Modal Thông Báo Nổ & Vỡ Bình Thủy Tinh khi trộn hóa chất xung đột   */
/* ------------------------------------------------------------------ */
export const Lab3DExplosionModal: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const explosionEvent = useLab3DStore((s) => s.explosionEvent);
  const clearExplosionEvent = useLab3DStore((s) => s.clearExplosionEvent);
  const replaceShatteredVessel = useLab3DStore((s) => s.replaceShatteredVessel);

  if (!explosionEvent) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-2 border-rose-500 shadow-[0_0_50px_rgba(244,63,94,0.45)] overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-rose-950 via-red-900/90 to-orange-950 border-b border-rose-500/40 flex items-start justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/25 border border-rose-300/60 flex items-center justify-center shrink-0 mt-0.5 animate-pulse">
              <AlertTriangle className="w-6 h-6 text-yellow-300" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-yellow-300">
                {isEn ? 'CRITICAL LABORATORY INCIDENT' : 'SỰ CỐ PHÒNG THÍ NGHIỆM NGHIÊM TRỌNG'}
              </div>
              <h3 className="text-base font-black text-white leading-snug mt-0.5">
                {isEn ? explosionEvent.titleEn : explosionEvent.titleVi}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={clearExplosionEvent}
            className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-800 text-rose-200"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-rose-500/35 text-amber-300 font-bold text-xs">
            <ChemFormula formula={explosionEvent.equation} />
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-300">
              {isEn ? 'Cause of Explosion & Vessel Shatter' : 'Nguyên nhân gây nổ & vỡ bình'}
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {isEn ? explosionEvent.causeEn : explosionEvent.causeVi}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-500/45 text-amber-100 text-xs font-semibold leading-relaxed">
            ⚠️ {isEn ? explosionEvent.ruleEn : explosionEvent.ruleVi}
          </div>
        </div>

        <div className="px-5 py-4 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={clearExplosionEvent}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700"
          >
            {isEn ? 'Inspect Shattered Bench' : 'Quan sát mảnh vỡ trên bàn'}
          </button>
          <button
            type="button"
            onClick={() => replaceShatteredVessel(explosionEvent.vesselId)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs shadow-lg flex items-center justify-center space-x-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'Clean Up & Replace Glassware' : 'Dọn dẹp & Thay bình mới'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
