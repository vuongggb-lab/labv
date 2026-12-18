// src/components/common/GlobalQuickSearch.tsx
// Hộp tìm kiếm nhanh toàn trang (Ctrl+K): Bài giảng, Thí nghiệm 3D, Hóa chất & Công cụ
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, FlaskConical, BookOpen, Atom, Compass, ArrowRight } from 'lucide-react';
import { LECTURES_TREE } from '../../data/lecturesDB';
import { CHEMICAL_INVENTORY, PRESET_EXPERIMENTS } from '../../data/virtualLabData';

interface SearchEntry {
  id: string;
  category: 'feature' | 'lecture' | 'experiment' | 'chemical';
  badge: string;
  title: string;
  subtitle: string;
  keywords: string;
  to: string;
}

export const GlobalQuickSearch: React.FC<{
  open: boolean;
  onClose: () => void;
  isEn?: boolean;
}> = ({ open, onClose, isEn = false }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const catalog = useMemo<SearchEntry[]>(() => {
    const items: SearchEntry[] = [
      {
        id: 'feat_lab3d',
        category: 'feature',
        badge: isEn ? '3D Studio' : 'Phân khu',
        title: isEn ? '3D Virtual Chemistry Laboratory' : 'Phòng Thí Nghiệm Ảo 3D (Tự thao tác & Mẫu)',
        subtitle: isEn ? '65+ reagents, 18 glassware, titration, electrolysis' : '65+ hóa chất, chuẩn độ Buret, điện phân, đun cách thủy',
        keywords: 'lab 3d phong thi nghiem chuan do dien phan',
        to: '/lab-3d',
      },
      {
        id: 'feat_practice',
        category: 'feature',
        badge: isEn ? 'Tool' : 'Công cụ',
        title: isEn ? 'Chemical Equation Balancer & Quiz Bank' : 'Cân Bằng Phương Trình Hóa Học & Luyện Trắc Nghiệm',
        subtitle: isEn ? 'Auto-check stoichiometry & Socratic hints' : 'Kiểm tra hệ số cân bằng & giải bài tập từng bước',
        keywords: 'can bang phuong trinh pthh giai bai tap trac nghiem quiz',
        to: '/practice',
      },
      {
        id: 'feat_periodic',
        category: 'feature',
        badge: isEn ? 'Tool' : 'Công cụ',
        title: isEn ? 'Interactive IUPAC Periodic Table' : 'Bảng Tuần Hoàn Hóa Học Tương Tác (IUPAC)',
        subtitle: isEn ? '118 elements, electron configuration, quiz game' : 'Tra cứu 118 nguyên tố, cấu hình electron & trò chơi',
        keywords: 'bang tuan hoan nguyen to iupac periodic table',
        to: '/periodic-game',
      },
      {
        id: 'feat_map',
        category: 'feature',
        badge: isEn ? 'Gamification' : 'Khám phá',
        title: isEn ? 'Science Adventure Map' : 'Bản Đồ Phiêu Lưu Khoa Học Tự Nhiên',
        subtitle: isEn ? 'Stage challenges & XP rewards' : 'Vượt ải thử thách Hóa học theo cấp độ',
        keywords: 'ban do khtn game map adventure',
        to: '/game-map',
      },
    ];

    for (const lv of LECTURES_TREE) {
      for (const gr of lv.grades) {
        for (const ch of gr.chapters) {
          for (const ls of ch.lessons) {
            items.push({
              id: `lec_${ls.id}`,
              category: 'lecture',
              badge: gr.label,
              title: ls.title,
              subtitle: ch.title,
              keywords: `${gr.label} ${ch.title} ${ls.title} ${ls.summaryCards.map((c) => c.title).join(' ')}`,
              to: `/lectures?lesson=${ls.id}`,
            });
          }
        }
      }
    }

    for (const p of PRESET_EXPERIMENTS) {
      items.push({
        id: `exp_${p.id}`,
        category: 'experiment',
        badge: isEn ? '3D Experiment' : 'Thí nghiệm 3D',
        title: isEn ? p.title.en : p.title.vi,
        subtitle: p.equationDisplay || (isEn ? p.subtitle.en : p.subtitle.vi),
        keywords: `${p.title.vi} ${p.title.en} ${p.subtitle.vi} ${p.equationDisplay || ''}`,
        to: `/lab-3d?preset=${p.id}`,
      });
    }

    for (const c of CHEMICAL_INVENTORY) {
      items.push({
        id: `chem_${c.id}`,
        category: 'chemical',
        badge: c.formula,
        title: isEn ? c.name.en : c.name.vi,
        subtitle: isEn ? c.description.en : c.description.vi,
        keywords: `${c.formula} ${c.name.vi} ${c.name.en} ${c.id}`,
        to: '/lab-3d',
      });
    }

    return items;
  }, [isEn]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog.slice(0, 12);
    return catalog
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [query, catalog]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-14 sm:pt-20 px-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3 border-b border-slate-200 gap-3">
          <Search className="w-5 h-5 text-cyan-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? 'Search 3D experiments, lectures, chemicals (e.g. Tollens, H2SO4, titration, Grade 6)...'
                : 'Tìm nhanh thí nghiệm 3D, bài giảng, hóa chất, công cụ (VD: tráng bạc, chuẩn độ, hỗn hợp, H2SO4)...'
            }
            className="flex-1 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto divide-y divide-slate-100">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {isEn ? 'No matching features, lectures or chemicals found.' : 'Không tìm thấy bài học, thí nghiệm hoặc hóa chất phù hợp.'}
            </div>
          ) : (
            results.map((item) => {
              const Icon =
                item.category === 'lecture'
                  ? BookOpen
                  : item.category === 'experiment'
                  ? FlaskConical
                  : item.category === 'chemical'
                  ? Atom
                  : Compass;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigate(item.to);
                    onClose();
                  }}
                  className="w-full px-4 py-3 hover:bg-cyan-50/70 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700 shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-extrabold">
                          {item.badge}
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
