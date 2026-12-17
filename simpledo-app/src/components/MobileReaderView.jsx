import React, { useState } from 'react';
import {
  ChevronDown,
  Sun,
  Moon,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2
} from 'lucide-react';
import HighlightPopover, { HIGHLIGHT_COLORS } from './HighlightPopover';

export default function MobileReaderView({
  verses = [],
  alignment = [],
  activeWordIndex = -1,
  isPlaying = false,
  currentTime = 0,
  duration = 30,
  speedIndex = 0,
  speeds = [1, 1.25, 1.5, 2],
  onTogglePlay,
  onSkipTime,
  onCycleSpeed,
  activeVerse = null,
  setActiveVerse,
  verseHighlights = {},
  onSetVerseHighlight,
  onClearVerseHighlight,
  selectedChapter = 'Gênesis 1',
  onSelectChapter,
  chaptersList = ['Gênesis 1', 'Gênesis 2', 'Mateus 1'],
  fontSizeIndex = 1,
  onCycleFontSize,
  fontSizes = [],
  dark = false,
  onToggleDark
}) {
  const [showChapterDropdown, setShowChapterDropdown] = useState(false);

  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '00:00';
    const mins = Math.floor(secs / 60).toString().padStart(2, '0');
    const remSecs = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${mins}:${remSecs}`;
  };

  let globalWordCounter = 0;

  return (
    <div
      className={`flex-1 flex flex-col justify-between transition-colors duration-200 relative ${
        dark ? 'bg-[#0E0E10] text-zinc-100' : 'bg-[#FAF8F5] text-stone-900'
      }`}
    >
      {/* Topo do Leitor */}
      <div
        className={`px-4 pt-3 pb-2.5 flex items-center justify-between border-b ${
          dark ? 'border-zinc-800 bg-[#0E0E10]/90' : 'border-stone-200/70 bg-[#FAF8F5]/90'
        } backdrop-blur-md sticky top-0 z-20`}
      >
        {/* Seletor de Capítulo e Badge LIVRE */}
        <div className="relative">
          <button
            onClick={() => setShowChapterDropdown(!showChapterDropdown)}
            className="flex items-center gap-1.5 font-bold text-sm tracking-tight hover:opacity-80 transition cursor-pointer"
          >
            <span>{selectedChapter}</span>
            <span
              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                dark ? 'bg-amber-950/80 text-amber-300' : 'bg-[#F5EBE1] text-[#8C7355]'
              }`}
            >
              LIVRE
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </button>

          {/* Dropdown de Capítulos */}
          {showChapterDropdown && (
            <div
              className={`absolute top-8 left-0 w-44 rounded-xl shadow-xl border py-1.5 z-40 ${
                dark ? 'bg-zinc-900 border-zinc-700 text-zinc-200' : 'bg-white border-stone-200 text-stone-800'
              }`}
            >
              {chaptersList.map((chap) => (
                <button
                  key={chap}
                  onClick={() => {
                    onSelectChapter?.(chap);
                    setShowChapterDropdown(false);
                  }}
                  className={`w-full px-3.5 py-1.5 text-left text-xs font-medium hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center justify-between ${
                    selectedChapter === chap ? 'text-[#8C7355] font-bold' : ''
                  }`}
                >
                  <span>{chap}</span>
                  {selectedChapter === chap && <span className="text-[10px]">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Botões da Direita: Modo Claro/Escuro & Aa */}
        <div className="flex items-center gap-2">
          {/* Botão Claro/Escuro */}
          <button
            onClick={onToggleDark}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1 transition cursor-pointer ${
              dark
                ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100 shadow-xs'
            }`}
          >
            {dark ? (
              <>
                <Moon className="w-3 h-3 text-indigo-400" />
                <span>Escuro</span>
              </>
            ) : (
              <>
                <Sun className="w-3 h-3 text-amber-500" />
                <span>Claro</span>
              </>
            )}
          </button>

          {/* Botão Aa */}
          <button
            onClick={onCycleFontSize}
            className={`w-7 h-7 rounded-full text-xs font-semibold border flex items-center justify-center transition cursor-pointer ${
              dark
                ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100 shadow-xs'
            }`}
            title="Ajustar tamanho da fonte"
          >
            Aa
          </button>
        </div>
      </div>

      {/* Conteúdo do Texto Bíblico */}
      <div className="flex-1 px-5 py-4 overflow-y-auto no-scrollbar space-y-4">
        {verses.map((verse) => {
          const isSelected = activeVerse === verse.number;
          const highlightId = verseHighlights[verse.number];
          const highlightConfig = HIGHLIGHT_COLORS.find((c) => c.id === highlightId);

          // Estilo de fundo do destaque
          let highlightStyle = {};
          if (highlightConfig) {
            highlightStyle = {
              backgroundColor: dark ? highlightConfig.bgDark : highlightConfig.bgLight,
              borderLeft: `3px solid ${highlightConfig.border}`,
              paddingLeft: '8px',
              borderRadius: '6px'
            };
          }

          // Renderizar primeiro versículo com Drop Cap "1" clássico
          const isFirstVerse = verse.number === 1;

          return (
            <div
              key={verse.number}
              onClick={() => setActiveVerse(isSelected ? null : verse.number)}
              style={highlightStyle}
              className={`p-2 rounded-xl transition cursor-pointer relative group ${
                isSelected
                  ? dark
                    ? 'ring-2 ring-indigo-500/80 bg-zinc-800/40'
                    : 'ring-2 ring-[#8C7355]/60 bg-[#8C7355]/10'
                  : 'hover:bg-stone-100/60 dark:hover:bg-zinc-800/40'
              }`}
            >
              {isFirstVerse ? (
                <div className="overflow-hidden">
                  {/* Drop Cap 1 */}
                  <span
                    className={`float-left text-4xl sm:text-5xl font-serif font-bold leading-none mr-3 select-none ${
                      dark ? 'text-zinc-200' : 'text-stone-900'
                    }`}
                  >
                    1
                  </span>
                  <p
                    className={`font-serif leading-relaxed text-sm sm:text-base ${
                      dark ? 'text-zinc-200' : 'text-stone-800'
                    }`}
                  >
                    {verse.text.split(' ').map((word, wIdx) => {
                      const wordIndex = globalWordCounter++;
                      const isWordActive =
                        isPlaying && activeWordIndex !== -1 && activeWordIndex === wordIndex;
                      return (
                        <span
                          key={wIdx}
                          className={`transition-colors duration-150 ${
                            isWordActive
                              ? 'bg-amber-300 text-stone-950 font-semibold px-0.5 rounded shadow-xs'
                              : ''
                          }`}
                        >
                          {word}{' '}
                        </span>
                      );
                    })}
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2.5">
                  <span
                    className={`text-[11px] font-sans font-bold pt-1 select-none min-w-[1rem] text-right ${
                      dark ? 'text-zinc-500' : 'text-stone-400'
                    }`}
                  >
                    {verse.number}
                  </span>
                  <p
                    className={`font-serif leading-relaxed text-sm sm:text-base ${
                      dark ? 'text-zinc-200' : 'text-stone-800'
                    }`}
                  >
                    {verse.text.split(' ').map((word, wIdx) => {
                      const wordIndex = globalWordCounter++;
                      const isWordActive =
                        isPlaying && activeWordIndex !== -1 && activeWordIndex === wordIndex;
                      return (
                        <span
                          key={wIdx}
                          className={`transition-colors duration-150 ${
                            isWordActive
                              ? 'bg-amber-300 text-stone-950 font-semibold px-0.5 rounded shadow-xs'
                              : ''
                          }`}
                        >
                          {word}{' '}
                        </span>
                      );
                    })}
                  </p>
                </div>
              )}

              {/* Popover flutuante sobre o versículo selecionado */}
              {isSelected && (
                <div className="mt-2.5 pt-1 z-30" onClick={(e) => e.stopPropagation()}>
                  <HighlightPopover
                    verseTitle={`${selectedChapter}:${verse.number}`}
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

      {/* Barra de Áudio Inferior (Floating Player) */}
      <div
        className={`p-3 border-t backdrop-blur-md sticky bottom-0 z-20 ${
          dark
            ? 'bg-[#18181B]/95 border-zinc-800 text-zinc-100 shadow-lg shadow-black/50'
            : 'bg-white/95 border-stone-200/90 text-stone-800 shadow-lg shadow-stone-900/10'
        }`}
      >
        <div className="flex items-center justify-between gap-2 max-w-sm mx-auto">
          {/* Tempo atual / Duração */}
          <div className="text-[11px] font-mono tabular-nums text-stone-500 dark:text-zinc-400 min-w-[70px]">
            <span className="font-semibold text-stone-900 dark:text-zinc-100">
              {formatTime(currentTime)}
            </span>
            <span> / {formatTime(duration)}</span>
          </div>

          {/* Controles: -10s, Play/Pause, +10s */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSkipTime(-10)}
              title="Voltar 10s"
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onTogglePlay}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition shadow-sm cursor-pointer ${
                dark
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                  : 'bg-[#8C7355] text-white hover:bg-[#785E3B]'
              }`}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={() => onSkipTime(10)}
              title="Avançar 10s"
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Multiplicador de Velocidade (1x, 1.25x...) */}
          <button
            onClick={onCycleSpeed}
            title="Velocidade de reprodução"
            className="px-2 py-1 rounded-md text-[11px] font-bold bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition cursor-pointer"
          >
            {speeds[speedIndex]}x
          </button>
        </div>
      </div>
    </div>
  );
}
