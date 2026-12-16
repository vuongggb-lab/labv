// src/components/Home/HeroFlask3D.tsx
// Bình cầu đáy tròn Borosilicate 4K xoay 360° cho trang chủ — 100% an toàn React 18 StrictMode & cô lập GPU khỏi /lab-3d
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { buildLiquidGeometry, buildVessel } from '../Lab3D/equipment/glassProfiles';
import { createBubbleMaterial, createFresnelGlassMaterial } from '../Lab3D/equipment/materials';

interface HeroResources {
  shellGeo: THREE.LatheGeometry;
  liquidGeo: THREE.LatheGeometry;
  glassMat: THREE.MeshPhysicalMaterial;
  bubbleMat: THREE.MeshPhysicalMaterial;
  corkMat: THREE.MeshStandardMaterial;
}

const HeroRoundFlaskModel: React.FC = () => {
  const bubbleRef = useRef<THREE.InstancedMesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const built = useMemo(() => buildVessel('round_flask', 64), []);
  const liquidLevel = useMemo(() => built.levelForFill(0.56), [built]);

  // Tạo & giải phóng toàn bộ tài nguyên GPU trong cùng 1 useEffect -> 100% an toàn React 18 StrictMode!
  const [res, setRes] = useState<HeroResources | null>(null);
  useEffect(() => {
    const shellGeo = built.shellGeometry.clone();
    const liquidGeo = buildLiquidGeometry(built, liquidLevel, { segments: 56 });
    const glassMat = createFresnelGlassMaterial({
      color: '#e0f2fe',
      edgeTint: '#334155',
      baseAlpha: 0.03,
      fresnelAlpha: 0.52,
      fresnelPower: 2.6,
      roughness: 0.03,
      envMapIntensity: 1.6,
      specBoost: 1.35,
      edgeDarken: 0.28,
    });
    const bubbleMat = createBubbleMaterial('#dff6ff');
    const corkMat = new THREE.MeshStandardMaterial({ color: '#b57e48', roughness: 0.95, metalness: 0 });
    setRes({ shellGeo, liquidGeo, glassMat, bubbleMat, corkMat });
    return () => {
      shellGeo.dispose();
      liquidGeo.dispose();
      glassMat.dispose();
      bubbleMat.dispose();
      corkMat.dispose();
    };
  }, [built, liquidLevel]);

  const bubbleCount = 26;
  const seeds = useMemo(
    () =>
      Array.from({ length: bubbleCount }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: 0.1 + Math.sqrt(((i * 37) % 100) / 100) * 0.72,
        speed: 0.35 + ((i * 29) % 100) / 100 * 0.55,
        offset: ((i * 71) % 100) / 100,
        scale: 0.011 + ((i * 19) % 100) / 100 * 0.018,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.35;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.3;

    if (bubbleRef.current) {
      const span = Math.max(0.1, liquidLevel - built.floorY - 0.03);
      for (let i = 0; i < bubbleCount; i++) {
        const s = seeds[i];
        const p = (t * s.speed + s.offset) % 1;
        const y = built.floorY + 0.02 + p * span;
        const maxR = Math.max(0.03, built.radiusAt(y) - 0.025);
        const r = s.rFrac * maxR;
        dummy.position.set(Math.cos(s.angle + t * 0.6) * r, y, Math.sin(s.angle + t * 0.6) * r);
        dummy.scale.setScalar(s.scale * (0.7 + p * 0.6));
        dummy.updateMatrix();
        bubbleRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubbleRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  if (!res) return null;

  return (
    <group position={[0, -0.72, 0]} scale={1.12}>
      <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} material={res.corkMat} dispose={null} castShadow>
        <torusGeometry args={[0.17, 0.044, 16, 40]} />
      </mesh>

      <group position={[0, 0.06, 0]}>
        <mesh geometry={res.liquidGeo} dispose={null} renderOrder={2}>
          <meshPhysicalMaterial
            color="#0284c7"
            transparent
            opacity={0.84}
            roughness={0.04}
            metalness={0.04}
            ior={1.333}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.65}
          />
        </mesh>

        <instancedMesh
          ref={bubbleRef}
          args={[undefined, undefined, bubbleCount]}
          material={res.bubbleMat}
          dispose={null}
          renderOrder={4}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </instancedMesh>

        <mesh geometry={res.shellGeo} material={res.glassMat} dispose={null} renderOrder={8} />
      </group>

      <mesh ref={ring1Ref} position={[0, 0.55, 0]} rotation={[1.15, 0.45, 0]}>
        <torusGeometry args={[0.85, 0.009, 12, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.55, 0]} rotation={[-1.15, -0.45, 0]}>
        <torusGeometry args={[0.85, 0.009, 12, 64]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.4} />
      </mesh>

      <pointLight position={[0, 0.45, 0.65]} color="#38bdf8" intensity={1.2} distance={3.5} decay={2} />
    </group>
  );
};

export const HeroFlask3D: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[260px]">
      <Canvas
        shadows
        camera={{ position: [0, 0.45, 3.25], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} color="#fffcf5" />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 5, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 4, 1]} />
          <Lightformer form="rect" intensity={3.5} color="#ffffff" position={[-4.5, 1.5, 1.5]} rotation={[0, Math.PI / 2.2, 0]} scale={[0.9, 5, 1]} />
          <Lightformer form="rect" intensity={3.0} color="#dbeafe" position={[4.5, 1.5, 1.5]} rotation={[0, -Math.PI / 2.2, 0]} scale={[0.9, 5, 1]} />
        </Environment>
        <HeroRoundFlaskModel />
        <ContactShadows position={[0, -0.72, 0]} opacity={0.4} scale={4.2} blur={2.2} resolution={256} frames={1} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.0} />
      </Canvas>
    </div>
  );
};
