// src/App.tsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { UpgradeModal } from './components/common/UpgradeModal';
import { GlobalAITutor } from './components/common/GlobalAITutor';
import { OPEN_REPORT_MODAL_EVENT, ReportBugModal } from './components/common/ReportBugModal';
import { HomePage } from './pages/HomePage';
import { LabListPage } from './pages/LabListPage';
import { ExperimentPage } from './pages/ExperimentPage';
import { PracticePage } from './pages/PracticePage';
import { TeacherPage } from './pages/TeacherPage';
import { PricingPage } from './pages/PricingPage';
import { AppTier } from './types';
import { storageService } from './services/storage';
import { CurriculumPage } from './pages/CurriculumPage';
import { GameMapPage } from './pages/GameMapPage';
import { PeriodicGamePage } from './pages/PeriodicGamePage';
import { AuthPage } from './pages/AuthPage';
import { AdminLogPage } from './pages/AdminLogPage';
import { LecturesPage } from './pages/LecturesPage';
import { Lab3DPage } from './pages/Lab3DPage';

interface AppContentProps {
  currentTier: AppTier;
  onTierChange: (tier: AppTier) => void;
  memeMode: boolean;
  onMemeModeToggle: () => void;
  isUpgradeModalOpen: boolean;
  setIsUpgradeModalOpen: (open: boolean) => void;
  isAITutorOpen: boolean;
  setIsAITutorOpen: (open: boolean) => void;
  isReportModalOpen: boolean;
  setIsReportModalOpen: (open: boolean) => void;
}

const RequireLabAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-10 text-slate-700 font-bold text-sm">
        {isEn ? 'Checking account...' : 'Đang kiểm tra tài khoản...'}
      </div>
    );
  }
  if (!user) {
    return <AuthPage defaultMode="register" />;
  }
  return <>{children}</>;
};

const AppContent: React.FC<AppContentProps> = ({
  currentTier,
  onTierChange,
  memeMode,
  onMemeModeToggle,
  isUpgradeModalOpen,
  setIsUpgradeModalOpen,
  isAITutorOpen,
  setIsAITutorOpen,
  isReportModalOpen,
  setIsReportModalOpen,
}) => {
  const location = useLocation();
  const { i18n } = useTranslation();
  const { logEvent } = useAuth();
  const isLab3D = location.pathname === '/lab-3d';

  useEffect(() => {
    document.title = i18n.language.startsWith('en')
      ? 'LabVerse — 3D Virtual Chemistry Laboratory & STEM Platform'
      : 'LabVerse — Phòng Thí Nghiệm Hóa Học Ảo 3D Chuẩn GDPT 2018';
  }, [i18n.language]);

  // Automatically scroll to top on route change and record access log
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    logEvent('PAGE_VIEW', `Truy cập trang ${location.pathname}`, location.pathname);
  }, [location.pathname, logEvent]);

  return (
    <div
      className={`${
        isLab3D ? 'h-[100dvh] max-h-[100dvh] overflow-hidden bg-slate-950' : 'min-h-screen bg-slate-50 overflow-x-hidden'
      } text-slate-900 flex flex-col font-sans selection:bg-cyan-500 selection:text-white relative`}
    >
      {/* Ambient Top Glow Orbs (Standard pages only) */}
      {!isLab3D && (
        <>
          <div className="fixed top-0 left-1/4 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/5 rounded-full blur-[128px] pointer-events-none z-0" />
          <div className="fixed top-20 right-1/4 translate-x-1/2 w-[550px] h-[350px] bg-indigo-500/5 rounded-full blur-[128px] pointer-events-none z-0" />
        </>
      )}
      
      {/* Navigation Bar (hidden on lab-3d for full-screen studio) */}
      {!isLab3D && (
        <Navbar
          currentTier={currentTier}
          onTierChange={onTierChange}
          memeMode={memeMode}
          onMemeModeToggle={onMemeModeToggle}
          onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
          onOpenAITutor={() => setIsAITutorOpen(true)}
          onOpenReportModal={() => setIsReportModalOpen(true)}
        />
      )}

      {/* Main Content Area */}
      <main className={`flex-1 flex flex-col ${isLab3D ? 'min-h-0 overflow-hidden' : ''}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/virtual-lab" element={<Navigate to="/lab-3d" replace />} />
          <Route path="/sandbox" element={<Navigate to="/lab-3d" replace />} />
          <Route
            path="/lab"
            element={
              <RequireLabAuth>
                <LabListPage
                  currentTier={currentTier}
                  onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
                />
              </RequireLabAuth>
            }
          />
          <Route
            path="/lab/:id"
            element={
              <RequireLabAuth>
                <ExperimentPage
                  currentTier={currentTier}
                  memeMode={memeMode}
                  onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
                />
              </RequireLabAuth>
            }
          />
          <Route
            path="/practice"
            element={<PracticePage memeMode={memeMode} />}
          />
          <Route path="/teacher" element={<TeacherPage />} />
          <Route
            path="/pricing"
            element={
              <PricingPage
                currentTier={currentTier}
                onTierChange={onTierChange}
                onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
              />
            }
          />
          <Route path="/curriculum" element={<CurriculumPage />} />
          <Route path="/game-map" element={<GameMapPage />} />
          <Route path="/adventure" element={<GameMapPage />} />
          <Route path="/periodic-game" element={<PeriodicGamePage />} />
          <Route path="/periodic-table" element={<PeriodicGamePage />} />
          <Route path="/lectures" element={<LecturesPage />} />
          <Route path="/lab-3d" element={<RequireLabAuth><Lab3DPage /></RequireLabAuth>} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/admin/logs" element={<AdminLogPage />} />
        </Routes>
      </main>

      {/* Footer (hidden on lab-3d for full-screen studio) */}
      {!isLab3D && <Footer />}

      {/* 24/7 AI Chemistry Tutor Widget & Modal */}
      {!isLab3D && (
        <GlobalAITutor
          isOpen={isAITutorOpen}
          onClose={() => setIsAITutorOpen(false)}
          onOpen={() => setIsAITutorOpen(true)}
        />
      )}

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        onTierChange={onTierChange}
      />

      {/* Global Bug Report Modal (accessible from Navbar & 3D Lab HUD) */}
      <ReportBugModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />

    </div>
  );
};

export const App: React.FC = () => {
  const [currentTier, setCurrentTier] = useState<AppTier>(() => storageService.getStats().currentTier);
  const [memeMode, setMemeMode] = useState<boolean>(() => storageService.getStats().memeModeEnabled);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    const handleOpenReport = () => setIsReportModalOpen(true);
    window.addEventListener(OPEN_REPORT_MODAL_EVENT, handleOpenReport);
    return () => window.removeEventListener(OPEN_REPORT_MODAL_EVENT, handleOpenReport);
  }, []);

  const handleTierChange = (tier: AppTier) => {
    setCurrentTier(tier);
    storageService.setTier(tier);
  };

  const handleMemeModeToggle = () => {
    const nextState = storageService.toggleMemeMode();
    setMemeMode(nextState);
  };

  return (
    <AuthProvider>
      <Router>
        <AppContent
          currentTier={currentTier}
          onTierChange={handleTierChange}
          memeMode={memeMode}
          onMemeModeToggle={handleMemeModeToggle}
          isUpgradeModalOpen={isUpgradeModalOpen}
          setIsUpgradeModalOpen={setIsUpgradeModalOpen}
          isAITutorOpen={isAITutorOpen}
          setIsAITutorOpen={setIsAITutorOpen}
          isReportModalOpen={isReportModalOpen}
          setIsReportModalOpen={setIsReportModalOpen}
        />
      </Router>
    </AuthProvider>
  );
};

export default App;
