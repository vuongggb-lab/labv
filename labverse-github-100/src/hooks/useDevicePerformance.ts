// src/hooks/useDevicePerformance.ts
// Hook tự động nhận diện Điện thoại (< 768px), iPad / Tablet (768px – 1180px & iPadOS touch) và Desktop (> 1180px)
// để tối ưu cấu hình WebGL (DPR, Shadow Map, Particle Scale 50% trên mobile, tắt SSAO/Bloom nặng) chống quá nhiệt & văng Safari.
import { useEffect, useState } from 'react';

export type DeviceTier = 'mobile' | 'tablet' | 'desktop';

export interface DevicePerformanceConfig {
  tier: DeviceTier;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  isPortrait: boolean;
  isLandscape: boolean;
  viewportWidth: number;
  viewportHeight: number;
  dpr: [number, number];
  shadowMapSize: 512 | 1024 | 1536;
  particleScale: number;
  envResolution: 64 | 96 | 128;
  geometryDetail: 36 | 44 | 48;
  shadowsEnabled: boolean;
  postProcessingEnabled: boolean;
}

export function detectDevicePerformance(): DevicePerformanceConfig {
  if (typeof window === 'undefined') {
    return {
      tier: 'desktop',
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isTouch: false,
      isPortrait: false,
      isLandscape: true,
      viewportWidth: 1440,
      viewportHeight: 900,
      dpr: [1, 2],
      shadowMapSize: 1536,
      particleScale: 1.0,
      envResolution: 128,
      geometryDetail: 48,
      shadowsEnabled: true,
      postProcessingEnabled: false,
    };
  }

  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 800;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;

  // Nhận diện chuẩn cả iPadOS 13+ (báo userAgent Macintosh nhưng có maxTouchPoints > 1)
  const isIPadOS =
    /iPad/i.test(ua) ||
    (/Macintosh/i.test(ua) && maxTouchPoints > 1);
  const isTouch =
    maxTouchPoints > 0 ||
    'ontouchstart' in window ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);

  const isPortrait = height > width;
  const isLandscape = !isPortrait;

  let tier: DeviceTier = 'desktop';
  if (width < 768) {
    tier = 'mobile';
  } else if (width <= 1180 || isIPadOS) {
    tier = 'tablet';
  }

  if (tier === 'mobile') {
    return {
      tier,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      isTouch: true,
      isPortrait,
      isLandscape,
      viewportWidth: width,
      viewportHeight: height,
      dpr: [1, 1.5], // Giới hạn trần DPR = 1.5 trên điện thoại (tránh DPR = 3 gây nóng GPU & crash iOS Safari)
      shadowMapSize: 512,
      particleScale: 0.5, // Giảm đúng 50% số lượng hạt bọt khí/kết tủa/hơi nước trên mobile
      envResolution: 64,
      geometryDetail: 36,
      shadowsEnabled: true,
      postProcessingEnabled: false,
    };
  }

  if (tier === 'tablet') {
    return {
      tier,
      isMobile: false,
      isTablet: true,
      isDesktop: false,
      isTouch: true,
      isPortrait,
      isLandscape,
      viewportWidth: width,
      viewportHeight: height,
      dpr: [1, 2], // Giới hạn DPR [1, 2] trên iPad / Tablet
      shadowMapSize: 1024,
      particleScale: 0.78,
      envResolution: 96,
      geometryDetail: 44,
      shadowsEnabled: true,
      postProcessingEnabled: false,
    };
  }

  return {
    tier,
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    isTouch,
    isPortrait,
    isLandscape,
    viewportWidth: width,
    viewportHeight: height,
    dpr: [1, 2],
    shadowMapSize: 1536,
    particleScale: 1.0,
    envResolution: 128,
    geometryDetail: 48,
    shadowsEnabled: true,
    postProcessingEnabled: false,
  };
}

export function useDevicePerformance(): DevicePerformanceConfig {
  const [config, setConfig] = useState<DevicePerformanceConfig>(() => detectDevicePerformance());

  useEffect(() => {
    let rafId = 0;
    const handleUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setConfig((prev) => {
          const next = detectDevicePerformance();
          if (
            prev.tier === next.tier &&
            prev.isPortrait === next.isPortrait &&
            Math.abs(prev.viewportWidth - next.viewportWidth) < 8 &&
            Math.abs(prev.viewportHeight - next.viewportHeight) < 8
          ) {
            return prev;
          }
          return next;
        });
      });
    };

    window.addEventListener('resize', handleUpdate, { passive: true });
    window.addEventListener('orientationchange', handleUpdate, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
    };
  }, []);

  return config;
}
