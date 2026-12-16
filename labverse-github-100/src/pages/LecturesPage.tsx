// src/pages/LecturesPage.tsx
import React from 'react';
import { OnlineLecturesModule } from '../components/Lectures/OnlineLecturesModule';

export const LecturesPage: React.FC = () => {
  return (
    <div className="flex-1 bg-slate-50 text-slate-900">
      <OnlineLecturesModule />
    </div>
  );
};

export default LecturesPage;
