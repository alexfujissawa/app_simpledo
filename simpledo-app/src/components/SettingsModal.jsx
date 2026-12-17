import React from 'react';
import {
  X,
  Gauge,
  BookOpen,
  FolderOpen,
  Trash2,
  Crown,
  User,
  Check,
  Plus,
} from 'lucide-react';
import {
  READING_SPEEDS,
  BIBLE_VERSIONS,
  calculateTodayReading,
  calculateProgressStats,
  formatMinutesDisplay,
} from '../data/bibleEngine';

export default function SettingsModal({
  isOpen,
  onClose,
  activePlan,
  savedPlans = [],
  speedId,
  onChangeSpeed,
  bibleVersion,
  onChangeBibleVersion,
  onSwitchToSavedPlan,
  onDeleteSavedPlan,
  onOpenNewPlan,
  onOpenPricing,
  onOpenAuth,
  trialStatus,
  user,
}) {
  if (!isOpen) return null;

  const currentMinutes = activePlan?.minutesPerDay || 20;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/55 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl border border-stone-200 w-full max-w-lg my-auto overflow-hidden">
        {/* Topo */}
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-stone-900">Configurações &amp; Planos</h2>
            <p className="text-[11px] text-stone-500">
              Ajuste sua velocidade de leitura, versão bíblica e planos salvos
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* 1. Velocidade de Leitura: Lento, Médio, Rápido */}
          <section>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 mb-2.5">
              <Gauge className="w-3.5 h-3.5 text-[#8C7355]" />
              <span>Velocidade de leitura (cálculo dos minutos)</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {Object.values(READING_SPEEDS).map((sp) => {
                const selected = speedId === sp.id;
                const preview = activePlan
                  ? calculateTodayReading(activePlan, sp.id)
                  : null;
                return (
                  <button
                    key={sp.id}
                    onClick={() => onChangeSpeed(sp.id)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer relative ${
                      selected
                        ? 'bg-white border-[#8C7355] ring-1 ring-[#8C7355] shadow-xs'
                        : 'bg-white/70 border-stone-200 hover:bg-white'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#8C7355] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <p className="text-xs font-bold text-stone-900">{sp.label}</p>
                    <p className="text-[10px] text-stone-500 mt-0.5">{sp.wpm} pal/min</p>
                    {preview && !preview.isFinished && (
                      <p className="text-[10px] font-semibold text-[#8C7355] mt-1.5">
                        {formatMinutesDisplay(currentMinutes)} ≈ {preview.chapters.length}{' '}
                        {preview.chapters.length === 1 ? 'cap' : 'caps'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-stone-500 mt-2">
              {READING_SPEEDS[speedId]?.desc}. Mudar este nível recalcula automaticamente quantos capítulos entram na sua meta diária e o tempo restante em Progresso.
            </p>
          </section>

          {/* 2. Versão da Bíblia */}
          <section>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 mb-2.5">
              <BookOpen className="w-3.5 h-3.5 text-[#8C7355]" />
              <span>Versão da Bíblia em Português</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {Object.values(BIBLE_VERSIONS).map((ver) => {
                const selected = bibleVersion === ver.id;
                return (
                  <button
                    key={ver.id}
                    onClick={() => onChangeBibleVersion(ver.id)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      selected
                        ? 'bg-white border-[#8C7355] ring-1 ring-[#8C7355] shadow-xs'
                        : 'bg-white/70 border-stone-200 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-stone-900">{ver.label}</p>
                    <p className="text-[10px] text-stone-500 mt-0.5">{ver.fullName}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Planos Salvos */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600">
                <FolderOpen className="w-3.5 h-3.5 text-[#8C7355]" />
                <span>Meus Planos Salvos ({savedPlans.length})</span>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenNewPlan();
                }}
                className="text-xs font-bold text-[#8C7355] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo plano</span>
              </button>
            </div>

            {savedPlans.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white border border-stone-200/80 text-xs text-stone-500">
                Nenhum plano arquivado ainda. Quando clicar em <strong>Novo plano</strong> e escolher salvar o plano atual com um nome, ele aparecerá aqui.
              </div>
            ) : (
              <div className="space-y-2">
                {savedPlans.map((sp) => {
                  const isCurrent = activePlan?.id === sp.id;
                  const spStats = calculateProgressStats(sp, speedId);
                  return (
                    <div
                      key={sp.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-[#F5EBE1]/60 border-[#8C7355]'
                          : 'bg-white border-stone-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-stone-900 truncate">
                            {sp.name}
                          </p>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full bg-[#8C7355] text-white text-[9px] font-bold">
                              Ativo
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {spStats.scopePercentage}% lido · {formatMinutesDisplay(sp.minutesPerDay)}/dia
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isCurrent && (
                          <button
                            onClick={() => {
                              onSwitchToSavedPlan(sp.id);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#8C7355] hover:bg-[#785E3B] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Abrir
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteSavedPlan(sp.id)}
                          title="Excluir plano salvo"
                          className="p-1.5 rounded-full text-stone-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Assinatura & Conta */}
          <section className="pt-2 border-t border-stone-200/80 space-y-2.5">
            <div className="p-4 rounded-2xl bg-white border border-stone-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-[#8C7355]" />
                  <span>Assinatura SimpleDo</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {trialStatus?.isPremium
                    ? trialStatus.label
                    : trialStatus?.isTrialExpired
                    ? 'Período de 7 dias encerrado · a partir de R$ 9,90/mês'
                    : `Teste de 7 dias (${trialStatus?.daysRemaining || 0}d restantes) · a partir de R$ 9,90/mês`}
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenPricing();
                }}
                className="px-3.5 py-2 rounded-full bg-[#8C7355] text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Ver planos
              </button>
            </div>

            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full py-2.5 px-4 rounded-2xl bg-white border border-stone-200 hover:border-stone-300 text-xs font-semibold text-stone-700 flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>{user ? `Conta conectada (${user.email})` : 'Entrar ou criar conta'}</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
