// src/components/lab/ToolRack.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Wrench, Beaker, Sparkles, CheckCircle2 } from 'lucide-react';
import { ToolItem, ReagentItem } from '../../types';

interface ToolRackProps {
  tools: ToolItem[];
  reagents: ReagentItem[];
  onSelectTool?: (toolId: string) => void;
  onSelectReagent?: (reagentId: string) => void;
  activeToolId?: string;
  activeReagentId?: string;
}

export const ToolRack: React.FC<ToolRackProps> = ({
  tools,
  reagents,
  onSelectTool,
  onSelectReagent,
  activeToolId,
  activeReagentId,
}) => {
  const { i18n } = useTranslation();
  const currentLang = (i18n.language === 'en' ? 'en' : 'vi') as 'vi' | 'en';

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-4">
      
      {/* Tools Section */}
      <div>
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          <Wrench className="w-3.5 h-3.5 text-sky-600" />
          <span>Dụng cụ thí nghiệm ({tools.length})</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {tools.map(tool => {
            const isSelected = activeToolId === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTool?.(tool.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start space-x-3 ${
                  isSelected
                    ? 'bg-sky-50 border-sky-400 shadow-xs text-sky-900 ring-1 ring-sky-300'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="p-2 rounded-lg bg-sky-100 text-sky-700 flex-shrink-0">
                  <Beaker className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-slate-900 truncate">
                      {tool.name[currentLang]}
                    </h5>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 ml-1 flex-shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {tool.description[currentLang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reagents Section */}
      <div>
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Hóa chất & Dung dịch ({reagents.length})</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {reagents.map(reagent => {
            const isSelected = activeReagentId === reagent.id;
            return (
              <button
                key={reagent.id}
                onClick={() => onSelectReagent?.(reagent.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start space-x-3 ${
                  isSelected
                    ? 'bg-amber-50 border-amber-400 shadow-xs text-amber-950 ring-1 ring-amber-300'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs flex-shrink-0 border border-slate-300 shadow-inner"
                  style={{ backgroundColor: reagent.color, color: '#0f172a' }}
                >
                  {reagent.formula.slice(0, 3)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {reagent.formula}
                    </span>
                    {reagent.concentration && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                        {reagent.concentration}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {reagent.name[currentLang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};
