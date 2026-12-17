import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, AlertTriangle, FolderPlus } from 'lucide-react';
import { calculateProgressStats } from '../data/bibleEngine';

export default function NewPlanModal({
  isOpen,
  onClose,
  activePlan,
  speedId,
  onSaveCurrentAndStartNew,
  onDiscardCurrentAndStartNew,
}) {
  const [step, setStep] = useState('ask'); // 'ask' | 'name' | 'confirm-discard'
  const [planName, setPlanName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('ask');
      setPlanName(activePlan?.name || '');
      setError('');
    }
  }, [isOpen, activePlan]);

  if (!isOpen || !activePlan) return null;

  const stats = calculateProgressStats(activePlan, speedId);

  const handleConfirmSave = (e) => {
    e.preventDefault();
    if (!planName.trim()) {
      setError('Digite um nome para salvar o plano atual.');
      return;
    }
    onSaveCurrentAndStartNew(planName.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 backdrop-blur-sm">
      <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl border border-stone-200 w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F5EBE1] text-[#8C7355] flex items-center justify-center shrink-0">
            <FolderPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-stone-900">Novo plano de leitura</h3>
            <p className="text-xs text-stone-500">Você já possui um plano em andamento</p>
          </div>
        </div>

        {/* Resumo do plano atual */}
        <div className="bg-white rounded-2xl border border-stone-200/80 p-3.5 mb-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-stone-900 truncate">{activePlan.name}</span>
            <span className="text-[11px] font-bold text-[#8C7355] shrink-0">
              {stats.scopePercentage}% lido
            </span>
          </div>
          <p className="text-[11px] text-stone-500 mt-1">
            {stats.scopeReadChapters} de {stats.scopeTotalChapters} capítulos concluídos ·{' '}
            {activePlan.minutesPerDay} min/dia
          </p>
        </div>

        {step === 'ask' && (
          <div className="space-y-2.5">
            <p className="text-xs text-stone-700 font-medium mb-3">
              Deseja salvar o plano atual antes de criar um novo?
            </p>

            <button
              onClick={() => setStep('name')}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Sim, salvar plano atual e abrir outro</span>
            </button>

            <button
              onClick={() => setStep('confirm-discard')}
              className="w-full py-3 px-4 rounded-2xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Descartar plano atual</span>
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 text-xs font-semibold text-stone-500 hover:text-stone-800 transition cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        )}

        {step === 'name' && (
          <form onSubmit={handleConfirmSave} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                Nomeie seu plano atual para encontrá-lo depois:
              </label>
              <input
                type="text"
                autoFocus
                placeholder="Ex: Leitura Intercalada 2026"
                value={planName}
                onChange={(e) => {
                  setPlanName(e.target.value);
                  setError('');
                }}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
              />
              {error && <p className="text-[11px] text-red-600 mt-1 font-medium">{error}</p>}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep('ask')}
                className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-600 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Salvar e criar novo plano</span>
              </button>
            </div>
          </form>
        )}

        {step === 'confirm-discard' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold">Atenção: ação permanente</p>
                <p className="mt-0.5">
                  Se você descartar o plano atual, <strong>não terá mais como ver este plano</strong> nem recuperar o progresso salvo nele.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep('ask')}
                className="flex-1 py-2.5 px-4 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={onDiscardCurrentAndStartNew}
                className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Descartar mesmo assim
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
