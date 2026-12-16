// src/components/practice/BiologySimulatorModule.tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Sparkles, 
  RotateCcw, 
  Info, 
  Sliders, 
  Sun, 
  Thermometer, 
  Wind, 
  Dna,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Play
} from 'lucide-react';
import { biologyEngine } from '../../services/biologyEngine';

export const BiologySimulatorModule: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const [activeSubTab, setActiveSubTab] = useState<'photosynthesis' | 'osmosis' | 'mendel'>('photosynthesis');

  // --- 1. Quang hợp & Định luật Liebig ---
  const [lightLux, setLightLux] = useState(16000);
  const [co2Ppm, setCo2Ppm] = useState(450);
  const [tempC, setTempC] = useState(28);

  const photoResult = biologyEngine.calculatePhotosyntheticRate({
    lightIntensityLux: lightLux,
    co2ConcentrationPpm: co2Ppm,
    temperatureCelsius: tempC,
  });

  // --- 2. Thẩm thấu & Co nguyên sinh ---
  const [sucroseM, setSucroseM] = useState(0.6);
  const osmosisResult = biologyEngine.calculateOsmosisEffect(sucroseM, 0.3);

  // --- 3. Lai di truyền Mendel & Số lớn ---
  const [sampleSize, setSampleSize] = useState(50);
  const [crossRunId, setCrossRunId] = useState(1);
  const mendelResult = React.useMemo(() => {
    return biologyEngine.simulateMendelMonohybridCross(sampleSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleSize, crossRunId]);

  return (
    <div className="space-y-6">
      {/* Subtab selection */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'photosynthesis', label: isEn ? '1. Photosynthesis & Liebig’s Law' : '1. Quang Hợp & Định Luật Giới Hạn Liebig', icon: Sun },
          { id: 'osmosis', label: isEn ? '2. Cell Plasmolysis (Osmosis)' : '2. Co Nguyên Sinh Tế Bào (Thẩm Thấu Osmosis)', icon: Eye },
          { id: 'mendel', label: isEn ? '3. Mendelian Genetics & Law of Large Numbers' : '3. Di Truyền Học Mendel & Định Luật Số Lớn', icon: Dna },
        ].map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id as typeof activeSubTab)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === item.id
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-emerald-400" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: QUANG HỢP & LIEBIG */}
      {activeSubTab === 'photosynthesis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-emerald-600" />
                <span>{isEn ? 'Photosynthesis Environmental Factors' : 'Yếu Tố Môi Trường Quang Hợp'}</span>
              </h3>
              <button
                onClick={() => {
                  setLightLux(16000);
                  setCo2Ppm(450);
                  setTempC(28);
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-emerald-600 flex items-center space-x-1"
                title={isEn ? 'Restore defaults' : 'Khôi phục mặc định'}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isEn ? 'Reset' : 'Đặt lại'}</span>
              </button>
            </div>

            {/* Light slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center space-x-1">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isEn ? 'Light Intensity (I):' : 'Cường độ ánh sáng (I):'}</span>
                </span>
                <span className="font-mono font-bold text-amber-600">{lightLux.toLocaleString()} lux</span>
              </div>
              <input
                type="range"
                min={0}
                max={50000}
                step={1000}
                value={lightLux}
                onChange={(e) => setLightLux(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0 (Tối đen)</span>
                <span>15.000 (Ánh sáng phòng)</span>
                <span>50.000 (Nắng gắt)</span>
              </div>
            </div>

            {/* CO2 slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center space-x-1">
                  <Wind className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Nồng độ CO₂ khí quyển:</span>
                </span>
                <span className="font-mono font-bold text-cyan-700">{co2Ppm} ppm</span>
              </div>
              <input
                type="range"
                min={0}
                max={2000}
                step={50}
                value={co2Ppm}
                onChange={(e) => setCo2Ppm(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0 ppm</span>
                <span>400 ppm (Tự nhiên)</span>
                <span>2000 ppm (Nhà kính)</span>
              </div>
            </div>

            {/* Temperature slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center space-x-1">
                  <Thermometer className="w-3.5 h-3.5 text-rose-500" />
                  <span>Nhiệt độ môi trường (T):</span>
                </span>
                <span className="font-mono font-bold text-rose-600">{tempC}°C</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0°C (Đóng băng)</span>
                <span>30°C (Tối ưu)</span>
                <span>50°C (Biến tính)</span>
              </div>
            </div>

            {/* Scientific Note */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div className="font-bold text-emerald-800 flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-emerald-600" />
                <span>Định Luật Tối Thiểu Liebig (Sinh học 11):</span>
              </div>
              <p className="leading-relaxed">Tốc độ quang hợp bị giới hạn bởi yếu tố nằm ở mức bất lợi nhất (xa điểm tối ưu nhất), dù các yếu tố khác có dồi dào đến đâu!</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {/* Visual simulation card */}
            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-sm relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                  Mô Phỏng Thí Nghiệm Cành Rong Đuôi Chó (Elodea) Thủy Sinh
                </span>
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase ${
                  photoResult.limitingFactor === 'none'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  YẾU TỐ HẠN CHẾ: {photoResult.limitingFactor.toUpperCase()}
                </span>
              </div>

              {/* Beaker with plant & bubbles */}
              <div className="h-56 w-full flex items-center justify-center">
                <svg viewBox="0 0 300 200" className="w-full h-full max-w-xs">
                  {/* Glass Beaker */}
                  <rect x="80" y="30" width="140" height="150" rx="8" fill="rgba(6, 182, 212, 0.1)" stroke="#38bdf8" strokeWidth="2.5" />
                  
                  {/* Water level */}
                  <rect x="83" y="55" width="134" height="122" rx="4" fill="rgba(16, 185, 129, 0.25)" />
                  
                  {/* Inverted Funnel & Test Tube */}
                  <polygon points="100,165 200,165 156,90 144,90" fill="rgba(255,255,255,0.15)" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="144" y="35" width="12" height="55" rx="3" fill="rgba(255,255,255,0.2)" stroke="#cbd5e1" strokeWidth="1.5" />
                  
                  {/* Aquatic Plant (Elodea sprig) */}
                  <path d="M 150 165 Q 145 130 150 110 Q 155 130 150 165" fill="#15803d" />
                  <ellipse cx="143" cy="145" rx="10" ry="4" fill="#22c55e" transform="rotate(-30 143 145)" />
                  <ellipse cx="157" cy="140" rx="10" ry="4" fill="#22c55e" transform="rotate(30 157 140)" />
                  <ellipse cx="144" cy="125" rx="9" ry="3.5" fill="#22c55e" transform="rotate(-25 144 125)" />
                  <ellipse cx="156" cy="120" rx="9" ry="3.5" fill="#22c55e" transform="rotate(25 156 120)" />

                  {/* Rising Oxygen Bubbles */}
                  {photoResult.oxygenBubblesPerMinute > 0 && (
                    <g>
                      <circle cx="150" cy="80" r="2.5" fill="#e0f2fe" opacity="0.8" />
                      <circle cx="148" cy="65" r="3" fill="#e0f2fe" opacity="0.9" />
                      <circle cx="151" cy="50" r="3.5" fill="#e0f2fe" opacity="0.95" />
                      <circle cx="149" cy="40" r="4" fill="#38bdf8" />
                    </g>
                  )}
                </svg>
              </div>

              {/* Progress Bar of Photosynthesis */}
              <div className="space-y-1.5 pt-3 border-t border-slate-800">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Cường độ quang hợp tương đối:</span>
                  <span className="font-bold text-emerald-400">{photoResult.relativeRate}%</span>
                </div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 via-emerald-500 to-green-400 transition-all duration-300"
                    style={{ width: `${photoResult.relativeRate}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Tốc Độ Bọt Khí O₂ Thoát Ra</span>
                <div className="text-3xl font-black text-emerald-600 font-mono">
                  {photoResult.oxygenBubblesPerMinute} <span className="text-xs font-normal text-slate-500">bọt / phút</span>
                </div>
                <p className="text-[11px] text-slate-600">Đo trực tiếp qua ống nghiệm úp ngược</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Yếu Tố Cần Cải Thiện Trước Tiên</span>
                <div className="text-lg font-bold text-amber-700 capitalize">
                  {photoResult.limitingFactor === 'none' ? 'Đã đạt điều kiện tối ưu' : photoResult.limitingFactor}
                </div>
                <p className="text-[11px] text-slate-600">{photoResult.explanation}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: CO NGUYÊN SINH & THẨM THẤU */}
      {activeSubTab === 'osmosis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Eye className="w-4 h-4 text-purple-600" />
                <span>Nồng Độ Môi Trường Thẩm Thấu</span>
              </h3>
            </div>

            {/* Sucrose concentration slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">Nồng độ dung dịch ngoài (Sucrose):</span>
                <span className="font-mono font-bold text-purple-700">{sucroseM.toFixed(2)} M</span>
              </div>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={sucroseM}
                onChange={(e) => setSucroseM(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>0.0 M (Nước cất)</span>
                <span>0.3 M (Dịch bào)</span>
                <span>1.5 M (Ưu trương đậm đặc)</span>
              </div>
            </div>

            {/* Quick buttons */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700">Tình huống thực nghiệm nhanh:</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSucroseM(0.0)}
                  className="py-2 px-2 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-cyan-50 text-cyan-800 border border-slate-200 hover:border-cyan-300 transition-all text-center"
                >
                  Nhược trương (0.0M)
                </button>
                <button
                  onClick={() => setSucroseM(0.3)}
                  className="py-2 px-2 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-emerald-50 text-emerald-800 border border-slate-200 hover:border-emerald-300 transition-all text-center"
                >
                  Đẳng trương (0.3M)
                </button>
                <button
                  onClick={() => setSucroseM(0.9)}
                  className="py-2 px-2 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-rose-50 text-rose-800 border border-slate-200 hover:border-rose-300 transition-all text-center"
                >
                  Ưu trương (0.9M)
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-900 space-y-1">
              <div className="font-bold text-purple-800">🔬 Thí nghiệm tiêu biểu Sinh học 10:</div>
              <p>Quan sát tế bào biểu bì mặt dưới lá thài lài tía hoặc củ hành tím dưới kính hiển vi quang học khi nhỏ nước cất và dung dịch muối/đường ưu trương.</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {/* Visual Cell under microscope */}
            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-sm relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-purple-400 font-bold uppercase tracking-wider">
                  Vi Trường Kính Hiển Vi (400x) - Tế Bào Thực Vật
                </span>
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase ${
                  osmosisResult.tonicity === 'hypertonic'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : osmosisResult.tonicity === 'hypotonic'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {osmosisResult.tonicityVi}
                </span>
              </div>

              {/* SVG Plant Cell */}
              <div className="h-56 w-full flex items-center justify-center">
                <svg viewBox="0 0 320 180" className="w-full h-full max-w-sm">
                  {/* Cellulose Cell Wall (Rigid outer rectangle) */}
                  <rect x="40" y="25" width="240" height="130" rx="12" fill="#1e293b" stroke="#10b981" strokeWidth="5" />
                  
                  {/* Inner Plasma Membrane & Vacuole shrinking with vacuoleShrinkRatio */}
                  {(() => {
                    const shrink = osmosisResult.vacuoleShrinkRatio;
                    // Normal dimensions: w=220, h=110
                    const w = Math.min(226, 220 * shrink);
                    const h = Math.min(116, 110 * shrink);
                    const x = 160 - w / 2;
                    const y = 90 - h / 2;

                    return (
                      <g>
                        {/* Plasma membrane */}
                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          rx={Math.max(6, 10 * shrink)}
                          fill={osmosisResult.tonicity === 'hypertonic' ? 'rgba(244, 63, 94, 0.25)' : 'rgba(168, 85, 247, 0.3)'}
                          stroke={osmosisResult.tonicity === 'hypertonic' ? '#f43f5e' : '#c084fc'}
                          strokeWidth="2.5"
                          strokeDasharray={osmosisResult.tonicity === 'hypertonic' ? '4 2' : 'none'}
                        />
                        {/* Central Vacuole (Anthocyanin purple pigment) */}
                        <ellipse
                          cx="160"
                          cy="90"
                          rx={Math.min(90, 80 * shrink)}
                          ry={Math.min(45, 40 * shrink)}
                          fill="#9333ea"
                          opacity="0.8"
                        />
                        {/* Nucleus */}
                        <circle cx={x + 25} cy={y + 25} r={Math.min(10, 8 * shrink)} fill="#f59e0b" />

                        {/* Detached gap label if hypertonic */}
                        {osmosisResult.tonicity === 'hypertonic' && (
                          <text x="60" y="50" fill="#f43f5e" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
                            ← Khoảng cách tách màng
                          </text>
                        )}
                      </g>
                    );
                  })()}
                </svg>
              </div>

              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 leading-relaxed">
                <strong>Hiện tượng:</strong> {osmosisResult.phenomenon}
              </div>
            </div>

            {/* Explanation card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Giải Thích Động Học Thẩm Thấu Nước (Osmosis):</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Thành tế bào cellulose có tính thấm tự do đối với các chất tan nhỏ và nước. Ngược lại, màng sinh chất là màng thấm chọn lọc. Khi nồng độ dung dịch sucrose bên ngoài cao hơn dịch tế bào (0.3M), các phân tử nước tự do thoát ra ngoài để làm loãng môi trường ưu trương, dẫn tới khối tế bào chất và không bào co rút lại. Khi cho nước cất vào, hiện tượng PHẢN CO NGUYÊN SINH xảy ra, tế bào căng phồng trở lại.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: LAI DI TRUYỀN MENDEL & SỐ LỚN */}
      {activeSubTab === 'mendel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                <Dna className="w-4 h-4 text-cyan-600" />
                <span>Phép Lai Phân Li Độc Lập</span>
              </h3>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700">Chọn cỡ mẫu quần thể lai F₂ (N):</span>
              <div className="grid grid-cols-4 gap-2">
                {[10, 50, 200, 1000].map(size => (
                  <button
                    key={size}
                    onClick={() => setSampleSize(size)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                      sampleSize === size
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    N = {size}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setCrossRunId(prev => prev + 1)}
              className="w-full py-3 px-4 rounded-2xl font-bold text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-sm transition-all flex items-center justify-center space-x-2 active:scale-95"
            >
              <Play className="w-4 h-4" />
              <span>Gieo Hạt Ngẫu Nhiên F₂ (Aa × Aa)</span>
            </button>

            <div className="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-900 space-y-1">
              <div className="font-bold text-cyan-800">🌱 Sơ đồ lai Mendel:</div>
              <p className="font-mono text-[11px]">• P: Hoa đỏ (AA) × Hoa trắng (aa)</p>
              <p className="font-mono text-[11px]">• F₁: 100% Hoa đỏ (Aa)</p>
              <p className="font-mono text-[11px]">• F₂: 1 AA : 2 Aa : 1 aa (3 Trội : 1 Lặn)</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Kiểu Hình Trội (Hoa Đỏ A-)</span>
                <div className="text-3xl font-black text-rose-600 font-mono">
                  {mendelResult.dominantCount} <span className="text-xs font-normal text-slate-500">cá thể</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {((mendelResult.dominantCount / mendelResult.sampleSize) * 100).toFixed(1)}%
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Kiểu Hình Lặn (Hoa Trắng aa)</span>
                <div className="text-3xl font-black text-slate-700 font-mono">
                  {mendelResult.recessiveCount} <span className="text-xs font-normal text-slate-500">cá thể</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {((mendelResult.recessiveCount / mendelResult.sampleSize) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Empirical Ratio vs Theoretical */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-700 uppercase">So Sánh Tỉ Lệ Phân Li:</span>
                <div className="flex items-center space-x-3 text-xs font-mono font-bold">
                  <span className="text-slate-500">Lý thuyết: <strong className="text-slate-800">3 : 1</strong></span>
                  <span className="text-cyan-700">Thực nghiệm: <strong className="text-cyan-900 bg-cyan-100 px-2 py-0.5 rounded">{mendelResult.empiricalRatio}</strong></span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <strong>Định Luật Số Lớn:</strong> {mendelResult.convergenceNote}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
