// src/components/virtual-lab/InteractiveBenchCanvas.tsx
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Flame, 
  RotateCw, 
  Trash2, 
  Thermometer, 
  Droplet, 
  Sparkles,
  Scale,
  Waves,
  Zap,
} from 'lucide-react';
import { VesselType, VESSEL_OPTIONS } from '../../data/virtualLabData';
import { LabReactionResult, VesselState } from '../../services/virtualLabEngine';

interface InteractiveBenchCanvasProps {
  vesselState: VesselState;
  physics: LabReactionResult;
  onSelectVessel: (type: VesselType) => void;
  onClearVessel: () => void;
  onAddWater: () => void;
  onManualStir: () => void;
  onToggleBurner: () => void;
  onToggleHotplate: () => void;
  onToggleStirrer: () => void;
}

export const InteractiveBenchCanvas: React.FC<InteractiveBenchCanvasProps> = ({
  vesselState,
  physics,
  onSelectVessel,
  onClearVessel,
  onAddWater,
  onManualStir,
  onToggleBurner,
  onToggleHotplate,
  onToggleStirrer,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  const currentVessel = VESSEL_OPTIONS.find((v) => v.id === vesselState.vesselType) || VESSEL_OPTIONS[0];

  // Liquid height percentage (clamped between 0 and 88%)
  const fillPercentage = useMemo(() => {
    if (physics.totalVolumeMl <= 0) return 0;
    return Math.min(88, Math.max(12, (physics.totalVolumeMl / currentVessel.capacityMl) * 82));
  }, [physics.totalVolumeMl, currentVessel.capacityMl]);

  // Generate randomized bubble parameters for smooth effervescence
  const bubbles = useMemo(() => {
    if (!physics.gasEffect?.isGenerating && !physics.isBoiling) return [];
    const count = physics.gasEffect?.intensity === 'violent' ? 24 : 12;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: 14 + Math.random() * 72, // percent
      duration: 0.65 + Math.random() * 0.85, // seconds
      driftX: -8 + Math.random() * 16, // px
      delay: Math.random() * 1.2,
      size: 4 + Math.random() * 6, // px
    }));
  }, [physics.gasEffect, physics.isBoiling]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-md flex flex-col h-full overflow-hidden relative">
      
      {/* Top Glassware Selector Bar - Clean Studio Glass */}
      <div className="p-3 sm:p-3.5 border-b border-slate-100 bg-slate-50/80 backdrop-blur-md flex items-center justify-between overflow-x-auto no-scrollbar gap-3 z-30">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-widest mr-1 whitespace-nowrap flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 animate-pulse"></span>
            <span>{t('virtualLab.tools.vesselLabel', 'Dụng Cụ:')}</span>
          </span>
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
            {VESSEL_OPTIONS.map((v) => {
              const isSelected = vesselState.vesselType === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => onSelectVessel(v.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                    isSelected
                      ? 'bg-cyan-600 text-white font-bold shadow-sm ring-2 ring-cyan-400'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 shadow-2xs'
                  }`}
                >
                  {v.name[currentLang] || v.name.vi}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={onAddWater}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 border border-cyan-200 hover:bg-cyan-100 flex items-center space-x-1.5 transition-all active:scale-95 shadow-2xs"
            title="Thêm nhanh 25mL Nước cất tinh khiết"
          >
            <Droplet className="w-3.5 h-3.5 text-cyan-600" />
            <span className="hidden sm:inline">{t('virtualLab.tools.addWater', '+ Nước cất (25mL)')}</span>
          </button>

          <button
            onClick={onClearVessel}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 flex items-center space-x-1.5 transition-all active:scale-95 shadow-2xs"
            title="Rửa sạch bình thí nghiệm"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden sm:inline">{t('virtualLab.tools.rinse', 'Rửa Sạch')}</span>
          </button>
        </div>
      </div>

      {/* Main Bench Work Area - Clean Light Lab Studio */}
      <div 
        className="relative flex-1 p-6 flex flex-col items-center justify-end min-h-[500px] overflow-hidden select-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 20%, #f0fdfa 0%, #f8fafc 60%, #e2e8f0 100%)',
          backgroundImage: `
            radial-gradient(ellipse at 50% 25%, rgba(6, 182, 212, 0.08) 0%, transparent 65%),
            linear-gradient(to right, rgba(148, 163, 184, 0.12) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 24px 24px, 24px 24px',
        }}
      >
        
        {/* Real-time Status Telemetry Cluster Floating Top */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-20">
          
          {/* Analytical Telemetry Cluster (Digital OLED Instruments) */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* pH Meter Badge */}
            <div className="bg-white/95 backdrop-blur-xl px-3 py-1.5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-2 pointer-events-auto">
              <span className={`w-2 h-2 rounded-full ${physics.phValue < 6 ? 'bg-rose-500 shadow-sm' : physics.phValue > 8 ? 'bg-indigo-500 shadow-sm' : 'bg-emerald-500 shadow-sm'} animate-pulse`} />
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                {t('virtualLab.telemetry.phMeter', 'pH Bút Đo')}
              </span>
              <span
                className={`text-sm font-black font-mono tracking-tight ${
                  physics.phValue < 6
                    ? 'text-rose-600'
                    : physics.phValue > 8
                    ? 'text-indigo-600'
                    : 'text-emerald-600'
                }`}
              >
                {physics.phValue.toFixed(2)}
              </span>
              <span className="text-[10px] font-semibold text-slate-500 hidden sm:inline">
                {physics.phValue < 6 
                  ? `(${isEn ? 'Acid' : 'Axit'})` 
                  : physics.phValue > 8 
                  ? `(${isEn ? 'Base' : 'Kiềm'})` 
                  : `(${isEn ? 'Neutral' : 'Trung tính'})`}
              </span>
            </div>

            {/* Digital Thermometer */}
            <div className="bg-white/95 backdrop-blur-xl px-3 py-1.5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-2 pointer-events-auto">
              <Thermometer
                className={`w-4 h-4 ${
                  physics.temperature > 60
                    ? 'text-rose-600 animate-pulse'
                    : physics.temperature > 35
                    ? 'text-amber-600'
                    : 'text-cyan-600'
                }`}
              />
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                {t('virtualLab.telemetry.thermometer', 'Nhiệt Độ')}
              </span>
              <span className="text-sm font-black font-mono text-slate-900">
                {physics.temperature.toFixed(1)}°C
              </span>
              {physics.isBoiling && (
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-rose-600 text-white animate-pulse shadow-sm">
                  {isEn ? 'BOILING' : 'ĐANG SÔI'}
                </span>
              )}
            </div>

            {/* Analytical Balance Total Mass */}
            <div className="bg-white/95 backdrop-blur-xl px-3 py-1.5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-2 pointer-events-auto">
              <Scale className="w-4 h-4 text-cyan-600" />
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                {t('virtualLab.telemetry.balance', 'Khối Lượng')}
              </span>
              <span className="text-sm font-black font-mono text-cyan-700">
                {physics.totalMassGrams.toFixed(1)} g
              </span>
            </div>

          </div>

          {/* Liquid Volume Badge */}
          <div className="bg-white/95 backdrop-blur-xl px-3.5 py-1.5 rounded-2xl border border-cyan-300 shadow-sm flex items-center space-x-2 pointer-events-auto">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              {t('virtualLab.telemetry.volume', 'Thể Tích')}:
            </span>
            <span className="text-sm font-black font-mono text-cyan-700">
              {physics.totalVolumeMl.toFixed(1)} mL
            </span>
          </div>

        </div>

        {/* --- LABORATORY BENCH RIG (GLASSWARE & APPARATUS) --- */}
        <div className="relative flex flex-col items-center justify-end z-10 w-full max-w-sm mb-4">
          
          {/* Gas & Steam Clouds Rising */}
          {physics.gasEffect?.isGenerating && (
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 flex flex-col items-center pointer-events-none z-30">
              <div 
                className="w-20 h-20 rounded-full blur-xl animate-smoke-puff opacity-70"
                style={{ backgroundColor: physics.gasEffect.color || 'rgba(255,255,255,0.85)' }}
              />
              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-slate-900 text-cyan-300 shadow-md border border-cyan-400 animate-bounce">
                ⚡ {physics.gasEffect.gasName} ({physics.gasEffect.gasFormula}↑)
              </span>
            </div>
          )}

          {/* Vapor when warm */}
          {physics.hasVapor && !physics.gasEffect?.isGenerating && (
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 pointer-events-none opacity-50">
              <div className="w-16 h-16 rounded-full bg-cyan-300/40 blur-lg animate-smoke-puff" />
            </div>
          )}

          {/* --- THE REACTION VESSEL (GLASSWARE) --- */}
          <div className="relative flex justify-center items-end">
            
            {/* Beaker / Flask / Tube Container */}
            <div
              className={`relative overflow-hidden transition-all duration-300 ${
                vesselState.vesselType.includes('test_tube')
                  ? 'w-16 h-60 rounded-b-full border-2 border-cyan-500/60 bg-gradient-to-b from-white/80 via-cyan-50/20 to-blue-50/30 backdrop-blur-xs'
                  : vesselState.vesselType === 'flask_250'
                  ? 'w-44 h-56 rounded-b-2xl border-2 border-cyan-500/60 bg-gradient-to-b from-white/80 via-cyan-50/20 to-blue-50/30 backdrop-blur-xs'
                  : 'w-44 h-56 rounded-b-3xl border-2 border-cyan-500/60 bg-gradient-to-b from-white/80 via-cyan-50/20 to-blue-50/30 backdrop-blur-xs'
              }`}
              style={{
                boxShadow: 'inset 0 0 20px rgba(6, 182, 212, 0.12), 0 15px 30px rgba(0, 0, 0, 0.12)',
              }}
            >
              {/* Glass Graduated Markings (High-contrast scientific ruler) */}
              <div className="absolute right-1 top-6 bottom-8 w-5 flex flex-col justify-between pointer-events-none z-20">
                <span className="text-[9px] font-mono font-bold text-slate-500 border-b border-cyan-400/60 pr-1 text-right">250</span>
                <span className="text-[9px] font-mono font-bold text-slate-500 border-b border-cyan-400/60 pr-1 text-right">200</span>
                <span className="text-[9px] font-mono font-bold text-slate-500 border-b border-cyan-400/60 pr-1 text-right">150</span>
                <span className="text-[9px] font-mono font-bold text-slate-500 border-b border-cyan-400/60 pr-1 text-right">100</span>
                <span className="text-[9px] font-mono font-bold text-slate-500 border-b border-cyan-400/60 pr-1 text-right">50</span>
              </div>

              {/* Silver Mirror Coating Animation */}
              {physics.hasSilverMirror && (
                <div className="absolute inset-0 z-25 bg-gradient-to-tr from-slate-200 via-white to-slate-300 opacity-95 border-4 border-slate-200 flex items-center justify-center pointer-events-none animate-fade-in shadow-[inset_0_0_30px_rgba(255,255,255,0.9)]">
                  <div className="text-center p-2">
                    <Sparkles className="w-7 h-7 text-amber-500 mx-auto animate-pulse" />
                    <span className="text-[11px] font-black uppercase text-slate-900 tracking-wider">
                      {isEn ? 'Silver Mirror Ag↓' : 'Gương Bạc Ag↓'}
                    </span>
                  </div>
                </div>
              )}

              {/* Glass Reflection Highlight */}
              <div className="absolute left-2 top-2 bottom-2 w-2 rounded-full bg-gradient-to-r from-white/60 to-transparent pointer-events-none z-20" />

              {/* Liquid Column */}
              {fillPercentage > 0 && (
                <div
                  className="absolute bottom-0 left-0 right-0 transition-all duration-500 ease-out flex flex-col justify-end overflow-hidden"
                  style={{
                    height: `${fillPercentage}%`,
                    backgroundColor: physics.apparentLiquidColor,
                    backgroundImage: `linear-gradient(to top, rgba(0, 0, 0, 0.15) 0%, transparent 60%, rgba(255, 255, 255, 0.3) 100%)`,
                    boxShadow: 'inset 0 4px 14px rgba(255, 255, 255, 0.6), inset 0 -4px 12px rgba(0, 0, 0, 0.2)',
                  }}
                >
                  {/* Two-layer separation for Esters */}
                  {physics.hasLayerSeparation && (
                    <div className="absolute top-0 left-0 right-0 h-4 bg-amber-200/90 border-b-2 border-amber-400 z-20 flex items-center justify-center">
                      <span className="text-[8px] font-extrabold text-amber-950 uppercase tracking-tighter">
                        {isEn ? 'Ester Top Layer' : 'Lớp Este Thơm'}
                      </span>
                    </div>
                  )}

                  {/* Liquid Meniscus Curve Top (Illuminated visible fluid line!) */}
                  <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-cyan-400 to-transparent border-t-2 border-cyan-400 shadow-sm transform -translate-y-1/2 pointer-events-none z-20" />

                  {/* Effervescent Rising Bubbles */}
                  {bubbles.map((b) => (
                    <div
                      key={b.id}
                      className="absolute rounded-full bg-white/90 border border-cyan-200 pointer-events-none animate-bubble-rise"
                      style={{
                        left: `${b.left}%`,
                        width: `${b.size}px`,
                        height: `${b.size}px`,
                        animationDuration: `${b.duration}s`,
                        animationDelay: `${b.delay}s`,
                      }}
                    />
                  ))}

                  {/* Spinning Magnetic Stirrer Bar */}
                  {vesselState.stirrerRpm > 0 && (
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-8 h-2 rounded-full bg-white border border-slate-300 shadow-md animate-spin duration-200 z-15" />
                  )}

                  {/* Floating Precipitate Flakes */}
                  {physics.precipitateEffect?.isFormed && (
                    <div className="absolute inset-x-2 bottom-0 h-14 overflow-hidden pointer-events-none flex flex-wrap gap-1 items-end justify-center pb-1 z-25">
                      <div
                        className="w-full h-4 rounded-b-xl opacity-90 shadow-sm"
                        style={{ backgroundColor: physics.precipitateEffect.color }}
                      />
                      <span className="text-[9px] font-bold text-slate-900 bg-white/95 px-2 py-0.5 rounded-full border border-slate-300 shadow-sm">
                        {physics.precipitateEffect.name}
                      </span>
                    </div>
                  )}

                  {/* Sinking Metals (Zn, Fe, Cu, Mg) lying at bottom */}
                  {physics.metalSolids?.filter(m => m.id !== 'solid_na').map((metal) => (
                    <div key={metal.id} className="absolute bottom-1 inset-x-3 flex flex-col items-center pointer-events-none z-25">
                      {/* Metal Granules/Chips Graphic */}
                      <div className="flex items-center space-x-1.5 pb-0.5">
                        {metal.id === 'solid_fe' ? (
                          <div
                            className="w-8 h-3 rounded shadow-md border border-black/30"
                            style={{ backgroundColor: metal.color }}
                            title={metal.name}
                          />
                        ) : metal.id === 'solid_cu' ? (
                          <div
                            className="w-7 h-3 rounded-full shadow-md border border-amber-300"
                            style={{ backgroundColor: metal.color }}
                            title={metal.name}
                          />
                        ) : metal.id === 'solid_zn' ? (
                          <div className="flex space-x-1">
                            <div className="w-3 h-3 rounded-full shadow-md border border-slate-300" style={{ backgroundColor: metal.color }} />
                            <div className="w-3.5 h-3 rounded-md shadow-md border border-slate-300" style={{ backgroundColor: metal.color }} />
                          </div>
                        ) : (
                          <div
                            className="w-6 h-2.5 rounded shadow-md border border-black/30"
                            style={{ backgroundColor: metal.color }}
                            title={metal.name}
                          />
                        )}
                      </div>

                      {/* Fizzing bubbles from reacting metal */}
                      {metal.isReacting && (
                        <div className="flex space-x-2 -mt-1 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-ping" />
                          <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-ping delay-100" />
                          <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-ping delay-200" />
                        </div>
                      )}

                      {/* Metal Reaction Status Pill */}
                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md shadow-sm border truncate max-w-[90%] ${
                        metal.isReacting
                          ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}>
                        {metal.isReacting ? '⚡ ' : '🔹 '}{metal.name}: {metal.statusText}
                      </span>
                    </div>
                  ))}

                  {/* Skimming Sodium Bead (Na) */}
                  {physics.sodiumEffect?.isSkimming && (
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-tr from-slate-200 via-white to-amber-200 border-2 border-amber-400 shadow-sm animate-bounce flex items-center justify-center z-30">
                      <Flame className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                    </div>
                  )}

                </div>
              )}

              {/* Metal Granules when liquid is empty */}
              {fillPercentage === 0 && physics.metalSolids?.length > 0 && (
                <div className="absolute bottom-2 inset-x-2 flex flex-col items-center pointer-events-none z-20">
                  <div className="flex items-center space-x-1 pb-1">
                    {physics.metalSolids.map((metal) => (
                      <div
                        key={metal.id}
                        className="w-3.5 h-3 rounded-md shadow-md border border-slate-300"
                        style={{ backgroundColor: metal.color }}
                        title={metal.name}
                      />
                    ))}
                  </div>
                  <span className="text-[9px] font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                    {physics.metalSolids.map(m => m.formula).join(', ')} (Kim loại hạt)
                  </span>
                </div>
              )}

            </div>

            {/* Direct Fluid Level Pointer Callout Arrow (Right side of vessel) */}
            {fillPercentage > 0 && (
              <div 
                className="absolute -right-24 z-30 transition-all duration-500 ease-out flex items-center space-x-1 pointer-events-none"
                style={{ bottom: `${fillPercentage}%` }}
              >
                <div className="w-4 h-0.5 bg-cyan-600 shadow-sm" />
                <div className="px-2 py-0.5 rounded-md bg-white border border-cyan-400 shadow-sm flex items-center space-x-1 text-[10px] font-mono font-bold text-cyan-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 animate-ping"></span>
                  <span>{physics.totalVolumeMl} mL</span>
                </div>
              </div>
            )}

          </div>

          {/* Apparatus Base: Burner / Hotplate / Stand */}
          <div className="w-56 flex flex-col items-center mt-0.5">
            
            {/* Bunsen Flame when Active */}
            {vesselState.burnerFlameType !== 'none' && (
              <div className="flex flex-col items-center -mb-1 pointer-events-none">
                <div
                  className={`w-7 h-14 rounded-full blur-[2px] animate-pulse ${
                    vesselState.burnerFlameType === 'blue'
                      ? 'bg-gradient-to-t from-blue-600 via-cyan-400 to-indigo-500 shadow-lg'
                      : 'bg-gradient-to-t from-amber-600 via-orange-400 to-yellow-300 shadow-lg'
                  }`}
                />
              </div>
            )}

            {/* Heating Plate Coils when Heated */}
            {vesselState.isHeatedByHotplate && (
              <div className="w-48 h-3 rounded-full bg-rose-500 shadow-sm animate-pulse mb-0.5" />
            )}

            {/* Precision Analytical Balance Base Platter */}
            <div className="w-56 h-8 rounded-2xl bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 border border-slate-300 shadow-md flex items-center justify-between px-3">
              <span className="text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">
                LABVERSE 500G
              </span>
              <div className="bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800 shadow-inner">
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {physics.totalMassGrams.toFixed(1)}g
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* --- LOWER BENCH APPARATUS TOGGLES --- */}
        <div className="w-full max-w-lg bg-white/95 backdrop-blur-xl p-2.5 rounded-2xl border border-slate-200 shadow-md flex items-center justify-between gap-2 z-20">
          
          {/* Glass Rod Stir */}
          <button
            onClick={onManualStir}
            className="flex-1 py-2 px-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center space-x-1.5 transition-all active:scale-95 shadow-2xs"
            title="Dùng đũa thủy tinh khuấy đều dung dịch"
          >
            <RotateCw className="w-3.5 h-3.5 text-cyan-600" />
            <span className="hidden sm:inline">{t('virtualLab.tools.stir', 'Khuấy Đũa')}</span>
          </button>

          {/* Magnetic Stirrer */}
          <button
            onClick={onToggleStirrer}
            className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center space-x-1.5 shadow-2xs ${
              vesselState.stirrerRpm > 0
                ? 'bg-cyan-600 text-white font-bold shadow-sm ring-2 ring-cyan-400'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
            title="Bật/Tắt máy khuấy từ tự động"
          >
            <Waves className={`w-3.5 h-3.5 ${vesselState.stirrerRpm > 0 ? 'animate-spin text-white' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">{t('virtualLab.tools.stirrer', 'Khuấy Từ')}</span>
            <span className="text-[10px] font-mono">
              {vesselState.stirrerRpm > 0 ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Bunsen Burner */}
          <button
            onClick={onToggleBurner}
            className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center space-x-1.5 shadow-2xs ${
              vesselState.burnerFlameType !== 'none'
                ? 'bg-orange-500 text-white font-bold shadow-sm ring-2 ring-orange-400'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
            title="Bật/Tắt Đèn Bunsen"
          >
            <Flame className={`w-3.5 h-3.5 ${vesselState.burnerFlameType !== 'none' ? 'animate-bounce text-white' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">{t('virtualLab.tools.burner', 'Đèn Bunsen')}</span>
            <span className="text-[10px] font-mono">
              {vesselState.burnerFlameType === 'blue' ? 'BLUE' : vesselState.burnerFlameType === 'yellow' ? 'YEL' : 'OFF'}
            </span>
          </button>

          {/* Hotplate */}
          <button
            onClick={onToggleHotplate}
            className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center space-x-1.5 shadow-2xs ${
              vesselState.isHeatedByHotplate
                ? 'bg-rose-600 text-white font-bold shadow-sm ring-2 ring-rose-400'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
            title="Bật/Tắt Bếp Điện Gia Nhiệt"
          >
            <Zap className={`w-3.5 h-3.5 ${vesselState.isHeatedByHotplate ? 'text-white animate-pulse' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">{t('virtualLab.tools.hotplate', 'Bếp Nhiệt')}</span>
            <span className="text-[10px] font-mono">
              {vesselState.isHeatedByHotplate ? `${vesselState.hotplateTempSetting}°C` : 'OFF'}
            </span>
          </button>

        </div>

      </div>

    </div>
  );
};
