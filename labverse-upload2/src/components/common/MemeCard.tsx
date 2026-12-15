// src/components/common/MemeCard.tsx
import React, { useEffect, useState } from "react";
import { fetchRandomMeme } from "../../services/memeService";

export const MemeCard: React.FC = () => {
  const [meme, setMeme] = useState<{ url: string; title: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchRandomMeme();
        setMeme(data);
      } catch (e) {
        console.error(e);
        setError("Failed to load meme");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="p-4 text-center">Loading meme…</div>;
  if (error) return <div className="p-4 text-red-400">{error}</div>;

  return (
    <div className="bg-white border border-slate-200 p-2 m-2 rounded-xl shadow-sm transition-transform hover:scale-105 max-w-full max-h-80 overflow-hidden">
      <img src={meme!.url} alt={meme!.title} className="w-full h-auto object-contain rounded-lg" />
      <div className="mt-1 text-xs text-center text-slate-700 font-medium">{meme!.title}</div>
    </div>
  );
};
