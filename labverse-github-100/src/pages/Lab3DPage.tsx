// src/pages/Lab3DPage.tsx
// Bố cục Phòng Thí Nghiệm 3D thích ứng chuyên biệt 3 tầng thiết bị:
// 1. Điện thoại (< 768px): Không gian 3D luôn hiển thị 80–85% màn hình + Ngăn kéo trượt Bottom Sheet (Hóa chất/Dụng cụ, Sổ Lab, Đồ thị pH & Cân, AI)
// 2. iPad / Tablet (768px – 1180px): Bàn 3D tràn viền ở giữa + 2 Thanh bên dạng nổi (Floating Sidebars) có nút thu gọn >= 44x44px (Trái: Kho & Dụng cụ | Phải: Máy đo pH, Cân phân tích, Đồ thị chuẩn độ, Sổ Lab, AI)
// 3. Máy tính (> 1180px): Studio 3 cột kéo giãn kích thước tự do.
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FlaskConical,
  Activity,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightOpen,
} from 'lucide-react';
import { ChemicalInventoryPanel } from '../components/LabUI/ChemicalInventoryPanel';
import { Lab3DHud } from '../components/LabUI/Lab3DHud';
import { LabScene3D } from '../components/Lab3D/LabScene3D';
import { Lab3DAIChatbox } from '../components/AIChatbox/Lab3DAIChatbox';
import { MobileLabBottomSheet } from '../components/LabUI/MobileLabBottomSheet';
import { TabletTelemetrySidebar } from '../components/LabUI/TabletTelemetrySidebar';
import {
  Lab3DExplosionModal,
  Lab3DSafetyRulesModal,
  shouldShowSafetyRulesOnEntry,
} from '../components/LabUI/Lab3DSafetyRulesModal';
import { useLab3DStore } from '../store/lab3DStore';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

export const Lab3DPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const perf = useDevicePerformance();
  const { isAiChatOpen, loadPresetInto3D } = useLab3DStore();
  const [searchParams] = useSearchParams();
  const presetParam = searchParams.get('preset');

  useEffect(() => {
    if (presetParam) {
      loadPresetInto3D(presetParam);
    }
  }, [presetParam, loadPresetInto3D]);

  const [showSafetyRules, setShowSafetyRules] = useState<boolean>(() => shouldShowSafetyRulesOnEntry());

  // iPad / Tablet floating sidebars state (mặc định mở gọn trên iPad ngang, thu gọn 1 bên trên iPad dọc để 3D rộng rãi)
  const [tabletLeftOpen, setTabletLeftOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [tabletRightOpen, setTabletRightOpen] = useState<boolean>(true);

  // Desktop (> 1180px) resizable sidebars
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
      {/* ===================================================================== */}
      {/* 1. MOBILE LAYOUT (< 768px): 3D chiếm 80–85% màn hình + Bottom Sheet    */}
      {/* ===================================================================== */}
      {perf.isMobile && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          <Lab3DHud onOpenSafetyRules={() => setShowSafetyRules(true)} />
          {/* Vùng Canvas 3D chiếm trọn phần còn lại (~82% chiều cao màn hình), chừa 82px đáy cho thanh peek Bottom Sheet */}
          <div className="flex-1 relative min-h-0 overflow-hidden pb-[82px]">
            <LabScene3D />
          </div>
          <MobileLabBottomSheet />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. IPAD / TABLET LAYOUT (768px – 1180px): 2 Floating Sidebars thu gọn  */}
      {/* ===================================================================== */}
      {perf.isTablet && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          <Lab3DHud onOpenSafetyRules={() => setShowSafetyRules(true)} />

          <div className="flex-1 relative min-h-0 overflow-hidden">
            {/* Sân khấu 3D tràn viền 100% ở giữa (không bị giật/resize WebGL khi đóng mở sidebar) */}
            <LabScene3D />

            {/* Thanh bên TRÁI dạng nổi: Kho Hóa Chất & Dụng Cụ */}
            {tabletLeftOpen ? (
              <aside className="absolute top-2.5 bottom-16 left-2.5 w-[288px] z-30 rounded-2xl overflow-hidden border border-slate-700/90 shadow-2xl bg-slate-900/92 backdrop-blur-xl flex flex-col">
                <button
                  type="button"
                  onClick={() => setTabletLeftOpen(false)}
                  className="touch-target-44 w-11 h-11 absolute top-2 right-2 z-20 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 flex items-center justify-center"
                  title={isEn ? 'Collapse Chemical Cabinet' : 'Thu gọn Kho hóa chất'}
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
                <ChemicalInventoryPanel />
              </aside>
            ) : (
              <button
                type="button"
                onClick={() => setTabletLeftOpen(true)}
                className="touch-target-44 absolute top-3 left-3 z-30 px-3.5 py-2.5 rounded-2xl bg-slate-950/90 hover:bg-slate-900 text-cyan-200 border border-cyan-500/50 backdrop-blur-md font-extrabold text-xs shadow-xl flex items-center gap-2 active:scale-95"
              >
                <FlaskConical className="w-4 h-4 text-cyan-400" />
                <span>{isEn ? 'Chemicals & Tools' : 'Hóa chất & Dụng cụ'}</span>
              </button>
            )}

            {/* Thanh bên PHẢI dạng nổi: Máy đo pH, Cân phân tích, Đồ thị chuẩn độ, Sổ Lab & AI */}
            {tabletRightOpen ? (
              <aside className="absolute top-2.5 bottom-16 right-2.5 w-[304px] z-30 flex flex-col">
                <TabletTelemetrySidebar onCollapse={() => setTabletRightOpen(false)} />
              </aside>
            ) : (
              <button
                type="button"
                onClick={() => setTabletRightOpen(true)}
                className="touch-target-44 absolute top-3 right-3 z-30 px-3.5 py-2.5 rounded-2xl bg-slate-950/90 hover:bg-slate-900 text-emerald-200 border border-emerald-500/50 backdrop-blur-md font-extrabold text-xs shadow-xl flex items-center gap-2 active:scale-95"
              >
                <Activity className="w-4 h-4 text-emerald-400" />
                <PanelRightOpen className="w-4 h-4 text-emerald-400" />
                <span>{isEn ? 'Meters · pH · Notes' : 'Máy đo · Đồ thị pH'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. DESKTOP STUDIO LAYOUT (> 1180px): 3 cột kéo giãn kích thước tự do   */}
      {/* ===================================================================== */}
      {perf.isDesktop && (
        <div className="flex-1 flex flex-row min-h-0 overflow-hidden relative">
          {isLeftOpen ? (
            <aside
              style={{ width: `${leftWidth}px` }}
              className="shrink-0 h-full relative min-h-0 overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setIsLeftOpen(false)}
                className="flex absolute top-3 right-3 z-20 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700"
                title={isEn ? 'Collapse Chemical Cabinet' : 'Thu gọn Kho hóa chất'}
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
              <ChemicalInventoryPanel />
            </aside>
          ) : (
            <button
              type="button"
              onClick={() => setIsLeftOpen(true)}
              className="flex fixed bottom-4 left-4 z-40 px-3.5 py-2.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm shadow-xl items-center space-x-2"
              title={isEn ? 'Open Chemical Cabinet' : 'Mở Kho hóa chất'}
            >
              <PanelLeftOpen className="w-4 h-4" />
              <span>{isEn ? 'Open Chemicals' : 'Mở Kho Hóa Chất'}</span>
            </button>
          )}

          {isLeftOpen && (
            <div
              onMouseDown={() => startResize('left')}
              title={isEn ? 'Drag to resize cabinet width' : 'Kéo để chỉnh bề rộng Kho hóa chất'}
              className="flex w-1.5 bg-slate-800 hover:bg-cyan-500 cursor-col-resize items-center justify-center transition-colors shrink-0 z-30"
            >
              <div className="w-0.5 h-10 bg-slate-500 rounded-full" />
            </div>
          )}

          <main className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden">
            <Lab3DHud onOpenSafetyRules={() => setShowSafetyRules(true)} />
            <div className="flex-1 relative min-h-0 overflow-hidden">
              <LabScene3D />
            </div>
          </main>

          {isAiChatOpen && (
            <div
              onMouseDown={() => startResize('right')}
              title={isEn ? 'Drag to resize AI panel' : 'Kéo để chỉnh bề rộng Trợ lý AI'}
              className="flex w-1.5 bg-slate-800 hover:bg-teal-500 cursor-col-resize items-center justify-center transition-colors shrink-0 z-30"
            >
              <div className="w-0.5 h-10 bg-slate-500 rounded-full" />
            </div>
          )}

          {isAiChatOpen ? (
            <aside
              style={{ width: `${rightWidth}px` }}
              className="shrink-0 h-full min-h-0 overflow-hidden flex flex-col"
            >
              <Lab3DAIChatbox />
            </aside>
          ) : (
            <Lab3DAIChatbox />
          )}
        </div>
      )}

      {/* Modal Quy Tắc An Toàn Phòng Thí Nghiệm 3D & Thông Báo Nổ Vỡ Bình */}
      <Lab3DSafetyRulesModal open={showSafetyRules} onClose={() => setShowSafetyRules(false)} />
      <Lab3DExplosionModal />
    </div>
  );
};

export default Lab3DPage;
