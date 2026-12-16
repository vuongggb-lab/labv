// src/pages/Lab3DPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FlaskConical, Box, BotMessageSquare, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ChemicalInventoryPanel } from '../components/LabUI/ChemicalInventoryPanel';
import { Lab3DHud } from '../components/LabUI/Lab3DHud';
import { LabScene3D } from '../components/Lab3D/LabScene3D';
import { Lab3DAIChatbox } from '../components/AIChatbox/Lab3DAIChatbox';
import {
  Lab3DExplosionModal,
  Lab3DSafetyRulesModal,
  shouldShowSafetyRulesOnEntry,
} from '../components/LabUI/Lab3DSafetyRulesModal';
import { useLab3DStore } from '../store/lab3DStore';

export const Lab3DPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { isAiChatOpen, setIsAiChatOpen, loadPresetInto3D, vessels, selectedVesselId } = useLab3DStore();
  const [searchParams] = useSearchParams();
  const presetParam = searchParams.get('preset');

  useEffect(() => {
    if (presetParam) {
      loadPresetInto3D(presetParam);
    }
  }, [presetParam, loadPresetInto3D]);

  const [mobileZone, setMobileZone] = useState<'bench' | 'inventory' | 'ai'>('bench');
  const [showSafetyRules, setShowSafetyRules] = useState<boolean>(() => shouldShowSafetyRulesOnEntry());
  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];
  const chemCount = selectedVessel?.contents.length || 0;

  // Resizable & collapsible sidebars for Desktop
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [leftWidth, setLeftWidth] = useState(310);
  const [rightWidth, setRightWidth] = useState(340);
  const draggingRef = useRef<'left' | 'right' | null>(null);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      if (draggingRef.current === 'left') {
        const next = Math.min(480, Math.max(240, e.clientX));
        setLeftWidth(next);
      } else if (draggingRef.current === 'right') {
        const next = Math.min(540, Math.max(260, window.innerWidth - e.clientX));
        setRightWidth(next);
      }
    };
    const onMouseUp = () => {
      draggingRef.current = null;
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const startResize = (side: 'left' | 'right') => {
    draggingRef.current = side;
    document.body.style.cursor = 'col-resize';
  };

  return (
    <div className="lab3d-shell flex-1 flex flex-col bg-slate-950 text-white overflow-hidden pt-safe">
      {/* Main Responsive 3-Zone Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
        {/* Left: Resizable Chemical Inventory */}
        {isLeftOpen ? (
          <aside
            style={{ '--panel-w': `${leftWidth}px` } as React.CSSProperties}
            className={`w-full lg:w-[var(--panel-w)] lg:shrink-0 lg:h-full relative min-h-0 overflow-hidden ${
              mobileZone === 'inventory' ? 'flex-1 flex flex-col' : 'hidden lg:flex lg:flex-col'
            }`}
          >
            <button
              type="button"
              onClick={() => setIsLeftOpen(false)}
              className="hidden lg:flex absolute top-3 right-3 z-20 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700"
              title={isEn ? 'Collapse Chemical Cabinet' : 'Thu gọn Kho hóa chất'}
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
            <ChemicalInventoryPanel onActionDone={() => setMobileZone('bench')} />
          </aside>
        ) : (
          <button
            type="button"
            onClick={() => setIsLeftOpen(true)}
            className="hidden lg:flex fixed bottom-4 left-4 z-40 px-3.5 py-2.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm shadow-xl items-center space-x-2"
            title={isEn ? 'Open Chemical Cabinet' : 'Mở Kho hóa chất'}
          >
            <PanelLeftOpen className="w-4 h-4" />
            <span>{isEn ? 'Open Chemicals' : 'Mở Kho Hóa Chất'}</span>
          </button>
        )}

        {/* Drag Handle for Left Panel */}
        {isLeftOpen && (
          <div
            onMouseDown={() => startResize('left')}
            title={isEn ? 'Drag to resize cabinet width' : 'Kéo để chỉnh bề rộng Kho hóa chất'}
            className="hidden lg:flex w-1.5 bg-slate-800 hover:bg-cyan-500 cursor-col-resize items-center justify-center transition-colors shrink-0 z-30"
          >
            <div className="w-0.5 h-10 bg-slate-500 rounded-full" />
          </div>
        )}

        {/* Center: HUD + 3D Scene */}
        <main
          className={`flex-1 flex-col min-w-0 min-h-0 lg:h-full overflow-hidden ${
            mobileZone === 'bench' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <Lab3DHud onOpenSafetyRules={() => setShowSafetyRules(true)} />
          <div className="flex-1 relative min-h-0 overflow-hidden">
            <LabScene3D />
          </div>
        </main>

        {/* Drag Handle for Right AI Panel */}
        {isAiChatOpen && (
          <div
            onMouseDown={() => startResize('right')}
            title={isEn ? 'Drag to resize AI panel' : 'Kéo để chỉnh bề rộng Trợ lý AI'}
            className="hidden lg:flex w-1.5 bg-slate-800 hover:bg-teal-500 cursor-col-resize items-center justify-center transition-colors shrink-0 z-30"
          >
            <div className="w-0.5 h-10 bg-slate-500 rounded-full" />
          </div>
        )}

        {/* Right: Resizable AI Chatbox (Luôn mở đầy đủ khi chọn tab AI trên điện thoại) */}
        {(isAiChatOpen || mobileZone === 'ai') && (
          <aside
            style={{ '--panel-w': `${rightWidth}px` } as React.CSSProperties}
            className={`w-full lg:w-[var(--panel-w)] lg:shrink-0 lg:h-full min-h-0 overflow-hidden ${
              mobileZone === 'ai'
                ? 'flex-1 flex flex-col'
                : isAiChatOpen
                ? 'hidden lg:flex lg:flex-col'
                : 'hidden'
            }`}
          >
            <Lab3DAIChatbox
              forceOpenMobile={mobileZone === 'ai'}
              onMobileClose={() => setMobileZone('bench')}
            />
          </aside>
        )}
        {!isAiChatOpen && (
          <div className="hidden lg:block">
            <Lab3DAIChatbox />
          </div>
        )}
      </div>

      {/* Mobile Ergonomic Bottom Navigation Bar (Thuận tay cầm dọc & xoay ngang điện thoại) */}
      <nav className="lg:hidden grid grid-cols-3 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 px-2 pt-1.5 pb-safe gap-1.5 shrink-0 z-30">
        <button
          type="button"
          onClick={() => setMobileZone('inventory')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all active:scale-95 ${
            mobileZone === 'inventory'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-800/90 text-slate-200'
          }`}
        >
          <FlaskConical className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Chemicals' : 'Hóa chất'}</span>
          {chemCount > 0 && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                mobileZone === 'inventory' ? 'bg-slate-950/20 text-slate-950' : 'bg-cyan-500/25 text-cyan-300'
              }`}
            >
              {chemCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileZone('bench')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all active:scale-95 ${
            mobileZone === 'bench'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-800/90 text-slate-200'
          }`}
        >
          <Box className="w-4 h-4 shrink-0" />
          <span>{isEn ? '3D Bench' : 'Bàn Lab 3D'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setIsAiChatOpen(true);
            setMobileZone('ai');
          }}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all active:scale-95 ${
            mobileZone === 'ai'
              ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
              : 'bg-slate-800/90 text-slate-200'
          }`}
        >
          <BotMessageSquare className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'AI Tutor' : 'Trợ lý AI'}</span>
        </button>
      </nav>

      {/* Modal Quy Tắc An Toàn Phòng Thí Nghiệm 3D & Thông Báo Nổ Vỡ Bình */}
      <Lab3DSafetyRulesModal open={showSafetyRules} onClose={() => setShowSafetyRules(false)} />
      <Lab3DExplosionModal />
    </div>
  );
};

export default Lab3DPage;
