// src/components/Lab3D/LabScene3D.tsx
// Phòng thí nghiệm 3D chuẩn 4K Siêu Thực mặc định duy nhất — tích hợp tự khôi phục WebGL context & ErrorBoundary chống màn hình trắng
import React, { Component, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLab3DStore } from '../../store/lab3DStore';
import { RenderPipeline } from './realism/RenderPipeline';
import { ULTRA_4K_PROFILE } from './realism/graphicsStore';
import { LabEnvironment3D } from './environment/LabEnvironment3D';
import { VesselMesh3D } from './equipment/VesselMesh3D';
import { BenchReagentMesh3D } from './equipment/BenchReagentMesh3D';
import { PouringFunnelAndRod3D } from './reactions/ReactionEffects3D';
import { buildVessel } from './equipment/glassProfiles';
import { ManualBenchStepBar } from '../LabUI/ManualBenchStepBar';

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#0e1522] text-slate-200 p-6 text-center space-y-3">
          <div className="text-sm font-bold">Trình duyệt vừa làm mới bộ nhớ đồ họa 3D.</div>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold"
          >
            Khôi phục phòng Lab 3D
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Điều khiển camera mượt: tự động bám tâm dụng cụ & tự cân chỉnh góc nhìn khi xoay dọc/ngang điện thoại */
const CameraRig: React.FC<{
  targetX: number;
  targetY: number;
  targetZ: number;
  resetSignal: number;
  controlsEnabled: boolean;
  controlsRefExternal: React.MutableRefObject<OrbitControlsImpl | null>;
}> = ({ targetX, targetY, targetZ, resetSignal, controlsEnabled, controlsRefExternal }) => {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredTarget = useRef(new THREE.Vector3(targetX, targetY, targetZ));
  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const lerpUntil = useRef(0);
  const prevPortraitRef = useRef<boolean | null>(null);

  useEffect(() => {
    controlsRefExternal.current = controlsRef.current;
    return () => {
      controlsRefExternal.current = null;
    };
  }, [controlsRefExternal]);

  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.92;

  useEffect(() => {
    desiredTarget.current.set(targetX, targetY, targetZ);
    lerpUntil.current = performance.now() + 850;
  }, [targetX, targetY, targetZ]);

  // Tự động mở rộng FOV và lùi nhẹ camera khi xoay điện thoại sang chế độ dọc (portrait)
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    if (persp.isPerspectiveCamera) {
      const nextFov = isPortrait
        ? THREE.MathUtils.clamp(Math.round(40 / Math.pow(Math.max(0.42, aspect), 0.44)), 46, 62)
        : 40;
      if (Math.abs(persp.fov - nextFov) >= 0.5) {
        persp.fov = nextFov;
        persp.updateProjectionMatrix();
      }
    }

    if (prevPortraitRef.current !== isPortrait) {
      prevPortraitRef.current = isPortrait;
      desiredPos.current = isPortrait
        ? new THREE.Vector3(targetX + 0.08, targetY + 0.95, 4.55)
        : new THREE.Vector3(targetX + 0.15, targetY + 0.9, 3.85);
      lerpUntil.current = performance.now() + 750;
    }
  }, [aspect, isPortrait, camera, targetX, targetY]);

  // Khi người dùng bấm nút "Đặt lại góc nhìn"
  useEffect(() => {
    if (resetSignal === 0) return;
    desiredTarget.current.set(targetX, targetY, targetZ);
    desiredPos.current = isPortrait
      ? new THREE.Vector3(targetX + 0.08, targetY + 0.95, 4.55)
      : new THREE.Vector3(targetX + 0.15, targetY + 0.9, 3.85);
    lerpUntil.current = performance.now() + 750;
  }, [resetSignal, isPortrait, targetX, targetY, targetZ]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    controlsRefExternal.current = ctrl;
    if (!controlsEnabled) return;
    if (performance.now() < lerpUntil.current) {
      const step = Math.min(1, delta * 5.2);
      ctrl.target.lerp(desiredTarget.current, step);
      if (desiredPos.current) {
        camera.position.lerp(desiredPos.current, step);
        if (camera.position.distanceTo(desiredPos.current) < 0.03) {
          desiredPos.current = null;
        }
      }
    } else {
      desiredPos.current = null;
    }
    // Khóa chặt tâm ngắm và vị trí camera bên trong phòng thí nghiệm 360° (tuyệt đối không xuyên tường/trần ra khoảng trống!)
    ctrl.target.x = THREE.MathUtils.clamp(ctrl.target.x, -2.35, 2.35);
    ctrl.target.y = THREE.MathUtils.clamp(ctrl.target.y, 0.32, 2.05);
    ctrl.target.z = THREE.MathUtils.clamp(ctrl.target.z, -0.95, 1.85);

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -4.42, 4.42);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.24, 3.85);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -1.62, 5.38);
    ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={controlsEnabled}
      enableDamping
      dampingFactor={0.06}
      enablePan
      rotateSpeed={isPortrait ? 0.85 : 1}
      zoomSpeed={0.9}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      minDistance={1.25}
      maxDistance={isPortrait ? 5.25 : 4.15}
      maxPolarAngle={Math.PI / 2 - 0.03}
      minPolarAngle={0.08}
      target={[0, 0.66, 0]}
    />
  );
};

export const LabScene3D: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const {
    vessels,
    selectedVesselId,
    selectVessel,
    benchReagents,
    selectedReagentId,
    activeDrag,
    pouringState,
    addingState,
    activePresetId,
    interactionMode,
  } = useLab3DStore();
  const [canvasKey, setCanvasKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [resetCamCount, setResetCamCount] = useState(0);
  const [isDragLocked, setIsDragLocked] = useState(false);
  const orbitControlsRef = useRef<OrbitControlsImpl | null>(null);

  const handleDragLockChange = useCallback((locked: boolean) => {
    if (orbitControlsRef.current) {
      orbitControlsRef.current.enabled = !locked;
    }
    setIsDragLocked(locked);
  }, []);

  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];
  const fromVessel = pouringState ? vessels.find((v) => v.id === pouringState.fromId) : null;
  const toVessel = pouringState ? vessels.find((v) => v.id === pouringState.toId) : null;
  const isFlameTestMode = interactionMode === 'guided' && activePresetId === 'flame_test_ia_iia';
  const isTripodSetupMode = interactionMode === 'guided' && activePresetId === 'cuso4_heating';

  const toBuilt = toVessel ? buildVessel(toVessel.kind, 64) : null;
  const focusPos: [number, number, number] = selectedVessel
    ? [
        selectedVessel.position[0],
        selectedVessel.kind === 'burette' ? 1.3 : selectedVessel.isHeated ? 0.84 : 0.66,
        selectedVessel.position[2],
      ]
    : [0, 0.66, 0];

  return (
    <div className="w-full h-full min-h-0 bg-[#0e1522] relative overflow-hidden select-none touch-none">
      <CanvasErrorBoundary onReset={() => setCanvasKey((k) => k + 1)}>
        <Canvas
          key={canvasKey}
          shadows
          camera={{ position: [0.15, 1.56, 3.85], fov: 40, near: 0.1, far: 45 }}
          dpr={ULTRA_4K_PROFILE.dpr}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
              setTimeout(() => {
                setContextLost(false);
                setCanvasKey((k) => k + 1);
              }, 350);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <RenderPipeline />
          <LabEnvironment3D />

          {vessels.map((v, idx) => {
            const dropTargetStatus: 'none' | 'ready' | 'locked' =
              activeDrag && activeDrag.hoveredTargetVesselId === v.id
                ? activeDrag.requiresUncap
                  ? 'locked'
                  : 'ready'
                : 'none';
            return (
              <VesselMesh3D
                key={v.id}
                vessel={v}
                isSelected={v.id === selectedVesselId}
                totalVessels={vessels.length}
                addingAnim={addingState && addingState.vesselId === v.id ? addingState : null}
                isFlameTestMode={isFlameTestMode}
                isTripodSetupMode={isTripodSetupMode && idx === 0}
                dropTargetStatus={dropTargetStatus}
                isManualDraggable={interactionMode === 'manual'}
                onDragLockChange={handleDragLockChange}
                onSelect={() => selectVessel(v.id)}
              />
            );
          })}

          {/* Các chai / lọ hóa chất đặt trực tiếp trên bàn trong chế độ Tự thao tác */}
          {interactionMode === 'manual' &&
            benchReagents.map((reagent) => (
              <BenchReagentMesh3D
                key={reagent.id}
                reagent={reagent}
                isSelected={reagent.id === selectedReagentId}
                isDispensing={addingState?.fromBenchReagentId === reagent.id}
                isEn={isEn}
                onDragLockChange={handleDragLockChange}
              />
            ))}

          {pouringState && fromVessel && toVessel && toBuilt && (
            <PouringFunnelAndRod3D
              fromPos={fromVessel.position}
              toPos={toVessel.position}
              toRimY={toBuilt.rimY}
              colorHex={pouringState.colorHex}
            />
          )}

          <CameraRig
            targetX={focusPos[0]}
            targetY={focusPos[1]}
            targetZ={focusPos[2]}
            resetSignal={resetCamCount}
            controlsEnabled={!isDragLocked}
            controlsRefExternal={orbitControlsRef}
          />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Thanh hướng dẫn & thao tác từng bước cho chai hóa chất đặt trên bàn */}
      <ManualBenchStepBar />

      {/* Nút đặt lại góc nhìn tiện tay cho điện thoại xoay dọc/ngang */}
      <button
        type="button"
        onClick={() => setResetCamCount((c) => c + 1)}
        className="absolute bottom-3 right-3 z-20 px-2.5 py-1.5 rounded-full bg-slate-950/75 hover:bg-slate-900 text-slate-200 border border-slate-700/80 backdrop-blur-md text-[11px] font-bold flex items-center space-x-1 shadow-lg active:scale-95 transition-transform"
        title="Đặt lại góc nhìn chuẩn"
      >
        <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
        <span className="hidden sm:inline">Góc nhìn</span>
      </button>

      {contextLost && (
        <div className="absolute inset-0 bg-[#0e1522]/90 flex items-center justify-center text-xs font-bold text-cyan-300">
          Đang khởi tạo lại đồ họa 3D 4K...
        </div>
      )}
    </div>
  );
};
