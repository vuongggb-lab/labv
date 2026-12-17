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
import { useQualityProfile } from './realism/RenderPipeline';
import { LabEnvironment3D } from './environment/LabEnvironment3D';
import { FrontBenchCaddy3D } from './environment/FrontBenchCaddy3D';
import { VesselMesh3D } from './equipment/VesselMesh3D';
import { CHEMICAL_INVENTORY } from '../../data/virtualLabData';
import { sound } from '../../services/soundService';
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
  cameraPreset: 'default' | 'closeup' | 'overview' | 'left_shelf' | 'right_shelf';
  navMode: 'orbit' | 'pan';
  panOffsetSignal: { dx: number; dz: number; zoom: number; seq: number };
  controlsEnabled: boolean;
  controlsRefExternal: React.MutableRefObject<OrbitControlsImpl | null>;
}> = ({
  targetX,
  targetY,
  targetZ,
  resetSignal,
  cameraPreset,
  navMode,
  panOffsetSignal,
  controlsEnabled,
  controlsRefExternal,
}) => {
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

  // Khi người dùng bấm nút "Đặt lại góc nhìn" hoặc đổi góc nhìn nhanh (Cận cảnh / Toàn cảnh / Chuẩn)
  useEffect(() => {
    if (resetSignal === 0) return;
    desiredTarget.current.set(targetX, targetY, targetZ);
    if (cameraPreset === 'closeup') {
      desiredPos.current = new THREE.Vector3(targetX + 0.08, targetY + 0.28, isPortrait ? 2.15 : 1.75);
    } else if (cameraPreset === 'overview') {
      desiredPos.current = new THREE.Vector3(0, 1.85, isPortrait ? 5.1 : 4.55);
      desiredTarget.current.set(0, 0.68, 0);
    } else if (cameraPreset === 'left_shelf') {
      desiredTarget.current.set(-2.35, 1.35, 0.15);
      desiredPos.current = new THREE.Vector3(-0.35, 1.55, 1.45);
    } else if (cameraPreset === 'right_shelf') {
      desiredTarget.current = new THREE.Vector3(2.35, 1.35, 0.15);
      desiredPos.current = new THREE.Vector3(0.35, 1.55, 1.45);
    } else {
      desiredPos.current = isPortrait
        ? new THREE.Vector3(targetX + 0.08, targetY + 0.95, 4.55)
        : new THREE.Vector3(targetX + 0.15, targetY + 0.9, 3.85);
    }
    lerpUntil.current = performance.now() + 750;
  }, [resetSignal, cameraPreset, isPortrait, targetX, targetY, targetZ]);

  // Nút bấm dịch sang trái/phải & phóng to/thu nhỏ cho người mới chưa quen kéo 3D
  useEffect(() => {
    if (panOffsetSignal.seq === 0) return;
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    lerpUntil.current = 0;
    desiredPos.current = null;
    if (panOffsetSignal.dx !== 0) {
      ctrl.target.x = THREE.MathUtils.clamp(ctrl.target.x + panOffsetSignal.dx, -2.35, 2.35);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x + panOffsetSignal.dx, -4.42, 4.42);
    }
    if (panOffsetSignal.zoom !== 0) {
      const dir = new THREE.Vector3().subVectors(camera.position, ctrl.target);
      const len = THREE.MathUtils.clamp(dir.length() + panOffsetSignal.zoom, 1.3, 4.8);
      dir.setLength(len);
      camera.position.copy(ctrl.target).add(dir);
    }
    ctrl.update();
  }, [panOffsetSignal, camera]);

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
      panSpeed={1.1}
      zoomSpeed={0.9}
      mouseButtons={{
        LEFT: navMode === 'pan' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: navMode === 'pan' ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
      }}
      touches={{
        ONE: navMode === 'pan' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      minDistance={1.32}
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
  const qualityProfile = useQualityProfile();
  const [canvasKey, setCanvasKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [resetCamCount, setResetCamCount] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<'default' | 'closeup' | 'overview' | 'left_shelf' | 'right_shelf'>('default');
  const [navMode, setNavMode] = useState<'orbit' | 'pan'>('orbit');
  const [panSignal, setPanSignal] = useState({ dx: 0, dz: 0, zoom: 0, seq: 0 });
  const [showNavHelp, setShowNavHelp] = useState(false);
  const [showPipetteModal, setShowPipetteModal] = useState(false);
  const [pipetteChemId, setPipetteChemId] = useState('ind_phenolphthalein');
  const [pipetteDropMl, setPipetteDropMl] = useState(0.15);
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
          shadows={qualityProfile.shadowsEnabled}
          camera={{ position: [0.15, 1.56, 3.85], fov: 40, near: 0.1, far: 45 }}
          dpr={qualityProfile.dpr}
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
          <FrontBenchCaddy3D onOpenPipette={() => setShowPipetteModal(true)} />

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
            cameraPreset={cameraPreset}
            navMode={navMode}
            panOffsetSignal={panSignal}
            controlsEnabled={!isDragLocked}
            controlsRefExternal={orbitControlsRef}
          />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Thanh hướng dẫn & thao tác từng bước cho chai hóa chất đặt trên bàn */}
      <ManualBenchStepBar />

      {/* Hộp hướng dẫn điều khiển 3D nhanh cho người mới */}
      {showNavHelp && (
        <div className="absolute bottom-14 right-3 z-30 max-w-xs p-3 rounded-2xl bg-slate-950/95 border border-cyan-400/50 text-slate-100 text-[11px] shadow-2xl backdrop-blur-md space-y-1">
          <div className="font-extrabold text-cyan-300 flex items-center justify-between">
            <span>🎮 Mẹo điều khiển 3D dễ dàng</span>
            <button type="button" onClick={() => setShowNavHelp(false)} className="text-slate-400 hover:text-white px-1">✕</button>
          </div>
          <p>• <strong>Xoay góc:</strong> Giữ chuột trái kéo (hoặc 1 ngón tay).</p>
          <p>• <strong>Di chuyển ngang (sang bên):</strong> Bấm nút <strong>✋ Dịch ngang</strong> bên dưới rồi kéo chuột, hoặc bấm <strong>← / →</strong>.</p>
          <p>• <strong>Phóng to / Thu nhỏ:</strong> Cuộn con lăn chuột hoặc bấm <strong>+ / −</strong>.</p>
        </div>
      )}

      {/* Modal công cụ Ống nhỏ giọt Pipette định lượng (hút & nhỏ từng giọt 0.05–5 mL) */}
      {showPipetteModal && selectedVessel && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowPipetteModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-400/50 p-5 space-y-4 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-black text-rose-300">
                💉 {isEn ? 'Precision Pipette Dropper (0.05 – 5 mL)' : 'Ống Nhỏ Giọt Pipette Định Lượng (0.05 – 5 mL)'}
              </div>
              <button
                type="button"
                onClick={() => setShowPipetteModal(false)}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? '1. Select liquid to draw into pipette:' : '1. Chọn dung dịch cần hút lên Pipette:'}
              </label>
              <select
                value={pipetteChemId}
                onChange={(e) => setPipetteChemId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              >
                {CHEMICAL_INVENTORY.filter((c) => c.state !== 'solid').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.formula} — {isEn ? c.name.en : c.name.vi}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">
                {isEn ? '2. Exact drop volume:' : '2. Chọn lượng nhỏ chính xác:'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { v: 0.05, lbl: '1 giọt (0.05 mL)' },
                  { v: 0.15, lbl: '3 giọt (0.15 mL)' },
                  { v: 0.5, lbl: '0.5 mL' },
                  { v: 1.0, lbl: '1.0 mL' },
                  { v: 2.0, lbl: '2.0 mL' },
                  { v: 5.0, lbl: '5.0 mL' },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setPipetteDropMl(opt.v)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                      pipetteDropMl === opt.v
                        ? 'bg-rose-500 text-white border-rose-300'
                        : 'bg-slate-800 text-slate-200 border-slate-700'
                    }`}
                  >
                    {opt.lbl}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playDropSound();
                useLab3DStore.getState().addChemicalToVessel(selectedVessel.id, {
                  chemId: pipetteChemId,
                  volumeMl: pipetteDropMl,
                  molarity: 1,
                  skipShelfApproach: true,
                });
                setShowPipetteModal(false);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-cyan-500 text-slate-950 font-black text-xs shadow-lg"
            >
              💧 {isEn ? `Dispense ${pipetteDropMl} mL into ${selectedVessel.label}` : `Nhỏ ${pipetteDropMl} mL vào ${selectedVessel.label}`}
            </button>
          </div>
        </div>
      )}

      {/* Cụm điều khiển 3D trực quan: Chuyển Xoay / Dịch ngang (Pan) + Phím dịch nhanh + Góc nhìn */}
      <div className="absolute bottom-3 right-3 z-20 flex flex-wrap items-center justify-end gap-1.5 max-w-[95vw]">
        <div className="flex items-center bg-slate-950/85 border border-slate-700/90 rounded-full p-0.5 backdrop-blur-md shadow-lg">
          <button
            type="button"
            onClick={() => setNavMode('orbit')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-colors ${
              navMode === 'orbit' ? 'bg-cyan-500 text-slate-950' : 'text-slate-200 hover:text-white'
            }`}
            title="Chuột trái để xoay góc nhìn 3D"
          >
            🔄 Xoay
          </button>
          <button
            type="button"
            onClick={() => setNavMode('pan')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-colors ${
              navMode === 'pan' ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:text-white'
            }`}
            title="Chuột trái để kéo bàn dịch sang trái/phải"
          >
            ✋ Dịch ngang
          </button>
        </div>

        <div className="hidden sm:flex items-center bg-slate-950/85 border border-slate-700/90 rounded-full px-1 py-0.5 backdrop-blur-md shadow-lg text-[11px] font-black text-slate-200">
          <button
            type="button"
            onClick={() => setPanSignal((s) => ({ dx: -0.45, dz: 0, zoom: 0, seq: s.seq + 1 }))}
            className="px-2 py-0.5 hover:text-cyan-300"
            title="Dịch camera sang trái"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => setPanSignal((s) => ({ dx: 0.45, dz: 0, zoom: 0, seq: s.seq + 1 }))}
            className="px-2 py-0.5 hover:text-cyan-300"
            title="Dịch camera sang phải"
          >
            →
          </button>
          <span className="text-slate-600">|</span>
          <button
            type="button"
            onClick={() => setPanSignal((s) => ({ dx: 0, dz: 0, zoom: -0.45, seq: s.seq + 1 }))}
            className="px-2 py-0.5 hover:text-cyan-300"
            title="Phóng to"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setPanSignal((s) => ({ dx: 0, dz: 0, zoom: 0.45, seq: s.seq + 1 }))}
            className="px-2 py-0.5 hover:text-cyan-300"
            title="Thu nhỏ"
          >
            −
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setCameraPreset('left_shelf');
            setResetCamCount((c) => c + 1);
          }}
          className="hidden md:inline-flex px-2 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-amber-200 border border-amber-500/35 backdrop-blur-md text-[10.5px] font-bold shadow-lg"
          title="Lia camera nhìn thẳng Kệ Trái (Rắn & Kim loại)"
        >
          ◀ Kệ Trái
        </button>
        <button
          type="button"
          onClick={() => {
            setCameraPreset('right_shelf');
            setResetCamCount((c) => c + 1);
          }}
          className="hidden md:inline-flex px-2 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-emerald-200 border border-emerald-500/35 backdrop-blur-md text-[10.5px] font-bold shadow-lg"
          title="Lia camera nhìn thẳng Kệ Phải (Hữu cơ)"
        >
          Kệ Phải ▶
        </button>
        <button
          type="button"
          onClick={() => {
            setCameraPreset('closeup');
            setResetCamCount((c) => c + 1);
          }}
          className="px-2.5 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-cyan-200 border border-cyan-500/40 backdrop-blur-md text-[11px] font-bold shadow-lg active:scale-95"
          title="Zoom cận cảnh dụng cụ đang chọn"
        >
          🔍 Cận cảnh
        </button>
        <button
          type="button"
          onClick={() => {
            setCameraPreset('overview');
            setResetCamCount((c) => c + 1);
          }}
          className="hidden sm:inline-flex px-2.5 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-slate-200 border border-slate-700/80 backdrop-blur-md text-[11px] font-bold shadow-lg active:scale-95"
          title="Xem toàn cảnh bàn thí nghiệm"
        >
          🌐 Toàn cảnh
        </button>
        <button
          type="button"
          onClick={() => {
            setCameraPreset('default');
            setResetCamCount((c) => c + 1);
          }}
          className="px-2.5 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-slate-200 border border-slate-700/80 backdrop-blur-md text-[11px] font-bold flex items-center space-x-1 shadow-lg active:scale-95"
          title="Đặt lại góc nhìn chuẩn"
        >
          <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Đặt lại</span>
        </button>
        <button
          type="button"
          onClick={() => setShowNavHelp((v) => !v)}
          className="w-7 h-7 rounded-full bg-slate-950/85 hover:bg-slate-900 text-cyan-300 border border-slate-700/80 backdrop-blur-md text-xs font-black flex items-center justify-center shadow-lg"
          title="Xem mẹo điều khiển camera 3D"
        >
          ?
        </button>
      </div>

      {contextLost && (
        <div className="absolute inset-0 bg-[#0e1522]/90 flex items-center justify-center text-xs font-bold text-cyan-300">
          Đang khởi tạo lại đồ họa 3D 4K...
        </div>
      )}
    </div>
  );
};
