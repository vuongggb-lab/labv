// src/components/Lab3D/LabScene3D.tsx
// Bàn thí nghiệm 3D Three.js với OrbitControls, hiệu ứng thủy tinh, mực nước rõ nét,
// animation bọt khí & khí H2/CO2/NO2 bay lên, kết tủa rơi lắng đáy, khuấy từ, đèn cồn và Sodium cháy
import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { LabVessel3D, useLab3DStore } from '../../store/lab3DStore';

// 1. Bọt khí sủi từ đáy lên mặt thoáng + Khí bay lên trên miệng cốc (H2, CO2, NO2...)
const GasBubblesAndPlume: React.FC<{
  colorHex: string;
  liquidHeight: number;
  gasLabel: string;
  vesselHeight: number;
  intensityMultiplier?: number;
}> = ({ colorHex, liquidHeight, gasLabel, vesselHeight, intensityMultiplier = 1 }) => {
  const bubbleCount = 42;
  const plumeCount = 24;
  const bubbleRef = useRef<THREE.InstancedMesh>(null);
  const plumeRef = useRef<THREE.InstancedMesh>(null);
  const labelRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: bubbleCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        radius: 0.03 + Math.random() * 0.25,
        speed: 0.55 + Math.random() * 0.9,
        offset: Math.random(),
        scale: 0.016 + Math.random() * 0.022,
      })),
    []
  );

  const plumeSeeds = useMemo(
    () =>
      Array.from({ length: plumeCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        radius: 0.02 + Math.random() * 0.22,
        speed: 0.45 + Math.random() * 0.65,
        offset: Math.random(),
        scale: 0.03 + Math.random() * 0.04,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (bubbleRef.current) {
      for (let i = 0; i < bubbleCount; i++) {
        const s = bubbleSeeds[i];
        const progress = (t * s.speed * intensityMultiplier + s.offset) % 1;
        const y = 0.05 + progress * Math.max(0.18, liquidHeight);
        const x = Math.cos(s.angle + t * 1.4) * s.radius;
        const z = Math.sin(s.angle + t * 1.4) * s.radius;
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(s.scale * (0.7 + progress * 0.7));
        dummy.updateMatrix();
        bubbleRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubbleRef.current.instanceMatrix.needsUpdate = true;
    }

    if (plumeRef.current) {
      for (let i = 0; i < plumeCount; i++) {
        const s = plumeSeeds[i];
        const progress = (t * s.speed * intensityMultiplier + s.offset) % 1;
        const y = Math.max(0.25, liquidHeight) + 0.05 + progress * 1.15;
        const spread = 1 + progress * 1.6;
        const x = Math.cos(s.angle + t * 0.9) * s.radius * spread;
        const z = Math.sin(s.angle + t * 0.9) * s.radius * spread;
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(s.scale * (1 - progress * 0.5));
        dummy.updateMatrix();
        plumeRef.current.setMatrixAt(i, dummy.matrix);
      }
      plumeRef.current.instanceMatrix.needsUpdate = true;
    }

    if (labelRef.current) {
      labelRef.current.position.y = vesselHeight + 0.05 + Math.sin(t * 2.8) * 0.08;
    }
  });

  const isColoredGas = colorHex !== '#ffffff' && colorHex !== '#f8fafc';
  const plumeColor = isColoredGas ? colorHex : '#bae6fd';

  return (
    <group>
      {/* Bọt khí trong lòng chất lỏng */}
      <instancedMesh ref={bubbleRef} args={[undefined, undefined, bubbleCount]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color={plumeColor}
          emissive={plumeColor}
          emissiveIntensity={0.35}
          transparent
          opacity={0.9}
        />
      </instancedMesh>

      {/* Luồng khí bay lên khỏi mặt thoáng */}
      <instancedMesh ref={plumeRef} args={[undefined, undefined, plumeCount]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color={plumeColor}
          emissive={plumeColor}
          emissiveIntensity={0.4}
          transparent
          opacity={0.55}
        />
      </instancedMesh>

      {/* Nhãn khí bay lên rõ nét (↑ H₂, ↑ CO₂...) */}
      <group ref={labelRef} position={[0, vesselHeight + 0.05, 0]}>
        <Html center distanceFactor={7}>
          <div className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-sm shadow-lg border border-white whitespace-nowrap pointer-events-none animate-bounce">
            ↑ {gasLabel} bay lên
          </div>
        </Html>
      </group>
    </group>
  );
};

// 2. Kết tủa rơi lơ lửng & lắng thành lớp ở đáy bình
const AnimatedPrecipitate: React.FC<{ colorHex: string; liquidHeight: number }> = ({
  colorHex,
  liquidHeight,
}) => {
  const fallingCount = 30;
  const settledCount = 55;
  const fallingRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const fallingSeeds = useMemo(
    () =>
      Array.from({ length: fallingCount }, () => ({
        x: (Math.random() - 0.5) * 0.44,
        z: (Math.random() - 0.5) * 0.44,
        speed: 0.18 + Math.random() * 0.25,
        offset: Math.random(),
        scale: 0.018 + Math.random() * 0.02,
      })),
    []
  );

  const settledSeeds = useMemo(
    () =>
      Array.from({ length: settledCount }, () => {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.28;
        return {
          x: Math.cos(angle) * r,
          y: 0.03 + Math.random() * 0.085,
          z: Math.sin(angle) * r,
          scale: 0.025 + Math.random() * 0.032,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
        };
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!fallingRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < fallingCount; i++) {
      const s = fallingSeeds[i];
      const progress = (t * s.speed + s.offset) % 1;
      const y = 0.05 + (1 - progress) * Math.max(0.2, liquidHeight * 0.9);
      dummy.position.set(s.x, y, s.z);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      fallingRef.current.setMatrixAt(i, dummy.matrix);
    }
    fallingRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Hạt kết tủa đang rơi xuống */}
      <instancedMesh ref={fallingRef} args={[undefined, undefined, fallingCount]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={colorHex} roughness={0.6} />
      </instancedMesh>

      {/* Lớp kết tủa vón cục / tinh thể lắng đọng ở đáy */}
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.29, 0.31, 0.035, 24]} />
        <meshStandardMaterial color={colorHex} roughness={0.85} transparent opacity={0.82} />
      </mesh>
      {settledSeeds.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, s.z]} rotation={[s.rx, s.ry, 0]} scale={[1.25, 0.85, 1.1]}>
          {idx % 2 === 0 ? (
            <icosahedronGeometry args={[s.scale, 1]} />
          ) : (
            <dodecahedronGeometry args={[s.scale, 0]} />
          )}
          <meshStandardMaterial color={colorHex} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
};

// 3a. Kiềng 3 chân + Lưới tản nhiệt sứ (amiăng) rõ nét
const TripodWithCeramicGauze: React.FC<{ showLabel?: boolean }> = ({ showLabel = false }) => (
  <group position={[0, -0.62, 0]}>
    {/* Vòng kiềng 3 chân ở y=0.60 */}
    <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.42, 0.022, 10, 32]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
    </mesh>
    {/* 3 chân kiềng */}
    {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, idx) => (
      <mesh
        key={idx}
        position={[Math.cos(ang) * 0.44, 0.3, Math.sin(ang) * 0.44]}
        rotation={[Math.sin(ang) * 0.08, 0, -Math.cos(ang) * 0.08]}
      >
        <cylinderGeometry args={[0.02, 0.02, 0.62, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
    ))}
    {/* Lưới thép tản nhiệt đặt trên vòng kiềng (y=0.612) */}
    <mesh position={[0, 0.612, 0]}>
      <boxGeometry args={[0.92, 0.012, 0.92]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.35} wireframe />
    </mesh>
    <mesh position={[0, 0.61, 0]}>
      <boxGeometry args={[0.9, 0.006, 0.9]} />
      <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.4} transparent opacity={0.65} />
    </mesh>
    {/* Tâm sứ chịu nhiệt màu trắng ở giữa lưới */}
    <mesh position={[0, 0.615, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.014, 32]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.7} metalness={0.05} />
    </mesh>
    {showLabel && (
      <Html position={[0, 0.62, 0.56]} center distanceFactor={8}>
        <div className="px-2 py-0.5 rounded-full bg-slate-900/90 text-slate-100 text-[10px] font-bold border border-slate-500 whitespace-nowrap shadow pointer-events-none">
          Kiềng 3 chân + Lưới tản nhiệt sứ
        </div>
      </Html>
    )}
  </group>
);

// 3. Đèn cồn đặt trên mặt bàn (y=0) + Kiềng 3 chân + Lưới tản nhiệt sứ + Kẹp sắt giữ cốc
const BunsenFlame: React.FC<{
  flameColorHex?: string | null;
  flameLabel?: string | null;
  vesselHeight: number;
  temperature: number;
}> = ({ flameColorHex, flameLabel, vesselHeight, temperature }) => {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRef.current) {
      outerRef.current.scale.y = 1 + Math.sin(t * 16) * 0.14;
      outerRef.current.scale.x = 1 + Math.cos(t * 12) * 0.09;
    }
    if (innerRef.current) {
      innerRef.current.scale.y = 1 + Math.cos(t * 20) * 0.1;
    }
  });

  const activeColor = flameColorHex || '#0ea5e9';

  // Nhóm này nằm tại gốc bàn (y = -0.62 so với đáy cốc đang được nhấc lên y = 0.62)
  return (
    <group position={[0, -0.62, 0]}>
      {/* Đế & Bầu thủy tinh chứa cồn đặt trên mặt bàn y=0 */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.2, 0.26, 0.16, 24]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.5} roughness={0.1} />
      </mesh>
      {/* Cổ kim loại & Bấc đèn cồn */}
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.08, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.06, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* Ngọn lửa đèn cồn vươn lên chạm đáy cốc ở y=0.62 */}
      <mesh ref={outerRef} position={[0, 0.43, 0]}>
        <coneGeometry args={[0.12, 0.34, 16]} />
        <meshBasicMaterial color={activeColor} transparent opacity={0.9} />
      </mesh>
      <mesh ref={innerRef} position={[0, 0.38, 0]}>
        <coneGeometry args={[0.06, 0.22, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.95} />
      </mesh>
      <pointLight position={[0, 0.48, 0]} color={activeColor} intensity={2.4} distance={3.5} />

      {/* Kiềng 3 chân + Lưới tản nhiệt sứ */}
      <group position={[0, 0.62, 0]}>
        <TripodWithCeramicGauze />
      </group>

      {/* Trục giá đỡ trên mặt bàn & Kẹp sắt giữ thân bình rõ nét */}
      <mesh position={[-0.64, 0.72, -0.15]}>
        <cylinderGeometry args={[0.026, 0.026, 1.44, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[-0.64, 0.02, -0.15]}>
        <boxGeometry args={[0.3, 0.04, 0.3]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Tay kẹp ngang ôm vào thân bình */}
      <mesh position={[-0.35, 0.62 + vesselHeight * 0.55, -0.06]} rotation={[0, 0.25, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.58, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.62 + vesselHeight * 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.25, 0.018, 8, 24, Math.PI * 1.4]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Nhãn thể hiện rõ đang đốt bằng gì */}
      <Html position={[0, 0.14, 0.46]} center>
        <div className="px-2.5 py-0.5 rounded-full bg-slate-900/90 text-white font-extrabold text-xs border border-amber-400 whitespace-nowrap shadow-lg pointer-events-none">
          {flameLabel
            ? `🔥 Đèn cồn — Ngọn lửa ${flameLabel}`
            : `🔥 Đang đun bằng Đèn cồn (${Math.round(temperature)}°C)`}
        </div>
      </Html>
    </group>
  );
};

// 3b. Bếp gia nhiệt điện (Hotplate) rõ nét
const HotplateHeater: React.FC<{ temperature: number }> = ({ temperature }) => (
  <group position={[0, -0.62, 0]}>
    {/* Thân bếp gia nhiệt */}
    <mesh position={[0, 0.22, 0]}>
      <boxGeometry args={[0.96, 0.38, 0.96]} />
      <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
    </mesh>
    {/* Mặt gốm & mâm nhiệt đỏ rực */}
    <mesh position={[0, 0.43, 0]}>
      <cylinderGeometry args={[0.42, 0.44, 0.05, 32]} />
      <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={1.6} roughness={0.35} />
    </mesh>
    {/* Núm vặn điều chỉnh nhiệt độ */}
    <mesh position={[0.28, 0.2, 0.49]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
      <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
    </mesh>
    <pointLight position={[0, 0.55, 0]} color="#ef4444" intensity={2.0} distance={2.8} />
    <Html position={[0, 0.14, 0.55]} center>
      <div className="px-2.5 py-0.5 rounded-full bg-rose-950/90 text-amber-200 font-extrabold text-xs border border-rose-400 whitespace-nowrap shadow-lg pointer-events-none">
        🍳 Đang bật Bếp gia nhiệt ({Math.round(temperature)}°C)
      </div>
    </Html>
  </group>
);

// 3c. Que đốt thử màu ngọn lửa (Flame Test - không cần cốc)
const FlameTestWireAndBurner: React.FC<{
  flameColorHex: string;
  flameLabel: string;
}> = ({ flameColorHex, flameLabel }) => (
  <group>
    <BunsenFlame
      flameColorHex={flameColorHex}
      flameLabel={flameLabel}
      vesselHeight={0.9}
      temperature={850}
    />
    {/* Que platin / nichrome đưa trực tiếp vào ngọn lửa */}
    <mesh position={[0.26, 0.38, 0]} rotation={[0, 0, 0.35]}>
      <cylinderGeometry args={[0.012, 0.012, 0.72, 10]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[0.02, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.032, 0.008, 8, 20]} />
      <meshStandardMaterial color="#f8fafc" emissive={flameColorHex} emissiveIntensity={2.5} />
    </mesh>
  </group>
);

// 3d. Hai điện cực Graphite & Màng ngăn xốp khi bật Điện phân
const ElectrolysisElectrodes: React.FC<{
  height: number;
  hasCopperDeposit?: boolean;
  hasMembrane?: boolean;
}> = ({ height, hasCopperDeposit, hasMembrane }) => (
  <group>
    {/* Catot (-) bên trái */}
    <mesh position={[-0.14, height * 0.52, 0]}>
      <cylinderGeometry args={[0.028, 0.028, height * 0.92, 12]} />
      <meshStandardMaterial color={hasCopperDeposit ? '#d97706' : '#1e293b'} metalness={0.6} roughness={0.3} />
    </mesh>
    {/* Anot (+) bên phải */}
    <mesh position={[0.14, height * 0.52, 0]}>
      <cylinderGeometry args={[0.028, 0.028, height * 0.92, 12]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
    </mesh>
    {/* Màng ngăn xốp trao đổi ion cho điện phân NaCl */}
    {hasMembrane && (
      <group>
        <mesh position={[0, height * 0.45, 0]}>
          <boxGeometry args={[0.018, height * 0.85, 0.56]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#38bdf8"
            emissiveIntensity={0.25}
            transparent
            opacity={0.72}
            roughness={0.6}
          />
        </mesh>
        <Html position={[0, height + 0.12, 0]} center distanceFactor={8}>
          <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-extrabold border border-sky-400 whitespace-nowrap shadow">
            Màng ngăn xốp
          </span>
        </Html>
      </group>
    )}
    <Html position={[-0.18, height + 0.08, 0]} center distanceFactor={8}>
      <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-[10px] font-black">-</span>
    </Html>
    <Html position={[0.18, height + 0.08, 0]} center distanceFactor={8}>
      <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[10px] font-black">+</span>
    </Html>
  </group>
);

// 4. Hiệu ứng Cháy / Nổ / Tia lửa văng tung tóe & Sóng xung kích cho các phản ứng mãnh liệt (Na/K + H2O/Acid...)
const SodiumSparkEffect: React.FC<{
  liquidHeight: number;
  hasExploded?: boolean;
  reactionLevel?: 'calm' | 'vigorous' | 'violent' | 'explosive';
  sparkColor?: string;
}> = ({ liquidHeight, hasExploded = false, reactionLevel = 'vigorous', sparkColor = '#f97316' }) => {
  const ref = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const blastRef = useRef<THREE.Mesh>(null);
  const shockRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.InstancedMesh>(null);
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const sparkCount = hasExploded ? 36 : 16;
  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: 36 }, () => {
        const angle = Math.random() * Math.PI * 2;
        return {
          vx: Math.cos(angle) * (0.35 + Math.random() * 0.65),
          vz: Math.sin(angle) * (0.35 + Math.random() * 0.65),
          vy: 0.7 + Math.random() * 1.1,
          speed: 0.9 + Math.random() * 0.8,
          offset: Math.random(),
          scale: 0.02 + Math.random() * 0.025,
        };
      }),
    []
  );

  const smokeCount = hasExploded ? 20 : 10;
  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: 20 }, () => ({
        angle: Math.random() * Math.PI * 2,
        r: 0.05 + Math.random() * 0.25,
        speed: 0.35 + Math.random() * 0.45,
        offset: Math.random(),
        scale: 0.06 + Math.random() * 0.08,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const x = Math.sin(t * (hasExploded ? 13 : 6)) * 0.19;
    const z = Math.cos(t * (hasExploded ? 15 : 7.5)) * 0.19;
    const baseY = Math.max(0.18, liquidHeight) + 0.04;
    if (ref.current) ref.current.position.set(x, baseY, z);
    if (lightRef.current) lightRef.current.position.set(x, baseY + 0.18, z);

    if (blastRef.current && hasExploded) {
      const pulse = 0.75 + Math.abs(Math.sin(t * 11)) * 1.05;
      blastRef.current.scale.setScalar(pulse);
    }

    if (shockRef.current && hasExploded) {
      const wave = (t * 1.8) % 1;
      shockRef.current.scale.setScalar(0.3 + wave * 1.8);
      (shockRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - wave) * 0.75;
    }

    if (sparksRef.current) {
      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeeds[i];
        const p = (t * s.speed + s.offset) % 1;
        const px = s.vx * p * (hasExploded ? 1.4 : 0.7);
        const pz = s.vz * p * (hasExploded ? 1.4 : 0.7);
        const py = baseY + s.vy * p - 0.9 * p * p;
        dummy.position.set(px, Math.max(0.05, py), pz);
        dummy.scale.setScalar(s.scale * (1 - p * 0.6));
        dummy.updateMatrix();
        sparksRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparksRef.current.instanceMatrix.needsUpdate = true;
    }

    if (smokeRef.current) {
      for (let i = 0; i < smokeCount; i++) {
        const s = smokeSeeds[i];
        const p = (t * s.speed + s.offset) % 1;
        const sx = Math.cos(s.angle + t) * s.r * (1 + p * 2.2);
        const sz = Math.sin(s.angle + t) * s.r * (1 + p * 2.2);
        const sy = baseY + 0.15 + p * 1.4;
        dummy.position.set(sx, sy, sz);
        dummy.scale.setScalar(s.scale * (0.8 + p * 1.5));
        dummy.updateMatrix();
        smokeRef.current.setMatrixAt(i, dummy.matrix);
      }
      smokeRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Viên kim loại kiềm nóng chảy rực sáng */}
      <mesh ref={ref} position={[0, liquidHeight + 0.04, 0]}>
        <sphereGeometry args={[hasExploded ? 0.11 : 0.065, 16, 16]} />
        <meshStandardMaterial color="#fef08a" emissive={sparkColor} emissiveIntensity={hasExploded ? 5 : 2.8} />
      </mesh>

      {/* Quả cầu lửa & Sóng xung kích khi nổ */}
      {hasExploded && (
        <>
          <mesh ref={blastRef} position={[0, liquidHeight + 0.35, 0]}>
            <sphereGeometry args={[0.34, 16, 16]} />
            <meshBasicMaterial color={sparkColor} transparent opacity={0.52} />
          </mesh>
          <mesh ref={shockRef} position={[0, liquidHeight + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.25, 0.34, 32]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      {/* Tia lửa bắn ra */}
      <instancedMesh ref={sparksRef} args={[undefined, undefined, sparkCount]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#fde047" />
      </instancedMesh>

      {/* Khói trắng bốc lên */}
      <instancedMesh ref={smokeRef} args={[undefined, undefined, smokeCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#f1f5f9" transparent opacity={0.42} />
      </instancedMesh>

      <pointLight
        ref={lightRef}
        position={[0, liquidHeight + 0.15, 0]}
        color={sparkColor}
        intensity={hasExploded ? 5.0 : reactionLevel === 'violent' ? 3.0 : 2.2}
        distance={hasExploded ? 5.0 : 3.0}
      />

      {hasExploded && (
        <Html position={[0, liquidHeight + 1.05, 0]} center distanceFactor={7}>
          <div className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-black text-xs border-2 border-yellow-300 whitespace-nowrap shadow-xl animate-bounce">
            💥 PHẢN ỨNG CHÁY NỔ MÃNH LIỆT!
          </div>
        </Html>
      )}
    </group>
  );
};

// 4b. Phễu thủy tinh + Đũa thủy tinh dẫn dòng + Tia chất lỏng khi rót từ cốc này sang cốc khác
const PouringFunnelAndRod: React.FC<{
  fromPos: [number, number, number];
  toPos: [number, number, number];
  colorHex: string;
}> = ({ fromPos, toPos, colorHex }) => {
  const streamRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (streamRef.current) {
      const s = 0.85 + Math.sin(clock.getElapsedTime() * 18) * 0.15;
      streamRef.current.scale.set(s, 1, s);
    }
  });

  const dirX = fromPos[0] >= toPos[0] ? 1 : -1;

  return (
    <group position={[toPos[0], 1.15, toPos[2]]}>
      {/* Phễu thủy tinh đặt trên miệng cốc nhận */}
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.26, 0.32, 24, 1, true]} />
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.28}
          depthWrite={false}
          roughness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Cuống phễu */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.035, 0.03, 0.25, 16]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.3} depthWrite={false} />
      </mesh>

      {/* Đũa thủy tinh nghiêng dẫn dòng chất lỏng vào phễu */}
      <mesh position={[dirX * 0.22, 0.45, 0]} rotation={[0, 0, dirX * -0.45]}>
        <cylinderGeometry args={[0.018, 0.018, 0.95, 12]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.85} roughness={0.08} />
      </mesh>

      {/* Dòng chất lỏng chảy dọc theo đũa thủy tinh vào phễu */}
      <mesh ref={streamRef} position={[dirX * 0.18, 0.36, 0]} rotation={[0, 0, dirX * -0.45]}>
        <cylinderGeometry args={[0.028, 0.022, 0.85, 12]} />
        <meshStandardMaterial
          color={colorHex}
          emissive={colorHex}
          emissiveIntensity={0.3}
          transparent
          opacity={0.85}
        />
      </mesh>

      <Html position={[0, 0.95, 0]} center distanceFactor={8}>
        <div className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold whitespace-nowrap shadow-md">
          Đang rót qua phễu & đũa thủy tinh...
        </div>
      </Html>
    </group>
  );
};

// 5. Đũa khuấy thủy tinh quay khi bật khuấy
const StirringRod: React.FC<{ height: number }> = ({ height }) => {
  const rodRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rodRef.current) {
      rodRef.current.rotation.y = clock.getElapsedTime() * 8;
    }
  });
  return (
    <group ref={rodRef}>
      <mesh position={[0.08, height * 0.55, 0]} rotation={[0, 0, -0.12]}>
        <cylinderGeometry args={[0.018, 0.018, height * 1.1, 12]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.8} roughness={0.1} />
      </mesh>
    </group>
  );
};

// 6. Dụng cụ thủy tinh + Chất lỏng hiển thị rõ màu + Sóng mặt thoáng
const VesselMesh: React.FC<{
  vessel: LabVessel3D;
  isSelected: boolean;
  isFlameTestMode?: boolean;
  isTripodSetupMode?: boolean;
  onSelect: () => void;
}> = ({
  vessel,
  isSelected,
  isFlameTestMode,
  isTripodSetupMode,
  onSelect,
}) => {
  const liquidMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const meniscusRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const labelDivRef = useRef<HTMLDivElement>(null);

  // Đảm bảo nước/dung dịch trong suốt luôn có sắc xanh nước biển nhẹ dễ nhìn trên nền tối
  const effectiveColor = useMemo(() => {
    const c = new THREE.Color(vessel.liquidColorHex);
    // Nếu màu quá nhạt/trắng tinh, pha nhẹ sắc xanh nước để dễ quan sát mực chất lỏng
    if (c.r > 0.9 && c.g > 0.92 && c.b > 0.94) {
      return new THREE.Color('#7dd3fc');
    }
    return c;
  }, [vessel.liquidColorHex]);

  const effectiveOpacity = vessel.contents.length === 0 ? 0.2 : Math.max(0.58, vessel.liquidOpacity);

  const isTube = vessel.kind === 'test_tube';
  const baseY = (vessel.isHeated || isTripodSetupMode || vessel.hasTripod) ? 0.62 : isTube ? 0.15 : 0;
  const isErlenmeyer = vessel.kind === 'erlenmeyer';
  const isGraduated = vessel.kind === 'graduated_cylinder';
  const isVolumetric = vessel.kind === 'volumetric_flask';
  const isRound = vessel.kind === 'round_flask';
  const isWatchGlass = vessel.kind === 'watch_glass';

  const radiusTop = isTube
    ? 0.17
    : isGraduated
    ? 0.19
    : isErlenmeyer
    ? 0.19
    : isVolumetric || isRound
    ? 0.13
    : isWatchGlass
    ? 0.46
    : 0.38;

  const radiusBottom = isTube
    ? 0.17
    : isGraduated
    ? 0.21
    : isErlenmeyer
    ? 0.44
    : isVolumetric || isRound
    ? 0.42
    : isWatchGlass
    ? 0.32
    : 0.36;

  const height = isTube
    ? 1.35
    : isGraduated
    ? 1.5
    : isVolumetric
    ? 1.45
    : isRound
    ? 1.25
    : isWatchGlass
    ? 0.32
    : 1.1;

  const fillRatio = Math.min(0.92, Math.max(0, vessel.liquidVolumeMl / vessel.maxVolumeMl));
  const liquidHeight = fillRatio * (height * 0.85);
  const topLiquidRadius = radiusBottom * 0.9 - (isErlenmeyer ? fillRatio * 0.18 : 0);

  useFrame(({ clock, camera }, delta) => {
    if (liquidMatRef.current) {
      liquidMatRef.current.color.lerp(effectiveColor, Math.min(1, delta * 4));
      liquidMatRef.current.emissive.lerp(effectiveColor, Math.min(1, delta * 4));
    }
    if (meniscusRef.current) {
      const t = clock.getElapsedTime();
      meniscusRef.current.position.y = liquidHeight + 0.03 + Math.sin(t * 3.5) * 0.006;
    }
    if (groupRef.current) {
      // Nhấc cốc lên mượt mà khi bật đèn cồn để đun ở dưới
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        baseY,
        Math.min(1, delta * 6)
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        vessel.tiltAngle,
        Math.min(1, delta * 6)
      );
      // Rung lắc cốc khi phản ứng nổ hoặc mãnh liệt
      if (vessel.reactionLevel === 'explosive' || vessel.reactionLevel === 'violent') {
        const amp = vessel.reactionLevel === 'explosive' ? 0.028 : 0.01;
        groupRef.current.position.x = vessel.position[0] + Math.sin(clock.getElapsedTime() * 42) * amp;
      } else {
        groupRef.current.position.x = vessel.position[0];
      }

      // Khi zoom camera vào gần (dist < 3.4), làm mờ dần nhãn tên cốc & kết tủa để không che khuất phản ứng
      if (labelDivRef.current) {
        const dist = camera.position.distanceTo(groupRef.current.position);
        const opacity = THREE.MathUtils.clamp((dist - 2.3) / 1.5, 0.12, 1);
        labelDivRef.current.style.opacity = opacity.toFixed(2);
      }
    }
  });

  const useHotplate = vessel.heaterType === 'hotplate' || (
    vessel.heaterType !== 'burner' && vessel.contents.some(
      (c) => c.chemId === 'cooking_oil' || c.chemId === 'ethanol' || c.chemId === 'ch3cooh'
    )
  );
  const showFlameLoopOnly = Boolean(
    vessel.isFlameLoop || (isFlameTestMode && vessel.isHeated && vessel.flameTestColorHex)
  );

  if (showFlameLoopOnly) {
    return (
      <group
        position={[vessel.position[0], 0, vessel.position[2]]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <FlameTestWireAndBurner
          flameColorHex={vessel.flameTestColorHex || '#38bdf8'}
          flameLabel={vessel.flameTestLabel || 'Que đốt Platin'}
        />
      </group>
    );
  }

  return (
    <group
      ref={groupRef}
      position={[vessel.position[0], baseY, vessel.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Vòng chọn dụng cụ */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[radiusBottom + 0.08, radiusBottom + 0.15, 32]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      )}

      {/* Kiềng 3 chân + Lưới tản nhiệt sứ khi bật thủ công hoặc ở chế độ chuẩn bị cốc đun */}
      {!vessel.isHeated && (isTripodSetupMode || vessel.hasTripod) && <TripodWithCeramicGauze showLabel />}

      {/* Bếp gia nhiệt (Xà phòng hóa / Este hóa) hoặc Đèn cồn bên dưới khi đun */}
      {vessel.isHeated && (
        useHotplate ? (
          <HotplateHeater temperature={vessel.temperature} />
        ) : (
          <BunsenFlame
            flameColorHex={vessel.flameTestColorHex}
            flameLabel={vessel.flameTestLabel}
            vesselHeight={height}
            temperature={vessel.temperature}
          />
        )
      )}

      {/* Điện cực & Màng ngăn khi bật Điện phân */}
      {vessel.isElectrolyzing && (
        <ElectrolysisElectrodes
          height={height}
          hasCopperDeposit={vessel.contents.some((c) => c.chemId === 'cuso4')}
          hasMembrane={Boolean(vessel.hasMembrane || vessel.contents.some((c) => c.chemId === 'nacl' || c.chemId === 'nacl_solid'))}
        />
      )}

      {/* Chất lỏng bên trong - render rõ nét với sắc màu và phát sáng nhẹ */}
      {vessel.liquidVolumeMl > 0 && (
        <group>
          <mesh position={[0, liquidHeight / 2 + 0.03, 0]} renderOrder={1}>
            <cylinderGeometry
              args={[topLiquidRadius, radiusBottom * 0.9, Math.max(0.06, liquidHeight), 32]}
            />
            <meshStandardMaterial
              ref={liquidMatRef}
              color={effectiveColor}
              emissive={effectiveColor}
              emissiveIntensity={0.18}
              transparent
              opacity={effectiveOpacity}
              roughness={0.15}
              metalness={0.05}
            />
          </mesh>

          {/* Mặt thoáng chất lỏng (Meniscus ring sáng giúp nhìn rõ mực nước) */}
          <mesh
            ref={meniscusRef}
            position={[0, liquidHeight + 0.03, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={2}
          >
            <circleGeometry args={[topLiquidRadius, 32]} />
            <meshStandardMaterial
              color={effectiveColor}
              emissive="#ffffff"
              emissiveIntensity={0.22}
              transparent
              opacity={Math.min(0.9, effectiveOpacity + 0.15)}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Lớp xà phòng màu trắng nổi lên trên mặt thoáng sau khi thêm NaCl */}
          {vessel.hasLayerSeparation && (
            <group position={[0, liquidHeight + 0.055, 0]}>
              <mesh>
                <cylinderGeometry args={[topLiquidRadius * 0.96, topLiquidRadius * 0.98, 0.07, 28]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
              </mesh>
              <Html position={[0, 0.12, 0]} center distanceFactor={8}>
                <div className="px-2 py-0.5 rounded-full bg-white text-slate-900 text-[10px] font-black border border-slate-300 shadow whitespace-nowrap">
                  🧼 Lớp xà phòng trắng nổi lên
                </div>
              </Html>
            </group>
          )}
        </group>
      )}

      {/* Dấu chữ thập X dưới đáy cốc cho thí nghiệm tốc độ Na2S2O3 + H2SO4 */}
      {vessel.contents.some((c) => c.chemId === 'na2s2o3') && (
        <group position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
          <mesh>
            <planeGeometry args={[0.38, 0.055]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <planeGeometry args={[0.38, 0.055]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        </group>
      )}

      {/* Kim loại / chất rắn từ engine: phân biệt rõ hình dạng Bột / Viên / Lá-Thanh / Đá bọt */}
      {vessel.metalSolids.map((solid, idx) => {
        const offsetX = idx === 0 ? 0 : 0.09;
        const solidColor = solid.color || '#94a3b8';
        if (solid.id === 'boiling_chips') {
          return (
            <group key={solid.id + idx} position={[offsetX, 0.035, 0]}>
              {[
                [-0.1, 0.02, 0.06, 0.036],
                [0.09, 0.02, -0.05, 0.042],
                [-0.03, 0.025, -0.09, 0.032],
                [0.04, 0.02, 0.09, 0.038],
              ].map(([px, py, pz, sc], i) => (
                <mesh key={i} position={[px, py, pz]} rotation={[i * 0.7, i * 1.1, 0]} scale={[1.3, 0.85, 1.0]}>
                  <dodecahedronGeometry args={[sc, 0]} />
                  <meshStandardMaterial color="#94a3b8" roughness={0.95} metalness={0.05} />
                </mesh>
              ))}
            </group>
          );
        }
        if (solid.solidForm === 'bột') {
          return (
            <group key={solid.id + idx} position={[offsetX, 0.04, 0]}>
              <mesh position={[0, 0.03, 0]}>
                <coneGeometry args={[0.16, 0.09, 16]} />
                <meshStandardMaterial color={solidColor} roughness={0.85} />
              </mesh>
              {[-0.08, 0.08, 0.02].map((dx, i) => (
                <mesh key={i} position={[dx, 0.025, dx * 0.5]}>
                  <sphereGeometry args={[0.035, 8, 8]} />
                  <meshStandardMaterial color={solidColor} roughness={0.85} />
                </mesh>
              ))}
            </group>
          );
        }
        if (solid.solidForm === 'lá/thanh') {
          return (
            <mesh
              key={solid.id + idx}
              position={[offsetX - 0.03, 0.24, 0]}
              rotation={[0.15, 0.4 + idx * 0.5, -0.35]}
            >
              <boxGeometry args={[0.06, 0.48, 0.025]} />
              <meshStandardMaterial color={solidColor} metalness={0.85} roughness={0.2} />
            </mesh>
          );
        }
        // Dạng 'viên' (hạt tròn)
        return (
          <group key={solid.id + idx} position={[offsetX, 0.06, 0]}>
            {[-0.06, 0.06, 0].map((dx, i) => (
              <mesh key={i} position={[dx, 0.02, i === 2 ? 0.05 : -0.03]}>
                <dodecahedronGeometry args={[0.052, 1]} />
                <meshStandardMaterial color={solidColor} metalness={0.75} roughness={0.3} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Kết tủa rơi & lắng đáy */}
      {vessel.precipitateColorHex && (
        <AnimatedPrecipitate colorHex={vessel.precipitateColorHex} liquidHeight={liquidHeight} />
      )}

      {/* Bọt khí & luồng khí bay lên (H2, CO2, NO2...) */}
      {vessel.gasBubbles && vessel.liquidVolumeMl > 0 && (
        <GasBubblesAndPlume
          colorHex={vessel.gasColorHex}
          liquidHeight={liquidHeight}
          gasLabel={vessel.gasFormula || vessel.gasName || 'Khí'}
          vesselHeight={height}
          intensityMultiplier={vessel.reactionIntensity}
        />
      )}

      {/* Hiệu ứng Sodium / Potassium chạy & phát lửa / nổ */}
      {vessel.sodiumFlameEffect && (
        <SodiumSparkEffect
          liquidHeight={liquidHeight}
          hasExploded={vessel.hasExploded}
          reactionLevel={vessel.reactionLevel}
          sparkColor={vessel.contents.some((c) => c.chemId === 'k') ? '#c084fc' : '#f97316'}
        />
      )}

      {/* Đũa khuấy quay */}
      {vessel.isStirring && <StirringRod height={height} />}

      {/* Vỏ thủy tinh siêu trong suốt (opacity 0.08, depthWrite=false để quan sát rõ phản ứng bên trong) */}
      <mesh position={[0, height / 2, 0]} renderOrder={3}>
        <cylinderGeometry args={[radiusTop, radiusBottom, height, 32, 1, true]} />
        {vessel.hasSilverMirror ? (
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.08} side={THREE.DoubleSide} />
        ) : (
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.08}
            depthWrite={false}
            roughness={0.04}
            metalness={0.05}
            clearcoat={1}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>

      {/* Đáy thủy tinh */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <circleGeometry args={[radiusBottom, 32]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.15} depthWrite={false} />
      </mesh>

      {/* Vạch chia thể tích cho Ống đong */}
      {isGraduated && (
        <group>
          {[0.25, 0.5, 0.75, 1.0, 1.25].map((yPos, idx) => (
            <mesh key={idx} position={[0, yPos, radiusBottom - 0.01]}>
              <boxGeometry args={[0.12, 0.012, 0.01]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
            </mesh>
          ))}
        </group>
      )}

      {/* Vành miệng cốc */}
      <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={4}>
        <torusGeometry args={[radiusTop, 0.014, 12, 32]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.6} />
      </mesh>

      {/* Nhãn 3D hiển thị tên cốc, thể tích và phản ứng nổi bật (tự mờ đi khi zoom gần) */}
      <Html position={[0, height + 0.42, 0]} center>
        <div
          ref={labelDivRef}
          className="flex flex-col items-center space-y-1 pointer-events-none transition-opacity duration-150"
        >
          <div
            className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold whitespace-nowrap border shadow-md ${
              isSelected
                ? 'bg-cyan-500/90 text-slate-950 border-white'
                : 'bg-slate-900/85 text-slate-100 border-slate-600'
            }`}
          >
            {vessel.label} ({vessel.liquidVolumeMl} mL)
          </div>
          {vessel.precipitateName && (
            <div className="px-2 py-0.5 rounded-md bg-sky-500/90 text-slate-950 text-xs font-extrabold whitespace-nowrap shadow">
              ↓ Kết tủa {vessel.precipitateName}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};

export const LabScene3D: React.FC = () => {
  const { vessels, selectedVesselId, selectVessel, pouringState, activePresetId, interactionMode } = useLab3DStore();
  const fromVessel = pouringState ? vessels.find((v) => v.id === pouringState.fromId) : null;
  const toVessel = pouringState ? vessels.find((v) => v.id === pouringState.toId) : null;
  const isFlameTestMode = interactionMode === 'guided' && activePresetId === 'flame_test_ia_iia';
  const isTripodSetupMode = interactionMode === 'guided' && activePresetId === 'cuso4_heating';

  return (
    <div className="w-full h-full min-h-[320px] sm:min-h-[420px] bg-gradient-to-b from-slate-900 via-[#0a1628] to-slate-950 relative">
      <Canvas shadows camera={{ position: [0, 2.3, 4.4], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} castShadow />
        <pointLight position={[-3, 3, -2]} intensity={0.7} color="#38bdf8" />

        <Environment preset="studio" />

        {/* Bàn đá phòng thí nghiệm */}
        <mesh position={[0, -0.15, 0]} receiveShadow>
          <boxGeometry args={[8.5, 0.3, 4.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.15} />
        </mesh>

        <gridHelper args={[8, 16, '#0ea5e9', '#334155']} position={[0, 0.002, 0]} />

        <ContactShadows position={[0, 0.005, 0]} opacity={0.45} scale={10} blur={2} />

        {vessels.map((v, idx) => (
          <VesselMesh
            key={v.id}
            vessel={v}
            isSelected={v.id === selectedVesselId}
            isFlameTestMode={isFlameTestMode}
            isTripodSetupMode={isTripodSetupMode && idx === 0}
            onSelect={() => selectVessel(v.id)}
          />
        ))}

        {pouringState && fromVessel && toVessel && (
          <PouringFunnelAndRod
            fromPos={fromVessel.position}
            toPos={toVessel.position}
            colorHex={pouringState.colorHex}
          />
        )}

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.07}
          minDistance={2.2}
          maxDistance={8}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      </Canvas>
    </div>
  );
};
