// src/components/Lab3D/equipment/benchInteraction.ts
// Shared 3D raycasting, bench-plane projection & magnetic drop-zone detection for manual drag-and-drop
import * as THREE from 'three';
import type { LabVessel3D, VesselKind } from '../../../store/lab3DStore';
import { buildVessel } from './glassProfiles';
import { HOTPLATE_TOP } from './LabHardware';

export interface VesselDropAnchor {
  vessel: LabVessel3D;
  baseY: number;
  rimY: number;
  topWorldY: number;
  maxRadius: number;
  rimRadius: number;
}

interface CachedVesselMetrics {
  rimY: number;
  floorY: number;
  maxRadius: number;
  rimRadius: number;
  elevate: number;
}

const metricsCache = new Map<VesselKind, CachedVesselMetrics>();

export function getVesselMetrics(kind: VesselKind): CachedVesselMetrics {
  let cached = metricsCache.get(kind);
  if (!cached) {
    const built = buildVessel(kind, 16);
    cached = {
      rimY: built.rimY,
      floorY: built.floorY,
      maxRadius: built.maxRadius,
      rimRadius: built.rimRadius,
      elevate: built.profile.elevate,
    };
    built.shellGeometry.dispose();
    metricsCache.set(kind, cached);
  }
  return cached;
}

export function getVesselBaseY(vessel: LabVessel3D): number {
  const m = getVesselMetrics(vessel.kind);
  const isElevatedHardware = vessel.kind === 'burette' || vessel.kind === 'separatory_funnel';
  if (isElevatedHardware) return m.elevate;

  const isTube = vessel.kind === 'test_tube';
  const isRound = vessel.kind === 'round_flask';
  const useHotplate =
    vessel.heaterType === 'hotplate' ||
    (vessel.heaterType !== 'burner' &&
      vessel.contents.some((c) => c.chemId === 'cooking_oil' || c.chemId === 'ethanol' || c.chemId === 'ch3cooh'));

  if (vessel.isHeated) {
    return useHotplate ? HOTPLATE_TOP : isTube ? 0.68 : 0.635;
  }
  if (vessel.hasTripod) return 0.635;
  if (isTube) return 0.04;
  if (isRound) return 0.06;
  return 0;
}

export function getVesselDropAnchor(vessel: LabVessel3D): VesselDropAnchor {
  const m = getVesselMetrics(vessel.kind);
  const baseY = getVesselBaseY(vessel);
  return {
    vessel,
    baseY,
    rimY: m.rimY,
    topWorldY: baseY + m.rimY,
    maxRadius: m.maxRadius,
    rimRadius: m.rimRadius,
  };
}

const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

/** Compute Three.js ray & horizontal bench intersection (y = planeY) from pointer client coordinates */
export function raycastToBenchPlane(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  domElement: HTMLElement,
  planeY = 0,
  outHit = new THREE.Vector3(),
  outRay = new THREE.Ray()
): boolean {
  const rect = domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  _ndc.set(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -(((clientY - rect.top) / rect.height) * 2 - 1)
  );
  _raycaster.setFromCamera(_ndc, camera);
  outRay.copy(_raycaster.ray);
  _plane.constant = -planeY;
  const hit = _raycaster.ray.intersectPlane(_plane, outHit);
  return hit !== null;
}

/**
 * Find the best target vessel under the user's pointer ray OR bench-plane drag position.
 * Checking BOTH the 3D ray against each vessel's vertical column AND XZ bench proximity makes
 * dropping chemicals onto tall/elevated vessels (beakers on tripods, burettes, flasks) feel effortless.
 */
export function findBestTargetVessel(
  ray: THREE.Ray,
  dragWorldX: number,
  dragWorldZ: number,
  vessels: LabVessel3D[],
  excludeVesselId?: string
): VesselDropAnchor | null {
  let bestAnchor: VesselDropAnchor | null = null;
  let bestScore = Infinity;

  const ox = ray.origin.x;
  const oy = ray.origin.y;
  const oz = ray.origin.z;
  const dx = ray.direction.x;
  const dy = ray.direction.y;
  const dz = ray.direction.z;
  const horizLenSq = dx * dx + dz * dz;

  for (const vessel of vessels) {
    if (vessel.id === excludeVesselId) continue;
    const anchor = getVesselDropAnchor(vessel);
    const vx = vessel.position[0];
    const vz = vessel.position[2];

    // 1. Direct 3D ray-to-vessel-column test (great when dragging over mouth/body of tall or elevated glassware)
    if (horizLenSq > 1e-6) {
      const t = ((vx - ox) * dx + (vz - oz) * dz) / horizLenSq;
      if (t > 0.1) {
        const px = ox + t * dx;
        const py = oy + t * dy;
        const pz = oz + t * dz;
        const axisDist = Math.hypot(px - vx, pz - vz);
        const radiusThreshold = Math.max(0.42, anchor.maxRadius + 0.18);
        if (
          axisDist <= radiusThreshold &&
          py >= anchor.baseY - 0.18 &&
          py <= anchor.topWorldY + 0.48
        ) {
          const score = axisDist * 0.85;
          if (score < bestScore) {
            bestScore = score;
            bestAnchor = anchor;
          }
        }
      }
    }

    // 2. Horizontal XZ bench proximity test
    const xzDist = Math.hypot(dragWorldX - vx, dragWorldZ - vz);
    const xzThreshold = Math.max(0.52, anchor.maxRadius + 0.24);
    if (xzDist <= xzThreshold && xzDist < bestScore) {
      bestScore = xzDist;
      bestAnchor = anchor;
    }
  }

  return bestAnchor;
}

export function clampBenchXZ(x: number, z: number): [number, number] {
  return [
    THREE.MathUtils.clamp(x, -2.85, 2.85),
    THREE.MathUtils.clamp(z, -1.18, 1.48),
  ];
}
