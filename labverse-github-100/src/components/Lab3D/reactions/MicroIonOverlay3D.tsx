// src/components/Lab3D/reactions/MicroIonOverlay3D.tsx
// Chế độ soi Ion vi mô (Macro-to-Micro Ion View):
// Sử dụng 1 InstancedMesh duy nhất + giải phóng bộ nhớ dispose() 100% khi tắt/xóa bình để chạy siêu mượt trên iOS Safari & iPad.
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BuiltVessel } from '../equipment/glassProfiles';
import type { VesselContentItem } from '../../../store/lab3DStore';
import { useQualityProfile } from '../realism/RenderPipeline';

export interface IonSpeciesInfo {
  symbol: string;
  color: string;
}

export function extractActiveIons(contents: VesselContentItem[], ph: number): IonSpeciesInfo[] {
  const species: IonSpeciesInfo[] = [];
  const add = (symbol: string, color: string) => {
    if (!species.some((s) => s.symbol === symbol)) {
      species.push({ symbol, color });
    }
  };

  for (const item of contents) {
    const id = item.chemId;
    if (id.includes('hcl')) {
      add('H⁺', '#f43f5e');
      add('Cl⁻', '#34d399');
    } else if (id.includes('h2so4')) {
      add('H⁺', '#f43f5e');
      add('SO₄²⁻', '#fbbf24');
    } else if (id.includes('hno3')) {
      add('H⁺', '#f43f5e');
      add('NO₃⁻', '#60a5fa');
    } else if (id === 'ch3cooh') {
      add('H⁺', '#f43f5e');
      add('CH₃COO⁻', '#a3e635');
    } else if (id.includes('naoh') || id === 'solid_na' || id === 'na') {
      add('Na⁺', '#fde047');
      add('OH⁻', '#38bdf8');
    } else if (id.includes('koh') || id === 'k') {
      add('K⁺', '#e879f9');
      add('OH⁻', '#38bdf8');
    } else if (id === 'li') {
      add('Li⁺', '#fb7185');
      add('OH⁻', '#38bdf8');
    } else if (id.includes('baoh2')) {
      add('Ba²⁺', '#a3e635');
      add('OH⁻', '#38bdf8');
    } else if (id.includes('caoh2') || id === 'ca') {
      add('Ca²⁺', '#fb923c');
      add('OH⁻', '#38bdf8');
    } else if (id.includes('cuso4')) {
      add('Cu²⁺', '#0ea5e9');
      add('SO₄²⁻', '#fbbf24');
    } else if (id === 'fecl3') {
      add('Fe³⁺', '#f97316');
      add('Cl⁻', '#34d399');
    } else if (id === 'feso4') {
      add('Fe²⁺', '#4ade80');
      add('SO₄²⁻', '#fbbf24');
    } else if (id === 'alcl3') {
      add('Al³⁺', '#cbd5e1');
      add('Cl⁻', '#34d399');
    } else if (id === 'agno3') {
      add('Ag⁺', '#f8fafc');
      add('NO₃⁻', '#60a5fa');
    } else if (id.includes('nacl')) {
      add('Na⁺', '#fde047');
      add('Cl⁻', '#34d399');
    } else if (id === 'bacl2') {
      add('Ba²⁺', '#a3e635');
      add('Cl⁻', '#34d399');
    } else if (id === 'ki') {
      add('K⁺', '#e879f9');
      add('I⁻', '#f59e0b');
    } else if (id === 'pbno32') {
      add('Pb²⁺', '#e2e8f0');
      add('NO₃⁻', '#60a5fa');
    } else if (id === 'kmno4') {
      add('K⁺', '#e879f9');
      add('MnO₄⁻', '#c084fc');
    } else if (id === 'kscn') {
      add('K⁺', '#e879f9');
      add('SCN⁻', '#ef4444');
    } else if (id === 'na2co3') {
      add('Na⁺', '#fde047');
      add('CO₃²⁻', '#93c5fd');
    }
  }

  if (species.length === 0) {
    if (ph < 6.8) add('H₃O⁺', '#f43f5e');
    else if (ph > 7.2) add('OH⁻', '#38bdf8');
    else {
      add('H₂O', '#7dd3fc');
    }
  }

  return species.slice(0, 6);
}

export const MicroIonOverlay3D: React.FC<{
  built: BuiltVessel;
  liquidLevel: number;
  contents: VesselContentItem[];
  ph: number;
  temperature: number;
}> = ({ built, liquidLevel, contents, ph, temperature }) => {
  const profile = useQualityProfile();
  const count = Math.max(18, Math.round(42 * profile.particleScale));
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const species = useMemo(() => extractActiveIons(contents, ph), [contents, ph]);

  const ionGeo = useMemo(() => new THREE.SphereGeometry(1, 12, 10), []);
  const ionMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.2,
        metalness: 0.12,
        emissive: '#ffffff',
        emissiveIntensity: 0.22,
      }),
    []
  );

  useEffect(
    () => () => {
      ionGeo.dispose();
      ionMat.dispose();
    },
    [ionGeo, ionMat]
  );

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        rFrac: 0.12 + Math.sqrt(((i * 37) % 100) / 100) * 0.72,
        yFrac: 0.12 + ((i * 53) % 100) / 100 * 0.76,
        freqX: 1.1 + ((i * 19) % 10) * 0.22,
        freqY: 0.9 + ((i * 29) % 10) * 0.18,
        phase: (i * 1.7) % (Math.PI * 2),
        speciesIdx: i % Math.max(1, species.length),
      })),
    [count, species.length]
  );

  useEffect(() => {
    if (!meshRef.current || species.length === 0) return;
    const tmpColor = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const sp = species[i % species.length];
      tmpColor.set(sp.color);
      meshRef.current.setColorAt(i, tmpColor);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [count, species]);

  const span = Math.max(0.08, liquidLevel - built.floorY - 0.03);
  const thermalSpeed = THREE.MathUtils.clamp(0.75 + (temperature - 25) * 0.015, 0.7, 2.4);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * thermalSpeed;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const yOsc = Math.sin(t * s.freqY + s.phase) * 0.12;
      const yNorm = THREE.MathUtils.clamp(s.yFrac + yOsc, 0.08, 0.92);
      const y = built.floorY + 0.02 + yNorm * span;
      const maxR = Math.max(0.025, built.radiusAt(y) - 0.028);
      const r = s.rFrac * maxR;
      const theta = s.angle + Math.sin(t * s.freqX + s.phase) * 0.85 + t * 0.35;
      dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      dummy.scale.setScalar(0.016);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group userData={{ noAO: true }}>
      <instancedMesh ref={meshRef} args={[ionGeo, ionMat, count]} renderOrder={9} />
      <Html position={[0, Math.min(built.rimY - 0.02, liquidLevel + 0.1), 0]} center zIndexRange={[22, 0]}>
        <div className="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-cyan-400/60 backdrop-blur-md shadow-xl flex items-center gap-1.5 flex-wrap max-w-[230px] justify-center pointer-events-none">
          <span className="text-[9.5px] font-black uppercase text-cyan-300">🔬 Ion:</span>
          {species.map((sp) => (
            <span
              key={sp.symbol}
              className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-extrabold text-white"
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: sp.color }} />
              <span>{sp.symbol}</span>
            </span>
          ))}
        </div>
      </Html>
    </group>
  );
};
