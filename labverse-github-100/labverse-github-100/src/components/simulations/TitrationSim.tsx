// src/components/simulations/TitrationSim.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  RotateCcw, 
  Sliders, 
  Sparkles, 
  Activity, 
  Flame, 
  Droplet 
} from 'lucide-react';
import { sound } from '../../services/soundService';
import { ChemMeme } from '../../data/memes';

interface TitrationSimProps {
  onStateChange: (state: {
    volumeAdded: number;
    currentPh: number;
    stageIndex: number;
    isEquivalenceReached: boolean;
    isOverTitrated: boolean;
  }) => void;
  onTriggerMeme?: (trigger: ChemMeme['trigger']) => void;
}

export const TitrationSim: React.FC<TitrationSimProps> = ({
  onStateChange,
  onTriggerMeme,
}) => {
  const [volumeAdded, setVolumeAdded] = useState(0); // 0 to 50 mL
  const [dropSpeed, setDropSpeed] = useState(0); // 0 (stop), 1, 2, 3, 5 drops/sec
  const [isStirring, setIsStirring] = useState(true);
  const [isDroppingAnimation, setIsDroppingAnimation] = useState(false);
  const [swirlIntensity, setSwirlIntensity] = useState(0); // for localized pink swirl before dispersing

  const lastVolumeRef = useRef(0);
  const memeTriggeredRef = useRef<{ success: boolean; fail: boolean }>({ success: false, fail: false });

  // Calculate pH based on strong acid - strong base titration
  const calculatePh = (v: number): number => {
    const vAcid = 25.0; // mL HCl
    const cAcid = 0.1; // M
    const cBase = 0.1; // M

    if (v < vAcid) {
      const molH = cAcid * (vAcid / 1000) - cBase * (v / 1000);
      const totalV = (vAcid + v) / 1000;
      const concH = Math.max(molH / totalV, 1e-7);
      return -Math.log10(concH);
    } else if (Math.abs(v - vAcid) < 0.05) {
      return 7.0; // exact equivalence point
    } else {
      const molOH = cBase * (v / 1000) - cAcid * (vAcid / 1000);
      const totalV = (vAcid + v) / 1000;
      const concOH = Math.max(molOH / totalV, 1e-7);
      const pOH = -Math.log10(concOH);
      return Math.min(13.5, 14.0 - pOH);
    }
  };

  const currentPh = calculatePh(volumeAdded);

  // Determine stage and color
  // Phenolphthalein: colorless (pH < 8.2), faint pink (8.2 - 8.5), magenta pink (pH > 8.5)
  const isNearEquivalence = volumeAdded >= 24.8 && volumeAdded < 25.0;
  const isEquivalenceReached = volumeAdded >= 25.0 && volumeAdded <= 25.2;
  const isOverTitrated = volumeAdded > 25.2;

  let flaskSolutionColor = 'rgba(241, 245, 249, 0.2)'; // colorless translucent
  if (isEquivalenceReached) {
    flaskSolutionColor = 'rgba(251, 113, 133, 0.55)'; // beautiful faint permanent pink
  } else if (isOverTitrated) {
    // Deep vibrant magenta/fuchsia
    flaskSolutionColor = 'rgba(225, 29, 72, 0.88)';
  } else if (swirlIntensity > 0) {
    // Near equivalence swirls take longer and appear more vivid
    const intensity = isNearEquivalence ? Math.min(0.45, swirlIntensity * 0.45) : Math.min(0.3, swirlIntensity * 0.3);
    flaskSolutionColor = `rgba(251, 113, 133, ${intensity})`;
  }

  // Interval for drops
  useEffect(() => {
    if (dropSpeed === 0 || volumeAdded >= 50) return;

    const intervalMs = Math.max(100, Math.floor(1000 / dropSpeed));
    const stepVolume = dropSpeed >= 4 ? 0.25 : 0.05; // 0.05mL per drop standard

    const timer = setInterval(() => {
      setVolumeAdded(prev => {
        const next = Math.min(50, Number((prev + stepVolume).toFixed(2)));
        return next;
      });

      setIsDroppingAnimation(true);
      sound.playDropSound();
      setSwirlIntensity(0.85);

      setTimeout(() => setIsDroppingAnimation(false), 200);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [dropSpeed, volumeAdded]);

  // Fade out swirl if stirring (slower near equivalence)
  useEffect(() => {
    if (isStirring && swirlIntensity > 0) {
      const step = isNearEquivalence ? 0.1 : 0.2;
      const timer = setTimeout(() => {
        setSwirlIntensity(prev => Math.max(0, prev - step));
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isStirring, swirlIntensity, isNearEquivalence]);

  // Notify parent state changes and trigger memes
  useEffect(() => {
    let stageIndex = 0;
    if (volumeAdded === 0) stageIndex = 0;
    else if (volumeAdded < 24.8) stageIndex = 1;
    else if (volumeAdded < 25.0) stageIndex = 2;
    else if (volumeAdded <= 25.2) stageIndex = 3;
    else stageIndex = 4;

    onStateChange({
      volumeAdded,
      currentPh,
      stageIndex,
      isEquivalenceReached,
      isOverTitrated,
    });

    // Check meme triggers
    if (isEquivalenceReached && !memeTriggeredRef.current.success) {
      memeTriggeredRef.current.success = true;
      onTriggerMeme?.('titration_success');
    }
    if (volumeAdded > 25.5 && !memeTriggeredRef.current.fail) {
      memeTriggeredRef.current.fail = true;
      onTriggerMeme?.('titration_fail');
    }
  }, [volumeAdded, currentPh, isEquivalenceReached, isOverTitrated]);

  const handleReset = () => {
    setVolumeAdded(0);
    setDropSpeed(0);
    setSwirlIntensity(0);
    memeTriggeredRef.current = { success: false, fail: false };
    sound.playDropSound();
  };

  const handleSingleDrop = () => {
    if (volumeAdded >= 50) return;
    setVolumeAdded(prev => Number((prev + 0.05).toFixed(2)));
    setIsDroppingAnimation(true);
    sound.playDropSound();
    setSwirlIntensity(0.9);
    setTimeout(() => setIsDroppingAnimation(false), 200);
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-2xs flex flex-col items-center justify-between min-h-[480px] lab-bench-surface relative overflow-hidden">
      
      {/* Simulation Workspace Header */}
      <div className="w-full flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Bàn Chuẩn Độ Tương Tác
          </span>
        </div>

        {/* Quick status badge */}
        <div className="flex items-center space-x-2">
          {isEquivalenceReached && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/40 animate-pulse">
              🎯 Đã đạt điểm tương đương!
            </span>
          )}
          {isOverTitrated && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
              ⚠️ Quá vạch tương đương
            </span>
          )}
        </div>
      </div>

      {/* Main Interactive Visual Stage: Stand + Burette + Drops + Flask */}
      <div className="relative w-full max-w-sm h-80 flex justify-center items-center my-2">
        
        {/* Retort Stand (Giá sắt) */}
        <div className="absolute left-16 bottom-4 w-4 h-72 bg-gradient-to-r from-slate-600 to-slate-700 rounded-sm">
          {/* Base */}
          <div className="absolute -left-8 bottom-0 w-24 h-4 bg-slate-700 rounded shadow-md border-t border-slate-500" />
          {/* Clamp Arm holding Burette */}
          <div className="absolute top-20 left-2 w-28 h-3 bg-slate-600 rounded flex items-center">
            <div className="w-6 h-6 rounded-full border-2 border-slate-400 -right-2 absolute" />
          </div>
        </div>

        {/* Burette 50 mL Tube */}
        <div className="relative z-10 flex flex-col items-center">
          
          {/* Top of Burette */}
          <div className="w-8 h-40 border-2 border-slate-400/60 rounded-t-sm bg-slate-900/40 relative overflow-hidden flex flex-col justify-end">
            {/* Graduated markings */}
            <div className="absolute inset-y-0 right-0 w-3 flex flex-col justify-between py-1 select-none pointer-events-none opacity-60">
              {[0, 10, 20, 30, 40, 50].map(val => (
                <div key={val} className="text-[7px] font-mono text-slate-300 flex items-center justify-end pr-0.5">
                  <span className="w-1.5 h-[1px] bg-slate-400 inline-block mr-0.5" />
                  {val}
                </div>
              ))}
            </div>

            {/* Titrant Liquid in Burette (Decreases as volume is added) */}
            <div
              className="w-full bg-cyan-400/40 transition-all duration-200 border-t border-cyan-300 relative"
              style={{ height: `${Math.max(5, 100 - (volumeAdded / 50) * 100)}%` }}
            >
              {/* Meniscus curve */}
              <div className="w-full h-1.5 bg-cyan-300/60 rounded-b-full" />
            </div>
          </div>

          {/* Burette Stopcock (Khóa vặn) */}
          <div className="w-4 h-6 bg-slate-500 border border-slate-400 relative flex items-center justify-center">
            <div
              onClick={() => setDropSpeed(prev => (prev > 0 ? 0 : 2))}
              className={`w-10 h-3 rounded-full cursor-pointer transition-transform shadow-md ${
                dropSpeed > 0 ? 'bg-emerald-500 rotate-90' : 'bg-rose-500 rotate-0'
              }`}
              title="Nhấn để mở / đóng khóa burette"
            />
          </div>

          {/* Burette Tip (Đầu nhỏ giọt) */}
          <div className="w-2 h-6 bg-slate-400/60 rounded-b-full relative">
            {/* Falling Drop Animation */}
            {isDroppingAnimation && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-2 h-3.5 bg-cyan-300 rounded-full animate-bounce shadow-sm shadow-cyan-300" />
            )}
          </div>

          {/* Space between Tip and Flask */}
          <div className="h-6" />

          {/* Erlenmeyer Flask (Bình tam giác 250 mL) */}
          <div className="relative w-36 h-28 flex flex-col items-center">
            {/* Flask Neck */}
            <div className="w-10 h-5 border-x-2 border-t-2 border-slate-400/60 bg-transparent rounded-t-sm" />
            
            {/* Flask Conical Body */}
            <div className="relative w-32 h-20 border-2 border-slate-400/60 rounded-b-3xl bg-slate-900/30 overflow-hidden flex items-end justify-center shadow-lg">
              
              {/* Liquid inside flask with real-time color change */}
              <div
                className="w-full transition-colors duration-300 flex items-center justify-center relative"
                style={{
                  height: '65%',
                  backgroundColor: flaskSolutionColor,
                }}
              >
                {/* Magnetic Stirrer Whirlpool Vortex */}
                {isStirring && (
                  <div className="w-10 h-10 border border-white/20 rounded-full animate-spin border-t-transparent opacity-60 absolute" />
                )}

                {/* Magnetic stirring bar pellet */}
                <div
                  className={`w-6 h-2 rounded-full bg-white shadow-md border border-slate-300 absolute bottom-1.5 ${
                    isStirring ? 'animate-pulse' : ''
                  }`}
                />
              </div>

              {/* Volume scale lines on flask */}
              <div className="absolute right-1 top-4 text-[7px] text-slate-400 font-mono space-y-2 select-none">
                <div>- 100mL</div>
                <div>- 50mL</div>
                <div>- 25mL</div>
              </div>
            </div>

            {/* Magnetic Stirrer Base Unit */}
            <div className="w-40 h-4 bg-slate-800 rounded-b-lg border-t-2 border-slate-600 shadow-md flex items-center justify-between px-3">
              <span className={`w-1.5 h-1.5 rounded-full ${isStirring ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`} />
              <span className="text-[8px] font-mono text-slate-400 uppercase">MagStir 2000</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
          </div>

        </div>

      </div>

      {/* Interactive Controls Bar */}
      <div className="w-full bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3 z-10">
        
        {/* Speed slider & Stirrer toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Drop Speed Control */}
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <Sliders className="w-4 h-4 text-sky-600" />
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-700">Tốc độ nhỏ giọt:</span>
              <span className="text-xs font-mono font-bold text-sky-700 min-w-16">
                {dropSpeed === 0 ? 'Đóng khóa' : `${dropSpeed} giọt/s`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="1"
              value={dropSpeed}
              onChange={(e) => setDropSpeed(Number(e.target.value))}
              className="w-24 sm:w-32 accent-sky-600"
            />
          </div>

          {/* Action buttons: Single drop, Stirrer, Reset */}
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleSingleDrop}
              disabled={volumeAdded >= 50}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white flex items-center space-x-1 shadow-2xs transition-colors"
              title="Thêm chính xác 1 giọt (0.05 mL)"
            >
              <Droplet className="w-3.5 h-3.5" />
              <span>+1 Giọt</span>
            </button>

            <button
              onClick={() => setIsStirring(prev => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center space-x-1 transition-colors ${
                isStirring
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{isStirring ? 'Đang khuấy' : 'Bật khuấy'}</span>
            </button>

            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center space-x-1 transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
