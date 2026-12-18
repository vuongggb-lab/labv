// src/components/Lab3D/environment/FrontBenchCaddy3D.tsx
// Giá Trực Diện Ngay Trước Mặt (nằm trọn 100% trong góc nhìn mặc định 40° của người mới):
// - Bên trái: Khay Chất Chỉ Thị (Quỳ tím, Phenolphthalein, Chỉ thị vạn năng) + Bình tia Nước cất (1 chạm nhỏ trực tiếp!)
// - Bên phải: Giá Dụng Cụ Thông Dụng (Beaker, Erlenmeyer, Pipette nhỏ giọt, Burette, Ống nghiệm)
import React, { useState } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { useLab3DStore, VesselKind } from '../../../store/lab3DStore';
import { sharedMaterials } from '../equipment/materials';
import { sound } from '../../../services/soundService';

interface FrontBenchCaddy3DProps {
  onOpenPipette: () => void;
}

const INDICATOR_ITEMS = [
  { id: 'ind_litmus', shortVi: 'Quỳ tím', fullVi: 'Quỳ tím (Litmus)', shortEn: 'Litmus', color: '#7e22ce', cap: '#6b21a8' },
  { id: 'ind_phenolphthalein', shortVi: 'PP', fullVi: 'Phenolphthalein', shortEn: 'PP', color: '#f472b6', cap: '#db2777' },
  { id: 'ind_universal', shortVi: 'pH', fullVi: 'Chỉ thị vạn năng', shortEn: 'pH', color: '#10b981', cap: '#059669' },
  { id: 'h2o_distilled', shortVi: 'H₂O', fullVi: 'Nước cất (H₂O)', shortEn: 'H₂O', color: '#38bdf8', cap: '#0284c7' },
];

const QUICK_APPARATUS: Array<{
  id: VesselKind | 'pipette';
  shortVi: string;
  shortEn: string;
  accent: string;
}> = [
  { id: 'beaker', shortVi: 'Beaker', shortEn: 'Beaker', accent: '#38bdf8' },
  { id: 'erlenmeyer', shortVi: 'Erlen', shortEn: 'Erlen', accent: '#22d3ee' },
  { id: 'pipette', shortVi: 'Pipette', shortEn: 'Pipette', accent: '#f43f5e' },
  { id: 'burette', shortVi: 'Burette', shortEn: 'Burette', accent: '#a78bfa' },
  { id: 'test_tube', shortVi: 'Ống nghiệm', shortEn: 'Tube', accent: '#34d399' },
];

export const FrontBenchCaddy3D: React.FC<FrontBenchCaddy3DProps> = ({ onOpenPipette }) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const interactionMode = useLab3DStore((s) => s.interactionMode);

  if (interactionMode !== 'manual') return null;

  const handleQuickIndicatorClick = (chemId: string) => {
    const store = useLab3DStore.getState();
    const target = store.vessels.find((v) => v.id === store.selectedVesselId) || store.vessels[0];
    if (!target || target.isShattered) return;
    sound.playDropSound();
    const isWater = chemId === 'h2o_distilled';
    store.addChemicalToVessel(target.id, {
      chemId,
      volumeMl: isWater ? 20 : 0.15, // 3 giọt chất chỉ thị hoặc 20 mL nước cất
      molarity: 1,
      skipShelfApproach: true,
    });
  };

  const handleQuickApparatusClick = (item: VesselKind | 'pipette') => {
    sound.playDropSound();
    if (item === 'pipette') {
      onOpenPipette();
      return;
    }
    useLab3DStore.getState().spawnVessel(item);
  };

  return (
    <group position={[0, 0, -0.78]}>
      {/* ===== NGĂN TRÁI: KHAY CHẤT CHỈ THỊ & NƯỚC CẤT NGAY TRƯỚC MẶT ===== */}
      <group position={[-0.95, 0, 0]} rotation={[0, 0.22, 0]}>
        {/* Đế khay gỗ-thép phòng lab */}
        <RoundedBox args={[1.08, 0.045, 0.28]} radius={0.012} smoothness={2} position={[0, 0.0225, 0]} receiveShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
        </RoundedBox>
        <RoundedBox args={[1.02, 0.014, 0.22]} radius={0.006} smoothness={2} position={[0, 0.048, 0]}>
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.4} />
        </RoundedBox>

        {/* Biển tên khay hướng thẳng về mắt người dùng */}
        <Html position={[0, 0.44, 0]} center zIndexRange={[15, 0]}>
          <div className="px-2 py-0.5 rounded-full bg-purple-950/90 border border-purple-400/55 text-purple-100 text-[10px] font-extrabold whitespace-nowrap pointer-events-none shadow-md">
            💧 {isEn ? 'Indicators & H₂O (1-click)' : 'Chỉ thị & Nước cất (1 chạm)'}
          </div>
        </Html>

        {INDICATOR_ITEMS.map((item, idx) => {
          const x = -0.37 + idx * 0.245;
          const isHov = hoveredKey === item.id;
          return (
            <group
              key={item.id}
              position={[x, 0.055 + (isHov ? 0.035 : 0), 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredKey(item.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredKey(null);
                document.body.style.cursor = '';
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleQuickIndicatorClick(item.id);
              }}
            >
              {/* Thân lọ nhỏ giọt thủy tinh */}
              <mesh position={[0, 0.095, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.056, 0.19, 18]} />
                <meshPhysicalMaterial
                  color={item.id === 'h2o_distilled' ? '#e0f2fe' : '#f8fafc'}
                  transparent
                  opacity={0.45}
                  roughness={0.12}
                />
              </mesh>
              {/* Dung dịch chỉ thị màu bên trong */}
              <mesh position={[0, 0.072, 0]}>
                <cylinderGeometry args={[0.044, 0.047, 0.125, 16]} />
                <meshStandardMaterial color={item.color} roughness={0.25} emissive={item.color} emissiveIntensity={0.2} />
              </mesh>
              {/* Nắp vặn & đầu bóp cao su nhỏ giọt */}
              <mesh position={[0, 0.215, 0]}>
                <cylinderGeometry args={[0.026, 0.03, 0.045, 14]} />
                <meshStandardMaterial color={item.cap} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.265, 0]}>
                <capsuleGeometry args={[0.017, 0.035, 6, 12]} />
                <meshStandardMaterial color={item.cap} roughness={0.55} />
              </mesh>

              {/* Nhãn so le chiều cao tránh chồng chữ trên màn hình nhỏ */}
              <Html position={[0, idx % 2 === 0 ? -0.02 : 0.34, 0.13]} center zIndexRange={[16, 0]}>
                <div
                  className={`px-1.5 py-0.5 rounded text-[9px] font-black whitespace-nowrap pointer-events-none transition-all border ${
                    isHov
                      ? 'bg-cyan-400 text-slate-950 border-white scale-110 shadow-lg'
                      : 'bg-slate-950/90 text-white border-slate-600/80'
                  }`}
                >
                  {isHov ? (isEn ? item.shortEn : item.fullVi) : isEn ? item.shortEn : item.shortVi}
                </div>
              </Html>
            </group>
          );
        })}
      </group>

      {/* ===== NGĂN PHẢI: GIÁ DỤNG CỤ THÔNG DỤNG NGAY TRƯỚC MẶT ===== */}
      <group position={[0.98, 0, 0]} rotation={[0, -0.22, 0]}>
        <RoundedBox args={[1.28, 0.045, 0.28]} radius={0.012} smoothness={2} position={[0, 0.0225, 0]} receiveShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
        </RoundedBox>
        <RoundedBox args={[1.22, 0.014, 0.22]} radius={0.006} smoothness={2} position={[0, 0.048, 0]}>
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.4} />
        </RoundedBox>

        <Html position={[0, 0.44, 0]} center zIndexRange={[15, 0]}>
          <div className="px-2 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-400/55 text-cyan-100 text-[10px] font-extrabold whitespace-nowrap pointer-events-none shadow-md">
            ⚗️ {isEn ? 'Common Glassware (1-click)' : 'Dụng cụ thông dụng (1 chạm)'}
          </div>
        </Html>

        {QUICK_APPARATUS.map((app, idx) => {
          const x = -0.48 + idx * 0.24;
          const isHov = hoveredKey === `app_${app.id}`;
          return (
            <group
              key={app.id}
              position={[x, 0.055 + (isHov ? 0.035 : 0), 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredKey(`app_${app.id}`);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredKey(null);
                document.body.style.cursor = '';
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleQuickApparatusClick(app.id);
              }}
            >
              {/* Mini 3D silhouette of each common glassware */}
              {app.id === 'beaker' && (
                <mesh position={[0, 0.1, 0]}>
                  <cylinderGeometry args={[0.064, 0.062, 0.2, 20, 1, true]} />
                  <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.52} roughness={0.1} side={2} />
                </mesh>
              )}
              {app.id === 'erlenmeyer' && (
                <group>
                  <mesh position={[0, 0.075, 0]}>
                    <cylinderGeometry args={[0.024, 0.072, 0.15, 20]} />
                    <meshPhysicalMaterial color="#cffafe" transparent opacity={0.52} roughness={0.1} />
                  </mesh>
                  <mesh position={[0, 0.18, 0]}>
                    <cylinderGeometry args={[0.024, 0.024, 0.07, 16]} />
                    <meshPhysicalMaterial color="#cffafe" transparent opacity={0.55} roughness={0.1} />
                  </mesh>
                </group>
              )}
              {app.id === 'pipette' && (
                <group rotation={[0, 0, -0.18]}>
                  <mesh position={[0, 0.12, 0]}>
                    <cylinderGeometry args={[0.012, 0.006, 0.22, 12]} />
                    <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.7} roughness={0.1} />
                  </mesh>
                  <mesh position={[0, 0.255, 0]}>
                    <capsuleGeometry args={[0.022, 0.04, 6, 12]} />
                    <meshStandardMaterial color="#f43f5e" roughness={0.5} />
                  </mesh>
                </group>
              )}
              {app.id === 'burette' && (
                <group>
                  <mesh position={[-0.032, 0.16, 0]} material={sharedMaterials.brushedSteel}>
                    <cylinderGeometry args={[0.007, 0.007, 0.32, 8]} />
                  </mesh>
                  <mesh position={[0.015, 0.17, 0]}>
                    <cylinderGeometry args={[0.014, 0.014, 0.28, 12]} />
                    <meshPhysicalMaterial color="#ede9fe" transparent opacity={0.62} roughness={0.1} />
                  </mesh>
                  <mesh position={[0.015, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.008, 0.008, 0.04, 10]} />
                    <meshStandardMaterial color="#38bdf8" />
                  </mesh>
                </group>
              )}
              {app.id === 'test_tube' && (
                <mesh position={[0, 0.12, 0]}>
                  <capsuleGeometry args={[0.026, 0.18, 8, 14]} />
                  <meshPhysicalMaterial color="#d1fae5" transparent opacity={0.55} roughness={0.1} />
                </mesh>
              )}

              <Html position={[0, idx % 2 === 0 ? -0.02 : 0.34, 0.13]} center zIndexRange={[16, 0]}>
                <div
                  className={`px-1.5 py-0.5 rounded text-[9px] font-black whitespace-nowrap pointer-events-none transition-all border ${
                    isHov
                      ? 'bg-emerald-400 text-slate-950 border-white scale-110 shadow-lg'
                      : 'bg-slate-950/90 text-white border-slate-600/80'
                  }`}
                >
                  {isEn ? app.shortEn : app.shortVi}
                </div>
              </Html>
            </group>
          );
        })}
      </group>
    </group>
  );
};
