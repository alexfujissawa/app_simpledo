import React from 'react';
import {
  Clock,
  BookOpen,
  BarChart3,
  Plus,
  Settings,
  Crown,
} from 'lucide-react';
import LighthouseLogo from './LighthouseLogo';

export default function NavigationBar({
  currentView,
  onNavigate,
  onOpenNewPlan,
  onOpenSettings,
  onOpenPricing,
  trialStatus,
}) {
  const navItems = [
    { id: 'today', label: 'Ritmo', icon: Clock },
    { id: 'reader', label: 'Ler', icon: BookOpen },
    { id: 'progress', label: 'Progresso', icon: BarChart3 },
  ];

  return (
    <>
      {/* Barra Superior Desktop & Tablet */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Marca SimpleDo (volta para Landing se clicar) */}
          <button
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 text-left hover:opacity-80 transition cursor-pointer"
          >
            <LighthouseLogo className="w-7 h-7" color="#8C7355" />
            <span className="font-bold text-lg tracking-tight text-stone-900">
              SimpleDo
            </span>
          </button>

          {/* Abas Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-white/80 p-1 rounded-full border border-stone-200/80">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'bg-[#8C7355] text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Ações à direita */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenNewPlan}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-[#8C7355] text-xs font-semibold text-stone-700 hover:text-[#8C7355] transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Plano</span>
            </button>

            <button
              onClick={onOpenPricing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5EBE1] border border-[#E8DCCF] text-[#8C7355] hover:bg-[#EDE0D0] text-xs font-bold transition cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{trialStatus?.isPremium ? trialStatus.label : trialStatus?.label || 'Assinar'}</span>
            </button>

            <button
              onClick={onOpenSettings}
              aria-label="Configurações"
              className="hidden md:flex w-8 h-8 rounded-full bg-white border border-stone-200 items-center justify-center text-stone-600 hover:border-[#8C7355] hover:text-[#8C7355] transition cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Navigation Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-stone-200/90 px-2 py-1.5">
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                  active ? 'text-[#8C7355] font-bold' : 'text-stone-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px]">{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={onOpenSettings}
            className="py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-stone-500 hover:text-stone-900 transition cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span className="text-[10px]">Ajustes</span>
          </button>
        </div>
      </nav>
    </>
  );
}
