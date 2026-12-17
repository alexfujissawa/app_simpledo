import { TRIAL_DAYS } from '../config/pricing.js';

const LEGACY_STORAGE_KEY = 'simpledo_v2_state';
const USER_STORAGE_PREFIX = 'simpledo_v3_user_';
const VALID_SPEEDS = new Set(['slow', 'medium', 'fast']);
const VALID_VERSIONS = new Set(['almeida', 'blivre']);

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `plan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getScopeLabel(scope, mode) {
  if (scope === 'ot') return 'Velho Testamento · Corrido';
  if (scope === 'nt') return 'Novo Testamento · Corrido';
  return mode === 'sequential'
    ? 'Bíblia Completa · Corrido'
    : 'Bíblia Completa · Intercalado';
}

export function createNewPlanObject({
  name = '',
  scope = 'all',
  mode = 'interleaved',
  minutesPerDay = 20,
  isSaved = false,
} = {}) {
  const effectiveMode = scope === 'all' ? mode : 'sequential';
  return {
    id: generateId(),
    name: name.trim() || getScopeLabel(scope, effectiveMode),
    scope,
    mode: effectiveMode,
    minutesPerDay: Math.max(5, Math.min(240, Number(minutesPerDay) || 20)),
    completedChapters: [],
    history: [],
    streak: 0,
    lastReadDate: null,
    totalMinutesRead: 0,
    isSaved,
    createdAt: new Date().toISOString(),
  };
}

export function getDefaultState() {
  return {
    activePlan: null,
    savedPlans: [],
    readingSpeed: 'medium', // 'slow' | 'medium' | 'fast'
    bibleVersion: 'almeida', // 'almeida' | 'blivre'
    fontSizeIndex: 1,
    darkMode: false,
    highlights: {}, // { 'bookIdx:chapIdx:verseNum': colorId }
  };
}

export function sanitizeReadingState(raw) {
  const defaults = getDefaultState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  return {
    activePlan:
      raw.activePlan && typeof raw.activePlan === 'object' && !Array.isArray(raw.activePlan)
        ? raw.activePlan
        : null,
    savedPlans: Array.isArray(raw.savedPlans) ? raw.savedPlans : [],
    readingSpeed: VALID_SPEEDS.has(raw.readingSpeed) ? raw.readingSpeed : defaults.readingSpeed,
    bibleVersion: VALID_VERSIONS.has(raw.bibleVersion) ? raw.bibleVersion : defaults.bibleVersion,
    fontSizeIndex:
      Number.isInteger(raw.fontSizeIndex) && raw.fontSizeIndex >= 0
        ? raw.fontSizeIndex
        : defaults.fontSizeIndex,
    darkMode: Boolean(raw.darkMode),
    highlights:
      raw.highlights && typeof raw.highlights === 'object' && !Array.isArray(raw.highlights)
        ? raw.highlights
        : {},
  };
}

export function hasReadingData(state) {
  if (!state) return false;
  return Boolean(
    state.activePlan ||
      (Array.isArray(state.savedPlans) && state.savedPlans.length > 0) ||
      (state.highlights && Object.keys(state.highlights).length > 0)
  );
}

export function loadUserReadingState(userId) {
  if (!userId || typeof localStorage === 'undefined') {
    return getDefaultState();
  }

  const userKey = `${USER_STORAGE_PREFIX}${userId}`;
  try {
    const rawUser = localStorage.getItem(userKey);
    if (rawUser) {
      return sanitizeReadingState(JSON.parse(rawUser));
    }

    // Migração única de estado legado apenas para leitura (ignora trialStartedAt e subscription)
    const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawLegacy) {
      const migrated = sanitizeReadingState(JSON.parse(rawLegacy));
      localStorage.setItem(userKey, JSON.stringify(migrated));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    }

    return getDefaultState();
  } catch {
    return getDefaultState();
  }
}

export function saveUserReadingState(userId, state) {
  if (!userId || typeof localStorage === 'undefined') return;
  try {
    const sanitized = sanitizeReadingState(state);
    localStorage.setItem(`${USER_STORAGE_PREFIX}${userId}`, JSON.stringify(sanitized));
  } catch (err) {
    console.warn('Erro ao salvar estado do usuário no navegador:', err);
  }
}

export function loadAppState() {
  if (typeof localStorage === 'undefined') return getDefaultState();
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return getDefaultState();
    return sanitizeReadingState(JSON.parse(raw));
  } catch {
    return getDefaultState();
  }
}

export function saveAppState(state) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(sanitizeReadingState(state)));
  } catch (err) {
    console.warn('Erro ao salvar no navegador:', err);
  }
}

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTrialStatus(profile, user) {
  if (!user) {
    return {
      isAuthenticated: false,
      isPremium: false,
      isTrialExpired: false,
      daysRemaining: TRIAL_DAYS,
      planId: null,
      expiresAt: null,
      label: `${TRIAL_DAYS} dias grátis`,
    };
  }

  const expiresAtRaw = profile?.subscription_expires_at || null;
  const expiresAtMs = expiresAtRaw ? new Date(expiresAtRaw).getTime() : null;
  const hasValidExpiration =
    expiresAtMs === null || (!Number.isNaN(expiresAtMs) && expiresAtMs > Date.now());

  if (profile?.subscription_status === 'premium' && hasValidExpiration) {
    const planLabelMap = {
      lifetime: 'Vitalício Ativo',
      annual: 'Anual Ativo',
      monthly: 'Mensal Ativo',
    };
    return {
      isAuthenticated: true,
      isPremium: true,
      isTrialExpired: false,
      daysRemaining: 0,
      planId: profile.plan_id || null,
      expiresAt: expiresAtRaw,
      label: planLabelMap[profile.plan_id] || 'Assinatura Ativa',
    };
  }

  const startRaw = profile?.trial_started_at || profile?.created_at || user?.created_at;
  const parsedStart = startRaw ? new Date(startRaw) : new Date();
  const startTime = Number.isNaN(parsedStart.getTime()) ? Date.now() : parsedStart.getTime();
  const diffMs = Math.max(0, Date.now() - startTime);
  const elapsedDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const daysRemaining = Math.max(0, TRIAL_DAYS - elapsedDays);

  return {
    isAuthenticated: true,
    isPremium: false,
    isTrialExpired: daysRemaining === 0,
    daysRemaining,
    planId: null,
    expiresAt: null,
    label: daysRemaining > 0 ? `${daysRemaining}d grátis` : 'Teste encerrado',
  };
}
