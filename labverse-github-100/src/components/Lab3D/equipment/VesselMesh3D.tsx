// src/components/Lab3D/equipment/VesselMesh3D.tsx
// Hiển thị dụng cụ thủy tinh / sứ chuẩn PBR 4K Siêu Thực:
// - Thủy tinh Borosilicate 3.3 quang học trong vắt, tách biên sắc nét
// - Vạch chia men trắng chuẩn Pyrex cân đúng tỉ lệ thực không méo chữ
// - Chất lỏng khúc xạ Beer–Lambert + ánh caustic màu đổ nhẹ xuống mặt bàn đá
// - Phản ứng tráng gương bạc phủ dần, vi bọt khí bám điện cực, mưa vàng, rắn carbon, lửa kiềm HDR
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useLab3DStore, type AddingAnimationState, type LabVessel3D } from '../../../store/lab3DStore';
import {
  clampBenchXZ,
  findBestTargetVessel,
  raycastToBenchPlane,
  type VesselDropAnchor,
} from './benchInteraction';
import {
  buildInnerCoatingGeometry,
  buildLiquidGeometry,
  buildVessel,
  CalibratedDecalGeometry,
  computeCalibratedDecal,
} from './glassProfiles';
import { createFresnelGlassMaterial, getMetalMaterial, sharedMaterials } from './materials';
import {
  AlcoholLamp,
  CorkRing,
  ElectrolysisKit,
  FlameTestLoop,
  HOTPLATE_TOP,
  Hotplate,
  RetortStand,
  StirringRod,
  TestTubeRack,
  TripodGauze,
} from './LabHardware';
import {
  AlkaliReactionEffect,
  BoilingFX3D,
  CarbonSnakeEffect,
  ElectrolysisBubbles,
  ExplosionShatterFX3D,
  GasAndVaporSystem,
  GoldenRainEffect,
  RealisticPrecipitate,
} from '../reactions/ReactionEffects3D';
import { ChemicalDeliveryAnim3D } from '../reactions/ChemicalDeliveryAnim3D';
import { MicroIonOverlay3D } from '../reactions/MicroIonOverlay3D';
import { getGlowTexture, getGraduationTexture } from '../realism/proceduralTextures';
import { useQualityProfile } from '../realism/RenderPipeline';

const glassShellMat = createFresnelGlassMaterial({
  color: '#f5fbff',
  edgeTint: '#c8ebe5',
  baseAlpha: 0.012,
  fresnelAlpha: 0.28,
  fresnelPower: 3.3,
  roughness: 0.04,
  envMapIntensity: 1.15,
  specBoost: 0.95,
  edgeDarken: 0.36,
});

/** Nhãn vạch chia men trắng chuẩn Pyrex — hiệu chuẩn 1:1 chính xác tuyệt đối theo thể tích thật */
const GraduationDecal: React.FC<{
  decal: CalibratedDecalGeometry;
}> = ({ decal }) => {
  const { y0, y1, r0, r1, maxVolume, reversed, ticks } = decal;
  const height = Math.max(0.05, y1 - y0);
  const rAvg = (r0 + r1) * 0.5;
  const thetaLen = Math.PI * 0.46;
  const arcWidth = rAvg * thetaLen;
  const aspect = arcWidth / height;
  const tex = useMemo(
    () => getGraduationTexture(maxVolume, ticks, aspect, reversed, '#ffffff'),
    [maxVolume, ticks, aspect, reversed]
  );
  const thetaStart = -thetaLen / 2;

  return (
    <mesh position={[0, y0 + height / 2, 0]} renderOrder={16} userData={{ noAO: true }}>
      <cylinderGeometry args={[r1, r0, height, 32, 1, true, thetaStart, thetaLen]} />
      <meshBasicMaterial map={tex} transparent opacity={0.98} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
};

/** Khóa Teflon (PTFE stopcock) cho Buret và Phễu chiết */
const StopcockValve: React.FC<{ y: number; scale?: number }> = ({ y, scale = 1 }) => (
  <group position={[0, y, 0]} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.ptfe} castShadow>
      <cylinderGeometry args={[0.022, 0.022, 0.085, 20]} />
    </mesh>
    <mesh position={[0.055, 0, 0]} material={sharedMaterials.blueEnamel} castShadow>
      <boxGeometry args={[0.024, 0.095, 0.022]} />
    </mesh>
    <mesh position={[-0.046, 0, 0]} material={sharedMaterials.blueEnamel}>
      <cylinderGeometry args={[0.015, 0.015, 0.018, 14]} />
    </mesh>
  </group>
);

export const VesselMesh3D: React.FC<{
  vessel: LabVessel3D;
  isSelected: boolean;
  totalVessels?: number;
  addingAnim?: AddingAnimationState | null;
  isFlameTestMode?: boolean;
  isTripodSetupMode?: boolean;
  dropTargetStatus?: 'none' | 'ready' | 'locked';
  isManualDraggable?: boolean;
  onDragLockChange?: (locked: boolean) => void;
  onSelect: () => void;
}> = ({
  vessel,
  isSelected,
  totalVessels = 1,
  addingAnim,
  isFlameTestMode,
  isTripodSetupMode,
  dropTargetStatus = 'none',
  isManualDraggable = false,
  onDragLockChange,
  onSelect,
}) => {
  const { camera, gl } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const vesselGroupRef = useRef<THREE.Group>(null);
  const dropRimRingRef = useRef<THREE.Mesh>(null);
  const dropBaseRingRef = useRef<THREE.Mesh>(null);
  const liquidMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const liquidMeshRef = useRef<THREE.Mesh>(null);
  const liquidGroupRef = useRef<THREE.Group>(null);
  const prevVolRef = useRef<number>(vessel.liquidVolumeMl);
  const riseScaleRef = useRef<number>(1);
  const silverMeshRef = useRef<THREE.Mesh>(null);
  const silverProgressRef = useRef(0);
  const labelDivRef = useRef<HTMLDivElement>(null);
  const lastLabelOpacityRef = useRef(-1);
  const tmpWorldPos = useMemo(() => new THREE.Vector3(), []);

  // Direct 3D vessel drag state (reposition on bench or drag onto another vessel to pour)
  const vesselDraggingRef = useRef(false);
  const [isVesselDragging, setIsVesselDragging] = useState(false);
  const [pourHoverAnchor, setPourHoverAnchor] = useState<VesselDropAnchor | null>(null);
  const vesselDragPosRef = useRef(new THREE.Vector3(vessel.position[0], 0, vessel.position[2]));
  const pourHoverAnchorRef = useRef<VesselDropAnchor | null>(null);
  const activeVesselDragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      activeVesselDragCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!vesselDraggingRef.current) {
      vesselDragPosRef.current.set(vessel.position[0], 0, vessel.position[2]);
    }
  }, [vessel.position[0], vessel.position[2]]);

  const handleVesselPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!isManualDraggable || vessel.isShattered || Boolean(addingAnim)) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    const dom = gl.domElement;
    const startX = e.clientX;
    const startY = e.clientY;
    const hitTmp = new THREE.Vector3();
    const rayTmp = new THREE.Ray();

    let offsetX = 0;
    let offsetZ = 0;
    if (raycastToBenchPlane(startX, startY, camera, dom, 0, hitTmp, rayTmp)) {
      offsetX = vessel.position[0] - hitTmp.x;
      offsetZ = vessel.position[2] - hitTmp.z;
    }

    let hasDragged = false;
    let lastTargetId: string | null = null;
    vesselDraggingRef.current = true;
    onDragLockChange?.(true);

    const onPointerMove = (ev: PointerEvent) => {
      const distPx = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!hasDragged && distPx > 8) {
        hasDragged = true;
        setIsVesselDragging(true);
        useLab3DStore.getState().selectVessel(vessel.id);
        useLab3DStore.getState().setActiveDrag({
          kind: 'vessel',
          id: vessel.id,
          hoveredTargetVesselId: null,
        });
      }
      if (!hasDragged) return;

      const hitPlane = raycastToBenchPlane(ev.clientX, ev.clientY, camera, dom, 0, hitTmp, rayTmp);
      if (hitPlane && hitTmp.z > -3.5 && hitTmp.z < 4.5 && Math.abs(hitTmp.x) < 6) {
        const [cx, cz] = clampBenchXZ(hitTmp.x + offsetX, hitTmp.z + offsetZ);
        vesselDragPosRef.current.set(cx, 0, cz);
      }

      const store = useLab3DStore.getState();
      const canPour = vessel.contents.length > 0 && !store.pouringState;
      const anchor = canPour
        ? findBestTargetVessel(
            rayTmp,
            vesselDragPosRef.current.x,
            vesselDragPosRef.current.z,
            store.vessels,
            vessel.id
          )
        : null;
      const validAnchor = anchor && !anchor.vessel.isShattered ? anchor : null;
      pourHoverAnchorRef.current = validAnchor;

      const nextTargetId = validAnchor?.vessel.id ?? null;
      if (nextTargetId !== lastTargetId) {
        lastTargetId = nextTargetId;
        setPourHoverAnchor(validAnchor);
        store.setActiveDrag({
          kind: 'vessel',
          id: vessel.id,
          hoveredTargetVesselId: nextTargetId,
        });
      }
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      activeVesselDragCleanupRef.current = null;
    };

    const finishDrag = () => {
      cleanupListeners();

      vesselDraggingRef.current = false;
      setIsVesselDragging(false);

      const store = useLab3DStore.getState();
      const targetAnchor = pourHoverAnchorRef.current;
      pourHoverAnchorRef.current = null;
      setPourHoverAnchor(null);
      store.setActiveDrag(null);
      requestAnimationFrame(() => onDragLockChange?.(false));

      if (!hasDragged) {
        onSelect();
        return;
      }

      if (targetAnchor && vessel.contents.length > 0) {
        vesselDragPosRef.current.set(vessel.position[0], 0, vessel.position[2]);
        store.pourBetweenVessels(vessel.id, targetAnchor.vessel.id);
      } else {
        store.moveVessel(vessel.id, [
          vesselDragPosRef.current.x,
          0,
          vesselDragPosRef.current.z,
        ]);
      }
    };

    activeVesselDragCleanupRef.current = () => {
      cleanupListeners();
      vesselDraggingRef.current = false;
      pourHoverAnchorRef.current = null;
      useLab3DStore.getState().setActiveDrag(null);
      onDragLockChange?.(false);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  };

  const qualityProfile = useQualityProfile();
  const isMicroIonView = useLab3DStore((s) => s.isMicroIonView);
  const built = useMemo(() => buildVessel(vessel.kind, qualityProfile.geometryDetail), [vessel.kind, qualityProfile.geometryDetail]);
  useEffect(() => {
    return () => {
      built.shellGeometry.dispose();
    };
  }, [built]);
  const calibratedDecal = useMemo(() => computeCalibratedDecal(built), [built]);
  const causticGlowTex = useMemo(() => getGlowTexture(), []);

  const isTube = vessel.kind === 'test_tube';
  const isRound = vessel.kind === 'round_flask';

  const useWaterBath =
    vessel.heaterType === 'water_bath' ||
    (isTube && vessel.contents.some((c) => c.chemId === 'tollens'));

  const useHotplate =
    !useWaterBath &&
    (vessel.heaterType === 'hotplate' ||
      (vessel.heaterType !== 'burner' &&
        vessel.contents.some((c) => c.chemId === 'cooking_oil' || c.chemId === 'ethanol' || c.chemId === 'ch3cooh')));

  const isElevatedHardware = vessel.kind === 'burette' || vessel.kind === 'separatory_funnel';

  const targetBaseY = isElevatedHardware
    ? built.profile.elevate
    : vessel.isHeated
    ? useWaterBath
      ? HOTPLATE_TOP + 0.12
      : useHotplate
      ? HOTPLATE_TOP
      : isTube
      ? 0.68
      : 0.635
    : isTripodSetupMode || vessel.hasTripod
    ? 0.635
    : isTube
    ? 0.04
    : isRound
    ? 0.06
    : 0;

  // Hiệu chuẩn thể tích 1:1 (không giới hạn 0.95 — đổ 20 mL đúng 20 mL, đổ 50 mL đúng 50 mL, đổ 250 mL đúng 250 mL!)
  const fillRatio = Math.min(1.06, Math.max(0, vessel.liquidVolumeMl / Math.max(1, vessel.maxVolumeMl)));
  const liquidLevel = fillRatio > 0 ? built.levelForFill(fillRatio) : built.floorY;

  // Khi thêm chất lỏng mới, dâng mực nước mượt từ mức cũ lên mức mới đồng bộ với dòng rót
  useEffect(() => {
    const prev = prevVolRef.current;
    const curr = vessel.liquidVolumeMl;
    if (curr > prev && curr > 0) {
      riseScaleRef.current = Math.max(0.08, prev / curr);
    } else if (curr === 0) {
      riseScaleRef.current = 1;
    }
    prevVolRef.current = curr;
  }, [vessel.liquidVolumeMl]);

  // Tạo & giải phóng hình khối chất lỏng trong cùng useEffect để 100% an toàn với React 18 StrictMode
  const [liquidGeo, setLiquidGeo] = useState<THREE.LatheGeometry | null>(null);
  useEffect(() => {
    if (fillRatio <= 0.002) {
      setLiquidGeo(null);
      return;
    }
    const geo = buildLiquidGeometry(built, liquidLevel, {
      vortex: vessel.isStirring ? 0.58 : 0,
      segments: 48,
    });
    setLiquidGeo(geo);
    return () => {
      geo.dispose();
    };
  }, [built, liquidLevel, fillRatio, vessel.isStirring]);

  // Lớp tráng bạc bám thành trong mọc mượt dần theo thời gian (an toàn StrictMode)
  const [silverMirrorGeo, setSilverMirrorGeo] = useState<THREE.LatheGeometry | null>(null);
  useEffect(() => {
    if (!vessel.hasSilverMirror) {
      silverProgressRef.current = 0;
      setSilverMirrorGeo(null);
      return;
    }
    const coatY = Math.max(liquidLevel + 0.06, built.floorY + (built.rimY - built.floorY) * 0.54);
    const geo = buildInnerCoatingGeometry(built, Math.min(built.rimY - 0.04, coatY), 48);
    setSilverMirrorGeo(geo);
    return () => {
      geo.dispose();
    };
  }, [built, vessel.hasSilverMirror, liquidLevel]);

  const { targetColor, isClearWater, isDarkOpaque } = useMemo(() => {
    const c = new THREE.Color(vessel.liquidColorHex || '#e0f2fe');
    const clear = c.r > 0.86 && c.g > 0.9 && c.b > 0.93;
    const dark = c.r < 0.14 && c.g < 0.14 && c.b < 0.18;
    if (clear) {
      return { targetColor: new THREE.Color('#d8f2ff'), isClearWater: true, isDarkOpaque: false };
    }
    return { targetColor: c, isClearWater: false, isDarkOpaque: dark };
  }, [vessel.liquidColorHex]);

  const isGoldenRain = Boolean(vessel.goldenRainCrystallized);

  const isCarbonSnake = useMemo(() => {
    const hasSugar = vessel.contents.some((c) => c.chemId === 'saccharose' || c.chemId === 'glucose');
    const hasConcAcid = vessel.contents.some((c) => c.chemId === 'h2so4_conc');
    return hasSugar && hasConcAcid;
  }, [vessel.contents]);

  const isColoredGas = useMemo(() => {
    const f = (vessel.gasFormula || '').toUpperCase();
    return (
      f.includes('NO₂') ||
      f.includes('NO2') ||
      f.includes('CL₂') ||
      f.includes('CL2') ||
      f.includes('O₂') ||
      f.includes('O2') ||
      isCarbonSnake
    );
  }, [vessel.gasFormula, isCarbonSnake]);

  const precipStyle = useMemo<'powder' | 'fluffy' | 'brick_red'>(() => {
    const pName = (vessel.precipitateName || '').toLowerCase();
    if (pName.includes('cu₂o') || pName.includes('cu2o') || pName.includes('đỏ gạch')) return 'brick_red';
    if (pName.includes('baso') || pName.includes('agcl') || pName.includes('caco')) return 'powder';
    return 'fluffy';
  }, [vessel.precipitateName]);

  const isPotassium = vessel.contents.some((c) => c.chemId === 'k');
  const electrodeSpacing = Math.min(0.16, built.rimRadius * 0.42);
  const showFlameLoopOnly = Boolean(
    vessel.isFlameLoop || (isFlameTestMode && vessel.isHeated && vessel.flameTestColorHex)
  );

  useFrame(({ clock, camera }, delta) => {
    const t = clock.getElapsedTime();

    if (liquidMatRef.current) {
      liquidMatRef.current.color.lerp(targetColor, Math.min(1, delta * 4.5));
    }

    if (liquidGroupRef.current) {
      if (riseScaleRef.current < 0.999) {
        riseScaleRef.current = THREE.MathUtils.lerp(riseScaleRef.current, 1, Math.min(1, delta * 3.8));
        if (riseScaleRef.current > 0.995) riseScaleRef.current = 1;
      }
      liquidGroupRef.current.scale.y = riseScaleRef.current;
    }

    if (liquidMeshRef.current) {
      if (vessel.isStirring) {
        liquidMeshRef.current.rotation.y += delta * 5.2;
      } else if (vessel.isBoiling || vessel.gasBubbles) {
        liquidMeshRef.current.scale.y = 1 + Math.sin(t * 14) * 0.008;
      } else {
        liquidMeshRef.current.scale.y = 1;
      }
    }

    if (silverMeshRef.current && vessel.hasSilverMirror) {
      silverProgressRef.current = Math.min(1, silverProgressRef.current + delta * 0.35);
      const ease = 1 - Math.pow(1 - silverProgressRef.current, 2.5);
      const sy = Math.max(0.05, ease);
      silverMeshRef.current.scale.set(1, sy, 1);
      // Neo cố định đáy lớp tráng bạc tại built.floorY khi mọc dần lên thành ống nghiệm
      silverMeshRef.current.position.y = built.floorY * (1 - sy);
    }

    if (rootGroupRef.current) {
      const targetRootX = vesselDraggingRef.current ? vesselDragPosRef.current.x : vessel.position[0];
      const targetRootZ = vesselDraggingRef.current ? vesselDragPosRef.current.z : vessel.position[2];
      const targetRootY = vesselDraggingRef.current ? (pourHoverAnchorRef.current ? 0.22 : 0.08) : 0;
      const lerpAmt = Math.min(1, delta * 18);
      rootGroupRef.current.position.x = THREE.MathUtils.lerp(rootGroupRef.current.position.x, targetRootX, lerpAmt);
      rootGroupRef.current.position.y = THREE.MathUtils.lerp(rootGroupRef.current.position.y, targetRootY, lerpAmt);
      rootGroupRef.current.position.z = THREE.MathUtils.lerp(rootGroupRef.current.position.z, targetRootZ, lerpAmt);
    }

    if (dropRimRingRef.current) {
      const pulse = 1 + Math.sin(t * 7) * 0.06;
      dropRimRingRef.current.scale.setScalar(pulse);
    }
    if (dropBaseRingRef.current) {
      const pulse = 1 + Math.sin(t * 7 + 0.8) * 0.05;
      dropBaseRingRef.current.scale.setScalar(pulse);
    }

    if (vesselGroupRef.current) {
      vesselGroupRef.current.position.y = THREE.MathUtils.lerp(
        vesselGroupRef.current.position.y,
        targetBaseY,
        Math.min(1, delta * 7)
      );
      const desiredTilt =
        vesselDraggingRef.current && pourHoverAnchorRef.current ? -0.34 : vessel.tiltAngle;
      vesselGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        vesselGroupRef.current.rotation.z,
        desiredTilt,
        Math.min(1, delta * 8)
      );
      if (vessel.reactionLevel === 'explosive' || vessel.reactionLevel === 'violent') {
        const amp = vessel.reactionLevel === 'explosive' ? 0.02 : 0.006;
        vesselGroupRef.current.position.x = Math.sin(t * 46) * amp;
      } else {
        vesselGroupRef.current.position.x = THREE.MathUtils.lerp(vesselGroupRef.current.position.x, 0, Math.min(1, delta * 10));
      }
      if (labelDivRef.current) {
        vesselGroupRef.current.getWorldPosition(tmpWorldPos);
        const dist = camera.position.distanceTo(tmpWorldPos);
        const opacity = THREE.MathUtils.clamp((dist - 1.85) / 1.35, 0.08, 1);
        if (Math.abs(opacity - lastLabelOpacityRef.current) > 0.03) {
          lastLabelOpacityRef.current = opacity;
          labelDivRef.current.style.opacity = opacity.toFixed(2);
        }
      }
    }
  });

  if (showFlameLoopOnly) {
    return (
      <group
        position={[vessel.position[0], 0, vessel.position[2]]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <FlameTestLoop color={vessel.flameTestColorHex || '#38bdf8'} />
        <Html position={[0, 1.05, 0]} center zIndexRange={[20, 0]}>
          <div className="px-3 py-1 rounded-full bg-slate-950/85 backdrop-blur-md text-amber-200 font-bold text-xs border border-amber-400/50 whitespace-nowrap shadow-lg pointer-events-none">
            🔥 Thử màu ngọn lửa — {vessel.flameTestLabel || 'Que đốt Platin'}
          </div>
        </Html>
      </group>
    );
  }

  const topLiquidR = Math.max(0.04, built.radiusAt(liquidLevel) - 0.01);
  const liquidAlpha = isDarkOpaque
    ? 0.96
    : isClearWater
    ? 0.36
    : THREE.MathUtils.clamp(0.48 + vessel.liquidOpacity * 0.42, 0.5, 0.88);

  return (
    <group
      ref={rootGroupRef}
      position={[vessel.position[0], 0, vessel.position[2]]}
      onPointerDown={handleVesselPointerDown}
      onClick={(e) => {
        if (isManualDraggable && !vessel.isShattered && !addingAnim) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Chỉ hiện viền định vị mảnh tinh tế khi trên bàn có từ 2 dụng cụ trở lên để giữ vẻ chân thực tuyệt đối */}
      {isSelected && totalVessels > 1 && dropTargetStatus === 'none' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} userData={{ noAO: true }}>
          <ringGeometry args={[built.maxRadius + 0.06, built.maxRadius + 0.08, 64]} />
          <meshBasicMaterial color="#e2f2ff" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      )}

      {/* Vòng đích thả hóa chất phát sáng rõ nét khi người dùng kéo chai/bình lại gần */}
      {dropTargetStatus !== 'none' && !vessel.isShattered && (
        <mesh
          ref={dropBaseRingRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.007, 0]}
          renderOrder={15}
          userData={{ noAO: true }}
        >
          <ringGeometry args={[built.maxRadius + 0.05, built.maxRadius + 0.125, 48]} />
          <meshBasicMaterial
            color={dropTargetStatus === 'ready' ? '#34d399' : '#f59e0b'}
            transparent
            opacity={0.82}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Phần cứng đỡ cố định trên mặt bàn (y = 0) */}
      {isTube && !vessel.isHeated && !vessel.hasTripod && <TestTubeRack />}
      {isRound && !vessel.isHeated && !vessel.hasTripod && <CorkRing />}

      {vessel.kind === 'burette' && (
        <RetortStand rodPos={[-0.42, -0.08]} height={2.75} clampY={1.75} clampTarget={[0, 0]} clampRadius={0.056} />
      )}
      {vessel.kind === 'separatory_funnel' && (
        <RetortStand rodPos={[-0.5, -0.08]} height={1.9} clampY={1.18} clampTarget={[0, 0]} clampRadius={0.22} ring />
      )}

      {!isElevatedHardware && (
        <>
          {((!vessel.isHeated && (isTripodSetupMode || vessel.hasTripod)) ||
            (vessel.isHeated && !useHotplate && !useWaterBath && !isTube)) && (
            <TripodGauze ringY={0.61} hot={vessel.isHeated} />
          )}

          {vessel.isHeated && useWaterBath && (
            <>
              {/* Bếp gia nhiệt ổn nhiệt + Cốc nước nóng đun cách thủy (~65°C) chuẩn thí nghiệm tráng bạc Tollens */}
              <Hotplate temperature={Math.min(70, Math.max(60, vessel.temperature))} on />
              <group position={[0, HOTPLATE_TOP, 0]}>
                <mesh position={[0, 0.32, 0]} renderOrder={4}>
                  <cylinderGeometry args={[0.38, 0.36, 0.64, 36, 1, true]} />
                  <meshPhysicalMaterial
                    color="#e0f2fe"
                    transparent
                    opacity={0.22}
                    roughness={0.08}
                    metalness={0.05}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[0, 0.25, 0]} renderOrder={2}>
                  <cylinderGeometry args={[0.355, 0.34, 0.48, 36]} />
                  <meshPhysicalMaterial
                    color="#bae6fd"
                    transparent
                    opacity={0.38}
                    roughness={0.06}
                    ior={1.333}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[0, 0.64, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.38, 0.012, 12, 36]} />
                  <meshPhysicalMaterial color="#f0f9ff" transparent opacity={0.55} roughness={0.1} />
                </mesh>
              </group>
              <RetortStand
                rodPos={[-0.64, -0.14]}
                height={Math.max(1.55, built.rimY + 0.78)}
                clampY={targetBaseY + built.rimY * 0.72}
                clampTarget={[0, 0]}
                clampRadius={Math.max(0.055, built.radiusAt(built.rimY * 0.72) + 0.014)}
              />
              <Html position={[0.45, HOTPLATE_TOP + 0.45, 0]} center zIndexRange={[15, 0]}>
                <div className="px-2.5 py-1 rounded-full bg-sky-950/90 text-sky-200 border border-sky-400/50 text-[10px] font-bold whitespace-nowrap shadow-md pointer-events-none">
                  ♨️ Đun cách thủy (~65°C)
                </div>
              </Html>
            </>
          )}

          {vessel.isHeated && !useHotplate && !useWaterBath && (
            <>
              <AlcoholLamp lit flameColor={vessel.flameTestColorHex} flameHeight={0.31} />
              {(isTube || isRound || vessel.kind === 'erlenmeyer' || vessel.kind === 'volumetric_flask') && (
                <RetortStand
                  rodPos={[-0.64, -0.14]}
                  height={Math.max(1.55, built.rimY + 0.78)}
                  clampY={targetBaseY + built.rimY * (isTube ? 0.68 : 0.82)}
                  clampTarget={[0, 0]}
                  clampRadius={Math.max(0.055, built.radiusAt(built.rimY * (isTube ? 0.68 : 0.82)) + 0.014)}
                />
              )}
            </>
          )}

          {vessel.isHeated && useHotplate && <Hotplate temperature={vessel.temperature} on />}
        </>
      )}

      {/* Thân dụng cụ + chất lỏng + toàn bộ hiệu ứng phản ứng (hoặc mảnh vỡ thủy tinh khi bình nổ!) */}
      {vessel.isShattered ? (
        <group position={[0, 0, 0]}>
          <ExplosionShatterFX3D
            built={built}
            shatteredAt={vessel.shatteredAt || Date.now()}
            spillColorHex={vessel.liquidColorHex || '#38bdf8'}
          />
          <Html position={[0, 0.72, 0]} center zIndexRange={[20, 0]}>
            <div className="px-3 py-1 rounded-full bg-rose-600/95 text-white font-extrabold text-[11px] border border-yellow-300/90 whitespace-nowrap shadow-xl pointer-events-none">
              💥 {vessel.label} — ĐÃ NỔ VỠ!
            </div>
          </Html>
        </group>
      ) : (
      <group ref={vesselGroupRef} position={[0, targetBaseY, 0]}>
        {/* Bộ điện phân + nguồn điện DC + vi bọt khí bám điện cực */}
        {vessel.isElectrolyzing && (
          <>
            <ElectrolysisKit
              floorY={built.floorY}
              rimY={built.rimY}
              spacing={electrodeSpacing}
              copperDeposit={vessel.contents.some((c) => c.chemId === 'cuso4')}
              membrane={Boolean(vessel.hasMembrane)}
              membraneWidth={built.maxRadius * 1.65}
            />
            {vessel.liquidVolumeMl > 0 && (
              <ElectrolysisBubbles
                floorY={built.floorY}
                liquidLevel={liquidLevel}
                spacing={electrodeSpacing}
                isChlorineAnode={Boolean(
                  vessel.hasMembrane &&
                    vessel.contents.some((c) => c.chemId === 'nacl' || c.chemId === 'nacl_solid')
                )}
                hasCathodeGas={!vessel.contents.some((c) => c.chemId === 'cuso4')}
              />
            )}
          </>
        )}

        {/* Chất lỏng PBR quang học mượt nhẹ GPU (không dùng transmission double-pass) + dâng mực mượt + ánh caustic */}
        {liquidGeo && vessel.liquidVolumeMl > 0 && (
          <group>
            <group ref={liquidGroupRef}>
              <mesh ref={liquidMeshRef} geometry={liquidGeo} dispose={null} renderOrder={3} userData={{ noAO: true }}>
                <meshPhysicalMaterial
                  ref={liquidMatRef}
                  color={targetColor}
                  emissive={targetColor}
                  emissiveIntensity={isClearWater || isDarkOpaque ? 0.02 : 0.14}
                  transparent={!isDarkOpaque}
                  opacity={liquidAlpha}
                  roughness={isDarkOpaque ? 0.42 : 0.12}
                  metalness={0.01}
                  ior={1.333}
                  reflectivity={0.42}
                  clearcoat={isDarkOpaque ? 0.1 : 0.16}
                  clearcoatRoughness={0.18}
                  envMapIntensity={0.55}
                  depthWrite={isDarkOpaque}
                />
              </mesh>

              {/* Đường sáng mặt khum (Meniscus rim) sắc nét tự nhiên */}
              <mesh position={[0, liquidLevel + 0.008, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={5} userData={{ noAO: true }}>
                <torusGeometry args={[topLiquidR, 0.0036, 10, 56]} />
                <meshStandardMaterial color="#ffffff" emissive={targetColor} emissiveIntensity={0.35} transparent opacity={0.48} depthWrite={false} />
              </mesh>
            </group>

            {/* Ánh sáng khúc xạ (Caustic) mềm đổ nhẹ màu dung dịch xuống mặt bàn đá — tuyệt đối không gây lóa bloom */}
            {!isClearWater && !isDarkOpaque && targetBaseY < 0.1 && (
              <mesh
                position={[0, 0.0028 - targetBaseY, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                renderOrder={2}
                userData={{ noAO: true }}
              >
                <planeGeometry args={[built.maxRadius * 3.1, built.maxRadius * 3.1]} />
                <meshBasicMaterial
                  map={causticGlowTex}
                  color={targetColor}
                  transparent
                  opacity={0.22}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Lớp xà phòng / tách lớp nổi lên mặt thoáng */}
            {vessel.hasLayerSeparation && (
              <group position={[0, liquidLevel + 0.032, 0]}>
                <mesh renderOrder={6}>
                  <cylinderGeometry args={[topLiquidR * 0.96, topLiquidR * 0.98, 0.055, 48]} />
                  <meshPhysicalMaterial color="#faf7f0" roughness={0.65} clearcoat={0.2} />
                </mesh>
                <Html position={[0, 0.1, 0]} center distanceFactor={7} zIndexRange={[20, 0]}>
                  <div className="px-2 py-0.5 rounded-full bg-white/90 text-slate-900 text-[10px] font-bold border border-slate-300 shadow whitespace-nowrap pointer-events-none">
                    🧼 Lớp xà phòng nổi trên mặt
                  </div>
                </Html>
              </group>
            )}
          </group>
        )}

        {/* Dấu chữ thập X dưới đáy cốc cho thí nghiệm tốc độ Na2S2O3 + H2SO4 */}
        {vessel.contents.some((c) => c.chemId === 'na2s2o3') && (
          <group position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <mesh>
              <planeGeometry args={[0.36, 0.05]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <planeGeometry args={[0.36, 0.05]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
          </group>
        )}

        {/* Kim loại / chất rắn dưới đáy cốc — KHỚP 100% hình dạng (Bột / Viên / Lá-Thanh) với lúc đang thả!
            Ẩn Na/K/Li dưới đáy khi đang nổi trượt phản ứng trực tiếp trên mặt thoáng nước */}
        {vessel.metalSolids
          .filter((solid) => {
            if (vessel.alkaliReactions && vessel.alkaliReactions.length > 0 && vessel.liquidVolumeMl > 0) {
              if (solid.id === 'solid_na' || solid.id === 'na' || solid.id === 'k' || solid.id === 'li') {
                return false;
              }
            }
            return true;
          })
          .map((solid, idx) => {
          const offsetX = idx === 0 ? 0 : 0.085 * (idx % 2 === 0 ? -1 : 1);
          const solidColor = solid.color || '#94a3b8';
          const isMetal =
            solid.isMetallic !== undefined
              ? solid.isMetallic
              : solid.id.includes('cu') ||
                solid.id.includes('fe') ||
                solid.id.includes('zn') ||
                solid.id.includes('al') ||
                solid.id.includes('mg') ||
                solid.id.includes('na') ||
                solid.id === 'k' ||
                solid.id === 'li' ||
                solid.id === 'ca';
          const mat = isMetal ? getMetalMaterial(solidColor, 0.22) : undefined;

          if (solid.id === 'boiling_chips') {
            return (
              <group key={solid.id + idx} position={[offsetX, built.floorY + 0.015, 0]}>
                {[
                  [-0.08, 0.016, 0.05, 0.03],
                  [0.07, 0.016, -0.04, 0.034],
                  [-0.02, 0.02, -0.07, 0.026],
                  [0.03, 0.016, 0.07, 0.03],
                ].map(([px, py, pz, sc], i) => (
                  <mesh key={i} position={[px, py, pz]} rotation={[i * 0.7, i * 1.1, 0]} scale={[1.25, 0.82, 1.0]} castShadow>
                    <dodecahedronGeometry args={[sc, 0]} />
                    <meshStandardMaterial color="#a8a29e" roughness={0.95} metalness={0.04} />
                  </mesh>
                ))}
              </group>
            );
          }
          if (solid.solidForm === 'bột') {
            const heapR = Math.min(0.18, built.maxRadius * 0.48);
            return (
              <group key={solid.id + idx} position={[offsetX, built.floorY + 0.008, 0]}>
                {/* Đống bột mịn hình nón tròn tự nhiên + hạt bột rải quanh chân đống */}
                <mesh position={[0, 0.036, 0]} castShadow>
                  <coneGeometry args={[heapR, 0.078, 28]} />
                  <meshStandardMaterial color={solidColor} roughness={0.92} metalness={0.04} />
                </mesh>
                <mesh position={[0, 0.012, 0]}>
                  <cylinderGeometry args={[heapR * 0.92, heapR * 1.12, 0.022, 24]} />
                  <meshStandardMaterial color={solidColor} roughness={0.94} metalness={0.03} />
                </mesh>
                {[
                  [-0.08, 0.012, 0.06, 0.016],
                  [0.085, 0.012, -0.04, 0.015],
                  [0.03, 0.013, 0.08, 0.014],
                  [-0.05, 0.012, -0.075, 0.015],
                  [0.065, 0.011, 0.055, 0.012],
                  [-0.09, 0.011, -0.02, 0.013],
                ].map(([dx, dy, dz, sc], i) => (
                  <mesh key={i} position={[dx, dy, dz]} rotation={[i, i * 1.3, 0]}>
                    <dodecahedronGeometry args={[sc, 0]} />
                    <meshStandardMaterial color={solidColor} roughness={0.92} metalness={0.04} />
                  </mesh>
                ))}
              </group>
            );
          }
          if (solid.solidForm === 'lá/thanh') {
            const rodH = Math.min(0.42, (built.rimY - built.floorY) * 0.48);
            return (
              <mesh
                key={solid.id + idx}
                position={[offsetX - 0.018, built.floorY + rodH * 0.5, 0]}
                rotation={[0.14, 0.45 + idx * 0.5, -0.28]}
                material={mat}
                castShadow
              >
                <boxGeometry args={[0.056, rodH, 0.015]} />
                {!mat && <meshStandardMaterial color={solidColor} roughness={0.45} metalness={0.18} />}
              </mesh>
            );
          }
          // Dạng 'viên': 3 viên/tinh thể đa diện sắc nét khớp 100% lúc rơi từ kẹp gắp!
          return (
            <group key={solid.id + idx} position={[offsetX, built.floorY + 0.018, 0]}>
              {[
                [-0.05, 0.018, 0.022, 0.036],
                [0.052, 0.017, -0.024, 0.034],
                [0.0, 0.02, -0.046, 0.033],
              ].map(([dx, dy, dz, rad], i) => (
                <mesh
                  key={i}
                  position={[dx, dy, dz]}
                  rotation={[i * 0.9 + 0.4, i * 1.4 + 0.3, 0.25]}
                  material={mat}
                  castShadow
                >
                  <dodecahedronGeometry args={[rad, 0]} />
                  {!mat && <meshStandardMaterial color={solidColor} roughness={0.45} metalness={0.12} />}
                </mesh>
              ))}
            </group>
          );
        })}

        {/* Hiệu ứng Rắn Carbon Đen */}
        {isCarbonSnake && <CarbonSnakeEffect built={built} />}

        {/* Hiệu ứng Mưa Vàng Lấp Lánh PbI2 */}
        {isGoldenRain && vessel.liquidVolumeMl > 0 && <GoldenRainEffect built={built} liquidLevel={liquidLevel} />}

        {/* Kết tủa đa hình thái */}
        {vessel.precipitateColorHex && !isGoldenRain && !isCarbonSnake && (
          <RealisticPrecipitate
            built={built}
            colorHex={vessel.precipitateColorHex}
            liquidLevel={Math.max(built.floorY + 0.16, liquidLevel)}
            style={precipStyle}
          />
        )}

        {/* Bọt khí Fresnel + Đám mây khí / hơi bay lên */}
        {vessel.gasBubbles && vessel.liquidVolumeMl > 0 && (
          <GasAndVaporSystem
            built={built}
            liquidLevel={liquidLevel}
            gasColorHex={vessel.gasColorHex}
            gasLabel={vessel.gasFormula || vessel.gasName || 'Khí'}
            intensity={vessel.reactionIntensity}
            isColoredSmoke={isColoredGas}
            showLabel
          />
        )}

        {/* Animation đun sôi sống động (bọt sôi nở to từ đáy + sủi mặt thoáng + hơi nước bốc lên) */}
        {(vessel.isHeated || vessel.isBoiling) && vessel.liquidVolumeMl > 0 && (
          <BoilingFX3D
            built={built}
            liquidLevel={liquidLevel}
            intensity={vessel.isBoiling ? 1.15 : 0.78}
          />
        )}

        {/* Kim loại kiềm (K / Na / Li) cháy nổ ĐỒNG THỜI trên cùng 1 bề mặt nước */}
        {vessel.alkaliReactions && vessel.alkaliReactions.length > 0 ? (
          vessel.alkaliReactions.map((actor, idx) => (
            <AlkaliReactionEffect
              key={actor.id}
              built={built}
              liquidLevel={Math.max(built.floorY + 0.14, liquidLevel)}
              hasExploded={actor.isViolent || vessel.hasExploded}
              isPotassium={actor.metal === 'K'}
              metalSymbol={actor.metal}
              orbitPhase={actor.orbitPhase}
              orbitFactor={actor.orbitFactor}
              speedMult={actor.speedMult}
              flameBaseColor={actor.flameBaseColor}
              flameTipColor={actor.flameTipColor}
              sparkColor={actor.sparkColor}
              hasFlame={actor.hasFlame}
              showMetalBadge={vessel.alkaliReactions.length >= 2}
              badgeText={actor.labelVi}
              enablePointLight={idx < 2}
              showLabel
            />
          ))
        ) : (
          vessel.sodiumFlameEffect && (
            <AlkaliReactionEffect
              built={built}
              liquidLevel={Math.max(built.floorY + 0.14, liquidLevel)}
              hasExploded={vessel.hasExploded}
              isPotassium={isPotassium}
              showLabel
            />
          )
        )}

        {/* Chế độ soi Ion vi mô (Macro-to-Micro InstancedMesh) */}
        {isMicroIonView && vessel.liquidVolumeMl > 0 && (
          <MicroIonOverlay3D
            built={built}
            liquidLevel={liquidLevel}
            contents={vessel.contents}
            ph={vessel.ph}
            temperature={vessel.temperature}
          />
        )}

        {/* Đũa khuấy thủy tinh */}
        {vessel.isStirring && (
          <StirringRod
            floorY={built.floorY}
            rimY={built.rimY}
            orbit={Math.min(0.11, built.rimRadius * 0.42)}
          />
        )}

        {/* Lớp tráng bạc gương mọc dần lên thành trong */}
        {silverMirrorGeo && (
          <mesh ref={silverMeshRef} geometry={silverMirrorGeo} material={sharedMaterials.silverMirror} dispose={null} renderOrder={7} />
        )}

        {/* Vỏ dụng cụ thủy tinh Borosilicate 3.3 / sứ tráng men chuẩn Lathe 4K */}
        <mesh
          geometry={built.shellGeometry}
          material={built.profile.material === 'porcelain' ? sharedMaterials.porcelain : glassShellMat}
          dispose={null}
          renderOrder={11}
          castShadow={built.profile.material === 'porcelain'}
          receiveShadow={built.profile.material === 'porcelain'}
          userData={{ noAO: built.profile.material === 'glass' }}
        />

        {/* Vạch chia men trắng hiệu chuẩn 1:1 chuẩn BORO 3.3 */}
        {calibratedDecal && <GraduationDecal decal={calibratedDecal} />}

        {/* Vạch định mức trên cổ Bình định mức */}
        {built.profile.calibrationMarkY !== undefined && (
          <mesh
            position={[0, built.profile.calibrationMarkY + built.shift, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            renderOrder={15}
          >
            <torusGeometry
              args={[built.radiusAt(built.profile.calibrationMarkY + built.shift) + built.profile.wall + 0.001, 0.003, 8, 48]}
            />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        )}

        {/* Khóa PTFE trên Buret & Phễu chiết */}
        {vessel.kind === 'burette' && <StopcockValve y={0.13 + built.shift} scale={0.78} />}
        {vessel.kind === 'separatory_funnel' && <StopcockValve y={0.07 + built.shift} scale={0.92} />}

        {/* Animation 3D lấy ĐÚNG chai từ kệ bay ra rót / nhỏ giọt / thả rắn */}
        {addingAnim && (
          <ChemicalDeliveryAnim3D
            key={addingAnim.id}
            anim={addingAnim}
            vesselWorldOrigin={[vessel.position[0], targetBaseY, vessel.position[2]]}
            rimY={built.rimY}
            surfaceY={vessel.liquidVolumeMl > 0 ? liquidLevel : built.floorY + 0.03}
            surfaceRadius={topLiquidR}
            hasLiquid={vessel.liquidVolumeMl > 0}
          />
        )}

        {/* Vòng phát sáng ngay miệng bình khi kéo chai hóa chất hoặc bình khác vào đúng vùng thả */}
        {dropTargetStatus !== 'none' && (
          <mesh
            ref={dropRimRingRef}
            position={[0, built.rimY + 0.025, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            renderOrder={16}
            userData={{ noAO: true }}
          >
            <torusGeometry args={[Math.max(0.11, built.rimRadius + 0.045), 0.012, 10, 48]} />
            <meshBasicMaterial
              color={dropTargetStatus === 'ready' ? '#34d399' : '#f59e0b'}
              transparent
              opacity={0.92}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Nhãn rót sang bình khác khi đang kéo bình này chồng lên bình mục tiêu */}
        {isVesselDragging && pourHoverAnchor && (
          <Html position={[0, built.rimY + 0.36, 0]} center zIndexRange={[30, 0]}>
            <div className="px-3 py-1 rounded-xl bg-indigo-950/95 border border-indigo-400 text-indigo-100 text-[11px] font-extrabold whitespace-nowrap shadow-2xl pointer-events-none">
              🫗 Thả để rót sang {pourHoverAnchor.vessel.label.split('(')[0].trim()}
            </div>
          </Html>
        )}

        {/* Nhãn tổng hợp 1 khối gọn sắc nét phía trên miệng bình — không chồng chéo, không che phản ứng */}
        <Html
          position={[isCarbonSnake ? 0.72 : 0, isCarbonSnake ? built.rimY + 0.25 : built.rimY + 0.24, 0]}
          center
          zIndexRange={[20, 0]}
        >
          <div
            ref={labelDivRef}
            className="flex flex-col items-center space-y-1 pointer-events-none transition-opacity duration-150"
          >
            <div
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap border shadow-md backdrop-blur-md ${
                isSelected && totalVessels > 1
                  ? 'bg-slate-900/90 text-cyan-200 border-cyan-400/70'
                  : 'bg-slate-950/70 text-slate-100 border-white/20'
              }`}
            >
              {vessel.label} · {vessel.liquidVolumeMl} mL
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {vessel.gasBubbles && vessel.liquidVolumeMl > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/90 text-slate-950 text-[10px] font-extrabold whitespace-nowrap shadow">
                  ↑ {vessel.gasFormula || vessel.gasName || 'Khí'}
                </span>
              )}
              {vessel.precipitateName && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400/95 text-slate-950 text-[10px] font-extrabold whitespace-nowrap shadow">
                  ↓ {vessel.precipitateName}
                </span>
              )}
              {vessel.hasSilverMirror && (
                <span className="px-2 py-0.5 rounded-full bg-slate-100/95 text-slate-900 text-[10px] font-extrabold border border-slate-300 whitespace-nowrap shadow">
                  ✨ Gương bạc Ag
                </span>
              )}
              {vessel.hasExploded && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600/95 text-white text-[10px] font-extrabold border border-yellow-300/80 whitespace-nowrap shadow">
                  💥 Cháy nổ mãnh liệt
                </span>
              )}
              {vessel.isHeated && (
                <span className="px-2 py-0.5 rounded-full bg-orange-950/85 text-amber-200 text-[10px] font-bold border border-orange-400/50 whitespace-nowrap shadow">
                  🔥 {useHotplate ? 'Bếp điện' : 'Đèn cồn'} · {Math.round(vessel.temperature)}°C
                </span>
              )}
            </div>
          </div>
        </Html>
      </group>
      )}
    </group>
  );
};
