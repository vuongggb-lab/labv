// src/pages/GameMapPage.tsx
import React from 'react';
import { AdventureMap } from '../components/gamification/AdventureMap';

export const GameMapPage: React.FC = () => {
  return (
    <div className="flex-1 bg-slate-50 text-slate-800 flex flex-col py-4">
      <AdventureMap />
    </div>
  );
};

export default GameMapPage;

