// src/components/simulations/ElectrolysisSim.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Zap, 
  Power, 
  RotateCcw, 
  Clock, 
  Sliders, 
  Layers, 
  Sparkles,
  Info 
} from 'lucide-react';
import { sound } from '../../services/soundService';

interface ElectrolysisSimProps {
  onStateChange: (state: {
    isPowerOn: boolean;
    stageIndex: number;
    currentAmps: number;
    elapsedSeconds: number;
    copperMassDeposited: number;
    oxygenVolumeMl: number;
    blueIntensity: number;
  }) => void;
}

export const ElectrolysisSim: React.FC<ElectrolysisSimProps> = ({
  onStateChange,
}) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [isPowerOn, setIsPowerOn] = useState(false);
  const [currentAmps, setCurrentAmps] = useState(2.0); // 0.5 to 3.0 A
  const [elapsedSeconds, setElapsedSeconds] = useState(0); // seconds

  // Faraday's Law calculations:
  // m_Cu = (A * I * t) / (n * F) = (64 * I * t) / (2 * 96500)
  const F = 96500;
  const copperMassDeposited = Number(((64 * currentAmps * elapsedSeconds) / (2 * F)).toFixed(4));

  // V_O2 (đkc ở 25°C 1 bar: 24.79 L/mol)
  // n_O2 = (I * t) / (4 * F)
  const oxygenVolumeMl = Number((((currentAmps * elapsedSeconds) / (4 * F)) * 24790).toFixed(2));

  // Blue color intensity fades from 1.0 down to 0.15 over 60 seconds of high current
  const maxMolesCu = 0.05; // 100mL 0.5M = 0.05 mol Cu2+
  const consumedMolesCu = copperMassDeposited / 64;
  const blueIntensity = Math.max(0.12, 1 - (consumedMolesCu / maxMolesCu) * 0.9);

  // Timer interval when power is ON
  useEffect(() => {
    if (!isPowerOn) return;

    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
      sound.playBubblePop();
    }, 1000);

    return () => clearInterval(timer);
  }, [isPowerOn]);

  // Stage determination
  useEffect(() => {
    let stageIndex = 0;
    if (!isPowerOn && elapsedSeconds === 0) stageIndex = 0;
    else if (isPowerOn && elapsedSeconds <= 10) stageIndex = 1;
    else if (elapsedSeconds > 10 && elapsedSeconds <= 45) stageIndex = 2;
    else stageIndex = 3;

    onStateChange({
      isPowerOn,
      stageIndex,
      currentAmps,
      elapsedSeconds,
      copperMassDeposited,
      oxygenVolumeMl,
      blueIntensity,
    });
  }, [isPowerOn, elapsedSeconds, currentAmps, copperMassDeposited, oxygenVolumeMl, blueIntensity]);

  const handleTogglePower = () => {
    setIsPowerOn(prev => !prev);
    sound.playDropSound();
  };

  const handleReset = () => {
    setIsPowerOn(false);
    setElapsedSeconds(0);
    sound.playDropSound();
  };

  // Cathode copper coating thickness in px (0 to 8px)
  const copperLayerThickness = Math.min(8, (copperMassDeposited / 0.5) * 8);

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-2xs flex flex-col items-center justify-between min-h-[480px] lab-bench-surface relative overflow-hidden">
      
      {/* Header */}
      <div className="w-full flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isPowerOn ? 'bg-amber-500 animate-ping' : 'bg-slate-400'}`} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {isEn ? 'CuSO₄ Solution Electrolysis (Inert Electrodes)' : 'Hệ Thống Điện Phân Dung Dịch CuSO₄ Điện Cực Trơ'}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
            isPowerOn
              ? 'bg-amber-50 text-amber-800 border-amber-300 animate-pulse'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}>
            {isPowerOn
              ? (isEn ? '⚡ DC CURRENT ACTIVE' : '⚡ DÒNG ĐIỆN ĐANG CHẠY')
              : (isEn ? 'DC POWER OFF' : 'ĐÃ NGẮT NGUỒN DC')}
          </span>
        </div>
      </div>

      {/* Main Visual Stage: DC Power Supply + Beaker + 2 Electrodes */}
      <div className="relative w-full max-w-md h-80 flex flex-col items-center justify-center my-2">
        
        {/* DC Power Supply Unit (Nguồn điện một chiều 0-12V) */}
        <div className="w-64 h-16 rounded-xl bg-slate-900 border-2 border-slate-700 shadow-xl flex items-center justify-between px-4 z-20 mb-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTogglePower}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shadow-md ${
                isPowerOn
                  ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                  : 'bg-rose-600 text-white'
              }`}
              title={isEn ? 'Toggle DC Power' : 'Bật / Tắt nguồn điện'}
            >
              <Power className="w-5 h-5" />
            </button>
            <div className="text-[10px] font-mono leading-tight">
              <div className="font-bold text-slate-200">DC SUPPLY</div>
              <div className={isPowerOn ? 'text-emerald-400' : 'text-slate-500'}>
                {isPowerOn ? 'ON 12.0V' : 'STANDBY'}
              </div>
            </div>
          </div>

          {/* Digital Ammeter Display */}
          <div className="bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 font-mono text-center">
            <div className="text-[9px] text-slate-400 uppercase">Ammeter</div>
            <div className="text-base font-black text-amber-400">
              {isPowerOn ? currentAmps.toFixed(2) : '0.00'} <span className="text-xs">A</span>
            </div>
          </div>
        </div>

        {/* Wires connecting power supply to electrodes */}
        <div className="w-56 h-6 relative z-10 flex justify-between px-8">
          {/* Negative Wire (Black/Blue - to Cathode) */}
          <div className="w-1.5 h-8 bg-blue-500 rounded-b shadow-sm shadow-blue-500" />
          {/* Positive Wire (Red - to Anode) */}
          <div className="w-1.5 h-8 bg-rose-500 rounded-b shadow-sm shadow-rose-500" />
        </div>

        {/* Beaker with CuSO4 Solution & Electrodes */}
        <div className="relative w-64 h-48 border-x-4 border-b-4 border-slate-400/50 rounded-b-3xl bg-slate-900/30 overflow-hidden flex flex-col justify-end">
          
          {/* Blue CuSO4 liquid that pales over time */}
          <div
            className="w-full transition-colors duration-500 relative flex items-center justify-between px-10"
            style={{
              height: '75%',
              backgroundColor: `rgba(2, 132, 199, ${blueIntensity})`,
            }}
          >
            {/* Water level line */}
            <div className="absolute top-0 inset-x-0 h-1 bg-cyan-300/40" />

            {/* CATHODE (-) on the Left: Deposits reddish copper */}
            <div className="relative w-6 h-36 bg-slate-800 border-2 border-slate-600 rounded-t-sm flex items-center justify-center -top-6">
              {/* Copper Deposition Layer */}
              {copperMassDeposited > 0 && (
                <div
                  className="absolute inset-y-0 inset-x-[-3px] rounded bg-gradient-to-r from-amber-700 via-orange-600 to-amber-700 border border-orange-500 shadow-md shadow-orange-900 transition-all duration-300"
                  style={{ opacity: Math.min(1, copperMassDeposited / 0.05) }}
                />
              )}
              {/* Cathode Label */}
              <span className="absolute bottom-2 text-[9px] font-bold font-mono text-white bg-slate-950/85 px-1.5 py-0.5 rounded z-10 whitespace-nowrap">
                Cathode (-)
              </span>
            </div>

            {/* ANODE (+) on the Right: Bubbles tiny O2 gas */}
            <div className="relative w-6 h-36 bg-slate-800 border-2 border-slate-600 rounded-t-sm flex items-center justify-center -top-6">
              {/* O2 Bubbles rising when power is on */}
              {isPowerOn && (
                <div className="absolute inset-0 flex flex-col justify-around items-center overflow-hidden pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full bg-white/80 animate-bubble"
                      style={{
                        animationDelay: `${i * 0.3}s`,
                        animationDuration: '1.8s',
                      }}
                    />
                  ))}
                </div>
              )}
              {/* Anode Label */}
              <span className="absolute bottom-2 text-[9px] font-bold font-mono text-white bg-slate-950/85 px-1.5 py-0.5 rounded z-10 whitespace-nowrap">
                Anode (+)
              </span>
            </div>

            {/* Dissolved Ions Visual Hints */}
            <div className="absolute bottom-3 inset-x-0 flex justify-center space-x-6 text-[10px] font-mono text-cyan-200/50 pointer-events-none">
              <span>Cu²⁺ ➔ (-)</span>
              <span>(+) 🠔 H₂O</span>
            </div>

          </div>

        </div>

      </div>

      {/* Interactive Controls Bar */}
      <div className="w-full bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3 z-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Current Adjustment Slider */}
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <Sliders className="w-4 h-4 text-sky-600" />
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-700">{isEn ? 'Current I:' : 'Cường độ dòng I:'}</span>
              <span className="text-xs font-mono font-bold text-amber-600 min-w-12">
                {currentAmps.toFixed(1)} A
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={currentAmps}
              onChange={(e) => setCurrentAmps(Number(e.target.value))}
              disabled={isPowerOn}
              className="w-24 sm:w-32 accent-amber-500"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 font-bold">
              <Clock className="w-3.5 h-3.5 text-sky-600" />
              <span>{isEn ? `Time: ${elapsedSeconds}s` : `Thời gian: ${elapsedSeconds}s`}</span>
            </div>

            <button
              onClick={handleTogglePower}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-2xs transition-colors ${
                isPowerOn
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isPowerOn ? (isEn ? 'Power OFF' : 'Ngắt điện') : (isEn ? 'Power ON' : 'Bật điện')}</span>
            </button>

            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center space-x-1 transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Reset' : 'Làm lại'}</span>
            </button>
          </div>

        </div>
      </div>

    </div>
  );
};
