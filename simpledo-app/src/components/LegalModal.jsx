import React, { useState, useEffect } from 'react';
import { X, Scale, ShieldCheck, FileText, Mail } from 'lucide-react';

const TABS = [
  { id: 'tokushoho', label: 'Aviso Legal · 特定商取引法', icon: Scale },
  { id: 'privacy', label: 'Privacidade · プライバシー', icon: ShieldCheck },
  { id: 'terms', label: 'Termos · 利用規約', icon: FileText },
];

const LANG_OPTIONS = [
  { id: 'both', label: 'PT + 日本語' },
  { id: 'pt', label: 'Português' },
  { id: 'ja', label: '日本語' },
];

function BilingualBlock({ lang, pt, ja }) {
  return (
    <div className="space-y-1.5">
      {(lang === 'both' || lang === 'pt') && (
        <div className="text-xs text-stone-700 leading-relaxed">{pt}</div>
      )}
      {(lang === 'both' || lang === 'ja') && (
        <div className="text-[11px] text-stone-500 leading-relaxed">{ja}</div>
      )}
    </div>
  );
}

const TOKUSHOHO_ROWS = [
  {
    jaLabel: '販売業者',
    ptLabel: 'Vendedor / Operador',
    pt: 'Alex Fujissawa (Pessoa Física / Empresário Individual — 個人事業主)',
    ja: 'Alex Fujissawa（個人事業主）',
  },
  {
    jaLabel: '屋号・サービス名',
    ptLabel: 'Nome Fantasia e Serviço',
    pt: 'Solbotz / SimpleDo',
    ja: 'Solbotz / SimpleDo',
  },
  {
    jaLabel: '運営統括責任者',
    ptLabel: 'Responsável pela Operação',
    pt: 'Alex Fujissawa',
    ja: 'Alex Fujissawa',
  },
  {
    jaLabel: '所在地',
    ptLabel: 'Endereço',
    pt: 'Divulgado sem demora mediante solicitação por e-mail (exceção legal para autônomo no Japão).',
    ja: 'ご請求があった場合、遅滞なく開示いたします。',
  },
  {
    jaLabel: '電話番号',
    ptLabel: 'Telefone',
    pt: 'Divulgado sem demora mediante solicitação por e-mail (atendimento prioritário por e-mail).',
    ja: 'ご請求があった場合、遅滞なく開示いたします。（お問い合わせは原則メールにて承ります）',
  },
  {
    jaLabel: 'メールアドレス',
    ptLabel: 'E-mail de Contato e Suporte',
    isEmail: true,
    pt: 'Atendimento em até 2 dias úteis.',
    ja: '通常2営業日以内に返信いたします。',
  },
  {
    jaLabel: '販売URL',
    ptLabel: 'URL do Serviço',
    pt: 'https://app-simpledo.vercel.app',
    ja: 'https://app-simpledo.vercel.app',
  },
  {
    jaLabel: '販売価格（税込）',
    ptLabel: 'Preços (Imposto Incluso · 税込)',
    pt: (
      <ul className="list-disc pl-4 space-y-0.5">
        <li>Teste grátis de 7 dias: R$ 0,00 (sem cobrança automática após o período)</li>
        <li>Plano Mensal: R$ 9,90/mês</li>
        <li>Plano Anual: R$ 69,90/ano</li>
      </ul>
    ),
    ja: (
      <ul className="list-disc pl-4 space-y-0.5">
        <li>7日間無料トライアル：R$ 0,00（終了後の自動課金なし）</li>
        <li>月額プラン：R$ 9,90 / 月</li>
        <li>年額プラン：R$ 69,90 / 年</li>
      </ul>
    ),
  },
  {
    jaLabel: '商品代金以外の必要料金',
    ptLabel: 'Taxas Adicionais',
    pt: 'Custos de conexão à internet e tráfego de dados móveis são de responsabilidade do usuário.',
    ja: 'インターネット接続料金・通信費等はお客様のご負担となります。',
  },
  {
    jaLabel: 'お支払い方法',
    ptLabel: 'Formas de Pagamento',
    pt: 'Cartão de crédito e meios disponibilizados via checkout seguro da Square.',
    ja: 'クレジットカード決済等（Square 決済リンク経由）',
  },
  {
    jaLabel: 'お支払い時期',
    ptLabel: 'Momento da Cobrança',
    pt: 'Cobrança imediata na conclusão da compra. Planos Mensal e Anual renovam automaticamente a cada ciclo até serem cancelados.',
    ja: '購入手続き完了時に即時決済されます。月額・年額プランは解約手続きが行われない限り各更新日に自動課金されます。',
  },
  {
    jaLabel: 'サービスの提供時期',
    ptLabel: 'Disponibilidade do Serviço',
    pt: 'Acesso digital imediato na conta após confirmação do pagamento pela Square.',
    ja: 'Square による決済確認後、直ちにご利用いただけます。',
  },
  {
    jaLabel: '解約・キャンセル',
    ptLabel: 'Cancelamento da Assinatura',
    pt: 'Solicite a qualquer momento antes da próxima data de renovação pelo e-mail alex@solbotz.com.br. Você mantém acesso até o fim do ciclo já pago, sem cobranças futuras.',
    ja: '次回更新日の前日までに alex@solbotz.com.br 宛てにメールにてご連絡ください。解約手続き後も、お支払い済みの契約期間終了まで引き続きご利用いただけます。',
  },
  {
    jaLabel: '返金・返品について',
    ptLabel: 'Política de Reembolso',
    pt: 'Por ser serviço digital, não há devolução física. Oferecemos garantia de reembolso integral em até 7 dias após a compra (solicite em alex@solbotz.com.br). Após 7 dias, não há reembolso proporcional, salvo defeito técnico comprovado ou exigência legal.',
    ja: 'デジタルサービスの性質上、原則として返品は承っておりませんが、初回購入日から7日以内のご申請に限り全額返金保証の対象となります（alex@solbotz.com.br までご連絡ください）。8日目以降の途中解約による日割り・月割りでの返金は行っておりません（システム上の重大な不具合や法令で定められた場合を除く）。',
  },
  {
    jaLabel: '動作環境',
    ptLabel: 'Requisitos do Sistema',
    pt: 'Navegadores modernos atualizados (Chrome, Safari, Edge, Firefox) e conexão estável com a internet.',
    ja: 'Chrome、Safari、Edge、Firefox 等の最新ブラウザおよび安定したインターネット環境。',
  },
];

const PRIVACY_SECTIONS = [
  {
    titlePt: '1. Controlador dos Dados (APPI · 個人情報保護法)',
    titleJa: '1. 個人情報取扱事業者',
    pt: 'Este aplicativo é operado por Alex Fujissawa (Solbotz / SimpleDo), em conformidade com a Lei de Proteção de Informações Pessoais do Japão (APPI). Contato: alex@solbotz.com.br.',
    ja: '本サービス（SimpleDo）は Alex Fujissawa（Solbotz）が運営し、日本の個人情報保護法（APPI）を遵守して個人情報を取り扱います。お問い合わせ先：alex@solbotz.com.br',
  },
  {
    titlePt: '2. Dados Coletados',
    titleJa: '2. 取得する情報',
    pt: 'Coletamos nome completo, endereço de e-mail, datas de criação da conta e status da assinatura, além dos seus planos de leitura, capítulos marcados e destaques bíblicos. Dados completos de cartão de crédito nunca são armazenados por nós — são processados exclusivamente pela Square.',
    ja: '氏名、メールアドレス、アカウント作成日時・契約ステータス、ならびに読書プラン・既読履歴・ハイライト等の利用データを取得します。クレジットカード番号等の決済情報は当社では保持せず、Square 株式会社が安全に処理します。',
  },
  {
    titlePt: '3. Finalidade de Uso',
    titleJa: '3. 利用目的',
    pt: 'Utilizamos seus dados para autenticar sua conta, controlar o período de teste de 7 dias, ativar e renovar planos pagos, sincronizar seu progresso entre aparelhos e responder solicitações de suporte, cancelamento ou reembolso.',
    ja: '本人認証、7日間無料トライアルの管理、有料プランの有効化・更新確認、端末間の読書データ同期、およびお問い合わせ・解約・返金対応のために利用します。',
  },
  {
    titlePt: '4. Compartilhamento e Provedores',
    titleJa: '4. 第三者提供および外部委託先',
    pt: 'Não vendemos nem compartilhamos seus dados pessoais para publicidade. Utilizamos infraestrutura de terceiros estritamente necessária para operar o app: Supabase (autenticação e banco de dados), Square (pagamentos) e Vercel (hospedagem).',
    ja: '広告目的での販売・第三者提供は行いません。サービス提供に必要な範囲で、Supabase（認証・データベース）、Square（決済処理）、Vercel（ホスティング）を利用しています。',
  },
  {
    titlePt: '5. Armazenamento Local e Preferências',
    titleJa: '5. ブラウザ保存領域（localStorage）の利用',
    pt: 'Utilizamos armazenamento local do navegador (localStorage) para guardar sua sessão e preferências de leitura (velocidade, versão bíblica, tamanho de fonte e tema claro/escuro), melhorando o desempenho e a experiência no aparelho.',
    ja: 'ログイン状態の維持および読書設定（速度、聖書訳、文字サイズ、配色テーマ等）の保存のため、ブラウザの localStorage を使用します。',
  },
  {
    titlePt: '6. Direitos do Usuário (Acesso, Correção e Exclusão)',
    titleJa: '6. 開示・訂正・削除等のご請求',
    pt: 'Nos termos da legislação japonesa (APPI), você pode solicitar divulgação, correção ou exclusão dos seus dados pessoais a qualquer momento enviando um e-mail para alex@solbotz.com.br.',
    ja: '個人情報保護法に基づき、ご自身の個人情報の開示・訂正・利用停止・削除をご希望の場合は、alex@solbotz.com.br までご連絡ください。本人確認のうえ速やかに対応いたします。',
  },
];

const TERMS_SECTIONS = [
  {
    titlePt: '1. Aceitação e Objeto',
    titleJa: '1. 適用および目的',
    pt: 'Estes Termos regulam o uso do aplicativo web SimpleDo, operado por Alex Fujissawa (Solbotz). Ao criar uma conta ou usar o serviço, você concorda com estes Termos e com a Política de Privacidade.',
    ja: '本規約は、Alex Fujissawa（Solbotz）が提供する Web アプリ「SimpleDo」の利用条件を定めるものです。アカウント登録または利用開始をもって本規約に同意したものとみなします。',
  },
  {
    titlePt: '2. Cadastro e Segurança da Conta',
    titleJa: '2. アカウント登録と管理',
    pt: 'O uso do SimpleDo requer cadastro com e-mail válido. Você é responsável por manter a confidencialidade da sua senha e por utilizar o mesmo e-mail da conta ao efetuar pagamentos na Square.',
    ja: '本サービスの利用には有効なメールアドレスでの登録が必要です。パスワードの管理はお客様ご自身の責任で行い、Square での決済時もアカウントと同一のメールアドレスをご使用ください。',
  },
  {
    titlePt: '3. Teste Grátis de 7 Dias e Planos Pagos',
    titleJa: '3. 7日間無料トライアルおよび有料プラン',
    pt: 'Cada conta recebe 7 dias gratuitos contados a partir do cadastro, sem cobrança automática ao término. Após o 7º dia, o acesso ao leitor e planos requer a contratação do Plano Mensal (R$ 9,90/mês) ou Anual (R$ 69,90/ano).',
    ja: '新規登録から7日間は無料で試用できます（終了後の自動課金はありません）。8日目以降に継続利用するには、月額プラン（R$ 9,90/月）または年額プラン（R$ 69,90/年）の契約が必要です。',
  },
  {
    titlePt: '4. Cancelamento e Reembolso',
    titleJa: '4. 解約および返金',
    pt: 'Planos Mensal e Anual podem ser cancelados a qualquer momento antes da renovação pelo e-mail alex@solbotz.com.br, mantendo acesso até o fim do período pago. Reembolsos integrais aplicam-se em até 7 dias da compra; após esse prazo não há reembolso proporcional, salvo falha técnica ou disposição legal.',
    ja: '月額・年額プランは次回更新日前日までに alex@solbotz.com.br へご連絡いただくことでいつでも解約でき、支払済み期間の終了まで利用可能です。購入後7日以内は全額返金保証の対象となりますが、8日目以降の途中解約による返金は原則行いません。',
  },
  {
    titlePt: '5. Condutas Proibidas',
    titleJa: '5. 禁止事項',
    pt: 'É proibido compartilhar contas em massa, tentar burlar autenticação ou bloqueio de assinatura, realizar engenharia reversa, sobrecarga automatizada ou usar o serviço para fins ilícitos.',
    ja: 'アカウントの不特定多数への共有、認証・課金制限の回避行為、リバースエンジニアリング、過度な自動アクセス、その他法令または公序良俗に反する行為を禁止します。',
  },
  {
    titlePt: '6. Propriedade Intelectual',
    titleJa: '6. 知的財産権',
    pt: 'A marca, interface e código do SimpleDo pertencem a Alex Fujissawa (Solbotz). Os textos bíblicos exibidos utilizam as traduções Almeida Corrigida Fiel e Bíblia Livre conforme suas respectivas licenças.',
    ja: 'SimpleDo の商標、UI、ソースコードに関する権利は Alex Fujissawa（Solbotz）に帰属します。掲載されている聖書本文（Almeida Corrigida Fiel / Bíblia Livre）は各原典のライセンスに基づき提供されています。',
  },
  {
    titlePt: '7. Isenção de Garantias e Limitação de Responsabilidade',
    titleJa: '7. 免責事項',
    pt: 'Buscamos manter o serviço disponível continuamente, mas não garantimos operação ininterrupta ou isenta de falhas técnicas de terceiros. Salvo dolo ou culpa grave do operador (nos termos da Lei do Contrato de Consumo do Japão — 消費者契約法), a responsabilidade limita-se ao valor efetivamente pago pelo usuário nos últimos 12 meses.',
    ja: '本サービスの安定稼働に努めますが、通信障害や外部サービスの停止等による中断がないことを保証するものではありません。運営者に故意または重過失がある場合を除き（消費者契約法に基づく場合を含む）、賠償責任は直近12か月間にお客様が支払った利用料金を上限とします。',
  },
  {
    titlePt: '8. Lei Aplicável e Contato',
    titleJa: '8. 準拠法およびお問い合わせ',
    pt: 'Estes Termos são regidos pelas leis do Japão. Dúvidas, notificações ou pedidos legais devem ser enviados para alex@solbotz.com.br.',
    ja: '本規約は日本法を準拠法とします。本サービスに関するお問い合わせは alex@solbotz.com.br までご連絡ください。',
  },
];

export default function LegalModal({ activeTab, onChangeTab, onClose }) {
  const [lang, setLang] = useState('both');

  useEffect(() => {
    if (!activeTab) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-stone-950/65 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Informações Legais e Regras do Japão"
    >
      <div
        className="bg-[#FAF8F5] rounded-3xl shadow-2xl border border-stone-200 w-full max-w-3xl my-auto overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-stone-200/80 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7355]">
                Transparência &amp; Conformidade · 日本国内向け表記
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-stone-900 mt-0.5">
                {activeTab === 'tokushoho'
                  ? '特定商取引法に基づく表記 · Aviso Legal (Japão)'
                  : activeTab === 'privacy'
                  ? 'プライバシーポリシー · Política de Privacidade (APPI)'
                  : '利用規約 · Termos de Uso'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Abas e seletor de idioma */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeTab?.(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-[#8C7355] text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex p-0.5 rounded-full bg-stone-100 border border-stone-200 text-[10px] font-semibold">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                    lang === opt.id
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Conteúdo rolável */}
        <div className="p-5 sm:p-6 max-h-[72vh] overflow-y-auto space-y-3">
          {activeTab === 'tokushoho' && (
            <div className="bg-white rounded-2xl border border-stone-200/90 divide-y divide-stone-100 overflow-hidden">
              {TOKUSHOHO_ROWS.map((row) => (
                <div
                  key={row.jaLabel}
                  className="p-3.5 sm:px-4 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4"
                >
                  <div className="sm:pr-2">
                    <p className="text-xs font-bold text-stone-900">{row.jaLabel}</p>
                    <p className="text-[11px] font-medium text-[#8C7355]">{row.ptLabel}</p>
                  </div>
                  <div className="sm:col-span-2">
                    {row.isEmail ? (
                      <div className="space-y-1">
                        <a
                          href="mailto:alex@solbotz.com.br"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C7355] hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>alex@solbotz.com.br</span>
                        </a>
                        <BilingualBlock lang={lang} pt={row.pt} ja={row.ja} />
                      </div>
                    ) : (
                      <BilingualBlock lang={lang} pt={row.pt} ja={row.ja} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-3">
              {PRIVACY_SECTIONS.map((sec) => (
                <section
                  key={sec.titlePt}
                  className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-1.5"
                >
                  <h3 className="text-xs font-bold text-stone-900">
                    {lang === 'ja'
                      ? sec.titleJa
                      : lang === 'pt'
                      ? sec.titlePt
                      : `${sec.titlePt} · ${sec.titleJa}`}
                  </h3>
                  <BilingualBlock lang={lang} pt={sec.pt} ja={sec.ja} />
                </section>
              ))}
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-3">
              {TERMS_SECTIONS.map((sec) => (
                <section
                  key={sec.titlePt}
                  className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-1.5"
                >
                  <h3 className="text-xs font-bold text-stone-900">
                    {lang === 'ja'
                      ? sec.titleJa
                      : lang === 'pt'
                      ? sec.titlePt
                      : `${sec.titlePt} · ${sec.titleJa}`}
                  </h3>
                  <BilingualBlock lang={lang} pt={sec.pt} ja={sec.ja} />
                </section>
              ))}
            </div>
          )}

          <p className="text-[11px] text-stone-400 text-center pt-1">
            Última atualização: Dezembro de 2026 · 制定・改定日：2026年12月
          </p>
        </div>
      </div>
    </div>
  );
}
