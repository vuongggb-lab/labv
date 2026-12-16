// src/pages/ExperimentPage.tsx
import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, 
  RotateCcw, 
  ShieldAlert, 
  CheckCircle2, 
  BookOpen, 
  Sparkles,
  HelpCircle,
  FlaskConical,
  Atom,
  ArrowRight,
  ClipboardList,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { getExperimentById } from '../data/experiments';
import { AppTier, PhenomenonStage } from '../types';
import { EquationDisplay } from '../components/lab/EquationDisplay';
import { PhenomenonCard } from '../components/lab/PhenomenonCard';
import { ToolRack } from '../components/lab/ToolRack';
import { TelemetryPanel } from '../components/lab/TelemetryPanel';
import { AITutorSidebar } from '../components/lab/AITutorSidebar';
import { TitrationCurveChart } from '../components/charts/TitrationCurveChart';
import { TitrationSim } from '../components/simulations/TitrationSim';
import { SodiumWaterSim } from '../components/simulations/SodiumWaterSim';
import { ElectrolysisSim } from '../components/simulations/ElectrolysisSim';
import { SafetyAlertModal } from '../components/common/SafetyAlertModal';
import { MemeToast } from '../components/common/MemeToast';
import { ChemMeme, getMemeByTrigger } from '../data/memes';
import { storageService } from '../services/storage';

interface ExperimentPageProps {
  currentTier: AppTier;
  memeMode: boolean;
  onOpenUpgradeModal: () => void;
}

export const ExperimentPage: React.FC<ExperimentPageProps> = ({
  currentTier,
  memeMode,
  onOpenUpgradeModal,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const currentLang = (i18n.language === 'en' ? 'en' : 'vi') as 'vi' | 'en';

  const experiment = getExperimentById(id || 'titration');

  // Simulation states
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [expPageTab, setExpPageTab] = useState<'instructions' | 'precautions'>('instructions');

  // Titration specific telemetry
  const [titrationData, setTitrationData] = useState({
    volumeAdded: 0,
    currentPh: 1.0,
    isEquivalenceReached: false,
    isOverTitrated: false,
  });

  // Sodium water telemetry
  const [sodiumData, setSodiumData] = useState({
    isReacting: false,
    temperature: 25,
    gasVolumeProduced: 0,
    isExploded: false,
  });

  // Electrolysis telemetry
  const [electrolysisData, setElectrolysisData] = useState({
    isPowerOn: false,
    currentAmps: 2.0,
    elapsedSeconds: 0,
    copperMassDeposited: 0,
    oxygenVolumeMl: 0,
    blueIntensity: 1.0,
  });

  // Modals & Meme triggers
  const [activeMeme, setActiveMeme] = useState<ChemMeme | null>(null);
  const [safetyAlert, setSafetyAlert] = useState<{ open: boolean; title?: string; message?: string }>({
    open: false,
  });

  if (!experiment) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">{isEn ? 'Experiment Not Found' : 'Không tìm thấy thí nghiệm'}</h2>
        <Link to="/lab" className="text-cyan-600 hover:underline">{isEn ? 'Back to Experiments Library' : 'Quay lại danh sách phòng lab'}</Link>
      </div>
    );
  }

  const currentStage: PhenomenonStage = experiment.phenomenaStages[currentStageIndex] || {
    stageId: 'default',
    thresholdCondition: 'Bắt đầu',
    title: { vi: 'Chuẩn bị thí nghiệm', en: 'Lab Setup' },
    observation: { vi: 'Hóa chất và dụng cụ đã sẵn sàng trên bàn thí nghiệm.', en: 'Equipment and reagents are set.' },
    explanation: { vi: 'Quan sát hiện tượng và ghi lại số liệu.', en: 'Observe and note down data.' },
  };

  const handleTriggerMeme = (trigger: ChemMeme['trigger']) => {
    if (!memeMode) return;
    const meme = getMemeByTrigger(trigger);
    if (meme) setActiveMeme(meme);
  };

  const handleTriggerSafety = (title: string, message: string) => {
    setSafetyAlert({ open: true, title, message });
  };

  // Compile Telemetry Items based on experiment ID
  let telemetryItems = [];
  let telemetrySummary = '';

  if (experiment.id === 'titration') {
    telemetryItems = [
      {
        label: isEn ? 'Solution pH' : 'pH Dung Dịch',
        value: titrationData.currentPh.toFixed(2),
        color: titrationData.isOverTitrated ? '#f43f5e' : titrationData.isEquivalenceReached ? '#fb7185' : '#38bdf8',
        badge: titrationData.isEquivalenceReached
          ? (isEn ? 'Persistent Pale Pink' : 'Hồng nhạt bền')
          : titrationData.isOverTitrated
          ? (isEn ? 'Over-titrated' : 'Hồng đậm thừa')
          : (isEn ? 'Colorless' : 'Không màu'),
      },
      {
        label: isEn ? 'V(NaOH) Added' : 'V(NaOH) Đã Nhỏ',
        value: titrationData.volumeAdded.toFixed(1),
        unit: 'mL',
        color: '#06b6d4',
      },
      {
        label: isEn ? 'Initial V(HCl)' : 'V(HCl) Ban Đầu',
        value: '25.0',
        unit: 'mL',
        color: '#94a3b8',
      },
      {
        label: isEn ? 'Standard C(NaOH)' : 'C(NaOH) Chuẩn',
        value: '0.10',
        unit: 'M',
        color: '#a855f7',
      },
    ];
    telemetrySummary = `V(NaOH) = ${titrationData.volumeAdded} mL, pH = ${titrationData.currentPh.toFixed(2)}`;
  } else if (experiment.id === 'sodium-water') {
    telemetryItems = [
      {
        label: 'Nhiệt Độ Cốc',
        value: sodiumData.temperature.toFixed(1),
        unit: '°C',
        color: sodiumData.temperature > 80 ? '#f43f5e' : '#f97316',
        badge: sodiumData.temperature > 97.8 ? 'Na nóng chảy' : 'Bình thường',
      },
      {
        label: 'Thể Tích Khí H₂',
        value: sodiumData.gasVolumeProduced.toFixed(1),
        unit: 'mL',
        color: '#06b6d4',
      },
      {
        label: 'Trạng Thái Na',
        value: sodiumData.isExploded ? 'Bốc cháy nổ' : sodiumData.isReacting ? 'Viên bi lỏng' : 'Chưa thả',
        color: sodiumData.isExploded ? '#f43f5e' : '#38bdf8',
      },
      {
        label: 'Độ Nhạt Màu Chỉ Thị',
        value: sodiumData.isReacting ? 'Hồng fuchsia' : 'Không màu',
        color: '#fb7185',
      },
    ];
    telemetrySummary = `Nhiệt độ = ${sodiumData.temperature}°C, V(H2) = ${sodiumData.gasVolumeProduced} mL`;
  } else if (experiment.id === 'electrolysis') {
    telemetryItems = [
      {
        label: isEn ? 'Current I' : 'Dòng Điện I',
        value: electrolysisData.isPowerOn ? electrolysisData.currentAmps.toFixed(2) : '0.00',
        unit: 'A',
        color: '#f59e0b',
        badge: electrolysisData.isPowerOn ? (isEn ? 'Active' : 'Đang chạy') : (isEn ? 'OFF' : 'Đã ngắt'),
      },
      {
        label: isEn ? 'Elapsed Time t' : 'Thời Gian t',
        value: electrolysisData.elapsedSeconds,
        unit: 's',
        color: '#38bdf8',
      },
      {
        label: isEn ? 'Cathode Cu Mass' : 'Khối Lượng Cu (Cathode)',
        value: electrolysisData.copperMassDeposited.toFixed(4),
        unit: 'g',
        color: '#ea580c',
        badge: isEn ? "Faraday's Law" : 'Định luật Faraday',
      },
      {
        label: isEn ? 'Anode O₂ Volume' : 'Thể Tích O₂ (Anode)',
        value: electrolysisData.oxygenVolumeMl.toFixed(2),
        unit: 'mL',
        color: '#10b981',
      },
    ];
    telemetrySummary = `I = ${electrolysisData.currentAmps}A, t = ${electrolysisData.elapsedSeconds}s, m_Cu = ${electrolysisData.copperMassDeposited}g`;
  } else {
    telemetryItems = [
      {
        label: isEn ? 'Curriculum Grade' : 'Cấp Lớp GDPT',
        value: experiment.grade === 'University' ? (isEn ? 'University' : 'Đại học') : `${isEn ? 'Grade' : 'Lớp'} ${experiment.grade}`,
        color: '#06b6d4',
        badge: 'GDPT 2018',
      },
      {
        label: isEn ? 'Est. Duration' : 'Thời Lượng Đề Xuất',
        value: experiment.durationMinutes,
        unit: isEn ? 'mins' : 'phút',
        color: '#38bdf8',
      },
      {
        label: isEn ? 'Reagents' : 'Số Lượng Hóa Chất',
        value: experiment.reagents.length,
        unit: isEn ? 'items' : 'chất',
        color: '#a855f7',
      },
      {
        label: isEn ? 'Safety Level' : 'Mức Độ An Toàn',
        value: experiment.safetyLevel === 'safe' ? (isEn ? 'Safe' : 'An toàn') : (isEn ? 'Caution' : 'Lưu ý'),
        color: experiment.safetyLevel === 'safe' ? '#10b981' : '#f59e0b',
        badge: isEn
          ? experiment.difficulty
          : experiment.difficulty === 'Basic'
          ? 'Cơ bản'
          : experiment.difficulty === 'Intermediate'
          ? 'Trung bình'
          : 'Nâng cao',
      },
    ];
    telemetrySummary = `${experiment.title[currentLang]} - ${experiment.curriculumTopic[currentLang]}`;
  }

  // Mark experiment as completed in localStorage & ensure page is scrolled to top
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    storageService.markExperimentCompleted(experiment.id);
  }, [experiment.id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center space-x-3">
          <Link
            to="/lab"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-200">
                Lớp {experiment.grade}
              </span>
              <span className="text-xs text-slate-500">
                {experiment.curriculumTopic[currentLang]}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              {experiment.title[currentLang]}
            </h1>
          </div>
        </div>

        {/* Safety Warning button if danger */}
        {experiment.safetyLevel === 'danger' && (
          <button
            onClick={() => handleTriggerSafety(
              'Cảnh Báo An Toàn Thí Nghiệm',
              experiment.safetyWarning?.[currentLang] || ''
            )}
            className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center space-x-1.5 hover:bg-rose-100 transition-colors shadow-sm"
          >
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Lưu Ý An Toàn Hóa Chất</span>
          </button>
        )}
      </div>

      {/* Main Dual-Split Lab Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column (Col 7 / 12): Interactive Simulation + Telemetry + Equation */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Simulation Viewport */}
          {experiment.id === 'titration' && (
            <TitrationSim
              onStateChange={(state) => {
                setTitrationData(state);
                setCurrentStageIndex(state.stageIndex);
              }}
              onTriggerMeme={handleTriggerMeme}
            />
          )}

          {experiment.id === 'sodium-water' && (
            <SodiumWaterSim
              onStateChange={(state) => {
                setSodiumData(state);
                setCurrentStageIndex(state.stageIndex);
              }}
              onTriggerMeme={handleTriggerMeme}
              onTriggerSafetyAlert={handleTriggerSafety}
            />
          )}

          {experiment.id === 'electrolysis' && (
            <ElectrolysisSim
              onStateChange={(state) => {
                setElectrolysisData(state);
                setCurrentStageIndex(state.stageIndex);
              }}
            />
          )}

          {experiment.id !== 'titration' && experiment.id !== 'sodium-water' && experiment.id !== 'electrolysis' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white via-cyan-50/40 to-blue-50/50 border border-cyan-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 border border-cyan-200 flex items-center justify-center font-bold shadow-xs">
                    <FlaskConical className="w-6 h-6 text-cyan-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      {isEn ? 'Interactive Virtual Lab Workbench' : 'Bàn Thí Nghiệm Ảo LabVerse'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isEn ? 'Direct Physics & Chemistry Engine Simulation' : 'Mô phỏng động học & hiện tượng hóa học chuẩn GDPT 2018'}
                    </p>
                  </div>
                </div>
                <span className="self-start sm:self-auto px-3.5 py-1 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800 border border-cyan-200">
                  {experiment.grade === 'University' ? (isEn ? 'University' : 'Đại học') : `${isEn ? 'Grade' : 'Lớp'} ${experiment.grade}`}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-600 space-y-2 shadow-xs">
                <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{isEn ? 'Standard Curriculum Practical Protocol' : 'Quy trình thực hành chuẩn GDPT 2018'}</span>
                </div>
                <p className="leading-relaxed">
                  {experiment.subtitle[currentLang]}
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-mono text-cyan-800">
                  <span className="px-3 py-1 rounded-lg bg-cyan-50 border border-cyan-200">
                    {experiment.equation.display}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500">
                  {isEn ? 'Apparatus, reagents & interactive stepper are ready on workbench' : 'Đã chuẩn bị sẵn sàng dụng cụ, hóa chất & trợ lý thao tác từng bước'}
                </div>
                <Link
                  to={`/virtual-lab?preset=${experiment.id}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-600/20 flex items-center justify-center space-x-2 active:scale-95 transition-all"
                >
                  <Atom className="w-4 h-4" />
                  <span>{isEn ? 'Launch Lab Workbench 🚀' : 'Khởi Động Bàn Thí Nghiệm 🚀'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Real-time Telemetry Panel */}
          <TelemetryPanel items={telemetryItems} />

          {/* If Titration: Live Titration Curve Chart */}
          {experiment.id === 'titration' && (
            <TitrationCurveChart
              currentVolume={titrationData.volumeAdded}
              currentPh={titrationData.currentPh}
            />
          )}

          {/* Chemical Equation Formatted Display */}
          <EquationDisplay equation={experiment.equation} />

          {/* Step-by-Step Instructions & Safety Precautions */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setExpPageTab('instructions')}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    expPageTab === 'instructions'
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Procedure Guide' : '📋 Hướng Dẫn Cách Làm'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpPageTab('precautions')}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    expPageTab === 'precautions'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Important Precautions' : '⚠️ Các Lưu Ý Khi Làm'}</span>
                </button>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {expPageTab === 'instructions' ? `${(experiment.instructions || []).length} bước thực hiện` : `${(experiment.precautions || []).length} lưu ý trọng tâm`}
              </span>
            </div>

            {expPageTab === 'instructions' && (
              <div className="space-y-3">
                {(experiment.instructions || []).map((inst) => (
                  <div key={inst.step} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start space-x-3 text-xs shadow-xs">
                    <div className="w-6 h-6 rounded-lg bg-cyan-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {inst.step}
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-slate-800">{inst.title[currentLang]}</div>
                      <div className="font-semibold text-slate-900">👉 {inst.action[currentLang]}</div>
                      <div className="text-slate-500 bg-white p-2 rounded-xl border border-slate-100">💡 {inst.detail[currentLang]}</div>
                    </div>
                  </div>
                ))}
                {(!experiment.instructions || experiment.instructions.length === 0) && (
                  <div className="p-4 text-center text-xs text-slate-400">
                    Quy trình đang được đồng bộ hóa với SGK GDPT 2018.
                  </div>
                )}
              </div>
            )}

            {expPageTab === 'precautions' && (
              <div className="space-y-3">
                {experiment.safetyWarning && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start space-x-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{experiment.safetyWarning[currentLang]}</span>
                  </div>
                )}
                {(experiment.precautions || []).map((prec, i) => (
                  <div key={i} className={`p-3.5 rounded-2xl border text-xs space-y-1 shadow-xs ${
                    prec.type === 'safety' ? 'bg-rose-50/60 border-rose-200 text-rose-950' :
                    prec.type === 'misconception' ? 'bg-amber-50/60 border-amber-200 text-amber-950' :
                    'bg-sky-50/60 border-sky-200 text-sky-950'
                  }`}>
                    <div className="flex items-center space-x-1.5 font-bold">
                      {prec.type === 'safety' ? <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> :
                       prec.type === 'misconception' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> :
                       <Lightbulb className="w-3.5 h-3.5 text-sky-600" />}
                      <span>{prec.title[currentLang]}</span>
                    </div>
                    <div className="text-slate-700 pl-5 leading-relaxed">{prec.content[currentLang]}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column (Col 5 / 12): Observations + Tool Rack + Socratic AI Tutor */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Real-time Observation Card */}
          <PhenomenonCard
            currentStage={currentStage}
            allStages={experiment.phenomenaStages}
          />

          {/* Available Tools & Reagents */}
          <ToolRack
            tools={experiment.tools}
            reagents={experiment.reagents}
          />

          {/* Socratic Virtual AI Tutor Sidebar */}
          <AITutorSidebar
            experimentId={experiment.id}
            experimentTitle={experiment.title[currentLang]}
            currentStage={currentStage.title[currentLang]}
            telemetrySummary={telemetrySummary}
            currentTier={currentTier}
            onOpenUpgradeModal={onOpenUpgradeModal}
          />

        </div>

      </div>

      {/* Safety Alert Modal */}
      <SafetyAlertModal
        isOpen={safetyAlert.open}
        onClose={() => setSafetyAlert({ open: false })}
        title={safetyAlert.title}
        message={safetyAlert.message}
        chemicalName={experiment.reagents[0]?.name[currentLang]}
      />

      {/* Meme Mode Toast */}
      <MemeToast
        meme={activeMeme}
        onClose={() => setActiveMeme(null)}
      />

    </div>
  );
};
