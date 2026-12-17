import React, { useState, useEffect } from 'react';
import LighthouseLogo from './LighthouseLogo';

export default function OnboardingView({ onStart, onSelectLanguage, selectedLanguage = 'pt' }) {
  const [typedText, setTypedText] = useState('');
  const fullText = 'A Bíblia no seu ritmo.';
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Efeito de máquina de escrever (Typewriter)
  useEffect(() => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx <= fullText.length) {
        setTypedText(fullText.slice(0, currentIdx));
        currentIdx++;
      } else {
        clearInterval(interval);
      }
    }, 70);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-between px-6 py-6 text-stone-900 bg-[#FAF8F5]">
      {/* Topo / Logo */}
      <div className="flex flex-col items-center pt-3 text-center">
        <LighthouseLogo className="w-16 h-16 text-[#8C7355] mb-2" color="#8C7355" />
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 font-sans">
          SimpleDo
        </h1>
      </div>

      {/* Meio: Seleção de Idioma */}
      <div className="my-auto py-4">
        <p className="text-center text-xs font-medium text-stone-500 mb-4 tracking-wide">
          Escolha seu idioma · 言語を選択
        </p>

        <div className="grid grid-cols-2 gap-3.5 max-w-[280px] mx-auto">
          {/* Opção Português */}
          <button
            onClick={() => onSelectLanguage?.('pt')}
            className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer border ${
              selectedLanguage === 'pt'
                ? 'bg-white border-[#8C7355] shadow-md shadow-[#8C7355]/10 ring-1 ring-[#8C7355]'
                : 'bg-white/60 border-stone-200/80 hover:bg-white text-stone-600'
            }`}
          >
            <span className="font-semibold text-sm text-stone-900">Português</span>
            <span className="text-[11px] text-stone-500 mt-0.5">(Brasil)</span>
          </button>

          {/* Opção Japonês */}
          <button
            onClick={() => onSelectLanguage?.('ja')}
            className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer border ${
              selectedLanguage === 'ja'
                ? 'bg-white border-[#8C7355] shadow-md shadow-[#8C7355]/10 ring-1 ring-[#8C7355]'
                : 'bg-white/60 border-stone-200/80 hover:bg-white text-stone-600'
            }`}
          >
            <span className="font-semibold text-sm text-stone-900">日本語</span>
            <span className="text-[11px] text-stone-500 mt-0.5">(日本)</span>
          </button>
        </div>

        {/* Bloco Typewriter Tagline */}
        <div className="mt-8 text-center min-h-[64px] flex flex-col items-center justify-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
            TypewriterTagline
          </span>
          <p className="font-serif text-lg sm:text-xl text-stone-800 font-medium">
            {typedText}
            <span className="inline-block w-0.5 h-4 bg-[#8C7355] ml-1 animate-pulse align-middle" />
          </p>
        </div>
      </div>

      {/* Rodapé: Indicadores de carrossel e Botão de ação */}
      <div className="flex flex-col items-center gap-4 pb-2">
        {/* Carousel Dots */}
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-1.5 rounded-full bg-[#8C7355]" />
          <div className="w-1.5 h-1.5 rounded-full bg-stone-300" />
          <div className="w-1.5 h-1.5 rounded-full bg-stone-300" />
        </div>

        {/* Botão Marrom CTA */}
        <button
          onClick={onStart}
          className="w-full py-3.5 px-6 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white font-medium text-sm tracking-wide shadow-md shadow-[#8C7355]/25 transition cursor-pointer active:scale-[0.99]"
        >
          Começar 7 dias grátis
        </button>
      </div>
    </div>
  );
}
