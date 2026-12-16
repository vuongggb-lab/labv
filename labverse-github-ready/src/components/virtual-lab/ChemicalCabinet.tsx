// src/components/virtual-lab/ChemicalCabinet.tsx
import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Search, 
  FlaskConical, 
  Pipette, 
  Flame, 
  AlertTriangle, 
  Sparkles, 
  Plus, 
  Layers,
  Check,
  Dna,
  X,
  Droplet,
  Droplets,
  Boxes,
  Palette,
  Atom,
  Leaf,
  LayoutGrid,
  List,
  Zap,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { CHEMICAL_INVENTORY, ChemicalCategory, ChemicalItem } from '../../data/virtualLabData';
import { sound } from '../../services/soundService';

interface ChemicalCabinetProps {
  onAddChemical: (chemical: ChemicalItem, amount: number) => void;
  activeVesselName: string;
  suggestedChemicalIds?: string[];
}

export const ChemicalCabinet: React.FC<ChemicalCabinetProps> = ({
  onAddChemical,
  activeVesselName,
  suggestedChemicalIds = [],
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = isEn ? 'en' : 'vi';

  const [selectedCategory, setSelectedCategory] = useState<ChemicalCategory | 'all'>('all');
  const [stateFilter, setStateFilter] = useState<'all' | 'aqueous' | 'solid' | 'liquid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedChemical, setSelectedChemical] = useState<ChemicalItem | null>(null);
  const [dispenseAmount, setDispenseAmount] = useState<number>(15);
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);

  const categories: { id: ChemicalCategory | 'all'; label: string; count: number; icon: React.ReactNode }[] = [
    { 
      id: 'all', 
      label: isEn ? 'All Reagents' : 'Tất Cả', 
      count: CHEMICAL_INVENTORY.length,
      icon: <Layers className="w-3.5 h-3.5" />
    },
    { 
      id: 'organic', 
      label: isEn ? 'Organic (Hóa 12)' : 'Hữu Cơ Hóa 12', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'organic').length,
      icon: <Leaf className="w-3.5 h-3.5 text-emerald-500" />
    },
    { 
      id: 'acid', 
      label: isEn ? 'Acids' : 'Axit', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'acid').length,
      icon: <FlaskConical className="w-3.5 h-3.5 text-rose-500" />
    },
    { 
      id: 'base', 
      label: isEn ? 'Bases' : 'Bazơ & Kiềm', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'base').length,
      icon: <Droplet className="w-3.5 h-3.5 text-indigo-500" />
    },
    { 
      id: 'salt', 
      label: isEn ? 'Salts' : 'Muối Dung Dịch', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'salt').length,
      icon: <Atom className="w-3.5 h-3.5 text-amber-500" />
    },
    { 
      id: 'solid', 
      label: isEn ? 'Solids & Metals' : 'Kim Loại & Rắn', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'solid').length,
      icon: <Boxes className="w-3.5 h-3.5 text-slate-500" />
    },
    { 
      id: 'indicator', 
      label: isEn ? 'Indicators' : 'Chỉ Thị Màu', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'indicator').length,
      icon: <Palette className="w-3.5 h-3.5 text-purple-500" />
    },
    { 
      id: 'solvent', 
      label: isEn ? 'Solvents' : 'Dung Môi (H₂O)', 
      count: CHEMICAL_INVENTORY.filter(c => c.category === 'solvent').length,
      icon: <Droplets className="w-3.5 h-3.5 text-cyan-500" />
    },
  ];

  // Suggested chemicals from active preset
  const suggestedChemicals = useMemo(() => {
    if (!suggestedChemicalIds || suggestedChemicalIds.length === 0) return [];
    const uniqueIds = Array.from(new Set(suggestedChemicalIds));
    return uniqueIds
      .map(id => CHEMICAL_INVENTORY.find(c => c.id === id))
      .filter((c): c is ChemicalItem => Boolean(c));
  }, [suggestedChemicalIds]);

  const filteredChemicals = useMemo(() => {
    return CHEMICAL_INVENTORY.filter((chem) => {
      const matchesCat = selectedCategory === 'all' || chem.category === selectedCategory;
      const matchesState = stateFilter === 'all' || chem.state === stateFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q || 
        chem.formula.toLowerCase().includes(q) || 
        chem.name.vi.toLowerCase().includes(q) || 
        chem.name.en.toLowerCase().includes(q) ||
        chem.id.toLowerCase().includes(q);
      return matchesCat && matchesState && matchesSearch;
    });
  }, [selectedCategory, stateFilter, searchQuery]);

  const handleSelectChemical = (chem: ChemicalItem) => {
    setSelectedChemical(chem);
    if (chem.state === 'solid') {
      setDispenseAmount(1.0);
    } else if (chem.category === 'indicator') {
      setDispenseAmount(2.0); // 2 drops
    } else {
      setDispenseAmount(15.0);
    }
  };

  const handleDispense = (chem: ChemicalItem, amount: number) => {
    onAddChemical(chem, amount);
    setRecentAddedId(chem.id);
    setTimeout(() => setRecentAddedId(null), 1200);

    if (chem.state === 'solid') {
      sound.playBubblePop();
    } else {
      sound.playDropSound();
    }
  };

  // Helper to render chemical specific icon
  const renderChemicalIcon = (chem: ChemicalItem) => {
    switch (chem.category) {
      case 'organic':
        return <Leaf className="w-3.5 h-3.5 text-emerald-600" />;
      case 'acid':
        return <FlaskConical className="w-3.5 h-3.5 text-rose-600" />;
      case 'base':
        return <Droplet className="w-3.5 h-3.5 text-indigo-600" />;
      case 'solid':
        return <Boxes className="w-3.5 h-3.5 text-slate-700" />;
      case 'indicator':
        return <Palette className="w-3.5 h-3.5 text-purple-600" />;
      case 'solvent':
        return <Droplets className="w-3.5 h-3.5 text-cyan-600" />;
      case 'salt':
      default:
        return <Atom className="w-3.5 h-3.5 text-amber-600" />;
    }
  };

  // Helper for mini realistic reagent bottle preview
  const renderReagentBottlePreview = (chem: ChemicalItem) => {
    return (
      <div className="relative w-7 h-9 rounded-md bg-slate-100 border border-slate-300 shadow-2xs flex flex-col items-center justify-end overflow-hidden shrink-0">
        {/* Bottle Cap */}
        <div className="absolute top-0 w-3.5 h-1.5 bg-slate-700 rounded-xs z-10" />
        {/* Bottle Neck */}
        <div className="absolute top-1 w-2.5 h-1 bg-slate-300 z-10" />
        
        {/* Fluid or Solid Filling */}
        <div 
          className="w-full transition-all duration-300 rounded-b-xs flex items-center justify-center relative overflow-hidden"
          style={{ 
            height: chem.state === 'solid' ? '65%' : '75%', 
            backgroundColor: chem.color || '#38bdf8',
            boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.6), inset 0 -1px 3px rgba(0,0,0,0.2)'
          }}
        >
          {chem.state === 'solid' ? (
            <div className="flex space-x-0.5 opacity-70">
              <span className="w-1 h-1 rounded-full bg-slate-900/60" />
              <span className="w-1 h-1 rounded-full bg-slate-900/60" />
            </div>
          ) : (
            <div className="w-full h-1 bg-white/40 absolute top-0" />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-md flex flex-col h-full overflow-hidden">
      
      {/* Top Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/70">
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              <FlaskConical className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 tracking-tight">
                {t('virtualLab.cabinetTitle', 'Tủ Hóa Chất Phòng Lab')}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {isEn ? 'Dispensing into:' : 'Đang nạp vào:'}{' '}
                <span className="font-bold text-cyan-700">{activeVesselName}</span>
              </p>
            </div>
          </div>

          {/* View Mode Toggle: Grid / List */}
          <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 rounded-lg text-xs transition-all ${
                viewMode === 'list' ? 'bg-cyan-600 text-white shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
              title={isEn ? 'List View' : 'Dạng danh sách chi tiết'}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded-lg text-xs transition-all ${
                viewMode === 'grid' ? 'bg-cyan-600 text-white shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
              title={isEn ? 'Grid View' : 'Dạng lưới dễ nhìn'}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Search Bar with Instant Clear Button */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('virtualLab.searchPlaceholder', 'Tìm nhanh theo tên, công thức (HCl, AgNO₃, Glucose, Este)...')}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded-md"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Suggested Reagents for Current Active Experiment */}
        {suggestedChemicals.length > 0 && !searchQuery && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider shrink-0 flex items-center space-x-1 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
              <Zap className="w-3 h-3 text-amber-600" />
              <span>{isEn ? 'Quick Lab Reagents:' : 'Gợi ý bài này:'}</span>
            </span>
            {suggestedChemicals.map(chem => (
              <button
                key={chem.id}
                onClick={() => handleSelectChemical(chem)}
                className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100 shadow-2xs shrink-0 flex items-center space-x-1 transition-all active:scale-95"
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: chem.color }} />
                <span>{chem.formula}</span>
              </button>
            ))}
          </div>
        )}

        {/* State of Matter Quick Pills Filter */}
        <div className="flex items-center justify-between pt-2.5 text-[11px]">
          <div className="flex items-center space-x-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">
              {isEn ? 'State:' : 'Thể:'}
            </span>
            <button
              onClick={() => setStateFilter('all')}
              className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition-all ${
                stateFilter === 'all'
                  ? 'bg-slate-800 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {isEn ? 'All' : 'Tất cả'}
            </button>
            <button
              onClick={() => setStateFilter('aqueous')}
              className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition-all flex items-center space-x-1 ${
                stateFilter === 'aqueous'
                  ? 'bg-cyan-600 text-white shadow-2xs'
                  : 'bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100'
              }`}
            >
              <span>💧 {isEn ? 'Aqueous' : 'Dung dịch'}</span>
            </button>
            <button
              onClick={() => setStateFilter('solid')}
              className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition-all flex items-center space-x-1 ${
                stateFilter === 'solid'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <span>🧊 {isEn ? 'Solid' : 'Chất rắn'}</span>
            </button>
          </div>

          <span className="text-[10px] font-mono font-bold text-slate-400">
            {filteredChemicals.length} {isEn ? 'items' : 'chất'}
          </span>
        </div>

        {/* Category Horizontal Tab Selector with Specific Icons */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pt-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-cyan-600 text-white shadow-sm ring-2 ring-cyan-400 font-bold'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1 rounded-md ${isSelected ? 'bg-cyan-700 text-white font-mono' : 'bg-slate-200 text-slate-600'}`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Chemical Items Display (List or Grid View) */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[390px]">
        {filteredChemicals.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 space-y-2">
            <Search className="w-6 h-6 mx-auto text-slate-400" />
            <p>{isEn ? 'No reagents match your current filter.' : 'Không tìm thấy hóa chất nào phù hợp.'}</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setStateFilter('all'); }}
              className="text-cyan-600 font-bold hover:underline"
            >
              {isEn ? 'Reset all filters' : 'Xóa tất cả bộ lọc'}
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* GRID VIEW: 2 Columns with compact bottle and name */
          <div className="grid grid-cols-2 gap-2">
            {filteredChemicals.map((chem) => {
              const isSelected = selectedChemical?.id === chem.id;
              const isRecentlyAdded = recentAddedId === chem.id;

              return (
                <div
                  key={chem.id}
                  onClick={() => handleSelectChemical(chem)}
                  className={`p-2.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between relative ${
                    isSelected
                      ? 'bg-cyan-50/80 border-cyan-500 ring-2 ring-cyan-500/30 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    {renderReagentBottlePreview(chem)}
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDispense(chem, chem.state === 'solid' ? 1.0 : chem.category === 'indicator' ? 2.0 : 15.0);
                      }}
                      className={`p-1.5 rounded-xl transition-all shadow-2xs shrink-0 ${
                        isRecentlyAdded
                          ? 'bg-emerald-600 text-white font-black animate-bounce shadow-sm'
                          : 'bg-slate-100 text-cyan-700 hover:bg-cyan-600 hover:text-white border border-slate-200 hover:border-cyan-600'
                      }`}
                      title={isEn ? 'Quick add' : 'Thêm nhanh'}
                    >
                      {isRecentlyAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="mt-2 space-y-0.5">
                    <div className="flex items-center space-x-1">
                      {renderChemicalIcon(chem)}
                      <span className="font-mono font-black text-xs text-slate-900 truncate">
                        {chem.formula}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium truncate">
                      {chem.name[currentLang] || chem.name.vi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* LIST VIEW: Detailed card with bottle, formula, hazard, description */
          filteredChemicals.map((chem) => {
            const isSelected = selectedChemical?.id === chem.id;
            const isRecentlyAdded = recentAddedId === chem.id;

            return (
              <div
                key={chem.id}
                onClick={() => handleSelectChemical(chem)}
                className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-cyan-50/80 border-cyan-500 ring-2 ring-cyan-500/30 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 shadow-2xs'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  {/* Miniature Reagent Bottle with Liquid/Solid Preview */}
                  {renderReagentBottlePreview(chem)}

                  {/* Chemical Information */}
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center space-x-1.5 flex-wrap">
                      <span className="p-1 rounded-md bg-slate-100 border border-slate-200 shrink-0">
                        {renderChemicalIcon(chem)}
                      </span>
                      <span className="font-mono font-black text-xs text-slate-900 tracking-tight">
                        {chem.formula}
                      </span>

                      {/* State Badge */}
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                        {chem.state === 'solid' ? (isEn ? 'Solid' : 'Chất rắn') : chem.state === 'liquid' ? (isEn ? 'Liquid' : 'Chất lỏng') : (isEn ? 'Aqueous' : 'Dung dịch')}
                      </span>

                      {/* Hazard Badge */}
                      {chem.hazardBadge && (
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-md border flex items-center space-x-0.5 ${
                          chem.hazardBadge === 'Axit ăn mòn'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : chem.hazardBadge === 'Kiềm mạnh'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : chem.hazardBadge === 'Hữu cơ'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : chem.hazardBadge === 'Dễ cháy'
                            ? 'bg-orange-50 text-orange-700 border-orange-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {chem.hazardBadge === 'Dễ cháy' && <Flame className="w-2.5 h-2.5 text-orange-600 mr-0.5" />}
                          <span>{chem.hazardBadge}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-800 font-semibold truncate">
                      {chem.name[currentLang] || chem.name.vi}
                    </p>

                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {chem.description[currentLang] || chem.description.vi}
                    </p>
                  </div>
                </div>

                {/* Direct Add Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDispense(chem, chem.state === 'solid' ? 1.0 : chem.category === 'indicator' ? 2.0 : 15.0);
                  }}
                  className={`p-2 rounded-xl transition-all shadow-2xs shrink-0 flex items-center justify-center ${
                    isRecentlyAdded
                      ? 'bg-emerald-600 text-white font-black animate-bounce shadow-sm'
                      : 'bg-slate-100 text-cyan-700 hover:bg-cyan-600 hover:text-white border border-slate-200 hover:border-cyan-600 active:scale-95'
                  }`}
                  title={isEn ? 'Add directly into vessel' : 'Thêm trực tiếp vào bình'}
                >
                  {isRecentlyAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Dispense Tray at Bottom */}
      {selectedChemical && (
        <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 animate-fade-in-up">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-slate-700 flex items-center space-x-1.5">
              <span>{isEn ? 'Dispense Amount:' : 'Định lượng thêm:'}</span>
              <span className="font-mono font-bold text-cyan-700 truncate">
                {selectedChemical.formula}
              </span>
            </div>
            <div className="flex items-center space-x-1.5 mt-1">
              {[
                selectedChemical.state === 'solid' ? 0.5 : 5,
                selectedChemical.state === 'solid' ? 1.0 : 15,
                selectedChemical.state === 'solid' ? 2.0 : 25,
                selectedChemical.state === 'solid' ? 5.0 : 50,
              ].map((val) => (
                <button
                  key={val}
                  onClick={() => setDispenseAmount(val)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    dispenseAmount === val
                      ? 'bg-cyan-600 text-white shadow-2xs font-bold'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {val}{selectedChemical.state === 'solid' ? 'g' : 'mL'}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => handleDispense(selectedChemical, dispenseAmount)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white font-bold text-xs shadow-sm hover:brightness-105 active:scale-95 transition-all flex items-center space-x-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>
              {isEn ? `Add ${dispenseAmount}${selectedChemical.state === 'solid' ? 'g' : 'mL'}` : `Nạp ${dispenseAmount}${selectedChemical.state === 'solid' ? 'g' : 'mL'}`}
            </span>
          </button>
        </div>
      )}

    </div>
  );
};
