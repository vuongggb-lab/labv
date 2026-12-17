// src/components/Lab3D/equipment/BenchReagentMesh3D.tsx
// Chai / lọ hóa chất đặt trực tiếp trên bàn thí nghiệm 3D trong chế độ Tự thao tác:
// - Bước 1: Nhấp vào chai để mở nắp (nắp tự vặn mở & đặt gọn cạnh chai trên mặt bàn!)
// - Bước 2: Giữ & kéo chai mượt 60 FPS trên mặt bàn (tự động khóa OrbitControls, không xoay camera)
// - Bước 3: Đưa chai lên miệng bất kỳ dụng cụ nào -> chai tự nâng & nghiêng sẵn sàng + hiện vòng đích phát sáng -> thả để rót / nhỏ giọt / thả rắn!
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BenchReagent3D, useLab3DStore } from '../../../store/lab3DStore';
import {
  getOrCreateReagentMeta,
  ReagentCapMesh3D,
  ReagentContainer3D,
} from '../environment/shelfLayout';
import {
  clampBenchXZ,
  findBestTargetVessel,
  raycastToBenchPlane,
  VesselDropAnchor,
} from './benchInteraction';

const BOTTLE_BENCH_SCALE = 1.16;

const hitCylinderGeo = new THREE.CylinderGeometry(0.155, 0.155, 0.62, 12);
const invisibleMat = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
});
const baseRingGeo = new THREE.RingGeometry(0.125, 0.162, 32);
const shadowDiscGeo = new THREE.CircleGeometry(0.145, 24);

interface BenchReagentMesh3DProps {
  reagent: BenchReagent3D;
  isSelected: boolean;
  isDispensing: boolean;
  isEn: boolean;
  onDragLockChange: (locked: boolean) => void;
}

export const BenchReagentMesh3D: React.FC<BenchReagentMesh3DProps> = React.memo(
  ({ reagent, isSelected, isDispensing, isEn, onDragLockChange }) => {
    const { camera, gl } = useThree();
    const meta = useMemo(() => getOrCreateReagentMeta(reagent.chemId), [reagent.chemId]);

    const bottleGroupRef = useRef<THREE.Group>(null);
    const capGroupRef = useRef<THREE.Group>(null);
    const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
    const guideBeamRef = useRef<THREE.Mesh>(null);
    const shadowDiscRef = useRef<THREE.Mesh>(null);

    const [isHovered, setIsHovered] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [hoveredAnchor, setHoveredAnchor] = useState<VesselDropAnchor | null>(null);

    // Refs for zero-re-render 60fps animation & drag state
    const draggingRef = useRef(false);
    const dragWorldPosRef = useRef(new THREE.Vector3(reagent.position[0], 0, reagent.position[2]));
    const currentPosRef = useRef(new THREE.Vector3(reagent.position[0], 0, reagent.position[2]));
    const hoveredAnchorRef = useRef<VesselDropAnchor | null>(null);
    const capOpenProgressRef = useRef(reagent.isUncapped ? 1 : 0);
    const hoverProgressRef = useRef(0);
    const prevSpawnedAtRef = useRef(reagent.spawnedAt);
    const entranceStartRef = useRef(reagent.spawnedAt);
    const entranceFromRef = useRef<[number, number, number]>(
      reagent.sourceWorldPos || [reagent.position[0], 0.55, reagent.position[2] - 0.4]
    );
    const entranceFromRotYRef = useRef(reagent.sourceRotY ?? 0);
    const isReBounceRef = useRef(false);
    const activeDragCleanupRef = useRef<(() => void) | null>(null);

    // Guarantee window drag listeners and OrbitControls lock are cleaned up if unmounted mid-drag
    useEffect(() => {
      return () => {
        activeDragCleanupRef.current?.();
      };
    }, []);

    // Re-trigger subtle bounce if user updates dose of an already-placed bottle
    useEffect(() => {
      if (reagent.spawnedAt !== prevSpawnedAtRef.current) {
        prevSpawnedAtRef.current = reagent.spawnedAt;
        entranceStartRef.current = reagent.spawnedAt;
        isReBounceRef.current = true;
      }
    }, [reagent.spawnedAt]);

    // Keep drag resting anchor synced when store updates position
    useEffect(() => {
      if (!draggingRef.current) {
        dragWorldPosRef.current.set(reagent.position[0], 0, reagent.position[2]);
      }
    }, [reagent.position[0], reagent.position[2]]);

    // Update cursor state cleanly
    useEffect(() => {
      if (isDragging) {
        document.body.style.cursor = 'grabbing';
      } else if (isHovered && !isDispensing) {
        document.body.style.cursor = reagent.isUncapped ? 'grab' : 'pointer';
      } else {
        document.body.style.cursor = '';
      }
      return () => {
        document.body.style.cursor = '';
      };
    }, [isDragging, isHovered, isDispensing, reagent.isUncapped]);

    // Cap closed & open rest coordinates in local bench coordinates (scaled by BOTTLE_BENCH_SCALE)
    const capAnchors = useMemo(() => {
      const s = BOTTLE_BENCH_SCALE;
      if (meta.containerKind === 'solid_jar') {
        return {
          closedPos: new THREE.Vector3(0, 0.296 * s, 0),
          openPos: new THREE.Vector3(0.245, 0.032, 0.09),
          openRot: new THREE.Euler(Math.PI, 0, 0),
        };
      }
      if (meta.containerKind === 'dropper_bottle') {
        return {
          closedPos: new THREE.Vector3(0, 0.285 * s, 0),
          openPos: new THREE.Vector3(0.21, 0.038, 0.09),
          openRot: new THREE.Euler(0, 0.3, Math.PI / 2 - 0.14),
        };
      }
      return {
        closedPos: new THREE.Vector3(0, 0.46 * s, 0),
        openPos: new THREE.Vector3(0.22, 0.033, 0.09),
        openRot: new THREE.Euler(Math.PI, 0, 0),
      };
    }, [meta.containerKind]);

    // Handle pointerdown -> either click (uncap/select) or smooth 3D drag-and-drop!
    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
      if (isDispensing) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();

      const dom = gl.domElement;
      const startClientX = e.clientX;
      const startClientY = e.clientY;
      const hitTmp = new THREE.Vector3();
      const rayTmp = new THREE.Ray();

      // Compute grab offset on y=0 plane so the bottle never jumps under cursor
      let offsetX = 0;
      let offsetZ = 0;
      if (raycastToBenchPlane(startClientX, startClientY, camera, dom, 0, hitTmp, rayTmp)) {
        offsetX = reagent.position[0] - hitTmp.x;
        offsetZ = reagent.position[2] - hitTmp.z;
      }

      let hasDragged = false;
      let lastReportedTargetId: string | null = null;
      draggingRef.current = true;
      onDragLockChange(true);

      const onPointerMove = (ev: PointerEvent) => {
        const distPx = Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY);
        if (!hasDragged && distPx > 6) {
          hasDragged = true;
          setIsDragging(true);
          useLab3DStore.getState().selectBenchReagent(reagent.id);
          useLab3DStore.getState().setActiveDrag({
            kind: 'reagent',
            id: reagent.id,
            hoveredTargetVesselId: null,
            requiresUncap: !reagent.isUncapped,
          });
        }
        if (!hasDragged) return;

        const hitPlane = raycastToBenchPlane(ev.clientX, ev.clientY, camera, dom, 0, hitTmp, rayTmp);
        if (hitPlane && hitTmp.z > -3.5 && hitTmp.z < 4.5 && Math.abs(hitTmp.x) < 6) {
          const [cx, cz] = clampBenchXZ(hitTmp.x + offsetX, hitTmp.z + offsetZ);
          dragWorldPosRef.current.set(cx, 0, cz);
        }

        const store = useLab3DStore.getState();
        const anchor = findBestTargetVessel(
          rayTmp,
          dragWorldPosRef.current.x,
          dragWorldPosRef.current.z,
          store.vessels
        );
        hoveredAnchorRef.current = anchor;

        const nextTargetId = anchor?.vessel.id ?? null;
        if (nextTargetId !== lastReportedTargetId) {
          lastReportedTargetId = nextTargetId;
          setHoveredAnchor(anchor);
          store.setActiveDrag({
            kind: 'reagent',
            id: reagent.id,
            hoveredTargetVesselId: nextTargetId,
            requiresUncap: !reagent.isUncapped,
          });
        }
      };

      const cleanupListeners = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', finishInteraction);
        window.removeEventListener('pointercancel', finishInteraction);
        activeDragCleanupRef.current = null;
      };

      const finishInteraction = () => {
        cleanupListeners();

        draggingRef.current = false;
        setIsDragging(false);

        const store = useLab3DStore.getState();
        const droppedAnchor = hoveredAnchorRef.current;
        hoveredAnchorRef.current = null;
        setHoveredAnchor(null);
        store.setActiveDrag(null);

        // Unlock OrbitControls on next animation tick so OrbitControls processes pointerup cleanly first
        requestAnimationFrame(() => onDragLockChange(false));

        if (!hasDragged) {
          // Click / tap: Step 1 -> Uncap if capped, or select if already uncapped!
          if (!reagent.isUncapped) {
            store.toggleReagentCap(reagent.id);
          } else {
            store.selectBenchReagent(reagent.id);
          }
          return;
        }

        if (droppedAnchor) {
          // Dropped over a vessel -> dispense (or remind to uncap if still closed!)
          const dropWorldPos: [number, number, number] = [
            currentPosRef.current.x,
            currentPosRef.current.y,
            currentPosRef.current.z,
          ];
          dragWorldPosRef.current.set(reagent.position[0], 0, reagent.position[2]);
          store.dispenseBenchReagentToVessel(reagent.id, droppedAnchor.vessel.id, dropWorldPos);
        } else {
          // Dropped on empty bench -> reposition neatly on bench!
          store.moveBenchReagent(reagent.id, [
            dragWorldPosRef.current.x,
            0,
            dragWorldPosRef.current.z,
          ]);
        }
      };

      activeDragCleanupRef.current = () => {
        cleanupListeners();
        draggingRef.current = false;
        hoveredAnchorRef.current = null;
        useLab3DStore.getState().setActiveDrag(null);
        onDragLockChange(false);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', finishInteraction);
      window.addEventListener('pointercancel', finishInteraction);
    };

    const tmpTargetPos = useMemo(() => new THREE.Vector3(), []);

    useFrame(({ clock }, delta) => {
      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, delta);

      // Smooth hover scalar
      const hoverTarget = isHovered && !isDragging && !isDispensing ? 1 : 0;
      hoverProgressRef.current = THREE.MathUtils.lerp(hoverProgressRef.current, hoverTarget, Math.min(1, dt * 14));

      // Smooth cap open/close progress
      const capTarget = reagent.isUncapped ? 1 : 0;
      capOpenProgressRef.current = THREE.MathUtils.lerp(capOpenProgressRef.current, capTarget, Math.min(1, dt * 10));
      const cp = capOpenProgressRef.current;

      // Compute target position & orientation for bottle body
      let targetRotY = 0;
      let targetRotZ = 0;
      let targetScale = 1;

      const sinceSpawn = (performance.now() - entranceStartRef.current) / 480;
      if (!draggingRef.current && sinceSpawn >= 0 && sinceSpawn < 1) {
        const s = THREE.MathUtils.smoothstep(sinceSpawn, 0, 1);
        if (isReBounceRef.current) {
          const bounceY = Math.sin(s * Math.PI) * 0.12;
          tmpTargetPos.set(reagent.position[0], bounceY, reagent.position[2]);
          targetScale = 1 + Math.sin(s * Math.PI) * 0.08;
        } else {
          const from = entranceFromRef.current;
          const arcY = Math.sin(s * Math.PI) * 0.36;
          tmpTargetPos.set(
            THREE.MathUtils.lerp(from[0], reagent.position[0], s),
            THREE.MathUtils.lerp(from[1], 0, s) + arcY,
            THREE.MathUtils.lerp(from[2], reagent.position[2], s)
          );
          targetRotY = THREE.MathUtils.lerp(entranceFromRotYRef.current, 0, s);
        }
        currentPosRef.current.copy(tmpTargetPos);
      } else if (draggingRef.current && hoveredAnchorRef.current) {
        const anchor = hoveredAnchorRef.current;
        const vx = anchor.vessel.position[0];
        const vz = anchor.vessel.position[2];
        const hoverY = anchor.topWorldY + (reagent.isUncapped ? 0.22 : 0.16);
        const sideOffset = meta.containerKind === 'solid_jar' ? 0.38 : 0.34;
        tmpTargetPos.set(vx + sideOffset, hoverY, vz + 0.04);
        currentPosRef.current.lerp(tmpTargetPos, Math.min(1, dt * 16));
        targetRotZ = reagent.isUncapped
          ? meta.containerKind === 'reagent_bottle'
            ? 0.46
            : 0.22
          : Math.sin(t * 24) * 0.07; // Subtle shake when capped!
        targetScale = 1.04;
      } else if (draggingRef.current) {
        tmpTargetPos.set(dragWorldPosRef.current.x, 0.16, dragWorldPosRef.current.z);
        currentPosRef.current.lerp(tmpTargetPos, Math.min(1, dt * 22));
        targetScale = 1.05;
      } else {
        tmpTargetPos.set(
          reagent.position[0],
          hoverProgressRef.current * 0.032,
          reagent.position[2]
        );
        currentPosRef.current.lerp(tmpTargetPos, Math.min(1, dt * 14));
        // Xoay nhẹ mặt nhãn hướng tâm vào mắt người dùng ngồi giữa bàn để không bị nhìn sượt cạnh chai
        targetRotY = THREE.MathUtils.clamp(-reagent.position[0] * 0.36, -0.46, 0.46);
        targetScale = 1 + hoverProgressRef.current * 0.05;
      }

      if (bottleGroupRef.current) {
        bottleGroupRef.current.position.copy(currentPosRef.current);
        bottleGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          bottleGroupRef.current.rotation.y,
          targetRotY,
          Math.min(1, dt * 14)
        );
        bottleGroupRef.current.rotation.z = THREE.MathUtils.lerp(
          bottleGroupRef.current.rotation.z,
          targetRotZ,
          Math.min(1, dt * 14)
        );
        bottleGroupRef.current.scale.setScalar(targetScale);
      }

      // Animate separate cap:
      // - Closed: stays attached to bottle top (follows bottle even if dragged while closed!)
      // - Open: lifts off in a graceful arc & sits upside-down neatly on the bench beside the bottle's slot!
      if (capGroupRef.current) {
        const bz = bottleGroupRef.current?.rotation.z || 0;
        const capH = capAnchors.closedPos.y;
        const closedWorldX = currentPosRef.current.x - Math.sin(bz) * capH + capAnchors.closedPos.x;
        const closedWorldY = currentPosRef.current.y + Math.cos(bz) * capH;
        const closedWorldZ = currentPosRef.current.z + capAnchors.closedPos.z;

        const openWorldX = reagent.position[0] + capAnchors.openPos.x;
        const openWorldY = capAnchors.openPos.y;
        const openWorldZ = reagent.position[2] + capAnchors.openPos.z;

        const liftArc = Math.sin(cp * Math.PI) * 0.22;
        capGroupRef.current.position.set(
          THREE.MathUtils.lerp(closedWorldX, openWorldX, cp),
          THREE.MathUtils.lerp(closedWorldY, openWorldY, cp) + liftArc,
          THREE.MathUtils.lerp(closedWorldZ, openWorldZ, cp)
        );
        capGroupRef.current.rotation.set(
          THREE.MathUtils.lerp(0, capAnchors.openRot.x, cp),
          THREE.MathUtils.lerp(0, capAnchors.openRot.y, cp),
          THREE.MathUtils.lerp(bottleGroupRef.current?.rotation.z || 0, capAnchors.openRot.z, cp)
        );
      }

      // Aiming drop-beam when dragging an uncapped bottle over a vessel
      if (guideBeamRef.current) {
        const showBeam = draggingRef.current && Boolean(hoveredAnchorRef.current) && reagent.isUncapped;
        guideBeamRef.current.visible = showBeam;
        if (showBeam && hoveredAnchorRef.current) {
          const anchor = hoveredAnchorRef.current;
          const beamTop = currentPosRef.current.y + 0.16;
          const beamBot = anchor.topWorldY - 0.04;
          const len = Math.max(0.12, beamTop - beamBot);
          guideBeamRef.current.position.set(
            anchor.vessel.position[0],
            beamBot + len * 0.5,
            anchor.vessel.position[2]
          );
          guideBeamRef.current.scale.set(1, len, 1);
        }
      }

      // Shadow / landing indicator ring under dragged bottle
      if (shadowDiscRef.current) {
        shadowDiscRef.current.visible = draggingRef.current && !hoveredAnchorRef.current;
        if (shadowDiscRef.current.visible) {
          shadowDiscRef.current.position.set(currentPosRef.current.x, 0.006, currentPosRef.current.z);
        }
      }

      // Base status ring pulse
      if (ringMatRef.current) {
        const pulse = 0.55 + Math.sin(t * 4.5) * 0.25;
        ringMatRef.current.opacity = isDragging
          ? 0.25
          : isSelected
          ? 0.85 * pulse
          : isHovered
          ? 0.8
          : reagent.isUncapped
          ? 0.42
          : 0.22;
      }
    });

    const isSolid = Boolean(reagent.massGrams && reagent.massGrams > 0);
    const doseLabel = isSolid
      ? `${reagent.massGrams}g${reagent.solidForm ? ` · ${reagent.solidForm}` : ''}`
      : `${reagent.volumeMl ?? 30} mL${reagent.molarity ? ` · ${reagent.molarity}M` : ''}`;

    const actionVerbVi = isSolid
      ? reagent.solidForm === 'bột'
        ? 'xúc'
        : 'thả'
      : meta.containerKind === 'dropper_bottle' || (reagent.volumeMl ?? 30) <= 10
      ? 'nhỏ'
      : 'rót';
    const actionVerbEn = isSolid
      ? 'add'
      : meta.containerKind === 'dropper_bottle' || (reagent.volumeMl ?? 30) <= 10
      ? 'drop'
      : 'pour';

    const ringColor = reagent.isUncapped ? '#10b981' : isSelected ? '#f59e0b' : '#22d3ee';
    const labelOffsetY =
      meta.containerKind === 'solid_jar'
        ? 0.48
        : meta.containerKind === 'dropper_bottle'
        ? 0.52
        : 0.64;

    return (
      <group>
        {/* Vòng trạng thái định vị dưới chân chai tại vị trí trên bàn */}
        <mesh
          position={[reagent.position[0], 0.005, reagent.position[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          geometry={baseRingGeo}
          dispose={null}
          visible={!isDispensing}
          userData={{ noAO: true }}
        >
          <meshBasicMaterial
            ref={ringMatRef}
            color={ringColor}
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Bóng chiếu vị trí đặt chai khi đang kéo tự do trên bàn */}
        <mesh
          ref={shadowDiscRef}
          rotation={[-Math.PI / 2, 0, 0]}
          geometry={shadowDiscGeo}
          dispose={null}
          visible={false}
          userData={{ noAO: true }}
        >
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.28} depthWrite={false} />
        </mesh>

        {/* Tia dẫn hướng thẳng vào tâm miệng bình khi kéo chai mở nắp lên trên bình */}
        <mesh ref={guideBeamRef} visible={false} renderOrder={14} userData={{ noAO: true }}>
          <cylinderGeometry args={[0.014, 0.022, 1, 12]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.55} depthWrite={false} />
        </mesh>

        {/* Nắp chai/lọ tách rời (nằm gọn cạnh chai trên bàn khi đã mở nắp — nhấp vào nắp để đậy lại!) */}
        <group
          ref={capGroupRef}
          position={[
            reagent.position[0] + (reagent.isUncapped ? capAnchors.openPos.x : capAnchors.closedPos.x),
            reagent.isUncapped ? capAnchors.openPos.y : capAnchors.closedPos.y,
            reagent.position[2] + (reagent.isUncapped ? capAnchors.openPos.z : capAnchors.closedPos.z),
          ]}
          scale={BOTTLE_BENCH_SCALE}
          visible={!isDispensing || reagent.isUncapped}
          onClick={(e) => {
            if (isDispensing || !reagent.isUncapped) return;
            e.stopPropagation();
            useLab3DStore.getState().toggleReagentCap(reagent.id);
          }}
        >
          <ReagentCapMesh3D meta={meta} />
        </group>

        {/* Thân chai / lọ hóa chất tương tác (ẩn mượt khi ChemicalDeliveryAnim3D đang thực hiện rót!) */}
        <group ref={bottleGroupRef} position={reagent.position} visible={!isDispensing}>
          {/* Vùng chạm & kéo rộng rãi chống trượt tay trên cả chuột lẫn cảm ứng */}
          <mesh
            position={[0, 0.3, 0]}
            geometry={hitCylinderGeo}
            material={invisibleMat}
            dispose={null}
            onPointerOver={(e) => {
              e.stopPropagation();
              setIsHovered(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setIsHovered(false);
            }}
            onPointerDown={handlePointerDown}
          />

          {/* Model chai / lọ 3D PBR siêu nét (không gắn nắp cố định vì đã có nắp rời hoạt họa ở trên) */}
          <ReagentContainer3D
            meta={meta}
            capRemoved
            solidFormOverride={reagent.solidForm}
            scale={BOTTLE_BENCH_SCALE}
          />

          {/* Nhãn nổi siêu gọn + hướng dẫn từng bước trực quan (ẩn sạch khi đang thực hiện rót) */}
          {!isDispensing && (
          <Html position={[0, labelOffsetY, 0]} center zIndexRange={[25, 0]}>
            {isDragging && hoveredAnchor ? (
              <div
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap shadow-2xl border backdrop-blur-md pointer-events-none ${
                  reagent.isUncapped
                    ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                    : 'bg-amber-950/95 border-amber-400 text-amber-100'
                }`}
              >
                {reagent.isUncapped ? (
                  isEn ? (
                    <>✨ Release to {actionVerbEn} {doseLabel} {meta.chem.formula} → {hoveredAnchor.vessel.label.split('(')[0].trim()}</>
                  ) : (
                    <>✨ Thả để {actionVerbVi} {doseLabel} {meta.chem.formula} → {hoveredAnchor.vessel.label.split('(')[0].trim()}</>
                  )
                ) : isEn ? (
                  <>🔒 Uncap {meta.chem.formula} first! (Click bottle)</>
                ) : (
                  <>🔒 Mở nắp chai {meta.chem.formula} trước khi rót!</>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-0.5 pointer-events-none select-none">
                <div
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-black whitespace-nowrap border shadow-lg backdrop-blur-md flex items-center space-x-1.5 transition-all ${
                    isSelected
                      ? reagent.isUncapped
                        ? 'bg-emerald-950/95 text-emerald-100 border-emerald-400'
                        : 'bg-amber-950/95 text-amber-100 border-amber-400'
                      : 'bg-slate-950/90 text-white border-cyan-400/45'
                  }`}
                >
                  <span>{reagent.isUncapped ? '🔓' : '🔒'}</span>
                  <span className="font-mono tracking-tight">{meta.chem.formula}</span>
                  <span className="text-cyan-200 font-bold">· {doseLabel}</span>
                </div>
                {(isSelected || isHovered) && !isDragging && (
                  <div
                    className={`px-2 py-0.5 rounded-md text-[9.5px] font-bold whitespace-nowrap shadow backdrop-blur-sm ${
                      reagent.isUncapped
                        ? 'bg-emerald-500/90 text-slate-950'
                        : 'bg-amber-400/95 text-slate-950'
                    }`}
                  >
                    {reagent.isUncapped
                      ? isEn
                        ? '✋ Drag & drop over vessel'
                        : '✋ Kéo thả lên miệng bình'
                      : isEn
                      ? '👆 Click to uncap'
                      : '👆 Nhấp để mở nắp'}
                  </div>
                )}
              </div>
            )}
          </Html>
          )}
        </group>
      </group>
    );
  }
);
