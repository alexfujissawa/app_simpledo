import React, { useState } from 'react';
import { ChevronRight, Flame, User, Play, Clock } from 'lucide-react';

export default function TrackerView({ onOpenReader, onOpenAuth, user }) {
  const [minutesPerDay, setMinutesPerDay] = useState(20);

  // Calcular conclusão estimada com base nos minutos diários (Total da Bíblia ~75 horas de áudio/leitura)
  const getEstimatedConclusion = (mins) => {
    const totalMinutes = 75 * 60; // 4500 minutos
    const days = Math.round(totalMinutes / mins);
    const date = new Date();
    date.setDate(date.getDate() + days);
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return `${months[date.getMonth()]} de ${date.getFullYear()}`;
  };

  // Cálculo do progresso no círculo SVG
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  // Supondo 13 minutos lidos hoje de meta de 20 min (65%)
  const progressRatio = Math.min(1, 13 / minutesPerDay);
  const strokeDashoffset = circumference - progressRatio * circumference;

  return (
    <div className="flex-1 flex flex-col justify-between px-5 py-5 text-stone-900 bg-[#FAF8F5]">
      {/* Cabeçalho */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            SimpleDo
          </h1>
          
          <div className="flex items-center gap-2">
            {/* Streak Badge */}
            <div className="px-3 py-1 rounded-full bg-[#F5EBE1] border border-[#E8DCCF] text-[#8C7355] text-xs font-semibold flex items-center gap-1 shadow-xs">
              <Flame className="w-3.5 h-3.5 text-[#8C7355] fill-[#8C7355]" />
              <span>3 dias seguidos</span>
            </div>

            {/* Botão de Perfil */}
            <button
              onClick={onOpenAuth}
              title={user ? user.email : 'Entrar'}
              className="w-8 h-8 rounded-full bg-stone-200 border border-stone-300 flex items-center justify-center text-stone-700 hover:bg-stone-300 transition cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>
        <p className="text-xs text-stone-500 font-medium">A Bíblia no seu ritmo.</p>
      </div>

      {/* Medidor Circular de Progresso */}
      <div className="my-auto py-3 flex flex-col items-center justify-center">
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
            {/* Trilha de fundo */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="#E8E2D9"
              strokeWidth="9"
              fill="transparent"
            />
            {/* Arco de progresso */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="#8C7355"
              strokeWidth="9"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-500"
            />
          </svg>

          {/* Texto central */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-bold tracking-tight text-stone-900">
              {minutesPerDay} min
            </span>
            <span className="text-xs text-stone-500 font-medium mt-0.5">
              meta de hoje
            </span>
          </div>
        </div>

        {/* Data estimada de conclusão */}
        <p className="mt-3 text-xs text-stone-600 font-medium">
          Conclusão: <span className="font-semibold text-stone-800">{getEstimatedConclusion(minutesPerDay)}</span>
        </p>
      </div>

      {/* Seção Ritmo do Marcador (Slider) */}
      <div className="space-y-3 pb-1">
        <div className="bg-white/80 border border-stone-200/80 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-800 mb-2">
            <span>Ritmo do Marcador</span>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </div>

          {/* Slider interativo */}
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={minutesPerDay}
            onChange={(e) => setMinutesPerDay(Number(e.target.value))}
            className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-[#8C7355]"
          />

          <div className="flex items-center justify-between text-[11px] text-stone-500 mt-2 font-medium">
            <span className="text-[#8C7355] font-semibold">{minutesPerDay} min/dia</span>
            <span>5 min, 30 min, 1h...</span>
          </div>
        </div>

        {/* Card Ritmo / Leitura de Hoje */}
        <div className="bg-white/90 border border-stone-200/80 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-wider uppercase text-stone-400">
              HOJE
            </span>
            <span className="text-xs font-semibold text-stone-700">Ritmo</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-serif font-bold text-sm text-stone-900">
                Gênesis 1-2 + Mateus 1
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Livros em sincronia · 17 pág/dia
              </p>
            </div>

            <button
              onClick={onOpenReader}
              className="py-2 px-4 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer active:scale-95 shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Ouvir e ler</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
