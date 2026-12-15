// src/pages/PeriodicGamePage.tsx
import React from 'react';
import { PeriodicTableGame } from '../components/periodic-table/PeriodicTableGame';

export const PeriodicGamePage: React.FC = () => {
  return (
    <div className="flex-1 bg-slate-50 text-slate-800 flex flex-col py-4">
      <PeriodicTableGame />
    </div>
  );
};

export default PeriodicGamePage;

