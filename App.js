import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Star,
  X,
  Check,
  User,
  LogOut,
  AlertCircle
} from 'lucide-react';

import { getChapterData } from './src/services/supabase';
import {
  NARRATED_AUDIO_URI,
  NARRATED_AUDIO_DURATION,
  NARRATED_ALIGNMENT
} from './src/data/narratedAudio';
import {
  signInUser,
  signUpUser,
  signOutUser,
  getCurrentUser,
  onAuthStateChange
} from './src/services/auth';
import { purchasePremiumSubscription } from './src/services/subscriptions';

const CHAPTERS = ['Gênesis 1', 'Gênesis 2'];
const VERSIONS = ['NVI', 'ACF', 'ARA', 'NTLH'];
const FONT_SIZES = [
  { label: 'Pequeno', class: 'text-base leading-relaxed' },
  { label: 'Médio', class: 'text-lg sm:text-xl leading-loose' },
  { label: 'Grande', class: 'text-xl sm:text-2xl leading-loose' },
];
const SPEEDS = [1, 1.25, 1.5, 2];

// Fallback inicial para exibição instantânea
const FALLBACK_CHAPTERS = {
  'Gênesis 1': [
    { number: 1, text: 'No princípio criou Deus os céus e a terra.' },
    { number: 2, text: 'Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.' },
    { number: 3, text: 'Disse Deus: "Haja luz", e houve luz.' },
    { number: 4, text: 'Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.' },
    { number: 5, text: 'Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia.' },
  ],
  'Gênesis 2': [
    { number: 1, text: 'Assim foram concluídos os céus e a terra, e tudo o que neles há.' },
    { number: 2, text: 'No sétimo dia Deus já havia concluído a obra que realizara, e nesse dia descansou.' },
    { number: 3, text: 'Abençoou Deus o sétimo dia e o santificou, porque nele descansou de toda a obra que realizara na criação.' },
  ],
};

export default function App() {
  // Estados de navegação e leitura
  const [selectedChapter, setSelectedChapter] = useState('Gênesis 1');
  const [selectedVersion, setSelectedVersion] = useState('NVI');
  const [fontSizeIndex, setFontSizeIndex] = useState(1);
  const [activeVerse, setActiveVerse] = useState(null);

  // Estados de dados do Supabase
  const [verses, setVerses] = useState(FALLBACK_CHAPTERS['Gênesis 1']);
  const [alignment, setAlignment] = useState(NARRATED_ALIGNMENT);

  // Estados de modais/menus
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const [showVersionMenu, setShowVersionMenu] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'login' | 'pro' | null

  // Estados de autenticação Supabase
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authFeedback, setAuthFeedback] = useState(null);

  // Estados do player de áudio
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(NARRATED_AUDIO_DURATION);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);

  // Referência do objeto HTML5 Audio para Web
  const audioRef = useRef(null);

  // Inicialização de áudio e autenticação
  useEffect(() => {
    // Inicializar áudio HTML5 nativo
    const audio = new Audio();
    audio.src = NARRATED_AUDIO_URI;
    audio.preload = 'auto';

    audio.ontimeupdate = () => {
      const pos = audio.currentTime;
      setCurrentTime(pos);

      // Calcular palavra ativa via alinhamento temporal
      if (alignment && alignment.length > 0 && pos > 0) {
        let found = -1;
        for (let i = 0; i < alignment.length; i++) {
          const item = alignment[i];
          const nextItem = alignment[i + 1];
          const end = nextItem ? nextItem.startTime : (item.endTime + 0.4);
          if (pos >= item.startTime && pos < end) {
            found = i;
            break;
          }
        }
        setActiveWordIndex(found);
      } else {
        setActiveWordIndex(-1);
      }
    };

    audio.onloadedmetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      setActiveWordIndex(-1);
    };

    audioRef.current = audio;

    // Checar usuário autenticado no Supabase
    getCurrentUser().then((u) => setUser(u));
    const { data: authSub } = onAuthStateChange((u) => setUser(u));

    // Carregar dados de Gênesis 1 do Supabase
    getChapterData(1, 1).then((data) => {
      if (data?.verses && data.verses.length > 0) {
        const formatted = data.verses.map((v) => ({
          number: v.verse_number,
          text: v.verse_text,
        }));
        setVerses(formatted);
      }
      if (data?.chapter?.alignment_json && data.chapter.alignment_json.length >= 70) {
        setAlignment(data.chapter.alignment_json);
      }
    });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (authSub?.subscription?.unsubscribe) {
        authSub.subscription.unsubscribe();
      }
    };
  }, []);

  // Troca de capítulo
  const handleSelectChapter = async (chap) => {
    setSelectedChapter(chap);
    setShowChapterMenu(false);
    setCurrentTime(0);
    setActiveWordIndex(-1);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }

    if (chap === 'Gênesis 1') {
      const data = await getChapterData(1, 1);
      if (data?.verses && data.verses.length > 0) {
        setVerses(data.verses.map(v => ({ number: v.verse_number, text: v.verse_text })));
      } else {
        setVerses(FALLBACK_CHAPTERS['Gênesis 1']);
      }
    } else {
      setVerses(FALLBACK_CHAPTERS[chap] || []);
    }
  };

  // Play / Pause
  const togglePlayPause = async () => {
    if (!audioRef.current) return;
    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (e) {
      console.error('Erro ao tocar áudio:', e);
    }
  };

  // Pular tempo
  const skipTime = (amount) => {
    if (!audioRef.current) return;
    const newTime = Math.min(Math.max(0, audioRef.current.currentTime + amount), duration);
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Mudar velocidade
  const cycleSpeed = () => {
    const nextIdx = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(nextIdx);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEEDS[nextIdx];
    }
  };

  // Tamanho da fonte
  const cycleFontSize = () => {
    setFontSizeIndex((prev) => (prev + 1) % FONT_SIZES.length);
  };

  // Formatar tempo (00:00)
  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '00:00';
    const mins = Math.floor(secs / 60).toString().padStart(2, '0');
    const remSecs = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${mins}:${remSecs}`;
  };

  // Ações de Login e Cadastro
  const handleAuthSubmit = async (e) => {
    if (e) e.preventDefault();
    setAuthFeedback(null);

    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthFeedback({ type: 'error', message: 'Preencha e-mail e senha.' });
      return;
    }

    if (authMode === 'signup' && !authName.trim()) {
      setAuthFeedback({ type: 'error', message: 'Informe seu nome completo.' });
      return;
    }

    setAuthLoading(true);

    if (authMode === 'login') {
      const { data, error } = await signInUser(authEmail, authPassword);
      setAuthLoading(false);
      if (error) {
        setAuthFeedback({ type: 'error', message: error.includes('Invalid') ? 'E-mail ou senha incorretos.' : error });
      } else {
        setUser(data?.user);
        setAuthFeedback({ type: 'success', message: 'Login realizado com sucesso!' });
        setTimeout(() => setActiveModal(null), 600);
      }
    } else {
      const { data, error } = await signUpUser(authEmail, authPassword, authName);
      setAuthLoading(false);
      if (error) {
        setAuthFeedback({ type: 'error', message: error });
      } else {
        if (data?.session) {
          setUser(data.user);
          setAuthFeedback({ type: 'success', message: 'Conta criada com sucesso!' });
          setTimeout(() => setActiveModal(null), 800);
        } else {
          setAuthFeedback({ type: 'success', message: 'Conta criada! Você já pode entrar.' });
          setAuthMode('login');
        }
      }
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    setUser(null);
  };

  // Mapear palavras para destaque dinâmico com índice contínuo
  let globalWordCounter = 0;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-slate-900 flex flex-col justify-between pb-32 selection:bg-blue-100">
      {/* Cabeçalho Superior */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between">
        {/* Esquerda: Seletor de Capítulo e Versão */}
        <div className="flex items-center gap-2.5 relative">
          <button
            onClick={() => {
              setShowChapterMenu(!showChapterMenu);
              setShowVersionMenu(false);
            }}
            className="flex items-center gap-1.5 text-lg sm:text-xl font-bold text-slate-900 hover:text-slate-700 transition cursor-pointer"
          >
            <span>{selectedChapter}</span>
            <ChevronDown className="w-4 h-4 text-slate-500" />
          </button>

          {/* Dropdown de Capítulos */}
          {showChapterMenu && (
            <div className="absolute top-10 left-0 w-48 bg-white rounded-2xl shadow-lg border border-slate-100 py-2 z-30">
              {CHAPTERS.map((chapter) => (
                <button
                  key={chapter}
                  onClick={() => handleSelectChapter(chapter)}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50 flex items-center justify-between text-slate-700 font-medium"
                >
                  <span>{chapter}</span>
                  {selectedChapter === chapter && <Check className="w-4 h-4 text-blue-600" />}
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
              className="px-2.5 py-1 rounded-md bg-slate-200/80 hover:bg-slate-200 text-slate-600 text-xs font-semibold tracking-wide transition cursor-pointer"
            >
              {selectedVersion}
            </button>

            {showVersionMenu && (
              <div className="absolute top-9 left-0 w-28 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-30">
                {VERSIONS.map((ver) => (
                  <button
                    key={ver}
                    onClick={() => {
                      setSelectedVersion(ver);
                      setShowVersionMenu(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span>{ver}</span>
                    {selectedVersion === ver && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Direita: Tamanho de Fonte, Entrar/Perfil e PRO */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={cycleFontSize}
            title={`Tamanho da fonte: ${FONT_SIZES[fontSizeIndex].label}`}
            className="w-9 h-9 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            aA
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 max-w-[100px] truncate">
                {user.user_metadata?.full_name?.split(' ')[0] || user.email?.split('@')[0]}
              </span>
              <button
                onClick={handleLogout}
                title="Sair da conta"
                className="p-2 rounded-full bg-white shadow-sm border border-slate-100 text-slate-500 hover:text-red-600 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthMode('login');
                setAuthFeedback(null);
                setActiveModal('login');
              }}
              className="px-4 py-1.5 rounded-full bg-white shadow-sm border border-slate-100 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              Entrar
            </button>
          )}

          <button
            onClick={() => setActiveModal('pro')}
            className="px-3.5 py-1.5 rounded-full bg-amber-100/90 hover:bg-amber-200/80 text-amber-800 text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>PRO</span>
          </button>
        </div>
      </header>

      {/* Card Central de Leitura com Sincronismo Dinâmico por Palavra */}
      <main className="w-full max-w-3xl mx-auto px-4 mt-4 sm:mt-6 flex-1">
        <article className="bg-white rounded-3xl shadow-sm border border-slate-100/90 px-6 py-8 sm:px-14 sm:py-12">
          <div className="space-y-6">
            {verses.map((verse) => {
              const isSelected = activeVerse === verse.number;
              const words = verse.text.split(/\s+/).filter(Boolean);

              return (
                <div
                  key={verse.number}
                  onClick={() => setActiveVerse(isSelected ? null : verse.number)}
                  className={`flex items-start gap-4 sm:gap-6 p-2 -mx-2 rounded-xl transition cursor-pointer ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <span className="text-xs font-sans font-bold text-teal-700/70 pt-1.5 select-none min-w-[1.25rem] text-right">
                    {verse.number}
                  </span>
                  <p className={`font-serif text-slate-800 ${FONT_SIZES[fontSizeIndex].class}`}>
                    {words.map((w, wIdx) => {
                      const currentWordGlobalIdx = globalWordCounter++;
                      const isWordActive = activeWordIndex === currentWordGlobalIdx;

                      return (
                        <span
                          key={`w-${verse.number}-${wIdx}`}
                          className={`rounded px-0.5 transition-colors duration-150 ${
                            isWordActive
                              ? 'bg-amber-200/90 text-slate-950 font-bold shadow-xs'
                              : ''
                          }`}
                        >
                          {w}{' '}
                        </span>
                      );
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        </article>
      </main>

      {/* Player de Áudio Flutuante Inferior */}
      <footer className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[92%] max-w-2xl z-20">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-100 px-5 sm:px-7 py-3.5 flex items-center justify-between">
          {/* Tempo Atual / Total */}
          <div className="text-xs font-medium tabular-nums min-w-[82px]">
            <span className="text-slate-900 font-semibold">{formatTime(currentTime)}</span>
            <span className="text-slate-400"> / {formatTime(duration)}</span>
          </div>

          {/* Controles Centrais */}
          <div className="flex items-center gap-5 sm:gap-7">
            <button
              onClick={() => skipTime(-10)}
              aria-label="Voltar 10 segundos"
              className="relative flex items-center justify-center text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span className="text-[9px] font-bold ml-0.5">10</span>
            </button>

            <button
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              className="w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-md shadow-blue-600/20 transition cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white" />
              ) : (
                <Play className="w-5 h-5 fill-white ml-0.5" />
              )}
            </button>

            <button
              onClick={() => skipTime(10)}
              aria-label="Avançar 10 segundos"
              className="relative flex items-center justify-center text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              <span className="text-[9px] font-bold mr-0.5">10</span>
              <RotateCw className="w-5 h-5" />
            </button>
          </div>

          {/* Velocidade de Reprodução */}
          <div className="min-w-[82px] flex justify-end">
            <button
              onClick={cycleSpeed}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              {SPEEDS[speedIndex]} x
            </button>
          </div>
        </div>
      </footer>

      {/* Modal de Login e Cadastro Real com Supabase */}
      {activeModal === 'login' && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Abas Entrar / Cadastrar */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthFeedback(null);
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                  authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                ENTRAR
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthFeedback(null);
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                  authMode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                CADASTRAR
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {authMode === 'login' ? 'Entrar no SimpleDo' : 'Criar Conta no SimpleDo'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {authMode === 'login'
                    ? 'Acesse seu progresso e preferências de leitura.'
                    : 'Cadastre-se gratuitamente para salvar seu progresso.'}
                </p>
              </div>

              {authFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                    authFeedback.type === 'error'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-green-50 text-green-700 border border-green-200'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authFeedback.message}</span>
                </div>
              )}

              {authMode === 'signup' && (
                <input
                  type="text"
                  placeholder="Nome completo"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
                />
              )}

              <input
                type="email"
                placeholder="seu@email.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
              />

              <input
                type="password"
                placeholder="Senha (mínimo 6 caracteres)"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
              />

              <button
                onClick={handleAuthSubmit}
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {authLoading ? 'Carregando...' : authMode === 'login' ? 'Continuar' : 'Criar Conta'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal PRO */}
      {activeModal === 'pro' && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>SIMPLEDO PRO</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Desbloqueie recursos avançados</h2>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Áudio narrado em alta qualidade offline</li>
                <li>• Comparação paralela de traduções</li>
                <li>• Notas e marcações ilimitadas</li>
                <li>• Acesso ilimitado a todos os 66 livros</li>
              </ul>
              <button
                onClick={async () => {
                  await purchasePremiumSubscription();
                  setActiveModal(null);
                }}
                className="w-full py-2.5 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 transition shadow-md shadow-amber-500/20"
              >
                Assinar PRO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
