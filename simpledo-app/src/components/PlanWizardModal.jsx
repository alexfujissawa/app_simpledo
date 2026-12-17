import React, { useState, useMemo } from 'react';
import { X, BookOpen, Layers, Clock, Gauge, Sparkles, Check } from 'lucide-react';
import {
  READING_SPEEDS,
  calculateTodayReading,
  formatMinutesDisplay,
} from '../data/bibleEngine';

const QUICK_MINUTES = [10, 20, 30, 45, 60, 120, 240];

export default function PlanWizardModal({
  isOpen,
  onClose,
  onCreatePlan,
  initialSpeed = 'medium',
  canCancel = true,
}) {
  const [scope, setScope] = useState('all'); // 'all' | 'ot' | 'nt'
  const [mode, setMode] = useState('interleaved'); // 'interleaved' | 'sequential'
  const [minutesPerDay, setMinutesPerDay] = useState(20);
  const [speedId, setSpeedId] = useState(initialSpeed);
  const [customName, setCustomName] = useState('');

  const handleSelectScope = (newScope) => {
    setScope(newScope);
    if (newScope !== 'all') {
      setMode('sequential');
    }
  };

  const handleSelectMode = (newMode) => {
    setMode(newMode);
    if (newMode === 'interleaved' && scope !== 'all') {
      setScope('all');
    }
  };

  const previewReading = useMemo(() => {
    return calculateTodayReading(
      {
        scope,
        mode: scope === 'all' ? mode : 'sequential',
        minutesPerDay,
        completedChapters: [],
      },
      speedId
    );
  }, [scope, mode, minutesPerDay, speedId]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreatePlan({
      name: customName.trim(),
      scope,
      mode: scope === 'all' ? mode : 'sequential',
      minutesPerDay,
      speedId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/55 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl border border-stone-200 w-full max-w-xl my-auto overflow-hidden">
        {/* Cabeçalho */}
        <div className="px-6 pt-5 pb-4 bg-white border-b border-stone-200/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C7355]">
              Personalize sua jornada
            </span>
            <h2 className="text-xl font-bold text-stone-900 mt-0.5">
              Criar Plano de Leitura
            </h2>
          </div>
          {canCancel && (
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* 1. Escolha o Testamento */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 mb-2.5">
              <BookOpen className="w-3.5 h-3.5 text-[#8C7355]" />
              <span>1. O que deseja ler?</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'all', title: 'Bíblia Completa', sub: '66 livros · 1.189 caps' },
                { id: 'ot', title: 'Velho Testamento', sub: 'Gênesis a Malaquias · 39' },
                { id: 'nt', title: 'Novo Testamento', sub: 'Mateus a Apocalipse · 27' },
              ].map((opt) => {
                const selected = scope === opt.id;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => handleSelectScope(opt.id)}
                    className={`p-3.5 rounded-2xl border text-left transition cursor-pointer relative ${
                      selected
                        ? 'bg-white border-[#8C7355] ring-1 ring-[#8C7355] shadow-sm'
                        : 'bg-white/70 border-stone-200 hover:bg-white'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#8C7355] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <p className="text-xs font-bold text-stone-900 pr-5">{opt.title}</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Ordem de Leitura: Corrido vs Intercalado */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 mb-2.5">
              <Layers className="w-3.5 h-3.5 text-[#8C7355]" />
              <span>2. Ordem da leitura</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectMode('sequential')}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  mode === 'sequential'
                    ? 'bg-white border-[#8C7355] ring-1 ring-[#8C7355] shadow-sm'
                    : 'bg-white/70 border-stone-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">CORRIDO</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                    Sequencial
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                  {scope === 'nt'
                    ? 'De Mateus até Apocalipse, capítulo por capítulo.'
                    : scope === 'ot'
                    ? 'De Gênesis até Malaquias, na ordem tradicional.'
                    : 'De Gênesis até Apocalipse, um livro após o outro.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('interleaved')}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  mode === 'interleaved' && scope === 'all'
                    ? 'bg-white border-[#8C7355] ring-1 ring-[#8C7355] shadow-sm'
                    : 'bg-white/70 border-stone-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">INTERCALADO</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F5EBE1] text-[#8C7355]">
                    VT + NT juntos
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                  Lê Velho e Novo Testamento juntos todos os dias (ex: Gênesis + Mateus).
                </p>
              </button>
            </div>
          </div>

          {/* 3. Contador de Minutos (5 até 240 min) */}
          <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600">
                <Clock className="w-3.5 h-3.5 text-[#8C7355]" />
                <span>3. Minutos por dia (até 240 min)</span>
              </label>
              <span className="text-lg font-extrabold text-[#8C7355] tabular-nums">
                {formatMinutesDisplay(minutesPerDay)}
              </span>
            </div>

            <input
              type="range"
              min="5"
              max="240"
              step="5"
              value={minutesPerDay}
              onChange={(e) => setMinutesPerDay(Number(e.target.value))}
              className="w-full simpledo-range"
            />

            <div className="flex flex-wrap gap-1.5 mt-3">
              {QUICK_MINUTES.map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMinutesPerDay(m)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                    minutesPerDay === m
                      ? 'bg-[#8C7355] text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {formatMinutesDisplay(m)}
                </button>
              ))}
            </div>

            {/* Velocidade de leitura */}
            <div className="mt-4 pt-3 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600">
                  <Gauge className="w-3.5 h-3.5 text-[#8C7355]" />
                  Sua velocidade média de leitura:
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(READING_SPEEDS).map((sp) => (
                  <button
                    type="button"
                    key={sp.id}
                    onClick={() => setSpeedId(sp.id)}
                    className={`py-2 px-2 rounded-xl border text-center transition cursor-pointer ${
                      speedId === sp.id
                        ? 'bg-[#F5EBE1] border-[#8C7355] text-[#8C7355] font-bold'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <p className="text-xs">{sp.label}</p>
                    <p className="text-[10px] opacity-80">{sp.wpm} pal/min</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Prévia do Dia 1 */}
          {previewReading && (
            <div className="bg-[#F5EBE1]/70 border border-[#E8DCCF] rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C7355] flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Sua 1ª leitura hoje será
                </p>
                <p className="font-serif font-bold text-sm text-stone-900 mt-0.5">
                  {previewReading.title}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-stone-800">
                  {previewReading.chapters.length}{' '}
                  {previewReading.chapters.length === 1 ? 'capítulo' : 'capítulos'}
                </span>
                <p className="text-[11px] text-stone-500">
                  ~{Math.max(1, Math.round(previewReading.totalMinutes))} min
                </p>
              </div>
            </div>
          )}

          {/* Nome opcional */}
          <div>
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">
              Nome do plano (opcional)
            </label>
            <input
              type="text"
              placeholder="Ex: Meu plano da manhã, Bíblia 2026..."
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
            />
          </div>

          {/* Botão Começar */}
          <div className="flex items-center gap-2.5 pt-1">
            {canCancel && (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3.5 rounded-full border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 text-xs font-semibold transition cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-3.5 px-6 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white font-semibold text-sm tracking-wide shadow-md shadow-[#8C7355]/25 transition cursor-pointer active:scale-[0.99]"
            >
              Começar este plano
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
