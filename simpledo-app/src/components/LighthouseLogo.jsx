import React from 'react';

export default function LighthouseLogo({ className = 'w-16 h-16', color = '#8C7355' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Cúpula / Telhado do farol */}
      <path d="M50 14 L50 8" strokeWidth="2" />
      <path d="M42 22 Q50 14 58 22 Z" fill={`${color}15`} />
      
      {/* Câmara da lâmpada */}
      <rect x="42" y="22" width="16" height="12" rx="1" fill={`${color}20`} />
      <line x1="47" y1="22" x2="47" y2="34" strokeWidth="1.5" />
      <line x1="53" y1="22" x2="53" y2="34" strokeWidth="1.5" />
      
      {/* Grade / Varanda */}
      <line x1="38" y1="34" x2="62" y2="34" strokeWidth="2.5" />
      
      {/* Corpo afunilado da torre */}
      <path d="M41 34 L36 78 L64 78 L59 34 Z" fill="none" />
      <line x1="39" y1="50" x2="61" y2="50" strokeWidth="1.5" />
      <line x1="37.5" y1="64" x2="62.5" y2="64" strokeWidth="1.5" />
      
      {/* Janela central */}
      <rect x="48" y="54" width="4" height="6" rx="2" fill={color} />
      
      {/* Base de pedra */}
      <path d="M33 78 L30 86 L70 86 L67 78 Z" fill={`${color}15`} />
      <line x1="24" y1="86" x2="76" y2="86" strokeWidth="2.5" />

      {/* Raios de luz irradiantes */}
      <path d="M36 24 L16 16" strokeDasharray="3 3" opacity="0.8" />
      <path d="M34 28 L12 28" strokeDasharray="3 3" opacity="0.8" />
      <path d="M36 32 L16 40" strokeDasharray="3 3" opacity="0.8" />

      <path d="M64 24 L84 16" strokeDasharray="3 3" opacity="0.8" />
      <path d="M66 28 L88 28" strokeDasharray="3 3" opacity="0.8" />
      <path d="M64 32 L84 40" strokeDasharray="3 3" opacity="0.8" />
    </svg>
  );
}
