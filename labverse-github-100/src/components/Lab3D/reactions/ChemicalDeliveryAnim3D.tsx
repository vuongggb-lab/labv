// src/components/Lab3D/reactions/ChemicalDeliveryAnim3D.tsx
// Animation 3D siêu chân thực:
// - LẤY ĐÚNG CHAI/LỌ TỪ ĐÚNG VỊ TRÍ TRÊN KỆ (sourceWorldPos -> bay theo đường cong mượt -> mở nắp rót/thả -> bay về đúng chỗ!)
// - HÌNH DẠNG CHẤT RẮN KHI THẢ ĐỒNG BỘ 100% VỚI HÌNH DẠNG DƯỚI ĐÁY CỐC:
//   * 'bột'     -> Thìa inox đổ dòng hạt bột mịn matte (tạo đống bột mịn ở đáy cốc)
//   * 'viên'    -> Kẹp inox thả 3 viên/tinh thể đa diện sắc nét (nằm đúng 3 viên đa diện ở đáy cốc)
//   * 'lá/thanh'-> Kẹp inox thả lá/thanh kim loại dẹt ánh kim (tựa đúng lá/thanh kim loại ở đáy cốc)
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AddingAnimationState } from '../../../store/lab3DStore';
import { createFresnelGlassMaterial, getMetalMaterial, sharedMaterials } from '../equipment/materials';
import { getOrCreateReagentMeta, ReagentContainer3D, ShelfItemMeta } from '../environment/shelfLayout';

const deliveryGlassMat = createFresnelGlassMaterial({
  color: '#f4fbff',
  edgeTint: '#c8ebe5',
  baseAlpha: 0.06,
  fresnelAlpha: 0.58,
  fresnelPower: 2.6,
  roughness: 0.025,
  envMapIntensity: 1.65,
  specBoost: 1.35,
  edgeDarken: 0.3,
});

const rubberBulbMat = new THREE.MeshStandardMaterial({
  color: '#dc2626',
  roughness: 0.65,
  metalness: 0.04,
});

/** Nội suy quỹ đạo bay cong mượt từ start -> vị trí thao tác trên miệng bình (hover) -> quay về returnPos */
function evalShelfFlight(
  p: number,
  start: [number, number, number],
  hover: [number, number, number],
  out: THREE.Vector3,
  opts?: {
    returnPos?: [number, number, number];
    fromBench?: boolean;
    directDrop?: boolean;
  }
): { arriveFactor: number; capOff: boolean } {
  const endPos = opts?.returnPos || start;
  const fromBench = Boolean(opts?.fromBench);
  const directDrop = Boolean(opts?.directDrop);

  const arriveEnd = directDrop ? 0.1 : 0.24;
  const departStart = directDrop ? 0.72 : 0.76;

  if (p < arriveEnd) {
    const t = THREE.MathUtils.smoothstep(p, 0, arriveEnd);
    const inv = 1 - t;
    const midX = (start[0] + hover[0]) * 0.5;
    const midY = directDrop
      ? (start[1] + hover[1]) * 0.5 + 0.05
      : Math.max(start[1], hover[1]) + (fromBench ? 0.2 : 0.38);
    const midZ = (start[2] + hover[2]) * 0.5 + (directDrop ? 0.02 : 0.22);
    out.set(
      inv * inv * start[0] + 2 * inv * t * midX + t * t * hover[0],
      inv * inv * start[1] + 2 * inv * t * midY + t * t * hover[1],
      inv * inv * start[2] + 2 * inv * t * midZ + t * t * hover[2]
    );
    return { arriveFactor: directDrop ? 1 : t, capOff: fromBench ? true : t > 0.65 };
  }
  if (p <= departStart) {
    out.set(hover[0], hover[1], hover[2]);
    return { arriveFactor: 1, capOff: true };
  }
  const t = THREE.MathUtils.smoothstep(p, departStart, 1.0);
  const inv = 1 - t;
  const midX = (hover[0] + endPos[0]) * 0.5;
  const midY = Math.max(hover[1], endPos[1]) + (fromBench ? 0.18 : 0.38);
  const midZ = (hover[2] + endPos[2]) * 0.5 + (fromBench ? 0.12 : 0.25);
  out.set(
    inv * inv * hover[0] + 2 * inv * t * midX + t * t * endPos[0],
    inv * inv * hover[1] + 2 * inv * t * midY + t * t * endPos[1],
    inv * inv * hover[2] + 2 * inv * t * midZ + t * t * endPos[2]
  );
  return { arriveFactor: 1 - t, capOff: fromBench ? true : t < 0.25 };
}

function getWorldToLocal(
  worldPos: [number, number, number] | undefined,
  vesselWorldOrigin: [number, number, number],
  fallbackHover: [number, number, number]
): [number, number, number] {
  if (worldPos) {
    return [
      worldPos[0] - vesselWorldOrigin[0],
      worldPos[1] - vesselWorldOrigin[1],
      worldPos[2] - vesselWorldOrigin[2],
    ];
  }
  return [fallbackHover[0] + 0.65, fallbackHover[1] + 0.3, fallbackHover[2] - 0.6];
}

/* ------------------------------------------------------------------ */
/* 1. Rót dung dịch: ĐÚNG chai trên kệ bay ra nghiêng rót rồi bay về   */
/* ------------------------------------------------------------------ */
const PouringBottleAnim: React.FC<{
  anim: AddingAnimationState;
  shelfMeta: ShelfItemMeta | null;
  vesselWorldOrigin: [number, number, number];
  rimY: number;
  surfaceY: number;
  surfaceRadius: number;
}> = ({ anim, shelfMeta, vesselWorldOrigin, rimY, surfaceY, surfaceRadius }) => {
  const bottleRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);
  const splashRef = useRef<THREE.InstancedMesh>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posTmp = useMemo(() => new THREE.Vector3(), []);

  const liquidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: anim.colorHex,
        transparent: true,
        opacity: 0.84,
        roughness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      }),
    [anim.colorHex]
  );

  const splashCount = 14;
  const splashSeeds = useMemo(
    () =>
      Array.from({ length: splashCount }, (_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        return {
          vx: Math.cos(ang) * (0.06 + ((i * 29) % 100) / 100 * 0.11),
          vz: Math.sin(ang) * (0.06 + ((i * 29) % 100) / 100 * 0.11),
          vy: 0.14 + ((i * 41) % 100) / 100 * 0.18,
          phase: ((i * 67) % 100) / 100,
          size: 0.008 + ((i * 17) % 100) / 100 * 0.008,
        };
      }),
    []
  );

  const spoutY = rimY + 0.36;
  const streamLen = Math.max(0.18, spoutY - surfaceY);
  const hoverPos: [number, number, number] = useMemo(() => [0.42, spoutY - 0.16, 0.02], [spoutY]);
  const fromBench = Boolean(anim.fromBenchReagentId);
  const directDrop = Boolean(anim.skipShelfApproach);
  const startLocal = useMemo(
    () => getWorldToLocal(anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const returnLocal = useMemo(
    () => getWorldToLocal(anim.returnWorldPos || anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.returnWorldPos, anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const startRotY = anim.sourceRotY ?? 0;

  useFrame(() => {
    const p = THREE.MathUtils.clamp((performance.now() - anim.startedAt) / anim.durationMs, 0, 1);
    const { arriveFactor, capOff } = evalShelfFlight(p, startLocal, hoverPos, posTmp, {
      returnPos: returnLocal,
      fromBench,
      directDrop,
    });
    const tilt = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.04, 0.18) * (1 - THREE.MathUtils.smoothstep(p, 0.64, 0.76))
      : THREE.MathUtils.smoothstep(p, 0.22, 0.34) * (1 - THREE.MathUtils.smoothstep(p, 0.68, 0.8));

    if (bottleRef.current) {
      bottleRef.current.position.copy(posTmp);
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(startRotY, 0, arriveFactor);
      bottleRef.current.rotation.z = tilt * 1.24;
      bottleRef.current.scale.setScalar(fromBench ? 1.16 : 1 + arriveFactor * 0.14);
    }
    if (capGroupRef.current) {
      capGroupRef.current.visible = !fromBench && !capOff;
    }

    const pourStrength = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.12, 0.22) * (1 - THREE.MathUtils.smoothstep(p, 0.62, 0.72))
      : THREE.MathUtils.smoothstep(p, 0.28, 0.36) * (1 - THREE.MathUtils.smoothstep(p, 0.66, 0.76));

    if (streamRef.current) {
      streamRef.current.visible = pourStrength > 0.02;
      if (pourStrength > 0.02) {
        const wobble = 1 + Math.sin(p * 42) * 0.12;
        streamRef.current.position.set(0.02, surfaceY + streamLen * 0.5, 0.02);
        streamRef.current.scale.set(pourStrength * wobble, 1, pourStrength * wobble);
      }
    }

    [ripple1Ref.current, ripple2Ref.current].forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = pourStrength > 0.05;
      if (!mesh.visible) return;
      const rp = (p * 3.8 + idx * 0.5) % 1;
      mesh.position.set(0.02, surfaceY + 0.008, 0.02);
      mesh.scale.setScalar(0.15 + rp * Math.max(0.45, surfaceRadius * 2.2));
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * 0.55 * pourStrength;
    });

    if (splashRef.current) {
      splashRef.current.visible = pourStrength > 0.08;
      if (splashRef.current.visible) {
        for (let i = 0; i < splashCount; i++) {
          const s = splashSeeds[i];
          const sp = (p * 4.2 + s.phase) % 1;
          const x = 0.02 + s.vx * sp;
          const z = 0.02 + s.vz * sp;
          const y = surfaceY + 0.01 + s.vy * sp - 0.34 * sp * sp;
          dummy.position.set(x, Math.max(surfaceY, y), z);
          dummy.scale.setScalar(s.size * (1 - sp * 0.65) * pourStrength);
          dummy.updateMatrix();
          splashRef.current.setMatrixAt(i, dummy.matrix);
        }
        splashRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      {/* Chính xác chai thuốc thử bay từ kệ ra rót */}
      <group ref={bottleRef} position={startLocal}>
        {shelfMeta ? (
          <ReagentContainer3D meta={shelfMeta} capRemoved />
        ) : (
          <mesh position={[0, 0.18, 0]} material={deliveryGlassMat} dispose={null}>
            <cylinderGeometry args={[0.1, 0.1, 0.34, 20]} />
          </mesh>
        )}
        <group ref={capGroupRef}>
          <mesh position={[0, 0.46, 0]}>
            <cylinderGeometry args={[0.047, 0.049, 0.058, 18]} />
            <meshStandardMaterial color={shelfMeta?.capColor || '#38bdf8'} roughness={0.38} />
          </mesh>
        </group>
      </group>

      {/* Dòng chất lỏng chảy xuống lòng cốc */}
      <mesh ref={streamRef} material={liquidMat} renderOrder={13}>
        <cylinderGeometry args={[0.014, 0.02, streamLen, 14]} />
      </mesh>

      {/* Sóng mặt thoáng */}
      <mesh ref={ripple1Ref} rotation={[-Math.PI / 2, 0, 0]} renderOrder={12}>
        <ringGeometry args={[0.11, 0.14, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={ripple2Ref} rotation={[-Math.PI / 2, 0, 0]} renderOrder={12}>
        <ringGeometry args={[0.11, 0.14, 32]} />
        <meshBasicMaterial color={anim.colorHex} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Giọt bắn mặt thoáng */}
      <instancedMesh ref={splashRef} args={[undefined, undefined, splashCount]} material={liquidMat} renderOrder={14}>
        <sphereGeometry args={[1, 8, 8]} />
      </instancedMesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Nhỏ giọt chỉ thị: Lọ nhỏ giọt từ kệ bay tới + bóp pipette         */
/* ------------------------------------------------------------------ */
const PipetteDropperAnim: React.FC<{
  anim: AddingAnimationState;
  shelfMeta: ShelfItemMeta | null;
  vesselWorldOrigin: [number, number, number];
  rimY: number;
  surfaceY: number;
  surfaceRadius: number;
}> = ({ anim, shelfMeta, vesselWorldOrigin, rimY, surfaceY, surfaceRadius }) => {
  const bottleRef = useRef<THREE.Group>(null);
  const pipetteRef = useRef<THREE.Group>(null);
  const bulbRef = useRef<THREE.Mesh>(null);
  const dropsRef = useRef<THREE.InstancedMesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posTmp = useMemo(() => new THREE.Vector3(), []);

  const dropMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: anim.colorHex,
        transparent: true,
        opacity: 0.9,
        roughness: 0.04,
        clearcoat: 1,
      }),
    [anim.colorHex]
  );

  const dropCount = 4;
  const tipY = rimY + 0.14;
  const hoverPos: [number, number, number] = useMemo(() => [0.46, rimY + 0.04, 0.08], [rimY]);
  const fromBench = Boolean(anim.fromBenchReagentId);
  const directDrop = Boolean(anim.skipShelfApproach);
  const startLocal = useMemo(
    () => getWorldToLocal(anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const returnLocal = useMemo(
    () => getWorldToLocal(anim.returnWorldPos || anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.returnWorldPos, anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const startRotY = anim.sourceRotY ?? 0;

  useFrame(() => {
    const p = THREE.MathUtils.clamp((performance.now() - anim.startedAt) / anim.durationMs, 0, 1);
    const { arriveFactor } = evalShelfFlight(p, startLocal, hoverPos, posTmp, {
      returnPos: returnLocal,
      fromBench,
      directDrop,
    });
    const pipActive = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.04, 0.16) * (1 - THREE.MathUtils.smoothstep(p, 0.68, 0.82))
      : THREE.MathUtils.smoothstep(p, 0.16, 0.28) * (1 - THREE.MathUtils.smoothstep(p, 0.74, 0.86));

    if (bottleRef.current) {
      bottleRef.current.position.copy(posTmp);
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(startRotY, 0, arriveFactor);
      if (fromBench) bottleRef.current.scale.setScalar(1.16);
    }

    if (pipetteRef.current) {
      pipetteRef.current.visible = pipActive > 0.02;
      pipetteRef.current.position.set(0, tipY + (1 - pipActive) * 0.36, 0);
      pipetteRef.current.rotation.z = -0.07 * pipActive;
    }

    if (bulbRef.current) {
      const squeeze = p > (directDrop ? 0.12 : 0.24) && p < (directDrop ? 0.66 : 0.74) ? Math.abs(Math.sin(p * Math.PI * 8)) * 0.22 : 0;
      bulbRef.current.scale.set(1 - squeeze, 1 + squeeze * 0.35, 1 - squeeze);
    }

    let latestImpact = -1;
    if (dropsRef.current) {
      const baseStart = directDrop ? 0.13 : 0.25;
      for (let i = 0; i < dropCount; i++) {
        const start = baseStart + i * 0.11;
        const fallDur = 0.2;
        const dp = (p - start) / fallDur;
        if (dp >= 0 && dp <= 1) {
          const y = tipY - 0.02 - (tipY - surfaceY) * dp * dp;
          dummy.position.set(0, y, 0);
          dummy.scale.set(0.015, 0.024 * (1 + dp * 0.35), 0.015);
        } else {
          dummy.position.set(0, -10, 0);
          dummy.scale.setScalar(0.0001);
          if (dp > 1 && dp < 1.9) {
            latestImpact = Math.max(latestImpact, dp - 1);
          }
        }
        dummy.updateMatrix();
        dropsRef.current.setMatrixAt(i, dummy.matrix);
      }
      dropsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rippleRef.current) {
      const showRipple = latestImpact >= 0 && latestImpact < 0.85;
      rippleRef.current.visible = showRipple;
      if (showRipple) {
        const rp = latestImpact / 0.85;
        rippleRef.current.position.set(0, surfaceY + 0.008, 0);
        rippleRef.current.scale.setScalar(0.12 + rp * Math.max(0.45, surfaceRadius * 2.0));
        (rippleRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * 0.65;
      }
    }
  });

  return (
    <group>
      {/* Lọ thuốc thử bay từ kệ tới cạnh miệng bình */}
      <group ref={bottleRef} position={startLocal}>
        {shelfMeta && <ReagentContainer3D meta={shelfMeta} capRemoved />}
      </group>

      {/* Ống nhỏ giọt Pasteur bóp giọt ngay tâm miệng bình */}
      <group ref={pipetteRef} position={[0, tipY, 0]}>
        <mesh position={[0, 0.06, 0]} material={deliveryGlassMat} dispose={null} renderOrder={14}>
          <cylinderGeometry args={[0.018, 0.005, 0.14, 16]} />
        </mesh>
        <mesh position={[0, 0.25, 0]} material={deliveryGlassMat} dispose={null} renderOrder={14}>
          <cylinderGeometry args={[0.02, 0.018, 0.26, 16]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} material={dropMat}>
          <cylinderGeometry args={[0.014, 0.006, 0.18, 12]} />
        </mesh>
        <mesh ref={bulbRef} position={[0, 0.45, 0]} material={rubberBulbMat} dispose={null}>
          <capsuleGeometry args={[0.042, 0.09, 8, 16]} />
        </mesh>
      </group>

      <instancedMesh ref={dropsRef} args={[undefined, undefined, dropCount]} material={dropMat} renderOrder={14}>
        <sphereGeometry args={[1, 10, 10]} />
      </instancedMesh>

      <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} renderOrder={12}>
        <ringGeometry args={[0.1, 0.135, 32]} />
        <meshBasicMaterial color={anim.colorHex} transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Xúc BỘT rắn bằng thìa inox — Lọ rắn bay từ kệ ra + đổ bột mịn     */
/* ------------------------------------------------------------------ */
const SolidPowderAnim: React.FC<{
  anim: AddingAnimationState;
  shelfMeta: ShelfItemMeta | null;
  vesselWorldOrigin: [number, number, number];
  rimY: number;
  surfaceY: number;
}> = ({ anim, shelfMeta, vesselWorldOrigin, rimY, surfaceY }) => {
  const jarRef = useRef<THREE.Group>(null);
  const spatulaRef = useRef<THREE.Group>(null);
  const grainsRef = useRef<THREE.InstancedMesh>(null);
  const moundRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posTmp = useMemo(() => new THREE.Vector3(), []);

  const powderMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: anim.colorHex, roughness: 0.92, metalness: 0.04 }),
    [anim.colorHex]
  );

  const grainCount = 34;
  const grainSeeds = useMemo(
    () =>
      Array.from({ length: grainCount }, (_, i) => ({
        dx: (((i * 37) % 100) / 100 - 0.5) * 0.09,
        dz: (((i * 53) % 100) / 100 - 0.5) * 0.09,
        delay: 0.24 + ((i * 19) % 100) / 100 * 0.36,
        dur: 0.22 + ((i * 29) % 100) / 100 * 0.1,
        scale: 0.01 + ((i * 13) % 100) / 100 * 0.011,
      })),
    []
  );

  const spoonY = rimY + 0.24;
  const hoverPos: [number, number, number] = useMemo(() => [0.5, rimY + 0.02, 0.06], [rimY]);
  const fromBench = Boolean(anim.fromBenchReagentId);
  const directDrop = Boolean(anim.skipShelfApproach);
  const startLocal = useMemo(
    () => getWorldToLocal(anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const returnLocal = useMemo(
    () => getWorldToLocal(anim.returnWorldPos || anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.returnWorldPos, anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const startRotY = anim.sourceRotY ?? 0;

  useFrame(() => {
    const p = THREE.MathUtils.clamp((performance.now() - anim.startedAt) / anim.durationMs, 0, 1);
    const { arriveFactor } = evalShelfFlight(p, startLocal, hoverPos, posTmp, {
      returnPos: returnLocal,
      fromBench,
      directDrop,
    });
    const active = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.04, 0.16) * (1 - THREE.MathUtils.smoothstep(p, 0.66, 0.8))
      : THREE.MathUtils.smoothstep(p, 0.16, 0.28) * (1 - THREE.MathUtils.smoothstep(p, 0.72, 0.85));
    const tilt = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.1, 0.24) * (1 - THREE.MathUtils.smoothstep(p, 0.62, 0.74))
      : THREE.MathUtils.smoothstep(p, 0.22, 0.36) * (1 - THREE.MathUtils.smoothstep(p, 0.66, 0.78));

    if (jarRef.current) {
      jarRef.current.position.copy(posTmp);
      jarRef.current.rotation.y = THREE.MathUtils.lerp(startRotY, 0, arriveFactor);
      if (fromBench) jarRef.current.scale.setScalar(1.16);
    }

    if (spatulaRef.current) {
      spatulaRef.current.visible = active > 0.02;
      spatulaRef.current.position.set(0.06 + (1 - active) * 0.44, spoonY + (1 - active) * 0.12, 0);
      const tap = tilt > 0.5 ? Math.sin(p * 52) * 0.07 : 0;
      spatulaRef.current.rotation.z = tilt * 0.82 + tap;
    }

    if (moundRef.current) {
      const remain = Math.max(0.05, 1 - THREE.MathUtils.smoothstep(p, 0.25, 0.65));
      moundRef.current.scale.setScalar(remain);
    }

    if (grainsRef.current) {
      for (let i = 0; i < grainCount; i++) {
        const s = grainSeeds[i];
        const gp = (p - s.delay) / s.dur;
        if (gp >= 0 && gp <= 1) {
          const y = spoonY - 0.02 - (spoonY - surfaceY) * gp * gp;
          const spread = 1 + gp * 1.45;
          dummy.position.set(s.dx * spread, y, s.dz * spread);
          dummy.rotation.set(gp * 4 + i, gp * 3, 0);
          dummy.scale.setScalar(s.scale);
        } else {
          dummy.position.set(0, -10, 0);
          dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix();
        grainsRef.current.setMatrixAt(i, dummy.matrix);
      }
      grainsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Lọ chất rắn mở nắp bay từ kệ tới cạnh cốc */}
      <group ref={jarRef} position={startLocal}>
        {shelfMeta && <ReagentContainer3D meta={shelfMeta} capRemoved solidFormOverride={anim.solidForm} />}
      </group>

      {/* Thìa xúc bột bằng thép không gỉ */}
      <group ref={spatulaRef} position={[0.06, spoonY, 0]}>
        <mesh position={[0.26, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.brushedSteel} dispose={null}>
          <boxGeometry args={[0.014, 0.52, 0.032]} />
        </mesh>
        <mesh position={[-0.04, 0.01, 0]} material={sharedMaterials.chrome} dispose={null}>
          <boxGeometry args={[0.14, 0.012, 0.068]} />
        </mesh>
        <mesh ref={moundRef} position={[-0.04, 0.035, 0]} material={powderMat}>
          <coneGeometry args={[0.048, 0.048, 14]} />
        </mesh>
      </group>

      {/* Dòng hạt bột mịn rơi xuống đáy cốc */}
      <instancedMesh ref={grainsRef} args={[undefined, undefined, grainCount]} material={powderMat} renderOrder={14}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Thả VIÊN hoặc LÁ/THANH — HÌNH DẠNG KHỚP 100% VỚI ĐÁY CỐC!         */
/* ------------------------------------------------------------------ */
const SolidPieceAnim: React.FC<{
  anim: AddingAnimationState;
  shelfMeta: ShelfItemMeta | null;
  vesselWorldOrigin: [number, number, number];
  rimY: number;
  surfaceY: number;
  surfaceRadius: number;
  hasLiquid: boolean;
}> = ({ anim, shelfMeta, vesselWorldOrigin, rimY, surfaceY, surfaceRadius, hasLiquid }) => {
  const jarRef = useRef<THREE.Group>(null);
  const tweezersRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const pieceGroupRef = useRef<THREE.Group>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const splashRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posTmp = useMemo(() => new THREE.Vector3(), []);

  const isStrip = anim.solidForm === 'lá/thanh';
  const isMetallic = Boolean(anim.isMetallicSolid);

  const pieceMat = useMemo(
    () =>
      isMetallic
        ? getMetalMaterial(anim.colorHex, 0.22)
        : new THREE.MeshStandardMaterial({ color: anim.colorHex, metalness: 0.12, roughness: 0.45 }),
    [anim.colorHex, isMetallic]
  );
  const splashMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.78, roughness: 0.1 }),
    []
  );

  const splashCount = 12;
  const splashSeeds = useMemo(
    () =>
      Array.from({ length: splashCount }, (_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        return {
          vx: Math.cos(ang) * (0.08 + ((i * 23) % 100) / 100 * 0.14),
          vz: Math.sin(ang) * (0.08 + ((i * 23) % 100) / 100 * 0.14),
          vy: 0.22 + ((i * 37) % 100) / 100 * 0.22,
          size: 0.01 + ((i * 19) % 100) / 100 * 0.008,
        };
      }),
    []
  );

  const holdY = rimY + (isStrip ? 0.28 : 0.18);
  const hoverPos: [number, number, number] = useMemo(() => [0.5, rimY + 0.02, 0.06], [rimY]);
  const fromBench = Boolean(anim.fromBenchReagentId);
  const directDrop = Boolean(anim.skipShelfApproach);
  const startLocal = useMemo(
    () => getWorldToLocal(anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const returnLocal = useMemo(
    () => getWorldToLocal(anim.returnWorldPos || anim.sourceWorldPos, vesselWorldOrigin, hoverPos),
    [anim.returnWorldPos, anim.sourceWorldPos, vesselWorldOrigin, hoverPos]
  );
  const startRotY = anim.sourceRotY ?? 0;

  useFrame(() => {
    const p = THREE.MathUtils.clamp((performance.now() - anim.startedAt) / anim.durationMs, 0, 1);
    const { arriveFactor } = evalShelfFlight(p, startLocal, hoverPos, posTmp, {
      returnPos: returnLocal,
      fromBench,
      directDrop,
    });
    const active = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.04, 0.16) * (1 - THREE.MathUtils.smoothstep(p, 0.62, 0.78))
      : THREE.MathUtils.smoothstep(p, 0.15, 0.28) * (1 - THREE.MathUtils.smoothstep(p, 0.64, 0.82));
    const openFrac = directDrop
      ? THREE.MathUtils.smoothstep(p, 0.18, 0.28)
      : THREE.MathUtils.smoothstep(p, 0.3, 0.4);

    if (jarRef.current) {
      jarRef.current.position.copy(posTmp);
      jarRef.current.rotation.y = THREE.MathUtils.lerp(startRotY, 0, arriveFactor);
      if (fromBench) jarRef.current.scale.setScalar(1.16);
    }

    if (tweezersRef.current) {
      tweezersRef.current.visible = active > 0.02;
      tweezersRef.current.position.set(0, holdY + (1 - active) * 0.32, 0);
      tweezersRef.current.rotation.z = -0.16;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.z = -0.05 - openFrac * 0.14;
      rightArmRef.current.rotation.z = 0.05 + openFrac * 0.14;
    }

    const fallStart = directDrop ? 0.2 : 0.32;
    const fallP = (p - fallStart) / 0.28;
    if (pieceGroupRef.current) {
      if (p < fallStart) {
        pieceGroupRef.current.visible = active > 0.06;
        pieceGroupRef.current.position.set(0, holdY - (isStrip ? 0.12 : 0.02) + (1 - active) * 0.32, 0);
        pieceGroupRef.current.rotation.set(0.14, 0.45, isStrip ? -0.26 : 0.2);
      } else if (fallP <= 1) {
        pieceGroupRef.current.visible = true;
        const startDropY = holdY - (isStrip ? 0.12 : 0.02);
        const endDropY = surfaceY + (isStrip ? 0.12 : 0.01);
        const y = startDropY - (startDropY - endDropY) * fallP * fallP;
        pieceGroupRef.current.position.set(0, y, 0);
        if (isStrip) {
          // Lá/thanh kim loại trượt thẳng nghiêng tự nhiên đúng tư thế sẽ tựa ở đáy cốc!
          pieceGroupRef.current.rotation.set(0.14, 0.45 + fallP * 0.4, -0.28 - fallP * 0.05);
        } else {
          pieceGroupRef.current.rotation.set(0.3 + fallP * 3.2, fallP * 4.2, fallP * 1.8);
        }
      } else {
        pieceGroupRef.current.visible = false;
      }
    }

    const splashP = (p - (fallStart + 0.27)) / 0.36;
    const showSplash = hasLiquid && splashP > 0 && splashP < 1;
    if (rippleRef.current) {
      rippleRef.current.visible = showSplash;
      if (showSplash) {
        rippleRef.current.position.set(0, surfaceY + 0.008, 0);
        rippleRef.current.scale.setScalar(0.15 + splashP * Math.max(0.55, surfaceRadius * 2.4));
        (rippleRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - splashP) * 0.72;
      }
    }
    if (splashRef.current) {
      splashRef.current.visible = showSplash;
      if (showSplash) {
        for (let i = 0; i < splashCount; i++) {
          const s = splashSeeds[i];
          const x = s.vx * splashP;
          const z = s.vz * splashP;
          const y = surfaceY + 0.01 + s.vy * splashP - 0.42 * splashP * splashP;
          dummy.position.set(x, Math.max(surfaceY, y), z);
          dummy.scale.setScalar(s.size * (1 - splashP * 0.6));
          dummy.updateMatrix();
          splashRef.current.setMatrixAt(i, dummy.matrix);
        }
        splashRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      {/* Lọ rắn mở nắp bay từ kệ tới cạnh bình */}
      <group ref={jarRef} position={startLocal}>
        {shelfMeta && <ReagentContainer3D meta={shelfMeta} capRemoved solidFormOverride={anim.solidForm} />}
      </group>

      {/* Kẹp gắp kim loại inox (Tweezers) */}
      <group ref={tweezersRef} position={[0, holdY, 0]}>
        <mesh ref={leftArmRef} position={[-0.024, 0.22, 0]} material={sharedMaterials.chrome} dispose={null}>
          <boxGeometry args={[0.01, 0.46, 0.018]} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.024, 0.22, 0]} material={sharedMaterials.chrome} dispose={null}>
          <boxGeometry args={[0.01, 0.46, 0.018]} />
        </mesh>
        <mesh position={[0, 0.45, 0]} material={sharedMaterials.brushedSteel} dispose={null}>
          <boxGeometry args={[0.06, 0.04, 0.022]} />
        </mesh>
      </group>

      {/* Vật rắn rơi xuống: KHỚP 100% hình học & chất liệu với vật nằm dưới đáy cốc! */}
      <group ref={pieceGroupRef}>
        {isStrip ? (
          /* Dạng LÁ / THANH kim loại dẹt sắc nét */
          <mesh material={pieceMat} castShadow renderOrder={14}>
            <boxGeometry args={[0.056, 0.36, 0.015]} />
          </mesh>
        ) : (
          /* Dạng VIÊN / HẠT đa diện sắc nét (khớp đúng 3 viên dưới đáy cốc) */
          <group>
            <mesh position={[-0.028, 0.01, 0.012]} rotation={[0.4, 0.8, 0.2]} material={pieceMat} castShadow renderOrder={14}>
              <dodecahedronGeometry args={[0.036, 0]} />
            </mesh>
            <mesh position={[0.03, -0.008, -0.012]} rotation={[1.2, 0.3, 0.6]} material={pieceMat} castShadow renderOrder={14}>
              <dodecahedronGeometry args={[0.034, 0]} />
            </mesh>
            <mesh position={[0, 0.028, -0.018]} rotation={[2.0, 1.4, 0.1]} material={pieceMat} castShadow renderOrder={14}>
              <dodecahedronGeometry args={[0.032, 0]} />
            </mesh>
          </group>
        )}
      </group>

      {/* Sóng nước & tia nước bắn khi rơi tõm */}
      <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} renderOrder={12}>
        <ringGeometry args={[0.12, 0.16, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <instancedMesh ref={splashRef} args={[undefined, undefined, splashCount]} material={splashMat} renderOrder={14}>
        <sphereGeometry args={[1, 8, 8]} />
      </instancedMesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Component điều phối chính theo loại animation                        */
/* ------------------------------------------------------------------ */
export const ChemicalDeliveryAnim3D: React.FC<{
  anim: AddingAnimationState;
  vesselWorldOrigin: [number, number, number];
  rimY: number;
  surfaceY: number;
  surfaceRadius: number;
  hasLiquid: boolean;
}> = ({ anim, vesselWorldOrigin, rimY, surfaceY, surfaceRadius, hasLiquid }) => {
  const shelfMeta = useMemo(() => getOrCreateReagentMeta(anim.chemId), [anim.chemId]);

  switch (anim.mode) {
    case 'pour_liquid':
      return (
        <PouringBottleAnim
          anim={anim}
          shelfMeta={shelfMeta}
          vesselWorldOrigin={vesselWorldOrigin}
          rimY={rimY}
          surfaceY={surfaceY}
          surfaceRadius={surfaceRadius}
        />
      );
    case 'pipette_drop':
      return (
        <PipetteDropperAnim
          anim={anim}
          shelfMeta={shelfMeta}
          vesselWorldOrigin={vesselWorldOrigin}
          rimY={rimY}
          surfaceY={surfaceY}
          surfaceRadius={surfaceRadius}
        />
      );
    case 'solid_powder':
      return (
        <SolidPowderAnim
          anim={anim}
          shelfMeta={shelfMeta}
          vesselWorldOrigin={vesselWorldOrigin}
          rimY={rimY}
          surfaceY={surfaceY}
        />
      );
    case 'solid_piece':
    default:
      return (
        <SolidPieceAnim
          anim={anim}
          shelfMeta={shelfMeta}
          vesselWorldOrigin={vesselWorldOrigin}
          rimY={rimY}
          surfaceY={surfaceY}
          surfaceRadius={surfaceRadius}
          hasLiquid={hasLiquid}
        />
      );
  }
};
