// src/components/Lab3D/LabScene3D.tsx
// Phòng thí nghiệm 3D chuẩn 4K Siêu Thực mặc định duy nhất — tích hợp tự khôi phục WebGL context & ErrorBoundary chống màn hình trắng
import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useLab3DStore } from '../../store/lab3DStore';
import { RenderPipeline } from './realism/RenderPipeline';
import { ULTRA_4K_PROFILE } from './realism/graphicsStore';
import { LabEnvironment3D } from './environment/LabEnvironment3D';
import { VesselMesh3D } from './equipment/VesselMesh3D';
import { PouringFunnelAndRod3D } from './reactions/ReactionEffects3D';
import { buildVessel } from './equipment/glassProfiles';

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

/** Điều khiển camera mượt: tự động bám tâm dụng cụ đang chọn */
const CameraRig: React.FC<{
  targetX: number;
  targetY: number;
  targetZ: number;
}> = ({ targetX, targetY, targetZ }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredTarget = useRef(new THREE.Vector3(targetX, targetY, targetZ));
  const lerpUntil = useRef(0);

  useEffect(() => {
    desiredTarget.current.set(targetX, targetY, targetZ);
    lerpUntil.current = performance.now() + 850;
  }, [targetX, targetY, targetZ]);

  useFrame(({ camera }, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    if (performance.now() < lerpUntil.current) {
      ctrl.target.lerp(desiredTarget.current, Math.min(1, delta * 5.2));
    }
    // Khóa chặt tâm ngắm và vị trí camera bên trong phòng thí nghiệm 360° (tuyệt đối không xuyên tường/trần ra khoảng trống!)
    ctrl.target.x = THREE.MathUtils.clamp(ctrl.target.x, -2.35, 2.35);
    ctrl.target.y = THREE.MathUtils.clamp(ctrl.target.y, 0.32, 2.05);
    ctrl.target.z = THREE.MathUtils.clamp(ctrl.target.z, -0.95, 1.85);

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -4.42, 4.42);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.24, 3.85);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -1.62, 5.12);
    ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan
      minDistance={1.35}
      maxDistance={4.15}
      maxPolarAngle={Math.PI / 2 - 0.03}
      minPolarAngle={0.08}
      target={[0, 0.66, 0]}
    />
  );
};

export const LabScene3D: React.FC = () => {
  const { vessels, selectedVesselId, selectVessel, pouringState, addingState, activePresetId, interactionMode } =
    useLab3DStore();
  const [canvasKey, setCanvasKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);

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
    <div className="w-full h-full min-h-[340px] sm:min-h-[440px] bg-[#0e1522] relative overflow-hidden select-none">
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

          {vessels.map((v, idx) => (
            <VesselMesh3D
              key={v.id}
              vessel={v}
              isSelected={v.id === selectedVesselId}
              totalVessels={vessels.length}
              addingAnim={addingState && addingState.vesselId === v.id ? addingState : null}
              isFlameTestMode={isFlameTestMode}
              isTripodSetupMode={isTripodSetupMode && idx === 0}
              onSelect={() => selectVessel(v.id)}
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

          <CameraRig targetX={focusPos[0]} targetY={focusPos[1]} targetZ={focusPos[2]} />
        </Canvas>
      </CanvasErrorBoundary>

      {contextLost && (
        <div className="absolute inset-0 bg-[#0e1522]/90 flex items-center justify-center text-xs font-bold text-cyan-300">
          Đang khởi tạo lại đồ họa 3D 4K...
        </div>
      )}
    </div>
  );
};
