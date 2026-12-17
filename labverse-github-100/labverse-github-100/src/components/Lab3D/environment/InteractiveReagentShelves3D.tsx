// src/components/Lab3D/environment/InteractiveReagentShelves3D.tsx
// Xếp toàn bộ 65 hóa chất từ CHEMICAL_INVENTORY lên hệ kệ 3 mặt xung quanh phòng Lab (Sau + Cánh Trái + Cánh Phải)
// - Hover siêu mượt 60 FPS (lerp useFrame, collider rộng không trượt, cô lập tooltip để không re-render 65 chai)
// - Nhãn & biển kệ siêu nét 1024x192 / 512x256 + anisotropy 16
// - Khi bấm lấy hóa chất: CHÍNH XÁC chai tại chỗ vừa bấm rời kệ bay ra rót vào bình rồi quay về đúng vị trí!
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useLab3DStore } from '../../../store/lab3DStore';
import { sharedMaterials } from '../equipment/materials';
import { getShelfSectionSignTexture } from '../realism/proceduralTextures';
import {
  ReagentContainer3D,
  SHELF_LAYOUT,
  SHELF_ORIGINS,
  ShelfItemMeta,
} from './shelfLayout';

const hoverRingGeo = new THREE.RingGeometry(0.108, 0.142, 28);
const hitColliderGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.52, 10);
const invisibleHitMat = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
});

/* ------------------------------------------------------------------ */
/* 1 Chai / Lọ tương tác siêu mượt 60 FPS bằng useFrame lerp             */
/* ------------------------------------------------------------------ */
const InteractiveBottle: React.FC<{
  meta: ShelfItemMeta;
  isHiddenInFlight: boolean;
  onHoverChange: (meta: ShelfItemMeta | null) => void;
  onPick: (meta: ShelfItemMeta) => void;
}> = React.memo(({ meta, isHiddenInFlight, onHoverChange, onPick }) => {
  const animGroupRef = useRef<THREE.Group>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const hoveredRef = useRef(false);
  const hoverProgressRef = useRef(0);

  useFrame((_, delta) => {
    const target = hoveredRef.current && !isHiddenInFlight ? 1 : 0;
    if (Math.abs(hoverProgressRef.current - target) > 0.001) {
      hoverProgressRef.current = THREE.MathUtils.lerp(
        hoverProgressRef.current,
        target,
        Math.min(1, delta * 14)
      );
    } else {
      hoverProgressRef.current = target;
    }

    const h = hoverProgressRef.current;
    if (animGroupRef.current) {
      animGroupRef.current.position.y = h * 0.068;
      animGroupRef.current.position.z = h * 0.055;
      const sc = 1 + h * 0.11;
      animGroupRef.current.scale.setScalar(sc);
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity = h * 0.92;
    }
  });

  return (
    <group position={meta.localPos}>
      {/* Vùng bấm & di chuột rộng rãi liên tục (giúp rê chuột giữa các chai mượt 100%, không nhấp nháy) */}
      {!isHiddenInFlight && (
        <mesh
          position={[0, 0.25, 0.02]}
          geometry={hitColliderGeo}
          material={invisibleHitMat}
          dispose={null}
          onPointerOver={(e) => {
            e.stopPropagation();
            hoveredRef.current = true;
            onHoverChange(meta);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            hoveredRef.current = false;
            onHoverChange(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            hoveredRef.current = false;
            onHoverChange(null);
            onPick(meta);
          }}
        />
      )}

      {/* Vòng sáng định vị dưới đáy chai khi hover */}
      <mesh
        position={[0, 0.006, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={hoverRingGeo}
        dispose={null}
        visible={!isHiddenInFlight}
      >
        <meshBasicMaterial
          ref={ringMatRef}
          color="#22d3ee"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Model 3D chai/lọ nâng cấp (ẩn mượt khi đang bay sang rót vào cốc!) */}
      <group ref={animGroupRef} visible={!isHiddenInFlight}>
        <ReagentContainer3D meta={meta} />
      </group>
    </group>
  );
});

/* ------------------------------------------------------------------ */
/* Tooltip nổi độc lập — thay đổi hover KHÔNG làm re-render 65 chai!     */
/* ------------------------------------------------------------------ */
const ShelfHoverTooltip: React.FC<{ meta: ShelfItemMeta | null; isEn: boolean }> = ({ meta, isEn }) => {
  if (!meta) return null;
  const { chem, containerKind, worldPos, defaultSolidForm } = meta;
  const offsetY = containerKind === 'solid_jar' ? 0.52 : 0.68;

  const formLabel =
    defaultSolidForm === 'bột'
      ? isEn
        ? 'Powder'
        : 'Dạng bột'
      : defaultSolidForm === 'lá/thanh'
      ? isEn
        ? 'Strip/Foil'
        : 'Dạng lá/thanh'
      : isEn
      ? 'Granules'
      : 'Dạng viên';

  return (
    <Html position={[worldPos[0], worldPos[1] + offsetY, worldPos[2]]} center zIndexRange={[30, 0]}>
      <div className="px-3.5 py-2 rounded-xl bg-slate-950/95 border border-cyan-400/80 text-white shadow-2xl pointer-events-none whitespace-nowrap backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <span className="font-mono font-black text-xs text-cyan-300">{chem.formula}</span>
          <span className="text-[11px] font-bold text-slate-100">{isEn ? chem.name.en : chem.name.vi}</span>
        </div>
        <div className="flex items-center space-x-2 text-[10px] mt-0.5">
          {containerKind === 'solid_jar' && (
            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-400/40">
              {formLabel}
            </span>
          )}
          <span className="text-emerald-300 font-semibold">
            {isEn
              ? '👆 Click to place bottle on 3D workbench'
              : '👆 Nhấp để đặt chai xuống bàn tự thao tác'}
          </span>
        </div>
      </div>
    </Html>
  );
};

/* ------------------------------------------------------------------ */
/* Bảng tên phân khu gắn cạnh kệ — siêu sắc nét 1024x192                 */
/* ------------------------------------------------------------------ */
const ShelfSign: React.FC<{
  label: string;
  accent: string;
  position: [number, number, number];
  width?: number;
}> = React.memo(({ label, accent, position, width = 1.35 }) => {
  const tex = useMemo(() => getShelfSectionSignTexture(label, accent), [label, accent]);
  return (
    <mesh position={position}>
      <planeGeometry args={[width, 0.165]} />
      <meshStandardMaterial
        map={tex}
        emissive="#ffffff"
        emissiveMap={tex}
        emissiveIntensity={0.28}
        roughness={0.25}
      />
    </mesh>
  );
});

/* ------------------------------------------------------------------ */
/* Thanh kệ thép + thanh chắn inox                                       */
/* ------------------------------------------------------------------ */
const ShelfPlank: React.FC<{ width: number; depth?: number; y: number }> = React.memo(
  ({ width, depth = 0.42, y }) => (
    <group position={[0, y, 0]}>
      <RoundedBox args={[width, 0.048, depth]} radius={0.01} smoothness={2} receiveShadow>
        <meshStandardMaterial color="#2b3544" roughness={0.42} metalness={0.45} />
      </RoundedBox>
      {[-width * 0.36, 0, width * 0.36].map((x) => (
        <mesh key={x} position={[x, -0.095, -depth * 0.32]} material={sharedMaterials.brushedSteel} dispose={null}>
          <boxGeometry args={[0.036, 0.17, 0.15]} />
        </mesh>
      ))}
      <mesh position={[0, 0.115, depth * 0.45]} rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.chrome} dispose={null}>
        <cylinderGeometry args={[0.008, 0.008, width - 0.08, 10]} />
      </mesh>
      {[-width * 0.46, 0, width * 0.46].map((x) => (
        <mesh key={x} position={[x, 0.065, depth * 0.45]} material={sharedMaterials.chrome} dispose={null}>
          <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
        </mesh>
      ))}
    </group>
  )
);

export const InteractiveReagentShelves3D: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [hoveredMeta, setHoveredMeta] = useState<ShelfItemMeta | null>(null);
  const inFlightChemId = useLab3DStore((s) => s.addingState?.chemId ?? null);
  const benchReagents = useLab3DStore((s) => s.benchReagents);
  const onBenchChemIds = useMemo(() => new Set(benchReagents.map((r) => r.chemId)), [benchReagents]);

  useEffect(() => {
    document.body.style.cursor = hoveredMeta ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredMeta]);

  const handleHoverChange = useCallback((meta: ShelfItemMeta | null) => {
    setHoveredMeta((curr) => {
      if (meta === null) return null;
      return curr?.chem.id === meta.chem.id ? curr : meta;
    });
  }, []);

  const handlePick = useCallback((meta: ShelfItemMeta) => {
    const store = useLab3DStore.getState();
    if (store.interactionMode === 'guided') {
      store.setInteractionMode('manual');
    }

    const chem = meta.chem;
    const isSolid = chem.state === 'solid';
    const isAlpotassium = chem.id === 'solid_na' || chem.id === 'na' || chem.id === 'k' || chem.id === 'li';
    store.placeReagentOnBench({
      chemId: chem.id,
      massGrams: isSolid ? (isAlpotassium ? 0.6 : 2.0) : undefined,
      solidForm: isSolid ? meta.defaultSolidForm : undefined,
      volumeMl: !isSolid ? (chem.category === 'indicator' ? 3 : 30) : undefined,
      molarity: chem.state === 'aqueous' ? 1.0 : undefined,
      sourceWorldPos: meta.worldPos,
      sourceRotY: meta.worldRotY,
    });
  }, []);

  return (
    <group>
      {/* 1. KỆ TƯỜNG CHÍNH PHÍA SAU */}
      <group position={SHELF_ORIGINS.back}>
        <ShelfPlank width={7.7} y={1.24} />
        <ShelfPlank width={7.7} y={1.98} />

        {/* Đèn hắt LED sáng dịu rọi rõ nhãn chai cả 2 tầng */}
        <mesh position={[0, 1.2, -0.06]}>
          <boxGeometry args={[7.2, 0.02, 0.04]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e2eef8" emissiveIntensity={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.94, -0.06]}>
          <boxGeometry args={[7.2, 0.02, 0.04]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e2eef8" emissiveIntensity={0.65} roughness={0.3} />
        </mesh>

        <ShelfSign label="ACID · BASE · CHỈ THỊ" accent="#ef4444" position={[-2.15, 1.24, 0.218]} width={1.55} />
        <ShelfSign label="DUNG MÔI & CHỈ THỊ" accent="#0ea5e9" position={[2.35, 1.24, 0.218]} width={1.45} />
        <ShelfSign label="MUỐI VÔ CƠ (SALTS)" accent="#3b82f6" position={[0, 1.98, 0.218]} width={1.55} />

        {SHELF_LAYOUT.backLower.map((meta) => (
          <InteractiveBottle
            key={meta.chem.id}
            meta={meta}
            isHiddenInFlight={inFlightChemId === meta.chem.id || onBenchChemIds.has(meta.chem.id)}
            onHoverChange={handleHoverChange}
            onPick={handlePick}
          />
        ))}
        {SHELF_LAYOUT.backUpper.map((meta) => (
          <InteractiveBottle
            key={meta.chem.id}
            meta={meta}
            isHiddenInFlight={inFlightChemId === meta.chem.id || onBenchChemIds.has(meta.chem.id)}
            onHoverChange={handleHoverChange}
            onPick={handlePick}
          />
        ))}
      </group>

      {/* 2. KỆ CÁNH TRÁI (Toàn bộ 18 lọ Kim loại & Chất rắn) */}
      <group position={SHELF_ORIGINS.left} rotation={[0, Math.PI / 2, 0]}>
        <ShelfPlank width={3.65} y={1.18} />
        <ShelfPlank width={3.65} y={1.9} />
        <ShelfSign label="KIM LOẠI & CHẤT RẮN" accent="#f59e0b" position={[0, 1.18, 0.218]} width={1.75} />

        {SHELF_LAYOUT.leftLower.map((meta) => (
          <InteractiveBottle
            key={meta.chem.id}
            meta={meta}
            isHiddenInFlight={inFlightChemId === meta.chem.id || onBenchChemIds.has(meta.chem.id)}
            onHoverChange={handleHoverChange}
            onPick={handlePick}
          />
        ))}
        {SHELF_LAYOUT.leftUpper.map((meta) => (
          <InteractiveBottle
            key={meta.chem.id}
            meta={meta}
            isHiddenInFlight={inFlightChemId === meta.chem.id || onBenchChemIds.has(meta.chem.id)}
            onHoverChange={handleHoverChange}
            onPick={handlePick}
          />
        ))}
      </group>

      {/* 3. KỆ CÁNH PHẢI (Toàn bộ 11 chai Hóa chất Hữu cơ) */}
      <group position={SHELF_ORIGINS.right} rotation={[0, -Math.PI / 2, 0]}>
        <ShelfPlank width={3.2} y={1.18} />
        <ShelfPlank width={3.2} y={1.9} />
        <ShelfSign label="HÓA CHẤT HỮU CƠ" accent="#10b981" position={[0, 1.18, 0.218]} width={1.55} />

        {SHELF_LAYOUT.rightLower.map((meta) => (
          <InteractiveBottle
            key={meta.chem.id}
            meta={meta}
            isHiddenInFlight={inFlightChemId === meta.chem.id || onBenchChemIds.has(meta.chem.id)}
            onHoverChange={handleHoverChange}
            onPick={handlePick}
          />
        ))}
        {SHELF_LAYOUT.rightUpper.map((meta) => (
          <InteractiveBottle
            key={meta.chem.id}
            meta={meta}
            isHiddenInFlight={inFlightChemId === meta.chem.id || onBenchChemIds.has(meta.chem.id)}
            onHoverChange={handleHoverChange}
            onPick={handlePick}
          />
        ))}
      </group>

      {/* Tooltip nổi độc lập ở tọa độ World */}
      <ShelfHoverTooltip meta={hoveredMeta} isEn={isEn} />
    </group>
  );
};
