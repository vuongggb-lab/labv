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
} from 'lucide-react';
import { AppTier } from '../../types';
import { storageService } from '../../services/storage';
import { sound } from '../../services/soundService';
import { LabVerseLogo } from './LabVerseLogo';

interface NavbarProps {
  currentTier: AppTier;
  onTierChange: (tier: AppTier) => void;
  memeMode: boolean;
  onMemeModeToggle: () => void;
  onOpenUpgradeModal: () => void;
  onOpenAITutor?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTier,
  onTierChange,
  memeMode,
  onMemeModeToggle,
  onOpenUpgradeModal,
  onOpenAITutor,
}) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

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
    { to: '/', label: t('nav.home', 'Trang Chủ'), icon: BookOpen },
    { to: '/game-map', label: isEnglish ? 'Game Map' : 'Bản Đồ KHTN', icon: Compass, highlight: true },
    { to: '/periodic-game', label: isEnglish ? 'Periodic Table' : 'Bảng Tuần Hoàn', icon: LayoutGrid },
    { to: '/virtual-lab', label: t('nav.virtualLab', 'Phòng Lab Ảo'), icon: Atom },
    { to: '/lab', label: t('nav.labs', 'Bài Thực Hành'), icon: FlaskConical },
    { to: '/curriculum', label: isEnglish ? 'Curriculum 6-12' : 'Lộ Trình KHTN', icon: GraduationCap },
    { to: '/practice', label: t('nav.practice', 'Luyện Tập & PTHH'), icon: Sparkles },
    { to: '/teacher', label: t('nav.teacher', 'Cổng Giáo Viên'), icon: Users },
    { to: '/pricing', label: t('nav.pricing', 'Gói Bản Quyền'), icon: Crown },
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
            ? 'bg-white/95 border-slate-200/90 shadow-sm'
            : 'bg-white/85 border-slate-200/60 shadow-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Brand Logo - LabVerse */}
          <Link to="/" className="flex items-center">
            <LabVerseLogo
              variant="light"
              size="md"
              showText={true}
              showBadge={true}
              subtitle={t('brandSubtitle', 'Nền Tảng Thực Nghiệm KHTN Số')}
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
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    link.highlight
                      ? isActive
                        ? 'bg-cyan-600 text-white font-black shadow-md shadow-cyan-600/20'
                        : 'bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100 shadow-sm'
                      : isActive
                      ? 'bg-slate-100 text-cyan-700 font-bold border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${link.highlight && !isActive ? 'text-cyan-600' : ''}`} />
                  <span>{link.label}</span>
                  {link.highlight && !isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions & Switches */}
          <div className="flex items-center space-x-2 sm:space-x-2.5">

            {/* 24/7 AI Tutor Trigger Button */}
            {onOpenAITutor && (
              <button
                onClick={onOpenAITutor}
                className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white shadow-md shadow-cyan-600/20 hover:shadow-cyan-600/30 hover:scale-[1.02] active:scale-95 transition-all"
                title="Mở Gia sư AI 24/7"
              >
                <BotMessageSquare className="w-3.5 h-3.5 text-cyan-100" />
                <span>{t('nav.aiTutor', 'AI 24/7')}</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
              </button>
            )}

            {/* Meme Mode */}
            <button
              onClick={handleMemeClick}
              title={memeMode ? 'Tắt chế độ Meme' : 'Bật Meme Hóa Học'}
              className={`hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                memeMode
                  ? 'bg-amber-50 text-amber-800 border border-amber-300 shadow-sm'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-sm'
              }`}
            >
              <Smile className={`w-3.5 h-3.5 ${memeMode ? 'text-amber-600 animate-bounce' : 'text-slate-400'}`} />
              <span className="hidden md:inline">Meme</span>
              <span className={`text-[9px] px-1 py-0.5 rounded font-mono ${memeMode ? 'bg-amber-500 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
                {memeMode ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Tier Badge */}
            <button
              onClick={() => {
                if (currentTier === 'standard') {
                  onOpenUpgradeModal();
                } else {
                  onTierChange('standard');
                  storageService.setTier('standard');
                }
              }}
              className={`hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                currentTier === 'premium'
                  ? 'bg-amber-50 text-amber-800 border border-amber-300 shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 shadow-sm'
              }`}
              title="Nhấn để đổi gói Standard / Pro"
            >
              {currentTier === 'premium' ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-bold text-amber-700">Pro 👑</span>
                </>
              ) : (
                <>
                  <GraduationCap className="w-3.5 h-3.5 text-cyan-600" />
                  <span className="font-medium hidden md:inline text-slate-600">THPT 2018</span>
                </>
              )}
            </button>

            {/* Language Switcher - Clean VI | EN toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-cyan-500 hover:bg-slate-50 shadow-sm transition-all active:scale-95"
              title="Chuyển đổi Tiếng Việt / English"
            >
              <Languages className="w-3.5 h-3.5 text-cyan-600" />
              <div className="flex items-center space-x-1 font-mono text-[11px]">
                <span className={!isEnglish ? 'text-cyan-600 font-extrabold' : 'text-slate-400'}>VI</span>
                <span className="text-slate-300">/</span>
                <span className={isEnglish ? 'text-cyan-600 font-extrabold' : 'text-slate-400'}>EN</span>
              </div>
            </button>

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
              <span className="font-bold text-slate-900 text-sm">LabVerse Menu</span>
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

              {/* AI Tutor Mobile */}
              {onOpenAITutor && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAITutor();
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-800 border border-cyan-200"
                >
                  <BotMessageSquare className="w-4 h-4 text-cyan-600" />
                  <span>Gia Sư AI 24/7 (GDPT 2018)</span>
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
                <span>Chế độ Meme: {memeMode ? 'BẬT' : 'TẮT'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
