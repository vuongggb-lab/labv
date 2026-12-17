// src/components/Lab3D/environment/shelfLayout.ts
// Hệ tọa độ chuẩn xác của toàn bộ 65 chai/lọ hóa chất trên 3 hệ kệ phòng Lab + Model 3D nâng cấp dùng chung
// Đảm bảo khi bấm chai trên kệ (hoặc trong kho bên trái), CHÍNH XÁC chai tại vị trí đó bay ra rót vào bình rồi quay về đúng chỗ!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { CHEMICAL_INVENTORY, ChemicalCategory, ChemicalItem } from '../../../data/virtualLabData';
import { SolidForm } from '../../../data/chemistryDB';
import { createFresnelGlassMaterial } from '../equipment/materials';
import { getMiniBottleLabelTexture } from '../realism/proceduralTextures';

export type ContainerKind = 'reagent_bottle' | 'solid_jar' | 'dropper_bottle';

export interface ShelfItemMeta {
  chem: ChemicalItem;
  shelfGroup: 'backLower' | 'backUpper' | 'leftLower' | 'leftUpper' | 'rightLower' | 'rightUpper';
  localPos: [number, number, number];
  worldPos: [number, number, number];
  worldRotY: number;
  containerKind: ContainerKind;
  isAmber: boolean;
  accent: string;
  capColor: string;
  fillColor: string;
  defaultSolidForm: SolidForm;
  isMetallicSolid: boolean;
}

export const CATEGORY_STYLE: Record<
  ChemicalCategory,
  { accent: string; cap: string; amberDefault: boolean; labelVi: string }
> = {
  acid: { accent: '#dc2626', cap: '#dc2626', amberDefault: true, labelVi: 'Acid' },
  base: { accent: '#0284c7', cap: '#0284c7', amberDefault: false, labelVi: 'Base' },
  salt: { accent: '#2563eb', cap: '#1d4ed8', amberDefault: false, labelVi: 'Muối' },
  solid: { accent: '#d97706', cap: '#1e293b', amberDefault: false, labelVi: 'Rắn / Kim loại' },
  organic: { accent: '#059669', cap: '#059669', amberDefault: true, labelVi: 'Hữu cơ' },
  solvent: { accent: '#0ea5e9', cap: '#38bdf8', amberDefault: false, labelVi: 'Dung môi' },
  indicator: { accent: '#9333ea', cap: '#dc2626', amberDefault: true, labelVi: 'Chỉ thị' },
};

export function resolveCssColorHex(raw: string): string {
  if (!raw) return '#bae6fd';
  const m = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) return `rgb(${m[1]},${m[2]},${m[3]})`;
  return raw;
}

/** Dạng rắn mặc định thống nhất 100% giữa Kệ 3D, Kho hóa chất, Animation thả & Đáy cốc */
export function getDefaultSolidForm(chemId: string): SolidForm {
  const id = chemId.toLowerCase();
  if (
    id === 'solid_cu' ||
    id === 'cu' ||
    id === 'cu_solid' ||
    id === 'solid_fe' ||
    id === 'fe' ||
    id === 'fe_solid' ||
    id === 'solid_al' ||
    id === 'al' ||
    id === 'al_solid' ||
    id === 'solid_mg' ||
    id === 'mg' ||
    id === 'mg_solid'
  ) {
    return 'lá/thanh';
  }
  if (
    id === 'cuo' ||
    id === 'cuoh2' ||
    id === 'solid_mno2' ||
    id === 'mno2' ||
    id === 'mno2_solid' ||
    id === 'solid_caco3' ||
    id === 'caco3' ||
    id === 'caco3_solid' ||
    id === 'saccharose' ||
    id === 'glucose_solid' ||
    id === 'nacl_solid' ||
    id === 'phenol_solid'
  ) {
    return 'bột';
  }
  return 'viên';
}

export function isMetallicSolidId(chemId: string): boolean {
  const id = chemId.toLowerCase();
  return (
    id === 'solid_cu' ||
    id === 'cu' ||
    id === 'solid_fe' ||
    id === 'fe' ||
    id === 'solid_zn' ||
    id === 'zn' ||
    id === 'solid_al' ||
    id === 'al' ||
    id === 'solid_mg' ||
    id === 'mg' ||
    id === 'solid_na' ||
    id === 'na' ||
    id === 'k' ||
    id === 'li' ||
    id === 'ca'
  );
}

/* ------------------------------------------------------------------ */
/* Tính bố cục kệ chuẩn xác (World Coordinates)                         */
/* ------------------------------------------------------------------ */
function localToWorld(
  local: [number, number, number],
  groupOrigin: [number, number, number],
  rotY: number
): [number, number, number] {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const wx = groupOrigin[0] + local[0] * cos + local[2] * sin;
  const wy = groupOrigin[1] + local[1];
  const wz = groupOrigin[2] - local[0] * sin + local[2] * cos;
  return [wx, wy, wz];
}

function makeMeta(
  chem: ChemicalItem,
  shelfGroup: ShelfItemMeta['shelfGroup'],
  localPos: [number, number, number],
  groupOrigin: [number, number, number],
  worldRotY: number
): ShelfItemMeta {
  const style = CATEGORY_STYLE[chem.category] || CATEGORY_STYLE.salt;
  const containerKind: ContainerKind =
    chem.state === 'solid'
      ? 'solid_jar'
      : chem.category === 'indicator'
      ? 'dropper_bottle'
      : 'reagent_bottle';

  const isAmber =
    containerKind !== 'solid_jar' &&
    (style.amberDefault ||
      chem.id === 'agno3' ||
      chem.id === 'kmno4' ||
      chem.id === 'ki' ||
      chem.id === 'br2_water' ||
      chem.id === 'iodine' ||
      chem.id === 'h2o2_3pct');

  return {
    chem,
    shelfGroup,
    localPos,
    worldPos: localToWorld(localPos, groupOrigin, worldRotY),
    worldRotY,
    containerKind,
    isAmber,
    accent: style.accent,
    capColor: style.cap,
    fillColor: resolveCssColorHex(chem.color),
    defaultSolidForm: getDefaultSolidForm(chem.id),
    isMetallicSolid: isMetallicSolidId(chem.id),
  };
}

function layoutRow(
  items: ChemicalItem[],
  shelfGroup: ShelfItemMeta['shelfGroup'],
  spanWidth: number,
  y: number,
  z: number,
  groupOrigin: [number, number, number],
  rotY: number
): ShelfItemMeta[] {
  const n = items.length;
  if (n === 0) return [];
  const step = n > 1 ? spanWidth / (n - 1) : 0;
  const startX = -spanWidth / 2;
  return items.map((chem, idx) =>
    makeMeta(chem, shelfGroup, [n > 1 ? startX + idx * step : 0, y, z], groupOrigin, rotY)
  );
}

export const SHELF_ORIGINS = {
  back: [0, 0, -1.86] as [number, number, number],
  left: [-4.55, 0, 0.15] as [number, number, number],
  right: [4.55, 0, 0.15] as [number, number, number],
};

function buildShelfLayout() {
  const acids = CHEMICAL_INVENTORY.filter((c) => c.category === 'acid');
  const bases = CHEMICAL_INVENTORY.filter((c) => c.category === 'base');
  const solvents = CHEMICAL_INVENTORY.filter((c) => c.category === 'solvent');
  const indicators = CHEMICAL_INVENTORY.filter((c) => c.category === 'indicator');
  const salts = CHEMICAL_INVENTORY.filter((c) => c.category === 'salt');
  const solids = CHEMICAL_INVENTORY.filter((c) => c.category === 'solid');
  const organics = CHEMICAL_INVENTORY.filter((c) => c.category === 'organic');

  const backLower = layoutRow([...acids, ...bases, ...solvents, ...indicators], 'backLower', 7.1, 1.265, 0.02, SHELF_ORIGINS.back, 0);
  const backUpper = layoutRow(salts, 'backUpper', 6.8, 2.005, 0.02, SHELF_ORIGINS.back, 0);
  const leftLower = layoutRow(solids.slice(0, 9), 'leftLower', 3.05, 1.205, 0.02, SHELF_ORIGINS.left, Math.PI / 2);
  const leftUpper = layoutRow(solids.slice(9), 'leftUpper', 3.05, 1.925, 0.02, SHELF_ORIGINS.left, Math.PI / 2);
  const rightLower = layoutRow(organics.slice(0, 6), 'rightLower', 2.5, 1.205, 0.02, SHELF_ORIGINS.right, -Math.PI / 2);
  const rightUpper = layoutRow(organics.slice(6), 'rightUpper', 2.2, 1.925, 0.02, SHELF_ORIGINS.right, -Math.PI / 2);

  const byId = new Map<string, ShelfItemMeta>();
  [...backLower, ...backUpper, ...leftLower, ...leftUpper, ...rightLower, ...rightUpper].forEach((m) => {
    byId.set(m.chem.id, m);
  });

  return { backLower, backUpper, leftLower, leftUpper, rightLower, rightUpper, byId };
}

export const SHELF_LAYOUT = buildShelfLayout();

const ALIAS_TO_SHELF_ID: Record<string, string> = {
  hcl: 'hcl_1m',
  h2so4_dilute: 'h2so4_1m',
  naoh: 'naoh_1m',
  h2o: 'h2o_distilled',
  water: 'h2o_distilled',
  litmus: 'ind_litmus',
  cu: 'solid_cu',
  cu_solid: 'solid_cu',
  fe: 'solid_fe',
  fe_solid: 'solid_fe',
  al: 'solid_al',
  al_solid: 'solid_al',
  zn: 'solid_zn',
  zn_solid: 'solid_zn',
  mg: 'solid_mg',
  mg_solid: 'solid_mg',
  na: 'solid_na',
  na_solid: 'solid_na',
  caco3: 'solid_caco3',
  caco3_solid: 'solid_caco3',
  mno2: 'solid_mno2',
  mno2_solid: 'solid_mno2',
};

export function getShelfItemMeta(chemId: string): ShelfItemMeta | null {
  return SHELF_LAYOUT.byId.get(chemId) || SHELF_LAYOUT.byId.get(ALIAS_TO_SHELF_ID[chemId] || '') || null;
}

const FALLBACK_META_CACHE = new Map<string, ShelfItemMeta>();

/** Luôn trả về ShelfItemMeta kể cả vật liệu đặc biệt không nằm trên kệ tường (vd: đá bọt SiO₂) */
export function getOrCreateReagentMeta(chemId: string): ShelfItemMeta {
  const existing = getShelfItemMeta(chemId);
  if (existing) return existing;

  const cached = FALLBACK_META_CACHE.get(chemId);
  if (cached) return cached;

  const isBoilingChips = chemId === 'boiling_chips' || chemId === 'da_bot';
  const fallbackChem: ChemicalItem = isBoilingChips
    ? {
        id: 'boiling_chips',
        name: { vi: 'Đá bọt điều hòa sôi', en: 'Porous Boiling Chips' },
        formula: 'SiO₂',
        state: 'solid',
        category: 'solid',
        color: '#94a3b8',
        description: { vi: 'Đá bọt xốp chống quá sôi đột ngột khi đun nóng', en: 'Porous pumice chips for smooth boiling' },
      }
    : {
        id: chemId,
        name: { vi: chemId, en: chemId },
        formula: chemId.toUpperCase(),
        state: 'aqueous',
        category: 'salt',
        color: '#bae6fd',
        description: { vi: 'Hóa chất phòng thí nghiệm', en: 'Laboratory reagent' },
      };

  const meta: ShelfItemMeta = {
    chem: fallbackChem,
    shelfGroup: 'leftLower',
    localPos: [0, 1.2, 0],
    worldPos: [0, 1.2, -1.6],
    worldRotY: 0,
    containerKind: fallbackChem.state === 'solid' ? 'solid_jar' : 'reagent_bottle',
    isAmber: false,
    accent: isBoilingChips ? '#64748b' : '#0ea5e9',
    capColor: isBoilingChips ? '#475569' : '#0284c7',
    fillColor: fallbackChem.color,
    defaultSolidForm: isBoilingChips ? 'viên' : getDefaultSolidForm(chemId),
    isMetallicSolid: isMetallicSolidId(chemId),
  };
  FALLBACK_META_CACHE.set(chemId, meta);
  return meta;
}

/* ------------------------------------------------------------------ */
/* Upgraded Photorealistic Lathe Bottle / Jar / Dropper Geometries      */
/* ------------------------------------------------------------------ */
function createReagentBottleLathe(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.082, 0.0),
    new THREE.Vector2(0.095, 0.014),
    new THREE.Vector2(0.098, 0.032),
    new THREE.Vector2(0.098, 0.285),
    new THREE.Vector2(0.094, 0.312),
    new THREE.Vector2(0.068, 0.348),
    new THREE.Vector2(0.044, 0.378),
    new THREE.Vector2(0.039, 0.398),
    new THREE.Vector2(0.039, 0.434),
    new THREE.Vector2(0.045, 0.442),
    new THREE.Vector2(0.045, 0.452),
    new THREE.Vector2(0.033, 0.452),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createSolidJarLathe(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.092, 0.0),
    new THREE.Vector2(0.105, 0.015),
    new THREE.Vector2(0.106, 0.228),
    new THREE.Vector2(0.101, 0.246),
    new THREE.Vector2(0.088, 0.258),
    new THREE.Vector2(0.088, 0.282),
    new THREE.Vector2(0.093, 0.288),
    new THREE.Vector2(0.079, 0.288),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createDropperBottleLathe(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.064, 0.0),
    new THREE.Vector2(0.076, 0.012),
    new THREE.Vector2(0.076, 0.195),
    new THREE.Vector2(0.072, 0.215),
    new THREE.Vector2(0.038, 0.25),
    new THREE.Vector2(0.033, 0.268),
    new THREE.Vector2(0.033, 0.292),
    new THREE.Vector2(0.025, 0.292),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

export const CONTAINER_GEOS = {
  reagentGlass: createReagentBottleLathe(),
  reagentLiquid: new THREE.CylinderGeometry(0.086, 0.086, 0.23, 20),
  reagentMeniscus: new THREE.TorusGeometry(0.084, 0.004, 8, 22),
  reagentCollar: new THREE.CylinderGeometry(0.048, 0.049, 0.016, 18),
  reagentCap: new THREE.CylinderGeometry(0.047, 0.049, 0.058, 20),
  reagentLabel: new THREE.CylinderGeometry(0.1005, 0.1005, 0.168, 22, 1, true, -0.82, 1.64),

  jarGlass: createSolidJarLathe(),
  jarCap: new THREE.CylinderGeometry(0.096, 0.098, 0.056, 22),
  jarCapRing: new THREE.TorusGeometry(0.096, 0.005, 8, 24),
  jarPowderMound: new THREE.CylinderGeometry(0.084, 0.094, 0.125, 18),
  jarPowderTop: new THREE.ConeGeometry(0.084, 0.048, 18),
  jarPellet: new THREE.DodecahedronGeometry(0.032, 0),
  jarStrip: new THREE.BoxGeometry(0.032, 0.165, 0.01),
  jarLabel: new THREE.CylinderGeometry(0.1085, 0.1085, 0.145, 22, 1, true, -0.82, 1.64),

  dropperGlass: createDropperBottleLathe(),
  dropperLiquid: new THREE.CylinderGeometry(0.064, 0.064, 0.155, 18),
  dropperCollar: new THREE.CylinderGeometry(0.04, 0.042, 0.042, 18),
  dropperBulb: new THREE.CapsuleGeometry(0.024, 0.056, 8, 14),
  dropperStem: new THREE.CylinderGeometry(0.008, 0.004, 0.18, 10),
  dropperLabel: new THREE.CylinderGeometry(0.0785, 0.0785, 0.128, 20, 1, true, -0.84, 1.68),
};

export const amberBottleGlassMat = createFresnelGlassMaterial({
  color: '#9a430c',
  edgeTint: '#c25e14',
  baseAlpha: 0.42,
  fresnelAlpha: 0.54,
  fresnelPower: 2.2,
  roughness: 0.04,
  envMapIntensity: 1.55,
  specBoost: 1.4,
  edgeDarken: 0.28,
});

export const clearBottleGlassMat = createFresnelGlassMaterial({
  color: '#f4fbff',
  edgeTint: '#c7eae4',
  baseAlpha: 0.04,
  fresnelAlpha: 0.52,
  fresnelPower: 2.7,
  roughness: 0.025,
  envMapIntensity: 1.65,
  specBoost: 1.45,
  edgeDarken: 0.34,
});

const blackPhenolicMat = new THREE.MeshStandardMaterial({
  color: '#171c26',
  roughness: 0.48,
  metalness: 0.12,
});

const whiteCollarMat = new THREE.MeshStandardMaterial({
  color: '#e2e8f0',
  roughness: 0.35,
  metalness: 0.05,
});

const matCache = new Map<string, THREE.MeshStandardMaterial>();
export function getReagentFillMat(
  color: string,
  opts: { opacity?: number; roughness?: number; metalness?: number } = {}
): THREE.MeshStandardMaterial {
  const { opacity = 0.86, roughness = 0.2, metalness = 0.06 } = opts;
  const key = `${color}_${opacity.toFixed(2)}_${roughness.toFixed(2)}_${metalness.toFixed(2)}`;
  let mat = matCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      transparent: opacity < 0.99,
      opacity,
    });
    matCache.set(key, mat);
  }
  return mat;
}

/**
 * Nắp riêng của chai / lọ / ống nhỏ giọt — dùng để hoạt họa mở nắp & đặt nắp xuống cạnh chai trên bàn 3D!
 */
export const ReagentCapMesh3D: React.FC<{
  meta: ShelfItemMeta;
}> = React.memo(({ meta }) => {
  const { containerKind, capColor } = meta;
  const capMat = useMemo(
    () => getReagentFillMat(capColor, { opacity: 1, roughness: 0.36, metalness: 0.1 }),
    [capColor]
  );

  if (containerKind === 'solid_jar') {
    return (
      <group>
        <mesh geometry={CONTAINER_GEOS.jarCap} material={blackPhenolicMat} dispose={null} castShadow />
        <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={CONTAINER_GEOS.jarCapRing} material={capMat} dispose={null} />
      </group>
    );
  }
  if (containerKind === 'dropper_bottle') {
    return (
      <group>
        <mesh position={[0, 0, 0]} geometry={CONTAINER_GEOS.dropperCollar} material={blackPhenolicMat} dispose={null} castShadow />
        <mesh position={[0, 0.06, 0]} geometry={CONTAINER_GEOS.dropperBulb} material={capMat} dispose={null} castShadow />
        <mesh position={[0, -0.09, 0]} geometry={CONTAINER_GEOS.dropperStem} material={clearBottleGlassMat} dispose={null} />
      </group>
    );
  }
  return <mesh geometry={CONTAINER_GEOS.reagentCap} material={capMat} dispose={null} castShadow />;
});

/**
 * Model 3D chai/lọ thuốc thử nâng cấp siêu chi tiết (Lathe shoulder, cổ chai có vòng đệm, nắp gân, nhãn 512x256,
 * và hiển thị đúng dạng rắn Bột / Viên / Lá-Thanh bên trong lọ thủy tinh!).
 * Dùng chung ở cả Kệ 3D, Bàn thí nghiệm 3D lẫn Animation lấy chai bay ra rót!
 */
export const ReagentContainer3D: React.FC<{
  meta: ShelfItemMeta;
  capRemoved?: boolean;
  solidFormOverride?: SolidForm;
  scale?: number;
}> = React.memo(({ meta, capRemoved = false, solidFormOverride, scale = 1 }) => {
  const { chem, containerKind, isAmber, accent, capColor, fillColor, defaultSolidForm, isMetallicSolid } = meta;
  const activeSolidForm = solidFormOverride || defaultSolidForm;

  const fillMat = useMemo(
    () =>
      getReagentFillMat(fillColor, {
        opacity: containerKind === 'solid_jar' ? 1 : isAmber ? 0.68 : 0.86,
        roughness:
          containerKind === 'solid_jar'
            ? isMetallicSolid
              ? 0.24
              : activeSolidForm === 'bột'
              ? 0.92
              : 0.52
            : 0.14,
        metalness: containerKind === 'solid_jar' && isMetallicSolid ? 0.86 : 0.06,
      }),
    [fillColor, containerKind, isAmber, isMetallicSolid, activeSolidForm]
  );

  const capMat = useMemo(
    () => getReagentFillMat(capColor, { opacity: 1, roughness: 0.36, metalness: 0.1 }),
    [capColor]
  );

  const labelTex = useMemo(
    () => getMiniBottleLabelTexture(chem.formula, chem.name.vi, accent),
    [chem.formula, chem.name.vi, accent]
  );

  const glassMat = isAmber ? amberBottleGlassMat : clearBottleGlassMat;

  return (
    <group scale={scale}>
      {containerKind === 'solid_jar' ? (
        <>
          {/* Hiển thị đúng hình thái chất rắn bên trong lọ thủy tinh */}
          {activeSolidForm === 'bột' ? (
            <group position={[0, 0.016, 0]}>
              <mesh position={[0, 0.062, 0]} geometry={CONTAINER_GEOS.jarPowderMound} material={fillMat} dispose={null} />
              <mesh position={[0, 0.148, 0]} geometry={CONTAINER_GEOS.jarPowderTop} material={fillMat} dispose={null} />
            </group>
          ) : activeSolidForm === 'lá/thanh' ? (
            <group position={[0, 0.02, 0]}>
              {[
                [-0.035, 0.088, 0.01, 0.12, 0.3, -0.18],
                [0.015, 0.09, -0.022, -0.14, 1.1, 0.2],
                [0.038, 0.086, 0.025, 0.08, -0.6, 0.15],
                [-0.012, 0.086, -0.03, -0.1, 2.0, -0.12],
              ].map(([x, y, z, rx, ry, rz], idx) => (
                <mesh
                  key={idx}
                  position={[x, y, z]}
                  rotation={[rx, ry, rz]}
                  geometry={CONTAINER_GEOS.jarStrip}
                  material={fillMat}
                  dispose={null}
                />
              ))}
            </group>
          ) : (
            <group position={[0, 0.02, 0]}>
              {[
                [-0.04, 0.032, 0.025],
                [0.042, 0.032, 0.02],
                [0.0, 0.034, -0.042],
                [-0.025, 0.075, -0.015],
                [0.03, 0.078, -0.01],
                [0.0, 0.082, 0.035],
                [0.0, 0.115, 0.0],
              ].map(([x, y, z], idx) => (
                <mesh
                  key={idx}
                  position={[x, y, z]}
                  rotation={[idx * 0.7, idx * 1.1, idx * 0.4]}
                  geometry={CONTAINER_GEOS.jarPellet}
                  material={fillMat}
                  dispose={null}
                />
              ))}
            </group>
          )}

          {/* Thân lọ thủy tinh miệng rộng chuẩn Lathe */}
          <mesh geometry={CONTAINER_GEOS.jarGlass} material={glassMat} dispose={null} renderOrder={10} />
          {/* Nắp vặn nhựa đen có gờ khía */}
          {!capRemoved && (
            <group position={[0, 0.296, 0]}>
              <mesh geometry={CONTAINER_GEOS.jarCap} material={blackPhenolicMat} dispose={null} />
              <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={CONTAINER_GEOS.jarCapRing} material={capMat} dispose={null} />
            </group>
          )}
          {/* Nhãn công thức 512x256 siêu nét */}
          <mesh position={[0, 0.128, 0]} geometry={CONTAINER_GEOS.jarLabel} dispose={null} renderOrder={11}>
            <meshStandardMaterial map={labelTex} roughness={0.48} />
          </mesh>
        </>
      ) : containerKind === 'dropper_bottle' ? (
        <>
          <mesh position={[0, 0.095, 0]} geometry={CONTAINER_GEOS.dropperLiquid} material={fillMat} dispose={null} />
          <mesh position={[0, 0.15, 0]} geometry={CONTAINER_GEOS.dropperStem} material={clearBottleGlassMat} dispose={null} />
          <mesh geometry={CONTAINER_GEOS.dropperGlass} material={amberBottleGlassMat} dispose={null} renderOrder={10} />
          {!capRemoved && (
            <group>
              <mesh position={[0, 0.285, 0]} geometry={CONTAINER_GEOS.dropperCollar} material={blackPhenolicMat} dispose={null} />
              <mesh position={[0, 0.345, 0]} geometry={CONTAINER_GEOS.dropperBulb} material={capMat} dispose={null} />
            </group>
          )}
          <mesh position={[0, 0.112, 0]} geometry={CONTAINER_GEOS.dropperLabel} dispose={null} renderOrder={11}>
            <meshStandardMaterial map={labelTex} roughness={0.48} />
          </mesh>
        </>
      ) : (
        <>
          {/* Dung dịch bên trong + vòng mặt khum */}
          <mesh position={[0, 0.132, 0]} geometry={CONTAINER_GEOS.reagentLiquid} material={fillMat} dispose={null} />
          <mesh position={[0, 0.246, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={CONTAINER_GEOS.reagentMeniscus} material={fillMat} dispose={null} />
          {/* Thân chai thuốc thử GL45 uốn vai mượt Lathe */}
          <mesh geometry={CONTAINER_GEOS.reagentGlass} material={glassMat} dispose={null} renderOrder={10} />
          {/* Vòng đệm chống tràn cổ chai */}
          <mesh position={[0, 0.415, 0]} geometry={CONTAINER_GEOS.reagentCollar} material={whiteCollarMat} dispose={null} />
          {/* Nắp vặn màu phân loại GL45 */}
          {!capRemoved && (
            <mesh position={[0, 0.46, 0]} geometry={CONTAINER_GEOS.reagentCap} material={capMat} dispose={null} />
          )}
          {/* Nhãn công thức 512x256 siêu nét */}
          <mesh position={[0, 0.155, 0]} geometry={CONTAINER_GEOS.reagentLabel} dispose={null} renderOrder={11}>
            <meshStandardMaterial map={labelTex} roughness={0.48} />
          </mesh>
        </>
      )}
    </group>
  );
});
