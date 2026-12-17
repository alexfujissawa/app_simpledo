import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Flame,
  BookOpen,
  Search,
  Check,
  X,
  ChevronRight,
  History,
} from 'lucide-react';
import {
  calculateProgressStats,
  chapterKey,
  READING_SPEEDS,
  formatMinutesDisplay,
} from '../data/bibleEngine';

function BookProgressCard({ book, completedSet, onSelectBook }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (book.percentage / 100) * circumference;
  const isComplete = book.percentage === 100;

  return (
    <button
      onClick={() => onSelectBook(book)}
      className={`p-3 rounded-2xl border text-left transition cursor-pointer flex flex-col items-center justify-between gap-2 hover:shadow-sm ${
        isComplete
          ? 'bg-emerald-50/70 border-emerald-200 hover:border-emerald-300'
          : book.readChapters > 0
          ? 'bg-white border-[#8C7355]/40 hover:border-[#8C7355]'
          : 'bg-white/85 border-stone-200/80 hover:border-stone-300'
      }`}
    >
      {/* Bola igual à do contador de minutos com a porcentagem lida */}
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r={radius}
            stroke={isComplete ? '#D1FAE5' : '#E8E2D9'}
            strokeWidth="5"
            fill="transparent"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            stroke={isComplete ? '#10B981' : '#8C7355'}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-500"
          />
        </svg>
        <span
          className={`absolute text-xs font-extrabold tabular-nums ${
            isComplete
              ? 'text-emerald-700'
              : book.percentage > 0
              ? 'text-[#8C7355]'
              : 'text-stone-400'
          }`}
        >
          {book.percentage}%
        </span>
      </div>

      <div className="text-center w-full">
        <p className="text-xs font-bold text-stone-900 truncate">{book.name}</p>
        <p className="text-[10px] font-medium text-stone-500 mt-0.5 tabular-nums">
          {book.readChapters}/{book.totalChapters} caps
        </p>
      </div>
    </button>
  );
}

export default function ProgressView({
  plan,
  speedId,
  onOpenChapter,
  onOpenSettings,
}) {
  const [filterTestament, setFilterTestament] = useState('all'); // 'all' | 'OT' | 'NT'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookModal, setSelectedBookModal] = useState(null);

  const stats = useMemo(
    () => calculateProgressStats(plan, speedId),
    [plan, speedId]
  );

  const completedSet = useMemo(
    () => new Set(plan?.completedChapters || []),
    [plan?.completedChapters]
  );

  if (!plan) return null;

  const speed = READING_SPEEDS[speedId] || READING_SPEEDS.medium;
  const query = searchQuery.trim().toLowerCase();

  const filteredOtBooks = stats.otBooks.filter(
    (b) =>
      (filterTestament === 'all' || filterTestament === 'OT') &&
      (!query || b.name.toLowerCase().includes(query) || b.abbrev.toLowerCase().includes(query))
  );

  const filteredNtBooks = stats.ntBooks.filter(
    (b) =>
      (filterTestament === 'all' || filterTestament === 'NT') &&
      (!query || b.name.toLowerCase().includes(query) || b.abbrev.toLowerCase().includes(query))
  );

  const totalMinutesRead = Math.round(plan.totalMinutesRead || 0);
  const readTimeFormatted =
    totalMinutesRead >= 60
      ? `${Math.floor(totalMinutesRead / 60)}h ${totalMinutesRead % 60}m`
      : `${totalMinutesRead} min`;

  return (
    <div className="flex-1 bg-[#FAF8F5] text-stone-900 pb-24 md:pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Cabeçalho da aba Progresso */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Seu Progresso
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Acompanhe quanto falta para concluir a Bíblia e a porcentagem de cada livro.
            </p>
          </div>
          <button
            onClick={onOpenSettings}
            className="px-3.5 py-2 rounded-full bg-white border border-stone-200 hover:border-[#8C7355] text-xs font-semibold text-stone-700 cursor-pointer transition"
          >
            {formatMinutesDisplay(plan.minutesPerDay)}/dia · Ritmo {speed.label}
          </button>
        </div>

        {/* Card Principal: Quanto tempo vai demorar para terminar a Bíblia toda */}
        <div className="bg-white border border-stone-200/90 rounded-3xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5EBE1] text-[#8C7355] text-[11px] font-bold">
                <Calendar className="w-3.5 h-3.5" />
                <span>Previsão para concluir a Bíblia toda</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-stone-900">
                  {stats.bibleEstimate.timeSpanLabel}
                </span>
                {stats.bibleEstimate.daysRemaining > 0 && (
                  <span className="text-sm font-semibold text-[#8C7355]">
                    ({stats.bibleEstimate.daysRemaining} dias restantes)
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Com base no que você já leu (<strong>{stats.totalRead} de 1.189 capítulos</strong>) e na sua meta de{' '}
                <strong>{formatMinutesDisplay(plan.minutesPerDay)} por dia</strong> no ritmo{' '}
                <strong>{speed.label}</strong>, você concluirá toda a Bíblia por volta de{' '}
                <strong className="text-stone-900">{stats.bibleEstimate.estimatedDateFull}</strong>.
              </p>

              {plan.scope !== 'all' && (
                <p className="text-xs text-[#8C7355] font-semibold pt-1">
                  Seu plano atual ({plan.scope === 'ot' ? 'Velho Testamento' : 'Novo Testamento'}): conclui em{' '}
                  {stats.scopeEstimate.timeSpanLabel} ({stats.scopeEstimate.estimatedDateShort}).
                </p>
              )}
            </div>

            {/* 4 métricas resumidas */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                <p className="text-[10px] font-bold uppercase text-stone-400">Bíblia Toda</p>
                <p className="text-xl font-extrabold text-[#8C7355] mt-0.5">
                  {stats.overallPercentage}%
                </p>
                <p className="text-[11px] text-stone-500">{stats.totalRead}/1.189 caps</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                <p className="text-[10px] font-bold uppercase text-stone-400">Tempo Lido</p>
                <p className="text-xl font-extrabold text-stone-900 mt-0.5 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#8C7355]" />
                  <span>{readTimeFormatted}</span>
                </p>
                <p className="text-[11px] text-stone-500">acumulados</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                <p className="text-[10px] font-bold uppercase text-stone-400">Sequência</p>
                <p className="text-xl font-extrabold text-stone-900 mt-0.5 flex items-center gap-1">
                  <Flame className="w-4 h-4 text-[#8C7355] fill-[#8C7355]" />
                  <span>{plan.streak || 0}</span>
                </p>
                <p className="text-[11px] text-stone-500">dias seguidos</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/70">
                <p className="text-[10px] font-bold uppercase text-stone-400">Previsão</p>
                <p className="text-base font-extrabold text-stone-900 mt-1">
                  {stats.bibleEstimate.estimatedDateShort}
                </p>
                <p className="text-[11px] text-stone-500">término geral</p>
              </div>
            </div>
          </div>
        </div>

        {/* Barra de Filtro & Busca dos 66 Livros */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-stone-200 self-start">
            {[
              { id: 'all', label: 'Todos (66)' },
              { id: 'OT', label: 'Velho Testamento (39)' },
              { id: 'NT', label: 'Novo Testamento (27)' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterTestament(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  filterTestament === tab.id
                    ? 'bg-[#8C7355] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Buscar livro (ex: Salmos, João...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
            />
          </div>
        </div>

        {/* VELHO TESTAMENTO (39 Livros) */}
        {filteredOtBooks.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8C7355]" />
                <h2 className="font-bold text-base text-stone-900">Velho Testamento</h2>
              </div>
              <span className="text-xs font-semibold text-[#8C7355]">
                {stats.otPercentage}% ({stats.otRead}/{stats.otTotal} caps)
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2.5 sm:gap-3">
              {filteredOtBooks.map((book) => (
                <BookProgressCard
                  key={book.bookIndex}
                  book={book}
                  completedSet={completedSet}
                  onSelectBook={setSelectedBookModal}
                />
              ))}
            </div>
          </section>
        )}

        {/* NOVO TESTAMENTO (27 Livros) */}
        {filteredNtBooks.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8C7355]" />
                <h2 className="font-bold text-base text-stone-900">Novo Testamento</h2>
              </div>
              <span className="text-xs font-semibold text-[#8C7355]">
                {stats.ntPercentage}% ({stats.ntRead}/{stats.ntTotal} caps)
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2.5 sm:gap-3">
              {filteredNtBooks.map((book) => (
                <BookProgressCard
                  key={book.bookIndex}
                  book={book}
                  completedSet={completedSet}
                  onSelectBook={setSelectedBookModal}
                />
              ))}
            </div>
          </section>
        )}

        {/* Histórico recente */}
        <section className="bg-white border border-stone-200/80 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-[#8C7355]" />
            <h2 className="font-bold text-sm text-stone-900">Histórico de Leituras Marcadas (LIDO)</h2>
          </div>

          {!plan.history || plan.history.length === 0 ? (
            <p className="text-xs text-stone-500 py-3">
              Nenhuma leitura marcada como LIDO ainda neste plano. Ao concluir a leitura do dia, seu registro aparecerá aqui.
            </p>
          ) : (
            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto">
              {plan.history.slice(0, 20).map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-serif font-bold text-stone-900">{item.readingTitle}</p>
                    <p className="text-[11px] text-stone-500">
                      {new Date(item.timestamp).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {item.chaptersCount}{' '}
                      {item.chaptersCount === 1 ? 'capítulo' : 'capítulos'}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px] shrink-0">
                    ~{Math.max(1, Math.round(item.minutes))} min ✓
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal de Capítulos de um Livro */}
      {selectedBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 backdrop-blur-sm">
          <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl border border-stone-200 w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 bg-white border-b border-stone-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7355]">
                  {selectedBookModal.testament === 'OT' ? 'Velho Testamento' : 'Novo Testamento'}
                </span>
                <h3 className="font-bold text-lg text-stone-900">
                  {selectedBookModal.name} ({selectedBookModal.percentage}%)
                </h3>
              </div>
              <button
                onClick={() => setSelectedBookModal(null)}
                className="p-2 rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 max-h-[65vh] overflow-y-auto">
              <p className="text-xs text-stone-500 mb-3">
                Toque em qualquer capítulo para ler ou ouvir agora:
              </p>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: selectedBookModal.totalChapters }, (_, chapIdx) => {
                  const isRead = completedSet.has(
                    chapterKey(selectedBookModal.bookIndex, chapIdx)
                  );
                  return (
                    <button
                      key={chapIdx}
                      onClick={() => {
                        const bookIndex = selectedBookModal.bookIndex;
                        setSelectedBookModal(null);
                        onOpenChapter(bookIndex, chapIdx);
                      }}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
                        isRead
                          ? 'bg-[#8C7355] border-[#8C7355] text-white'
                          : 'bg-white border-stone-200 text-stone-800 hover:border-[#8C7355]'
                      }`}
                    >
                      <span>{chapIdx + 1}</span>
                      {isRead && <Check className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-5 py-3 bg-white border-t border-stone-200 flex justify-end">
              <button
                onClick={() => {
                  const firstUnread = Array.from(
                    { length: selectedBookModal.totalChapters },
                    (_, i) => i
                  ).find((i) => !completedSet.has(chapterKey(selectedBookModal.bookIndex, i)));
                  const targetChap = firstUnread ?? 0;
                  const bookIdx = selectedBookModal.bookIndex;
                  setSelectedBookModal(null);
                  onOpenChapter(bookIdx, targetChap);
                }}
                className="px-4 py-2 rounded-full bg-[#8C7355] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>Abrir próximo capítulo</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
