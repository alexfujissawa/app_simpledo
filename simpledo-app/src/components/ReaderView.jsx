import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sun,
  Moon,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Check,
  CheckCircle2,
  Circle,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  Volume2,
  Sparkles,
  X,
  BarChart3,
} from 'lucide-react';
import HighlightPopover, { HIGHLIGHT_COLORS } from './HighlightPopover';
import {
  BOOKS_META,
  BIBLE_VERSIONS,
  chapterKey,
  calculateTodayReading,
  loadBibleVersion,
  READING_SPEEDS,
} from '../data/bibleEngine';
import { useSpeechReader } from '../hooks/useSpeechReader';

const FONT_SIZE_CLASSES = [
  'text-[15px] leading-relaxed',
  'text-[17px] leading-[1.85]',
  'text-[20px] leading-[1.9]',
  'text-[23px] leading-[1.95]',
];

export default function ReaderView({
  plan,
  speedId,
  bibleVersion,
  onChangeBibleVersion,
  darkMode,
  onToggleDarkMode,
  fontSizeIndex,
  onCycleFontSize,
  highlights = {},
  onSetHighlight,
  onClearHighlight,
  manualChapter = null, // { bookIndex, chapterIndex } se veio clicando de um livro em Progresso
  onClearManualChapter,
  onMarkAsRead,
  onToggleChapterRead,
  onNavigate,
}) {
  const [bibleMatrix, setBibleMatrix] = useState(null);
  const [loadingVersion, setLoadingVersion] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [selectedVerseKey, setSelectedVerseKey] = useState(null);
  const [showHighlightsPanel, setShowHighlightsPanel] = useState(false);
  const [activeHighlightFilter, setActiveHighlightFilter] = useState('all');
  const [celebrationData, setCelebrationData] = useState(null);

  const chapterRefs = useRef({});

  // Carrega JSON da versão selecionada (Almeida ou Bíblia Livre)
  useEffect(() => {
    let cancelled = false;
    setLoadingVersion(true);
    setLoadError(null);
    loadBibleVersion(bibleVersion)
      .then((matrix) => {
        if (!cancelled) {
          setBibleMatrix(matrix);
          setLoadingVersion(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message || 'Erro ao carregar o texto bíblico.');
          setLoadingVersion(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [bibleVersion]);

  const todayReading = useMemo(
    () => calculateTodayReading(plan, speedId),
    [plan, speedId]
  );

  // Congela os capítulos da sessão atual para que marcar como LIDO não faça o texto sumir da tela
  const [sessionReading, setSessionReading] = useState(() => ({
    chapters: todayReading?.chapters || [],
    title: todayReading?.title || 'Leitura Bíblica',
    configKey: `${plan?.id}|${plan?.scope}|${plan?.mode}|${plan?.minutesPerDay}|${speedId}`,
  }));

  const currentConfigKey = `${plan?.id}|${plan?.scope}|${plan?.mode}|${plan?.minutesPerDay}|${speedId}`;
  useEffect(() => {
    if (!manualChapter && sessionReading.configKey !== currentConfigKey) {
      setSessionReading({
        chapters: todayReading?.chapters || [],
        title: todayReading?.title || 'Leitura Bíblica',
        configKey: currentConfigKey,
      });
      setCelebrationData(null);
    }
  }, [currentConfigKey, manualChapter, sessionReading.configKey, todayReading]);

  // Capítulos exibidos nesta sessão de leitura
  const displayedChapters = useMemo(() => {
    if (manualChapter) {
      const book = BOOKS_META[manualChapter.bookIndex];
      if (!book) return [];
      return [
        {
          bookIndex: book.index,
          chapterIndex: manualChapter.chapterIndex,
          key: chapterKey(book.index, manualChapter.chapterIndex),
          bookName: book.name,
          abbrev: book.abbrev,
          chapterNumber: manualChapter.chapterIndex + 1,
          testament: book.testament,
        },
      ];
    }
    return sessionReading.chapters;
  }, [manualChapter, sessionReading.chapters]);

  // Lista plana de versículos para narração em áudio
  const utteranceItems = useMemo(() => {
    if (!bibleMatrix || displayedChapters.length === 0) return [];
    const items = [];
    for (const ch of displayedChapters) {
      const verses = bibleMatrix[ch.bookIndex]?.[ch.chapterIndex] || [];
      verses.forEach((text, vIdx) => {
        const verseNum = vIdx + 1;
        const vKey = `${ch.bookIndex}:${ch.chapterIndex}:${verseNum}`;
        const prefix =
          vIdx === 0 ? `${ch.bookName}, capítulo ${ch.chapterNumber}. ` : '';
        items.push({
          key: vKey,
          label: `${ch.bookName} ${ch.chapterNumber}:${verseNum}`,
          text: `${prefix}${text}`,
        });
      });
    }
    return items;
  }, [bibleMatrix, displayedChapters]);

  const speech = useSpeechReader(utteranceItems);

  // Pausar/resetar áudio se mudar a lista de capítulos ou a versão
  const readingSignature = `${bibleVersion}|${displayedChapters.map((c) => c.key).join(',')}`;
  useEffect(() => {
    speech.stop();
    setSelectedVerseKey(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readingSignature]);

  // Auto-scroll suave até o versículo narrado
  useEffect(() => {
    if (!speech.currentKey) return;
    const el = document.querySelector(`[data-verse-key="${speech.currentKey}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [speech.currentKey]);

  const completedSet = useMemo(
    () => new Set(plan?.completedChapters || []),
    [plan?.completedChapters]
  );

  // Destaques salvos pelo usuário formatados para o painel lateral
  const savedHighlightsList = useMemo(() => {
    const list = [];
    for (const [vKey, colorId] of Object.entries(highlights)) {
      const [bStr, cStr, vStr] = vKey.split(':');
      const bIdx = Number(bStr);
      const cIdx = Number(cStr);
      const vNum = Number(vStr);
      const book = BOOKS_META[bIdx];
      if (!book) continue;
      if (activeHighlightFilter !== 'all' && colorId !== activeHighlightFilter) continue;
      const text = bibleMatrix?.[bIdx]?.[cIdx]?.[vNum - 1] || '';
      list.push({
        vKey,
        bookIndex: bIdx,
        chapterIndex: cIdx,
        verseNumber: vNum,
        title: `${book.name} ${cIdx + 1}:${vNum}`,
        colorId,
        text,
      });
    }
    return list;
  }, [highlights, activeHighlightFilter, bibleMatrix]);

  const headerTitle = manualChapter
    ? `${BOOKS_META[manualChapter.bookIndex]?.name} ${manualChapter.chapterIndex + 1}`
    : sessionReading.title || todayReading?.title || 'Leitura Bíblica';

  const allDisplayedRead =
    displayedChapters.length > 0 &&
    displayedChapters.every((c) => completedSet.has(c.key));

  const handleClickLido = () => {
    if (displayedChapters.length === 0) return;
    speech.stop();

    const unreadInView = displayedChapters.filter((c) => !completedSet.has(c.key));
    if (unreadInView.length === 0) {
      return;
    }

    const result = onMarkAsRead(unreadInView, headerTitle);
    setCelebrationData(result);
  };

  const handleAdvanceNextReading = () => {
    speech.stop();
    setCelebrationData(null);
    if (manualChapter) {
      onClearManualChapter();
    }
    setSessionReading({
      chapters: todayReading?.chapters || [],
      title: todayReading?.title || 'Leitura Bíblica',
      configKey: currentConfigKey,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToChapter = (key) => {
    const el = chapterRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const speedLabel = (READING_SPEEDS[speedId] || READING_SPEEDS.medium).label;
  const fontClass = FONT_SIZE_CLASSES[fontSizeIndex % FONT_SIZE_CLASSES.length];

  return (
    <div
      className={`flex-1 flex flex-col transition-colors duration-200 pb-36 md:pb-24 ${
        darkMode ? 'bg-[#111113] text-zinc-100' : 'bg-[#FAF8F5] text-stone-900'
      }`}
      onClick={() => setSelectedVerseKey(null)}
    >
      {/* Barra de Ferramentas do Leitor */}
      <div
        className={`sticky top-[53px] z-30 border-b backdrop-blur-md px-4 sm:px-6 py-2.5 ${
          darkMode
            ? 'bg-[#111113]/95 border-zinc-800'
            : 'bg-[#FAF8F5]/95 border-stone-200/80'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Esquerda: Voltar + Título */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => {
                if (manualChapter) onClearManualChapter();
                else onNavigate('today');
              }}
              className={`p-1.5 rounded-full transition cursor-pointer ${
                darkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-stone-200/60 text-stone-700'
              }`}
              title={manualChapter ? 'Voltar para o plano do dia' : 'Voltar ao Ritmo'}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base truncate">{headerTitle}</h1>
              {manualChapter && (
                <button
                  onClick={onClearManualChapter}
                  className="text-[11px] font-semibold text-[#8C7355] hover:underline cursor-pointer"
                >
                  Voltar para a meta de hoje
                </button>
              )}
            </div>
          </div>

          {/* Direita: Versão (Almeida / Bíblia Livre), Destaques, Tema, Aa */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Alternador Almeida / Bíblia Livre */}
            <div
              className={`inline-flex p-0.5 rounded-full border text-[11px] font-semibold ${
                darkMode
                  ? 'bg-zinc-900 border-zinc-700'
                  : 'bg-white border-stone-200'
              }`}
            >
              {Object.values(BIBLE_VERSIONS).map((ver) => {
                const active = bibleVersion === ver.id;
                return (
                  <button
                    key={ver.id}
                    onClick={() => onChangeBibleVersion(ver.id)}
                    className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                      active
                        ? 'bg-[#8C7355] text-white'
                        : darkMode
                        ? 'text-zinc-400 hover:text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {ver.label}
                  </button>
                );
              })}
            </div>

            {/* Meus Destaques */}
            <button
              onClick={() => setShowHighlightsPanel((p) => !p)}
              title="Meus Destaques"
              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1 transition cursor-pointer ${
                showHighlightsPanel
                  ? 'bg-[#8C7355] border-[#8C7355] text-white'
                  : darkMode
                  ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-white border-stone-200 text-stone-700 hover:border-[#8C7355]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Destaques</span>
            </button>

            {/* Claro / Escuro */}
            <button
              onClick={onToggleDarkMode}
              title={darkMode ? 'Modo Claro' : 'Modo Escuro'}
              className={`p-2 rounded-full border transition cursor-pointer ${
                darkMode
                  ? 'bg-zinc-900 border-zinc-700 text-amber-300 hover:bg-zinc-800'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Tamanho da Fonte Aa */}
            <button
              onClick={onCycleFontSize}
              title="Ajustar tamanho da letra"
              className={`px-2.5 py-1.5 rounded-full border text-xs font-serif font-bold transition cursor-pointer ${
                darkMode
                  ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              Aa
            </button>
          </div>
        </div>

        {/* Chips de capítulos quando a meta tem múltiplos capítulos */}
        {displayedChapters.length > 1 && (
          <div className="max-w-5xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 mt-1">
            {displayedChapters.map((ch) => {
              const isChapRead = completedSet.has(ch.key);
              return (
                <button
                  key={ch.key}
                  onClick={() => scrollToChapter(ch.key)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer inline-flex items-center gap-1 border ${
                    isChapRead
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                      : darkMode
                      ? 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-[#8C7355]'
                  }`}
                >
                  {isChapRead && <Check className="w-3 h-3 stroke-[3]" />}
                  <span>
                    {ch.abbrev} {ch.chapterNumber}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Celebração após clicar em LIDO */}
      {celebrationData && (
        <div
          className="max-w-2xl w-full mx-auto px-4 pt-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className={`rounded-3xl p-5 border shadow-sm ${
              darkMode
                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h2 className="font-bold text-base">
                  Leitura marcada como LIDO! 🎉
                </h2>
                <p className="text-xs opacity-85 mt-1 leading-relaxed">
                  Você concluiu <strong>{celebrationData.markedTitle}</strong> (+
                  {celebrationData.chaptersMarked}{' '}
                  {celebrationData.chaptersMarked === 1 ? 'capítulo' : 'capítulos'}). Seu
                  progresso foi salvo para a próxima leitura:{' '}
                  <strong>{celebrationData.nextTitle}</strong>.
                </p>

                <div className="flex flex-wrap gap-2 mt-3.5">
                  <button
                    onClick={() => {
                      setCelebrationData(null);
                      onNavigate('progress');
                    }}
                    className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Ver meu Progresso</span>
                  </button>
                  <button
                    onClick={() => {
                      setCelebrationData(null);
                      onNavigate('today');
                    }}
                    className={`px-4 py-2 rounded-full border text-xs font-semibold cursor-pointer ${
                      darkMode
                        ? 'border-emerald-700 text-emerald-200 hover:bg-emerald-900/50'
                        : 'border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100/60'
                    }`}
                  >
                    Voltar ao Ritmo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Área Principal: Painel Lateral (Desktop) + Texto Bíblico */}
      <div className="max-w-5xl w-full mx-auto flex-1 flex gap-6 px-4 sm:px-6 pt-6">
        {/* Painel Meus Destaques (igual à 2ª foto) */}
        {showHighlightsPanel && (
          <aside
            onClick={(e) => e.stopPropagation()}
            className={`fixed inset-y-0 left-0 z-50 w-72 sm:w-80 lg:static lg:z-auto lg:w-72 shrink-0 rounded-none lg:rounded-3xl border p-4 overflow-y-auto shadow-xl lg:shadow-xs ${
              darkMode
                ? 'bg-[#18181B] border-zinc-800 text-zinc-100'
                : 'bg-white border-stone-200 text-stone-900'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm">Meus Destaques</h3>
              <button
                onClick={() => setShowHighlightsPanel(false)}
                className="p-1 rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filtro de Cores */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              <button
                onClick={() => setActiveHighlightFilter('all')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                  activeHighlightFilter === 'all'
                    ? 'bg-[#8C7355] text-white'
                    : darkMode
                    ? 'bg-zinc-800 text-zinc-300'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                Todos
              </button>
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveHighlightFilter(c.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                    activeHighlightFilter === c.id
                      ? 'ring-2 ring-[#8C7355]'
                      : ''
                  } ${darkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-stone-100 text-stone-700'}`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>

            {savedHighlightsList.length === 0 ? (
              <p className="text-xs opacity-60 leading-relaxed">
                Toque em qualquer versículo durante a leitura para destacar com cores ou enviar no WhatsApp.
              </p>
            ) : (
              <div className="space-y-2.5">
                {savedHighlightsList.map((hl) => {
                  const colorObj = HIGHLIGHT_COLORS.find((c) => c.id === hl.colorId);
                  return (
                    <div
                      key={hl.vKey}
                      className={`p-2.5 rounded-xl border text-xs ${
                        darkMode ? 'border-zinc-800 bg-zinc-900/70' : 'border-stone-200 bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#8C7355]">{hl.title}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: colorObj?.color }}
                        />
                      </div>
                      <p className="font-serif text-[11px] line-clamp-3 opacity-85">{hl.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        )}

        {/* Coluna de Leitura */}
        <main className="flex-1 max-w-2xl mx-auto w-full">
          {loadingVersion ? (
            <div className="space-y-4 py-8">
              <div className="h-8 w-44 rounded-lg bg-stone-200/70 animate-pulse" />
              <div className="h-4 w-full rounded bg-stone-200/60 animate-pulse" />
              <div className="h-4 w-11/12 rounded bg-stone-200/60 animate-pulse" />
              <div className="h-4 w-10/12 rounded bg-stone-200/60 animate-pulse" />
              <div className="h-4 w-full rounded bg-stone-200/60 animate-pulse" />
            </div>
          ) : loadError ? (
            <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {loadError}
            </div>
          ) : displayedChapters.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Sparkles className="w-10 h-10 text-[#8C7355] mx-auto" />
              <h2 className="font-bold text-xl">Todos os capítulos concluídos!</h2>
              <p className="text-xs text-stone-500">
                Você já marcou todo este plano como LIDO. Crie um novo plano ou abra qualquer livro na aba Progresso.
              </p>
            </div>
          ) : (
            <div className="space-y-10">
              {displayedChapters.map((chap) => {
                const verses = bibleMatrix?.[chap.bookIndex]?.[chap.chapterIndex] || [];
                const alreadyRead = completedSet.has(chap.key);

                return (
                  <article
                    key={chap.key}
                    ref={(el) => {
                      chapterRefs.current[chap.key] = el;
                    }}
                    className="scroll-mt-32"
                  >
                    {/* Cabeçalho do Capítulo */}
                    <div className="flex items-center justify-between border-b pb-3 mb-5 border-stone-200/80 dark:border-zinc-800">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C7355]">
                          {chap.testament === 'OT' ? 'Velho Testamento' : 'Novo Testamento'} ·{' '}
                          {BIBLE_VERSIONS[bibleVersion]?.label}
                        </span>
                        <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-0.5">
                          {chap.bookName} {chap.chapterNumber}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleChapterRead?.(chap);
                          }}
                          title={
                            alreadyRead
                              ? 'Marcado como lido — clique novamente para desmarcar'
                              : 'Marcar este capítulo como LIDO'
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border-2 transition cursor-pointer ${
                            alreadyRead
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                              : darkMode
                              ? 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-emerald-500 hover:text-emerald-400'
                              : 'bg-white border-stone-300 text-stone-600 hover:border-emerald-500 hover:text-emerald-700'
                          }`}
                        >
                          {alreadyRead ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>LIDO ✓</span>
                            </>
                          ) : (
                            <>
                              <Circle className="w-3.5 h-3.5" />
                              <span>LIDO</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speech.startFromKey(`${chap.bookIndex}:${chap.chapterIndex}:1`);
                          }}
                          title={`Ouvir ${chap.bookName} ${chap.chapterNumber}`}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                            darkMode
                              ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                              : 'bg-[#F5EBE1] hover:bg-[#EADACA] text-[#8C7355]'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Ouvir</span>
                        </button>
                      </div>
                    </div>

                    {/* Versículos */}
                    <div className="space-y-3">
                      {verses.map((verseText, vIdx) => {
                        const verseNum = vIdx + 1;
                        const vKey = `${chap.bookIndex}:${chap.chapterIndex}:${verseNum}`;
                        const highlightId = highlights[vKey];
                        const colorObj = HIGHLIGHT_COLORS.find((c) => c.id === highlightId);
                        const isSelected = selectedVerseKey === vKey;
                        const isSpeaking = speech.currentKey === vKey && speech.isPlaying;

                        const bgStyle = colorObj
                          ? darkMode
                            ? { backgroundColor: colorObj.bgDark }
                            : { backgroundColor: colorObj.bgLight }
                          : isSpeaking
                          ? darkMode
                            ? { backgroundColor: 'rgba(140, 115, 85, 0.25)' }
                            : { backgroundColor: 'rgba(140, 115, 85, 0.14)' }
                          : undefined;

                        return (
                          <div
                            key={vKey}
                            data-verse-key={vKey}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVerseKey(isSelected ? null : vKey);
                            }}
                            style={bgStyle}
                            className={`rounded-xl px-2.5 py-1.5 transition cursor-pointer ${
                              isSelected
                                ? 'ring-1 ring-[#8C7355]'
                                : darkMode
                                ? 'hover:bg-zinc-900/70'
                                : 'hover:bg-stone-200/35'
                            }`}
                          >
                            <p className={`font-serif ${fontClass}`}>
                              {verseNum === 1 ? (
                                <span className="float-left font-serif font-bold text-4xl leading-none pr-2.5 pt-1 text-[#8C7355]">
                                  {chap.chapterNumber}
                                </span>
                              ) : (
                                <sup className="font-sans text-[11px] font-bold text-[#8C7355] mr-1.5 select-none">
                                  {verseNum}
                                </sup>
                              )}
                              <span>{verseText}</span>
                            </p>

                            {isSelected && (
                              <div
                                className="mt-2.5 pt-1 flex flex-col gap-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <HighlightPopover
                                  verseTitle={`${chap.bookName} ${chap.chapterNumber}:${verseNum}`}
                                  verseText={verseText}
                                  currentColor={highlightId}
                                  dark={darkMode}
                                  onSelectColor={(cId) => onSetHighlight(vKey, cId)}
                                  onClearColor={() => onClearHighlight(vKey)}
                                />
                                <button
                                  onClick={() => speech.startFromKey(vKey)}
                                  className="self-start px-3 py-1 rounded-full bg-[#8C7355] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                                >
                                  <Volume2 className="w-3 h-3" />
                                  <span>Ouvir a partir deste versículo</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Botão LIDO no final de cada capítulo */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-5 pt-3 border-t border-stone-200/60 dark:border-zinc-800/80 flex items-center justify-between gap-3"
                    >
                      <span className="text-[11px] font-medium opacity-65">
                        {alreadyRead
                          ? `${chap.bookName} ${chap.chapterNumber} salvo como lido`
                          : `Fim de ${chap.bookName} ${chap.chapterNumber}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleChapterRead?.(chap)}
                        className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 border-2 transition cursor-pointer ${
                          alreadyRead
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/25'
                            : darkMode
                            ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-emerald-500 hover:text-emerald-400'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-emerald-600 hover:text-emerald-700'
                        }`}
                      >
                        {alreadyRead ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>LIDO ✓</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4" />
                            <span>Marcar capítulo como LIDO</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}

              {/* BOTÃO DE LIDO NO FINAL DA LEITURA */}
              <div
                onClick={(e) => e.stopPropagation()}
                className={`mt-10 p-6 rounded-3xl border text-center space-y-3 transition-colors ${
                  allDisplayedRead
                    ? darkMode
                      ? 'bg-emerald-950/35 border-emerald-800 text-emerald-100'
                      : 'bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-sm'
                    : darkMode
                    ? 'bg-[#18181B] border-zinc-800'
                    : 'bg-white border-stone-200/90 shadow-sm'
                }`}
              >
                <p
                  className={`text-[11px] font-bold uppercase tracking-widest ${
                    allDisplayedRead ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#8C7355]'
                  }`}
                >
                  {allDisplayedRead ? 'Leitura concluída' : 'Final da leitura'}
                </p>
                <h3 className="font-serif font-bold text-lg">
                  {allDisplayedRead
                    ? `${headerTitle} marcado como LIDO!`
                    : `Terminou de ler ${headerTitle}?`}
                </h3>
                <p className="text-xs opacity-75 max-w-md mx-auto">
                  {allDisplayedRead
                    ? todayReading?.isFinished
                      ? 'Você concluiu todos os capítulos deste plano!'
                      : `Onde parou foi salvo. Sua próxima leitura será: ${todayReading?.title}.`
                    : `Clique abaixo para salvar onde você parou, atualizar a porcentagem dos livros e preparar sua próxima leitura (${speedLabel}).`}
                </p>

                <div className="pt-1 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={handleClickLido}
                    disabled={allDisplayedRead}
                    className={`w-full sm:w-auto min-w-[260px] py-4 px-8 rounded-full font-bold text-sm tracking-wide transition inline-flex items-center justify-center gap-2 ${
                      allDisplayedRead
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 cursor-default'
                        : darkMode
                        ? 'bg-zinc-900 border-2 border-zinc-600 text-zinc-100 hover:border-emerald-500 hover:text-emerald-400 cursor-pointer active:scale-[0.98]'
                        : 'bg-white border-2 border-stone-300 text-stone-700 hover:border-emerald-600 hover:text-emerald-700 shadow-xs cursor-pointer active:scale-[0.98]'
                    }`}
                  >
                    {allDisplayedRead ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>✓ LIDO — Salvo no seu progresso!</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-5 h-5" />
                        <span>LIDO — Marcar leitura como concluída</span>
                      </>
                    )}
                  </button>

                  {allDisplayedRead && (
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      {!todayReading?.isFinished && (
                        <button
                          type="button"
                          onClick={handleAdvanceNextReading}
                          className="px-5 py-2.5 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                        >
                          <span>Próxima leitura</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onNavigate('progress')}
                        className={`px-4 py-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                          darkMode
                            ? 'border-emerald-700 text-emerald-200 hover:bg-emerald-900/50'
                            : 'border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100/70'
                        }`}
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>Ver Progresso</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Player de Áudio Fixo na Parte Inferior (em toda página de leitura) */}
      {utteranceItems.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`fixed bottom-[58px] md:bottom-4 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-40 rounded-2xl border backdrop-blur-md px-4 py-2.5 shadow-xl ${
            darkMode
              ? 'bg-[#18181B]/95 border-zinc-700 text-zinc-100'
              : 'bg-white/95 border-stone-200 text-stone-900'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-[#8C7355] shrink-0" />
                <span className="text-xs font-bold truncate">
                  {speech.currentLabel || headerTitle}
                </span>
              </div>
              <p className="text-[10px] opacity-60 truncate">
                {speech.isSupported
                  ? speech.isPlaying
                    ? 'Narrando em Português (BR)...'
                    : 'Toque em Play para ouvir'
                  : 'Áudio não suportado neste navegador'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={speech.prev}
                disabled={!speech.isSupported}
                title="Versículo anterior"
                className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={speech.togglePlay}
                disabled={!speech.isSupported}
                aria-label={speech.isPlaying ? 'Pausar áudio' : 'Ouvir capítulo'}
                className="w-10 h-10 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white flex items-center justify-center shadow-sm transition cursor-pointer disabled:opacity-40"
              >
                {speech.isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </button>

              <button
                onClick={speech.next}
                disabled={!speech.isSupported}
                title="Próximo versículo"
                className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={speech.cycleRate}
                title="Velocidade do áudio"
                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  darkMode
                    ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {speech.rate}x
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
