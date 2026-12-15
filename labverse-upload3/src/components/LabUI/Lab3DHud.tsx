// src/components/LabUI/Lab3DHud.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  RotateCcw,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  AlertTriangle,
  Thermometer,
  Droplets,
  ArrowRightLeft,
  X,
  BotMessageSquare,
  Sparkles,
  RefreshCw,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Zap,
  Home,
} from 'lucide-react';
import { GUIDED_PRESETS_3D, useLab3DStore } from '../../store/lab3DStore';
import { ChemFormula } from '../common/ChemFormula';
import { sound } from '../../services/soundService';

export const Lab3DHud: React.FC = () => {
  const {
    vessels,
    selectedVesselId,
    interactionMode,
    setInteractionMode,
    activePresetId,
    guidedStepIndex,
    isPlayingGuided,
    setIsPlayingGuided,
    selectGuidedPreset,
    nextGuidedStep,
    prevGuidedStep,
    toggleHeatVessel,
    toggleStirVessel,
    toggleElectrolyzeVessel,
    pourBetweenVessels,
    spawnVessel,
    removeVessel,
    clearVessel,
    addChemicalToVessel,
    resetLab,
    safetyAlert,
    clearSafetyAlert,
    isAiChatOpen,
    setIsAiChatOpen,
  } = useLab3DStore();

  const [splintMsg, setSplintMsg] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];
  const otherVessel = vessels.find((v) => v.id !== selectedVessel?.id);
  const activePreset = GUIDED_PRESETS_3D.find((p) => p.id === activePresetId) || GUIDED_PRESETS_3D[0];

  useEffect(() => {
    if (interactionMode !== 'guided' || !isPlayingGuided) return;
    const timer = setInterval(() => {
      nextGuidedStep();
    }, 2800);
    return () => clearInterval(timer);
  }, [interactionMode, isPlayingGuided, nextGuidedStep]);

  const handleTestSplint = () => {
    if (!selectedVessel?.gasBubbles) {
      sound.playBeep();
      setSplintMsg('Chưa có khí thoát ra trong bình này để thử que đóm.');
      return;
    }
    const f = (selectedVessel.gasFormula || '').toUpperCase();
    if (f.includes('O2') || f.includes('O₂')) {
      sound.playSuccessChime();
      setSplintMsg('🔥 Khí O₂ làm que đóm còn tàn đỏ bùng cháy sáng rực!');
    } else if (f.includes('H2') || f.includes('H₂')) {
      sound.playHazardWarning();
      setSplintMsg('💥 Khí H₂ cháy với ngọn lửa xanh nhạt và phát tiếng nổ "bốp" đặc trưng!');
    } else if (f.includes('CO2') || f.includes('CO₂')) {
      sound.playBeep();
      setSplintMsg('💨 Khí CO₂ không duy trì sự cháy, làm tắt que đóm ngay lập tức!');
    } else {
      sound.playBubblePop();
      setSplintMsg(`Đang giải phóng khí ${selectedVessel.gasName || selectedVessel.gasFormula}.`);
    }
  };

  return (
    <div className="flex flex-col space-y-2.5 p-3 bg-slate-900/90 border-b border-slate-800 text-white">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            className="px-3 py-2 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 flex items-center space-x-1.5"
            title="Thoát Lab về Trang chủ"
          >
            <Home className="w-4 h-4 text-cyan-400" />
            <span>Trang chủ</span>
          </Link>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => setInteractionMode('manual')}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                interactionMode === 'manual' ? 'bg-cyan-500 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              Tự thao tác
            </button>
            <button
              type="button"
              onClick={() => setInteractionMode('guided')}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                interactionMode === 'guided' ? 'bg-emerald-500 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              Thí nghiệm mẫu
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedVessel && interactionMode === 'manual' && (
            <>
              <button
                type="button"
                onClick={() => addChemicalToVessel(selectedVessel.id, { chemId: 'h2o_distilled', volumeMl: 50 })}
                className="px-3 py-2 rounded-xl text-sm font-bold bg-sky-600 hover:bg-sky-500 text-white flex items-center space-x-1"
              >
                <Droplets className="w-4 h-4" />
                <span>+ H₂O (50mL)</span>
              </button>

              <button
                type="button"
                onClick={() => spawnVessel('beaker')}
                className="px-3 py-2 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40 flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm cốc</span>
              </button>

              {selectedVessel.contents.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearVessel(selectedVessel.id);
                    setSplintMsg(null);
                  }}
                  className="px-3 py-2 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-amber-200 border border-slate-600 flex items-center space-x-1"
                  title="Đổ hết hóa chất để cốc rỗng"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Để cốc rỗng</span>
                </button>
              )}

              {vessels.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeVessel(selectedVessel.id)}
                  className="px-3 py-2 rounded-xl text-sm font-bold bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 flex items-center space-x-1"
                  title="Bỏ cốc đang chọn"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Bỏ cốc</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  sound.playBubblePop();
                  toggleHeatVessel(selectedVessel.id);
                }}
                className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center space-x-1 border ${
                  selectedVessel.isHeated
                    ? 'bg-orange-500 text-slate-950 border-orange-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Flame className="w-4 h-4" />
                <span>{selectedVessel.isHeated ? 'Tắt đèn cồn' : 'Đèn cồn / Thử lửa'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playBubblePop();
                  toggleElectrolyzeVessel(selectedVessel.id);
                }}
                className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center space-x-1 border ${
                  selectedVessel.isElectrolyzing
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-slate-800 text-amber-300 border-amber-500/40 hover:bg-slate-700'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{selectedVessel.isElectrolyzing ? 'Tắt điện phân' : 'Điện phân'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playDropSound();
                  toggleStirVessel(selectedVessel.id);
                }}
                className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center space-x-1 border ${
                  selectedVessel.isStirring
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${selectedVessel.isStirring ? 'animate-spin' : ''}`} />
                <span>Khuấy</span>
              </button>

              <button
                type="button"
                onClick={handleTestSplint}
                className="px-3 py-2 rounded-xl text-sm font-bold bg-amber-950/70 hover:bg-amber-900 text-amber-200 border border-amber-500/40 flex items-center space-x-1"
              >
                <Sparkles className="w-4 h-4" />
                <span>Thử que đóm</span>
              </button>

              {otherVessel && selectedVessel.contents.length > 0 && (
                <button
                  type="button"
                  onClick={() => pourBetweenVessels(selectedVessel.id, otherVessel.id)}
                  className="px-3 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center space-x-1"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Rót sang {otherVessel.label.split('(')[0]}</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => {
              const next = !isMuted;
              setIsMuted(next);
              sound.setMuted(next);
            }}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1"
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
            <span className="hidden sm:inline">{isMuted ? 'Tắt tiếng' : 'Âm thanh'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetLab();
              setSplintMsg(null);
            }}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>

          {!isAiChatOpen && (
            <button
              type="button"
              onClick={() => setIsAiChatOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center space-x-1.5"
            >
              <BotMessageSquare className="w-3.5 h-3.5" />
              <span>Mở Trợ lý AI</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Sensor HUD */}
      {selectedVessel && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center space-x-2.5">
            <Thermometer className="w-5 h-5 text-orange-400 shrink-0" />
            <div>
              <div className="text-xs text-slate-300 font-bold">Nhiệt độ</div>
              <div className="font-mono font-extrabold text-base text-orange-300">
                {selectedVessel.temperature} °C {selectedVessel.isBoiling ? '(Đang sôi)' : ''}
              </div>
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center space-x-2.5">
            <Droplets className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <div className="text-xs text-slate-300 font-bold">Độ pH</div>
              <div className="font-mono font-extrabold text-base text-cyan-300">{selectedVessel.ph}</div>
            </div>
          </div>
          <div className="col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 overflow-hidden">
            <div className="min-w-0">
              <div className="text-xs text-slate-300 font-bold">Phản ứng & Hiện tượng</div>
              {selectedVessel.detectedEquations.length > 0 ? (
                <div className="text-sm font-bold text-emerald-300 truncate">
                  <ChemFormula formula={selectedVessel.detectedEquations[0].equation} />
                </div>
              ) : (
                <div className="text-sm text-slate-200">
                  {selectedVessel.indicatorNote || 'Chưa có phản ứng xảy ra'}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedVessel.precipitateName && (
                <span className="px-2.5 py-0.5 rounded bg-sky-900/70 border border-sky-400/50 text-sky-100 text-xs font-bold">
                  ↓ {selectedVessel.precipitateName}
                </span>
              )}
              {selectedVessel.gasName && (
                <span className="px-2.5 py-0.5 rounded bg-emerald-900/70 border border-emerald-400/50 text-emerald-100 text-xs font-bold">
                  ↑ {selectedVessel.gasFormula || selectedVessel.gasName}
                </span>
              )}
              {selectedVessel.hasSilverMirror && (
                <span className="px-2.5 py-0.5 rounded bg-slate-700 border border-slate-400 text-white text-xs font-bold">
                  ✨ Tráng bạc Ag
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {splintMsg && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-950/80 border border-amber-500/50 text-amber-100 text-sm font-semibold flex items-center justify-between">
          <span>{splintMsg}</span>
          <button type="button" onClick={() => setSplintMsg(null)} className="text-amber-200 hover:text-white ml-2">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {safetyAlert && (
        <div className="p-3.5 rounded-xl bg-rose-950/90 border-2 border-rose-500 text-rose-100 flex items-start justify-between gap-3 animate-pulse">
          <div className="flex items-start space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-black text-rose-300">{safetyAlert.title}</div>
              <p className="text-sm mt-0.5 leading-relaxed">{safetyAlert.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearSafetyAlert}
            className="p-1.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {interactionMode === 'guided' && activePreset && (() => {
        const totalSteps = activePreset.steps.length;
        const currentStepNum = guidedStepIndex + 1;
        const isCompleted = guidedStepIndex >= totalSteps - 1 && totalSteps > 0;
        const progressPct = totalSteps > 0 ? Math.max(0, Math.round((currentStepNum / totalSteps) * 100)) : 0;

        return (
          <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-500/50 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <select
                value={activePresetId}
                onChange={(e) => selectGuidedPreset(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-emerald-300 focus:outline-none flex-1 min-w-0"
              >
                {GUIDED_PRESETS_3D.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={prevGuidedStep}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white"
                  title="Bước trước"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isCompleted) {
                      selectGuidedPreset(activePresetId);
                      setTimeout(() => {
                        nextGuidedStep();
                        setIsPlayingGuided(true);
                      }, 50);
                      return;
                    }
                    if (guidedStepIndex === -1) nextGuidedStep();
                    setIsPlayingGuided(!isPlayingGuided);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-extrabold flex items-center space-x-1.5"
                >
                  {isPlayingGuided ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>
                    {isCompleted ? 'Chạy lại từ đầu' : isPlayingGuided ? 'Tạm dừng' : 'Phát tự động'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={nextGuidedStep}
                  disabled={isCompleted}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-40"
                  title="Bước tiếp theo"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Thanh tiến trình các bước */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span>Tiến độ thí nghiệm: Bước {Math.max(0, currentStepNum)} / {totalSteps}</span>
                <span className="text-emerald-400">{progressPct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="text-sm text-slate-100 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
              {guidedStepIndex >= 0 && activePreset.steps[guidedStepIndex] ? (
                <div className="space-y-1">
                  <div className="font-extrabold text-emerald-400">
                    {activePreset.steps[guidedStepIndex].instruction}
                  </div>
                  <p className="text-slate-200 leading-relaxed">{activePreset.steps[guidedStepIndex].narration}</p>
                  {isCompleted && (
                    <div className="mt-2 pt-2 border-t border-slate-800 text-cyan-300 font-bold">
                      🎉 Đã hoàn thành toàn bộ các bước! Bạn có thể bấm &quot;Chạy lại từ đầu&quot; hoặc hỏi Trợ lý AI bên phải.
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-slate-200">
                  Bấm <strong>Phát tự động</strong> để xem mô phỏng đầy đủ từng bước chuẩn SGK 2018 (hoặc bấm ⏭ để đi từng bước).
                </span>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
