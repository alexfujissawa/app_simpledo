import React from 'react';

const LEGAL_LINKS = [
  { id: 'tokushoho', href: '/tokushoho', label: '特定商取引法に基づく表記 · Aviso Legal (JP)' },
  { id: 'privacy', href: '/privacy', label: 'プライバシーポリシー · Privacidade' },
  { id: 'terms', href: '/terms', label: '利用規約 · Termos de Uso' },
];

export default function LegalFooter({ onOpenLegal, compact = false, inApp = false, dark = false }) {
  const handleLinkClick = (e, tabId) => {
    e.preventDefault();
    onOpenLegal?.(tabId);
  };

  return (
    <div
      className={`w-full border-t text-center transition-colors ${
        dark
          ? 'bg-[#111113] border-zinc-800 text-zinc-400'
          : 'border-stone-200/80'
      } ${
        inApp
          ? 'px-4 pt-5 pb-36 md:pb-24'
          : compact
          ? 'pt-3 mt-1'
          : 'max-w-4xl mx-auto px-5 py-5'
      }`}
    >
      <div
        className={`max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-medium ${
          dark ? 'text-zinc-400' : 'text-stone-500'
        }`}
      >
        {LEGAL_LINKS.map((link) => (
          <a
            key={link.id}
            href={link.href}
            onClick={(e) => handleLinkClick(e, link.id)}
            className="hover:text-[#8C7355] hover:underline transition cursor-pointer"
          >
            {link.label}
          </a>
        ))}
      </div>

      <p
        className={`mt-1.5 text-[10px] leading-relaxed ${
          dark ? 'text-zinc-500' : 'text-stone-400'
        }`}
      >
        © 2026 SimpleDo · Solbotz (Alex Fujissawa) · Preços com imposto incluso (税込) ·{' '}
        <a
          href="mailto:alex@solbotz.com.br"
          className="hover:text-[#8C7355] underline underline-offset-2"
        >
          alex@solbotz.com.br
        </a>
      </p>
    </div>
  );
}
