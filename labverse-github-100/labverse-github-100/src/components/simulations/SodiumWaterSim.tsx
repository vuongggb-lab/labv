// src/components/simulations/SodiumWaterSim.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  RotateCcw, 
  AlertTriangle, 
  Flame, 
  Sparkles, 
  Beaker, 
  ShieldAlert 
} from 'lucide-react';
import { sound } from '../../services/soundService';
import { ChemMeme } from '../../data/memes';

interface SodiumWaterSimProps {
  onStateChange: (state: {
    isReacting: boolean;
    stageIndex: number;
    temperature: number;
    gasVolumeProduced: number;
    isExploded: boolean;
  }) => void;
  onTriggerMeme?: (trigger: ChemMeme['trigger']) => void;
  onTriggerSafetyAlert?: (title: string, message: string) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

export const SodiumWaterSim: React.FC<SodiumWaterSimProps> = ({
  onStateChange,
  onTriggerMeme,
  onTriggerSafetyAlert,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isReacting, setIsReacting] = useState(false);
  const [pieceSize, setPieceSize] = useState<'standard' | 'large'>('standard');
  const [temperature, setTemperature] = useState(25); // C
  const [gasVolume, setGasVolume] = useState(0); // mL H2
  const [isExploded, setIsExploded] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);

  // Physics simulation state
  const naPosRef = useRef({ x: 200, y: 140, vx: 2, vy: 0.5 });
  const naRadiusRef = useRef(10);
  const pinkTrailsRef = useRef<{ x: number; y: number; alpha: number; r: number }[]>([]);
  const bubblesRef = useRef<Particle[]>([]);
  const sparksRef = useRef<Particle[]>([]);
  const animationFrameIdRef = useRef<number>();

  const startReaction = (size: 'standard' | 'large') => {
    setPieceSize(size);
    setIsReacting(true);
    setIsExploded(false);
    setHasCompleted(false);
    setTemperature(25);
    setGasVolume(0);

    naPosRef.current = { x: 190 + Math.random() * 20, y: 140, vx: 3.5, vy: 0.8 };
    naRadiusRef.current = size === 'standard' ? 9 : 16;
    pinkTrailsRef.current = [];
    bubblesRef.current = [];
    sparksRef.current = [];

    sound.playBubblePop();
  };

  const handleReset = () => {
    setIsReacting(false);
    setIsExploded(false);
    setHasCompleted(false);
    setTemperature(25);
    setGasVolume(0);
    pinkTrailsRef.current = [];
    bubblesRef.current = [];
    sparksRef.current = [];
  };

  // 60FPS Canvas Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localTemp = temperature;
    let localGas = gasVolume;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const beakerLeft = 80;
      const beakerRight = 320;
      const beakerTop = 60;
      const beakerBottom = 260;
      const waterLevelY = 140;

      // 1. Draw Beaker Outline
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      // Lip left
      ctx.moveTo(beakerLeft - 8, beakerTop);
      ctx.lineTo(beakerLeft, beakerTop + 8);
      // Left wall
      ctx.lineTo(beakerLeft, beakerBottom - 12);
      ctx.arcTo(beakerLeft, beakerBottom, beakerLeft + 12, beakerBottom, 12);
      // Bottom
      ctx.lineTo(beakerRight - 12, beakerBottom);
      ctx.arcTo(beakerRight, beakerBottom, beakerRight, beakerBottom - 12, 12);
      // Right wall
      ctx.lineTo(beakerRight, beakerTop + 8);
      ctx.stroke();

      // Measurement graduation lines on beaker
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      for (let y = 160; y <= 240; y += 20) {
        ctx.beginPath();
        ctx.moveTo(beakerLeft + 6, y);
        ctx.lineTo(beakerLeft + 20, y);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Draw Water with Pink Solution Dispersion
      ctx.save();
      const waterGrad = ctx.createLinearGradient(0, waterLevelY, 0, beakerBottom);
      const overallPink = Math.min(0.7, pinkTrailsRef.current.length * 0.008);
      waterGrad.addColorStop(0, `rgba(6, 182, 212, ${0.25 - overallPink * 0.2})`);
      waterGrad.addColorStop(0.3, `rgba(244, 63, 94, ${overallPink * 0.7})`);
      waterGrad.addColorStop(1, `rgba(225, 29, 72, ${overallPink * 0.85})`);

      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.moveTo(beakerLeft + 2, waterLevelY);
      // Slight meniscus / water ripples
      ctx.quadraticCurveTo(200, waterLevelY + (isReacting ? Math.sin(Date.now() * 0.01) * 2 : 0), beakerRight - 2, waterLevelY);
      ctx.lineTo(beakerRight - 4, beakerBottom - 6);
      ctx.lineTo(beakerLeft + 4, beakerBottom - 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Draw Dispersing Pink Phenolphthalein Trails
      for (let i = pinkTrailsRef.current.length - 1; i >= 0; i--) {
        const tr = pinkTrailsRef.current[i];
        tr.alpha -= 0.003;
        tr.r += 0.25;
        tr.y += 0.2; // sink slowly

        ctx.save();
        ctx.fillStyle = `rgba(244, 63, 94, ${tr.alpha})`;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (tr.alpha <= 0) {
          pinkTrailsRef.current.splice(i, 1);
        }
      }

      // 4. Update and Draw H2 Bubbles
      for (let i = bubblesRef.current.length - 1; i >= 0; i--) {
        const b = bubblesRef.current[i];
        b.y += b.vy;
        b.x += b.vx;
        b.alpha -= 0.015;

        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${b.alpha})`;
        ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.4})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (b.alpha <= 0 || b.y < beakerTop) {
          bubblesRef.current.splice(i, 1);
        }
      }

      // 5. Update and Draw Reaction Sparks / Explosion
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.15; // gravity
        s.alpha -= 0.02;

        ctx.save();
        ctx.fillStyle = s.color;
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (s.alpha <= 0) {
          sparksRef.current.splice(i, 1);
        }
      }

      // 6. Draw Sodium Bead on Water Surface
      if (isReacting && naRadiusRef.current > 0.5) {
        const na = naPosRef.current;

        // Surface motion bounds
        na.x += na.vx;
        na.y = waterLevelY - 2 + Math.sin(Date.now() * 0.02) * 2;

        // Bounce off beaker walls with erratic bounce
        if (na.x < beakerLeft + 20) {
          na.vx = Math.abs(na.vx) + (Math.random() - 0.5);
          sound.playBubblePop();
        } else if (na.x > beakerRight - 20) {
          na.vx = -Math.abs(na.vx) + (Math.random() - 0.5);
          sound.playBubblePop();
        }

        // Add pink trail
        pinkTrailsRef.current.push({
          x: na.x,
          y: na.y + 4,
          alpha: 0.65,
          r: 5,
        });

        // Spawn bubbles
        bubblesRef.current.push({
          x: na.x + (Math.random() - 0.5) * 6,
          y: na.y + 2,
          vx: (Math.random() - 0.5) * 1.5,
          vy: -(1.5 + Math.random() * 2),
          radius: 1.5 + Math.random() * 2.5,
          alpha: 0.8,
          color: '#fff',
        });

        // Dissolve Na over time
        const shrinkRate = pieceSize === 'large' ? 0.035 : 0.025;
        naRadiusRef.current = Math.max(0, naRadiusRef.current - shrinkRate);

        // Increase telemetry
        localTemp = Math.min(pieceSize === 'large' ? 120 : 65, localTemp + 0.15);
        localGas = Math.min(250, localGas + 0.35);

        // Draw Molten Na Ball (Shiny silver gradient)
        ctx.save();
        const naGrad = ctx.createRadialGradient(
          na.x - naRadiusRef.current * 0.3,
          na.y - naRadiusRef.current * 0.3,
          naRadiusRef.current * 0.1,
          na.x,
          na.y,
          naRadiusRef.current
        );
        naGrad.addColorStop(0, '#ffffff');
        naGrad.addColorStop(0.4, '#e2e8f0');
        naGrad.addColorStop(0.8, '#94a3b8');
        naGrad.addColorStop(1, '#475569');

        ctx.fillStyle = naGrad;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(na.x, na.y, naRadiusRef.current, 0, Math.PI * 2);
        ctx.fill();

        // If large piece and temp > 75C, ignite yellow flame!
        if (pieceSize === 'large' && localTemp > 60) {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(na.x, na.y - naRadiusRef.current * 1.2, naRadiusRef.current * 0.8, 0, Math.PI * 2);
          ctx.fill();

          // Spawn yellow fire sparks
          for (let k = 0; k < 3; k++) {
            sparksRef.current.push({
              x: na.x,
              y: na.y - 5,
              vx: (Math.random() - 0.5) * 4,
              vy: -(Math.random() * 5 + 1),
              radius: 1.5 + Math.random() * 2,
              alpha: 0.9,
              color: '#facc15',
            });
          }
        }
        ctx.restore();

        // Trigger explosion if large piece after 3 seconds
        if (pieceSize === 'large' && localTemp > 85 && !isExploded) {
          setIsExploded(true);
          sound.playMemeBoing();
          onTriggerMeme?.('sodium_explode');
          onTriggerSafetyAlert?.(
            'Cảnh Báo Cháy Nổ: Sodium Bốc Cháy Trong Nước!',
            'Mẩu Sodium quá lớn tỏa nhiệt lượng vượt ngưỡng 97.8°C khiến khí H₂ tự bốc cháy ngọn lửa màu vàng đặc trưng (589 nm) và nổ văng giọt kiềm! Hãy luôn dùng lượng cực nhỏ.'
          );
        }

        // Reaction finished when Na completely dissolved
        if (naRadiusRef.current <= 0.6) {
          setIsReacting(false);
          setHasCompleted(true);
          sound.playSuccessChime();
        }
      }

      setTemperature(Number(localTemp.toFixed(1)));
      setGasVolume(Number(localGas.toFixed(1)));

      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    animationFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isReacting, pieceSize, isExploded]);

  // Update parent state
  useEffect(() => {
    let stageIndex = 0;
    if (isExploded) stageIndex = 3;
    else if (hasCompleted || (isReacting && gasVolume > 40)) stageIndex = 2;
    else if (isReacting) stageIndex = 1;
    else stageIndex = 0;

    onStateChange({
      isReacting,
      stageIndex,
      temperature,
      gasVolumeProduced: gasVolume,
      isExploded,
    });
  }, [isReacting, hasCompleted, isExploded, temperature, gasVolume]);

  return (
    <div className={`bg-white rounded-3xl p-4 sm:p-6 border flex flex-col items-center justify-between min-h-[480px] lab-bench-surface relative overflow-hidden transition-all duration-300 shadow-2xs ${
      isExploded ? 'border-rose-400 shadow-lg shadow-rose-100' : 'border-slate-200'
    }`}>
      
      {/* Header */}
      <div className="w-full flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isExploded ? 'bg-rose-500 animate-ping' : isReacting ? 'bg-orange-500 animate-ping' : 'bg-sky-500'}`} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Mô Phỏng Phản Ứng Na + H₂O (HTML5 Canvas 60fps)
          </span>
        </div>

        {/* Hazard Badge */}
        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center space-x-1">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span>Phản ứng tỏa nhiệt mạnh (ΔH = -368.4 kJ/mol)</span>
          </span>
        </div>
      </div>

      {/* Safety Alert Ribbon Banner */}
      <div className="w-full mt-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center space-x-2 z-10">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span className="leading-tight">
          <strong>Lưu ý an toàn:</strong> Kim loại kiềm Na có tính khử cực mạnh. Luôn dùng kẹp gắp, thấm sạch dầu khoáng và chỉ lấy mẩu nhỏ bằng hạt đậu!
        </span>
      </div>

      {/* Canvas Viewport */}
      <div className="relative w-full max-w-md flex justify-center items-center my-2">
        <canvas
          ref={canvasRef}
          width={400}
          height={300}
          className={`rounded-2xl max-w-full h-auto drop-shadow-md bg-white/70 border border-slate-300 transition-transform ${isExploded ? 'scale-[1.02] border-rose-400' : ''}`}
        />

        {/* Explosion overlay warning */}
        {isExploded && (
          <div className="absolute inset-0 bg-rose-500/10 backdrop-blur-[1px] rounded-2xl flex flex-col items-center justify-center pointer-events-none animate-pulse space-y-2">
            <div className="p-3.5 rounded-2xl bg-white border-2 border-rose-500 text-rose-800 text-xs font-bold flex items-center space-x-2.5 shadow-xl">
              <Flame className="w-5 h-5 text-amber-500 animate-bounce" />
              <div>
                <div className="text-rose-700 font-black">⚠️ CẢNH BÁO CHÁY NỔ KIM LOẠI KIỀM!</div>
                <div>Phát quang ngọn lửa Sodium (589 nm) &amp; nổ văng giọt kiềm NaOH</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="w-full bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3 z-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => startReaction('standard')}
              disabled={isReacting}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white flex items-center space-x-1.5 shadow-2xs transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Thả Mẩu Na Tiêu Chuẩn (Hạt đậu)</span>
            </button>

            <button
              onClick={() => startReaction('large')}
              disabled={isReacting}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 disabled:opacity-40 text-white flex items-center space-x-1.5 shadow-2xs transition-all"
              title="Thử nghiệm thả mẩu lớn để quan sát hiện tượng nổ và ngọn lửa vàng"
            >
              <Flame className="w-4 h-4" />
              <span>Thử Mẩu Na Lớn (Cảnh báo nổ!)</span>
            </button>
          </div>

          <button
            onClick={handleReset}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center space-x-1.5 transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại</span>
          </button>

        </div>
      </div>

    </div>
  );
};
