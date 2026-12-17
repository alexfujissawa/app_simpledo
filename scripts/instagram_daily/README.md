# Automação Diária do Instagram (@simpledobiblia) — 100% Grátis

Publica todos os dias às **05:00 (Horário de Brasília / `08:00 UTC`)** uma foto `1080x1350 (4:5)` com gancho emocional + versículo + legenda devocional.

## Arquivos
- `posts_bank.json`: Banco rotativo de posts virais (segunda a domingo).
- `generate_post.py`: Gera `public/ig-daily/latest.jpg` e `public/ig-daily/latest_caption.txt`. Se `GEMINI_API_KEY` (opcional, gratuito no Google AI Studio) estiver configurada, gera posts inéditos diariamente; caso contrário, usa o banco local.
- `publish_instagram.py`: Publica na **Instagram Graph API** (`v21.0`).
- `.github/workflows/instagram_daily.yml`: Cron gratuito no GitHub Actions.

## Passo a passo para ativar (1 única vez)

### 1. Preparar o Instagram e a Meta (Grátis)
1. Converta `@simpledobiblia` para conta **Profissional (Criador de Conteúdo ou Comercial)** e vincule a uma **Página do Facebook**.
2. Acesse [developers.facebook.com](https://developers.facebook.com/), crie um App (tipo *Business/Outros*) e adicione o produto **Instagram Graph API**.
3. No **Graph API Explorer**, gere um Token com as permissões `instagram_basic`, `instagram_content_publish` e `pages_show_list`.
4. Converta para **Token de Longa Duração** (60 dias) ou token de Página permanente e anote seu `IG_USER_ID` (ID da conta comercial do Instagram).

### 2. Subir para o GitHub e configurar Secrets
1. Inicialize o Git e suba o projeto para um repositório no GitHub.
   - **Importante sobre a imagem:** A Meta exige uma URL pública HTTPS.
     - Se o repositório for **público**, o workflow usa automaticamente `raw.githubusercontent.com` (não precisa configurar `PUBLIC_IMAGE_URL`).
     - Se o repositório for **privado**, conecte-o à Vercel (ou outro host estático gratuito) e defina o Secret `PUBLIC_IMAGE_URL` com `https://seu-dominio.vercel.app/ig-daily/latest.jpg`.
2. No GitHub, vá em **Settings → Secrets and variables → Actions → New repository secret** e adicione:
   - `IG_ACCESS_TOKEN`: seu token da Meta.
   - `IG_USER_ID`: ID numérico da conta `@simpledobiblia`.
   - `GEMINI_API_KEY` *(opcional)*: chave gratuita do [aistudio.google.com](https://aistudio.google.com/) para gerar posts inéditos todo dia.
   - `PUBLIC_IMAGE_URL` *(opcional, apenas se o repo for privado)*.

### 3. Testar
No GitHub, abra a aba **Actions → Instagram Daily Post (@simpledobiblia) → Run workflow** para publicar um teste na hora.
