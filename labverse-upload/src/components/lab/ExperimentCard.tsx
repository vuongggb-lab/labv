// src/components/lab/ExperimentCard.tsx
import React from 'react';
import { ExperimentConfig } from '../../types';
import { useNavigate } from 'react-router-dom';

interface Props {
  experiment: ExperimentConfig;
}

const ExperimentCard: React.FC<Props> = ({ experiment }) => {
  const navigate = useNavigate();

  const handleStart = () => {
    localStorage.setItem('selectedExperiment', experiment.id);
    navigate(`/lab/${experiment.id}`);
  };

  return (
    <div className="glass-card p-4 m-2 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-all max-w-sm w-full">
      <h3 className="text-lg font-bold text-slate-900 mb-1">
        {experiment.title.vi}
      </h3>
      <p className="text-slate-600 text-xs mb-3">
        {experiment.subtitle.vi}
      </p>
      <button
        onClick={handleStart}
        className="mt-2 w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs py-2 px-3 rounded-xl transition-colors shadow-2xs"
      >
        Bắt đầu
      </button>
    </div>
  );
};

export default ExperimentCard;
