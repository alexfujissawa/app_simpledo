import chapterWordCounts from './chapterWordCounts.json';

export const OLD_TESTAMENT_META = [
  { index: 0, name: 'Gênesis', abbrev: 'Gn', chapters: 50, testament: 'OT' },
  { index: 1, name: 'Êxodo', abbrev: 'Êx', chapters: 40, testament: 'OT' },
  { index: 2, name: 'Levítico', abbrev: 'Lv', chapters: 27, testament: 'OT' },
  { index: 3, name: 'Números', abbrev: 'Nm', chapters: 36, testament: 'OT' },
  { index: 4, name: 'Deuteronômio', abbrev: 'Dt', chapters: 34, testament: 'OT' },
  { index: 5, name: 'Josué', abbrev: 'Js', chapters: 24, testament: 'OT' },
  { index: 6, name: 'Juízes', abbrev: 'Jz', chapters: 21, testament: 'OT' },
  { index: 7, name: 'Rute', abbrev: 'Rt', chapters: 4, testament: 'OT' },
  { index: 8, name: '1 Samuel', abbrev: '1Sm', chapters: 31, testament: 'OT' },
  { index: 9, name: '2 Samuel', abbrev: '2Sm', chapters: 24, testament: 'OT' },
  { index: 10, name: '1 Reis', abbrev: '1Rs', chapters: 22, testament: 'OT' },
  { index: 11, name: '2 Reis', abbrev: '2Rs', chapters: 25, testament: 'OT' },
  { index: 12, name: '1 Crônicas', abbrev: '1Cr', chapters: 29, testament: 'OT' },
  { index: 13, name: '2 Crônicas', abbrev: '2Cr', chapters: 36, testament: 'OT' },
  { index: 14, name: 'Esdras', abbrev: 'Ed', chapters: 10, testament: 'OT' },
  { index: 15, name: 'Neemias', abbrev: 'Ne', chapters: 13, testament: 'OT' },
  { index: 16, name: 'Ester', abbrev: 'Et', chapters: 10, testament: 'OT' },
  { index: 17, name: 'Jó', abbrev: 'Jó', chapters: 42, testament: 'OT' },
  { index: 18, name: 'Salmos', abbrev: 'Sl', chapters: 150, testament: 'OT' },
  { index: 19, name: 'Provérbios', abbrev: 'Pv', chapters: 31, testament: 'OT' },
  { index: 20, name: 'Eclesiastes', abbrev: 'Ec', chapters: 12, testament: 'OT' },
  { index: 21, name: 'Cânticos', abbrev: 'Ct', chapters: 8, testament: 'OT' },
  { index: 22, name: 'Isaías', abbrev: 'Is', chapters: 66, testament: 'OT' },
  { index: 23, name: 'Jeremias', abbrev: 'Jr', chapters: 52, testament: 'OT' },
  { index: 24, name: 'Lamentações', abbrev: 'Lm', chapters: 5, testament: 'OT' },
  { index: 25, name: 'Ezequiel', abbrev: 'Ez', chapters: 48, testament: 'OT' },
  { index: 26, name: 'Daniel', abbrev: 'Dn', chapters: 12, testament: 'OT' },
  { index: 27, name: 'Oseias', abbrev: 'Os', chapters: 14, testament: 'OT' },
  { index: 28, name: 'Joel', abbrev: 'Jl', chapters: 3, testament: 'OT' },
  { index: 29, name: 'Amós', abbrev: 'Am', chapters: 9, testament: 'OT' },
  { index: 30, name: 'Obadias', abbrev: 'Ob', chapters: 1, testament: 'OT' },
  { index: 31, name: 'Jonas', abbrev: 'Jn', chapters: 4, testament: 'OT' },
  { index: 32, name: 'Miqueias', abbrev: 'Mq', chapters: 7, testament: 'OT' },
  { index: 33, name: 'Naum', abbrev: 'Na', chapters: 3, testament: 'OT' },
  { index: 34, name: 'Habacuque', abbrev: 'Hc', chapters: 3, testament: 'OT' },
  { index: 35, name: 'Sofonias', abbrev: 'Sf', chapters: 3, testament: 'OT' },
  { index: 36, name: 'Ageu', abbrev: 'Ag', chapters: 2, testament: 'OT' },
  { index: 37, name: 'Zacarias', abbrev: 'Zc', chapters: 14, testament: 'OT' },
  { index: 38, name: 'Malaquias', abbrev: 'Ml', chapters: 4, testament: 'OT' },
];

export const NEW_TESTAMENT_META = [
  { index: 39, name: 'Mateus', abbrev: 'Mt', chapters: 28, testament: 'NT' },
  { index: 40, name: 'Marcos', abbrev: 'Mc', chapters: 16, testament: 'NT' },
  { index: 41, name: 'Lucas', abbrev: 'Lc', chapters: 24, testament: 'NT' },
  { index: 42, name: 'João', abbrev: 'Jo', chapters: 21, testament: 'NT' },
  { index: 43, name: 'Atos', abbrev: 'At', chapters: 28, testament: 'NT' },
  { index: 44, name: 'Romanos', abbrev: 'Rm', chapters: 16, testament: 'NT' },
  { index: 45, name: '1 Coríntios', abbrev: '1Co', chapters: 16, testament: 'NT' },
  { index: 46, name: '2 Coríntios', abbrev: '2Co', chapters: 13, testament: 'NT' },
  { index: 47, name: 'Gálatas', abbrev: 'Gl', chapters: 6, testament: 'NT' },
  { index: 48, name: 'Efésios', abbrev: 'Ef', chapters: 6, testament: 'NT' },
  { index: 49, name: 'Filipenses', abbrev: 'Fp', chapters: 4, testament: 'NT' },
  { index: 50, name: 'Colossenses', abbrev: 'Cl', chapters: 4, testament: 'NT' },
  { index: 51, name: '1 Tessalonicenses', abbrev: '1Ts', chapters: 5, testament: 'NT' },
  { index: 52, name: '2 Tessalonicenses', abbrev: '2Ts', chapters: 3, testament: 'NT' },
  { index: 53, name: '1 Timóteo', abbrev: '1Tm', chapters: 6, testament: 'NT' },
  { index: 54, name: '2 Timóteo', abbrev: '2Tm', chapters: 4, testament: 'NT' },
  { index: 55, name: 'Tito', abbrev: 'Tt', chapters: 3, testament: 'NT' },
  { index: 56, name: 'Filemom', abbrev: 'Fm', chapters: 1, testament: 'NT' },
  { index: 57, name: 'Hebreus', abbrev: 'Hb', chapters: 13, testament: 'NT' },
  { index: 58, name: 'Tiago', abbrev: 'Tg', chapters: 5, testament: 'NT' },
  { index: 59, name: '1 Pedro', abbrev: '1Pe', chapters: 5, testament: 'NT' },
  { index: 60, name: '2 Pedro', abbrev: '2Pe', chapters: 3, testament: 'NT' },
  { index: 61, name: '1 João', abbrev: '1Jo', chapters: 5, testament: 'NT' },
  { index: 62, name: '2 João', abbrev: '2Jo', chapters: 1, testament: 'NT' },
  { index: 63, name: '3 João', abbrev: '3Jo', chapters: 1, testament: 'NT' },
  { index: 64, name: 'Judas', abbrev: 'Jd', chapters: 1, testament: 'NT' },
  { index: 65, name: 'Apocalipse', abbrev: 'Ap', chapters: 22, testament: 'NT' },
];

export const BOOKS_META = [...OLD_TESTAMENT_META, ...NEW_TESTAMENT_META];

export const TOTAL_OT_CHAPTERS = 929;
export const TOTAL_NT_CHAPTERS = 260;
export const TOTAL_BIBLE_CHAPTERS = 1189;

export const READING_SPEEDS = {
  slow: {
    id: 'slow',
    label: 'Lento',
    desc: 'Leitura meditativa e pausada',
    wpm: 75,
  },
  medium: {
    id: 'medium',
    label: 'Médio',
    desc: 'Ritmo equilibrado (padrão)',
    wpm: 110,
  },
  fast: {
    id: 'fast',
    label: 'Rápido',
    desc: 'Leitura dinâmica e fluente',
    wpm: 165,
  },
};

export const BIBLE_VERSIONS = {
  almeida: {
    id: 'almeida',
    label: 'Almeida',
    fullName: 'Almeida Corrigida Fiel (ACF)',
    file: '/bibles/almeida.json',
  },
  blivre: {
    id: 'blivre',
    label: 'Bíblia Livre',
    fullName: 'Bíblia Livre (BLIVRE)',
    file: '/bibles/blivre.json',
  },
};

export function chapterKey(bookIndex, chapterIndex) {
  return `${bookIndex}:${chapterIndex}`;
}

export function getChapterWords(bookIndex, chapterIndex) {
  return chapterWordCounts[bookIndex]?.[chapterIndex] ?? 600;
}

export function getChapterMinutes(bookIndex, chapterIndex, speedId = 'medium') {
  const wpm = (READING_SPEEDS[speedId] || READING_SPEEDS.medium).wpm;
  return getChapterWords(bookIndex, chapterIndex) / wpm;
}

function buildChapterDescriptors(booksSubset) {
  const list = [];
  for (const book of booksSubset) {
    for (let c = 0; c < book.chapters; c++) {
      list.push({
        bookIndex: book.index,
        chapterIndex: c,
        key: chapterKey(book.index, c),
        bookName: book.name,
        abbrev: book.abbrev,
        chapterNumber: c + 1,
        testament: book.testament,
        words: getChapterWords(book.index, c),
      });
    }
  }
  return list;
}

export const ALL_OT_DESCRIPTORS = buildChapterDescriptors(OLD_TESTAMENT_META);
export const ALL_NT_DESCRIPTORS = buildChapterDescriptors(NEW_TESTAMENT_META);
export const ALL_BIBLE_DESCRIPTORS = [...ALL_OT_DESCRIPTORS, ...ALL_NT_DESCRIPTORS];

export const OT_TOTAL_WORDS = ALL_OT_DESCRIPTORS.reduce((acc, c) => acc + c.words, 0);
export const NT_TOTAL_WORDS = ALL_NT_DESCRIPTORS.reduce((acc, c) => acc + c.words, 0);
export const BIBLE_TOTAL_WORDS = OT_TOTAL_WORDS + NT_TOTAL_WORDS;
const OT_WORD_RATIO = OT_TOTAL_WORDS / BIBLE_TOTAL_WORDS; // ~0.74

export function formatChapterRange(items) {
  if (!items || items.length === 0) return '';

  // Agrupar segmentos contíguos no mesmo livro
  const segments = [];
  let current = null;

  for (const item of items) {
    if (
      current &&
      current.bookIndex === item.bookIndex &&
      item.chapterNumber === current.endChapter + 1
    ) {
      current.endChapter = item.chapterNumber;
    } else {
      if (current) segments.push(current);
      current = {
        bookIndex: item.bookIndex,
        bookName: item.bookName,
        startChapter: item.chapterNumber,
        endChapter: item.chapterNumber,
      };
    }
  }
  if (current) segments.push(current);

  const formattedSegments = segments.map((s) =>
    s.startChapter === s.endChapter
      ? `${s.bookName} ${s.startChapter}`
      : `${s.bookName} ${s.startChapter}-${s.endChapter}`
  );

  if (formattedSegments.length === 1) return formattedSegments[0];
  if (formattedSegments.length === 2) {
    // Se forem livros adjacentes de um trecho corrido longo, usar travessão se necessário
    return `${formattedSegments[0]} – ${formattedSegments[1]}`;
  }
  return `${formattedSegments[0]} – ${formattedSegments[formattedSegments.length - 1]}`;
}

export function formatMinutesDisplay(minutes) {
  const m = Math.round(Number(minutes) || 0);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (rem === 0) return m === 240 ? `4h (240m)` : `${h}h`;
  return `${h}h ${rem}m`;
}

// Seleciona os próximos capítulos respeitando um orçamento em minutos
function pickChaptersByBudget(unreadList, targetMinutes, wpm, forceAtLeastOne = true) {
  if (!unreadList || unreadList.length === 0) return [];
  if (targetMinutes <= 0 && !forceAtLeastOne) return [];

  const chosen = [];
  let accMinutes = 0;

  for (const item of unreadList) {
    const chapMins = item.words / wpm;
    if (chosen.length === 0) {
      chosen.push({ ...item, minutes: chapMins });
      accMinutes += chapMins;
      if (accMinutes >= targetMinutes * 0.92) break;
      continue;
    }

    const nextAcc = accMinutes + chapMins;
    // Aceita se ficar dentro do orçamento + tolerância, ou se ficar mais próximo da meta do que parar antes
    const distWithout = Math.abs(targetMinutes - accMinutes);
    const distWith = Math.abs(targetMinutes - nextAcc);
    if (nextAcc <= targetMinutes * 1.35 && distWith <= distWithout) {
      chosen.push({ ...item, minutes: chapMins });
      accMinutes = nextAcc;
    } else {
      break;
    }
  }

  return chosen;
}

/**
 * Calcula a leitura recomendada de hoje para o plano informado e velocidade configurada.
 */
export function calculateTodayReading(plan, speedId = 'medium') {
  if (!plan) return null;

  const speed = READING_SPEEDS[speedId] || READING_SPEEDS.medium;
  const wpm = speed.wpm;
  const minutesTarget = Math.max(5, Math.min(240, Number(plan.minutesPerDay) || 20));
  const completedSet = new Set(plan.completedChapters || []);

  const scope = plan.scope || 'all';
  const mode = scope === 'all' ? (plan.mode || 'interleaved') : 'sequential';

  if (mode === 'sequential') {
    let source = ALL_BIBLE_DESCRIPTORS;
    if (scope === 'ot') source = ALL_OT_DESCRIPTORS;
    if (scope === 'nt') source = ALL_NT_DESCRIPTORS;

    const unread = source.filter((c) => !completedSet.has(c.key));
    if (unread.length === 0) {
      return {
        isFinished: true,
        title: 'Plano Concluído!',
        chapters: [],
        otChapters: [],
        ntChapters: [],
        totalMinutes: 0,
        totalWords: 0,
      };
    }

    const chosen = pickChaptersByBudget(unread, minutesTarget, wpm, true);
    const totalWords = chosen.reduce((acc, c) => acc + c.words, 0);
    const totalMinutes = totalWords / wpm;

    return {
      isFinished: false,
      title: formatChapterRange(chosen),
      chapters: chosen,
      otChapters: chosen.filter((c) => c.testament === 'OT'),
      ntChapters: chosen.filter((c) => c.testament === 'NT'),
      totalMinutes,
      totalWords,
    };
  }

  // Modo INTERCALADO (Velho + Novo Testamento juntos)
  const unreadOt = ALL_OT_DESCRIPTORS.filter((c) => !completedSet.has(c.key));
  const unreadNt = ALL_NT_DESCRIPTORS.filter((c) => !completedSet.has(c.key));

  if (unreadOt.length === 0 && unreadNt.length === 0) {
    return {
      isFinished: true,
      title: 'Bíblia Concluída!',
      chapters: [],
      otChapters: [],
      ntChapters: [],
      totalMinutes: 0,
      totalWords: 0,
    };
  }

  let otChosen = [];
  let ntChosen = [];

  if (unreadOt.length > 0 && unreadNt.length > 0) {
    if (minutesTarget >= 10) {
      const otBudget = Math.max(5, minutesTarget * OT_WORD_RATIO);
      const ntBudget = Math.max(4, minutesTarget * (1 - OT_WORD_RATIO));
      otChosen = pickChaptersByBudget(unreadOt, otBudget, wpm, true);
      ntChosen = pickChaptersByBudget(unreadNt, ntBudget, wpm, true);
    } else {
      // Meta bem curta (< 10 min): garante ao menos 1 capítulo por dia alternando quando possível
      const firstOtMins = unreadOt[0].words / wpm;
      const firstNtMins = unreadNt[0].words / wpm;
      if (firstOtMins + firstNtMins <= minutesTarget * 1.45) {
        otChosen = [{ ...unreadOt[0], minutes: firstOtMins }];
        ntChosen = [{ ...unreadNt[0], minutes: firstNtMins }];
      } else {
        // Alterna baseado na quantidade lida até aqui
        const otReadCount = ALL_OT_DESCRIPTORS.length - unreadOt.length;
        const ntReadCount = ALL_NT_DESCRIPTORS.length - unreadNt.length;
        if (otReadCount <= ntReadCount * 3) {
          otChosen = [{ ...unreadOt[0], minutes: firstOtMins }];
        } else {
          ntChosen = [{ ...unreadNt[0], minutes: firstNtMins }];
        }
      }
    }
  } else if (unreadOt.length > 0) {
    otChosen = pickChaptersByBudget(unreadOt, minutesTarget, wpm, true);
  } else {
    ntChosen = pickChaptersByBudget(unreadNt, minutesTarget, wpm, true);
  }

  const combined = [...otChosen, ...ntChosen];
  const totalWords = combined.reduce((acc, c) => acc + c.words, 0);
  const totalMinutes = totalWords / wpm;

  const otRange = formatChapterRange(otChosen);
  const ntRange = formatChapterRange(ntChosen);
  const title =
    otRange && ntRange ? `${otRange} + ${ntRange}` : otRange || ntRange;

  return {
    isFinished: false,
    title,
    chapters: combined,
    otChapters: otChosen,
    ntChapters: ntChosen,
    totalMinutes,
    totalWords,
  };
}

function formatDaysSpan(daysNeeded) {
  if (daysNeeded <= 0) return 'Concluída!';
  if (daysNeeded === 1) return '1 dia';
  if (daysNeeded < 30) return `${daysNeeded} dias`;
  if (daysNeeded < 365) {
    const months = Math.floor(daysNeeded / 30);
    const remDays = daysNeeded % 30;
    const monthLabel = months === 1 ? '1 mês' : `${months} meses`;
    if (remDays === 0) return monthLabel;
    return `${monthLabel} e ${remDays} ${remDays === 1 ? 'dia' : 'dias'}`;
  }
  const years = Math.floor(daysNeeded / 365);
  const remMonths = Math.round((daysNeeded % 365) / 30);
  const yearLabel = years === 1 ? '1 ano' : `${years} anos`;
  if (remMonths === 0) return yearLabel;
  if (remMonths === 12) return `${years + 1} anos`;
  return `${yearLabel} e ${remMonths} ${remMonths === 1 ? 'mês' : 'meses'}`;
}

function formatEstimateDates(daysNeeded) {
  const date = new Date();
  date.setDate(date.getDate() + Math.max(0, daysNeeded));
  const shortMonths = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const fullMonths = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];
  return {
    short: `${shortMonths[date.getMonth()]} de ${date.getFullYear()}`,
    full: `${date.getDate()} de ${fullMonths[date.getMonth()]} de ${date.getFullYear()}`,
  };
}

/**
 * Calcula estatísticas completas de progresso para os 66 livros, testamentos e previsão de conclusão.
 */
export function calculateProgressStats(plan, speedId = 'medium') {
  const speed = READING_SPEEDS[speedId] || READING_SPEEDS.medium;
  const wpm = speed.wpm;
  const minutesPerDay = Math.max(5, Math.min(240, Number(plan?.minutesPerDay) || 20));
  const completedSet = new Set(plan?.completedChapters || []);

  // Progresso individual de cada um dos 66 livros
  const booksProgress = BOOKS_META.map((book) => {
    let readChapters = 0;
    for (let c = 0; c < book.chapters; c++) {
      if (completedSet.has(chapterKey(book.index, c))) {
        readChapters++;
      }
    }
    let percentage = 0;
    if (readChapters === book.chapters) {
      percentage = 100;
    } else if (readChapters > 0) {
      percentage = Math.min(99, Math.max(1, Math.round((readChapters / book.chapters) * 100)));
    }
    return {
      bookIndex: book.index,
      name: book.name,
      abbrev: book.abbrev,
      testament: book.testament,
      totalChapters: book.chapters,
      readChapters,
      percentage,
    };
  });

  // Totais VT, NT e Bíblia Completa
  let otRead = 0;
  let ntRead = 0;
  let remainingBibleWords = 0;
  let remainingScopeWords = 0;
  let scopeTotalChapters = TOTAL_BIBLE_CHAPTERS;
  let scopeReadChapters = 0;

  const scope = plan?.scope || 'all';
  if (scope === 'ot') scopeTotalChapters = TOTAL_OT_CHAPTERS;
  if (scope === 'nt') scopeTotalChapters = TOTAL_NT_CHAPTERS;

  for (const desc of ALL_BIBLE_DESCRIPTORS) {
    const isRead = completedSet.has(desc.key);
    const inScope =
      scope === 'all' ||
      (scope === 'ot' && desc.testament === 'OT') ||
      (scope === 'nt' && desc.testament === 'NT');

    if (isRead) {
      if (desc.testament === 'OT') otRead++;
      else ntRead++;
      if (inScope) scopeReadChapters++;
    } else {
      remainingBibleWords += desc.words;
      if (inScope) remainingScopeWords += desc.words;
    }
  }

  const totalRead = otRead + ntRead;
  const overallPercentage =
    totalRead === TOTAL_BIBLE_CHAPTERS
      ? 100
      : totalRead === 0
      ? 0
      : Math.min(99, Math.max(1, Math.round((totalRead / TOTAL_BIBLE_CHAPTERS) * 100)));

  const otPercentage =
    otRead === TOTAL_OT_CHAPTERS
      ? 100
      : otRead === 0
      ? 0
      : Math.min(99, Math.max(1, Math.round((otRead / TOTAL_OT_CHAPTERS) * 100)));

  const ntPercentage =
    ntRead === TOTAL_NT_CHAPTERS
      ? 100
      : ntRead === 0
      ? 0
      : Math.min(99, Math.max(1, Math.round((ntRead / TOTAL_NT_CHAPTERS) * 100)));

  const scopePercentage =
    scopeReadChapters === scopeTotalChapters
      ? 100
      : scopeReadChapters === 0
      ? 0
      : Math.min(99, Math.max(1, Math.round((scopeReadChapters / scopeTotalChapters) * 100)));

  // Previsão de término da Bíblia toda
  const remainingBibleMinutes = remainingBibleWords / wpm;
  const bibleDaysRemaining =
    remainingBibleWords === 0 ? 0 : Math.max(1, Math.ceil(remainingBibleMinutes / minutesPerDay));
  const bibleDates = formatEstimateDates(bibleDaysRemaining);

  // Previsão de término do plano atual (se diferente da Bíblia toda)
  const remainingScopeMinutes = remainingScopeWords / wpm;
  const scopeDaysRemaining =
    remainingScopeWords === 0 ? 0 : Math.max(1, Math.ceil(remainingScopeMinutes / minutesPerDay));
  const scopeDates = formatEstimateDates(scopeDaysRemaining);

  return {
    booksProgress,
    otBooks: booksProgress.filter((b) => b.testament === 'OT'),
    ntBooks: booksProgress.filter((b) => b.testament === 'NT'),
    otRead,
    otTotal: TOTAL_OT_CHAPTERS,
    otPercentage,
    ntRead,
    ntTotal: TOTAL_NT_CHAPTERS,
    ntPercentage,
    totalRead,
    totalChapters: TOTAL_BIBLE_CHAPTERS,
    overallPercentage,
    scope,
    scopeReadChapters,
    scopeTotalChapters,
    scopePercentage,
    bibleEstimate: {
      daysRemaining: bibleDaysRemaining,
      remainingMinutes: Math.round(remainingBibleMinutes),
      timeSpanLabel: formatDaysSpan(bibleDaysRemaining),
      estimatedDateShort: bibleDates.short,
      estimatedDateFull: bibleDates.full,
    },
    scopeEstimate: {
      daysRemaining: scopeDaysRemaining,
      remainingMinutes: Math.round(remainingScopeMinutes),
      timeSpanLabel: formatDaysSpan(scopeDaysRemaining),
      estimatedDateShort: scopeDates.short,
      estimatedDateFull: scopeDates.full,
    },
  };
}

// Cache em memória para os JSONs das versões bíblicas
const bibleVersionCache = new Map();

export async function loadBibleVersion(versionId = 'almeida') {
  const version = BIBLE_VERSIONS[versionId] || BIBLE_VERSIONS.almeida;
  if (bibleVersionCache.has(version.id)) {
    return bibleVersionCache.get(version.id);
  }

  const res = await fetch(version.file);
  if (!res.ok) {
    throw new Error(`Não foi possível carregar a versão ${version.label}`);
  }
  const data = await res.json();
  bibleVersionCache.set(version.id, data);
  return data;
}
