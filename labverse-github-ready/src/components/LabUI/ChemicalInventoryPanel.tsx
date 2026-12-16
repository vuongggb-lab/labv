// src/components/LabUI/ChemicalInventoryPanel.tsx
import React, { useState, useMemo } from 'react';
import { Search, Plus, FlaskConical, Beaker, TestTube2, X, AlertTriangle, Flame, Zap, Layers, RotateCw, Sparkles } from 'lucide-react';
import { CHEMICAL_INVENTORY, ChemicalCategory, ChemicalItem } from '../../data/virtualLabData';
import { SolidForm } from '../../data/chemistryDB';
import { useLab3DStore } from '../../store/lab3DStore';
import { ChemFormula } from '../common/ChemFormula';

const HAZARD_ICON_MAP: Record<string, { icon: string; style: string }> = {
  'Dễ cháy': { icon: '🔥', style: 'bg-orange-950/90 border-orange-500/50 text-orange-200' },
  'Nguy hiểm nước': { icon: '💥', style: 'bg-rose-950/90 border-rose-500/50 text-rose-200' },
  'Độc hại': { icon: '☠️', style: 'bg-purple-950/90 border-purple-500/50 text-purple-200' },
  'Axit ăn mòn': { icon: '🧪', style: 'bg-amber-950/90 border-amber-500/50 text-amber-200' },
  'Kiềm mạnh': { icon: '⚗️', style: 'bg-teal-950/90 border-teal-500/50 text-teal-200' },
  'Oxi hóa mạnh': { icon: '⚡', style: 'bg-yellow-950/90 border-yellow-500/50 text-yellow-200' },
  'Hữu cơ': { icon: '🌿', style: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200' },
};

const CATEGORY_TABS: Array<{ id: 'all' | ChemicalCategory | 'apparatus'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'solvent', label: 'Dung môi' },
  { id: 'acid', label: 'Acid' },
  { id: 'base', label: 'Base' },
  { id: 'salt', label: 'Muối' },
  { id: 'solid', label: 'Rắn/KL' },
  { id: 'organic', label: 'Hữu cơ' },
  { id: 'indicator', label: 'Chỉ thị' },
  { id: 'apparatus', label: 'Dụng cụ' },
];

export const ChemicalInventoryPanel: React.FC = () => {
  const {
    selectedVesselId,
    vessels,
    addChemicalToVessel,
    spawnVessel,
    interactionMode,
    setVesselHeaterMode,
    toggleTripodVessel,
    toggleStirVessel,
    toggleElectrolyzeVessel,
    toggleMembraneVessel,
    toggleFlameLoopVessel,
  } = useLab3DStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | ChemicalCategory | 'apparatus'>('all');
  const [configChem, setConfigChem] = useState<ChemicalItem | null>(null);

  const [massGrams, setMassGrams] = useState(2.0);
  const [solidForm, setSolidForm] = useState<SolidForm>('viên');
  const [volumeMl, setVolumeMl] = useState(30);
  const [molarity, setMolarity] = useState(1.0);

  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];

  const filteredChems = useMemo(() => {
    return CHEMICAL_INVENTORY.filter((c) => {
      if (filter !== 'all' && filter !== 'apparatus' && c.category !== filter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        c.name.vi.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q) ||
        c.description.vi.toLowerCase().includes(q)
      );
    });
  }, [search, filter]);

  const openConfig = (chem: ChemicalItem) => {
    setConfigChem(chem);
    setMassGrams(chem.id === 'na' || chem.id === 'k' ? 0.5 : 2.0);
    setVolumeMl(chem.category === 'indicator' ? 2 : 30);
    setMolarity(1.0);
  };

  const handleConfirmAdd = () => {
    if (!configChem || !selectedVessel) return;
    addChemicalToVessel(selectedVessel.id, {
      chemId: configChem.id,
      massGrams: configChem.state === 'solid' ? massGrams : undefined,
      solidForm: configChem.state === 'solid' ? solidForm : undefined,
      volumeMl: configChem.state !== 'solid' ? volumeMl : undefined,
      molarity: configChem.state === 'aqueous' ? molarity : undefined,
    });
    setConfigChem(null);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/95 border-r border-slate-800 text-slate-100">
      <div className="p-3.5 border-b border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold uppercase tracking-wide text-cyan-300">
            Kho Hóa Chất ({CHEMICAL_INVENTORY.length})
          </h2>
          <span className="text-xs font-bold text-slate-200 bg-slate-800 px-2.5 py-0.5 rounded-md">
            IUPAC
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm NaOH, HCl, CuSO4, KSCN..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filter === tab.id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Nút thêm nhanh Nước cất (H2O) */}
        <button
          type="button"
          disabled={interactionMode === 'guided' || !selectedVessel}
          onClick={() =>
            selectedVessel &&
            addChemicalToVessel(selectedVessel.id, { chemId: 'h2o_distilled', volumeMl: 50, molarity: 1 })
          }
          className="w-full py-2.5 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-100 text-sm font-extrabold flex items-center justify-between transition-colors disabled:opacity-50"
        >
          <span>💧 + Nước cất (H₂O — 50 mL)</span>
          <Plus className="w-4 h-4 text-sky-300" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filter === 'apparatus' ? (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-300">
              Thêm dụng cụ thủy tinh lên bàn thí nghiệm 3D (tối đa 6 dụng cụ):
            </p>
            {[
              { kind: 'beaker' as const, label: 'Cốc đong (Beaker 250 mL)', icon: Beaker },
              { kind: 'erlenmeyer' as const, label: 'Bình tam giác (Erlenmeyer 250 mL)', icon: FlaskConical },
              { kind: 'test_tube' as const, label: 'Ống nghiệm (Test Tube 50 mL)', icon: TestTube2 },
              { kind: 'graduated_cylinder' as const, label: 'Ống đong chia vạch (100 mL)', icon: TestTube2 },
              { kind: 'volumetric_flask' as const, label: 'Bình định mức cổ dài (250 mL)', icon: FlaskConical },
              { kind: 'round_flask' as const, label: 'Bình cầu đáy tròn (250 mL)', icon: FlaskConical },
              { kind: 'watch_glass' as const, label: 'Chén nung / Đĩa thủy tinh (60 mL)', icon: Beaker },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.kind}
                  type="button"
                  disabled={interactionMode === 'guided'}
                  onClick={() => spawnVessel(item.kind)}
                  className="w-full p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left disabled:opacity-50"
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className="w-5 h-5 text-cyan-400" />
                    <span className="text-xs font-bold text-white">{item.label}</span>
                  </div>
                  <Plus className="w-4 h-4 text-cyan-400" />
                </button>
              );
            })}

            <div className="pt-3 border-t border-slate-700/80 space-y-2">
              <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                Thiết bị & Phụ kiện thí nghiệm (Gắn vào bình đang chọn)
              </p>
              {selectedVessel && (
                <div className="space-y-2">
                  {[
                    {
                      id: 'burner',
                      label: 'Đèn cồn / Đèn Bunsen',
                      active: selectedVessel.isHeated && selectedVessel.heaterType !== 'hotplate',
                      icon: Flame,
                      onClick: () => setVesselHeaterMode(selectedVessel.id, 'burner'),
                    },
                    {
                      id: 'hotplate',
                      label: 'Bếp gia nhiệt điện (Hotplate)',
                      active: selectedVessel.isHeated && selectedVessel.heaterType === 'hotplate',
                      icon: Flame,
                      onClick: () => setVesselHeaterMode(selectedVessel.id, 'hotplate'),
                    },
                    {
                      id: 'tripod',
                      label: 'Kiềng 3 chân + Lưới tản nhiệt sứ',
                      active: Boolean(selectedVessel.hasTripod || selectedVessel.isHeated),
                      icon: Layers,
                      onClick: () => toggleTripodVessel(selectedVessel.id),
                    },
                    {
                      id: 'stirrer',
                      label: 'Đũa thủy tinh khuấy',
                      active: selectedVessel.isStirring,
                      icon: RotateCw,
                      onClick: () => toggleStirVessel(selectedVessel.id),
                    },
                    {
                      id: 'electrodes',
                      label: 'Bộ điện cực Graphite (+/-)',
                      active: selectedVessel.isElectrolyzing,
                      icon: Zap,
                      onClick: () => toggleElectrolyzeVessel(selectedVessel.id),
                    },
                    {
                      id: 'membrane',
                      label: 'Màng ngăn xốp trao đổi ion',
                      active: Boolean(selectedVessel.hasMembrane),
                      icon: Layers,
                      onClick: () => toggleMembraneVessel(selectedVessel.id),
                    },
                    {
                      id: 'flame_loop',
                      label: 'Que đốt Platin (Thử màu ngọn lửa)',
                      active: Boolean(selectedVessel.isFlameLoop),
                      icon: Sparkles,
                      onClick: () => toggleFlameLoopVessel(selectedVessel.id),
                    },
                  ].map((tool) => {
                    const ToolIcon = tool.icon;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        disabled={interactionMode === 'guided'}
                        onClick={tool.onClick}
                        className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-left transition-all disabled:opacity-50 ${
                          tool.active
                            ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
                            : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-white'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <ToolIcon className={`w-4 h-4 ${tool.active ? 'text-cyan-300' : 'text-amber-400'}`} />
                          <span className="text-xs font-bold">{tool.label}</span>
                        </div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          tool.active ? 'bg-cyan-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                        }`}>
                          {tool.active ? 'Đang bật' : 'Bật'}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={interactionMode === 'guided'}
                    onClick={() => addChemicalToVessel(selectedVessel.id, { chemId: 'boiling_chips', massGrams: 1, solidForm: 'viên' })}
                    className="w-full p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left disabled:opacity-50"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Plus className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-white">Đá bọt điều hòa sôi (SiO₂ xốp)</span>
                    </div>
                    <Plus className="w-4 h-4 text-emerald-400" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          filteredChems.map((chem) => {
            const hz = chem.hazardBadge ? HAZARD_ICON_MAP[chem.hazardBadge] : null;
            return (
              <button
                key={chem.id}
                type="button"
                disabled={interactionMode === 'guided'}
                onClick={() => openConfig(chem)}
                className="w-full p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/60 text-left transition-all flex items-start justify-between gap-2 disabled:opacity-50"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/60"
                      style={{ backgroundColor: chem.color }}
                    />
                    <span className="text-sm font-extrabold text-white truncate">{chem.name.vi}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-cyan-300 font-bold">
                    <ChemFormula formula={chem.formula} />
                    {chem.molarMass && <span className="text-slate-300 font-normal">• M = {chem.molarMass}</span>}
                    {hz && (
                      <span className={`px-2 py-0.5 rounded border text-xs font-bold ${hz.style}`}>
                        {hz.icon} {chem.hazardBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-200 line-clamp-2 leading-snug">{chem.description.vi}</p>
                </div>
                <Plus className="w-5 h-5 text-cyan-400 shrink-0 mt-1" />
              </button>
            );
          })
        )}
      </div>

      {/* Quantity Configurator Modal */}
      {configChem && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl text-white">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white">{configChem.name.vi}</h3>
                <p className="text-xs text-cyan-300 font-bold">
                  <ChemFormula formula={configChem.formula} /> • Thêm vào: {selectedVessel?.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfigChem(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {configChem.hazardBadge && (
              <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-200 text-xs flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>Cảnh báo: {configChem.hazardBadge}. {configChem.description.vi}</span>
              </div>
            )}

            {configChem.state === 'solid' ? (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Khối lượng m (g)</span>
                    <span className="text-cyan-300">{massGrams} g</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={20}
                    step={0.1}
                    value={massGrams}
                    onChange={(e) => setMassGrams(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Dạng tồn tại</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['bột', 'viên', 'lá/thanh'] as SolidForm[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setSolidForm(f)}
                        className={`py-1.5 rounded-lg text-xs font-bold border ${
                          solidForm === f
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-slate-800 text-slate-200 border-slate-700'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Thể tích V (mL)</span>
                    <span className="text-cyan-300">{volumeMl} mL</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={200}
                    step={1}
                    value={volumeMl}
                    onChange={(e) => setVolumeMl(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>
                {configChem.state === 'aqueous' && (
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span>Nồng độ mol C_M (M)</span>
                      <span className="text-cyan-300">{molarity.toFixed(2)} M</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={2.0}
                      step={0.1}
                      value={molarity}
                      onChange={(e) => setMolarity(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfigChem(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold"
              >
                Thêm vào bàn 3D
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
