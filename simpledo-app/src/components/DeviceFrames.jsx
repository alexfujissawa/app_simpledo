import React from 'react';
import { Wifi, Battery } from 'lucide-react';

export function PhoneFrame({ children, className = '', dark = false }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[340px] sm:max-w-[360px] aspect-[9/19.5] rounded-[48px] p-3 shadow-2xl transition-all duration-300 border-[7px] ${
        dark
          ? 'bg-[#18181B] border-[#27272A] shadow-black/60 text-slate-100'
          : 'bg-[#1C1917] border-[#292524] shadow-stone-900/40 text-slate-900'
      } ${className}`}
    >
      {/* Tela interna */}
      <div
        className={`relative w-full h-full rounded-[40px] overflow-hidden flex flex-col ${
          dark ? 'bg-[#0E0E10]' : 'bg-[#FAF8F5]'
        }`}
      >
        {/* Barra de Status superior (iOS) */}
        <div className="pt-3 px-6 pb-2 flex items-center justify-between z-30 select-none">
          <span className={`text-xs font-semibold tracking-tight ${dark ? 'text-zinc-300' : 'text-stone-800'}`}>
            9:41
          </span>
          {/* Dynamic Island */}
          <div className="w-24 h-5 bg-black rounded-full shadow-inner flex items-center justify-end px-2 gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-800" />
          </div>
          <div className={`flex items-center gap-1.5 text-xs ${dark ? 'text-zinc-300' : 'text-stone-800'}`}>
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Conteúdo rolável */}
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">
          {children}
        </div>

        {/* Barra inferior de navegação do iPhone (Home Indicator) */}
        <div className="py-2 flex justify-center z-30 pointer-events-none">
          <div className={`w-32 h-1 rounded-full ${dark ? 'bg-zinc-600' : 'bg-stone-300'}`} />
        </div>
      </div>
    </div>
  );
}

export function TabletFrame({ children, className = '', dark = false }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[580px] lg:max-w-[620px] aspect-[4/3] rounded-[36px] p-3 shadow-2xl transition-all duration-300 border-[7px] ${
        dark
          ? 'bg-[#18181B] border-[#27272A] shadow-black/60 text-slate-100'
          : 'bg-[#1C1917] border-[#292524] shadow-stone-900/40 text-slate-900'
      } ${className}`}
    >
      {/* Tela interna */}
      <div
        className={`relative w-full h-full rounded-[28px] overflow-hidden flex flex-col ${
          dark ? 'bg-[#121214]' : 'bg-[#FAF8F5]'
        }`}
      >
        {/* Barra de Status do iPad */}
        <div className="pt-2 px-6 pb-1.5 flex items-center justify-between text-xs select-none z-30">
          <span className={`font-semibold ${dark ? 'text-zinc-400' : 'text-stone-600'}`}>
            9:41 Seg, 24 de Nov
          </span>
          {/* Câmera central do iPad */}
          <div className="w-2 h-2 rounded-full bg-zinc-800 border border-zinc-700" />
          <div className={`flex items-center gap-2 ${dark ? 'text-zinc-400' : 'text-stone-600'}`}>
            <span>100%</span>
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Conteúdo split-screen */}
        <div className="flex-1 overflow-hidden flex">
          {children}
        </div>

        {/* Barra inferior Home Indicator do iPad */}
        <div className="py-1.5 flex justify-center z-30 pointer-events-none">
          <div className={`w-36 h-1 rounded-full ${dark ? 'bg-zinc-700' : 'bg-stone-300'}`} />
        </div>
      </div>
    </div>
  );
}
