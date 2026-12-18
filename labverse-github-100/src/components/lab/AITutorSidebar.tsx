import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Lightbulb, 
  HelpCircle, 
  MessageSquare,
  Crown,
  BookOpen,
  X
} from 'lucide-react';
import { ChatMessage, AppTier } from '../../types';
import { askSocraticTutor, SocraticTutorContext, SAMPLE_SOCRATIC_SCENARIOS } from '../../services/ai';
import { storageService } from '../../services/storage';
import { sound } from '../../services/soundService';

interface AITutorSidebarProps {
  experimentId: string;
  experimentTitle: string;
  currentStage: string;
  telemetrySummary: string;
  currentTier: AppTier;
  onOpenUpgradeModal: () => void;
}

export const AITutorSidebar: React.FC<AITutorSidebarProps> = ({
  experimentId,
  experimentTitle,
  currentStage,
  telemetrySummary,
  currentTier,
  onOpenUpgradeModal,
}) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Chào em! Thầy là Gia sư Hóa học LabVerse AI (GDPT 2018). Thầy luôn ở đây để giúp em giải thích các hiện tượng trong thí nghiệm "${experimentTitle}" theo phương pháp tư duy gợi mở. Em có thắc mắc gì không?`,
      timestamp: Date.now(),
      isHint: true,
      revealedAnswer: false,
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [canRevealAnswer, setCanRevealAnswer] = useState(false);
  const [isScenarioModalOpen, setIsScenarioModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const { allowed, remaining } = storageService.canAskAi(currentTier);

  const scrollToBottom = (behavior: 'smooth' | 'auto' = 'smooth') => {
    // Only scroll within the chat container, never scroll the whole window!
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior,
      });
    }
  };

  useEffect(() => {
    // Only scroll down within chat when a user adds a message or AI finishes, never disrupt the page on initial load
    if (messages.length > 1 || isLoading) {
      scrollToBottom('smooth');
    }
  }, [messages, isLoading]);

  const quickQuestions: Record<string, string[]> = {
    titration: [
      'Vì sao lúc đầu nhỏ NaOH vào vệt hồng lại biến mất ngay?',
      'Làm thế nào để nhận biết chính xác điểm tương đương?',
      'Tại sao nhỏ quá 25 mL dung dịch lại chuyển sang hồng đậm?',
    ],
    'sodium-water': [
      'Tại sao Sodium lại tự vo tròn thành viên bi bạc?',
      'Khí sinh ra là khí gì và có nguy cơ cháy nổ không?',
      'Vì sao dung dịch lại đổi sang màu hồng fuchsia?',
    ],
    electrolysis: [
      'Tại sao cực âm lại bám một lớp kim loại màu đỏ gạch?',
      'Bọt khí sủi ở cực dương là khí gì?',
      'Vì sao màu xanh của dung dịch CuSO₄ lại nhạt dần?',
    ],
  };

  const handleSendMessage = async (textToSend?: string, isRequestingFullAnswer = false) => {
    const query = (textToSend || inputText).trim();
    if (!query && !isRequestingFullAnswer) return;

    if (!allowed && !isRequestingFullAnswer) {
      onOpenUpgradeModal();
      return;
    }

    const userMsgId = `user_${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: isRequestingFullAnswer ? '💡 Em muốn xem lời giải khoa học chi tiết của hiện tượng này!' : query,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    if (!isRequestingFullAnswer && currentTier === 'standard') {
      storageService.incrementAiQuestions();
    }

    try {
      const history = messages.map(m => ({
        role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.text,
      }));

      const context: SocraticTutorContext = {
        experimentId,
        experimentTitle,
        currentStage,
        telemetrySummary,
        studentQuestion: query,
        conversationHistory: history,
        isRequestingFullAnswer,
      };

      const response = await askSocraticTutor(context);

      const aiMsgId = `ai_${Date.now()}`;
      setMessages(prev => [
        ...prev,
        {
          id: aiMsgId,
          sender: 'ai',
          text: response.message,
          timestamp: Date.now(),
          isHint: response.isGuidingHint,
          revealedAnswer: !response.isGuidingHint,
        }
      ]);

      setCanRevealAnswer(response.canRequestFullAnswer);
      sound.playDropSound();
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          sender: 'ai',
          text: 'Gia sư AI đang kết nối lại mạng... Em có thể thử hỏi lại sau giây lát!',
          timestamp: Date.now(),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl flex flex-col h-[520px] lg:h-[620px] border border-slate-200 shadow-2xs">
      
      {/* Header */}
      <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 rounded-t-2xl">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-600 flex items-center justify-center shadow-xs">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Gia Sư Socratic AI
              </h4>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-sky-100 text-sky-800 font-mono font-bold">
                GDPT 2018
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Gợi mở từng bước, không spoil đáp án</p>
          </div>
        </div>

        {/* Actions: Scenarios + Quota tag */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsScenarioModalOpen(true)}
            className="text-[10px] font-bold px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 flex items-center space-x-1 transition-colors"
            title="Xem 5 kịch bản sư phạm mẫu"
          >
            <BookOpen className="w-3 h-3 text-sky-600" />
            <span className="hidden sm:inline">5 Kịch bản mẫu</span>
          </button>

          {currentTier === 'standard' ? (
            <button
              onClick={onOpenUpgradeModal}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 flex items-center space-x-1 font-semibold"
              title="Nâng cấp để hỏi không giới hạn"
            >
              <span>Còn {remaining}/5</span>
              <Crown className="w-3 h-3 text-amber-500" />
            </button>
          ) : (
            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 font-bold flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span className="hidden sm:inline">Không giới hạn</span>
            </span>
          )}
        </div>
      </div>

      {/* Messages List */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
        {messages.map(msg => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-2.5 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-sky-700 border border-slate-200'
                }`}
              >
                {isUser ? 'Em' : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[85%] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-sky-600 text-white rounded-tr-none'
                    : msg.revealedAnswer
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-tl-none font-medium'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none shadow-2xs'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center space-x-2 text-slate-500 text-xs py-2">
            <Bot className="w-4 h-4 text-sky-600 animate-spin" />
            <span className="italic">Gia sư AI đang suy nghĩ câu hỏi gợi mở...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Reveal Answer Action if available */}
      {canRevealAnswer && (
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 flex items-center justify-between">
          <span className="text-[11px] text-amber-900 font-medium">Em đã suy nghĩ xong chưa?</span>
          <button
            onClick={() => handleSendMessage(undefined, true)}
            className="text-xs px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center space-x-1 transition-colors shadow-2xs"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Xem lời giải chi tiết</span>
          </button>
        </div>
      )}

      {/* Quick Suggestion Chips */}
      <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
        {(quickQuestions[experimentId] || quickQuestions['titration']).map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isLoading}
            className="flex-shrink-0 text-[11px] py-1 px-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors truncate max-w-[200px] shadow-2xs font-medium"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input box */}
      <div className="p-3 border-t border-slate-200 bg-white rounded-b-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={allowed ? 'Hỏi gia sư AI: Vì sao dung dịch lại đổi màu?...' : 'Hết lượt miễn phí hôm nay - Nâng cấp Pro!'}
            disabled={isLoading || (!allowed && currentTier === 'standard')}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white focus:ring-1 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim() || (!allowed && currentTier === 'standard')}
            className="p-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white transition-colors shadow-2xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Modal 5 Kịch bản mẫu (Testing Scenarios Modal) */}
      {isScenarioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm sm:text-base">
                    5 Kịch Bản Hội Thoại Gia Sư Socratic Mẫu
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tuân thủ 100% nguyên tắc gợi mở, chuẩn thuật ngữ SGK Hóa GDPT 2018
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsScenarioModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content: Scrollable list of scenarios */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {SAMPLE_SOCRATIC_SCENARIOS.map((sc, idx) => (
                <div
                  key={sc.id}
                  className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-cyan-300 text-xs sm:text-sm">
                      {sc.title}
                    </h4>
                    <button
                      onClick={() => {
                        setIsScenarioModalOpen(false);
                        handleSendMessage(sc.dialogue[0].user);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-600/30 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/40 font-semibold transition-colors"
                    >
                      Thử câu này ➔
                    </button>
                  </div>

                  <p className="text-slate-400 italic">
                    {sc.description}
                  </p>

                  {/* Dialogue Turns */}
                  <div className="space-y-2 pt-1 border-t border-slate-900">
                    {sc.dialogue.map((turn) => (
                      <div key={turn.turn} className="space-y-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                        <div className="flex items-start space-x-2">
                          <span className="font-bold text-cyan-400 shrink-0">Học sinh:</span>
                          <span className="text-slate-200">{turn.user}</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="font-bold text-emerald-400 shrink-0">Gia sư AI:</span>
                          <span className="text-emerald-200 leading-relaxed">{turn.ai}</span>
                        </div>
                        <div className="text-[10px] text-amber-400/90 font-mono bg-amber-500/10 px-2 py-0.5 rounded inline-block mt-1">
                          🎯 Ghi chú sư phạm: {turn.pedagogyNote}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-slate-950/80 border-t border-slate-800 text-right">
              <button
                onClick={() => setIsScenarioModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
