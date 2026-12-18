// src/components/Lab3D/reactions/ReactionEffects3D.tsx
// Hệ thống hiệu ứng phản ứng hóa học 3D siêu thực (4K PBR + HDR Bloom):
// - Bọt khí Fresnel khúc xạ + luồng khí thể tích mềm (NO2 nâu đỏ, Cl2 vàng lục, O2/H2O sương mù)
// - Mưa vàng PbI2 (tinh thể lục giác ánh kim xoay lấp lánh)
// - Rắn Carbon đen (H2SO4 đặc + đường: cột carbon xốp dâng trào + hơi nước nóng)
// - Kim loại kiềm Na/K cháy nổ trên nước (viên nóng chảy trượt, lửa tím/vàng, sóng mặt nước, tia lửa HDR, khói NaOH, sóng xung kích)
// - Kết tủa đa hình thái (keo bông, bột mịn, tinh thể, đỏ gạch Cu2O)
// - Rót dung dịch qua phễu thủy tinh & đũa dẫn dòng
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { createBubbleMaterial, createFresnelGlassMaterial } from '../equipment/materials';
import { VolumetricFlame } from '../equipment/LabHardware';
import { getGlowTexture, getSmokeTexture } from '../realism/proceduralTextures';
import { useQualityProfile } from '../realism/RenderPipeline';
import type { BuiltVessel } from '../equipment/glassProfiles';

/* ------------------------------------------------------------------ */
/* 1. Bọt khí Fresnel trong lòng chất lỏng + Đám mây khí/hơi mềm mại    */
/* ------------------------------------------------------------------ */
export const GasAndVaporSystem: React.FC<{
  built: BuiltVessel;
  liquidLevel: number;
  gasColorHex: string;
  gasLabel: string;
  intensity: number;
  isColoredSmoke: boolean;
  showLabel: boolean;
}> = ({ built, liquidLevel, gasColorHex, gasLabel, intensity, isColoredSmoke, showLabel }) => {
  const profile = useQualityProfile();
  const bubbleCount = Math.max(12, Math.round(46 * profile.particleScale));
  const plumeCount = Math.max(5, Math.round((isColoredSmoke ? 16 : 10) * profile.particleScale));
  const bubbleRef = useRef<THREE.InstancedMesh>(null);
  const plumeGroupRef = useRef<THREE.Group>(null);
  const labelRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const isTint = gasColorHex !== '#ffffff' && gasColorHex !== '#f8fafc';
  const bubbleMat = useMemo(
    () => createBubbleMaterial(isTint ? gasColorHex : '#e6f7ff'),
    [gasColorHex, isTint]
  );
  useEffect(() => () => bubbleMat.dispose(), [bubbleMat]);
  const smokeTex = useMemo(() => getSmokeTexture(), []);

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: bubbleCount }, (_, i) => {
        const s = (i * 1.6180339887) % 1;
        return {
          angle: ((i * 2.39996) % (Math.PI * 2)),
          rFrac: 0.08 + Math.sqrt(s) * 0.8,
          speed: 0.45 + ((i * 37) % 100) / 100 * 0.95,
          offset: ((i * 73) % 100) / 100,
          scale: 0.008 + ((i * 19) % 100) / 100 * 0.018,
          wobbleFreq: 2.5 + ((i * 13) % 10) * 0.4,
        };
      }),
    [bubbleCount]
  );

  const plumeSeeds = useMemo(
    () =>
      Array.from({ length: plumeCount }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: 0.05 + ((i * 29) % 100) / 100 * 0.65,
        speed: 0.24 + ((i * 43) % 100) / 100 * 0.34,
        offset: ((i * 61) % 100) / 100,
        baseScale: (isColoredSmoke ? 0.24 : 0.16) + ((i * 17) % 100) / 100 * (isColoredSmoke ? 0.22 : 0.14),
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.2 + ((i * 11) % 10) * 0.05),
      })),
    [plumeCount, isColoredSmoke]
  );

  const plumeColor = isTint ? gasColorHex : '#e2f1ff';
  const liquidSpan = Math.max(0.08, liquidLevel - built.floorY);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speedMult = THREE.MathUtils.clamp(intensity, 0.7, 2.6);

    if (bubbleRef.current) {
      for (let i = 0; i < bubbleCount; i++) {
        const s = bubbleSeeds[i];
        const p = (t * s.speed * speedMult + s.offset) % 1;
        const y = built.floorY + 0.015 + p * (liquidSpan - 0.015);
        const maxR = Math.max(0.02, built.radiusAt(y) - 0.022);
        const r = s.rFrac * maxR;
        const wobble = Math.sin(t * s.wobbleFreq + i) * 0.014;
        const x = Math.cos(s.angle + t * 0.5) * r + wobble;
        const z = Math.sin(s.angle + t * 0.5) * r - wobble;
        dummy.position.set(x, y, z);
        // Bọt giãn nhẹ khi gần mặt thoáng và dẹt nhẹ theo chiều ngang
        const grow = 0.65 + p * 0.65;
        dummy.scale.set(s.scale * grow * 1.12, s.scale * grow * 0.92, s.scale * grow * 1.12);
        dummy.updateMatrix();
        bubbleRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubbleRef.current.instanceMatrix.needsUpdate = true;
    }

    if (plumeGroupRef.current) {
      const children = plumeGroupRef.current.children as THREE.Sprite[];
      const rimR = Math.max(0.08, built.rimRadius * 0.85);
      for (let i = 0; i < children.length; i++) {
        const sp = children[i];
        const s = plumeSeeds[i];
        if (!s || !sp) continue;
        const p = (t * s.speed * Math.min(1.8, speedMult) + s.offset) % 1;
        const startY = Math.min(built.rimY - 0.05, Math.max(liquidLevel + 0.02, built.rimY * 0.55));
        const y = startY + p * (isColoredSmoke ? 1.55 : 1.05);
        const aboveRim = Math.max(0, y - built.rimY);
        const maxR = y < built.rimY ? Math.max(0.05, built.radiusAt(y) * 0.72) : rimR * (1 + aboveRim * 1.65);
        const r = s.rFrac * maxR;
        const swirl = t * 0.45 + p * 1.6;
        sp.position.set(Math.cos(s.angle + swirl) * r, y, Math.sin(s.angle + swirl) * r);
        const sc = s.baseScale * (0.45 + p * 1.65);
        sp.scale.set(sc, sc, 1);
        const mat = sp.material as THREE.SpriteMaterial;
        const fadeIn = THREE.MathUtils.smoothstep(p, 0, 0.16);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.52, 1.0);
        mat.opacity = fadeIn * fadeOut * (isColoredSmoke ? 0.52 : 0.28);
        mat.rotation = s.offset * 6.28 + t * s.rotSpeed;
      }
    }

    if (labelRef.current) {
      labelRef.current.position.y = built.rimY + 0.22 + Math.sin(t * 2.5) * 0.04;
    }
  });

  return (
    <group>
      {/* Bọt khí khúc xạ trong chất lỏng */}
      <instancedMesh
        ref={bubbleRef}
        args={[undefined, undefined, bubbleCount]}
        material={bubbleMat}
        renderOrder={6}
        userData={{ noAO: true }}
      >
        <sphereGeometry args={[1, 14, 10]} />
      </instancedMesh>

      {/* Đám mây khí / hơi mềm mại bằng sprite (nhãn khí gộp vào stack tên cốc để không che phản ứng) */}
      <group ref={plumeGroupRef} userData={{ noAO: true }}>
        {plumeSeeds.map((_, idx) => (
          <sprite key={idx} renderOrder={18}>
            <spriteMaterial
              map={smokeTex}
              color={plumeColor}
              transparent
              opacity={0.35}
              depthWrite={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Mưa vàng PbI₂ (Golden Rain) — tinh thể lục giác ánh vàng xoay lấp lánh */
/* ------------------------------------------------------------------ */
export const GoldenRainEffect: React.FC<{
  built: BuiltVessel;
  liquidLevel: number;
}> = ({ built, liquidLevel }) => {
  const profile = useQualityProfile();
  const count = Math.max(48, Math.round(145 * profile.particleScale));
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Tinh thể lục giác dẹt ánh kim vàng thật (PbI2) — KHÔNG chói lóa, lấp lánh từng vảy lục giác sắc nét
  const plateletGeo = useMemo(() => new THREE.CylinderGeometry(1, 1, 0.16, 6), []);
  const goldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#eab308',
        emissive: '#a16207',
        emissiveIntensity: 0.06,
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
    []
  );
  useEffect(
    () => () => {
      plateletGeo.dispose();
      goldMat.dispose();
    },
    [plateletGeo, goldMat]
  );

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: Math.sqrt(((i * 37) % 1000) / 1000) * 0.88,
        speed: 0.06 + ((i * 53) % 100) / 100 * 0.1,
        offset: ((i * 89) % 1000) / 1000,
        scale: 0.011 + ((i * 19) % 100) / 100 * 0.014,
        spinX: 1.5 + ((i * 11) % 10) * 0.35,
        spinY: 1.2 + ((i * 17) % 10) * 0.4,
        drift: 0.012 + ((i * 7) % 10) * 0.002,
      })),
    [count]
  );

  const liquidSpan = Math.max(0.12, liquidLevel - built.floorY - 0.03);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const p = (t * s.speed + s.offset) % 1;
      const y = built.floorY + 0.025 + (1 - p) * liquidSpan;
      const maxR = Math.max(0.03, built.radiusAt(y) - 0.024);
      const r = s.rFrac * maxR;
      const sway = Math.sin(t * 1.4 + i) * s.drift;
      const x = Math.cos(s.angle + t * 0.12) * r + sway;
      const z = Math.sin(s.angle + t * 0.12) * r - sway;
      dummy.position.set(x, y, z);
      dummy.rotation.set(t * s.spinX + i, t * s.spinY + i * 0.5, Math.sin(t + i) * 0.6);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const floorR = Math.max(0.06, built.radiusAt(built.floorY + 0.03) - 0.015);
  return (
    <group>
      <instancedMesh ref={meshRef} args={[plateletGeo, goldMat, count]} renderOrder={5} />
      {/* Lớp tinh thể vàng lắng ở đáy (không đặt pointLight trong bình để tránh lóa bloom) */}
      <mesh position={[0, built.floorY + 0.018, 0]} material={goldMat} renderOrder={4}>
        <cylinderGeometry args={[floorR * 0.96, floorR, 0.024, 36]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Rắn Carbon Đen (H₂SO₄ đặc + Đường Saccharose) — cột carbon xốp dâng trào */
/* ------------------------------------------------------------------ */
export const CarbonSnakeEffect: React.FC<{
  built: BuiltVessel;
}> = ({ built }) => {
  const snakeGroupRef = useRef<THREE.Group>(null);
  const snakeMeshRef = useRef<THREE.InstancedMesh>(null);
  const progressRef = useRef(0.08);
  const steamRef = useRef<THREE.Group>(null);
  const smokeTex = useMemo(() => getSmokeTexture(), []);

  // Gom toàn bộ 34 đốt cột carbon vào 1 InstancedMesh duy nhất (34 draw calls -> 1 draw call!)
  const segments = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; r: number; sy: number; rot: number }> = [];
    const total = 34;
    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      const y = i * 0.048;
      const bend = t > 0.45 ? Math.pow(t - 0.45, 1.55) * 0.52 : 0;
      const x = Math.sin(t * 4.5) * 0.035 + bend;
      const z = Math.cos(t * 3.8) * 0.035 + bend * 0.3;
      const r = (0.145 - t * 0.045) * (0.85 + Math.sin(i * 2.7) * 0.16);
      items.push({ x, y, z, r: Math.max(0.06, r), sy: 0.72 + (i % 3) * 0.14, rot: i * 0.9 });
    }
    return items;
  }, []);

  const carbonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111318',
        roughness: 0.96,
        metalness: 0.06,
      }),
    []
  );
  useEffect(() => () => carbonMat.dispose(), [carbonMat]);

  React.useEffect(() => {
    if (!snakeMeshRef.current) return;
    const d = new THREE.Object3D();
    segments.forEach((seg, i) => {
      d.position.set(seg.x, seg.y, seg.z);
      d.rotation.set(seg.rot * 0.3, seg.rot, seg.rot * 0.2);
      d.scale.set(seg.r, seg.r * seg.sy, seg.r);
      d.updateMatrix();
      snakeMeshRef.current!.setMatrixAt(i, d.matrix);
    });
    snakeMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [segments]);

  const steamSeeds = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        r: 0.05 + ((i * 23) % 100) / 100 * 0.22,
        speed: 0.28 + ((i * 31) % 100) / 100 * 0.24,
        offset: ((i * 59) % 100) / 100,
      })),
    []
  );

  useFrame(({ clock }, delta) => {
    progressRef.current = Math.min(1, progressRef.current + delta * 0.14);
    const ease = 1 - Math.pow(1 - progressRef.current, 2.4);
    if (snakeGroupRef.current) {
      snakeGroupRef.current.scale.set(0.85 + ease * 0.15, Math.max(0.08, ease), 0.85 + ease * 0.15);
    }
    if (steamRef.current) {
      const t = clock.getElapsedTime();
      const children = steamRef.current.children as THREE.Sprite[];
      for (let i = 0; i < children.length; i++) {
        const sp = children[i];
        const s = steamSeeds[i];
        const p = (t * s.speed + s.offset) % 1;
        sp.position.set(
          Math.cos(s.angle + t * 0.4) * s.r * (1 + p * 1.8) + ease * 0.12,
          built.rimY * 0.7 + ease * 0.65 + p * 1.15,
          Math.sin(s.angle + t * 0.4) * s.r * (1 + p * 1.8)
        );
        const sc = 0.28 + p * 0.48;
        sp.scale.set(sc, sc, 1);
        const mat = sp.material as THREE.SpriteMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.36;
      }
    }
  });

  return (
    <group>
      <group ref={snakeGroupRef} position={[0, built.floorY + 0.04, 0]}>
        <instancedMesh
          ref={snakeMeshRef}
          args={[undefined, undefined, segments.length]}
          material={carbonMat}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 1]} />
        </instancedMesh>
      </group>
      <group ref={steamRef} userData={{ noAO: true }}>
        {steamSeeds.map((_, i) => (
          <sprite key={i} renderOrder={18}>
            <spriteMaterial map={smokeTex} color="#e2e8f0" transparent opacity={0.32} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Kết tủa đa hình thái (keo bông / bột mịn / đỏ gạch Cu₂O)          */
/* ------------------------------------------------------------------ */
export const RealisticPrecipitate: React.FC<{
  built: BuiltVessel;
  colorHex: string;
  liquidLevel: number;
  style?: 'powder' | 'fluffy' | 'brick_red';
}> = ({ built, colorHex, liquidLevel, style = 'fluffy' }) => {
  const profile = useQualityProfile();
  const fallingCount = Math.max(14, Math.round(36 * profile.particleScale));
  const settledCount = Math.max(22, Math.round(54 * profile.particleScale));
  const fallingRef = useRef<THREE.InstancedMesh>(null);
  const settledRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const floorR = Math.max(0.05, built.radiusAt(built.floorY + 0.03) - 0.018);

  const precipMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: style === 'powder' ? 0.92 : style === 'brick_red' ? 0.78 : 0.85,
        metalness: style === 'brick_red' ? 0.08 : 0.0,
        transparent: style === 'fluffy',
        opacity: style === 'fluffy' ? 0.88 : 0.96,
      }),
    [colorHex, style]
  );
  useEffect(() => () => precipMat.dispose(), [precipMat]);

  const fallingSeeds = useMemo(
    () =>
      Array.from({ length: fallingCount }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: Math.sqrt(((i * 41) % 100) / 100) * 0.84,
        speed: 0.1 + ((i * 23) % 100) / 100 * 0.18,
        offset: ((i * 71) % 100) / 100,
        scale: (style === 'fluffy' ? 0.018 : 0.011) + ((i * 13) % 100) / 100 * 0.016,
      })),
    [fallingCount, style]
  );

  const settledSeeds = useMemo(
    () =>
      Array.from({ length: settledCount }, (_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const r = Math.sqrt(((i * 37) % 1000) / 1000) * floorR * 0.88;
        return {
          x: Math.cos(ang) * r,
          y: built.floorY + 0.015 + ((i * 17) % 100) / 100 * (style === 'fluffy' ? 0.07 : 0.035),
          z: Math.sin(ang) * r,
          scale: (style === 'fluffy' ? 0.026 : 0.016) + ((i * 29) % 100) / 100 * 0.026,
          rx: (i * 0.7) % Math.PI,
          ry: (i * 1.1) % Math.PI,
        };
      }),
    [settledCount, floorR, built.floorY, style]
  );

  // Gom toàn bộ hạt kết tủa lắng đáy vào 1 InstancedMesh duy nhất (54-86 draw calls -> 1 draw call!)
  React.useEffect(() => {
    if (!settledRef.current) return;
    const d = new THREE.Object3D();
    const sy = style === 'fluffy' ? 0.85 : 0.65;
    settledSeeds.forEach((s, idx) => {
      d.position.set(s.x, s.y, s.z);
      d.rotation.set(s.rx, s.ry, 0);
      d.scale.set(s.scale * 1.25, s.scale * sy, s.scale * 1.15);
      d.updateMatrix();
      settledRef.current!.setMatrixAt(idx, d.matrix);
    });
    settledRef.current.instanceMatrix.needsUpdate = true;
  }, [settledSeeds, style]);

  const liquidSpan = Math.max(0.12, liquidLevel - built.floorY - 0.04);

  useFrame(({ clock }) => {
    if (!fallingRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < fallingCount; i++) {
      const s = fallingSeeds[i];
      const p = (t * s.speed + s.offset) % 1;
      const y = built.floorY + 0.03 + (1 - p) * liquidSpan;
      const maxR = Math.max(0.03, built.radiusAt(y) - 0.025);
      const r = s.rFrac * maxR;
      dummy.position.set(
        Math.cos(s.angle + t * 0.2) * r + Math.sin(t + i) * 0.01,
        y,
        Math.sin(s.angle + t * 0.2) * r
      );
      dummy.rotation.set(t * 0.4 + i, t * 0.3, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      fallingRef.current.setMatrixAt(i, dummy.matrix);
    }
    fallingRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={fallingRef} args={[undefined, undefined, fallingCount]} material={precipMat} renderOrder={5}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <mesh position={[0, built.floorY + 0.02, 0]} material={precipMat} renderOrder={4}>
        <cylinderGeometry args={[floorR * 0.96, floorR, style === 'fluffy' ? 0.038 : 0.024, 24]} />
      </mesh>
      <instancedMesh ref={settledRef} args={[undefined, undefined, settledCount]} material={precipMat} renderOrder={4}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Kim loại kiềm (Na / K / Li) cháy nổ trên mặt nước — hỗ trợ đa kim loại đồng thời */
/* ------------------------------------------------------------------ */
export const AlkaliReactionEffect: React.FC<{
  built: BuiltVessel;
  liquidLevel: number;
  hasExploded: boolean;
  isPotassium: boolean;
  showLabel: boolean;
  metalSymbol?: 'K' | 'Na' | 'Li';
  orbitPhase?: number;
  orbitFactor?: number;
  speedMult?: number;
  flameBaseColor?: string;
  flameTipColor?: string;
  sparkColor?: string;
  hasFlame?: boolean;
  showMetalBadge?: boolean;
  badgeText?: string;
  enablePointLight?: boolean;
}> = ({
  built,
  liquidLevel,
  hasExploded,
  isPotassium,
  metalSymbol,
  orbitPhase = 0,
  orbitFactor = 0.56,
  speedMult = 1.0,
  flameBaseColor,
  flameTipColor,
  sparkColor,
  hasFlame = true,
  showMetalBadge = false,
  badgeText,
  enablePointLight = true,
}) => {
  const profile = useQualityProfile();
  const beadRef = useRef<THREE.Group>(null);
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);
  const shockRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.InstancedMesh>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const flashLightRef = useRef<THREE.PointLight>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const smokeTex = useMemo(() => getSmokeTexture(), []);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const resolvedMetal: 'K' | 'Na' | 'Li' = metalSymbol || (isPotassium ? 'K' : 'Na');
  const flameTip = flameTipColor || (resolvedMetal === 'K' ? '#e879f9' : resolvedMetal === 'Li' ? '#fb7185' : '#facc15');
  const flameBase = flameBaseColor || (resolvedMetal === 'K' ? '#9333ea' : resolvedMetal === 'Li' ? '#e11d48' : '#f97316');
  const resolvedSparkHex = sparkColor || (resolvedMetal === 'K' ? '#e879f9' : resolvedMetal === 'Li' ? '#fda4af' : '#fde047');
  const surfaceR = Math.max(0.08, built.radiusAt(liquidLevel));
  const maxOrbit = Math.max(0.055, surfaceR * THREE.MathUtils.clamp(orbitFactor, 0.34, 0.72));

  const sparkCount = Math.round((hasExploded ? 34 : 18) * profile.particleScale);
  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: sparkCount }, (_, i) => {
        const ang = (i * 2.39996 + orbitPhase) % (Math.PI * 2);
        const spd = 0.38 + ((i * 37) % 100) / 100 * 0.82;
        return {
          vx: Math.cos(ang) * spd,
          vz: Math.sin(ang) * spd,
          vy: 0.85 + ((i * 53) % 100) / 100 * 1.25,
          rate: 0.95 + ((i * 19) % 100) / 100 * 0.85,
          offset: ((i * 67) % 100) / 100,
          scale: 0.011 + ((i * 11) % 100) / 100 * 0.015,
        };
      }),
    [sparkCount, orbitPhase]
  );

  const smokeCount = Math.round((hasExploded ? 10 : 7) * profile.particleScale);
  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: smokeCount }, (_, i) => ({
        angle: (i * 2.39996 + orbitPhase) % (Math.PI * 2),
        r: 0.035 + ((i * 29) % 100) / 100 * 0.2,
        speed: 0.35 + ((i * 41) % 100) / 100 * 0.38,
        offset: ((i * 73) % 100) / 100,
      })),
    [smokeCount, orbitPhase]
  );

  const sparkMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(resolvedSparkHex).multiplyScalar(1.9),
        toneMapped: false,
      }),
    [resolvedSparkHex]
  );

  const beadMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.92,
        roughness: 0.14,
        emissive: new THREE.Color(flameBase),
        emissiveIntensity: hasExploded ? 2.0 : 1.35,
      }),
    [flameBase, hasExploded]
  );
  useEffect(
    () => () => {
      sparkMat.dispose();
      beadMat.dispose();
    },
    [sparkMat, beadMat]
  );

  // Hướng & bán kính lệch riêng cho từng mẩu khi có nhiều kim loại cùng phản ứng trên 1 mặt nước
  const sectorBiasX = Math.cos(orbitPhase) * surfaceR * (showMetalBadge ? 0.22 : 0);
  const sectorBiasZ = Math.sin(orbitPhase) * surfaceR * (showMetalBadge ? 0.22 : 0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const baseSpd = (hasExploded ? 7.8 : 4.8) * speedMult;
    const rawX = sectorBiasX + Math.sin(t * baseSpd + orbitPhase) * Math.cos(t * (1.8 + speedMult * 0.4) + orbitPhase) * maxOrbit * (showMetalBadge ? 0.72 : 1);
    const rawZ = sectorBiasZ + Math.cos(t * baseSpd * 1.12 + orbitPhase * 1.3) * maxOrbit * (showMetalBadge ? 0.72 : 1);
    // Giữ viên kim loại luôn nằm gọn trong mặt thoáng chất lỏng (không xuyên thành kính)
    const dist = Math.hypot(rawX, rawZ);
    const safeMaxR = Math.max(0.04, surfaceR - 0.055);
    const clampScale = dist > safeMaxR ? safeMaxR / dist : 1;
    const bx = rawX * clampScale;
    const bz = rawZ * clampScale;
    const surfaceY = liquidLevel + 0.018;

    if (beadRef.current) {
      beadRef.current.position.set(bx, surfaceY, bz);
    }

    if (flashLightRef.current) {
      flashLightRef.current.position.set(bx, surfaceY + 0.24, bz);
      flashLightRef.current.intensity =
        (hasExploded ? 1.35 : 0.85) + Math.sin(t * 24 + orbitPhase) * (hasExploded ? 0.35 : 0.2);
    }

    // Sóng nước đồng tâm lan quanh viên kim loại
    [ripple1Ref.current, ripple2Ref.current].forEach((mesh, idx) => {
      if (!mesh) return;
      const p = (t * (1.8 + speedMult * 0.4) + idx * 0.5 + orbitPhase * 0.15) % 1;
      mesh.position.set(bx, liquidLevel + 0.004 + idx * 0.001, bz);
      const maxScale = Math.max(0.18, surfaceR * 1.15);
      mesh.scale.setScalar(0.14 + p * maxScale);
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.52;
    });

    if (shockRef.current && hasExploded) {
      const wave = (t * 1.55 + orbitPhase * 0.2) % 1;
      shockRef.current.position.set(bx * 0.35, liquidLevel + 0.036, bz * 0.35);
      shockRef.current.scale.setScalar(0.22 + wave * 1.65);
      (shockRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - wave) * 0.58;
    }

    if (sparksRef.current) {
      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeeds[i];
        const p = (t * s.rate * Math.max(0.85, speedMult * 0.9) + s.offset) % 1;
        const mult = hasExploded ? 1.2 : 0.65;
        const px = bx + s.vx * p * mult;
        const pz = bz + s.vz * p * mult;
        const py = surfaceY + s.vy * p * mult - 1.35 * p * p;
        dummy.position.set(px, Math.max(built.floorY + 0.04, py), pz);
        dummy.scale.set(s.scale * (1 - p * 0.6), s.scale * 2.1 * (1 - p * 0.5), s.scale * (1 - p * 0.6));
        dummy.updateMatrix();
        sparksRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparksRef.current.instanceMatrix.needsUpdate = true;
    }

    if (smokeRef.current) {
      const children = smokeRef.current.children as THREE.Sprite[];
      for (let i = 0; i < children.length; i++) {
        const sp = children[i];
        const s = smokeSeeds[i];
        const p = (t * s.speed + s.offset) % 1;
        sp.position.set(
          bx * 0.65 + Math.cos(s.angle + t * 0.6) * s.r * (1 + p * 2.0),
          surfaceY + 0.09 + p * 1.35,
          bz * 0.65 + Math.sin(s.angle + t * 0.6) * s.r * (1 + p * 2.0)
        );
        const sc = 0.2 + p * 0.48;
        sp.scale.set(sc, sc, 1);
        (sp.material as THREE.SpriteMaterial).opacity = Math.sin(p * Math.PI) * (hasExploded ? 0.44 : 0.3);
      }
    }
  });

  const badgeTone =
    resolvedMetal === 'K'
      ? 'bg-fuchsia-950/90 text-fuchsia-200 border-fuchsia-400/75'
      : resolvedMetal === 'Li'
      ? 'bg-rose-950/90 text-rose-200 border-rose-400/75'
      : 'bg-amber-950/90 text-amber-200 border-amber-400/75';

  return (
    <group>
      {/* Viên kim loại kiềm nóng chảy trượt trên mặt nước + ngọn lửa thể tích đặc trưng từng kim loại */}
      <group ref={beadRef} position={[sectorBiasX, liquidLevel + 0.02, sectorBiasZ]}>
        <mesh material={beadMat}>
          <sphereGeometry args={[hasExploded ? 0.048 : 0.035, 20, 16]} />
        </mesh>
        {hasFlame && (
          <group position={[0, 0.015, 0]}>
            <VolumetricFlame
              radius={resolvedMetal === 'K' ? 0.082 : hasExploded ? 0.068 : 0.05}
              height={resolvedMetal === 'K' ? 0.34 : hasExploded ? 0.26 : 0.2}
              baseColor={flameBase}
              tipColor={flameTip}
              coreColor="#f8fafc"
              intensity={resolvedMetal === 'K' ? 2.1 : hasExploded ? 1.85 : 1.55}
              turbulence={resolvedMetal === 'K' ? 2.1 : 1.65}
              withLight={false}
            />
          </group>
        )}
        {/* Quầng sáng mềm bao quanh không gây lóa trắng */}
        <sprite scale={hasExploded ? [0.32, 0.32, 1] : [0.22, 0.22, 1]} renderOrder={22} userData={{ noAO: true }}>
          <spriteMaterial
            map={glowTex}
            color={flameTip}
            transparent
            opacity={hasExploded ? 0.32 : 0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
        {showMetalBadge && (
          <Html position={[0, hasFlame ? 0.38 : 0.16, 0]} center zIndexRange={[18, 0]}>
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap shadow-lg pointer-events-none ${badgeTone}`}>
              {badgeText || resolvedMetal}
            </div>
          </Html>
        )}
      </group>

      {/* Sóng nước lan trên mặt thoáng */}
      <mesh ref={ripple1Ref} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8} userData={{ noAO: true }}>
        <ringGeometry args={[0.13, 0.17, 36]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={ripple2Ref} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8} userData={{ noAO: true }}>
        <ringGeometry args={[0.13, 0.17, 36]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Sóng xung kích khi phản ứng bùng nổ */}
      {hasExploded && (
        <mesh ref={shockRef} rotation={[-Math.PI / 2, 0, 0]} renderOrder={19} userData={{ noAO: true }}>
          <ringGeometry args={[0.22, 0.31, 44]} />
          <meshBasicMaterial
            color={new THREE.Color(flameTip).multiplyScalar(2.2)}
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Tia lửa bắn theo quỹ đạo parabol */}
      <instancedMesh ref={sparksRef} args={[undefined, undefined, sparkCount]} material={sparkMat} renderOrder={21} userData={{ noAO: true }}>
        <octahedronGeometry args={[1, 0]} />
      </instancedMesh>

      {/* Khói trắng NaOH / KOH / LiOH bốc lên */}
      <group ref={smokeRef} userData={{ noAO: true }}>
        {smokeSeeds.map((_, i) => (
          <sprite key={i} renderOrder={18}>
            <spriteMaterial map={smokeTex} color="#f8fafc" transparent opacity={0.38} depthWrite={false} />
          </sprite>
        ))}
      </group>

      {enablePointLight && <pointLight ref={flashLightRef} color={flameTip} intensity={1.15} distance={3.2} decay={1.6} />}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Rót dung dịch qua Phễu thủy tinh + Đũa dẫn dòng + Dòng chảy khúc xạ */
/* ------------------------------------------------------------------ */
const funnelGlassMat = createFresnelGlassMaterial({ baseAlpha: 0.08, fresnelAlpha: 0.68 });

export const PouringFunnelAndRod3D: React.FC<{
  fromPos: [number, number, number];
  toPos: [number, number, number];
  toRimY: number;
  colorHex: string;
}> = ({ fromPos, toPos, toRimY, colorHex }) => {
  const streamRef = useRef<THREE.Mesh>(null);
  const dirX = fromPos[0] >= toPos[0] ? 1 : -1;

  const streamMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.06,
        ior: 1.333,
        clearcoat: 1,
        transparent: true,
        opacity: 0.78,
      }),
    [colorHex]
  );
  useEffect(() => () => streamMat.dispose(), [streamMat]);

  useFrame(({ clock }) => {
    if (streamRef.current) {
      const pulse = 0.88 + Math.sin(clock.getElapsedTime() * 20) * 0.12;
      streamRef.current.scale.set(pulse, 1, pulse);
    }
  });

  return (
    <group position={[toPos[0], toRimY + 0.04, toPos[2]]}>
      {/* Phễu thủy tinh */}
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI, 0, 0]} material={funnelGlassMat} renderOrder={14}>
        <coneGeometry args={[0.25, 0.3, 40, 1, true]} />
      </mesh>
      <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]} material={funnelGlassMat} renderOrder={14}>
        <torusGeometry args={[0.25, 0.009, 10, 40]} />
      </mesh>
      <mesh position={[0, -0.09, 0]} material={funnelGlassMat} renderOrder={14}>
        <cylinderGeometry args={[0.03, 0.025, 0.24, 24, 1, true]} />
      </mesh>

      {/* Đũa thủy tinh dẫn dòng */}
      <mesh position={[dirX * 0.22, 0.44, 0]} rotation={[0, 0, dirX * -0.44]} material={funnelGlassMat} renderOrder={14}>
        <cylinderGeometry args={[0.015, 0.015, 0.95, 16]} />
      </mesh>

      {/* Dòng chất lỏng chảy theo đũa vào phễu */}
      <mesh ref={streamRef} position={[dirX * 0.19, 0.36, 0]} rotation={[0, 0, dirX * -0.44]} material={streamMat} renderOrder={13}>
        <cylinderGeometry args={[0.022, 0.016, 0.84, 16]} />
      </mesh>
      {/* Tia nhỏ chảy xuống từ cuống phễu vào trong cốc */}
      <mesh position={[0, -0.35, 0]} material={streamMat} renderOrder={13}>
        <cylinderGeometry args={[0.014, 0.012, 0.36, 14]} />
      </mesh>

      <Html position={[0, 0.92, 0]} center distanceFactor={7} zIndexRange={[20, 0]}>
        <div className="px-2.5 py-0.5 rounded-full bg-indigo-600/95 text-white text-[11px] font-bold whitespace-nowrap shadow-md border border-indigo-300/40">
          Đang rót qua phễu &amp; đũa thủy tinh...
        </div>
      </Html>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 7. Vi bọt khí bám và nổi lên dọc 2 thanh điện cực khi điện phân       */
/* ------------------------------------------------------------------ */
export const ElectrolysisBubbles: React.FC<{
  floorY: number;
  liquidLevel: number;
  spacing: number;
  isChlorineAnode?: boolean;
  hasCathodeGas?: boolean;
}> = ({ floorY, liquidLevel, spacing, isChlorineAnode = false, hasCathodeGas = true }) => {
  const profile = useQualityProfile();
  const cathodeCount = Math.max(20, Math.round(56 * profile.particleScale));
  const anodeCount = Math.max(14, Math.round(34 * profile.particleScale));
  const cathodeRef = useRef<THREE.InstancedMesh>(null);
  const anodeRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const h2Mat = useMemo(() => createBubbleMaterial('#e8f7ff'), []);
  const anodeMat = useMemo(() => createBubbleMaterial(isChlorineAnode ? '#bef264' : '#e8f7ff'), [isChlorineAnode]);
  useEffect(
    () => () => {
      h2Mat.dispose();
      anodeMat.dispose();
    },
    [h2Mat, anodeMat]
  );

  const makeSeeds = (n: number, salt: number) =>
    Array.from({ length: n }, (_, i) => ({
      ang: ((i + salt) * 2.39996) % (Math.PI * 2),
      rOff: 0.028 + (((i * 19 + salt) % 100) / 100) * 0.025,
      speed: 0.55 + (((i * 37 + salt) % 100) / 100) * 0.8,
      offset: ((i * 71 + salt) % 100) / 100,
      scale: 0.005 + (((i * 13 + salt) % 100) / 100) * 0.009,
    }));

  const cathodeSeeds = useMemo(() => makeSeeds(cathodeCount, 3), [cathodeCount]);
  const anodeSeeds = useMemo(() => makeSeeds(anodeCount, 17), [anodeCount]);
  const span = Math.max(0.08, liquidLevel - floorY - 0.04);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const update = (mesh: THREE.InstancedMesh | null, seeds: typeof cathodeSeeds, centerX: number) => {
      if (!mesh) return;
      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        const p = (t * s.speed + s.offset) % 1;
        const y = floorY + 0.04 + p * span;
        const spread = s.rOff * (1 + p * 0.85);
        dummy.position.set(centerX + Math.cos(s.ang + t) * spread, y, Math.sin(s.ang + t) * spread);
        dummy.scale.setScalar(s.scale * (0.75 + p * 0.65));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
    if (hasCathodeGas) update(cathodeRef.current, cathodeSeeds, -spacing);
    update(anodeRef.current, anodeSeeds, spacing);
  });

  return (
    <group userData={{ noAO: true }}>
      {hasCathodeGas && (
        <instancedMesh ref={cathodeRef} args={[undefined, undefined, cathodeCount]} material={h2Mat} renderOrder={7}>
          <sphereGeometry args={[1, 10, 8]} />
        </instancedMesh>
      )}
      <instancedMesh ref={anodeRef} args={[undefined, undefined, anodeCount]} material={anodeMat} renderOrder={7}>
        <sphereGeometry args={[1, 10, 8]} />
      </instancedMesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 8. Hiệu ứng ĐUN SÔI (BoilingFX3D) — bọt sôi nở to từ đáy + sủi mặt + hơi nước bay lên */
/* ------------------------------------------------------------------ */
export const BoilingFX3D: React.FC<{
  built: BuiltVessel;
  liquidLevel: number;
  intensity?: number;
}> = ({ built, liquidLevel, intensity = 1 }) => {
  const profile = useQualityProfile();
  const bubbleCount = Math.max(18, Math.round(48 * profile.particleScale));
  const steamCount = Math.max(6, Math.round(12 * profile.particleScale));
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const surfaceRing1Ref = useRef<THREE.Mesh>(null);
  const surfaceRing2Ref = useRef<THREE.Mesh>(null);
  const steamGroupRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const bubbleMat = useMemo(() => createBubbleMaterial('#f0f9ff'), []);
  useEffect(() => () => bubbleMat.dispose(), [bubbleMat]);
  const smokeTex = useMemo(() => getSmokeTexture(), []);

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: bubbleCount }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: 0.06 + Math.sqrt(((i * 43) % 1000) / 1000) * 0.84,
        speed: 0.95 + ((i * 37) % 100) / 100 * 1.15,
        offset: ((i * 73) % 1000) / 1000,
        baseSize: 0.008 + ((i * 19) % 100) / 100 * 0.015,
        wobble: 5 + (i % 7) * 0.8,
      })),
    [bubbleCount]
  );

  const steamSeeds = useMemo(
    () =>
      Array.from({ length: steamCount }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: 0.08 + ((i * 29) % 100) / 100 * 0.65,
        speed: 0.34 + ((i * 41) % 100) / 100 * 0.28,
        offset: ((i * 67) % 100) / 100,
        scale: 0.2 + ((i * 17) % 100) / 100 * 0.22,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.28,
      })),
    [steamCount]
  );

  const span = Math.max(0.06, liquidLevel - built.floorY);
  const topR = Math.max(0.04, built.radiusAt(liquidLevel) - 0.018);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const mult = THREE.MathUtils.clamp(intensity, 0.5, 1.5);

    if (bubblesRef.current) {
      for (let i = 0; i < bubbleCount; i++) {
        const s = bubbleSeeds[i];
        const rawP = (t * s.speed * mult + s.offset) % 1;
        // Bọt sôi tăng tốc nhanh dần theo lực đẩy Ác-si-mét (rawP^1.35) và phình to khi nổi lên!
        const yP = Math.pow(rawP, 1.3);
        const y = built.floorY + 0.012 + yP * Math.max(0.02, span - 0.014);
        const maxR = Math.max(0.02, built.radiusAt(y) - 0.022);
        const r = s.rFrac * maxR;
        const jitter = Math.sin(t * s.wobble + i) * 0.012;
        dummy.position.set(Math.cos(s.angle + t * 0.8) * r + jitter, y, Math.sin(s.angle + t * 0.8) * r - jitter);
        const swell = 0.55 + yP * 1.15;
        dummy.scale.set(s.baseSize * swell * 1.16, s.baseSize * swell * 0.86, s.baseSize * swell * 1.16);
        dummy.updateMatrix();
        bubblesRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubblesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Sóng sôi lăn tăn & vòng bọt trắng xao động trên mặt thoáng
    [surfaceRing1Ref.current, surfaceRing2Ref.current].forEach((mesh, idx) => {
      if (!mesh) return;
      const rp = (t * 2.1 + idx * 0.5) % 1;
      mesh.position.set(Math.sin(t * 3 + idx) * topR * 0.14, liquidLevel + 0.008, Math.cos(t * 2.7 + idx) * topR * 0.14);
      mesh.scale.setScalar(0.2 + rp * topR * 2.4);
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * 0.52;
    });

    // Luồng hơi nước trắng mỏng bốc lên liên tục từ mặt thoáng qua miệng cốc
    if (steamGroupRef.current) {
      const children = steamGroupRef.current.children as THREE.Sprite[];
      const rimR = Math.max(0.08, built.rimRadius * 0.85);
      for (let i = 0; i < children.length; i++) {
        const sp = children[i];
        const s = steamSeeds[i];
        if (!sp || !s) continue;
        const p = (t * s.speed * mult + s.offset) % 1;
        const y = liquidLevel + 0.04 + p * (built.rimY - liquidLevel + 1.05);
        const aboveRim = Math.max(0, y - built.rimY);
        const maxR = y < built.rimY ? Math.max(0.04, built.radiusAt(y) * 0.68) : rimR * (1 + aboveRim * 1.5);
        const r = s.rFrac * maxR;
        sp.position.set(Math.cos(s.angle + t * 0.5 + p * 1.5) * r, y, Math.sin(s.angle + t * 0.5 + p * 1.5) * r);
        const sc = s.scale * (0.55 + p * 1.65);
        sp.scale.set(sc, sc, 1);
        const mat = sp.material as THREE.SpriteMaterial;
        const fadeIn = THREE.MathUtils.smoothstep(p, 0, 0.15);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.45, 1.0);
        mat.opacity = fadeIn * fadeOut * 0.34;
        mat.rotation = s.offset * 6.28 + t * s.rotSpeed;
      }
    }
  });

  return (
    <group userData={{ noAO: true }}>
      <instancedMesh ref={bubblesRef} args={[undefined, undefined, bubbleCount]} material={bubbleMat} renderOrder={6}>
        <sphereGeometry args={[1, 10, 8]} />
      </instancedMesh>
      <mesh ref={surfaceRing1Ref} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8}>
        <ringGeometry args={[0.16, 0.21, 28]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={surfaceRing2Ref} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8}>
        <ringGeometry args={[0.14, 0.19, 28]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <group ref={steamGroupRef}>
        {steamSeeds.map((_, idx) => (
          <sprite key={idx} renderOrder={18}>
            <spriteMaterial map={smokeTex} color="#f1f5f9" transparent opacity={0.28} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 9. Hiệu ứng NỔ HÓA CHẤT & VỠ BÌNH THỦY TINH (ExplosionShatterFX3D)   */
/*    Quả cầu lửa, sóng xung kích, 36 tia lửa, khói nổ, 28 mảnh vỡ kính */
/*    văng ra đáp lên mặt bàn + đáy bình vỡ răng cưa + vũng hóa chất!   */
/* ------------------------------------------------------------------ */
export const ExplosionShatterFX3D: React.FC<{
  built: BuiltVessel;
  shatteredAt: number;
  spillColorHex: string;
}> = ({ built, shatteredAt, spillColorHex }) => {
  const fireballRef = useRef<THREE.Mesh>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.InstancedMesh>(null);
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const smokeGroupRef = useRef<THREE.Group>(null);
  const puddleRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const smokeTex = useMemo(() => getSmokeTexture(), []);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const shardMat = useMemo(
    () =>
      createFresnelGlassMaterial({
        color: '#e8f6ff',
        edgeTint: '#99f6e4',
        baseAlpha: 0.24,
        fresnelAlpha: 0.72,
        fresnelPower: 2.2,
        roughness: 0.04,
        envMapIntensity: 1.9,
        specBoost: 1.6,
        edgeDarken: 0.25,
      }),
    []
  );

  const sparkMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.95 }),
    []
  );

  const profile = useQualityProfile();
  const shardCount = Math.max(14, Math.round(28 * profile.particleScale));
  const sparkCount = Math.max(16, Math.round(36 * profile.particleScale));
  const smokeCount = Math.max(7, Math.round(14 * profile.particleScale));

  useEffect(
    () => () => {
      shardMat.dispose();
      sparkMat.dispose();
    },
    [shardMat, sparkMat]
  );

  const shardSeeds = useMemo(
    () =>
      Array.from({ length: shardCount }, (_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const speed = 0.75 + ((i * 31) % 100) / 100 * 1.45;
        return {
          vx: Math.cos(ang) * speed,
          vz: Math.sin(ang) * speed,
          vy: 1.1 + ((i * 47) % 100) / 100 * 1.75,
          y0: built.floorY + 0.14 + ((i * 19) % 100) / 100 * (built.rimY * 0.72),
          sx: 0.045 + ((i * 13) % 100) / 100 * 0.065,
          sy: 0.055 + ((i * 23) % 100) / 100 * 0.075,
          sz: 0.008 + ((i * 11) % 100) / 100 * 0.007,
          rx: ((i * 29) % 10) * 1.2,
          ry: ((i * 37) % 10) * 1.1,
          rz: ((i * 41) % 10) * 1.3,
        };
      }),
    [built.floorY, built.rimY, shardCount]
  );

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: sparkCount }, (_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const spd = 1.2 + ((i * 37) % 100) / 100 * 2.4;
        return {
          vx: Math.cos(ang) * spd,
          vz: Math.sin(ang) * spd,
          vy: 1.4 + ((i * 53) % 100) / 100 * 2.6,
          size: 0.012 + ((i * 17) % 100) / 100 * 0.016,
        };
      }),
    [sparkCount]
  );

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: smokeCount }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        r: 0.08 + ((i * 29) % 100) / 100 * 0.32,
        speed: 0.4 + ((i * 31) % 100) / 100 * 0.35,
        offset: ((i * 43) % 100) / 100,
        scale: 0.34 + ((i * 19) % 100) / 100 * 0.34,
      })),
    [smokeCount]
  );

  // Răng cưa thành thủy tinh vỡ còn sót lại quanh đáy bình
  const jaggedTeeth = useMemo(() => {
    const teeth: Array<{ angle: number; h: number; w: number; tilt: number }> = [];
    const n = 12;
    for (let i = 0; i < n; i++) {
      teeth.push({
        angle: (i / n) * Math.PI * 2,
        h: 0.08 + ((i * 37) % 100) / 100 * 0.24,
        w: 0.08 + ((i * 19) % 100) / 100 * 0.05,
        tilt: (((i * 23) % 10) / 10 - 0.5) * 0.14,
      });
    }
    return teeth;
  }, []);

  const baseR = Math.max(0.14, built.radiusAt(built.floorY + 0.06) + built.profile.wall);

  useFrame(({ clock }) => {
    const elapsed = Math.max(0, (Date.now() - shatteredAt) / 1000);
    const t = clock.getElapsedTime();

    // 1. Quả cầu lửa bùng nổ (0 -> 0.85s)
    if (fireballRef.current) {
      const fp = Math.min(1, elapsed / 0.85);
      fireballRef.current.visible = fp < 1;
      if (fp < 1) {
        const sc = 0.2 + Math.sin(fp * Math.PI * 0.85) * 0.92;
        fireballRef.current.scale.setScalar(sc);
        (fireballRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - fp) * 0.92;
      }
    }

    // 2. Sóng xung kích lan rộng trên mặt bàn (0 -> 0.7s)
    if (shockwaveRef.current) {
      const sp = Math.min(1, elapsed / 0.7);
      shockwaveRef.current.visible = sp < 1;
      if (sp < 1) {
        shockwaveRef.current.scale.setScalar(0.3 + sp * 3.8);
        (shockwaveRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - sp) * 0.85;
      }
    }

    // 3. 36 tia lửa văng nhanh (0 -> 1.1s)
    if (sparksRef.current) {
      const kp = Math.min(1, elapsed / 1.1);
      sparksRef.current.visible = kp < 1;
      if (kp < 1) {
        for (let i = 0; i < sparkCount; i++) {
          const s = sparkSeeds[i];
          const x = s.vx * elapsed;
          const z = s.vz * elapsed;
          const y = Math.max(0.015, built.floorY + 0.32 + s.vy * elapsed - 4.6 * elapsed * elapsed);
          dummy.position.set(x, y, z);
          dummy.scale.setScalar(s.size * (1 - kp * 0.85));
          dummy.updateMatrix();
          sparksRef.current.setMatrixAt(i, dummy.matrix);
        }
        sparksRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 4. 28 mảnh vỡ thủy tinh Borosilicate văng ra và nằm rải rác vĩnh viễn trên mặt bàn đá!
    if (shardsRef.current) {
      const g = 5.4;
      for (let i = 0; i < shardCount; i++) {
        const s = shardSeeds[i];
        // Tính thời điểm mảnh kính chạm bàn (y = 0.012)
        const tLand = (s.vy + Math.sqrt(s.vy * s.vy + 2 * g * Math.max(0.01, s.y0 - 0.012))) / g;
        const te = Math.min(elapsed, tLand);
        const air = elapsed < tLand;
        const x = s.vx * te;
        const z = s.vz * te;
        const y = air ? Math.max(0.012, s.y0 + s.vy * te - 0.5 * g * te * te) : 0.012;
        dummy.position.set(x, y, z);
        if (air) {
          dummy.rotation.set(s.rx * te, s.ry * te, s.rz * te);
        } else {
          dummy.rotation.set(Math.PI / 2, s.ry * tLand, s.rz * 0.4);
        }
        dummy.scale.set(s.sx, s.sy, s.sz);
        dummy.updateMatrix();
        shardsRef.current.setMatrixAt(i, dummy.matrix);
      }
      shardsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Vũng hóa chất tràn lan trên mặt bàn đá
    if (puddleRef.current) {
      const pp = THREE.MathUtils.smoothstep(elapsed, 0.05, 0.85);
      puddleRef.current.scale.setScalar(0.25 + pp * 1.0);
    }

    // 6. Cột khói đen/cam bốc lên sau vụ nổ
    if (smokeGroupRef.current) {
      const children = smokeGroupRef.current.children as THREE.Sprite[];
      const smokeFade = elapsed < 4.5 ? 1 : Math.max(0.28, 1 - (elapsed - 4.5) * 0.12);
      for (let i = 0; i < children.length; i++) {
        const sp = children[i];
        const s = smokeSeeds[i];
        if (!sp || !s) continue;
        const p = (t * s.speed + s.offset) % 1;
        const y = 0.16 + p * 1.85;
        const spread = s.r * (0.8 + p * 2.2);
        sp.position.set(Math.cos(s.angle + t * 0.35) * spread, y, Math.sin(s.angle + t * 0.35) * spread);
        const sc = s.scale * (0.65 + p * 1.75);
        sp.scale.set(sc, sc, 1);
        const mat = sp.material as THREE.SpriteMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.45 * smokeFade;
      }
    }
  });

  return (
    <group>
      {/* Đáy bình thủy tinh vỡ nứt răng cưa nằm lại trên mặt bàn */}
      <group>
        <mesh position={[0, 0.014, 0]} material={shardMat} renderOrder={11}>
          <cylinderGeometry args={[baseR, baseR * 0.96, 0.028, 28]} />
        </mesh>
        {jaggedTeeth.map((tooth, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(tooth.angle) * (baseR - 0.008), 0.024 + tooth.h * 0.45, Math.sin(tooth.angle) * (baseR - 0.008)]}
            rotation={[tooth.tilt, -tooth.angle + Math.PI / 2, tooth.tilt * 0.7]}
            material={shardMat}
            renderOrder={11}
          >
            <coneGeometry args={[tooth.w * 0.55, tooth.h, 3]} />
          </mesh>
        ))}
      </group>

      {/* Vũng hóa chất tràn ra mặt bàn đá Epoxy */}
      <mesh ref={puddleRef} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} userData={{ noAO: true }}>
        <circleGeometry args={[Math.max(0.55, baseR * 2.4), 36]} />
        <meshPhysicalMaterial
          color={spillColorHex || '#38bdf8'}
          transparent
          opacity={0.55}
          roughness={0.08}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

      {/* Quả cầu lửa bùng nổ & sóng xung kích */}
      <mesh ref={fireballRef} position={[0, built.rimY * 0.5, 0]} renderOrder={16} userData={{ noAO: true }}>
        <sphereGeometry args={[0.52, 20, 16]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={shockwaveRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={15} userData={{ noAO: true }}>
        <ringGeometry args={[0.25, 0.36, 36]} />
        <meshBasicMaterial map={glowTex} color="#fef08a" transparent opacity={0.8} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* 36 tia lửa văng */}
      <instancedMesh ref={sparksRef} args={[undefined, undefined, sparkCount]} material={sparkMat} renderOrder={17} userData={{ noAO: true }}>
        <sphereGeometry args={[1, 8, 8]} />
      </instancedMesh>

      {/* 28 mảnh vỡ thủy tinh Borosilicate văng tung tóe */}
      <instancedMesh ref={shardsRef} args={[undefined, undefined, shardCount]} material={shardMat} renderOrder={12} castShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* Cột khói nổ */}
      <group ref={smokeGroupRef} userData={{ noAO: true }}>
        {smokeSeeds.map((_, i) => (
          <sprite key={i} renderOrder={18}>
            <spriteMaterial map={smokeTex} color={i % 3 === 0 ? '#fdba74' : '#475569'} transparent opacity={0.35} depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
};
