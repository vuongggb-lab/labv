// src/components/practice/PhysicsSimulatorModule.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Atom, 
  Play, 
  RotateCcw, 
  Info, 
  Sliders, 
  Compass, 
  Zap, 
  Activity,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { physicsEngine } from '../../services/physicsEngine';

export const PhysicsSimulatorModule: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [activeSubTab, setActiveSubTab] = useState<'inclined' | 'circuit' | 'projectile'>('inclined');

  // --- 1. Mặt phẳng nghiêng ---
  const [angle, setAngle] = useState(30);
  const [mass, setMass] = useState(2);
  const [muStatic, setMuStatic] = useState(0.4);
  const [muKinetic, setMuKinetic] = useState(0.25);
  const inclinedResult = physicsEngine.calculateInclinedPlaneMotion({
    angleDegrees: angle,
    massKg: mass,
    muStatic,
    muKinetic,
    g: 9.8,
  });

  // --- 2. Mạch điện Ohm ---
  const [circuitType, setCircuitType] = useState<'series' | 'parallel'>('series');
  const [voltage, setVoltage] = useState(12);
  const [r1, setR1] = useState(10);
  const [r2, setR2] = useState(20);
  const [r3, setR3] = useState(30);

  const seriesResult = physicsEngine.calculateSeriesCircuit([r1, r2, r3], voltage);
  const parallelResult = physicsEngine.calculateParallelCircuit([r1, r2, r3], voltage);
  const currentCircuit = circuitType === 'series' ? seriesResult : parallelResult;

  // --- 3. Ném ngang & Rơi tự do ---
  const [height, setHeight] = useState(45);
  const [v0, setV0] = useState(15);
  const projectileResult = physicsEngine.calculateHorizontalProjectile(v0, height, 9.8);

  return (
    <div className="space-y-6">
      {/* Subtab selection */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'inclined', label: isEn ? '1. Inclined Plane & Friction (Newton)' : '1. Mặt Phẳng Nghiêng & Ma Sát (Newton)', icon: Compass },
          { id: 'circuit', label: isEn ? '2. DC Circuits & Ohm’s Law' : '2. Mạch Điện Một Chiều & Định Luật Ohm', icon: Zap },
          { id: 'projectile', label: isEn ? '3. Horizontal Projectile & Free Fall' : '3. Ném Ngang & Rơi Tự Do (Động Học)', icon: Activity },
        ].map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id as typeof activeSubTab)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === item.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-cyan-400" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: MẶT PHẲNG NGHIÊNG */}
      {activeSubTab === 'inclined' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-cyan-600" />
                <span>{isEn ? 'Mechanics Parameters (Grade 10)' : 'Tham Số Cơ Học (KHTN 10)'}</span>
              </h3>
              <button
                onClick={() => {
                  setAngle(30);
                  setMass(2);
                  setMuStatic(0.4);
                  setMuKinetic(0.25);
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-cyan-600 flex items-center space-x-1"
                title={isEn ? 'Restore defaults' : 'Khôi phục mặc định'}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isEn ? 'Reset' : 'Đặt lại'}</span>
              </button>
            </div>

            {/* Slider 1: Góc nghiêng */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">{isEn ? 'Incline Angle (θ):' : 'Góc nghiêng mặt phẳng (θ):'}</span>
                <span className="font-mono font-bold text-cyan-700">{angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                step={1}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0° (Ngang)</span>
                <span>45°</span>
                <span>75° (Dốc đứng)</span>
              </div>
            </div>

            {/* Slider 2: Khối lượng */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Khối lượng vật (m):</span>
                <span className="font-mono font-bold text-cyan-700">{mass} kg</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={10}
                step={0.2}
                value={mass}
                onChange={(e) => setMass(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0.2 kg</span>
                <span>5 kg</span>
                <span>10 kg</span>
              </div>
            </div>

            {/* Slider 3: Hệ số ma sát nghỉ */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Hệ số ma sát nghỉ (μs):</span>
                <span className="font-mono font-bold text-indigo-700">{muStatic.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.9}
                step={0.05}
                value={muStatic}
                onChange={(e) => setMuStatic(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0.05 (Băng trơn)</span>
                <span>0.4 (Gỗ-Gỗ)</span>
                <span>0.9 (Cao su bám)</span>
              </div>
            </div>

            {/* Slider 4: Hệ số ma sát trượt */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Hệ số ma sát trượt (μk):</span>
                <span className="font-mono font-bold text-amber-700">{muKinetic.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.02}
                max={0.7}
                step={0.02}
                value={muKinetic}
                onChange={(e) => setMuKinetic(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0.02</span>
                <span>μk luôn &lt; μs</span>
                <span>0.7</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <div className="font-bold text-slate-800 flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-cyan-600" />
                <span>Quy Tắc Vật Lý THPT:</span>
              </div>
              <p>Vật chỉ bắt đầu trượt khi: <code className="font-mono text-cyan-800 font-bold">tan(θ) &gt; μs</code>. Khi đã trượt, gia tốc được tính bằng: <code className="font-mono text-cyan-800 font-bold">a = g·(sinθ - μk·cosθ)</code>.</p>
            </div>
          </div>

          {/* Visual & Results Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* SVG Visual Model */}
            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-sm relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  Mô Hình Phân Tích Lực Vector (FBD)
                </span>
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase ${
                  inclinedResult.isStationary 
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {inclinedResult.isStationary ? 'VẬT ĐỨNG YÊN (CÂN BẰNG)' : 'VẬT TRƯỢT XUỐNG DỐC'}
                </span>
              </div>

              {/* Dynamic SVG Ramp */}
              <div className="h-64 w-full flex items-center justify-center relative">
                <svg viewBox="0 0 400 220" className="w-full h-full max-w-md">
                  {/* Ground line */}
                  <line x1="20" y1="200" x2="380" y2="200" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />
                  
                  {/* Ramp triangle */}
                  {/* Base from x=50,y=200 to x=350,y=200 */}
                  {/* Height calculated by angle: length = 300 */}
                  {(() => {
                    const rampBase = 300;
                    const rad = (angle * Math.PI) / 180;
                    const rampHeight = Math.min(160, Math.tan(rad) * rampBase * 0.7);
                    const topX = 350 - rampBase * 0.7;
                    const topY = 200 - rampHeight;

                    // Block position along ramp
                    const blockProgress = 0.55;
                    const blockX = 350 - (350 - topX) * blockProgress;
                    const blockY = 200 - (200 - topY) * blockProgress;

                    return (
                      <g>
                        {/* Ramp surface */}
                        <polygon
                          points={`350,200 ${topX},${topY} ${topX},200`}
                          fill="rgba(6, 182, 212, 0.15)"
                          stroke="#0891b2"
                          strokeWidth="2.5"
                        />
                        {/* Angle arc */}
                        <path
                          d={`M 330 200 A 20 20 0 0 0 ${350 - 20 * Math.cos(rad)} ${200 - 20 * Math.sin(rad)}`}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="2"
                        />
                        <text x={315} y={192} fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="bold">
                          {angle}°
                        </text>

                        {/* Block */}
                        <g transform={`translate(${blockX}, ${blockY}) rotate(${-angle})`}>
                          <rect
                            x="-20"
                            y="-30"
                            width="40"
                            height="30"
                            rx="4"
                            fill="#f59e0b"
                            stroke="#fbbf24"
                            strokeWidth="2"
                          />
                          <text x="0" y="-12" textAnchor="middle" fill="#78350f" fontSize="10" fontWeight="bold">
                            {mass} kg
                          </text>

                          {/* Vector: Normal force N (up) */}
                          <line x1="0" y1="-30" x2="0" y2="-65" stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
                          <text x="5" y="-55" fill="#38bdf8" fontSize="10" fontWeight="bold">N</text>

                          {/* Vector: Friction F_ms (up along ramp) */}
                          <line x1="20" y1="-15" x2="55" y2="-15" stroke="#f43f5e" strokeWidth="2.5" />
                          <text x="45" y="-20" fill="#f43f5e" fontSize="10" fontWeight="bold">F_ms</text>

                          {/* Motion acceleration arrow if sliding */}
                          {!inclinedResult.isStationary && (
                            <line x1="-20" y1="-15" x2="-60" y2="-15" stroke="#10b981" strokeWidth="3" strokeDasharray="3 3" />
                          )}
                        </g>

                        {/* Gravity vector P (straight down from center of block) */}
                        <line x1={blockX} y1={blockY - 15} x2={blockX} y2={blockY + 45} stroke="#a855f7" strokeWidth="2.5" />
                        <text x={blockX + 6} y={blockY + 40} fill="#c084fc" fontSize="10" fontWeight="bold">P = mg</text>
                      </g>
                    );
                  })()}
                </svg>
              </div>

              {/* Status footer inside visual */}
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 font-mono flex items-center justify-between">
                <span>Trạng thái: <strong className="text-cyan-300">{inclinedResult.isStationary ? 'Cân bằng tĩnh (Không trượt)' : `Trượt xuống với a = ${inclinedResult.acceleration.toFixed(2)} m/s²`}</strong></span>
                <span>tan({angle}°) = {Math.tan((angle * Math.PI) / 180).toFixed(3)}</span>
              </div>
            </div>

            {/* Calculations & Proof Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Gia tốc trượt (a)</span>
                <div className="text-xl font-black text-cyan-600 font-mono">
                  {inclinedResult.acceleration.toFixed(2)} <span className="text-xs font-normal text-slate-500">m/s²</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Áp lực pháp tuyến (N)</span>
                <div className="text-xl font-black text-indigo-600 font-mono">
                  {inclinedResult.normalForce.toFixed(1)} <span className="text-xs font-normal text-slate-500">N</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Lực ma sát (Fms)</span>
                <div className="text-xl font-black text-rose-600 font-mono">
                  {inclinedResult.frictionForce.toFixed(1)} <span className="text-xs font-normal text-slate-500">N</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Trọng lực P //</span>
                <div className="text-xl font-black text-purple-600 font-mono">
                  {inclinedResult.gravityParallel.toFixed(1)} <span className="text-xs font-normal text-slate-500">N</span>
                </div>
              </div>
            </div>

            {/* Pedagogy Proof Alert */}
            <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-900 space-y-1.5 shadow-sm">
              <div className="font-bold text-cyan-800 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-600" />
                <span>Nhận Định Bản Chất Vật Lý (Lưu ý ôn thi THPT):</span>
              </div>
              <p className="leading-relaxed">{inclinedResult.proofNote}</p>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: MẠCH ĐIỆN ĐỊNH LUẬT OHM */}
      {activeSubTab === 'circuit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Cấu Hình Mạch Điện Một Chiều</span>
              </h3>
            </div>

            {/* Mode: Series vs Parallel */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Kiểu Mắc Điện Trở:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setCircuitType('series')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                    circuitType === 'series'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Mắc Nối Tiếp (R₁-R₂-R₃)
                </button>
                <button
                  onClick={() => setCircuitType('parallel')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                    circuitType === 'parallel'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Mắc Song Song (R₁ // R₂ // R₃)
                </button>
              </div>
            </div>

            {/* Voltage slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Hiệu điện thế nguồn (U):</span>
                <span className="font-mono font-bold text-amber-600">{voltage} V</span>
              </div>
              <input
                type="range"
                min={1}
                max={48}
                step={1}
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>1 V</span>
                <span>12 V (Ắc quy)</span>
                <span>48 V</span>
              </div>
            </div>

            {/* R1, R2, R3 sliders */}
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-slate-700">Điện trở R₁:</span>
                  <span className="font-mono font-bold text-cyan-700">{r1} Ω</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={r1}
                  onChange={(e) => setR1(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-slate-700">Điện trở R₂:</span>
                  <span className="font-mono font-bold text-cyan-700">{r2} Ω</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={r2}
                  onChange={(e) => setR2(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-slate-700">Điện trở R₃:</span>
                  <span className="font-mono font-bold text-cyan-700">{r3} Ω</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={r3}
                  onChange={(e) => setR3(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Điện Trở Tương Đương (Rtđ)</span>
                <div className="text-2xl font-black text-cyan-600 font-mono">
                  {currentCircuit.totalResistance.toFixed(2)} <span className="text-xs font-normal text-slate-500">Ω</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {circuitType === 'series' ? 'Rtđ = R₁ + R₂ + R₃' : '1/Rtđ = 1/R₁ + 1/R₂ + 1/R₃'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Dòng Điện Mạch Chính (I)</span>
                <div className="text-2xl font-black text-amber-600 font-mono">
                  {('totalCurrent' in currentCircuit ? currentCircuit.totalCurrent : currentCircuit.current).toFixed(3)} <span className="text-xs font-normal text-slate-500">A</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {('totalCurrent' in currentCircuit ? (currentCircuit.totalCurrent * 1000).toFixed(0) : (currentCircuit.current * 1000).toFixed(0))} mA
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Tổng Công Suất (Ptổng)</span>
                <div className="text-2xl font-black text-rose-600 font-mono">
                  {currentCircuit.totalPower.toFixed(2)} <span className="text-xs font-normal text-slate-500">W</span>
                </div>
                <p className="text-[11px] text-slate-600">P = U · I (Định luật Joule-Lenz)</p>
              </div>
            </div>

            {/* Individual Resistor Table */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Bảng Phân Tích Thông Số Từng Nhánh Điện Trở:
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 px-4">Điện trở</th>
                      <th className="py-2.5 px-4">Giá trị (Ω)</th>
                      <th className="py-2.5 px-4">Điện áp U (V)</th>
                      <th className="py-2.5 px-4">Cường độ I (A)</th>
                      <th className="py-2.5 px-4">Công suất P (W)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {[
                      { name: 'R₁', val: r1, idx: 0 },
                      { name: 'R₂', val: r2, idx: 1 },
                      { name: 'R₃', val: r3, idx: 2 },
                    ].map(item => {
                      const u = circuitType === 'series' 
                        ? (currentCircuit as typeof seriesResult).voltages[item.idx] 
                        : voltage;
                      const i = circuitType === 'series' 
                        ? (currentCircuit as typeof seriesResult).current 
                        : (currentCircuit as typeof parallelResult).currents[item.idx];
                      const p = u * i;

                      return (
                        <tr key={item.name} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-bold text-cyan-800">{item.name}</td>
                          <td className="py-3 px-4 font-bold">{item.val} Ω</td>
                          <td className="py-3 px-4 text-amber-700 font-bold">{u.toFixed(2)} V</td>
                          <td className="py-3 px-4 text-indigo-700 font-bold">{i.toFixed(3)} A</td>
                          <td className="py-3 px-4 text-rose-700 font-bold">{p.toFixed(2)} W</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: NÉM NGANG & RƠI TỰ DO */}
      {activeSubTab === 'projectile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-600" />
                <span>Thiết Lập Động Học Ném Ngang</span>
              </h3>
            </div>

            {/* Height slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Độ cao ban đầu (h):</span>
                <span className="font-mono font-bold text-cyan-700">{height} m</span>
              </div>
              <input
                type="range"
                min={5}
                max={200}
                step={5}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>5 m</span>
                <span>45 m (Tòa nhà 12 tầng)</span>
                <span>200 m</span>
              </div>
            </div>

            {/* v0 slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Vận tốc ban đầu (v₀):</span>
                <span className="font-mono font-bold text-amber-600">{v0} m/s</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={v0}
                onChange={(e) => setV0(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0 m/s (Rơi tự do)</span>
                <span>20 m/s</span>
                <span>50 m/s (180 km/h)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-800">📌 Công thức chuẩn SGK:</div>
              <p>• Thời gian rơi: <code className="font-mono font-bold text-cyan-800">t = √(2h / g)</code> (Không phụ thuộc v₀!)</p>
              <p>• Tầm ném xa: <code className="font-mono font-bold text-cyan-800">L = v₀ · t</code></p>
              <p>• Vận tốc chạm đất: <code className="font-mono font-bold text-cyan-800">v = √(v₀² + 2gh)</code></p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {/* Visual Arc in SVG */}
            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-sm relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  Quỹ Đạo Parabol Ném Ngang (Trục Oxy)
                </span>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {v0 === 0 ? 'CHUYỂN ĐỘNG RƠI TỰ DO' : 'CHUYỂN ĐỘNG NÉM NGANG'}
                </span>
              </div>

              <div className="h-60 w-full flex items-center justify-center">
                <svg viewBox="0 0 400 200" className="w-full h-full max-w-md">
                  {/* Ground line */}
                  <line x1="40" y1="180" x2="380" y2="180" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />
                  
                  {/* Tower / Cliff */}
                  <rect x="20" y="50" width="35" height="130" fill="#334155" rx="3" />
                  <line x1="20" y1="50" x2="55" y2="50" stroke="#94a3b8" strokeWidth="2" />
                  
                  {/* Ball at start */}
                  <circle cx="55" cy="50" r="7" fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" />
                  
                  {/* Trajectory Parabolic Curve */}
                  {(() => {
                    const maxL = 250;
                    // Scale landing X between 55 and 360
                    const landX = v0 === 0 ? 55 : Math.min(360, 55 + (projectileResult.range / 150) * 280);
                    const controlX = v0 === 0 ? 55 : 55 + (landX - 55) * 0.7;
                    return (
                      <g>
                        <path
                          d={`M 55 50 Q ${controlX} 50 ${landX} 180`}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="2.5"
                          strokeDasharray="4 4"
                        />
                        {/* Landing ball */}
                        <circle cx={landX} cy="180" r="6" fill="#10b981" />
                        
                        {/* Range indicator arrow */}
                        {v0 > 0 && (
                          <g>
                            <line x1="55" y1="192" x2={landX} y2="192" stroke="#38bdf8" strokeWidth="1.5" />
                            <text x={(55 + landX) / 2} y="190" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
                              L = {projectileResult.range.toFixed(1)} m
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}
                </svg>
              </div>

              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 font-mono flex items-center justify-between">
                <span>Thời gian rơi: <strong className="text-cyan-300">{projectileResult.timeOfFlight.toFixed(2)} giây</strong></span>
                <span>Tầm bay xa L: <strong className="text-amber-300">{projectileResult.range.toFixed(1)} mét</strong></span>
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Thời gian bay (t)</span>
                <div className="text-xl font-black text-cyan-600 font-mono">
                  {projectileResult.timeOfFlight.toFixed(2)} <span className="text-xs font-normal text-slate-500">s</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Tầm xa (L)</span>
                <div className="text-xl font-black text-amber-600 font-mono">
                  {projectileResult.range.toFixed(1)} <span className="text-xs font-normal text-slate-500">m</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Vận tốc chạm (v)</span>
                <div className="text-xl font-black text-rose-600 font-mono">
                  {projectileResult.impactVelocity.toFixed(1)} <span className="text-xs font-normal text-slate-500">m/s</span>
                </div>
                <div className="text-[10px] text-slate-600 font-mono">
                  {(projectileResult.impactVelocity * 3.6).toFixed(0)} km/h
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Góc va chạm (α)</span>
                <div className="text-xl font-black text-indigo-600 font-mono">
                  {projectileResult.impactAngleDeg.toFixed(1)}°
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
