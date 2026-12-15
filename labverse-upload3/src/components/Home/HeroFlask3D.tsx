// src/components/Home/HeroFlask3D.tsx
// Mô hình 3D Bình cầu thí nghiệm phát sáng xoay 360° cho trang chủ LabVerse
import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const FloatingBubbles: React.FC = () => {
  const count = 18;
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        angle: Math.random() * Math.PI * 2,
        r: 0.08 + Math.random() * 0.42,
        speed: 0.35 + Math.random() * 0.55,
        offset: Math.random(),
        scale: 0.025 + Math.random() * 0.035,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const p = (t * s.speed + s.offset) % 1;
      const y = -0.35 + p * 0.65;
      const x = Math.cos(s.angle + t) * s.r * (1 - p * 0.4);
      const z = Math.sin(s.angle + t) * s.r * (1 - p * 0.4);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.8} transparent opacity={0.9} />
    </instancedMesh>
  );
};

const RoundBottomFlaskModel: React.FC = () => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.4;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.35;
  });

  return (
    <group position={[0, 0.15, 0]}>
      {/* Bục tròn phát sáng dưới bình cầu */}
      <mesh position={[0, -0.92, 0]}>
        <cylinderGeometry args={[1.05, 1.18, 0.12, 48]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.35} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.98, 48]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>

      {/* Chất lỏng xanh dương phát sáng nửa dưới bình cầu */}
      <mesh position={[0, -0.05, 0]}>
        <sphereGeometry args={[0.72, 40, 32, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58]} />
        <meshStandardMaterial
          color="#0284c7"
          emissive="#0ea5e9"
          emissiveIntensity={0.45}
          transparent
          opacity={0.86}
          roughness={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Mặt thoáng chất lỏng bên trong bình cầu */}
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.69, 40]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#7dd3fc"
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

      <FloatingBubbles />

      {/* Thân bình cầu thủy tinh trong suốt */}
      <mesh position={[0, -0.05, 0]}>
        <sphereGeometry args={[0.78, 48, 48]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.18}
          depthWrite={false}
          roughness={0.05}
          metalness={0.05}
          clearcoat={1}
        />
      </mesh>

      {/* Cổ bình cầu thủy tinh */}
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.21, 0.23, 0.65, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.2}
          depthWrite={false}
          roughness={0.05}
          clearcoat={1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Miệng bình cầu bo tròn */}
      <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.025, 16, 36]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.1} metalness={0.15} />
      </mesh>

      {/* 2 vòng quỹ đạo electron phát sáng xoay quanh bình cầu */}
      <mesh ref={ring1Ref} rotation={[1.15, 0.45, 0]}>
        <torusGeometry args={[1.25, 0.018, 12, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-1.15, -0.45, 0]}>
        <torusGeometry args={[1.25, 0.018, 12, 64]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.7} />
      </mesh>

      <pointLight position={[0, 0, 0.8]} color="#38bdf8" intensity={2.2} distance={4} />
    </group>
  );
};

export const HeroFlask3D: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[260px]">
      <Canvas camera={{ position: [0, 0.55, 3.6], fov: 42 }} dpr={[1, 2]}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 4]} intensity={1.4} />
        <Environment preset="studio" />
        <RoundBottomFlaskModel />
        <ContactShadows position={[0, -0.86, 0]} opacity={0.35} scale={5} blur={2.2} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.2} />
      </Canvas>
    </div>
  );
};
