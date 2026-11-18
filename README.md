# Redes Sociais 2026

Plataforma completa para **publicaÃ§Ã£o automÃ¡tica** e **gestÃ£o de engajamento** em redes sociais.

Dois sistemas independentes:

| Sistema | FunÃ§Ã£o | Stack |
|---|---|---|
| **Publisher** | Agendar e publicar conteÃºdo automaticamente | TypeScript + Supabase + APIs diretas |
| **Chatwoot** | Inbox unificado para DMs e comentÃ¡rios | Chatwoot self-hosted (Docker) |

---

## Arquitetura

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                        SUPABASE (cloud)                          â”‚
â”‚  posts â”‚ platforms â”‚ post_platforms â”‚ media â”‚ publish_logs        â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                             â”‚
                    Cron (1 min)
                             â”‚
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                 PUBLISHER SERVICE (TypeScript)                    â”‚
â”‚                                                                  â”‚
â”‚   Scheduler â”€â”€â–º Media Upload â”€â”€â–º Publishers                      â”‚
â”‚                                    â”œâ”€â”€ Instagram (Graph API v21) â”‚
â”‚                                    â”œâ”€â”€ TikTok (Content API v2)   â”‚
â”‚                                    â”œâ”€â”€ Facebook (futuro)         â”‚
â”‚                                    â”œâ”€â”€ YouTube (futuro)          â”‚
â”‚                                    â””â”€â”€ X/Twitter (futuro)        â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜

â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    CHATWOOT (self-hosted)                         â”‚
â”‚                                                                  â”‚
â”‚   Inbox Unificado â—„â”€â”€ Instagram DMs                              â”‚
â”‚                   â—„â”€â”€ TikTok DMs                                 â”‚
â”‚                   â—„â”€â”€ WhatsApp, Telegram, Email...               â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

---

## Estrutura do Projeto

```
redessociais/
â”‚
â”œâ”€â”€ package.json                        # DependÃªncias TypeScript do Publisher
â”œâ”€â”€ tsconfig.json                       # ConfiguraÃ§Ã£o TypeScript
â”œâ”€â”€ vercel.json                         # Cron job para Vercel
â”œâ”€â”€ .env.example                        # Template de variÃ¡veis de ambiente
â”‚
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â””â”€â”€ env.ts                      # VariÃ¡veis de ambiente tipadas e validadas
â”‚   â”‚
â”‚   â”œâ”€â”€ types/
â”‚   â”‚   â””â”€â”€ index.ts                    # Tipos: Post, Platform, Media, PublishResult
â”‚   â”‚
â”‚   â”œâ”€â”€ db/
â”‚   â”‚   â”œâ”€â”€ supabase.ts                 # Cliente Supabase (singleton)
â”‚   â”‚   â””â”€â”€ migrations/
â”‚   â”‚       â””â”€â”€ 001_create_tables.sql   # 5 tabelas + Ã­ndices + RLS + triggers
â”‚   â”‚
â”‚   â”œâ”€â”€ publishers/
â”‚   â”‚   â”œâ”€â”€ base.ts                     # Interface IPublisher + classe abstrata
â”‚   â”‚   â”œâ”€â”€ instagram.ts               # Instagram Graph API v21.0
â”‚   â”‚   â”œâ”€â”€ tiktok.ts                  # TikTok Content Posting API v2
â”‚   â”‚   â””â”€â”€ index.ts                   # Registry: platform name â†’ publisher
â”‚   â”‚
â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”œâ”€â”€ scheduler.ts               # Busca posts pendentes, atualiza status
â”‚   â”‚   â”œâ”€â”€ media-service.ts           # Upload Supabase Storage, validaÃ§Ã£o
â”‚   â”‚   â””â”€â”€ publisher-service.ts       # Orquestrador de publicaÃ§Ã£o
â”‚   â”‚
â”‚   â”œâ”€â”€ api/
â”‚   â”‚   â”œâ”€â”€ cron/
â”‚   â”‚   â”‚   â””â”€â”€ publish.ts             # GET /api/cron/publish (Vercel Cron)
â”‚   â”‚   â”œâ”€â”€ posts/
â”‚   â”‚   â”‚   â”œâ”€â”€ create.ts              # POST /api/posts (criar post agendado)
â”‚   â”‚   â”‚   â””â”€â”€ [id]/
â”‚   â”‚   â”‚       â””â”€â”€ status.ts          # GET /api/posts/:id/status
â”‚   â”‚   â””â”€â”€ platforms/
â”‚   â”‚       â””â”€â”€ list.ts                # GET /api/platforms
â”‚   â”‚
â”‚   â”œâ”€â”€ workers/
â”‚   â”‚   â””â”€â”€ publish-worker.ts          # Worker standalone (VPS com PM2)
â”‚   â”‚
â”‚   â”œâ”€â”€ utils/
â”‚   â”‚   â”œâ”€â”€ logger.ts                  # Logger com nÃ­veis e timestamps
â”‚   â”‚   â”œâ”€â”€ retry.ts                   # Retry com backoff exponencial
â”‚   â”‚   â””â”€â”€ crypto.ts                  # AES-256-GCM para criptografar tokens
â”‚   â”‚
â”‚   â”œâ”€â”€ postiz.js                      # (legado) wrapper Postiz
â”‚   â”œâ”€â”€ package.json                   # (legado) dependÃªncias Postiz
â”‚   â””â”€â”€ examples/                      # (legado) exemplos Postiz
â”‚       â”œâ”€â”€ post-text.js
â”‚       â”œâ”€â”€ post-image.js
â”‚       â””â”€â”€ post-video.js
â”‚
â”œâ”€â”€ chatwoot/
â”‚   â”œâ”€â”€ docker-compose.yml             # 4 serviÃ§os: web, worker, postgres, redis
â”‚   â”œâ”€â”€ .env.example                   # VariÃ¡veis do Chatwoot
â”‚   â”œâ”€â”€ setup.sh                       # Script de instalaÃ§Ã£o automatizado
â”‚   â”œâ”€â”€ backup.sh                      # Backup do banco com rotaÃ§Ã£o 30 dias
â”‚   â”œâ”€â”€ Caddyfile.example              # Reverse proxy HTTPS (Caddy)
â”‚   â”œâ”€â”€ nginx.example.conf             # Reverse proxy HTTPS (Nginx)
â”‚   â”œâ”€â”€ README.md                      # DocumentaÃ§Ã£o do Chatwoot
â”‚   â””â”€â”€ backups/                       # DiretÃ³rio de backups
â”‚
â”œâ”€â”€ doc/
â”‚   â”œâ”€â”€ plano-sistema-publicacao.md    # Plano detalhado do Publisher
â”‚   â”œâ”€â”€ plano-chatwoot.md              # Plano detalhado do Chatwoot
â”‚   â”œâ”€â”€ relatorio-comparacao-projetos.md # ComparaÃ§Ã£o v1 (Postiz) vs v2 (APIs diretas)
â”‚   â”œâ”€â”€ relatorio-alternativas-postiz.md # Pesquisa de alternativas
â”‚   â”œâ”€â”€ relatorio-comentarios-dms.md   # Pesquisa APIs de comentÃ¡rios e DMs
â”‚   â””â”€â”€ relatorio-redes-sociais-apis.md # Pesquisa original das APIs
â”‚
â””â”€â”€ docker-compose.yml                 # (legado) Postiz
```

---

## Sistema 1: Publisher

### InstalaÃ§Ã£o

```bash
# 1. Instalar dependÃªncias
npm install

# 2. Configurar variÃ¡veis de ambiente
cp .env.example .env
# Editar .env com suas credenciais
```

### Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. VÃ¡ em **SQL Editor** e execute o conteÃºdo de `src/db/migrations/001_create_tables.sql`
3. Copie a **URL** e a **Service Role Key** para o `.env`
4. Em **Storage**, crie um bucket chamado `media` com acesso pÃºblico

### Configurar as Redes Sociais

#### Instagram
1. Acesse [developers.facebook.com](https://developers.facebook.com) â†’ **Create App** â†’ tipo **Business**
2. Adicione o produto **Instagram Graph API**
3. Copie `App ID` e `App Secret` para o `.env`
4. A conta Instagram deve ser **Business ou Creator** vinculada a uma Facebook Page
5. Gere um **Long-Lived Access Token** via Graph API Explorer

#### TikTok
1. Acesse [developers.tiktok.com](https://developers.tiktok.com) â†’ **Create App**
2. Adicione o produto **Content Posting API**
3. Copie `Client Key` e `Client Secret` para o `.env`
4. Sem aprovaÃ§Ã£o do app, os posts ficam **privados**

### VariÃ¡veis de Ambiente

```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...

# Criptografia dos tokens no banco
ENCRYPTION_KEY=           # openssl rand -hex 32

# Instagram (Meta Graph API)
INSTAGRAM_APP_ID=
INSTAGRAM_APP_SECRET=

# TikTok (Content Posting API)
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=

# Vercel Cron (autenticaÃ§Ã£o)
CRON_SECRET=              # openssl rand -hex 16
```

### Rodar o Publisher

#### OpÃ§Ã£o A: VPS (PM2)

```bash
# Rodar o worker (executa a cada 1 minuto)
npx tsx src/workers/publish-worker.ts

# Com PM2 (produÃ§Ã£o)
pm2 start "npx tsx src/workers/publish-worker.ts" --name publisher
```

#### OpÃ§Ã£o B: Vercel

```bash
# Deploy na Vercel
vercel deploy

# O cron estÃ¡ configurado em vercel.json para rodar a cada 1 minuto
```

### Usar a API

#### Criar um post agendado

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "caption": "Meu post automÃ¡tico!",
    "hashtags": ["tech", "automacao"],
    "scheduled_at": "2026-03-15T10:00:00Z",
    "platform_ids": ["uuid-instagram", "uuid-tiktok"],
    "media_urls": ["https://xxx.supabase.co/storage/v1/object/public/media/foto.jpg"]
  }'
```

#### Consultar status

```bash
curl http://localhost:3000/api/posts/{post_id}/status
```

#### Listar plataformas

```bash
curl http://localhost:3000/api/platforms
```

### Banco de Dados

| Tabela | FunÃ§Ã£o |
|---|---|
| `platforms` | Redes sociais com tokens OAuth (criptografados AES-256) |
| `posts` | PublicaÃ§Ãµes agendadas (status: `pending` â†’ `processing` â†’ `published`/`failed`/`partial`) |
| `post_platforms` | RelaÃ§Ã£o N:N â€” status individual por plataforma |
| `media` | Arquivos de mÃ­dia com URLs pÃºblicas do Supabase Storage |
| `publish_logs` | Log de cada tentativa com request/response completos |

### Fluxo de PublicaÃ§Ã£o

```
Cron (1 min)
  â”‚
  â–¼
Scheduler: SELECT * FROM posts WHERE status='pending' AND scheduled_at <= NOW()
  â”‚
  â–¼ Para cada post:
  â”œâ”€â”€ Marca status = 'processing'
  â”œâ”€â”€ Busca plataformas (post_platforms)
  â”œâ”€â”€ Busca mÃ­dias (media)
  â”‚
  â–¼ Para cada plataforma:
  â”œâ”€â”€ Verifica token vÃ¡lido (renova se expirado)
  â”œâ”€â”€ Chama publisher especÃ­fico (Instagram/TikTok)
  â”œâ”€â”€ Atualiza post_platforms.status
  â”œâ”€â”€ Registra em publish_logs
  â”‚
  â–¼ Determina status final:
  â”œâ”€â”€ Todas OK â†’ 'published'
  â”œâ”€â”€ Algumas OK â†’ 'partial'
  â””â”€â”€ Todas falharam â†’ 'failed'
```

### Publishers Implementados

#### Instagram (Graph API v21.0)
1. `POST /{ig-user-id}/media` â€” cria container com `image_url` + `caption`
2. Polling `GET /{container_id}?fields=status_code` â€” aguarda `FINISHED`
3. `POST /{ig-user-id}/media_publish` â€” publica o container
4. Refresh automÃ¡tico de long-lived token (validade 60 dias)

#### TikTok (Content Posting API v2)
1. `POST /v2/post/publish/content/init/` â€” inicia publicaÃ§Ã£o com URLs das fotos
2. Polling `GET /v2/post/publish/status/fetch/` â€” aguarda `PUBLISH_COMPLETE`
3. OAuth2 refresh token automÃ¡tico

### Deploy: Vercel vs VPS

| Aspecto | Vercel | VPS |
|---|---|---|
| Custo | GrÃ¡tis (Hobby) / $20 (Pro) | $5-12/mÃªs |
| Timeout | 10s (Hobby) / 60s (Pro) | Sem limite |
| Cron | 1x/dia (Hobby) / 1x/min (Pro) | 1x/min (crontab) |
| VÃ­deos grandes | Limitado pelo timeout | Sem problema |
| Setup | `vercel deploy` | PM2 + systemd |

---

## Sistema 2: Chatwoot

Inbox unificado para DMs e comentÃ¡rios. **Completamente separado** do Publisher.

### InstalaÃ§Ã£o RÃ¡pida

```bash
cd chatwoot
cp .env.example .env
# Editar .env com suas configuraÃ§Ãµes
./setup.sh
```

Acesse: `http://localhost:3000` (ou seu domÃ­nio com HTTPS)

### Funcionalidades

| Plataforma | DMs | ComentÃ¡rios |
|---|---|---|
| Instagram | Receber + Responder (janela 24h) | MenÃ§Ãµes e respostas |
| TikTok | Receber + Responder (janela 48h) | IndisponÃ­vel via API |
| WhatsApp | Sim | N/A |
| Telegram | Sim | N/A |
| Email | Sim | N/A |

### Requisitos

- VPS com mÃ­nimo **2 GB RAM**, **2 vCPUs**, **20 GB SSD**
- DomÃ­nio com **HTTPS** (obrigatÃ³rio para webhooks das redes sociais)
- App aprovado pela **Meta** (Instagram) e **TikTok** (DMs)

### HTTPS (obrigatÃ³rio)

#### Com Caddy (recomendado â€” HTTPS automÃ¡tico)

```bash
# Instalar Caddy
sudo apt install -y caddy

# Copiar config
sudo cp Caddyfile.example /etc/caddy/Caddyfile
# Editar com seu domÃ­nio
sudo systemctl restart caddy
```

#### Com Nginx + Let's Encrypt

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp nginx.example.conf /etc/nginx/sites-available/chatwoot
sudo ln -s /etc/nginx/sites-available/chatwoot /etc/nginx/sites-enabled/
sudo certbot --nginx -d chat.seudominio.com
```

### Backup

```bash
# Backup manual
./backup.sh

# Backup automÃ¡tico diÃ¡rio (crontab)
crontab -e
# Adicionar: 0 3 * * * /caminho/para/chatwoot/backup.sh
```

> DocumentaÃ§Ã£o completa: [`chatwoot/README.md`](chatwoot/README.md)

---

## DocumentaÃ§Ã£o

| Documento | DescriÃ§Ã£o |
|---|---|
| [`doc/plano-sistema-publicacao.md`](doc/plano-sistema-publicacao.md) | Plano do Publisher: banco, publishers, deploy |
| [`doc/plano-chatwoot.md`](doc/plano-chatwoot.md) | Plano do Chatwoot: Docker, configuraÃ§Ã£o, fases |
| [`doc/relatorio-comparacao-projetos.md`](doc/relatorio-comparacao-projetos.md) | ComparaÃ§Ã£o v1 (Postiz) vs v2 (APIs diretas) |
| [`doc/relatorio-alternativas-postiz.md`](doc/relatorio-alternativas-postiz.md) | Pesquisa de alternativas open source |
| [`doc/relatorio-comentarios-dms.md`](doc/relatorio-comentarios-dms.md) | Pesquisa APIs de comentÃ¡rios e DMs |
| [`doc/relatorio-redes-sociais-apis.md`](doc/relatorio-redes-sociais-apis.md) | Pesquisa original das APIs |
| [`chatwoot/README.md`](chatwoot/README.md) | Guia completo do Chatwoot |

---

## PrÃ©-requisitos

| Ferramenta | VersÃ£o | Uso |
|---|---|---|
| Node.js | 18+ | Publisher |
| npm | 9+ | Publisher |
| Docker | 24+ | Chatwoot |
| Docker Compose | v2+ | Chatwoot |
| Conta Supabase | â€” | Banco + Storage do Publisher |

### Contas de Desenvolvedor

| Plataforma | Portal | NecessÃ¡rio para |
|---|---|---|
| Meta (Instagram + Facebook) | [developers.facebook.com](https://developers.facebook.com) | PublicaÃ§Ã£o + DMs |
| TikTok | [developers.tiktok.com](https://developers.tiktok.com) | PublicaÃ§Ã£o + DMs |
| Google (YouTube) | [console.cloud.google.com](https://console.cloud.google.com) | PublicaÃ§Ã£o de vÃ­deos (futuro) |
| X (Twitter) | [developer.x.com](https://developer.x.com) | PublicaÃ§Ã£o (futuro) |

---

## LimitaÃ§Ãµes

| Rede | LimitaÃ§Ã£o |
|---|---|
| **Instagram** | Apenas JPEG; conta Business/Creator obrigatÃ³ria; 25 posts/dia; 200 chamadas/hora |
| **TikTok** | Sem aprovaÃ§Ã£o: posts privados; 6 req/min; 15 posts/dia; HTTPS obrigatÃ³rio |
| **Facebook** | Apenas Pages (nÃ£o perfis pessoais) |
| **YouTube** | ~6 uploads/dia; auditoria Google para posts pÃºblicos |
| **X (Twitter)** | Plano Free: 500 posts/mÃªs |

---

Projeto adaptado da comunidade INEMA TDS - Marca Arckhe