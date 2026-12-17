// src/components/Lab3D/equipment/glassProfiles.ts
// Biên dạng tiện (lathe) chuẩn hình học thực tế cho từng dụng cụ thủy tinh:
// thành kính có độ dày thật, đáy dày, miệng loe, cổ bình — và tính mực chất lỏng theo THỂ TÍCH thật (tích phân πr²dy)
import * as THREE from 'three';
import type { VesselKind } from '../../../store/lab3DStore';

export type Pt = [number, number];

export interface DecalSpec {
  y0: number;
  y1: number;
  r0: number;
  r1: number;
  maxVolume: number;
  divisions: number;
  reversed?: boolean;
}

export interface VesselProfile {
  kind: VesselKind;
  /** Đường thành TRONG từ trục đáy → miệng (toạ độ chưa dịch) */
  inner: Pt[];
  wall: number;
  /** Vật liệu: thủy tinh borosilicate hay sứ tráng men */
  material: 'glass' | 'porcelain';
  /** Độ cao mực chất lỏng (toạ độ inner) ứng với dung tích danh định */
  capacityY: number;
  /** Nâng dụng cụ lên khỏi mặt bàn (buret, phễu chiết gắn giá) */
  elevate: number;
  roundBottom: boolean;
  decal?: DecalSpec;
  /** Vạch định mức (bình định mức) */
  calibrationMarkY?: number;
}

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n: number): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
};

function lip(pts: Pt[], flare = 0.018): Pt[] {
  const [x, y] = pts[pts.length - 1];
  return [...pts, [x + flare * 0.4, y + 0.012], [x + flare, y + 0.022]];
}

export function getVesselProfile(kind: VesselKind): VesselProfile {
  switch (kind) {
    case 'erlenmeyer': {
      const R = 0.44;
      const neck = 0.13;
      const inner: Pt[] = [[0, 0], ...arc(R - 0.05, 0.05, 0.05, -Math.PI / 2, 0.15, 6).slice(0), [neck + 0.02, 0.8], [neck, 0.86], [neck, 1.1]];
      return {
        kind,
        inner: lip(inner, 0.02),
        wall: 0.014,
        material: 'glass',
        capacityY: 0.62,
        elevate: 0,
        roundBottom: false,
        decal: { y0: 0.12, y1: 0.55, r0: R - 0.02, r1: R - 0.02 - (0.43 / 0.75) * (R - neck - 0.02), maxVolume: 250, divisions: 5 },
      };
    }
    case 'test_tube': {
      const r = 0.13;
      const inner: Pt[] = [...arc(0, r, r, -Math.PI / 2, 0, 10), [r, 1.35]];
      return { kind, inner: lip(inner, 0.016), wall: 0.012, material: 'glass', capacityY: 1.1, elevate: 0, roundBottom: true };
    }
    case 'graduated_cylinder': {
      const r = 0.16;
      const inner: Pt[] = [[0, 0.06], [r - 0.015, 0.06], [r, 0.075], [r, 1.5]];
      return {
        kind,
        inner: lip(inner, 0.03),
        wall: 0.012,
        material: 'glass',
        capacityY: 1.32,
        elevate: 0,
        roundBottom: false,
        decal: { y0: 0.12, y1: 1.32, r0: r + 0.016, r1: r + 0.016, maxVolume: 100, divisions: 10 },
      };
    }
    case 'volumetric_flask': {
      const R = 0.38;
      const cy = 0.36;
      const neck = 0.062;
      const yNeck = cy + Math.sqrt(R * R - neck * neck);
      const a0 = -Math.asin(cy / R);
      const a1 = Math.asin((yNeck - cy) / R);
      const bulb = arc(0, cy, R, a0, a1, 18);
      const inner: Pt[] = [[0, 0], ...bulb, [neck, yNeck + 0.04], [neck, 1.48]];
      return {
        kind,
        inner: lip(inner, 0.02),
        wall: 0.013,
        material: 'glass',
        capacityY: 1.16,
        elevate: 0,
        roundBottom: false,
        calibrationMarkY: 1.16,
      };
    }
    case 'round_flask': {
      const R = 0.4;
      const cy = 0.4;
      const neck = 0.085;
      const yNeck = cy + Math.sqrt(R * R - neck * neck);
      const a1 = Math.asin((yNeck - cy) / R);
      const inner: Pt[] = [...arc(0, cy, R, -Math.PI / 2, a1, 22), [neck, yNeck + 0.03], [neck, 1.25]];
      return { kind, inner: lip(inner, 0.022), wall: 0.013, material: 'glass', capacityY: 0.86, elevate: 0.06, roundBottom: true };
    }
    case 'watch_glass': {
      // Chén sứ / bát nung tráng men
      const pts: Pt[] = [];
      const R = 0.42;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = 0.05 + t * 0.27;
        const k = (0.32 - y) / 0.27;
        pts.push([R * Math.sqrt(Math.max(0, 1 - k * k)), y]);
      }
      pts[0] = [0, 0.05];
      return { kind, inner: lip(pts, 0.03), wall: 0.03, material: 'porcelain', capacityY: 0.28, elevate: 0, roundBottom: false };
    }
    case 'burette': {
      const r = 0.042;
      const inner: Pt[] = [[0, 0], [0.012, 0], [r, 0.14], [r, 2.05]];
      return {
        kind,
        inner: lip(inner, 0.01),
        wall: 0.01,
        material: 'glass',
        capacityY: 1.92,
        elevate: 0.62,
        roundBottom: false,
        decal: { y0: 0.24, y1: 1.92, r0: r + 0.012, r1: r + 0.012, maxVolume: 50, divisions: 10, reversed: true },
      };
    }
    case 'separatory_funnel': {
      const inner: Pt[] = [[0, 0], [0.014, 0], [0.03, 0.06]];
      for (let i = 1; i <= 10; i++) {
        const t = i / 10;
        inner.push([0.03 + (0.29 - 0.03) * Math.pow(t, 0.8), 0.06 + t * 0.5]);
      }
      const top = arc(0, 0.56, 0.29, 0, Math.PI / 2 - 0.24, 10).map(([x, y]) => [x, y] as Pt);
      inner.push(...top.slice(1), [0.066, 0.9], [0.066, 1.02]);
      return { kind, inner: lip(inner, 0.016), wall: 0.012, material: 'glass', capacityY: 0.7, elevate: 0.72, roundBottom: false };
    }
    case 'crystallizing_dish': {
      const R = 0.5;
      const inner: Pt[] = [[0, 0], [R - 0.03, 0], [R, 0.03], [R, 0.32]];
      return { kind, inner: lip(inner, 0.012), wall: 0.012, material: 'glass', capacityY: 0.26, elevate: 0, roundBottom: false };
    }
    case 'beaker':
    default: {
      const R = 0.36;
      const inner: Pt[] = [[0, 0], ...arc(R - 0.035, 0.035, 0.035, -Math.PI / 2, 0, 6), [R, 1.1]];
      return {
        kind: 'beaker',
        inner: lip(inner, 0.028),
        wall: 0.013,
        material: 'glass',
        capacityY: 0.9,
        elevate: 0,
        roundBottom: false,
        decal: { y0: 0.14, y1: 0.9, r0: R + 0.016, r1: R + 0.016, maxVolume: 250, divisions: 5 },
      };
    }
  }
}

/** Offset polyline theo pháp tuyến ra ngoài (miter trung bình) */
function offsetPolyline(pts: Pt[], d: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    // pháp tuyến bên phải (hướng ra ngoài lòng bình)
    const nx = ty;
    const ny = -tx;
    out.push([p[0] + nx * d, p[1] + ny * d]);
  }
  out[0] = [0, out[0][1]];
  return out;
}

export interface BuiltVessel {
  profile: VesselProfile;
  shellGeometry: THREE.LatheGeometry;
  /** dịch chuyển dọc để đáy ngoài chạm y=0 */
  shift: number;
  floorY: number;
  rimY: number;
  rimRadius: number;
  innerPts: Pt[]; // đã dịch
  radiusAt: (y: number) => number;
  levelForFill: (fill: number) => number;
  maxRadius: number;
}

const builtCache = new Map<string, BuiltVessel>();

export function buildVessel(kind: VesselKind, segments = 64): BuiltVessel {
  const key = `${kind}_${segments}`;
  const cached = builtCache.get(key);
  if (cached) return cached;

  const profile = getVesselProfile(kind);
  const inner = profile.inner;
  const outer = offsetPolyline(inner, profile.wall);
  const minY = Math.min(...outer.map((p) => p[1]));
  const shift = -minY;

  const innerS: Pt[] = inner.map(([x, y]) => [x, y + shift]);
  const outerS: Pt[] = outer.map(([x, y]) => [x, y + shift]);

  // Khép kín biên dạng: ngoài (đáy→miệng) → mép miệng bo tròn → trong (miệng→đáy)
  const topOuter = outerS[outerS.length - 1];
  const topInner = innerS[innerS.length - 1];
  const rimMid: Pt = [(topOuter[0] + topInner[0]) / 2, Math.max(topOuter[1], topInner[1]) + profile.wall * 0.5];
  const path: Pt[] = [...outerS, rimMid, ...innerS.slice().reverse()];
  const vecs = path.map(([x, y]) => new THREE.Vector2(Math.max(0, x), y));
  const shellGeometry = new THREE.LatheGeometry(vecs, segments);

  // Hàm bán kính trong theo độ cao
  const wallPts = innerS.filter((p, i) => i === 0 || p[1] > innerS[i - 1][1] + 1e-6 || i === innerS.length - 1);
  const radiusAt = (y: number): number => {
    if (y <= innerS[0][1]) return innerS[0][0];
    for (let i = 1; i < innerS.length; i++) {
      const [x0, y0] = innerS[i - 1];
      const [x1, y1] = innerS[i];
      if (y >= y0 && y <= y1 && y1 > y0) {
        const t = (y - y0) / (y1 - y0);
        return x0 + (x1 - x0) * t;
      }
    }
    return innerS[innerS.length - 1][0];
  };

  // Bảng thể tích tích lũy để tra mực chất lỏng từ % thể tích
  const floorY = innerS[0][1];
  const rimY = topInner[1];
  const N = 220;
  const ys: number[] = [];
  const vols: number[] = [];
  let acc = 0;
  for (let i = 0; i <= N; i++) {
    const y = floorY + ((rimY - floorY) * i) / N;
    if (i > 0) {
      const r = radiusAt(y - (rimY - floorY) / N / 2);
      acc += Math.PI * r * r * ((rimY - floorY) / N);
    }
    ys.push(y);
    vols.push(acc);
  }
  const capY = profile.capacityY + shift;
  const capIdx = Math.min(N, Math.max(1, Math.round(((capY - floorY) / (rimY - floorY)) * N)));
  const capVol = vols[capIdx];
  const levelForFill = (fill: number): number => {
    const target = THREE.MathUtils.clamp(fill, 0, 1.08) * capVol;
    for (let i = 1; i <= N; i++) {
      if (vols[i] >= target) {
        const t = (target - vols[i - 1]) / Math.max(1e-9, vols[i] - vols[i - 1]);
        return ys[i - 1] + (ys[i] - ys[i - 1]) * t;
      }
    }
    return rimY - 0.02;
  };

  const built: BuiltVessel = {
    profile,
    shellGeometry,
    shift,
    floorY,
    rimY,
    rimRadius: topOuter[0],
    innerPts: wallPts.length ? innerS : innerS,
    radiusAt,
    levelForFill,
    maxRadius: Math.max(...outerS.map((p) => p[0])),
  };
  builtCache.set(key, built);
  return built;
}

export interface CalibratedTick {
  ml: number;
  /** Vị trí chuẩn hóa [0..1] tính từ đáy decal (0) lên đỉnh decal (1) */
  normY: number;
  major: boolean;
  label?: string;
}

export interface CalibratedDecalGeometry {
  y0: number;
  y1: number;
  r0: number;
  r1: number;
  maxVolume: number;
  reversed: boolean;
  ticks: CalibratedTick[];
}

/** Tính vị trí vạch chia chính xác tuyệt đối 1:1 theo cùng hàm tích phân thể tích built.levelForFill */
export function computeCalibratedDecal(built: BuiltVessel): CalibratedDecalGeometry | null {
  const decal = built.profile.decal;
  if (!decal) return null;

  const { maxVolume, divisions, reversed = false } = decal;
  const wallOffset = built.profile.wall + 0.003;
  const yMaxVol = built.levelForFill(1.0);

  let y0: number;
  let y1: number;
  if (built.profile.kind === 'beaker') {
    y0 = built.floorY + 0.032;
    y1 = Math.min(built.rimY - 0.025, yMaxVol + 0.145);
  } else if (built.profile.kind === 'erlenmeyer') {
    y0 = built.floorY + 0.055;
    y1 = Math.min(built.rimY - 0.32, yMaxVol + 0.12);
  } else if (built.profile.kind === 'graduated_cylinder') {
    y0 = built.floorY + 0.02;
    y1 = Math.min(built.rimY - 0.025, yMaxVol + 0.14);
  } else {
    // burette
    y0 = built.floorY + 0.15;
    y1 = Math.min(built.rimY - 0.025, yMaxVol + 0.08);
  }

  const span = Math.max(0.05, y1 - y0);
  // Lấy bán kính thành ngoài chuẩn (tránh góc bo đáy trên beaker)
  const rSampleY0 = built.profile.kind === 'beaker' ? built.floorY + 0.07 : y0;
  const r0 = built.radiusAt(rSampleY0) + wallOffset;
  const r1 = built.radiusAt(y1) + wallOffset;

  const minorCount = divisions * 5;
  const ticks: CalibratedTick[] = [];
  for (let i = 1; i <= minorCount; i++) {
    const fill = i / minorCount;
    const yWorld = built.levelForFill(fill);
    const normY = (yWorld - y0) / span;
    if (normY < 0.015 || normY > 0.94) continue;

    const isMajor = i % 5 === 0;
    const ml = reversed
      ? Math.round((maxVolume * (minorCount - i)) / minorCount)
      : Math.round((maxVolume * i) / minorCount);

    // Hiển thị thêm nhãn gọn cho vạch 20 mL trên cốc 250 mL để kiểm chứng thể tích nhỏ cực rõ
    const showSubLabel = !reversed && maxVolume === 250 && ml === 20;
    ticks.push({
      ml,
      normY,
      major: isMajor,
      label: isMajor || showSubLabel ? String(ml) : undefined,
    });
  }

  return { y0, y1, r0, r1, maxVolume, reversed, ticks };
}

/** Hình khối chất lỏng: bám theo thành trong tới mực nước, có mặt khum (meniscus) & xoáy khi khuấy */
export function buildLiquidGeometry(
  built: BuiltVessel,
  level: number,
  opts: { vortex?: number; segments?: number; inset?: number } = {}
): THREE.LatheGeometry {
  const inset = opts.inset ?? 0.004;
  const pts: THREE.Vector2[] = [];
  const src = built.innerPts;
  pts.push(new THREE.Vector2(0, src[0][1] + inset));
  for (let i = 0; i < src.length; i++) {
    const [x, y] = src[i];
    if (y >= level) break;
    if (i === 0) continue;
    pts.push(new THREE.Vector2(Math.max(0, x - inset), Math.max(y, src[0][1] + inset)));
  }
  const rTop = Math.max(0.005, built.radiusAt(level) - inset);
  const meniscus = Math.min(0.018, rTop * 0.12);
  pts.push(new THREE.Vector2(rTop, level + meniscus));
  const vortex = opts.vortex ?? 0;
  const steps = 8;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps; // 0 tại thành → 1 tại tâm
    const x = rTop * (1 - t);
    const menis = meniscus * Math.pow(1 - t, 6);
    const dip = vortex * Math.min(level - src[0][1] - 0.01, 0.22) * Math.pow(t, 2.2);
    pts.push(new THREE.Vector2(Math.max(0, x), level + menis - dip));
  }
  return new THREE.LatheGeometry(pts, opts.segments ?? 64);
}

/** Lớp bạc tráng gương bám thành trong (phản ứng tráng bạc) */
export function buildInnerCoatingGeometry(built: BuiltVessel, upToY: number, segments = 64): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  for (const [x, y] of built.innerPts) {
    if (y > upToY) break;
    pts.push(new THREE.Vector2(Math.max(0, x - 0.002), y + 0.001));
  }
  pts.push(new THREE.Vector2(Math.max(0, built.radiusAt(upToY) - 0.002), upToY));
  // Giữ chiều từ đáy lên miệng để mặt ngoài (nhìn xuyên qua thành kính) có pháp tuyến hướng ra camera; kết hợp DoubleSide cho lòng trong
  return new THREE.LatheGeometry(pts, segments);
}
