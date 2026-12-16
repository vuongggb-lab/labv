// src/components/Lab3D/equipment/LabHardware.tsx
// Thiết bị phần cứng phòng thí nghiệm mô phỏng chân thực: đèn cồn (ngọn lửa shader thể tích), bếp điện,
// kiềng 3 chân + lưới thép tâm sứ, giá sắt + kẹp, giá ống nghiệm, đế lót bình cầu, bộ điện phân + nguồn DC, que đốt platin
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { createFresnelGlassMaterial, sharedMaterials } from './materials';
import { getGlowTexture } from '../realism/proceduralTextures';

/* ------------------------------------------------------------------ */
/* Ngọn lửa thể tích bằng shader (cộng sáng HDR → bloom phát sáng)       */
/* ------------------------------------------------------------------ */
const flameVertex = /* glsl */ `
uniform float uTime;
uniform float uHeight;
uniform float uTurbulence;
varying float vH;
varying vec3 vN;
varying vec3 vV;
void main() {
  vec3 p = position;
  float h = clamp(p.y / uHeight, 0.0, 1.0);
  float f1 = sin(uTime * 13.0 + h * 7.0) * 0.6 + sin(uTime * 23.0 + h * 13.0) * 0.35;
  float f2 = cos(uTime * 17.0 + h * 9.0) * 0.5 + cos(uTime * 29.0 + h * 5.0) * 0.3;
  p.x += f1 * 0.022 * uTurbulence * h * h;
  p.z += f2 * 0.018 * uTurbulence * h * h;
  p.y *= 1.0 + sin(uTime * 9.0) * 0.05 * uTurbulence + sin(uTime * 31.0) * 0.025;
  vH = h;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vV = -mv.xyz;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`;

const flameFragment = /* glsl */ `
uniform vec3 uColorBase;
uniform vec3 uColorTip;
uniform float uIntensity;
uniform float uOpacity;
varying float vH;
varying vec3 vN;
varying vec3 vV;
void main() {
  float ndv = abs(dot(normalize(vN), normalize(vV)));
  float core = pow(ndv, 1.6);
  vec3 col = mix(uColorBase, uColorTip, smoothstep(0.05, 0.85, vH));
  float a = core * (1.0 - smoothstep(0.7, 1.0, vH)) * smoothstep(0.0, 0.06, vH) * uOpacity;
  gl_FragColor = vec4(col * uIntensity * a, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function flameGeometry(radius: number, height: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = t * height;
    // giọt lửa: phình ở 25% rồi thuôn nhọn
    const r = radius * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.9) * (1 - t * 0.15);
    pts.push(new THREE.Vector2(Math.max(0.0005, r), y));
  }
  return new THREE.LatheGeometry(pts, 32);
}

export const VolumetricFlame: React.FC<{
  radius?: number;
  height?: number;
  baseColor?: string;
  tipColor?: string;
  coreColor?: string;
  intensity?: number;
  turbulence?: number;
  withLight?: boolean;
  lightColor?: string;
}> = ({
  radius = 0.07,
  height = 0.3,
  baseColor = '#1d4ed8',
  tipColor = '#fb923c',
  coreColor = '#60a5fa',
  intensity = 1.45,
  turbulence = 1,
  withLight = true,
  lightColor,
}) => {
  const outerGeo = useMemo(() => flameGeometry(radius, height), [radius, height]);
  const innerGeo = useMemo(() => flameGeometry(radius * 0.46, height * 0.44), [radius, height]);
  const makeMat = (base: string, tip: string, inten: number, opacity: number, h: number, turb: number) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHeight: { value: h },
        uTurbulence: { value: turb },
        uColorBase: { value: new THREE.Color(base) },
        uColorTip: { value: new THREE.Color(tip) },
        uIntensity: { value: inten },
        uOpacity: { value: opacity },
      },
      vertexShader: flameVertex,
      fragmentShader: flameFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  const outerMat = useMemo(() => makeMat(baseColor, tipColor, intensity, 0.82, height, turbulence), [baseColor, tipColor, intensity, height, turbulence]);
  const innerMat = useMemo(() => makeMat(coreColor, '#bae6fd', intensity * 1.05, 0.9, height * 0.44, turbulence * 0.5), [coreColor, intensity, height, turbulence]);
  const haloTex = useMemo(() => getGlowTexture(), []);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    outerMat.uniforms.uTime.value = t;
    innerMat.uniforms.uTime.value = t + 3.1;
    if (lightRef.current) lightRef.current.intensity = 0.48 + Math.sin(t * 19) * 0.08 + Math.sin(t * 7.3) * 0.06;
  });

  return (
    <group>
      <mesh geometry={outerGeo} material={outerMat} renderOrder={20} userData={{ noAO: true }} />
      <mesh geometry={innerGeo} material={innerMat} renderOrder={21} userData={{ noAO: true }} />
      {/* Quầng sáng quang học mềm quanh ngọn lửa (thay thế Bloom nặng GPU, 0 chi phí postprocess) */}
      <sprite position={[0, height * 0.42, 0]} scale={[radius * 5.2, height * 1.65, 1]} renderOrder={19}>
        <spriteMaterial
          map={haloTex}
          color={lightColor || tipColor}
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      {withLight && (
        <pointLight
          ref={lightRef}
          position={[0, height * 0.45, 0]}
          color={lightColor || tipColor}
          intensity={0.48}
          distance={2.2}
          decay={1.4}
        />
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Đèn cồn thủy tinh                                                     */
/* ------------------------------------------------------------------ */
const lampGlassMat = createFresnelGlassMaterial({ baseAlpha: 0.06, fresnelAlpha: 0.6 });
const lampBodyGeo = (() => {
  const pts: THREE.Vector2[] = [];
  const profile: Array<[number, number]> = [
    [0, 0],
    [0.17, 0],
    [0.2, 0.02],
    [0.21, 0.07],
    [0.2, 0.13],
    [0.15, 0.19],
    [0.08, 0.225],
    [0.06, 0.24],
    [0.055, 0.24],
    [0.07, 0.22],
    [0.14, 0.18],
    [0.19, 0.125],
    [0.198, 0.07],
    [0.188, 0.028],
    [0.16, 0.014],
    [0, 0.014],
  ];
  profile.forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
  return new THREE.LatheGeometry(pts, 48);
})();
const ethanolGeo = (() => {
  const pts = [
    new THREE.Vector2(0, 0.016),
    new THREE.Vector2(0.155, 0.016),
    new THREE.Vector2(0.183, 0.03),
    new THREE.Vector2(0.192, 0.07),
    new THREE.Vector2(0.186, 0.1),
    new THREE.Vector2(0, 0.1),
  ];
  return new THREE.LatheGeometry(pts, 40);
})();
const ethanolMat = new THREE.MeshPhysicalMaterial({
  color: '#cfe9ff',
  transparent: true,
  opacity: 0.42,
  roughness: 0.05,
  ior: 1.36,
  clearcoat: 1,
  clearcoatRoughness: 0.06,
  depthWrite: false,
});

export const AlcoholLamp: React.FC<{
  lit: boolean;
  flameColor?: string | null;
  flameHeight?: number;
}> = ({ lit, flameColor, flameHeight = 0.3 }) => {
  const tip = flameColor || '#ffb04a';
  const base = flameColor ? flameColor : '#2f6bff';
  return (
    <group>
      <mesh geometry={lampBodyGeo} material={lampGlassMat} dispose={null} renderOrder={12} />
      <mesh geometry={ethanolGeo} material={ethanolMat} dispose={null} />
      {/* Cổ ren kim loại + ống dẫn bấc */}
      <mesh position={[0, 0.255, 0]} material={sharedMaterials.brushedSteel} dispose={null} castShadow>
        <cylinderGeometry args={[0.062, 0.066, 0.04, 32]} />
      </mesh>
      <mesh position={[0, 0.285, 0]} material={sharedMaterials.brushedSteel} dispose={null}>
        <cylinderGeometry args={[0.022, 0.026, 0.03, 20]} />
      </mesh>
      {/* Bấc đèn: trắng, đầu cháy xém */}
      <mesh position={[0, 0.305, 0]} material={sharedMaterials.wick} dispose={null}>
        <cylinderGeometry args={[0.016, 0.016, 0.03, 12]} />
      </mesh>
      <mesh position={[0, 0.325, 0]} material={lit ? sharedMaterials.wickBurnt : sharedMaterials.wick} dispose={null}>
        <cylinderGeometry args={[0.012, 0.016, 0.014, 12]} />
      </mesh>
      {lit && (
        <group position={[0, 0.322, 0]}>
          <VolumetricFlame
            height={flameHeight}
            radius={0.062}
            baseColor={base}
            tipColor={tip}
            coreColor={flameColor ? tip : '#60a5fa'}
            intensity={flameColor ? 2.1 : 1.45}
            lightColor={flameColor || '#fb923c'}
          />
        </group>
      )}
      {/* Nắp đèn đặt bên cạnh khi đang cháy */}
      {lit && (
        <mesh position={[0.3, 0.06, 0.14]} rotation={[0, 0, 0]} material={lampGlassMat} renderOrder={12}>
          <cylinderGeometry args={[0.05, 0.075, 0.12, 32, 1, false]} />
        </mesh>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Kiềng 3 chân + lưới thép tâm sứ                                       */
/* ------------------------------------------------------------------ */
let gauzeTex: THREE.Texture | null = null;
function getGauzeTexture() {
  if (gauzeTex) return gauzeTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = '#cfd5db';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);
  gauzeTex = new THREE.CanvasTexture(c);
  gauzeTex.colorSpace = THREE.SRGBColorSpace;
  gauzeTex.anisotropy = 8;
  return gauzeTex;
}

export const TripodGauze: React.FC<{ ringY?: number; hot?: boolean }> = ({ ringY = 0.6, hot = false }) => {
  const gauzeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: getGauzeTexture(),
        alphaTest: 0.4,
        transparent: false,
        metalness: 0.85,
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
    []
  );
  const ceramicMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ece7de',
        roughness: 0.95,
        emissive: hot ? '#ff4d1a' : '#000000',
        emissiveIntensity: hot ? 0.35 : 0,
      }),
    [hot]
  );
  return (
    <group>
      <mesh position={[0, ringY, 0]} rotation={[Math.PI / 2, 0, 0]} material={sharedMaterials.castIron} castShadow>
        <torusGeometry args={[0.4, 0.018, 12, 48]} />
      </mesh>
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, idx) => {
        const top = new THREE.Vector3(Math.cos(ang) * 0.4, ringY, Math.sin(ang) * 0.4);
        const bottom = new THREE.Vector3(Math.cos(ang) * 0.5, 0, Math.sin(ang) * 0.5);
        const mid = top.clone().add(bottom).multiplyScalar(0.5);
        const dir = top.clone().sub(bottom);
        const len = dir.length();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        return (
          <mesh key={idx} position={mid} quaternion={quat} material={sharedMaterials.castIron} castShadow>
            <cylinderGeometry args={[0.016, 0.018, len, 12]} />
          </mesh>
        );
      })}
      <mesh position={[0, ringY + 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]} material={gauzeMat} castShadow receiveShadow>
        <planeGeometry args={[0.92, 0.92]} />
      </mesh>
      <mesh position={[0, ringY + 0.024, 0]} material={ceramicMat} receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.008, 48]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Bếp điện gia nhiệt (hotplate) – mặt gốm đen, mâm nhiệt đỏ theo nhiệt độ */
/* ------------------------------------------------------------------ */
export const HOTPLATE_TOP = 0.36;
export const Hotplate: React.FC<{ temperature: number; on: boolean }> = ({ temperature, on }) => {
  const glowRef = useRef<THREE.MeshStandardMaterial>(null);
  const heat = on ? THREE.MathUtils.clamp((temperature - 30) / 220, 0.15, 1) : 0;
  useFrame(({ clock }) => {
    if (glowRef.current) {
      glowRef.current.emissiveIntensity = heat * (2.2 + Math.sin(clock.getElapsedTime() * 2) * 0.15);
    }
  });
  return (
    <group>
      <RoundedBox args={[0.98, 0.3, 0.98]} radius={0.05} smoothness={4} position={[0, 0.15, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#e8ecef" metalness={0.15} roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.98, 0.1, 0.24]} radius={0.04} smoothness={4} position={[0, 0.07, 0.58]} castShadow>
        <meshStandardMaterial color="#cfd6dc" metalness={0.2} roughness={0.35} />
      </RoundedBox>
      {/* Mặt kính gốm đen */}
      <mesh position={[0, 0.31, 0]} receiveShadow>
        <boxGeometry args={[0.9, 0.02, 0.9]} />
        <meshPhysicalMaterial color="#0b0d10" roughness={0.08} metalness={0} clearcoat={1} clearcoatRoughness={0.03} />
      </mesh>
      {/* Mâm nhiệt phát sáng */}
      <mesh position={[0, 0.3215, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.36, 64]} />
        <meshStandardMaterial ref={glowRef} color="#1a0a06" emissive="#ff3a12" emissiveIntensity={heat * 2} roughness={0.4} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={sharedMaterials.brushedSteel}>
        <cylinderGeometry args={[0.4, 0.4, 0.04, 64, 1, true]} />
      </mesh>
      {/* Núm vặn + đèn LED */}
      {[-0.22, 0.22].map((x) => (
        <group key={x} position={[x, 0.08, 0.71]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={sharedMaterials.plasticGrey} castShadow>
            <cylinderGeometry args={[0.055, 0.06, 0.05, 32]} />
          </mesh>
          <mesh position={[0, 0.03, 0.026]} material={sharedMaterials.plasticWhite}>
            <boxGeometry args={[0.012, 0.04, 0.006]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.09, 0.705]} material={on ? sharedMaterials.ledRed : sharedMaterials.rubberBlack}>
        <boxGeometry args={[0.18, 0.05, 0.01]} />
      </mesh>
      {on && <pointLight position={[0, 0.42, 0]} color="#ff4a1c" intensity={heat * 1.6} distance={1.8} decay={2} />}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Giá sắt + kẹp vạn năng                                               */
/* ------------------------------------------------------------------ */
export const RetortStand: React.FC<{
  rodPos: [number, number];
  height: number;
  clampY: number;
  clampTarget: [number, number];
  clampRadius: number;
  ring?: boolean;
}> = ({ rodPos, height, clampY, clampTarget, clampRadius, ring = false }) => {
  const [rx, rz] = rodPos;
  const dx = clampTarget[0] - rx;
  const dz = clampTarget[1] - rz;
  const reach = Math.hypot(dx, dz) - clampRadius;
  const ang = Math.atan2(dz, dx);
  return (
    <group>
      <RoundedBox args={[0.42, 0.035, 0.62]} radius={0.012} smoothness={3} position={[rx, 0.0175, rz + 0.12]} material={sharedMaterials.castIron} castShadow receiveShadow />
      <mesh position={[rx, height / 2, rz]} material={sharedMaterials.chrome} castShadow>
        <cylinderGeometry args={[0.018, 0.018, height, 20]} />
      </mesh>
      <mesh position={[rx, height + 0.005, rz]} material={sharedMaterials.chrome}>
        <sphereGeometry args={[0.02, 16, 12]} />
      </mesh>
      {/* Khớp nối (boss head) */}
      <group position={[rx, clampY, rz]} rotation={[0, -ang, 0]}>
        <mesh material={sharedMaterials.castIron} castShadow>
          <boxGeometry args={[0.07, 0.07, 0.07]} />
        </mesh>
        <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]} material={sharedMaterials.chrome}>
          <cylinderGeometry args={[0.008, 0.008, 0.05, 10]} />
        </mesh>
        <mesh position={[reach / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.chrome} castShadow>
          <cylinderGeometry args={[0.011, 0.011, reach, 12]} />
        </mesh>
        {ring ? (
          <mesh position={[reach + clampRadius, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={sharedMaterials.castIron} castShadow>
            <torusGeometry args={[clampRadius, 0.012, 10, 40]} />
          </mesh>
        ) : (
          /* Ngàm kẹp cong ôm sát cổ/thân bình từ phía sau, lót cao su/bần chống trượt */
          <group position={[reach + clampRadius, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, Math.PI * 0.32]} material={sharedMaterials.chrome} castShadow>
              <torusGeometry args={[clampRadius + 0.01, 0.01, 10, 32, Math.PI * 1.36]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, Math.PI * 0.38]} material={sharedMaterials.cork}>
              <torusGeometry args={[clampRadius + 0.002, 0.008, 8, 28, Math.PI * 1.24]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Đế lót bình cầu (vòng bần) & Giá ống nghiệm                            */
/* ------------------------------------------------------------------ */
export const CorkRing: React.FC = () => (
  <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} material={sharedMaterials.cork} castShadow receiveShadow>
    <torusGeometry args={[0.17, 0.045, 16, 48]} />
  </mesh>
);

export const TestTubeRack: React.FC = () => {
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#f4f6f8', roughness: 0.35, clearcoat: 0.4, metalness: 0 }),
    []
  );
  const holeMat = sharedMaterials.plasticGrey;
  const holes = [-0.36, 0, 0.36];
  return (
    <group>
      <RoundedBox args={[1.05, 0.03, 0.34]} radius={0.01} smoothness={3} position={[0, 0.015, 0]} material={mat} castShadow receiveShadow />
      <RoundedBox args={[1.05, 0.025, 0.34]} radius={0.01} smoothness={3} position={[0, 0.62, 0]} material={mat} castShadow receiveShadow />
      <RoundedBox args={[1.05, 0.025, 0.34]} radius={0.01} smoothness={3} position={[0, 0.32, 0]} material={mat} castShadow receiveShadow />
      {[-0.51, 0.51].map((x) => (
        <mesh key={x} position={[x, 0.32, 0]} material={mat} castShadow>
          <boxGeometry args={[0.025, 0.64, 0.3]} />
        </mesh>
      ))}
      {holes.map((x) =>
        [0.62, 0.32].map((y) => (
          <mesh key={`${x}_${y}`} position={[x, y + 0.0135, 0]} rotation={[Math.PI / 2, 0, 0]} material={holeMat}>
            <torusGeometry args={[0.152, 0.008, 8, 32]} />
          </mesh>
        ))
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Đũa thủy tinh khuấy                                                  */
/* ------------------------------------------------------------------ */
const rodMat = createFresnelGlassMaterial({ baseAlpha: 0.12, fresnelAlpha: 0.75 });
export const StirringRod: React.FC<{ floorY: number; rimY: number; orbit: number }> = ({ floorY, rimY, orbit }) => {
  const ref = useRef<THREE.Group>(null);
  const len = rimY - floorY + 0.35;
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 5.5;
  });
  return (
    <group ref={ref}>
      <mesh position={[orbit, floorY + len / 2 + 0.01, 0]} rotation={[0, 0, -Math.atan2(orbit * 0.6, len)]} material={rodMat} renderOrder={13}>
        <cylinderGeometry args={[0.013, 0.013, len, 16]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Bộ điện phân: điện cực than chì + nguồn DC + dây dẫn                  */
/* ------------------------------------------------------------------ */
function Wire({ from, to, sag, mat }: { from: THREE.Vector3; to: THREE.Vector3; sag: number; mat: THREE.Material }) {
  const geo = useMemo(() => {
    const mid = from.clone().lerp(to, 0.5);
    mid.y = Math.max(from.y, to.y) + sag;
    const curve = new THREE.CatmullRomCurve3([from, from.clone().lerp(mid, 0.6).setY(mid.y), mid, to.clone().lerp(mid, 0.4).setY(mid.y * 0.8 + to.y * 0.2), to]);
    return new THREE.TubeGeometry(curve, 48, 0.008, 8, false);
  }, [from, to, sag]);
  return <mesh geometry={geo} material={mat} castShadow />;
}

export const ElectrolysisKit: React.FC<{
  floorY: number;
  rimY: number;
  spacing: number;
  copperDeposit?: boolean;
  membrane?: boolean;
  membraneWidth?: number;
}> = ({ floorY, rimY, spacing, copperDeposit, membrane, membraneWidth = 0.5 }) => {
  const elecLen = rimY - floorY + 0.12;
  const psuPos = new THREE.Vector3(0.95, 0, -0.15);
  const topY = rimY + 0.08;
  const leftTop = useMemo(() => new THREE.Vector3(-spacing, topY + 0.06, 0), [spacing, topY]);
  const rightTop = useMemo(() => new THREE.Vector3(spacing, topY + 0.06, 0), [spacing, topY]);
  const termNeg = useMemo(() => new THREE.Vector3(psuPos.x - 0.08, 0.22, psuPos.z + 0.16), [psuPos.x, psuPos.z]);
  const termPos = useMemo(() => new THREE.Vector3(psuPos.x + 0.08, 0.22, psuPos.z + 0.16), [psuPos.x, psuPos.z]);
  const membraneMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f5f1e6', roughness: 0.88, transparent: true, opacity: 0.82, side: THREE.DoubleSide }),
    []
  );
  return (
    <group>
      {/* Thanh nhựa đỡ điện cực vắt ngang miệng cốc */}
      <mesh position={[0, topY, 0]} material={sharedMaterials.plasticGrey} castShadow>
        <boxGeometry args={[spacing * 2 + 0.36, 0.035, 0.08]} />
      </mesh>
      {[-spacing, spacing].map((x, i) => (
        <group key={x}>
          <mesh position={[x, floorY + 0.04 + elecLen / 2, 0]} material={i === 0 && copperDeposit ? sharedMaterials.copper : sharedMaterials.graphite} castShadow>
            <cylinderGeometry args={[0.026, 0.026, elecLen, 20]} />
          </mesh>
          {/* kẹp cá sấu: trái = Cathode (-), phải = Anode (+) */}
          <mesh position={[x, topY + 0.045, 0]} material={i === 0 ? sharedMaterials.wireBlack : sharedMaterials.wireRed}>
            <boxGeometry args={[0.06, 0.05, 0.05]} />
          </mesh>
          {/* Kí hiệu cực âm (-) trên thanh Cathode, cực dương (+) trên thanh Anode */}
          <mesh position={[x, topY + 0.045, 0.027]} material={sharedMaterials.plasticWhite}>
            <boxGeometry args={[0.032, 0.007, 0.003]} />
          </mesh>
          {i === 1 && (
            <mesh position={[x, topY + 0.045, 0.027]} material={sharedMaterials.plasticWhite}>
              <boxGeometry args={[0.007, 0.032, 0.003]} />
            </mesh>
          )}
        </group>
      ))}
      {membrane && (
        <mesh position={[0, floorY + (rimY - floorY) * 0.45, 0]} material={membraneMat} renderOrder={6}>
          <boxGeometry args={[0.012, (rimY - floorY) * 0.88, membraneWidth]} />
        </mesh>
      )}
      <Wire from={leftTop} to={termNeg} sag={0.25} mat={sharedMaterials.wireBlack} />
      <Wire from={rightTop} to={termPos} sag={0.3} mat={sharedMaterials.wireRed} />
      {/* Bộ nguồn một chiều DC */}
      <group position={[psuPos.x, 0, psuPos.z]}>
        <RoundedBox args={[0.42, 0.26, 0.3]} radius={0.025} smoothness={3} position={[0, 0.13, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#2b3440" roughness={0.42} metalness={0.2} clearcoat={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.17, 0.151]} material={sharedMaterials.ledGreen}>
          <planeGeometry args={[0.22, 0.06]} />
        </mesh>
        {[
          [-0.08, sharedMaterials.wireBlack],
          [0.08, sharedMaterials.wireRed],
        ].map(([x, m]) => (
          <mesh key={String(x)} position={[x as number, 0.07, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={m as THREE.Material}>
            <cylinderGeometry args={[0.02, 0.02, 0.04, 16]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Que đốt platin thử màu ngọn lửa                                       */
/* ------------------------------------------------------------------ */
export const FlameTestLoop: React.FC<{ color: string }> = ({ color }) => {
  const loopMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f2f2f2', emissive: new THREE.Color(color), emissiveIntensity: 3.2, metalness: 0.6, roughness: 0.3 }),
    [color]
  );
  return (
    <group>
      <AlcoholLamp lit flameColor={color} flameHeight={0.42} />
      {/* tay cầm + dây nichrome */}
      <group position={[0.06, 0.48, 0]} rotation={[0, 0, 0.55]}>
        <mesh position={[0.36, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.chrome}>
          <cylinderGeometry args={[0.005, 0.005, 0.6, 8]} />
        </mesh>
        <mesh position={[0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.025, 0.022, 0.3, 16]} />
          <meshStandardMaterial color="#7c4a21" roughness={0.75} />
        </mesh>
        <mesh position={[0.05, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={loopMat}>
          <torusGeometry args={[0.024, 0.005, 8, 24]} />
        </mesh>
      </group>
    </group>
  );
};
