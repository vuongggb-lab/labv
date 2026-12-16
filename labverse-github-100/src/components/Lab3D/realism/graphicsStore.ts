// src/components/Lab3D/realism/graphicsStore.ts
// Đồ họa 4K Siêu Thực tự động tối ưu FPS cho mọi cấu hình máy (từ máy yếu/laptop văn phòng tới màn hình 4K)

export interface QualityProfile {
  dpr: [number, number];
  shadowMapSize: number;
  envResolution: number;
  particleScale: number;
  geometryDetail: number;
}

function isLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  return mobile || lowCores;
}

export const ULTRA_4K_PROFILE: QualityProfile = {
  dpr: [0.85, 2],
  shadowMapSize: isLowPowerDevice() ? 1024 : 1536,
  envResolution: 128,
  particleScale: isLowPowerDevice() ? 0.75 : 1.0,
  geometryDetail: 48,
};

export const useQualityProfile = (): QualityProfile => ULTRA_4K_PROFILE;
