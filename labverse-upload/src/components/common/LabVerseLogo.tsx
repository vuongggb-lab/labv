// src/components/common/LabVerseLogo.tsx
import React from 'react';

interface LabVerseLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showBadge?: boolean;
  subtitle?: string;
  className?: string;
}

export const LabVerseIcon: React.FC<{ className?: string; variant?: 'light' | 'dark' }> = ({
  className = 'w-10 h-10',
  variant = 'light',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const isDark = variant === 'dark';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-label="LabVerse Emblem"
    >
      <defs>
        <linearGradient id={`hexBorder-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? '#22d3ee' : '#0891b2'} />
          <stop offset="50%" stopColor={isDark ? '#3b82f6' : '#2563eb'} />
          <stop offset="100%" stopColor={isDark ? '#818cf8' : '#4f46e5'} />
        </linearGradient>
        <linearGradient id={`flaskStroke-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isDark ? '#e0f2fe' : '#0e7490'} />
          <stop offset="100%" stopColor={isDark ? '#38bdf8' : '#1d4ed8'} />
        </linearGradient>
        <linearGradient id={`liquidFill-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id={`orbitGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={isDark ? '#34d399' : '#059669'} stopOpacity="0.95" />
          <stop offset="50%" stopColor={isDark ? '#22d3ee' : '#0284c7'} stopOpacity="1" />
          <stop offset="100%" stopColor={isDark ? '#a78bfa' : '#4f46e5'} stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Outer Hexagonal Molecular Crest (Transparent Background) */}
      <path
        d="M60 12 L101 35.5 Q104 37.3 104 40.8 L104 79.2 Q104 82.7 101 84.5 L60 108 Q57 109.7 54 108 L19 84.5 Q16 82.7 16 79.2 L16 40.8 Q16 37.3 19 35.5 L54 12 Q57 10.3 60 12 Z"
        fill="none"
        stroke={`url(#hexBorder-${uid})`}
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {/* Subtle inner benzene dashed ring */}
      <path
        d="M60 20 L95 40 L95 80 L60 100 L25 80 L25 40 Z"
        stroke={isDark ? '#38bdf8' : '#0284c7'}
        strokeOpacity="0.24"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />

      {/* Glowing Liquid inside Flask */}
      <path
        d="M44 65 Q52 61.5 60 65 T76 65 L81.5 76 C84 81 81 85.5 75.5 85.5 L44.5 85.5 C39 85.5 36 81 38.5 76 Z"
        fill={`url(#liquidFill-${uid})`}
        opacity="0.92"
      />

      {/* Liquid Surface Shimmer */}
      <path
        d="M44 65 Q52 61.5 60 65 T76 65"
        stroke={isDark ? '#a7f3d0' : '#059669'}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.95"
      />

      {/* Erlenmeyer Flask Outline */}
      <path
        d="M51 31 L69 31 M54.5 31 L54.5 46 L38.5 76 C36 81 39 85.5 44.5 85.5 L75.5 85.5 C81 85.5 84 81 81.5 76 L65.5 46 L65.5 31"
        stroke={`url(#flaskStroke-${uid})`}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Rising Reaction Bubbles */}
      <circle cx="54" cy="75" r="2.8" fill="#ffffff" opacity="0.9" />
      <circle cx="65" cy="71" r="2.2" fill="#a7f3d0" opacity="0.95" />
      <circle cx="59.5" cy="55" r="2.5" fill={isDark ? '#67e8f9' : '#06b6d4'} opacity="0.9" />
      <circle cx="61.5" cy="40" r="1.9" fill={isDark ? '#a5f3fc' : '#0284c7'} opacity="0.85" />

      {/* Physics Elliptical Atomic Orbit */}
      <g transform="rotate(-26 60 60)">
        <ellipse
          cx="60"
          cy="60"
          rx="53"
          ry="17.5"
          stroke={`url(#orbitGrad-${uid})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Orbiting Electron Particles */}
        <circle cx="113" cy="60" r="4.5" fill={isDark ? '#22d3ee' : '#0284c7'} />
        <circle cx="113" cy="60" r="2" fill="#ffffff" />
        <circle cx="7" cy="60" r="3.6" fill={isDark ? '#34d399' : '#10b981'} />
      </g>

      {/* AI Knowledge Sparkle (Top Right) */}
      <path
        d="M96 15 L98.2 21.8 L105 24 L98.2 26.2 L96 33 L93.8 26.2 L87 24 L93.8 21.8 Z"
        fill={isDark ? '#facc15' : '#f59e0b'}
      />
      <circle cx="96" cy="24" r="2" fill="#fef3c7" />
    </svg>
  );
};

export const LabVerseLogo: React.FC<LabVerseLogoProps> = ({
  variant = 'light',
  size = 'md',
  showText = true,
  showBadge = true,
  subtitle,
  className = '',
}) => {
  const iconDimensions = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  }[size];

  const textSize = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  }[size];

  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex items-center space-x-2.5 group ${className}`}>
      <div className="relative flex-shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2">
        <LabVerseIcon className={iconDimensions} variant={variant} />
      </div>

      {showText && (
        <div className="leading-tight">
          <div className="flex items-center space-x-1.5">
            <span
              className={`font-black tracking-tight ${textSize} ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              LAB
              <span
                className={
                  isDark
                    ? 'text-cyan-400'
                    : 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600'
                }
              >
                VERSE
              </span>
            </span>

            {showBadge && (
              <span
                className={`text-[10px] uppercase font-extrabold tracking-wider px-1.5 py-0.5 rounded border ${
                  isDark
                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                    : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                }`}
              >
                GDPT 2018
              </span>
            )}
          </div>

          {subtitle && (
            <p
              className={`text-[10px] font-medium hidden sm:block tracking-wide ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
