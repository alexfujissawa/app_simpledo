// Configuração comercial e de preços do SimpleDo
// Link de pagamento oficial (Mercado Pago - BRL)

export const TRIAL_DAYS = 7;

export const PRICING_PLANS = [
  {
    id: 'monthly',
    name: 'Mensal',
    price: 9.9,
    currency: 'R$ ',
    period: '/mês',
    subtitle: 'Flexibilidade total, cancele quando quiser',
    features: [
      'Acesso completo às versões Almeida e Bíblia Livre',
      'Contador inteligente de 5 a 240 minutos/dia',
      'Áudio integrado em todos os 1.189 capítulos',
      'Progresso individual dos 66 livros e planos salvos',
    ],
    checkoutUrl: 'https://mpago.la/29jvJ3m',
  },
  {
    id: 'annual',
    name: 'Anual',
    price: 69.9,
    currency: 'R$ ',
    period: '/ano',
    monthlyEquivalent: 'R$ 5,83/mês',
    savingsBadge: 'Economize 41%',
    popular: true,
    badge: 'Melhor custo-benefício',
    subtitle: 'Ideal para completar a Bíblia no ano',
    features: [
      'Tudo do plano Mensal com 41% de economia',
      'Planos Corrido (Gênesis a Apocalipse) e Intercalado',
      'Velocidade de leitura Lento, Médio e Rápido',
      'Destaques coloridos e compartilhamento no WhatsApp',
    ],
    checkoutUrl: 'https://mpago.la/32e2iw6',
  },
];

export function formatCurrencyYen(amount, currency = 'R$ ') {
  return `${currency}${Number(amount).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
