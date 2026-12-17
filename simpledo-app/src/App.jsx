import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import {
  getUser,
  supabase,
  signOut,
  fetchUserProfile,
  fetchCloudAppState,
  saveCloudAppState,
} from './services/supabase';
import {
  getDefaultState,
  sanitizeReadingState,
  hasReadingData,
  loadUserReadingState,
  saveUserReadingState,
  createNewPlanObject,
  getTodayDateString,
  getYesterdayDateString,
  getTrialStatus,
} from './services/storage';
import { calculateTodayReading, getChapterMinutes } from './data/bibleEngine';

import LandingView from './components/LandingView';
import NavigationBar from './components/NavigationBar';
import TodayView from './components/TodayView';
import ReaderView from './components/ReaderView';
import ProgressView from './components/ProgressView';
import PlanWizardModal from './components/PlanWizardModal';
import NewPlanModal from './components/NewPlanModal';
import SettingsModal from './components/SettingsModal';
import PricingModal from './components/PricingModal';
import AuthModal from './components/AuthModal';
import LegalModal from './components/LegalModal';
import LegalFooter from './components/LegalFooter';

const LEGAL_PATHS = {
  '/tokushoho': 'tokushoho',
  '/privacy': 'privacy',
  '/terms': 'terms',
};

function getLegalTabFromPath(pathname) {
  const normalized = String(pathname || '/').replace(/\/+$/, '') || '/';
  return LEGAL_PATHS[normalized] || null;
}

export default function App() {
  const [appState, setAppState] = useState(() => getDefaultState());
  const [currentView, setCurrentView] = useState('landing'); // 'landing' | 'today' | 'reader' | 'progress'
  const [manualChapter, setManualChapter] = useState(null); // { bookIndex, chapterIndex }

  // Auth & perfil no servidor
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [cloudLoaded, setCloudLoaded] = useState(false);

  // Modais e fluxo pós-login
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isNewPlanModalOpen, setIsNewPlanModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'signup'
  const [authPromptMessage, setAuthPromptMessage] = useState(null);
  const [pendingActionAfterAuth, setPendingActionAfterAuth] = useState(null); // 'start' | 'pricing' | null

  // Verificação pós-checkout Square
  const [pendingPaymentCheck, setPendingPaymentCheck] = useState(false);
  const [paymentBanner, setPaymentBanner] = useState(null); // { type: 'info' | 'success', message: string }
  const [legalTab, setLegalTab] = useState(() =>
    getLegalTabFromPath(window.location.pathname)
  );

  const userRef = useRef(user);
  userRef.current = user;
  const autoOpenedLockUserRef = useRef(null);

  // Detectar retorno pós-pagamento (?pagamento=sucesso) sem confiar em parâmetros de URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pagamento = params.get('pagamento');
    if (pagamento === 'sucesso') {
      setPendingPaymentCheck(true);
      setPaymentBanner({
        type: 'info',
        message: 'Verificando confirmação do pagamento na Square...',
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Sincronizar URLs legais (/tokushoho, /privacy, /terms) com botão Voltar/Avançar do navegador
  useEffect(() => {
    const onPopState = () => {
      setLegalTab(getLegalTabFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleOpenLegal = (tab) => {
    if (!tab) return;
    setLegalTab(tab);
    const targetPath = `/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const handleCloseLegal = () => {
    setLegalTab(null);
    if (getLegalTabFromPath(window.location.pathname)) {
      window.history.pushState({}, '', '/');
    }
  };

  // Listener Supabase Auth (obrigatório para iniciar trial e ler/gravar progresso)
  useEffect(() => {
    let active = true;
    getUser()
      .then((u) => {
        if (!active) return;
        setUser(u || null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setAuthLoading(false);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user || null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      if (authListener?.subscription?.unsubscribe) {
        authListener.subscription.unsubscribe();
      }
    };
  }, []);

  const userId = user?.id || null;

  // Carregar perfil (trial_started_at / assinatura) e estado de leitura da nuvem
  useEffect(() => {
    let cancelled = false;
    const activeUser = userRef.current;

    if (!userId || !activeUser) {
      autoOpenedLockUserRef.current = null;
      setProfile(null);
      setProfileLoading(false);
      setCloudLoaded(false);
      setAppState(getDefaultState());
      setCurrentView('landing');
      setManualChapter(null);
      setIsWizardOpen(false);
      setIsNewPlanModalOpen(false);
      setIsSettingsOpen(false);
      return;
    }

    setProfileLoading(true);
    setCloudLoaded(false);

    Promise.all([fetchUserProfile(activeUser), fetchCloudAppState(userId)])
      .then(([loadedProfile, cloudRaw]) => {
        if (cancelled) return;

        const localReading = loadUserReadingState(userId);
        const cloudReading = cloudRaw ? sanitizeReadingState(cloudRaw) : null;
        const cloudHasPlans = Boolean(
          cloudReading &&
            (cloudReading.activePlan ||
              (cloudReading.savedPlans && cloudReading.savedPlans.length > 0))
        );

        const chosenState = cloudHasPlans
          ? cloudReading
          : hasReadingData(localReading)
          ? localReading
          : cloudReading || localReading;

        setProfile(loadedProfile);
        setAppState(chosenState);
        saveUserReadingState(userId, chosenState);

        if (!cloudHasPlans && hasReadingData(chosenState)) {
          saveCloudAppState(userId, chosenState);
        }

        setProfileLoading(false);
        setCloudLoaded(true);
      })
      .catch((err) => {
        console.warn('Erro ao inicializar dados do usuário:', err);
        if (cancelled) return;
        const localReading = loadUserReadingState(userId);
        setProfile({
          id: userId,
          email: activeUser.email || null,
          subscription_status: 'free',
          plan_id: null,
          trial_started_at: activeUser.created_at || new Date().toISOString(),
          created_at: activeUser.created_at || new Date().toISOString(),
        });
        setAppState(localReading);
        setProfileLoading(false);
        setCloudLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const trialStatus = useMemo(
    () => getTrialStatus(profile, user),
    [profile, user]
  );

  const isLocked = Boolean(
    user && !profileLoading && trialStatus.isTrialExpired && !trialStatus.isPremium
  );

  const canAccessApp = Boolean(user && !authLoading && !profileLoading && !isLocked);

  // Abrir paywall automaticamente se usuário logado estiver com teste encerrado
  useEffect(() => {
    if (isLocked && userId) {
      if (currentView !== 'landing') {
        setCurrentView('landing');
      }
      if (autoOpenedLockUserRef.current !== userId && !isAuthOpen) {
        autoOpenedLockUserRef.current = userId;
        setIsPricingOpen(true);
      }
    }
  }, [isLocked, userId, currentView, isAuthOpen]);

  // Executar ação pendente assim que login/perfil/nuvem terminarem de carregar
  useEffect(() => {
    if (!user || profileLoading || !cloudLoaded || !pendingActionAfterAuth) return;

    const action = pendingActionAfterAuth;
    setPendingActionAfterAuth(null);

    if (isLocked) {
      setCurrentView('landing');
      setIsPricingOpen(true);
      return;
    }

    if (action === 'pricing') {
      setIsPricingOpen(true);
      return;
    }

    if (appState.activePlan) {
      setCurrentView('today');
    } else {
      setIsWizardOpen(true);
    }
  }, [user, profileLoading, cloudLoaded, pendingActionAfterAuth, isLocked, appState.activePlan]);

  // Polling pós-pagamento Square (?pagamento=sucesso)
  useEffect(() => {
    if (!pendingPaymentCheck || authLoading) return;

    if (!user) {
      setPendingPaymentCheck(false);
      setPaymentBanner({
        type: 'info',
        message: 'Faça login na sua conta para verificar e ativar sua assinatura.',
      });
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 6;

    const poll = async () => {
      while (!cancelled && attempts < maxAttempts) {
        attempts += 1;
        const freshProfile = await fetchUserProfile(user);
        if (cancelled) return;

        if (freshProfile) {
          setProfile(freshProfile);
          const freshStatus = getTrialStatus(freshProfile, user);
          if (freshStatus.isPremium) {
            setPendingPaymentCheck(false);
            setIsPricingOpen(false);
            setPaymentBanner({
              type: 'success',
              message: `Pagamento confirmado! Seu plano (${freshStatus.label}) está ativo.`,
            });
            return;
          }
        }

        if (attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 2500));
        }
      }

      if (!cancelled) {
        setPendingPaymentCheck(false);
        setPaymentBanner({
          type: 'info',
          message:
            'Aguardando confirmação da Square. Se você já concluiu o pagamento, clique em "Já paguei · Verificar assinatura".',
        });
      }
    };

    poll();
    return () => {
      cancelled = true;
    };
  }, [pendingPaymentCheck, authLoading, user]);

  // Persistência por usuário (localStorage sanitizado + nuvem Supabase com debounce)
  useEffect(() => {
    if (!userId || !cloudLoaded || isLocked) return;

    const sanitized = sanitizeReadingState(appState);
    saveUserReadingState(userId, sanitized);

    const timer = setTimeout(() => {
      saveCloudAppState(userId, sanitized);
    }, 800);

    return () => clearTimeout(timer);
  }, [appState, userId, cloudLoaded, isLocked]);

  // Helper para atualizar o activePlan e sincronizar caso ele já esteja em savedPlans
  const updateActivePlan = (updater) => {
    setAppState((prev) => {
      if (!prev.activePlan) return prev;
      const updatedPlan =
        typeof updater === 'function' ? updater(prev.activePlan) : { ...prev.activePlan, ...updater };

      const existsInSaved = prev.savedPlans.some((p) => p.id === updatedPlan.id);
      const nextSavedPlans = existsInSaved
        ? prev.savedPlans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p))
        : prev.savedPlans;

      return {
        ...prev,
        activePlan: updatedPlan,
        savedPlans: nextSavedPlans,
      };
    });
  };

  // Ação ao clicar "Começar 7 dias grátis" ou "Criar plano" na Landing
  const handleStartFromLanding = () => {
    if (authLoading || profileLoading) return;

    if (!user) {
      setPendingActionAfterAuth('start');
      setAuthModalMode('signup');
      setAuthPromptMessage(
        'Crie sua conta gratuita para começar seus 7 dias grátis e salvar seu progresso.'
      );
      setIsAuthOpen(true);
      return;
    }

    if (isLocked) {
      setIsPricingOpen(true);
      return;
    }

    if (appState.activePlan) {
      setIsNewPlanModalOpen(true);
    } else {
      setIsWizardOpen(true);
    }
  };

  const handleContinueReading = () => {
    if (authLoading || profileLoading) return;
    if (!user) {
      setPendingActionAfterAuth('start');
      setAuthModalMode('login');
      setAuthPromptMessage(null);
      setIsAuthOpen(true);
      return;
    }
    if (isLocked) {
      setIsPricingOpen(true);
      return;
    }
    if (!appState.activePlan) {
      setIsWizardOpen(true);
      return;
    }
    setCurrentView('today');
  };

  // Criar plano vindo do PlanWizardModal
  const handleCreatePlan = ({ name, scope, mode, minutesPerDay, speedId }) => {
    if (!canAccessApp) return;
    const newPlan = createNewPlanObject({
      name,
      scope,
      mode,
      minutesPerDay,
      isSaved: false,
    });

    setAppState((prev) => ({
      ...prev,
      activePlan: newPlan,
      readingSpeed: speedId || prev.readingSpeed,
    }));
    setIsWizardOpen(false);
    setManualChapter(null);
    setCurrentView('today');
  };

  // Salvar plano atual nomeado e abrir wizard para criar outro
  const handleSaveCurrentAndStartNew = (chosenName) => {
    setAppState((prev) => {
      if (!prev.activePlan) return prev;
      const savedCopy = {
        ...prev.activePlan,
        name: chosenName,
        isSaved: true,
      };
      const filtered = prev.savedPlans.filter((p) => p.id !== savedCopy.id);
      return {
        ...prev,
        activePlan: null,
        savedPlans: [savedCopy, ...filtered],
      };
    });
    setIsNewPlanModalOpen(false);
    setIsWizardOpen(true);
  };

  // Descartar plano atual permanentemente e abrir wizard para criar outro
  const handleDiscardCurrentAndStartNew = () => {
    setAppState((prev) => {
      const discardedId = prev.activePlan?.id;
      return {
        ...prev,
        activePlan: null,
        savedPlans: discardedId
          ? prev.savedPlans.filter((p) => p.id !== discardedId)
          : prev.savedPlans,
      };
    });
    setIsNewPlanModalOpen(false);
    setIsWizardOpen(true);
  };

  // Alterar minutos diários no slider (5 a 240 min)
  const handleChangeMinutes = (newMinutes) => {
    const clamped = Math.max(5, Math.min(240, Number(newMinutes) || 20));
    updateActivePlan({ minutesPerDay: clamped });
  };

  // Marcar leitura como LIDO (salva onde parou e o que leu, prepara próximo dia)
  const handleMarkAsRead = (chaptersToMark, readingTitle) => {
    const todayStr = getTodayDateString();
    const yesterdayStr = getYesterdayDateString();

    const existingCompleted = new Set(appState.activePlan?.completedChapters || []);
    const newlyMarkedChapters = chaptersToMark.filter((c) => !existingCompleted.has(c.key));

    if (newlyMarkedChapters.length === 0) {
      const nextReading = calculateTodayReading(appState.activePlan, appState.readingSpeed);
      return {
        markedTitle: readingTitle,
        chaptersMarked: 0,
        nextTitle: nextReading?.isFinished ? 'Plano Concluído!' : nextReading?.title || '',
      };
    }

    const minutesJustRead = newlyMarkedChapters.reduce(
      (acc, ch) => acc + getChapterMinutes(ch.bookIndex, ch.chapterIndex, appState.readingSpeed),
      0
    );

    newlyMarkedChapters.forEach((c) => existingCompleted.add(c.key));
    const nextCompletedArray = Array.from(existingCompleted);

    // Calcular streak
    const lastDate = appState.activePlan?.lastReadDate;
    let nextStreak = appState.activePlan?.streak || 0;
    if (lastDate !== todayStr) {
      nextStreak = lastDate === yesterdayStr ? nextStreak + 1 : 1;
    } else if (nextStreak === 0) {
      nextStreak = 1;
    }

    const historyEntry = {
      timestamp: new Date().toISOString(),
      readingTitle,
      chaptersCount: newlyMarkedChapters.length,
      minutes: minutesJustRead,
      chapterKeys: newlyMarkedChapters.map((c) => c.key),
    };

    const nextPlanPreview = {
      ...appState.activePlan,
      completedChapters: nextCompletedArray,
      streak: nextStreak,
      lastReadDate: todayStr,
      totalMinutesRead: (appState.activePlan?.totalMinutesRead || 0) + minutesJustRead,
      history: [historyEntry, ...(appState.activePlan?.history || [])],
    };

    updateActivePlan(nextPlanPreview);

    const nextReading = calculateTodayReading(nextPlanPreview, appState.readingSpeed);

    return {
      markedTitle: readingTitle,
      chaptersMarked: newlyMarkedChapters.length,
      nextTitle: nextReading?.isFinished ? 'Plano Concluído!' : nextReading?.title || '',
    };
  };

  // Alternar LIDO de um capítulo individual
  const handleToggleChapterRead = (chap) => {
    if (!appState.activePlan || !chap) return;
    const todayStr = getTodayDateString();
    const yesterdayStr = getYesterdayDateString();
    const existingCompleted = new Set(appState.activePlan.completedChapters || []);
    const chapMinutes = getChapterMinutes(chap.bookIndex, chap.chapterIndex, appState.readingSpeed);

    if (existingCompleted.has(chap.key)) {
      existingCompleted.delete(chap.key);
      updateActivePlan({
        ...appState.activePlan,
        completedChapters: Array.from(existingCompleted),
        totalMinutesRead: Math.max(0, (appState.activePlan.totalMinutesRead || 0) - chapMinutes),
      });
    } else {
      existingCompleted.add(chap.key);
      const lastDate = appState.activePlan.lastReadDate;
      let nextStreak = appState.activePlan.streak || 0;
      if (lastDate !== todayStr) {
        nextStreak = lastDate === yesterdayStr ? nextStreak + 1 : 1;
      } else if (nextStreak === 0) {
        nextStreak = 1;
      }

      const historyEntry = {
        timestamp: new Date().toISOString(),
        readingTitle: `${chap.bookName} ${chap.chapterNumber}`,
        chaptersCount: 1,
        minutes: chapMinutes,
        chapterKeys: [chap.key],
      };

      updateActivePlan({
        ...appState.activePlan,
        completedChapters: Array.from(existingCompleted),
        streak: nextStreak,
        lastReadDate: todayStr,
        totalMinutesRead: (appState.activePlan.totalMinutesRead || 0) + chapMinutes,
        history: [historyEntry, ...(appState.activePlan.history || [])],
      });
    }
  };

  // Abrir botão "Novo plano"
  const handleOpenNewPlan = () => {
    if (!canAccessApp) return;
    if (appState.activePlan) {
      setIsNewPlanModalOpen(true);
    } else {
      setIsWizardOpen(true);
    }
  };

  // Trocar para um plano salvo anteriormente
  const handleSwitchToSavedPlan = (planId) => {
    const target = appState.savedPlans.find((p) => p.id === planId);
    if (!target) return;

    setAppState((prev) => {
      let nextSaved = prev.savedPlans;
      if (
        prev.activePlan &&
        prev.activePlan.id !== target.id &&
        !prev.savedPlans.some((p) => p.id === prev.activePlan.id) &&
        (prev.activePlan.completedChapters?.length || 0) > 0
      ) {
        nextSaved = [{ ...prev.activePlan, isSaved: true }, ...prev.savedPlans];
      }
      return {
        ...prev,
        activePlan: target,
        savedPlans: nextSaved,
      };
    });
    setManualChapter(null);
    setCurrentView('today');
  };

  const handleDeleteSavedPlan = (planId) => {
    setAppState((prev) => ({
      ...prev,
      savedPlans: prev.savedPlans.filter((p) => p.id !== planId),
    }));
  };

  const handleSetHighlight = (vKey, colorId) => {
    setAppState((prev) => ({
      ...prev,
      highlights: { ...prev.highlights, [vKey]: colorId },
    }));
  };

  const handleClearHighlight = (vKey) => {
    setAppState((prev) => {
      const next = { ...prev.highlights };
      delete next[vKey];
      return { ...prev, highlights: next };
    });
  };

  const handleNavigate = (view) => {
    if (view !== 'landing') {
      if (authLoading || profileLoading) return;
      if (!user) {
        setPendingActionAfterAuth('start');
        setAuthModalMode('signup');
        setAuthPromptMessage(
          'Crie sua conta gratuita para acessar seus planos e a leitura bíblica.'
        );
        setIsAuthOpen(true);
        return;
      }
      if (isLocked) {
        setCurrentView('landing');
        setIsPricingOpen(true);
        return;
      }
      if (!appState.activePlan) {
        setIsWizardOpen(true);
        return;
      }
    }
    if (view !== 'reader') {
      setManualChapter(null);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyPayment = async () => {
    if (!user) return { isPremium: false };
    const freshProfile = await fetchUserProfile(user);
    if (freshProfile) {
      setProfile(freshProfile);
      const freshStatus = getTrialStatus(freshProfile, user);
      if (freshStatus.isPremium) {
        setIsPricingOpen(false);
        setPaymentBanner({
          type: 'success',
          message: `Pagamento confirmado! Seu plano (${freshStatus.label}) está ativo.`,
        });
        return { isPremium: true, label: freshStatus.label };
      }
    }
    return { isPremium: false };
  };

  const handleLogout = async () => {
    await signOut();
    autoOpenedLockUserRef.current = null;
    setUser(null);
    setProfile(null);
    setCloudLoaded(false);
    setAppState(getDefaultState());
    setCurrentView('landing');
    setManualChapter(null);
    setIsWizardOpen(false);
    setIsNewPlanModalOpen(false);
    setIsSettingsOpen(false);
    setIsPricingOpen(false);
    setIsAuthOpen(false);
    setPendingActionAfterAuth(null);
  };

  const readTodayDone = appState.activePlan?.lastReadDate === getTodayDateString();
  const effectiveView = canAccessApp ? currentView : 'landing';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#FAF8F5] text-stone-900 selection:bg-[#8C7355]/20">
      {paymentBanner && (
        <div
          className={`${
            paymentBanner.type === 'success' ? 'bg-emerald-600' : 'bg-[#8C7355]'
          } text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3`}
        >
          <div className="max-w-6xl mx-auto flex items-center gap-2">
            {paymentBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0" />
            )}
            <span>{paymentBanner.message}</span>
          </div>
          <button
            onClick={() => setPaymentBanner(null)}
            aria-label="Fechar aviso"
            className="p-1 rounded-full hover:bg-black/15 transition cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {canAccessApp && effectiveView !== 'landing' && (
        <NavigationBar
          currentView={effectiveView}
          onNavigate={handleNavigate}
          onOpenNewPlan={handleOpenNewPlan}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenPricing={() => setIsPricingOpen(true)}
          trialStatus={trialStatus}
        />
      )}

      {effectiveView === 'landing' && (
        <LandingView
          hasActivePlan={Boolean(appState.activePlan)}
          user={user}
          trialStatus={trialStatus}
          authLoading={authLoading}
          profileLoading={profileLoading}
          isLocked={isLocked}
          onStartFree={handleStartFromLanding}
          onContinueReading={handleContinueReading}
          onOpenPricing={() => setIsPricingOpen(true)}
          onOpenAuth={() => {
            setAuthModalMode('login');
            setAuthPromptMessage(null);
            setIsAuthOpen(true);
          }}
          onLogout={handleLogout}
          onOpenLegal={handleOpenLegal}
        />
      )}

      {canAccessApp && effectiveView === 'today' && appState.activePlan && (
        <TodayView
          plan={appState.activePlan}
          speedId={appState.readingSpeed}
          bibleVersion={appState.bibleVersion}
          savedPlansCount={appState.savedPlans.length}
          readTodayDone={readTodayDone}
          onChangeMinutes={handleChangeMinutes}
          onOpenReader={() => {
            setManualChapter(null);
            setCurrentView('reader');
          }}
          onOpenNewPlan={handleOpenNewPlan}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenAuth={() => {
            setAuthModalMode('login');
            setAuthPromptMessage(null);
            setIsAuthOpen(true);
          }}
          onOpenProgress={() => setCurrentView('progress')}
          user={user}
        />
      )}

      {canAccessApp && effectiveView === 'reader' && appState.activePlan && (
        <ReaderView
          plan={appState.activePlan}
          speedId={appState.readingSpeed}
          bibleVersion={appState.bibleVersion}
          onChangeBibleVersion={(ver) =>
            setAppState((prev) => ({ ...prev, bibleVersion: ver }))
          }
          darkMode={appState.darkMode}
          onToggleDarkMode={() =>
            setAppState((prev) => ({ ...prev, darkMode: !prev.darkMode }))
          }
          fontSizeIndex={appState.fontSizeIndex}
          onCycleFontSize={() =>
            setAppState((prev) => ({
              ...prev,
              fontSizeIndex: (prev.fontSizeIndex + 1) % 4,
            }))
          }
          highlights={appState.highlights}
          onSetHighlight={handleSetHighlight}
          onClearHighlight={handleClearHighlight}
          manualChapter={manualChapter}
          onClearManualChapter={() => setManualChapter(null)}
          onMarkAsRead={handleMarkAsRead}
          onToggleChapterRead={handleToggleChapterRead}
          onNavigate={handleNavigate}
        />
      )}

      {canAccessApp && effectiveView === 'progress' && appState.activePlan && (
        <ProgressView
          plan={appState.activePlan}
          speedId={appState.readingSpeed}
          onOpenChapter={(bookIndex, chapterIndex) => {
            setManualChapter({ bookIndex, chapterIndex });
            setCurrentView('reader');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {/* Modais protegidos por autenticação e trial/assinatura ativa */}
      {canAccessApp && (
        <>
          <PlanWizardModal
            isOpen={isWizardOpen}
            onClose={() => setIsWizardOpen(false)}
            onCreatePlan={handleCreatePlan}
            initialSpeed={appState.readingSpeed}
            canCancel={true}
          />

          <NewPlanModal
            isOpen={isNewPlanModalOpen}
            onClose={() => setIsNewPlanModalOpen(false)}
            activePlan={appState.activePlan}
            speedId={appState.readingSpeed}
            onSaveCurrentAndStartNew={handleSaveCurrentAndStartNew}
            onDiscardCurrentAndStartNew={handleDiscardCurrentAndStartNew}
          />

          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            activePlan={appState.activePlan}
            savedPlans={appState.savedPlans}
            speedId={appState.readingSpeed}
            onChangeSpeed={(sp) => setAppState((prev) => ({ ...prev, readingSpeed: sp }))}
            bibleVersion={appState.bibleVersion}
            onChangeBibleVersion={(ver) =>
              setAppState((prev) => ({ ...prev, bibleVersion: ver }))
            }
            onSwitchToSavedPlan={handleSwitchToSavedPlan}
            onDeleteSavedPlan={handleDeleteSavedPlan}
            onOpenNewPlan={handleOpenNewPlan}
            onOpenPricing={() => setIsPricingOpen(true)}
            onOpenAuth={() => {
              setAuthModalMode('login');
              setAuthPromptMessage(null);
              setIsAuthOpen(true);
            }}
            trialStatus={trialStatus}
            user={user}
          />
        </>
      )}

      <PricingModal
        isOpen={isPricingOpen || (isLocked && currentView !== 'landing')}
        onClose={() => {
          if (!isLocked) setIsPricingOpen(false);
        }}
        trialStatus={trialStatus}
        isLocked={isLocked}
        user={user}
        onRequireAuth={() => {
          setPendingActionAfterAuth('pricing');
          setAuthModalMode('signup');
          setAuthPromptMessage(
            'Crie sua conta ou faça login antes de assinar para vincular seu plano.'
          );
          setIsAuthOpen(true);
        }}
        onVerifyPayment={handleVerifyPayment}
        onLogout={handleLogout}
        onOpenLegal={handleOpenLegal}
      />

      {canAccessApp && effectiveView !== 'landing' && (
        <LegalFooter
          onOpenLegal={handleOpenLegal}
          inApp
          dark={effectiveView === 'reader' && appState.darkMode}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onUserChange={setUser}
        trialStatus={trialStatus}
        onOpenPricing={() => setIsPricingOpen(true)}
        initialMode={authModalMode}
        promptMessage={authPromptMessage}
        onLogout={handleLogout}
      />

      <LegalModal
        activeTab={legalTab}
        onChangeTab={handleOpenLegal}
        onClose={handleCloseLegal}
      />
    </div>
  );
}
