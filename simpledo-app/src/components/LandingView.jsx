import React, { useState, useEffect } from 'react';
import { Clock, BookOpen, Volume2, CheckCircle2, Sparkles, ArrowRight, User, Lock } from 'lucide-react';
import LighthouseLogo from './LighthouseLogo';
import LegalFooter from './LegalFooter';

const HIGHLIGHTS_PREVIEW = [
  {
    icon: Clock,
    title: 'Contador até 240 min',
    desc: 'Escolha de 5 a 240 minutos por dia e ajuste sua velocidade (Lento, Médio ou Rápido).',
  },
  {
    icon: BookOpen,
    title: 'Almeida & Bíblia Livre',
    desc: 'Os 66 livros completos com leitura Corrida ou Intercalada (Velho e Novo juntos).',
  },
  {
    icon: Volume2,
    title: 'Leitura com Áudio',
    desc: 'Botão Play em toda página para ouvir a Palavra em português onde estiver.',
  },
];

export default function LandingView({
  hasActivePlan,
  user,
  trialStatus,
  authLoading = false,
  profileLoading = false,
  isLocked = false,
  onStartFree,
  onContinueReading,
  onOpenPricing,
  onOpenAuth,
  onLogout,
  onOpenLegal,
}) {
  const [typedText, setTypedText] = useState('');
  const fullText = 'A Bíblia no seu ritmo.';
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      if (idx <= fullText.length) {
        setTypedText(fullText.slice(0, idx));
        idx++;
      } else {
        clearInterval(interval);
      }
    }, 65);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HIGHLIGHTS_PREVIEW.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const isBusy = authLoading || (Boolean(user) && profileLoading);

  const badgeText = !user
    ? '7 dias grátis para experimentar'
    : profileLoading
    ? 'Carregando sua conta...'
    : isLocked
    ? 'Teste encerrado'
    : trialStatus?.label || '7 dias grátis';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      {/* Topo discreto */}
      <header className="w-full max-w-4xl mx-auto px-5 pt-5 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5EBE1] border border-[#E8DCCF] text-[#8C7355] text-xs font-semibold">
          {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>{badgeText}</span>
        </div>

        <button
          onClick={onOpenAuth}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 px-3 py-1.5 rounded-full hover:bg-stone-200/60 transition cursor-pointer"
        >
          <User className="w-3.5 h-3.5" />
          <span>{user ? user.user_metadata?.full_name || 'Minha conta' : 'Já tenho conta · Entrar'}</span>
        </button>
      </header>

      {/* Bloco central */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-8">
        <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
          {/* Logo Farol */}
          <div className="mb-3 p-4 rounded-full bg-white/80 border border-stone-200/70 shadow-sm">
            <LighthouseLogo className="w-20 h-20" color="#8C7355" />
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-stone-900">
            SimpleDo
          </h1>

          {/* Selo 100% Português */}
          <div className="mt-4 px-5 py-2.5 rounded-2xl bg-white border border-[#8C7355]/50 shadow-sm shadow-[#8C7355]/10">
            <p className="text-xs font-semibold text-stone-800">Português (Brasil)</p>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Almeida Corrigida Fiel &amp; Bíblia Livre
            </p>
          </div>

          {/* Frase Typewriter */}
          <div className="mt-8 min-h-[48px] flex items-center justify-center">
            <p className="font-serif text-2xl sm:text-[26px] text-stone-800 font-medium">
              {typedText}
              <span className="inline-block w-0.5 h-6 bg-[#8C7355] ml-1 animate-pulse align-middle" />
            </p>
          </div>

          {/* Mini card rotativo de diferenciais */}
          <div className="mt-6 w-full bg-white/90 border border-stone-200/80 rounded-2xl p-4 shadow-xs text-left transition-all">
            {(() => {
              const Item = HIGHLIGHTS_PREVIEW[activeSlide];
              const Icon = Item.icon;
              return (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5EBE1] text-[#8C7355] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">{Item.title}</p>
                    <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">{Item.desc}</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Pontos do carrossel */}
          <div className="flex items-center gap-1.5 mt-4 mb-6">
            {HIGHLIGHTS_PREVIEW.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveSlide(i)}
                aria-label={`Destaque ${i + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === activeSlide ? 'w-6 bg-[#8C7355]' : 'w-1.5 bg-stone-300'
                }`}
              />
            ))}
          </div>

          {/* Botões principais */}
          <div className="w-full space-y-2.5">
            {isBusy ? (
              <button
                type="button"
                disabled
                className="w-full py-4 px-6 rounded-full bg-stone-300 text-stone-600 font-semibold text-sm tracking-wide cursor-wait"
              >
                Carregando sua conta...
              </button>
            ) : !user ? (
              <>
                <button
                  onClick={onStartFree}
                  className="w-full py-4 px-6 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white font-semibold text-sm tracking-wide shadow-md shadow-[#8C7355]/25 transition cursor-pointer active:scale-[0.99]"
                >
                  Começar 7 dias grátis
                </button>
                <p className="text-[11px] text-stone-500">
                  Cadastro gratuito em segundos · Sem cartão de crédito
                </p>
              </>
            ) : isLocked ? (
              <>
                <button
                  onClick={onOpenPricing}
                  className="w-full py-4 px-6 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white font-semibold text-sm tracking-wide shadow-md shadow-[#8C7355]/25 transition cursor-pointer active:scale-[0.99] flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Assinar para continuar lendo</span>
                </button>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="w-full py-2.5 px-6 rounded-full text-stone-500 hover:text-stone-800 text-xs font-semibold transition cursor-pointer"
                  >
                    Trocar de conta ou sair
                  </button>
                )}
              </>
            ) : hasActivePlan ? (
              <>
                <button
                  onClick={onContinueReading}
                  className="w-full py-4 px-6 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white font-semibold text-sm tracking-wide shadow-md shadow-[#8C7355]/25 transition cursor-pointer active:scale-[0.99] flex items-center justify-center gap-2"
                >
                  <span>Continuar minha leitura</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onStartFree}
                  className="w-full py-3 px-6 rounded-full bg-white border border-stone-200 hover:border-[#8C7355]/60 text-stone-700 font-semibold text-xs transition cursor-pointer"
                >
                  Criar novo plano de leitura
                </button>
              </>
            ) : (
              <button
                onClick={onStartFree}
                className="w-full py-4 px-6 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white font-semibold text-sm tracking-wide shadow-md shadow-[#8C7355]/25 transition cursor-pointer active:scale-[0.99]"
              >
                Criar meu plano de leitura
              </button>
            )}
          </div>

          {/* Linha de preços transparente e botão Ver planos */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-stone-500">
            <span>Mensal R$ 9,90</span>
            <span>·</span>
            <span className="font-semibold text-[#8C7355]">Anual R$ 69,90</span>
            <button
              onClick={onOpenPricing}
              className="underline font-semibold text-stone-700 hover:text-[#8C7355] ml-1 cursor-pointer"
            >
              Ver planos
            </button>
          </div>
        </div>
      </main>

      {/* Rodapé discreto + Regras Japão */}
      <footer className="max-w-4xl mx-auto w-full px-5 pb-6 pt-2 space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-stone-400">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#8C7355]" /> Progresso nos 66 livros
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#8C7355]" /> Progresso salvo na sua conta
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#8C7355]" /> Cancele quando quiser
          </span>
        </div>

        <LegalFooter onOpenLegal={onOpenLegal} compact />
      </footer>
    </div>
  );
}
