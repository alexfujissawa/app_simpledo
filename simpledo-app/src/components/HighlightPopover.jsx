import React from 'react';
import { Share2, Send, Undo2, Check } from 'lucide-react';

export const HIGHLIGHT_COLORS = [
  { id: 'amber', name: 'Amber', color: '#F59E0B', bgLight: '#FEF3C7', bgDark: 'rgba(245, 158, 11, 0.35)', border: '#F59E0B' },
  { id: 'sage', name: 'Sage', color: '#10B981', bgLight: '#D1FAE5', bgDark: 'rgba(16, 185, 129, 0.35)', border: '#10B981' },
  { id: 'sky', name: 'Sky', color: '#0EA5E9', bgLight: '#E0F2FE', bgDark: 'rgba(14, 165, 233, 0.35)', border: '#0EA5E9' },
  { id: 'rose', name: 'Rose', color: '#F43F5E', bgLight: '#FFE4E6', bgDark: 'rgba(244, 63, 94, 0.35)', border: '#F43F5E' },
  { id: 'lavender', name: 'Lavender', color: '#8B5CF6', bgLight: '#EDE9FE', bgDark: 'rgba(139, 92, 246, 0.35)', border: '#8B5CF6' },
];

export default function HighlightPopover({
  verseTitle = 'Gênesis 1:1',
  verseText = '',
  currentColor = null,
  onSelectColor,
  onClearColor,
  dark = false,
  className = ''
}) {
  const handleShareWhatsApp = () => {
    const textToShare = `"${verseText}" — ${verseTitle} (Bíblia SimpleDo)`;
    const url = `https://wa.me/?text=${encodeURIComponent(textToShare)}`;
    window.open(url, '_blank');
  };

  const handleCopy = () => {
    const textToShare = `"${verseText}" — ${verseTitle} (Bíblia SimpleDo)`;
    navigator.clipboard?.writeText(textToShare);
    alert('Versículo copiado com sucesso!');
  };

  return (
    <div
      className={`rounded-2xl shadow-xl border p-3 flex flex-col gap-2.5 transition-all backdrop-blur-md select-none ${
        dark
          ? 'bg-[#1C1C1E]/95 border-zinc-700/80 text-zinc-100 shadow-black/80'
          : 'bg-white/95 border-stone-200/90 text-stone-900 shadow-stone-900/15'
      } ${className}`}
    >
      {/* Título do versículo */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className={`font-semibold tracking-wide ${dark ? 'text-zinc-300' : 'text-stone-600'}`}>
          {verseTitle}
        </span>
        <button
          onClick={onClearColor}
          title="Remover destaque"
          className={`p-1 rounded-full transition ${
            dark ? 'text-zinc-400 hover:bg-zinc-800' : 'text-stone-400 hover:bg-stone-100'
          }`}
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Círculos da paleta de cores */}
      <div className="flex items-center justify-between gap-1.5 px-0.5">
        {HIGHLIGHT_COLORS.map((c) => {
          const isSelected = currentColor === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onSelectColor(c.id)}
              title={c.name}
              style={{ backgroundColor: c.color }}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-sm cursor-pointer ${
                isSelected ? 'ring-2 ring-offset-2 ring-stone-900 dark:ring-offset-zinc-900 dark:ring-white scale-105' : ''
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
            </button>
          );
        })}
      </div>

      {/* Ações inferiores: Compartilhar, WhatsApp e Enviar */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100 dark:border-zinc-800">
        <button
          onClick={handleCopy}
          title="Copiar versículo"
          className={`p-1.5 rounded-full transition flex items-center justify-center cursor-pointer ${
            dark ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-stone-100 text-stone-600'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleShareWhatsApp}
          className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
            dark
              ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
              : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
          }`}
        >
          <span>WhatsApp</span>
        </button>

        <button
          onClick={handleShareWhatsApp}
          className="px-3.5 py-1 rounded-full text-xs font-semibold bg-stone-900 hover:bg-black text-white dark:bg-white dark:text-black flex items-center gap-1 shadow-sm transition cursor-pointer"
        >
          <Send className="w-3 h-3" />
          <span>Enviar</span>
        </button>
      </div>
    </div>
  );
}
