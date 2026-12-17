import React, { useState } from 'react';
import {
  Bookmark,
  FileText,
  Search,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Sun,
  Moon,
  ChevronRight
} from 'lucide-react';
import HighlightPopover, { HIGHLIGHT_COLORS } from './HighlightPopover';

export default function TabletReaderView({
  dark = false,
  onToggleDark,
  verses = [],
  isPlaying = false,
  currentTime = 0,
  duration = 30,
  onTogglePlay,
  onSkipTime,
  activeVerse = null,
  setActiveVerse,
  verseHighlights = {},
  onSetVerseHighlight,
  onClearVerseHighlight,
  selectedChapter = 'Gênesis 1',
  onSelectChapter
}) {
  const [activeTab, setActiveTab] = useState('highlights'); // 'highlights' | 'books'
  const [selectedHighlightFilter, setSelectedHighlightFilter] = useState('all');

  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '00:00';
    const mins = Math.floor(secs / 60).toString().padStart(2, '0');
    const remSecs = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${mins}:${remSecs}`;
  };

  return (
    <div
      className={`flex-1 flex overflow-hidden w-full h-full transition-colors duration-200 ${
        dark ? 'bg-[#121214] text-zinc-100' : 'bg-[#FAF8F5] text-stone-900'
      }`}
    >
      {/* Barra Lateral do iPad (Sidebar) */}
      <aside
        className={`w-44 sm:w-52 border-r p-3.5 flex flex-col justify-between shrink-0 select-none ${
          dark
            ? 'bg-[#18181B] border-zinc-800 text-zinc-300'
            : 'bg-[#F4EFEA] border-stone-200 text-stone-700'
        }`}
      >
        <div>
          {/* Título da Sidebar */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-xs uppercase tracking-wider">
              {dark ? 'Books' : 'Meus Destaques'}
            </h2>
            <button
              onClick={onToggleDark}
              title={dark ? 'Modo Claro' : 'Modo Escuro'}
              className="p-1 rounded-full hover:bg-stone-300 dark:hover:bg-zinc-700 transition cursor-pointer"
            >
              {dark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-stone-600" />}
            </button>
          </div>

          {/* Navegação da Sidebar para Dark Mode (Barra de progresso dos livros) */}
          {dark ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span>Gênesis</span>
                  <span className="text-[10px] text-amber-400 font-bold">100%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="w-full h-full bg-[#8C7355] rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span>Mateus</span>
                  <span className="text-[10px] text-indigo-400 font-bold">38%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="w-[38%] h-full bg-indigo-500 rounded-full" />
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-800/80 cursor-pointer font-medium text-zinc-400 hover:text-zinc-200">
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Destaques</span>
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-800/80 cursor-pointer font-medium text-zinc-400 hover:text-zinc-200">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Livros</span>
                </div>
              </div>
            </div>
          ) : (
            /* Navegação da Sidebar para Light Mode (Categorias de Cores dos Destaques) */
            <div className="space-y-2">
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl bg-white shadow-xs border border-stone-200/80 text-xs font-semibold text-stone-800 cursor-pointer">
                <BookOpen className="w-3.5 h-3.5 text-[#8C7355]" />
                <span>Gênesis</span>
              </div>

              <div className="pt-2 text-[11px] font-semibold text-stone-400 uppercase tracking-wider px-1">
                Cores de Destaque
              </div>

              <div className="space-y-1">
                {HIGHLIGHT_COLORS.slice(0, 3).map((col) => (
                  <button
                    key={col.id}
                    onClick={() =>
                      setSelectedHighlightFilter(
                        selectedHighlightFilter === col.id ? 'all' : col.id
                      )
                    }
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                      selectedHighlightFilter === col.id
                        ? 'bg-stone-200/80 font-bold'
                        : 'hover:bg-stone-200/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: col.color }}
                      />
                      <span>{col.name}</span>
                    </div>
                    <span className="text-[10px] text-stone-400 font-mono">
                      {Object.values(verseHighlights).filter((c) => c === col.id).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé da Sidebar */}
        <div className="pt-2 border-t border-stone-200 dark:border-zinc-800 text-[11px] text-stone-500 dark:text-zinc-400 flex items-center justify-between">
          <span>SimpleDo Pro</span>
          <span className="font-bold text-[#8C7355]">v1.2</span>
        </div>
      </aside>

      {/* Área Principal de Leitura do iPad */}
      <main className="flex-1 flex flex-col justify-between overflow-hidden">
        {/* Cabeçalho superior */}
        <div
          className={`px-6 py-3 border-b flex items-center justify-between shrink-0 ${
            dark ? 'border-zinc-800 bg-[#121214]' : 'border-stone-200 bg-[#FAF8F5]'
          }`}
        >
          <div className="flex items-center gap-3">
            <h1 className="font-serif font-bold text-lg sm:text-xl">
              {dark ? 'Mateus' : 'Gênesis'}
            </h1>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                dark ? 'bg-zinc-800 text-zinc-300' : 'bg-stone-200 text-stone-700'
              }`}
            >
              NVI
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              title="Anotações"
              className="p-1.5 rounded-full hover:bg-stone-200 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              <FileText className="w-4 h-4 opacity-70" />
            </button>
            <button
              title="Marcador"
              className="p-1.5 rounded-full hover:bg-stone-200 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              <Bookmark className="w-4 h-4 opacity-70" />
            </button>
          </div>
        </div>

        {/* Texto do Capítulo com Drop Cap e Destaques */}
        <div className="flex-1 p-6 overflow-y-auto no-scrollbar space-y-4">
          {verses.map((verse) => {
            const isSelected = activeVerse === verse.number;
            const highlightId = verseHighlights[verse.number];
            const highlightConfig = HIGHLIGHT_COLORS.find((c) => c.id === highlightId);

            let highlightStyle = {};
            if (highlightConfig) {
              highlightStyle = {
                backgroundColor: dark ? highlightConfig.bgDark : highlightConfig.bgLight,
                borderLeft: `3px solid ${highlightConfig.border}`,
                paddingLeft: '10px',
                borderRadius: '6px'
              };
            }

            const isFirst = verse.number === 1;

            return (
              <div
                key={verse.number}
                onClick={() => setActiveVerse(isSelected ? null : verse.number)}
                style={highlightStyle}
                className={`p-2.5 rounded-xl transition cursor-pointer relative ${
                  isSelected
                    ? dark
                      ? 'ring-2 ring-indigo-500 bg-zinc-800/40'
                      : 'ring-2 ring-[#8C7355]/60 bg-[#8C7355]/10'
                    : 'hover:bg-stone-100/60 dark:hover:bg-zinc-800/30'
                }`}
              >
                {isFirst ? (
                  <div className="overflow-hidden">
                    <span
                      className={`float-left text-5xl font-serif font-bold leading-none mr-3 select-none ${
                        dark ? 'text-zinc-100' : 'text-stone-900'
                      }`}
                    >
                      {dark ? 'A' : '1'}
                    </span>
                    <p
                      className={`font-serif text-sm sm:text-base leading-relaxed ${
                        dark ? 'text-zinc-200' : 'text-stone-800'
                      }`}
                    >
                      {dark
                        ? 'Os primeiros seus sentinelas o servo dos cristãos não proscrito...'
                        : verse.text}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <span
                      className={`text-xs font-sans font-bold pt-1 select-none min-w-[1.2rem] text-right ${
                        dark ? 'text-zinc-500' : 'text-stone-400'
                      }`}
                    >
                      {verse.number}
                    </span>
                    <p
                      className={`font-serif text-sm sm:text-base leading-relaxed ${
                        dark ? 'text-zinc-200' : 'text-stone-800'
                      }`}
                    >
                      {verse.text}
                    </p>
                  </div>
                )}

                {/* Popover sobre o versículo ativo */}
                {isSelected && (
                  <div className="mt-3 z-30 max-w-sm" onClick={(e) => e.stopPropagation()}>
                    <HighlightPopover
                      verseTitle={`${dark ? 'Mateus' : 'Gênesis'} 1:${verse.number}`}
                      verseText={verse.text}
                      currentColor={highlightId}
                      dark={dark}
                      onSelectColor={(colorId) => onSetVerseHighlight(verse.number, colorId)}
                      onClearColor={() => onClearVerseHighlight(verse.number)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Barra de Áudio inferior compacta do iPad */}
        <div
          className={`px-6 py-2.5 border-t flex items-center justify-between shrink-0 ${
            dark ? 'border-zinc-800 bg-[#18181B]' : 'border-stone-200 bg-white'
          }`}
        >
          <div className="text-xs font-mono text-stone-500 dark:text-zinc-400">
            <span className="font-semibold text-stone-900 dark:text-zinc-100">
              {formatTime(currentTime)}
            </span>
            <span> / {formatTime(duration)}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onSkipTime(-10)}
              className="p-1 hover:opacity-75 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onTogglePlay}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer ${
                dark ? 'bg-zinc-100 text-zinc-900' : 'bg-[#8C7355] text-white'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            </button>
            <button
              onClick={() => onSkipTime(10)}
              className="p-1 hover:opacity-75 transition cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="text-xs font-semibold text-stone-600 dark:text-zinc-400">
            Áudio Neural HD
          </span>
        </div>
      </main>
    </div>
  );
}
