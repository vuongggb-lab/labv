// src/App.tsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { UpgradeModal } from './components/common/UpgradeModal';
import { GlobalAITutor } from './components/common/GlobalAITutor';
import { HomePage } from './pages/HomePage';
import { LabListPage } from './pages/LabListPage';
import { ExperimentPage } from './pages/ExperimentPage';
import { PracticePage } from './pages/PracticePage';
import { TeacherPage } from './pages/TeacherPage';
import { PricingPage } from './pages/PricingPage';
import { AppTier } from './types';
import { storageService } from './services/storage';
import { CurriculumPage } from './pages/CurriculumPage';
import { VirtualLabPage } from './pages/VirtualLabPage';
import { GameMapPage } from './pages/GameMapPage';
import { PeriodicGamePage } from './pages/PeriodicGamePage';

interface AppContentProps {
  currentTier: AppTier;
  onTierChange: (tier: AppTier) => void;
  memeMode: boolean;
  onMemeModeToggle: () => void;
  isUpgradeModalOpen: boolean;
  setIsUpgradeModalOpen: (open: boolean) => void;
  isAITutorOpen: boolean;
  setIsAITutorOpen: (open: boolean) => void;
}

const AppContent: React.FC<AppContentProps> = ({
  currentTier,
  onTierChange,
  memeMode,
  onMemeModeToggle,
  isUpgradeModalOpen,
  setIsUpgradeModalOpen,
  isAITutorOpen,
  setIsAITutorOpen,
}) => {
  const location = useLocation();
  const isVirtualLab = location.pathname === '/virtual-lab' || location.pathname === '/sandbox';

  // Automatically scroll to top on route change to prevent landing at bottom of page
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-cyan-500 selection:text-white relative ${isVirtualLab ? 'h-screen overflow-hidden' : 'overflow-x-hidden'}`}>
      {/* Ambient Top Glow Orbs (Standard pages only) */}
      {!isVirtualLab && (
        <>
          <div className="fixed top-0 left-1/4 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/5 rounded-full blur-[128px] pointer-events-none z-0" />
          <div className="fixed top-20 right-1/4 translate-x-1/2 w-[550px] h-[350px] bg-indigo-500/5 rounded-full blur-[128px] pointer-events-none z-0" />
        </>
      )}
      
      {/* Navigation Bar (hidden on virtual-lab for full-screen immersive studio) */}
      {!isVirtualLab && (
        <Navbar
          currentTier={currentTier}
          onTierChange={onTierChange}
          memeMode={memeMode}
          onMemeModeToggle={onMemeModeToggle}
          onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
          onOpenAITutor={() => setIsAITutorOpen(true)}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/virtual-lab" element={<VirtualLabPage />} />
          <Route path="/sandbox" element={<VirtualLabPage />} />
          <Route
            path="/lab"
            element={
              <LabListPage
                currentTier={currentTier}
                onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
              />
            }
          />
          <Route
            path="/lab/:id"
            element={
              <ExperimentPage
                currentTier={currentTier}
                memeMode={memeMode}
                onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
              />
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
        </Routes>
      </main>

      {/* Footer (hidden on virtual-lab for full-screen immersive studio) */}
      {!isVirtualLab && <Footer />}

      {/* 24/7 AI Chemistry Tutor Widget & Modal */}
      {!isVirtualLab && (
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

    </div>
  );
};

export const App: React.FC = () => {
  const [currentTier, setCurrentTier] = useState<AppTier>(() => storageService.getStats().currentTier);
  const [memeMode, setMemeMode] = useState<boolean>(() => storageService.getStats().memeModeEnabled);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);

  const handleTierChange = (tier: AppTier) => {
    setCurrentTier(tier);
    storageService.setTier(tier);
  };

  const handleMemeModeToggle = () => {
    const nextState = storageService.toggleMemeMode();
    setMemeMode(nextState);
  };

  return (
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
      />
    </Router>
  );
};

export default App;
