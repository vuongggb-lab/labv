// src/components/common/MemeToast.tsx
import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { X, Sparkles } from 'lucide-react';
import { ChemMeme } from '../../data/memes';
import { sound } from '../../services/soundService';

interface MemeToastProps {
  meme: ChemMeme | null;
  onClose: () => void;
}

export const MemeToast: React.FC<MemeToastProps> = ({ meme, onClose }) => {
  useEffect(() => {
    if (meme) {
      if (meme.trigger.includes('success') || meme.trigger.includes('perfect')) {
        sound.playSuccessChime();
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.7 },
            colors: ['#0284c7', '#ea580c', '#ec4899', '#facc15', '#10b981'],
          });
        } catch {
          // ignore
        }
      } else {
        sound.playMemeBoing();
      }

      const timer = setTimeout(() => {
        onClose();
      }, 5500);
      return () => clearTimeout(timer);
    }
  }, [meme, onClose]);

  if (!meme) return null;

  const isSuccess = meme.trigger.includes('success') || meme.trigger.includes('perfect');

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full p-4 rounded-2xl bg-white border border-slate-200 shadow-2xl animate-fade-in">
      <div className="flex items-start space-x-3">
        <div className="text-3xl p-2 rounded-xl bg-slate-50 border border-slate-200 shadow-2xs">
          {meme.emoji}
        </div>
        <div className="flex-1 pr-6">
          <div className="flex items-center space-x-2 mb-1">
            <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
              isSuccess ? 'bg-sky-50 text-sky-800 border border-sky-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}>
              {meme.badgeText}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Meme Mode</span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 mb-0.5">{meme.title}</h4>
          <p className="text-xs text-slate-600 leading-relaxed">{meme.caption}</p>
        </div>
      </div>
      <button
        onClick={onClose}
        className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
