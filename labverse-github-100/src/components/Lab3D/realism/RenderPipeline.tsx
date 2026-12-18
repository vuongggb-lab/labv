// src/components/Lab3D/realism/RenderPipeline.tsx
// Render trực tiếp bằng Hardware MSAA + ACESFilmicToneMapping (không dùng SSAO / Bloom hậu kỳ nặng GPU)
// + Tích hợp đồng bộ với useDevicePerformance() (DPR [1, 1.5] trên điện thoại, [1, 2] trên iPad, shadowMap 512/1024, giảm 50% hạt trên mobile)
import React, { useEffect, useMemo, useRef } from 'react';
import { create } from 'zustand';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { detectDevicePerformance, useDevicePerformance } from '../../../hooks/useDevicePerformance';

export const RenderPipeline: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const setDpr = useThree((s) => s.setDpr);
  const devicePerf = useDevicePerformance();
  const qualityMode = useGraphicsStore((s) => s.qualityMode);
  const dprRef = useRef<number>(1.25);
  const frameAccumRef = useRef({ frames: 0, time: 0 });
  const shadowTickRef = useRef(0);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = devicePerf.isMobile ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;

    // Khóa chặt touch-action & user-select ngay trên phần tử <canvas> WebGL để chặn pull-to-refresh và pinch-zoom nhầm trang trên iOS Safari / Android Chrome
    const dom = gl.domElement;
    if (dom && dom.style) {
      dom.style.touchAction = 'none';
      dom.style.userSelect = 'none';
      dom.style.setProperty('-webkit-user-select', 'none');
      dom.style.setProperty('-webkit-touch-callout', 'none');
    }

    const [minAllowedDpr, maxAllowedDpr] =
      qualityMode === 'smooth' && devicePerf.isMobile
        ? [1, 1.25]
        : devicePerf.dpr;
    let initialDpr = Math.min(window.devicePixelRatio || 1, maxAllowedDpr);
    initialDpr = Math.max(minAllowedDpr, initialDpr);

    try {
      const ctx = gl.getContext();
      const dbg = ctx?.getExtension('WEBGL_debug_renderer_info');
      const rendererName = dbg ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      const isSoftwareOrWeak = /SwiftShader|llvmpipe|Basic Render|Intel\(R\) HD|Intel\(R\) UHD|Mesa/i.test(rendererName);
      if (isSoftwareOrWeak) {
        initialDpr = Math.min(window.devicePixelRatio || 1, 1.05);
      }
    } catch {
      /* ignore */
    }
    dprRef.current = initialDpr;
    setDpr(initialDpr);
  }, [gl, setDpr, devicePerf.isMobile, devicePerf.dpr, qualityMode]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.25);

    // Trên mobile cập nhật shadow mỗi 6 frame (~10Hz), trên iPad/Desktop mỗi 4 frame (~15Hz)
    shadowTickRef.current += 1;
    const shadowInterval = devicePerf.isMobile ? 6 : 4;
    if (shadowTickRef.current >= shadowInterval) {
      shadowTickRef.current = 0;
      gl.shadowMap.needsUpdate = true;
    }

    // Adaptive DPR giữ khung hình mượt 50–60 FPS trong phạm vi trần cho phép của từng thiết bị ([1, 1.5] trên phone, [1, 2] trên iPad)
    const acc = frameAccumRef.current;
    acc.frames += 1;
    acc.time += dt;
    if (acc.time >= 1.2 && acc.frames >= 10) {
      const fps = acc.frames / acc.time;
      const [minAllowed, maxAllowed] = devicePerf.dpr;
      const maxNative = Math.min(window.devicePixelRatio || 1, maxAllowed);
      let next = dprRef.current;
      if (fps < 32 && next > minAllowed) {
        next = Math.max(minAllowed, Number((next - 0.2).toFixed(2)));
      } else if (fps < 44 && next > minAllowed) {
        next = Math.max(minAllowed, Number((next - 0.12).toFixed(2)));
      } else if (fps > 56 && next < maxNative && qualityMode !== 'smooth') {
        next = Math.min(maxNative, Number((next + 0.12).toFixed(2)));
      }
      if (Math.abs(next - dprRef.current) >= 0.05) {
        dprRef.current = next;
        setDpr(next);
      }
      acc.frames = 0;
      acc.time = 0;
    }
  });

  return null;
};

export type GraphicsQualityMode = 'smooth' | 'ultra4k';

export interface QualityProfile {
  dpr: [number, number];
  shadowMapSize: number;
  envResolution: number;
  particleScale: number;
  geometryDetail: number;
  shadowsEnabled: boolean;
}

const initialPerf = detectDevicePerformance();

export const SMOOTH_PROFILE: QualityProfile = {
  dpr: [1, 1.35],
  shadowMapSize: 512,
  envResolution: 64,
  particleScale: 0.5,
  geometryDetail: 36,
  shadowsEnabled: true,
};

export const ULTRA_4K_PROFILE: QualityProfile = {
  dpr: initialPerf.dpr,
  shadowMapSize: initialPerf.shadowMapSize,
  envResolution: initialPerf.envResolution,
  particleScale: initialPerf.particleScale,
  geometryDetail: initialPerf.geometryDetail,
  shadowsEnabled: true,
};

interface GraphicsStoreState {
  qualityMode: GraphicsQualityMode;
  setQualityMode: (mode: GraphicsQualityMode) => void;
  toggleQualityMode: () => void;
}

export const useGraphicsStore = create<GraphicsStoreState>((set, get) => ({
  qualityMode: initialPerf.isMobile ? 'smooth' : 'ultra4k',
  setQualityMode: (mode) => set({ qualityMode: mode }),
  toggleQualityMode: () =>
    set({ qualityMode: get().qualityMode === 'ultra4k' ? 'smooth' : 'ultra4k' }),
}));

export const useQualityProfile = (): QualityProfile => {
  const mode = useGraphicsStore((s) => s.qualityMode);
  const perf = useDevicePerformance();

  return useMemo<QualityProfile>(() => {
    if (perf.isMobile) {
      return {
        dpr: [1, 1.5],
        shadowMapSize: 512,
        envResolution: 64,
        particleScale: 0.5, // Giảm 50% hạt trên mobile
        geometryDetail: 36,
        shadowsEnabled: mode !== 'smooth' ? true : true,
      };
    }
    if (perf.isTablet) {
      return {
        dpr: [1, 2],
        shadowMapSize: 1024,
        envResolution: mode === 'smooth' ? 64 : 96,
        particleScale: mode === 'smooth' ? 0.55 : 0.78,
        geometryDetail: mode === 'smooth' ? 36 : 44,
        shadowsEnabled: true,
      };
    }
    if (mode === 'smooth') {
      return SMOOTH_PROFILE;
    }
    return {
      dpr: perf.dpr,
      shadowMapSize: perf.shadowMapSize,
      envResolution: perf.envResolution,
      particleScale: perf.particleScale,
      geometryDetail: perf.geometryDetail,
      shadowsEnabled: true,
    };
  }, [mode, perf]);
};
