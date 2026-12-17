// src/components/LabUI/ChemicalInventoryPanel.tsx
import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, FlaskConical, Beaker, TestTube2, X, AlertTriangle, Flame, Zap, Layers, RotateCw, Sparkles } from 'lucide-react';
import { CHEMICAL_INVENTORY, ChemicalCategory, ChemicalItem } from '../../data/virtualLabData';
import { SolidForm } from '../../data/chemistryDB';
import { useLab3DStore } from '../../store/lab3DStore';
import { getDefaultSolidForm } from '../Lab3D/environment/shelfLayout';
import { ChemFormula } from '../common/ChemFormula';

const HAZARD_ICON_MAP: Record<string, { icon: string; style: string; en: string }> = {
  'Dễ cháy': { icon: '🔥', style: 'bg-orange-950/90 border-orange-500/50 text-orange-200', en: 'Flammable' },
  'Nguy hiểm nước': { icon: '💥', style: 'bg-rose-950/90 border-rose-500/50 text-rose-200', en: 'Water-reactive' },
  'Độc hại': { icon: '☠️', style: 'bg-purple-950/90 border-purple-500/50 text-purple-200', en: 'Toxic' },
  'Acid ăn mòn': { icon: '🧪', style: 'bg-amber-950/90 border-amber-500/50 text-amber-200', en: 'Corrosive Acid' },
  'Kiềm mạnh': { icon: '⚗️', style: 'bg-teal-950/90 border-teal-500/50 text-teal-200', en: 'Strong Alpotassium' },
  'Oxi hóa mạnh': { icon: '⚡', style: 'bg-yellow-950/90 border-yellow-500/50 text-yellow-200', en: 'Strong Oxidizer' },
  'Hữu cơ': { icon: '🌿', style: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200', en: 'Organic' },
};

const CATEGORY_TABS: Array<{ id: 'all' | ChemicalCategory | 'apparatus'; vi: string; en: string }> = [
  { id: 'all', vi: 'Tất cả', en: 'All' },
  { id: 'solvent', vi: 'Dung môi', en: 'Solvent' },
  { id: 'acid', vi: 'Acid', en: 'Acid' },
  { id: 'base', vi: 'Base', en: 'Base' },
  { id: 'salt', vi: 'Muối', en: 'Salt' },
  { id: 'solid', vi: 'Rắn/KL', en: 'Solid/Metal' },
  { id: 'organic', vi: 'Hữu cơ', en: 'Organic' },
  { id: 'indicator', vi: 'Chỉ thị', en: 'Indicator' },
  { id: 'apparatus', vi: 'Dụng cụ', en: 'Apparatus' },
];

export const ChemicalInventoryPanel: React.FC<{ onActionDone?: () => void }> = ({ onActionDone }) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const {
    selectedVesselId,
    vessels,
    benchReagents,
    addChemicalToVessel,
    placeReagentOnBench,
    spawnVessel,
    interactionMode,
    setVesselHeaterMode,
    toggleTripodVessel,
    toggleStirVessel,
    toggleElectrolyzeVessel,
    toggleMembraneVessel,
    toggleFlameLoopVessel,
  } = useLab3DStore();
  const benchChemIds = useMemo(() => new Set(benchReagents.map((r) => r.chemId)), [benchReagents]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | ChemicalCategory | 'apparatus'>('all');
  const [apparatusGroup, setApparatusGroup] = useState<'all' | 'reaction' | 'measuring' | 'heating' | 'electro'>('all');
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
        c.name.en.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q) ||
        c.description.vi.toLowerCase().includes(q) ||
        c.description.en.toLowerCase().includes(q)
      );
    });
  }, [search, filter]);

  const hasFixedConcentration = (chem: ChemicalItem): boolean => {
    if (chem.concentration && chem.concentration.trim().length > 0) return true;
    const text = `${chem.formula} ${chem.name.vi}`.toLowerCase();
    return /(\d+(\.\d+)?\s*(m|%|n)\b|đặc|loãng|bão hòa)/i.test(text);
  };

  const openConfig = (chem: ChemicalItem) => {
    setConfigChem(chem);
    setMassGrams(chem.id === 'na' || chem.id === 'k' || chem.id === 'solid_na' || chem.id === 'li' ? 0.5 : 2.0);
    setSolidForm(getDefaultSolidForm(chem.id));
    setVolumeMl(chem.category === 'indicator' ? 3 : selectedVessel?.kind === 'test_tube' ? 5 : 30);
    const parsedM = chem.concentration ? parseFloat(chem.concentration) : 1.0;
    setMolarity(Number.isFinite(parsedM) && parsedM > 0 ? parsedM : 1.0);
  };

  const handleConfirmAdd = () => {
    if (!configChem || !selectedVessel) return;
    const payload = {
      chemId: configChem.id,
      massGrams: configChem.state === 'solid' ? massGrams : undefined,
      solidForm: configChem.state === 'solid' ? solidForm : undefined,
      volumeMl: configChem.state !== 'solid' ? volumeMl : undefined,
      molarity: configChem.state === 'aqueous' ? molarity : undefined,
    };
    if (interactionMode === 'manual') {
      placeReagentOnBench(payload);
    } else {
      addChemicalToVessel(selectedVessel.id, payload);
    }
    setConfigChem(null);
    onActionDone?.();
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/95 border-r border-slate-800 text-slate-100">
      <div className="p-3.5 border-b border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between pr-9">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-cyan-300">
            {isEn ? `Chemical Cabinet (${CHEMICAL_INVENTORY.length})` : `Kho Hóa Chất (${CHEMICAL_INVENTORY.length})`}
          </h2>
          <span className="text-[11px] font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded-md">
            IUPAC
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isEn ? 'Search NaOH, HCl, CuSO4, KSCN...' : 'Tìm NaOH, HCl, CuSO4, KSCN...'}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                filter === tab.id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {isEn ? tab.en : tab.vi}
            </button>
          ))}
        </div>

        {/* Nút thêm nhanh Nước cất (H2O) */}
        <button
          type="button"
          disabled={interactionMode === 'guided' || !selectedVessel}
          onClick={() => {
            if (!selectedVessel) return;
            if (interactionMode === 'manual') {
              placeReagentOnBench({ chemId: 'h2o_distilled', volumeMl: 50, molarity: 1 });
            } else {
              addChemicalToVessel(selectedVessel.id, { chemId: 'h2o_distilled', volumeMl: 50, molarity: 1 });
            }
            onActionDone?.();
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-100 text-sm font-extrabold flex items-center justify-between transition-colors disabled:opacity-50"
        >
          <span>
            {interactionMode === 'manual'
              ? isEn
                ? '💧 Place Distilled Water (H₂O — 50 mL)'
                : '💧 Đặt chai Nước cất (H₂O — 50 mL)'
              : isEn
              ? '💧 + Distilled Water (H₂O — 50 mL)'
              : '💧 + Nước cất (H₂O — 50 mL)'}
          </span>
          <Plus className="w-4 h-4 text-sky-300" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filter === 'apparatus' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'all' as const, label: isEn ? 'All (18)' : 'Tất cả (18)' },
                { id: 'reaction' as const, label: isEn ? '🧪 Reaction' : '🧪 Chứa & Phản ứng' },
                { id: 'measuring' as const, label: isEn ? '📏 Measuring' : '📏 Đo & Chuẩn độ' },
                { id: 'heating' as const, label: isEn ? '🔥 Heating' : '🔥 Gia nhiệt & Đốt' },
                { id: 'electro' as const, label: isEn ? '⚡ Electro & Stir' : '⚡ Điện hóa & Khuấy' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setApparatusGroup(g.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    apparatusGroup === g.id
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {/* Nhóm 1: Thủy tinh chứa & thực hiện phản ứng */}
            {(apparatusGroup === 'all' || apparatusGroup === 'reaction') && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-cyan-300 uppercase tracking-wider">
                  {isEn ? '1. Reaction Glassware (Borosilicate 3.3)' : '1. Dụng cụ thủy tinh chứa & phản ứng (Borosilicate 3.3)'}
                </p>
                {[
                  { kind: 'beaker' as const, label: isEn ? 'Glass Beaker (250 mL)' : 'Cốc thủy tinh (Beaker 250 mL)', desc: isEn ? 'Crisp enamel graduations, heat-resistant, all-purpose' : 'Vạch men trắng, chịu nhiệt, pha chế đa năng', icon: Beaker },
                  { kind: 'erlenmeyer' as const, label: isEn ? 'Erlenmeyer Flask (250 mL)' : 'Bình tam giác (Erlenmeyer 250 mL)', desc: isEn ? 'Narrow neck prevents splashing during swirling & titration' : 'Cổ hẹp chống bắn, lý tưởng lắc & chuẩn độ', icon: FlaskConical },
                  { kind: 'test_tube' as const, label: isEn ? 'Test Tube + Rack (20 mL)' : 'Ống nghiệm + Giá đỡ (20 mL)', desc: isEn ? 'Micro-scale reactions, silver mirror & ion tests' : 'Thí nghiệm vi lượng, tráng gương, nhận biết ion', icon: TestTube2 },
                  { kind: 'round_flask' as const, label: isEn ? 'Round-Bottom Flask + Cork Ring (250 mL)' : 'Bình cầu đáy tròn + Vòng bần (250 mL)', desc: isEn ? 'Distillation, reflux heating & gas generation' : 'Chưng cất, đun hoàn lưu & điều chế khí', icon: FlaskConical },
                  { kind: 'crystallizing_dish' as const, label: isEn ? 'Crystallizing Dish (200 mL)' : 'Chậu thủy tinh kết tinh (200 mL)', desc: isEn ? 'Wide mouth, ideal for alpotassium metal Na/K + H₂O tests' : 'Miệng rộng, hoàn hảo cho Na/K + H₂O cháy nổ', icon: Beaker },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.kind}
                      type="button"
                      disabled={interactionMode === 'guided'}
                      onClick={() => {
                        spawnVessel(item.kind);
                        onActionDone?.();
                      }}
                      className="w-full p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/60 flex items-center justify-between text-left transition-all disabled:opacity-50"
                    >
                      <div className="flex items-start space-x-2.5 min-w-0">
                        <Icon className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{item.label}</div>
                          <div className="text-[10px] text-slate-400 leading-snug">{item.desc}</div>
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-cyan-400 shrink-0 ml-1" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Nhóm 2: Đo lường chính xác & Chiết tách */}
            {(apparatusGroup === 'all' || apparatusGroup === 'measuring') && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <p className="text-[11px] font-extrabold text-sky-300 uppercase tracking-wider">
                  {isEn ? '2. Measuring, Titration & Extraction' : '2. Dụng cụ đo lường, chuẩn độ & chiết tách'}
                </p>
                {[
                  { kind: 'graduated_cylinder' as const, label: isEn ? 'Graduated Cylinder (100 mL)' : 'Ống đong chia vạch (100 mL)', desc: isEn ? 'Accurate liquid volume measurement' : 'Đo thể tích chất lỏng chính xác theo vạch men', icon: TestTube2 },
                  { kind: 'volumetric_flask' as const, label: isEn ? 'Volumetric Flask (250 mL)' : 'Bình định mức cổ dài (250 mL)', desc: isEn ? 'Calibration ring for preparing standard solutions' : 'Vạch định mức xanh, pha dung dịch chuẩn độ', icon: FlaskConical },
                  { kind: 'burette' as const, label: isEn ? 'Titration Burette + PTFE Stopcock + Stand (50 mL)' : 'Buret chuẩn độ + Khóa PTFE + Giá sắt (50 mL)', desc: isEn ? 'Auto-clamped on retort stand for dropwise titration' : 'Kẹp tự động trên giá sắt, chuẩn độ từng giọt', icon: TestTube2 },
                  { kind: 'separatory_funnel' as const, label: isEn ? 'Separatory Funnel + Ring Stand (250 mL)' : 'Phễu chiết tách lớp + Vòng sắt (250 mL)', desc: isEn ? 'PTFE stopcock separates immiscible organic/water phases' : 'Khóa Teflon tách pha hữu cơ / nước không tan', icon: FlaskConical },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.kind}
                      type="button"
                      disabled={interactionMode === 'guided'}
                      onClick={() => {
                        spawnVessel(item.kind);
                        onActionDone?.();
                      }}
                      className="w-full p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-sky-500/60 flex items-center justify-between text-left transition-all disabled:opacity-50"
                    >
                      <div className="flex items-start space-x-2.5 min-w-0">
                        <Icon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{item.label}</div>
                          <div className="text-[10px] text-slate-400 leading-snug">{item.desc}</div>
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-sky-400 shrink-0 ml-1" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Nhóm 3: Dụng cụ gia nhiệt & đốt */}
            {(apparatusGroup === 'all' || apparatusGroup === 'heating') && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <p className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider">
                  {isEn ? '3. Heating, Crucible & Flame Test' : '3. Thiết bị gia nhiệt, nung & thử lửa'}
                </p>
                <button
                  type="button"
                  disabled={interactionMode === 'guided'}
                  onClick={() => {
                    spawnVessel('watch_glass');
                    onActionDone?.();
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/60 flex items-center justify-between text-left transition-all disabled:opacity-50"
                >
                  <div className="flex items-start space-x-2.5 min-w-0">
                    <Beaker className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{isEn ? 'Porcelain Evaporating Dish (60 mL)' : 'Chén sứ nung tráng men (60 mL)'}</div>
                      <div className="text-[10px] text-slate-400">{isEn ? 'High-temp ceramic for evaporation & roasting solids' : 'Gốm sứ chịu nhiệt cao, cô cạn & nung mẫu rắn'}</div>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-amber-400 shrink-0 ml-1" />
                </button>

                {selectedVessel &&
                  [
                    {
                      id: 'burner',
                      label: isEn ? 'Glass Alcohol Burner + Volumetric Flame' : 'Đèn cồn thủy tinh + Ngọn lửa thể tích',
                      desc: isEn ? 'Includes tripod, ceramic wire gauze & retort clamp' : 'Kèm kiềng 3 chân, lưới sứ & giá kẹp sắt',
                      active: selectedVessel.isHeated && selectedVessel.heaterType !== 'hotplate',
                      icon: Flame,
                      onClick: () => setVesselHeaterMode(selectedVessel.id, 'burner'),
                    },
                    {
                      id: 'hotplate',
                      label: isEn ? 'Ceramic Electric Hotplate' : 'Bếp điện mặt gốm đen (Hotplate)',
                      desc: isEn ? 'Even heating with temperature-responsive glow' : 'Gia nhiệt đều, mâm nhiệt phát sáng theo °C',
                      active: selectedVessel.isHeated && selectedVessel.heaterType === 'hotplate',
                      icon: Flame,
                      onClick: () => setVesselHeaterMode(selectedVessel.id, 'hotplate'),
                    },
                    {
                      id: 'tripod',
                      label: isEn ? 'Lab Tripod + Ceramic Wire Gauze' : 'Kiềng 3 chân + Lưới thép tâm sứ',
                      desc: isEn ? 'Distributes flame heat evenly under glassware' : 'Tản nhiệt đều cho đáy cốc thủy tinh',
                      active: Boolean(selectedVessel.hasTripod || selectedVessel.isHeated),
                      icon: Layers,
                      onClick: () => toggleTripodVessel(selectedVessel.id),
                    },
                    {
                      id: 'flame_loop',
                      label: isEn ? 'Platinum Flame Test Loop' : 'Que đốt Platin (Thử màu ngọn lửa)',
                      desc: isEn ? 'Test spectral flame colors of Li⁺, Na⁺, K⁺, Ca²⁺, Ba²⁺, Cu²⁺' : 'Đưa muối Li⁺, Na⁺, K⁺, Ca²⁺, Ba²⁺, Cu²⁺ vào lửa',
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
                        onClick={() => {
                          tool.onClick();
                          onActionDone?.();
                        }}
                        className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-left transition-all disabled:opacity-50 ${
                          tool.active
                            ? 'bg-amber-950/70 border-amber-400 text-amber-100'
                            : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-white'
                        }`}
                      >
                        <div className="flex items-start space-x-2.5 min-w-0">
                          <ToolIcon className={`w-4 h-4 shrink-0 mt-0.5 ${tool.active ? 'text-amber-300' : 'text-amber-400'}`} />
                          <div className="min-w-0">
                            <div className="text-xs font-bold">{tool.label}</div>
                            <div className="text-[10px] text-slate-400">{tool.desc}</div>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ml-1 ${
                            tool.active ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {tool.active ? (isEn ? 'ON' : 'Đang bật') : (isEn ? 'Enable' : 'Bật')}
                        </span>
                      </button>
                    );
                  })}

                {selectedVessel && (
                  <button
                    type="button"
                    disabled={interactionMode === 'guided'}
                    onClick={() => {
                      if (interactionMode === 'manual') {
                        placeReagentOnBench({ chemId: 'boiling_chips', massGrams: 1, solidForm: 'viên' });
                      } else {
                        addChemicalToVessel(selectedVessel.id, { chemId: 'boiling_chips', massGrams: 1, solidForm: 'viên' });
                      }
                      onActionDone?.();
                    }}
                    className="w-full p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left disabled:opacity-50"
                  >
                    <div className="flex items-start space-x-2.5">
                      <Plus className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-white">{isEn ? 'Porous Boiling Chips (SiO₂)' : 'Đá bọt điều hòa sôi (SiO₂ xốp)'}</div>
                        <div className="text-[10px] text-slate-400">{isEn ? 'Prevents sudden bumping while heating' : 'Chống quá sôi đột ngột khi đun nóng'}</div>
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-emerald-400 shrink-0" />
                  </button>
                )}
              </div>
            )}

            {/* Nhóm 4: Điện hóa & Khuấy trộn */}
            {(apparatusGroup === 'all' || apparatusGroup === 'electro') && selectedVessel && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <p className="text-[11px] font-extrabold text-emerald-300 uppercase tracking-wider">
                  {isEn ? '4. Electrolysis & Stirring Apparatus' : '4. Thiết bị điện phân & khuấy trộn'}
                </p>
                {[
                  {
                    id: 'electrodes',
                    label: isEn ? 'Graphite Electrodes + DC Power Supply' : 'Bộ Điện cực Graphite + Nguồn điện DC',
                    desc: isEn ? 'Cathode (−) black & Anode (+) red clips for plating/gas' : 'Kẹp Cathode (−) đen & Anode (+) đỏ, mạ đồng & sinh khí',
                    active: selectedVessel.isElectrolyzing,
                    icon: Zap,
                    onClick: () => toggleElectrolyzeVessel(selectedVessel.id),
                  },
                  {
                    id: 'membrane',
                    label: isEn ? 'Porous Ion-Exchange Diaphragm' : 'Màng ngăn xốp trao đổi ion',
                    desc: isEn ? 'Separates Cathode H₂/NaOH and Anode Cl₂ in brine' : 'Ngăn tách H₂/NaOH (Cathode) và Cl₂ (Anode) khi ĐP NaCl',
                    active: Boolean(selectedVessel.hasMembrane),
                    icon: Layers,
                    onClick: () => toggleMembraneVessel(selectedVessel.id),
                  },
                  {
                    id: 'stirrer',
                    label: isEn ? 'Glass Stirring Rod (3D Vortex)' : 'Đũa khuấy thủy tinh (Tạo xoáy nước)',
                    desc: isEn ? 'Spins solution smoothly with live 3D vortex' : 'Quay trộn đều dung dịch với mặt xoáy 3D thực',
                    active: selectedVessel.isStirring,
                    icon: RotateCw,
                    onClick: () => toggleStirVessel(selectedVessel.id),
                  },
                ].map((tool) => {
                  const ToolIcon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      disabled={interactionMode === 'guided'}
                      onClick={() => {
                        tool.onClick();
                        onActionDone?.();
                      }}
                      className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-left transition-all disabled:opacity-50 ${
                        tool.active
                          ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                          : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-white'
                      }`}
                    >
                      <div className="flex items-start space-x-2.5 min-w-0">
                        <ToolIcon className={`w-4 h-4 shrink-0 mt-0.5 ${tool.active ? 'text-emerald-300' : 'text-cyan-400'}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold">{tool.label}</div>
                          <div className="text-[10px] text-slate-400">{tool.desc}</div>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ml-1 ${
                          tool.active ? 'bg-emerald-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {tool.active ? (isEn ? 'ON' : 'Đang bật') : (isEn ? 'Enable' : 'Bật')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          filteredChems.map((chem) => {
            const hz = chem.hazardBadge ? HAZARD_ICON_MAP[chem.hazardBadge] : null;
            const isOnBench = interactionMode === 'manual' && benchChemIds.has(chem.id);
            return (
              <button
                key={chem.id}
                type="button"
                disabled={interactionMode === 'guided'}
                onClick={() => openConfig(chem)}
                className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 disabled:opacity-50 ${
                  isOnBench
                    ? 'bg-emerald-950/45 hover:bg-emerald-950/65 border-emerald-500/60'
                    : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:border-cyan-500/60'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/60"
                      style={{ backgroundColor: chem.color }}
                    />
                    <span className="text-sm font-extrabold text-white truncate">{isEn ? chem.name.en : chem.name.vi}</span>
                    {isOnBench && (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-extrabold shrink-0">
                        {isEn ? 'On bench' : 'Trên bàn'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-cyan-300 font-bold">
                    <ChemFormula formula={chem.formula} />
                    {chem.molarMass && <span className="text-slate-300 font-normal">• M = {chem.molarMass}</span>}
                    {hz && (
                      <span className={`px-2 py-0.5 rounded border text-xs font-bold ${hz.style}`}>
                        {hz.icon} {isEn ? hz.en : chem.hazardBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-200 line-clamp-2 leading-snug">{isEn ? chem.description.en : chem.description.vi}</p>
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
                <h3 className="text-base font-extrabold text-white">{isEn ? configChem.name.en : configChem.name.vi}</h3>
                <p className="text-xs text-cyan-300 font-bold">
                  <ChemFormula formula={configChem.formula} /> •{' '}
                  {interactionMode === 'manual'
                    ? isEn
                      ? 'Place on 3D workbench (uncap & drag step-by-step)'
                      : 'Đặt lên bàn 3D để tự mở nắp & kéo thả từng bước'
                    : `${isEn ? 'Add to:' : 'Thêm vào:'} ${selectedVessel?.label}`}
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
                <span>
                  {isEn
                    ? `Warning: ${HAZARD_ICON_MAP[configChem.hazardBadge]?.en || configChem.hazardBadge}. ${configChem.description.en}`
                    : `Cảnh báo: ${configChem.hazardBadge}. ${configChem.description.vi}`}
                </span>
              </div>
            )}

            {configChem.state === 'solid' ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span>{isEn ? 'Mass m (g)' : 'Khối lượng m (g)'}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0.05}
                        max={50}
                        step={0.05}
                        value={massGrams}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v) && v > 0) setMassGrams(Math.min(50, Number(v.toFixed(2))));
                        }}
                        className="w-20 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/50 text-right font-mono text-cyan-300 text-xs focus:outline-none"
                      />
                      <span className="text-cyan-300 font-mono">g</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={20}
                    step={0.05}
                    value={Math.min(20, massGrams)}
                    onChange={(e) => setMassGrams(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {[0.1, 0.5, 1.0, 2.0, 5.0, 10.0].map((presetG) => (
                      <button
                        key={presetG}
                        type="button"
                        onClick={() => setMassGrams(presetG)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                          massGrams === presetG
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-cyan-500/50'
                        }`}
                      >
                        {presetG}g
                      </button>
                    ))}
                  </div>
                  {configChem.molarMass && (
                    <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">{isEn ? 'Calculated moles (n = m/M):' : 'Số mol tương ứng (n = m/M):'}</span>
                      <span className="font-mono font-extrabold text-emerald-300">
                        {(massGrams / configChem.molarMass).toFixed(4)} mol
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{isEn ? 'Solid Form' : 'Dạng tồn tại'}</label>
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
                        {isEn ? (f === 'bột' ? 'Powder' : f === 'viên' ? 'Granules' : 'Strip / Foil') : f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span>{isEn ? 'Volume V (mL) — micro to macro' : 'Thể tích V (mL) — hỗ trợ vi lượng'}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0.05}
                        max={250}
                        step={0.05}
                        value={volumeMl}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v) && v > 0) setVolumeMl(Math.min(250, Number(v.toFixed(2))));
                        }}
                        className="w-20 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/50 text-right font-mono text-cyan-300 text-xs focus:outline-none"
                      />
                      <span className="text-cyan-300 font-mono">mL</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={200}
                    step={0.1}
                    value={Math.min(200, volumeMl)}
                    onChange={(e) => setVolumeMl(Number(Number(e.target.value).toFixed(2)))}
                    className="w-full accent-cyan-500"
                  />
                  {/* Quick micro-volume chips (1 drop = 0.05mL, 0.5mL, 1mL, 5mL, 10mL, 25mL, 50mL) */}
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {[
                      { v: 0.05, label: isEn ? '1 drop (0.05)' : '1 giọt (0.05)' },
                      { v: 0.2, label: '0.2 mL' },
                      { v: 0.5, label: '0.5 mL' },
                      { v: 1, label: '1 mL' },
                      { v: 5, label: '5 mL' },
                      { v: 10, label: '10 mL' },
                      { v: 25, label: '25 mL' },
                      { v: 50, label: '50 mL' },
                    ].map((chip) => (
                      <button
                        key={chip.v}
                        type="button"
                        onClick={() => setVolumeMl(chip.v)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                          volumeMl === chip.v
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-cyan-500/50'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>
                {configChem.state === 'aqueous' && (
                  hasFixedConcentration(configChem) ? (
                    <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-300">
                        {isEn ? 'Fixed Label Concentration' : 'Nồng độ cố định theo nhãn'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-extrabold">
                        {configChem.concentration || configChem.formula}
                      </span>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                        <span>{isEn ? 'Molarity C_M (M)' : 'Nồng độ mol C_M (M)'}</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0.01}
                            max={6.0}
                            step={0.05}
                            value={molarity}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (Number.isFinite(v) && v > 0) setMolarity(Math.min(6, Number(v.toFixed(2))));
                            }}
                            className="w-20 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/50 text-right font-mono text-cyan-300 text-xs focus:outline-none"
                          />
                          <span className="text-cyan-300 font-mono">M</span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0.05}
                        max={3.0}
                        step={0.05}
                        value={Math.min(3.0, molarity)}
                        onChange={(e) => setMolarity(Number(Number(e.target.value).toFixed(2)))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                  )
                )}
                {configChem.state === 'aqueous' && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{isEn ? 'Solute moles (n = C_M · V):' : 'Số mol chất tan (n = C_M · V):'}</span>
                    <span className="font-mono font-extrabold text-emerald-300">
                      {((molarity * volumeMl) / 1000).toFixed(5)} mol
                    </span>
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
                {isEn ? 'Cancel' : 'Hủy'}
              </button>
              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold"
              >
                {interactionMode === 'manual'
                  ? isEn
                    ? 'Place on 3D Bench'
                    : 'Đặt lên bàn 3D'
                  : isEn
                  ? 'Add to 3D Bench'
                  : 'Thêm vào bàn 3D'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
