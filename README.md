# App Bíblia - SimpleDo

Aplicação Expo (React Native + Web PWA) com sincronização em tempo real de áudio narrado e texto bíblico (Word-Level Audio Sync), motor de busca binária O(log n), integração com Supabase e arquitetura de monetização (RevenueCat + Stripe).

---

## 📁 Estrutura do Projeto

```
app_simpledo/
├── assets/                       # Ícones e splash screen
├── automation/                   # Módulo 2: Automação TTS Google Cloud
│   ├── generate_audio.js         # Script com extração de Timepoints por palavra
│   ├── package.json
│   └── .env.example
├── database/                     # Módulo 1: Banco de Dados Supabase (PostgreSQL)
│   ├── schema.sql                # Schemas de tabelas, RLS, triggers e índices
│   └── seed_data.sql             # Dados de teste (Gênesis 1 completo + alinhamento)
├── src/
│   ├── components/
│   │   ├── AudioPlayerBar.js     # Player com Play/Pause, busca e controle de velocidade
│   │   ├── ChapterReader.js      # Leitor com destaque dinâmico por palavra (#FDE047)
│   │   ├── Header.js             # Cabeçalho com versão e botão de assinatura
│   │   └── PremiumModal.js       # Modal de conversão de planos e benefícios
│   ├── data/
│   │   └── mockBibleData.js      # Dados locais offline / fallback imediato
│   ├── hooks/
│   │   └── useDynamicHighlighter.js # Motor do Marcador Dinâmico (Busca Binária)
│   └── services/
│       ├── supabase.js           # Conector Supabase com fallback gracioso
│       └── subscriptions.js      # Gestão de assinaturas (RevenueCat + Stripe)
├── App.js                        # Ponto de entrada do aplicativo
├── app.json                      # Configuração Expo (Android & Web)
├── package.json
└── .env.example                  # Variáveis de ambiente
```

---

## 🚀 Como Executar

### 1. Iniciar no Navegador (Web PWA)
```bash
npm run web
```

### 2. Iniciar no Android (Emulador ou Dispositivo Físico)
```bash
npm run android
```

### 3. Iniciar Metro Bundler Geral
```bash
npm start
```

---

## 🗄️ Banco de Dados (Supabase)
1. Crie um projeto no Supabase.
2. Execute o conteúdo de [`database/schema.sql`](file:///c:/Users/alexf/Downloads/app_simpledo/database/schema.sql) no SQL Editor do Supabase.
3. Execute [`database/seed_data.sql`](file:///c:/Users/alexf/Downloads/app_simpledo/database/seed_data.sql) para popular Gênesis 1 e os alinhamentos de áudio.
4. Crie um bucket no Supabase Storage com o nome `audios` e marque como público.
5. Copie a URL e a Anon Key para o seu arquivo `.env`.

---

## 🎙️ Automação de Áudio TTS (Google Cloud)
1. Acesse a pasta `automation/`:
   ```bash
   cd automation
   npm install
   ```
2. Configure o arquivo `.env` com a Service Key do Supabase e as credenciais do Google Cloud.
3. Execute o gerador:
   ```bash
   npm start
   ```
