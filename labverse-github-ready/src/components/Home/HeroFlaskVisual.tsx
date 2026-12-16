// src/components/Home/HeroFlaskVisual.tsx
// Minh họa Bình cầu thí nghiệm phát sáng với hiệu ứng animation sóng chất lỏng, bọt khí và quỹ đạo electron
import React from 'react';

export const HeroFlaskVisual: React.FC = () => {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none bg-gradient-to-br from-[#e6f2ff] via-[#f4f9ff] to-[#e9efff]">
      {/* Ambient soft glow */}
      <div className="absolute w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl animate-pulse" />
      <div className="absolute -bottom-10 w-80 h-32 rounded-full bg-blue-500/20 blur-2xl" />

      {/* Floating translucent hexagon cards */}
      <div
        className="absolute top-6 left-6 w-14 h-14 rounded-2xl bg-white/75 backdrop-blur-md border border-sky-200/80 shadow-md flex items-center justify-center text-sky-600 font-mono text-xs font-black animate-bounce"
        style={{ animationDuration: '4s' }}
      >
        H₂SO₄
      </div>
      <div
        className="absolute top-8 right-8 w-16 h-12 rounded-2xl bg-white/75 backdrop-blur-md border border-indigo-200/80 shadow-md flex items-center justify-center text-indigo-600 font-mono text-xs font-black animate-bounce"
        style={{ animationDuration: '5s', animationDelay: '0.8s' }}
      >
        [Cu(NH₃)₄]²⁺
      </div>
      <div
        className="absolute bottom-14 left-8 w-14 h-11 rounded-2xl bg-white/80 backdrop-blur-md border border-cyan-200/80 shadow-md flex items-center justify-center text-cyan-700 font-mono text-xs font-black animate-bounce"
        style={{ animationDuration: '4.5s', animationDelay: '0.4s' }}
      >
        pH 7.0
      </div>

      {/* Main SVG Round-Bottom Flask + Orbital Rings + Glowing Podium */}
      <svg viewBox="0 0 360 320" className="w-full max-w-[340px] h-auto drop-shadow-xl relative z-10">
        <defs>
          <linearGradient id="podiumGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="orbitGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id="orbitGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
          </linearGradient>
          <clipPath id="bulbClip">
            <circle cx="180" cy="175" r="66" />
          </clipPath>
        </defs>

        {/* Glowing Circular Podium */}
        <ellipse cx="180" cy="268" rx="95" ry="20" fill="#93c5fd" opacity="0.35" />
        <ellipse cx="180" cy="262" rx="82" ry="16" fill="url(#podiumGrad)" stroke="#bae6fd" strokeWidth="2" />
        <ellipse cx="180" cy="259" rx="68" ry="11" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.85" />

        {/* Back Orbital Ring */}
        <g transform="rotate(-24 180 165)">
          <ellipse cx="180" cy="165" rx="126" ry="42" fill="none" stroke="url(#orbitGrad1)" strokeWidth="3" />
          <circle cx="54" cy="165" r="6" fill="#38bdf8">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 180 165"
              to="360 180 165"
              dur="7s"
              repeatCount="indefinite"
            />
          </circle>
        </g>

        {/* Round-Bottom Flask Glass Outer */}
        <circle cx="180" cy="175" r="70" fill="url(#glassGrad)" stroke="#7dd3fc" strokeWidth="2.5" />

        {/* Liquid Inside Bulb */}
        <g clipPath="url(#bulbClip)">
          <rect x="110" y="168" width="140" height="80" fill="url(#liquidGrad)">
            <animate attributeName="y" values="168;164;168" dur="3s" repeatCount="indefinite" />
          </rect>
          {/* Meniscus Surface */}
          <ellipse cx="180" cy="168" rx="66" ry="10" fill="#7dd3fc" opacity="0.85">
            <animate attributeName="cy" values="168;164;168" dur="3s" repeatCount="indefinite" />
          </ellipse>

          {/* Animated Rising Bubbles */}
          <circle cx="158" cy="220" r="4" fill="#e0f2fe" opacity="0.85">
            <animate attributeName="cy" values="230;170" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="184" cy="228" r="5" fill="#ffffff" opacity="0.9">
            <animate attributeName="cy" values="235;168" dur="1.8s" begin="0.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.95;0" dur="1.8s" begin="0.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="204" cy="218" r="3.5" fill="#bae6fd" opacity="0.85">
            <animate attributeName="cy" values="225;170" dur="2.5s" begin="1.1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.85;0" dur="2.5s" begin="1.1s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Flask Neck & Rim */}
        <rect x="158" y="64" width="44" height="50" fill="url(#glassGrad)" stroke="#7dd3fc" strokeWidth="2.2" />
        <ellipse cx="180" cy="64" rx="26" ry="6.5" fill="#f0f9ff" stroke="#38bdf8" strokeWidth="2.5" />

        {/* Glossy Glass Highlight */}
        <path
          d="M 134 150 Q 126 175 138 205"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Front Orbital Ring */}
        <g transform="rotate(24 180 165)">
          <ellipse cx="180" cy="165" rx="126" ry="42" fill="none" stroke="url(#orbitGrad2)" strokeWidth="3" />
          <circle cx="306" cy="165" r="6.5" fill="#6366f1">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="360 180 165"
              to="0 180 165"
              dur="6s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      </svg>
    </div>
  );
};
