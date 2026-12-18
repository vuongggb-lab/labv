// src/components/common/Navbar.tsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  Sparkles,
  Smile,
  Crown,
  Languages,
  GraduationCap,
  BookOpen,
  Users,
  Atom,
  Menu,
  X,
  BotMessageSquare,
  HelpCircle,
  Compass,
  LayoutGrid,
  Flag,
  Search,
} from 'lucide-react';
import { AppTier } from '../../types';
import { storageService } from '../../services/storage';
import { sound } from '../../services/soundService';
import { LabVerseLogo } from './LabVerseLogo';
import { GlobalQuickSearch } from './GlobalQuickSearch';
import { useAuth } from '../../contexts/AuthContext';

interface NavbarProps {
  currentTier: AppTier;
  onTierChange: (tier: AppTier) => void;
  memeMode: boolean;
  onMemeModeToggle: () => void;
  onOpenUpgradeModal: () => void;
  onOpenAITutor?: () => void;
  onOpenReportModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTier,
  onTierChange,
  memeMode,
  onMemeModeToggle,
  onOpenUpgradeModal,
  onOpenAITutor,
  onOpenReportModal,
}) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track scroll for navbar shadow effect
  useEffect(() => {
    const handleScroll = () => setHasScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const toggleLanguage = () => {
    const current = i18n.language.startsWith('en') ? 'en' : 'vi';
    const nextLang = current === 'vi' ? 'en' : 'vi';
    i18n.changeLanguage(nextLang);
    localStorage.setItem('labverse_lang', nextLang);
    sound.playDropSound();
  };

  const isEnglish = i18n.language.startsWith('en');

  const navLinks = [
    { to: '/lectures', label: isEnglish ? 'Lectures 2018' : 'Bài giảng', icon: BookOpen },
    { to: '/lab-3d', label: isEnglish ? '3D Lab' : 'Phòng Lab 3D', icon: Atom },
    { to: '/game-map', label: isEnglish ? 'Science Map' : 'Bản đồ KHTN', icon: Compass },
    { to: '/periodic-game', label: isEnglish ? 'Periodic Game' : 'Bảng tuần hoàn', icon: LayoutGrid },
    { to: '/teacher', label: isEnglish ? 'Classroom' : 'Lớp học', icon: Users },
    ...(isAdmin ? [{ to: '/admin/logs', label: isEnglish ? 'Admin Logs' : 'Nhật ký', icon: HelpCircle }] : []),
  ];

  const handleMemeClick = () => {
    onMemeModeToggle();
    if (!memeMode) {
      sound.playSuccessChime();
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-all duration-300 ${
          hasScrolled
            ? 'bg-white/90 border-slate-200/90 shadow-sm'
            : 'bg-white/75 border-slate-200/60 shadow-none'
        }`}
      >
        <div className="w-full max-w-[1840px] mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">

          {/* Brand Logo - LabVerse */}
          <Link to="/" className="flex items-center flex-shrink-0">
            <LabVerseLogo
              variant="light"
              size="sm"
              showText={true}
              showBadge={false}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-cyan-50 text-cyan-700 font-bold border border-cyan-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Quick Search + Grade Selector + Language */}
          <div className="flex items-center space-x-2">
            {/* Global Quick Search Button (Ctrl+K) */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-cyan-700 bg-slate-100/90 hover:bg-cyan-50 border border-slate-200 hover:border-cyan-300 transition-all"
              title={isEnglish ? 'Quick Search (Ctrl+K)' : 'Tìm kiếm nhanh chức năng, bài giảng, hóa chất (Ctrl+K)'}
            >
              <Search className="w-3.5 h-3.5 text-cyan-600" />
              <span className="hidden xl:inline">{isEnglish ? 'Search...' : 'Tìm kiếm...'}</span>
              <kbd className="hidden md:inline px-1.5 py-0.2 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-400">
                Ctrl K
              </kbd>
            </button>

            {/* Quick Grade Selector (Hóa 10 / 11 / 12) */}
            <div className="hidden sm:flex items-center bg-slate-100/80 border border-slate-200/80 rounded-xl p-0.5">
              {(['10', '11', '12'] as const).map((g) => {
                const isGradeActive = location.pathname === '/lab' && location.search.includes(`grade=${g}`);
                return (
                  <Link
                    key={g}
                    to={`/lab?grade=${g}`}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      isGradeActive
                        ? 'bg-white text-cyan-700 shadow-sm'
                        : 'text-slate-600 hover:text-cyan-700'
                    }`}
                  >
                    {isEnglish ? `Gr ${g}` : `Hóa ${g}`}
                  </Link>
                );
              })}
            </div>

            {/* Language Switcher - Clean VI | EN toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-cyan-500 hover:bg-slate-50 shadow-sm transition-all active:scale-95"
              title={isEnglish ? 'Switch Vietnamese / English' : 'Chuyển đổi Tiếng Việt / English'}
            >
              <Languages className="w-3.5 h-3.5 text-cyan-600" />
              <div className="flex items-center space-x-1 font-mono text-[11px]">
                <span className={!isEnglish ? 'text-cyan-600 font-extrabold' : 'text-slate-400'}>VI</span>
                <span className="text-slate-300">/</span>
                <span className={isEnglish ? 'text-cyan-600 font-extrabold' : 'text-slate-400'}>EN</span>
              </div>
            </button>

            {/* Report Bug Button */}
            {onOpenReportModal && (
              <button
                type="button"
                onClick={onOpenReportModal}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 hover:border-rose-300 shadow-sm transition-all active:scale-95"
                title={isEnglish ? 'Report a bug or issue' : 'Báo cáo lỗi / góp ý'}
              >
                <Flag className="w-3.5 h-3.5 text-rose-600" />
                <span className="hidden md:inline">{isEnglish ? 'Report' : 'Báo lỗi'}</span>
              </button>
            )}

            {/* Account Button */}
            <Link
              to="/auth"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all"
            >
              <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
              <span className="max-w-[90px] truncate">{user ? user.fullName : (isEnglish ? 'Sign In' : 'Tài khoản')}</span>
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>

        </div>
      </header>

      <GlobalQuickSearch
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        isEn={isEnglish}
      />

      {/* Mobile Slide Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Menu Panel */}
          <div className="absolute top-0 right-0 w-72 h-full bg-white shadow-2xl animate-slide-in-right border-l border-slate-200 flex flex-col">
            {/* Close Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">{isEnglish ? 'LabVerse Menu' : 'Danh Mục LabVerse'}</span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-600' : 'text-slate-400'}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}

              <Link
                to="/auth"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold bg-slate-900 text-white"
              >
                <GraduationCap className="w-4 h-4 text-cyan-400" />
                <span>{user ? (isEnglish ? `Account: ${user.fullName}` : `Tài khoản: ${user.fullName}`) : (isEnglish ? 'Sign In / Sign Up' : 'Đăng nhập / Đăng ký')}</span>
              </Link>
              {onOpenReportModal && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenReportModal();
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                >
                  <Flag className="w-4 h-4 text-rose-600" />
                  <span>{isEnglish ? 'Report a Bug / Issue' : 'Báo cáo lỗi / Sự cố'}</span>
                </button>
              )}
              {onOpenAITutor && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAITutor();
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-800 border border-cyan-200"
                >
                  <BotMessageSquare className="w-4 h-4 text-cyan-600" />
                  <span>{isEnglish ? '24/7 AI Tutor (GDPT 2018)' : 'Gia Sư AI 24/7 (GDPT 2018)'}</span>
                </button>
              )}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-slate-200 space-y-2">
              <button
                onClick={() => { handleMemeClick(); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  memeMode
                    ? 'bg-amber-50 text-amber-800 border border-amber-300'
                    : 'bg-slate-50 text-slate-700 border border-slate-200'
                }`}
              >
                <Smile className="w-4 h-4" />
                <span>{isEnglish ? `Meme Mode: ${memeMode ? 'ON' : 'OFF'}` : `Chế độ Meme: ${memeMode ? 'BẬT' : 'TẮT'}`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
