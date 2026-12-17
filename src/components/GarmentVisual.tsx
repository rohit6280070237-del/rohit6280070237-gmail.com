import { useState } from 'react';
import { Article, GarmentIllustrationType } from '../types';

interface GarmentVisualProps {
  article: Article;
  activeColorHex?: string;
  className?: string;
}

function GarmentVectorSilhouette({
  type,
  tintHex,
}: {
  type: GarmentIllustrationType;
  tintHex: string;
}) {
  switch (type) {
    case 'hoodie':
      return (
        <svg viewBox="0 0 240 240" className="w-44 h-44 drop-shadow-sm" aria-hidden="true">
          <path
            d="M78 46 C92 30, 148 30, 162 46 L196 68 L216 140 L188 148 L174 96 L174 198 L66 198 L66 96 L52 148 L24 140 L44 68 Z"
            fill={tintHex}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M88 48 C100 66, 140 66, 152 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M84 140 L156 140 L164 178 L76 178 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity="0.65"
          />
          <line x1="112" y1="62" x2="112" y2="88" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
          <line x1="128" y1="62" x2="128" y2="88" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
          <rect x="136" y="84" width="14" height="14" fill="#A62C2B" opacity="0.9" />
        </svg>
      );
    case 'shirt':
      return (
        <svg viewBox="0 0 240 240" className="w-44 h-44 drop-shadow-sm" aria-hidden="true">
          <path
            d="M84 42 L120 56 L156 42 L198 66 L210 124 L178 130 L168 88 L168 196 L72 196 L72 88 L62 130 L30 124 L42 66 Z"
            fill={tintHex}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M84 42 L104 72 L120 56 L136 72 L156 42" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <line x1="120" y1="56" x2="120" y2="196" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
          <rect x="84" y="96" width="24" height="28" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
          <rect x="132" y="96" width="24" height="28" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
          <circle cx="120" cy="86" r="2" fill="currentColor" opacity="0.75" />
          <circle cx="120" cy="114" r="2" fill="currentColor" opacity="0.75" />
          <circle cx="120" cy="142" r="2" fill="currentColor" opacity="0.75" />
          <circle cx="120" cy="170" r="2" fill="#A62C2B" />
        </svg>
      );
    case 'tank':
      return (
        <svg viewBox="0 0 240 240" className="w-44 h-44 drop-shadow-sm" aria-hidden="true">
          <path
            d="M84 40 L98 40 C102 68, 138 68, 142 40 L156 40 C158 76, 174 96, 174 114 L170 198 L70 198 L66 114 C66 96, 82 76, 84 40 Z"
            fill={tintHex}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="88" y1="58" x2="88" y2="194" stroke="currentColor" strokeWidth="0.7" opacity="0.28" strokeDasharray="3 4" />
          <line x1="120" y1="68" x2="120" y2="194" stroke="currentColor" strokeWidth="0.7" opacity="0.28" strokeDasharray="3 4" />
          <line x1="152" y1="58" x2="152" y2="194" stroke="currentColor" strokeWidth="0.7" opacity="0.28" strokeDasharray="3 4" />
          <rect x="112" y="48" width="16" height="5" fill="#A62C2B" opacity="0.9" />
        </svg>
      );
    case 'pants':
      return (
        <svg viewBox="0 0 240 240" className="w-44 h-44 drop-shadow-sm" aria-hidden="true">
          <path
            d="M72 36 L168 36 L184 198 L136 198 L120 104 L104 198 L56 198 Z"
            fill={tintHex}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="72" y1="52" x2="168" y2="52" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
          <line x1="94" y1="52" x2="90" y2="96" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
          <line x1="146" y1="52" x2="150" y2="96" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
          <rect x="64" y="106" width="20" height="32" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
          <rect x="156" y="106" width="20" height="32" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
          <circle cx="120" cy="44" r="3" fill="#A62C2B" />
        </svg>
      );
    case 'print-tee':
      return (
        <svg viewBox="0 0 240 240" className="w-44 h-44 drop-shadow-sm" aria-hidden="true">
          <path
            d="M84 44 C102 58, 138 58, 156 44 L198 66 L210 112 L176 122 L168 92 L168 196 L72 196 L72 92 L64 122 L30 112 L42 66 Z"
            fill={tintHex}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Minimalist Tokyo Circle & Crane Geometric Print */}
          <circle cx="120" cy="116" r="24" fill="#A62C2B" opacity="0.88" />
          <path d="M98 124 L120 96 L142 124 Z" fill="none" stroke="#F7F4EE" strokeWidth="1.4" />
          <line x1="92" y1="154" x2="148" y2="154" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
        </svg>
      );
    case 'tee':
    default:
      return (
        <svg viewBox="0 0 240 240" className="w-44 h-44 drop-shadow-sm" aria-hidden="true">
          <path
            d="M84 44 C102 58, 138 58, 156 44 L198 66 L210 112 L176 122 L168 92 L168 196 L72 196 L72 92 L64 122 L30 112 L42 66 Z"
            fill={tintHex}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="134" y="88" width="16" height="16" fill="none" stroke="#A62C2B" strokeWidth="1.3" />
          <line x1="138" y1="96" x2="146" y2="96" stroke="#A62C2B" strokeWidth="1.3" />
        </svg>
      );
  }
}

export function GarmentVisual({
  article,
  activeColorHex,
  className = '',
}: GarmentVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const swatchHex = activeColorHex ?? article.colors[0]?.hex ?? '#D8CCBA';

  if (article.image && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#ECE6DA] dark:bg-[#1B1D19] ${className}`}>
        <img
          src={article.image}
          alt={`${article.name} — Era & Ever ${article.category}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col items-center justify-center bg-[#EFEAE0] dark:bg-[#1B1D19] text-[#1C1C1A] dark:text-[#EDE8DE] p-6 ${className}`}
    >
      {/* Subtle Washi Grid Specification Lines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20 dark:opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Corner Tokyo Atelier Stamp */}
      <div className="absolute top-3.5 left-4 flex items-center gap-2 text-[11px] font-mono-num tracking-wider opacity-60">
        <span>{article.sku}</span>
        <span>·</span>
        <span>{article.fabricWeight}</span>
      </div>

      <div className="absolute bottom-3.5 right-4 text-[11px] tracking-widest opacity-55">
        {article.japaneseSub}
      </div>

      <div className="relative z-10 transition-transform duration-500 ease-out group-hover:scale-105">
        <GarmentVectorSilhouette
          type={article.illustrationType}
          tintHex={swatchHex}
        />
      </div>
    </div>
  );
}
