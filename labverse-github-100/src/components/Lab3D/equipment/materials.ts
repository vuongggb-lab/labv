// src/components/Lab3D/equipment/materials.ts
// Vật liệu PBR siêu thực 4K:
// - Thủy tinh Borosilicate 3.3 quang học: giữa trong vắt tuyệt đối, viền kính có độ hấp thụ ánh sáng đặc trưng (tách biên sắc nét trên nền gạch sáng),
//   dải phản chiếu mềm từ hộp đèn studio dọc thân kính, đáy không bị mờ đục
// - Kim loại, gốm sứ tráng men, Teflon PTFE, cao su, nút bần, đồng nguyên chất
import * as THREE from 'three';

export interface FresnelGlassOptions {
  color?: THREE.ColorRepresentation;
  edgeTint?: THREE.ColorRepresentation;
  baseAlpha?: number;
  fresnelAlpha?: number;
  fresnelPower?: number;
  roughness?: number;
  envMapIntensity?: number;
  specBoost?: number;
  edgeDarken?: number;
}

/**
 * Thủy tinh quang học Borosilicate 3.3:
 * - Giữa thành kính siêu trong (uBaseAlpha ~ 0.015) giúp thấy rõ gạch men & phản ứng bên trong
 * - Tại góc nhìn sượt (viền ly, mép miệng): tăng alpha hấp thụ nhẹ sắc xanh lục-lam borosilicate đặc trưng
 *   + cộng trực tiếp phản xạ specular sắc nét từ hộp đèn studio (blend ONE / ONE_MINUS_SRC_ALPHA)
 */
export function createFresnelGlassMaterial(opts: FresnelGlassOptions = {}): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: opts.color ?? '#f5fbff',
    roughness: opts.roughness ?? 0.02,
    metalness: 0,
    ior: 1.52,
    specularIntensity: 1,
    envMapIntensity: opts.envMapIntensity ?? 1.85,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  mat.blending = THREE.CustomBlending;
  mat.blendSrc = THREE.OneFactor;
  mat.blendDst = THREE.OneMinusSrcAlphaFactor;
  mat.blendSrcAlpha = THREE.OneFactor;
  mat.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;

  const uniforms = {
    uBaseAlpha: { value: opts.baseAlpha ?? 0.015 },
    uFresnelAlpha: { value: opts.fresnelAlpha ?? 0.46 },
    uFresnelPower: { value: opts.fresnelPower ?? 3.1 },
    uSpecBoost: { value: opts.specBoost ?? 1.45 },
    uEdgeDarken: { value: opts.edgeDarken ?? 0.42 },
    uEdgeTint: { value: new THREE.Color(opts.edgeTint ?? '#c8e9e4') },
  };
  mat.userData.fresnelUniforms = uniforms;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uBaseAlpha;
uniform float uFresnelAlpha;
uniform float uFresnelPower;
uniform float uSpecBoost;
uniform float uEdgeDarken;
uniform vec3 uEdgeTint;`
      )
      .replace(
        '#include <opaque_fragment>',
        `{
  vec3 vdir = normalize( vViewPosition );
  vec3 nrm = normalize( normal );
  float ndv = clamp( abs( dot( nrm, vdir ) ), 0.0, 1.0 );
  float fres = pow( 1.0 - ndv, uFresnelPower );
  float aGlass = clamp( uBaseAlpha + fres * uFresnelAlpha, 0.0, 0.92 );
  // Hấp thụ ánh sáng ở viền dày kính borosilicate (tạo viền trong xanh-tối chân thực, không bị trắng bệt)
  vec3 tintBody = mix( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, uEdgeTint * (1.0 - uEdgeDarken), fres );
  vec3 glassDiffuse = tintBody * aGlass * 0.55;
  // Phản xạ đèn studio sắc nét cộng trực tiếp theo Fresnel
  vec3 glassSpec = ( reflectedLight.directSpecular + reflectedLight.indirectSpecular ) * ( 0.25 + fres * uSpecBoost * 1.85 );
  gl_FragColor = vec4( glassDiffuse + glassSpec + totalEmissiveRadiance, aGlass );
}`
      );
  };
  mat.customProgramCacheKey = () => 'fresnel-boro-glass-v3';
  return mat;
}

/** Bọt khí trong chất lỏng: viền khúc xạ sáng, lõi trong suốt */
export function createBubbleMaterial(tint: THREE.ColorRepresentation = '#ffffff'): THREE.MeshPhysicalMaterial {
  const m = createFresnelGlassMaterial({
    color: tint,
    edgeTint: tint,
    baseAlpha: 0.02,
    fresnelAlpha: 0.85,
    fresnelPower: 1.9,
    specBoost: 1.9,
    edgeDarken: 0.05,
  });
  m.depthWrite = false;
  return m;
}

export const sharedMaterials = {
  chrome: new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.94, roughness: 0.16, envMapIntensity: 1.4 }),
  brushedSteel: new THREE.MeshStandardMaterial({ color: '#c4ccd4', metalness: 0.9, roughness: 0.3, envMapIntensity: 1.3 }),
  castIron: new THREE.MeshStandardMaterial({ color: '#272c33', metalness: 0.55, roughness: 0.54 }),
  blackPaint: new THREE.MeshStandardMaterial({ color: '#14171c', metalness: 0.3, roughness: 0.48 }),
  blueEnamel: new THREE.MeshPhysicalMaterial({ color: '#1d4ed8', metalness: 0.1, roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.14 }),
  cork: new THREE.MeshStandardMaterial({ color: '#b57e48', roughness: 0.95, metalness: 0 }),
  rubberBlack: new THREE.MeshStandardMaterial({ color: '#101215', roughness: 0.85, metalness: 0 }),
  ptfe: new THREE.MeshPhysicalMaterial({ color: '#f4f7fa', roughness: 0.38, metalness: 0, clearcoat: 0.35 }),
  porcelain: new THREE.MeshPhysicalMaterial({ color: '#fcfbf8', roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 }),
  porcelainMatte: new THREE.MeshStandardMaterial({ color: '#eae6dd', roughness: 0.85, metalness: 0 }),
  graphite: new THREE.MeshStandardMaterial({ color: '#282b30', roughness: 0.68, metalness: 0.38 }),
  copper: new THREE.MeshStandardMaterial({ color: '#ce6d3d', roughness: 0.24, metalness: 1 }),
  wick: new THREE.MeshStandardMaterial({ color: '#f5f0e6', roughness: 1, metalness: 0 }),
  wickBurnt: new THREE.MeshStandardMaterial({ color: '#2b2118', roughness: 1, metalness: 0 }),
  silverMirror: new THREE.MeshPhysicalMaterial({
    color: '#f4f7fb',
    metalness: 0.86,
    roughness: 0.12,
    envMapIntensity: 2.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    emissive: '#475569',
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
  }),
  plasticWhite: new THREE.MeshPhysicalMaterial({ color: '#eef2f6', roughness: 0.3, metalness: 0, clearcoat: 0.5 }),
  plasticGrey: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.44, metalness: 0.12 }),
  ledRed: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff3b30').multiplyScalar(2.4), toneMapped: false }),
  ledGreen: new THREE.MeshBasicMaterial({ color: new THREE.Color('#34d399').multiplyScalar(2.1), toneMapped: false }),
  wireRed: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.42 }),
  wireBlack: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.42 }),
};

const metalCache = new Map<string, THREE.MeshStandardMaterial>();
export function getMetalMaterial(hex: string, roughness = 0.26): THREE.MeshStandardMaterial {
  const key = `${hex}_${roughness}`;
  let m = metalCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: hex, metalness: 0.96, roughness });
    metalCache.set(key, m);
  }
  return m;
}
