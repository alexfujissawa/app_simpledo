import React, { useState } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Star,
  Check,
  LogOut,
  User
} from 'lucide-react';
import HighlightPopover, { HIGHLIGHT_COLORS } from './HighlightPopover';

const VERSIONS = ['NVI', 'ACF', 'ARA', 'NTLH'];
const FONT_SIZES = [
  { label: 'Pequeno', class: 'text-base leading-relaxed' },
  { label: 'Médio', class: 'text-lg sm:text-xl leading-loose' },
  { label: 'Grande', class: 'text-xl sm:text-2xl leading-loose' },
];

export default function DesktopReaderView({
  verses = [],
  alignment = [],
  activeWordIndex = -1,
  selectedChapter = 'Gênesis 1',
  onSelectChapter,
  chaptersList = ['Gênesis 1', 'Gênesis 2', 'Mateus 1'],
  isPlaying = false,
  currentTime = 0,
  duration = 30.5,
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
  user,
  onOpenAuth,
  onOpenPro
}) {
  const [selectedVersion, setSelectedVersion] = useState('NVI');
  const [fontSizeIndex, setFontSizeIndex] = useState(1);
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const [showVersionMenu, setShowVersionMenu] = useState(false);

  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '00:00';
    const mins = Math.floor(secs / 60).toString().padStart(2, '0');
    const remSecs = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${mins}:${remSecs}`;
  };

  const cycleFontSize = () => {
    setFontSizeIndex((prev) => (prev + 1) % FONT_SIZES.length);
  };

  let globalWordCounter = 0;

  return (
    <div className="w-full flex-1 flex flex-col justify-between pb-32">
      {/* Cabeçalho do Leitor Desktop (Conforme Gemini chat) */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between">
        {/* Esquerda: Seletor de Capítulo e Versão */}
        <div className="flex items-center gap-2.5 relative">
          <button
            onClick={() => {
              setShowChapterMenu(!showChapterMenu);
              setShowVersionMenu(false);
            }}
            className="flex items-center gap-1.5 text-lg sm:text-xl font-bold text-stone-900 hover:text-stone-700 transition cursor-pointer"
          >
            <span>{selectedChapter}</span>
            <ChevronDown className="w-4 h-4 text-stone-500" />
          </button>

          {/* Dropdown de Capítulos */}
          {showChapterMenu && (
            <div className="absolute top-10 left-0 w-48 bg-white rounded-2xl shadow-xl border border-stone-100 py-2 z-40">
              {chaptersList.map((chapter) => (
                <button
                  key={chapter}
                  onClick={() => {
                    onSelectChapter(chapter);
                    setShowChapterMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-stone-50 flex items-center justify-between text-stone-700 font-medium cursor-pointer"
                >
                  <span>{chapter}</span>
                  {selectedChapter === chapter && <Check className="w-4 h-4 text-[#8C7355]" />}
                </button>
              ))}
            </div>
          )}

          {/* Badge da Tradução */}
          <div className="relative">
            <button
              onClick={() => {
                setShowVersionMenu(!showVersionMenu);
                setShowChapterMenu(false);
              }}
              className="px-2.5 py-1 rounded-md bg-stone-200/80 hover:bg-stone-200 text-stone-600 text-xs font-semibold tracking-wide transition cursor-pointer"
            >
              {selectedVersion}
            </button>

            {showVersionMenu && (
              <div className="absolute top-9 left-0 w-28 bg-white rounded-xl shadow-xl border border-stone-100 py-1.5 z-40">
                {VERSIONS.map((ver) => (
                  <button
                    key={ver}
                    onClick={() => {
                      setSelectedVersion(ver);
                      setShowVersionMenu(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs font-semibold hover:bg-stone-50 flex items-center justify-between text-stone-700 cursor-pointer"
                  >
                    <span>{ver}</span>
                    {selectedVersion === ver && <Check className="w-3.5 h-3.5 text-[#8C7355]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Direita: Tamanho de Fonte, Entrar e PRO */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={cycleFontSize}
            title={`Tamanho da fonte: ${FONT_SIZES[fontSizeIndex].label}`}
            className="w-9 h-9 rounded-full bg-white shadow-xs border border-stone-200 flex items-center justify-center text-sm font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
          >
            aA
          </button>

          {user ? (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 rounded-full bg-white shadow-xs border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 flex items-center gap-1.5 transition cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-[#8C7355]" />
              <span>{user.email.split('@')[0]}</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-1.5 rounded-full bg-white shadow-xs border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-50 transition cursor-pointer"
            >
              Entrar
            </button>
          )}

          <button
            onClick={onOpenPro}
            className="px-3.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>PRO</span>
          </button>
        </div>
      </div>

      {/* Card Central de Leitura (Com design Apple & Google Fonts) */}
      <main className="w-full max-w-3xl mx-auto px-4 mt-4 sm:mt-6 flex-1">
        <article className="bg-white rounded-3xl shadow-sm border border-stone-200/90 px-6 py-8 sm:px-14 sm:py-12">
          <div className="space-y-6">
            {verses.map((verse) => {
              const isSelected = activeVerse === verse.number;
              const highlightId = verseHighlights[verse.number];
              const highlightConfig = HIGHLIGHT_COLORS.find((c) => c.id === highlightId);

              let highlightStyle = {};
              if (highlightConfig) {
                highlightStyle = {
                  backgroundColor: highlightConfig.bgLight,
                  borderLeft: `4px solid ${highlightConfig.border}`,
                  paddingLeft: '12px',
                  borderRadius: '8px'
                };
              }

              return (
                <div
                  key={verse.number}
                  onClick={() => setActiveVerse(isSelected ? null : verse.number)}
                  style={highlightStyle}
                  className={`flex flex-col p-2.5 -mx-2.5 rounded-2xl transition cursor-pointer relative group ${
                    isSelected ? 'bg-stone-100/80 ring-1 ring-[#8C7355]/40' : 'hover:bg-stone-50/80'
                  }`}
                >
                  <div className="flex items-start gap-4 sm:gap-6">
                    <span className="text-xs font-sans font-bold text-[#8C7355] pt-1.5 select-none min-w-[1.25rem] text-right">
                      {verse.number}
                    </span>
                    <p className={`font-serif text-stone-800 ${FONT_SIZES[fontSizeIndex].class}`}>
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

                  {/* Popover flutuante para marcar com as 5 cores ou compartilhar */}
                  {isSelected && (
                    <div className="mt-3 ml-10 max-w-xs z-30" onClick={(e) => e.stopPropagation()}>
                      <HighlightPopover
                        verseTitle={`${selectedChapter}:${verse.number}`}
                        verseText={verse.text}
                        currentColor={highlightId}
                        dark={false}
                        onSelectColor={(colorId) => onSetVerseHighlight(verse.number, colorId)}
                        onClearColor={() => onClearVerseHighlight(verse.number)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </main>

      {/* Player de Áudio Flutuante Inferior (Conforme Gemini chat) */}
      <footer className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[92%] max-w-2xl z-40">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-stone-200/90 px-5 sm:px-7 py-3.5 flex items-center justify-between">
          {/* Tempo Atual / Total */}
          <div className="text-xs font-medium tabular-nums min-w-[82px]">
            <span className="text-stone-900 font-semibold">{formatTime(currentTime)}</span>
            <span className="text-stone-400"> / {formatTime(duration)}</span>
          </div>

          {/* Controles Centrais */}
          <div className="flex items-center gap-5 sm:gap-7">
            <button
              onClick={() => onSkipTime(-10)}
              aria-label="Voltar 10 segundos"
              className="relative flex items-center justify-center text-stone-600 hover:text-stone-900 transition cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span className="text-[9px] font-bold ml-0.5">10</span>
            </button>

            <button
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              className="w-11 h-11 rounded-full bg-[#8C7355] hover:bg-[#785E3B] active:scale-95 text-white flex items-center justify-center shadow-md shadow-[#8C7355]/25 transition cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white" />
              ) : (
                <Play className="w-5 h-5 fill-white ml-0.5" />
              )}
            </button>

            <button
              onClick={() => onSkipTime(10)}
              aria-label="Avançar 10 segundos"
              className="relative flex items-center justify-center text-stone-600 hover:text-stone-900 transition cursor-pointer"
            >
              <span className="text-[9px] font-bold mr-0.5">10</span>
              <RotateCw className="w-5 h-5" />
            </button>
          </div>

          {/* Velocidade de Reprodução */}
          <div className="min-w-[82px] flex justify-end">
            <button
              onClick={onCycleSpeed}
              className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition cursor-pointer"
            >
              {speeds[speedIndex]} x
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
