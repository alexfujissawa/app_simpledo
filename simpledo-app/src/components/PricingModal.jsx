import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  Crown,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  RefreshCw,
  LogOut,
  Mail,
  Lock,
} from 'lucide-react';
import { PRICING_PLANS, TRIAL_DAYS, formatCurrencyYen } from '../config/pricing';
import { getAccessToken } from '../services/supabase';

export default function PricingModal({
  isOpen,
  onClose,
  trialStatus,
  isLocked = false,
  user = null,
  onRequireAuth,
  onVerifyPayment,
  onLogout,
  onOpenLegal,
}) {
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [loadingPlanId, setLoadingPlanId] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedFeedback(null);
      setLoadingPlanId(null);
      setVerifying(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChoosePlan = async (plan) => {
    if (!user) {
      onClose?.();
      onRequireAuth?.();
      return;
    }

    setLoadingPlanId(plan.id);
    setSelectedFeedback(null);

    let targetUrl = plan.checkoutUrl;

    try {
      const token = await getAccessToken();
      if (token) {
        const res = await fetch('/api/create-checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ planId: plan.id }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.url) {
            targetUrl = data.url;
          }
        }
      }
    } catch {
      // Fallback para o link oficial da Square caso o endpoint não responda (ex.: dev local)
    } finally {
      setLoadingPlanId(null);
    }

    if (targetUrl && targetUrl.trim()) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setSelectedFeedback({
        type: 'info',
        message: `Checkout aberto em nova aba. Após concluir o pagamento com o e-mail ${user.email}, clique em "Já paguei · Verificar assinatura" abaixo.`,
      });
      return;
    }

    setSelectedFeedback({
      type: 'error',
      message: `Link de pagamento para o plano ${plan.name} (${formatCurrencyYen(
        plan.price,
        plan.currency
      )}) ainda não configurado.`,
    });
  };

  const handleVerifyClick = async () => {
    if (!onVerifyPayment) return;
    setVerifying(true);
    setSelectedFeedback(null);

    try {
      const result = await onVerifyPayment();
      if (result?.isPremium) {
        setSelectedFeedback({
          type: 'success',
          message: `Assinatura confirmada (${result.label || 'Ativa'})! Seu acesso foi liberado.`,
        });
      } else {
        setSelectedFeedback({
          type: 'info',
          message: `Pagamento ainda não confirmado pelo servidor. Aguarde alguns segundos após finalizar na Square e tente novamente (confira se usou o e-mail ${user?.email || 'da sua conta'}).`,
        });
      }
    } catch {
      setSelectedFeedback({
        type: 'error',
        message: 'Não foi possível verificar sua assinatura agora. Tente novamente em instantes.',
      });
    } finally {
      setVerifying(false);
    }
  };

  const headline = isLocked
    ? 'Seu período de 7 dias grátis terminou'
    : 'Escolha seu plano para continuar no ritmo';

  const subtitle = isLocked
    ? 'Seu progresso e planos continuam salvos com segurança na sua conta. Escolha um plano para desbloquear o acesso imediato.'
    : trialStatus?.isPremium
    ? `Status atual: ${trialStatus.label}`
    : user && trialStatus?.daysRemaining > 0
    ? `Você ainda tem ${trialStatus.daysRemaining} dias grátis no seu período de teste.`
    : user
    ? 'Seu período de teste de 7 dias terminou. Garanta acesso completo abaixo.'
    : `Experimente ${TRIAL_DAYS} dias grátis criando sua conta ou garanta seu plano abaixo.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl border border-stone-200 w-full max-w-3xl my-auto overflow-hidden">
        {/* Topo */}
        <div className="px-6 py-5 bg-white border-b border-stone-200/80 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5EBE1] text-[#8C7355] text-[11px] font-bold mb-2">
              {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5" />}
              <span>
                {isLocked
                  ? 'Acesso bloqueado · Escolha um plano'
                  : `SimpleDo Premium · ${TRIAL_DAYS} dias grátis`}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900">{headline}</h2>
            <p className="text-xs text-stone-500 mt-1">{subtitle}</p>
          </div>
          {!isLocked && (
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6">
          {/* Banner da conta logada */}
          <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-white border border-stone-200/90 text-xs text-stone-600 flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#8C7355] shrink-0" />
            {user?.email ? (
              <span>
                Conta: <strong className="text-stone-900">{user.email}</strong> — use este mesmo
                e-mail no checkout Square para ativação automática.
              </span>
            ) : (
              <span>
                Entre ou crie sua conta gratuita antes de assinar para vincular o plano ao seu
                perfil.
              </span>
            )}
          </div>

          {selectedFeedback && (
            <div
              className={`mb-5 p-3.5 rounded-2xl border text-xs flex items-start gap-2 ${
                selectedFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : selectedFeedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-[#F5EBE1]/80 border-[#E8DCCF] text-stone-800'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#8C7355]" />
              <span>{selectedFeedback.message}</span>
            </div>
          )}

          {/* Grid dos 2 planos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {PRICING_PLANS.map((plan) => {
              const isLifetime = plan.popular;
              const isBusy = loadingPlanId === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-5 flex flex-col justify-between transition relative ${
                    isLifetime
                      ? 'bg-white border-2 border-[#8C7355] shadow-lg shadow-[#8C7355]/15'
                      : 'bg-white border border-stone-200 shadow-xs'
                  }`}
                >
                  {(plan.badge || plan.savingsBadge) && (
                    <span
                      className={`absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${
                        isLifetime
                          ? 'bg-[#8C7355] text-white'
                          : 'bg-[#F5EBE1] text-[#8C7355] border border-[#E8DCCF]'
                      }`}
                    >
                      {plan.badge || plan.savingsBadge}
                    </span>
                  )}

                  <div>
                    <h3 className="font-bold text-base text-stone-900">{plan.name}</h3>
                    <p className="text-[11px] text-stone-500 mt-0.5 min-h-[30px]">
                      {plan.subtitle}
                    </p>

                    <div className="mt-4 pb-4 border-b border-stone-100">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-stone-900">
                          {formatCurrencyYen(plan.price, plan.currency)}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">
                          {plan.period}
                        </span>
                      </div>
                      {plan.monthlyEquivalent && (
                        <p className="text-[11px] font-semibold text-[#8C7355] mt-1">
                          Equivalente a {plan.monthlyEquivalent}
                        </p>
                      )}
                    </div>

                    <ul className="mt-4 space-y-2.5 mb-6">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-stone-700">
                          <Check className="w-3.5 h-3.5 text-[#8C7355] shrink-0 mt-0.5 stroke-[2.5]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleChoosePlan(plan)}
                    disabled={isBusy}
                    className={`w-full py-3 px-4 rounded-full text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60 ${
                      isLifetime
                        ? 'bg-[#8C7355] hover:bg-[#785E3B] text-white shadow-md shadow-[#8C7355]/25'
                        : 'bg-stone-900 hover:bg-black text-white'
                    }`}
                  >
                    <span>
                      {isBusy
                        ? 'Abrindo checkout...'
                        : !user
                        ? `Criar conta e assinar ${plan.name}`
                        : `Assinar ${plan.name}`}
                    </span>
                    {!isBusy && plan.checkoutUrl && <ExternalLink className="w-3 h-3" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Ações pós-pagamento e troca de conta */}
          {user && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {!trialStatus?.isPremium && onVerifyPayment && (
                <button
                  type="button"
                  onClick={handleVerifyClick}
                  disabled={verifying}
                  className="px-4 py-2 rounded-full bg-white border border-stone-300 hover:border-[#8C7355] text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#8C7355] ${verifying ? 'animate-spin' : ''}`} />
                  <span>{verifying ? 'Verificando...' : 'Já paguei · Verificar assinatura'}</span>
                </button>
              )}

              {isLocked && onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 rounded-full bg-white border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Trocar de conta / Sair</span>
                </button>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-stone-500">
            <ShieldCheck className="w-4 h-4 text-[#8C7355]" />
            <span>Garantia incondicional de 7 dias · Acesso imediato após confirmação</span>
          </div>

          <div className="mt-3 pt-3 border-t border-stone-200/80 text-center space-y-1 text-[10px] text-stone-400">
            <p>
              Preços em ienes com imposto incluso (税込) · Cancele antes da renovação via{' '}
              <a href="mailto:alex@solbotz.com.br" className="underline hover:text-[#8C7355]">
                alex@solbotz.com.br
              </a>
            </p>
            {onOpenLegal && (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-stone-500 font-medium">
                <button
                  type="button"
                  onClick={() => onOpenLegal('tokushoho')}
                  className="hover:text-[#8C7355] underline cursor-pointer"
                >
                  特定商取引法に基づく表記
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[#8C7355] underline cursor-pointer"
                >
                  Termos de Uso
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[#8C7355] underline cursor-pointer"
                >
                  Política de Privacidade
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
