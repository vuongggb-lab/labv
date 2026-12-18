// src/components/AIChatbox/Lab3DAIChatbox.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, Send, Trash2, X, Sparkles, MessageSquare } from 'lucide-react';
import { useLab3DStore } from '../../store/lab3DStore';
import { CHEMICAL_INVENTORY } from '../../data/virtualLabData';
import { askSocraticTutor } from '../../services/ai';

interface ChatMsg {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

export const Lab3DAIChatbox: React.FC<{ forceOpenMobile?: boolean; onMobileClose?: () => void }> = ({
  forceOpenMobile = false,
  onMobileClose,
}) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { vessels, selectedVesselId, isAiChatOpen, setIsAiChatOpen } = useLab3DStore();
  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || vessels[0];

  const welcomeText = isEn
    ? 'Hello! I am your 3D Chemistry AI Tutor. Whenever you pour or drop reagents and trigger a reaction, I will automatically explain the phenomenon and balanced equation right here!'
    : 'Xin chào! Mình là Trợ lý AI Hóa học 3D. Khi bạn cho hóa chất vào bình và có phản ứng xảy ra, mình sẽ tự động giải thích chi tiết hiện tượng và phương trình ngay tại đây!';

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'init',
      sender: 'ai',
      text: welcomeText,
    },
  ]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'init' ? { ...m, text: welcomeText } : m))
    );
  }, [welcomeText]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const lastAnnouncedEqRef = useRef<string>('');

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Tự động giải thích ngay khi phản ứng mới xảy ra trên bình đang chọn
  useEffect(() => {
    if (!selectedVessel || selectedVessel.detectedEquations.length === 0) {
      if (selectedVessel?.contents.length === 0) lastAnnouncedEqRef.current = '';
      return;
    }
    const eqKey = `${selectedVessel.id}:${selectedVessel.detectedEquations.map((e) => e.equation).join('|')}`;
    if (eqKey === lastAnnouncedEqRef.current) return;
    lastAnnouncedEqRef.current = eqKey;

    const eqLines = selectedVessel.detectedEquations
      .map((e, idx) => {
        const num = e.order || idx + 1;
        const stageTag = e.stage ? `[${e.stage}] ` : '';
        return `${num}. ${stageTag}${e.equation}\n   ↳ ${e.title}`;
      })
      .join('\n');
    const obs = [
      selectedVessel.precipitateName ? `${isEn ? 'Precipitate' : 'Kết tủa tạo thành'}: ${selectedVessel.precipitateName}` : '',
      selectedVessel.gasName ? `${isEn ? 'Gas evolved' : 'Khí thoát ra'}: ${selectedVessel.gasName}` : '',
      selectedVessel.hasSilverMirror ? (isEn ? 'Reflective silver mirror plated on glass wall' : 'Xuất hiện lớp bạc sáng bám thành bình') : '',
      selectedVessel.flameTestLabel ? `${isEn ? 'Flame color' : 'Màu ngọn lửa'}: ${selectedVessel.flameTestLabel}` : '',
      `${isEn ? 'Temperature' : 'Nhiệt độ'}: ${selectedVessel.temperature}°C | pH: ${selectedVessel.ph}`,
    ]
      .filter(Boolean)
      .join('\n');

    setMessages((prev) => [
      ...prev,
      {
        id: `auto_${Date.now()}`,
        sender: 'ai',
        text: isEn
          ? `🧪 Reaction sequence in ${selectedVessel.label} (${selectedVessel.detectedEquations.length}):\n${eqLines}\n\n📌 Observations:\n${obs}`
          : `🧪 Thứ tự phản ứng trong ${selectedVessel.label} (${selectedVessel.detectedEquations.length} phản ứng):\n${eqLines}\n\n📌 Hiện tượng ghi nhận:\n${obs}`,
      },
    ]);
  }, [selectedVessel, isEn]);

  const buildContextSummary = () => {
    if (!selectedVessel || selectedVessel.contents.length === 0) {
      return 'Bình đang chọn hiện chưa có hóa chất nào.';
    }
    const items = selectedVessel.contents.map((c) => {
      const def = CHEMICAL_INVENTORY.find((d) => d.id === c.chemId);
      const qty = c.massGrams > 0 ? `${c.massGrams}g (${c.solidForm || 'viên'})` : `${c.volumeMl}mL (${c.molarity}M)`;
      return `${def?.name.vi || c.chemId} (${def?.formula || c.chemId}): ${qty}`;
    });
    const eqs = selectedVessel.detectedEquations.map((e) => e.equation).join('; ');
    const extras = [
      selectedVessel.precipitateName ? `Kết tủa: ${selectedVessel.precipitateName}` : '',
      selectedVessel.gasName ? `Khí: ${selectedVessel.gasName}` : '',
      selectedVessel.indicatorNote ? `Chỉ thị: ${selectedVessel.indicatorNote}` : '',
    ]
      .filter(Boolean)
      .join(', ');
    return `Dụng cụ: ${selectedVessel.label}. Hóa chất: ${items.join(', ')}. Nhiệt độ: ${selectedVessel.temperature}°C, pH: ${selectedVessel.ph}. Phản ứng: ${eqs || 'Chưa có'}. ${extras}`;
  };

  const handleSend = async (promptText?: string) => {
    const q = (promptText ?? input).trim();
    if (!q || loading) return;
    if (!promptText) setInput('');

    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, sender: 'user', text: q }]);
    setLoading(true);

    try {
      const contextStr = buildContextSummary();
      const res = await askSocraticTutor({
        experimentId: 'lab-3d',
        experimentTitle: isEn ? 'LabVerse 3D Virtual Chemistry Lab' : 'Phòng thí nghiệm Hóa học 3D LabVerse',
        currentStage: contextStr,
        telemetrySummary: selectedVessel
          ? `T=${selectedVessel.temperature}°C, pH=${selectedVessel.ph}, V=${selectedVessel.liquidVolumeMl}mL`
          : 'T=25°C, pH=7.0',
        studentQuestion: q,
        language: isEn ? 'en' : 'vi',
        conversationHistory: messages.map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        })),
      });
      setMessages((prev) => [...prev, { id: `a_${Date.now()}`, sender: 'ai', text: res.message }]);
    } catch {
      const fallback = selectedVessel?.detectedEquations[0]
        ? `Trong ${selectedVessel.label}: ${selectedVessel.detectedEquations[0].equation} (${selectedVessel.detectedEquations[0].title})`
        : `Trạng thái hiện tại: ${buildContextSummary()} Bạn hãy thêm hóa chất từ kho bên trái để quan sát phản ứng nhé!`;
      setMessages((prev) => [...prev, { id: `a_${Date.now()}`, sender: 'ai', text: fallback }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isAiChatOpen && !forceOpenMobile) {
    return (
      <button
        type="button"
        onClick={() => setIsAiChatOpen(true)}
        className="fixed bottom-4 right-4 z-40 px-4 py-3 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-extrabold text-sm shadow-xl flex items-center space-x-2 hover:scale-105 transition-transform"
        title={isEn ? 'Open 3D Chemistry AI Tutor' : 'Mở Trợ lý AI Hóa học'}
      >
        <MessageSquare className="w-4 h-4" />
        <span>{isEn ? '3D AI Tutor' : 'Trợ lý AI 3D'}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-900/95 border-l border-slate-800 text-slate-100">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/50 flex items-center justify-center">
            <Bot className="w-4 h-4 text-teal-300" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-white">
              {isEn ? 'Chemistry AI Tutor' : 'Trợ Lý AI Hóa Học'}
            </h3>
            <p className="text-xs text-teal-300 font-semibold">
              {isEn ? '3D Virtual Lab Assistant' : 'Trợ lý thực hành Hóa học 3D'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={() => setMessages([messages[0]])}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title={isEn ? 'Clear chat history' : 'Xóa lịch sử chat'}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (onMobileClose && window.innerWidth < 1024) {
                onMobileClose();
              } else {
                setIsAiChatOpen(false);
              }
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title={isEn ? 'Collapse AI panel' : 'Thu gọn Trợ lý AI'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Action Chips */}
      <div className="p-2 border-b border-slate-800 flex flex-nowrap lg:flex-wrap overflow-x-auto no-scrollbar gap-1.5 bg-slate-950/30 shrink-0">
        {(isEn
          ? [
              'Explain the reaction phenomenon',
              'Write balanced molecular & net ionic equations',
              'Analyze limiting reagent & precipitate yield',
            ]
          : [
              'Giải thích hiện tượng vừa xảy ra',
              'Viết phương trình phân tử & ion thu gọn',
              'Tính toán chất dư / lượng kết tủa theo số mol vừa chọn',
            ]
        ).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => handleSend(chip)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-teal-900/60 border border-slate-700 hover:border-teal-500/50 text-xs font-semibold text-teal-200 flex items-center space-x-1 text-left whitespace-nowrap lg:whitespace-normal shrink-0 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-teal-400" />
            <span>{chip}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-sm">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] px-3.5 py-2.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-cyan-600 text-white rounded-br-none font-medium'
                  : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-none'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-sm text-teal-300 font-semibold animate-pulse">
            {isEn ? 'AI is analyzing reaction telemetry...' : 'AI đang phân tích dữ liệu phản ứng...'}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-800 flex items-center space-x-2 bg-slate-950/60"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isEn ? 'Ask any chemistry question...' : 'Hỏi bất kỳ câu hỏi hóa học nào...'}
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
