import React from 'react';
import {
  Flame,
  Plus,
  Settings,
  Play,
  ChevronRight,
  CheckCircle2,
  SlidersHorizontal,
  FolderOpen,
  User,
} from 'lucide-react';
import {
  READING_SPEEDS,
  formatMinutesDisplay,
  calculateTodayReading,
} from '../data/bibleEngine';
import { getScopeLabel } from '../services/storage';

const QUICK_PRESETS = [10, 20, 30, 45, 60, 120, 240];

export default function TodayView({
  plan,
  speedId,
  bibleVersion,
  savedPlansCount = 0,
  readTodayDone = false,
  onChangeMinutes,
  onOpenReader,
  onOpenNewPlan,
  onOpenSettings,
  onOpenAuth,
  onOpenProgress,
  user,
}) {
  if (!plan) return null;

  const minutes = Math.max(5, Math.min(240, Number(plan.minutesPerDay) || 20));
  const speed = READING_SPEEDS[speedId] || READING_SPEEDS.medium;
  const todayReading = calculateTodayReading(plan, speedId);
  const scopeLabel = getScopeLabel(plan.scope, plan.mode);

  // Círculo SVG grande igual à 3ª imagem
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  // Progresso visual do anel: quando já marcou LIDO hoje fecha 100%, senão mostra proporção elegante da meta
  const visualRatio = readTodayDone ? 1 : Math.min(0.95, Math.max(0.22, minutes / 240));
  const strokeDashoffset = circumference - visualRatio * circumference;

  const handleStepMinutes = (delta) => {
    const next = Math.max(5, Math.min(240, minutes + delta));
    onChangeMinutes(next);
  };

  return (
    <div className="flex-1 w-full max-w-full overflow-x-hidden bg-[#FAF8F5] text-stone-900 pb-24 md:pb-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Cabeçalho fiel à 3ª imagem */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
              SimpleDo
            </h1>
            <p className="text-xs text-stone-500 font-medium mt-0.5">
              A Bíblia no seu ritmo.
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Streak Badge */}
            <button
              onClick={onOpenProgress}
              className="px-2.5 sm:px-3 py-1.5 rounded-full bg-[#F5EBE1] border border-[#E8DCCF] text-[#8C7355] text-xs font-semibold flex items-center gap-1 shadow-2xs hover:bg-[#EFE0D0] transition cursor-pointer whitespace-nowrap"
              title="Ver progresso completo"
            >
              <Flame className="w-3.5 h-3.5 text-[#8C7355] fill-[#8C7355] shrink-0" />
              <span>
                {plan.streak || 0} {(plan.streak || 0) === 1 ? 'dia seguido' : 'dias seguidos'}
              </span>
            </button>

            <button
              onClick={onOpenNewPlan}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-[#8C7355] text-xs font-bold text-stone-700 hover:text-[#8C7355] transition cursor-pointer shadow-2xs whitespace-nowrap"
              title="Criar novo plano ou salvar o atual"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Novo</span>
              <span className="hidden sm:inline">Novo plano</span>
            </button>

            <button
              onClick={onOpenSettings}
              aria-label="Configurações"
              title="Velocidade (Lento, Médio, Rápido) e Planos Salvos"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-stone-200 items-center justify-center text-stone-700 hover:border-[#8C7355] hover:text-[#8C7355] transition cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenAuth}
              aria-label="Conta"
              title={user ? user.email : 'Minha conta'}
              className="hidden sm:flex w-9 h-9 rounded-full bg-stone-200/80 border border-stone-300 items-center justify-center text-stone-700 hover:bg-stone-300 transition cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Barra do Plano Ativo */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-white/80 border border-stone-200/70 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#8C7355] shrink-0" />
            <span className="font-bold text-stone-800 truncate">{plan.name}</span>
            <span className="text-[11px] text-stone-500 hidden sm:inline">· {scopeLabel}</span>
          </div>
          {savedPlansCount > 0 && (
            <button
              onClick={onOpenSettings}
              className="text-[11px] font-semibold text-[#8C7355] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
            >
              <FolderOpen className="w-3 h-3" />
              <span>Salvos ({savedPlansCount})</span>
            </button>
          )}
        </div>

        {/* DESTAQUE PRINCIPAL: Contador Circular de Minutos (até 240 min) */}
        <div className="bg-white/75 border border-stone-200/70 rounded-3xl py-6 px-4 flex flex-col items-center justify-center shadow-xs">
          <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              {/* Trilha bege suave */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="#E8E2D9"
                strokeWidth="11"
                fill="transparent"
              />
              {/* Arco dourado bronze */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke={readTodayDone ? '#10B981' : '#8C7355'}
                strokeWidth="11"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-500"
              />
            </svg>

            {/* Centro do contador */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-4xl font-extrabold tracking-tight text-stone-900 tabular-nums">
                {formatMinutesDisplay(minutes)}
              </span>
              <span className="text-xs text-stone-500 font-medium mt-1">
                {readTodayDone ? 'meta cumprida hoje!' : 'meta de hoje'}
              </span>
              <button
                onClick={onOpenSettings}
                className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5EBE1] text-[#8C7355] text-[10px] font-bold hover:bg-[#EADACA] transition cursor-pointer"
              >
                <SlidersHorizontal className="w-2.5 h-2.5" />
                <span>Ritmo {speed.label}</span>
              </button>
            </div>
          </div>

          {/* Nota intencional: previsão de término NÃO fica aqui, fica na aba Progresso */}
          {readTodayDone && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Leitura de hoje salva como LIDO</span>
            </div>
          )}
        </div>

        {/* Card Ritmo do Marcador (Slider até 240 min) */}
        <div className="bg-white border border-stone-200/80 rounded-3xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xs font-bold text-stone-900">Ritmo do Marcador</h2>
              <p className="text-[11px] text-stone-500">
                Ajuste seu tempo diário (máximo até 240 min)
              </p>
            </div>
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1 text-xs font-semibold text-[#8C7355] hover:underline cursor-pointer"
            >
              <span>{speed.label}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Controles -5 / Slider / +5 */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleStepMinutes(-5)}
              disabled={minutes <= 5}
              className="w-8 h-8 rounded-full border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-stone-700 disabled:opacity-40 cursor-pointer shrink-0"
            >
              -5
            </button>

            <input
              type="range"
              min="5"
              max="240"
              step="5"
              value={minutes}
              onChange={(e) => onChangeMinutes(Number(e.target.value))}
              aria-label="Minutos por dia"
              className="w-full simpledo-range"
            />

            <button
              type="button"
              onClick={() => handleStepMinutes(5)}
              disabled={minutes >= 240}
              className="w-8 h-8 rounded-full border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-stone-700 disabled:opacity-40 cursor-pointer shrink-0"
            >
              +5
            </button>
          </div>

          {/* Atalhos rápidos */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeMinutes(preset)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  minutes === preset
                    ? 'bg-[#8C7355] text-white shadow-2xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {formatMinutesDisplay(preset)}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 mt-3 pt-2.5 border-t border-stone-100 font-medium">
            <span className="text-[#8C7355] font-semibold">
              {formatMinutesDisplay(minutes)}/dia
            </span>
            <span>
              {todayReading?.isFinished
                ? 'Plano finalizado!'
                : `Equivale a ${todayReading?.chapters.length || 0} ${
                    todayReading?.chapters.length === 1 ? 'capítulo' : 'capítulos'
                  } (~${Math.max(1, Math.round(todayReading?.totalMinutes || 0))} min)`}
            </span>
          </div>
        </div>

        {/* Card HOJE (igual à 3ª imagem) */}
        <div className="bg-white border border-stone-200/80 rounded-3xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold tracking-widest uppercase text-stone-400">
              {readTodayDone ? 'PRÓXIMA LEITURA' : 'HOJE'}
            </span>
            <span className="text-[11px] font-semibold text-[#8C7355]">
              {plan.scope === 'all'
                ? plan.mode === 'interleaved'
                  ? 'Intercalado (VT + NT)'
                  : 'Corrido'
                : plan.scope === 'ot'
                ? 'Velho Testamento'
                : 'Novo Testamento'}
            </span>
          </div>

          {todayReading?.isFinished ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div>
                <p className="font-serif font-bold text-lg text-emerald-700">
                  Parabéns! Você concluiu este plano 🎉
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  Todos os capítulos selecionados foram marcados como LIDO.
                </p>
              </div>
              <button
                onClick={onOpenNewPlan}
                className="py-2.5 px-5 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-semibold shadow-sm transition cursor-pointer shrink-0"
              >
                Criar novo plano
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif font-bold text-base sm:text-lg text-stone-900">
                  {todayReading?.title}
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  {todayReading?.chapters.length}{' '}
                  {todayReading?.chapters.length === 1 ? 'capítulo' : 'capítulos'} · ~
                  {Math.max(1, Math.round(todayReading?.totalMinutes || 0))} min no ritmo{' '}
                  {speed.label} · {bibleVersion === 'blivre' ? 'Bíblia Livre' : 'Almeida'}
                </p>
              </div>

              <button
                onClick={onOpenReader}
                className="py-3 px-5 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-[#8C7355]/20 transition cursor-pointer active:scale-95 shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Ouvir e ler</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
