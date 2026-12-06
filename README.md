[![arckhe-redessociais2026 — ARCKHÉ AI](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-redessociais2026/guia/)

# Redes Sociais 2026

Plataforma completa para **publicação automática** e **gestão de engajamento** em redes sociais.

Dois sistemas independentes:

| Sistema | Função | Stack |
|---|---|---|
| **Publisher** | Agendar e publicar conteúdo automaticamente | TypeScript + Supabase + APIs diretas |
| **Chatwoot** | Inbox unificado para DMs e comentários | Chatwoot self-hosted (Docker) |

---

## Arquitetura

```
┌──────────────────────────────────────────────────────────────────┐
│                        SUPABASE (cloud)                          │
│  posts │ platforms │ post_platforms │ media │ publish_logs        │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                    Cron (1 min)
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│                 PUBLISHER SERVICE (TypeScript)                    │
│                                                                  │
│   Scheduler ──► Media Upload ──► Publishers                      │
│                                    ├── Instagram (Graph API v21) │
│                                    ├── TikTok (Content API v2)   │
│                                    ├── Facebook (futuro)         │
│                                    ├── YouTube (futuro)          │
│                                    └── X/Twitter (futuro)        │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                    CHATWOOT (self-hosted)                         │
│                                                                  │
│   Inbox Unificado ◄── Instagram DMs                              │
│                   ◄── TikTok DMs                                 │
│                   ◄── WhatsApp, Telegram, Email...               │
└──────────────────────────────────────────────────────────────────┘
```

---

## Estrutura do Projeto

```
redessociais/
│
├── package.json                        # Dependências TypeScript do Publisher
├── tsconfig.json                       # Configuração TypeScript
├── vercel.json                         # Cron job para Vercel
├── .env.example                        # Template de variáveis de ambiente
│
├── src/
│   ├── config/
│   │   └── env.ts                      # Variáveis de ambiente tipadas e validadas
│   │
│   ├── types/
│   │   └── index.ts                    # Tipos: Post, Platform, Media, PublishResult
│   │
│   ├── db/
│   │   ├── supabase.ts                 # Cliente Supabase (singleton)
│   │   └── migrations/
│   │       └── 001_create_tables.sql   # 5 tabelas + índices + RLS + triggers
│   │
│   ├── publishers/
│   │   ├── base.ts                     # Interface IPublisher + classe abstrata
│   │   ├── instagram.ts               # Instagram Graph API v21.0
│   │   ├── tiktok.ts                  # TikTok Content Posting API v2
│   │   └── index.ts                   # Registry: platform name → publisher
│   │
│   ├── services/
│   │   ├── scheduler.ts               # Busca posts pendentes, atualiza status
│   │   ├── media-service.ts           # Upload Supabase Storage, validação
│   │   └── publisher-service.ts       # Orquestrador de publicação
│   │
│   ├── api/
│   │   ├── cron/
│   │   │   └── publish.ts             # GET /api/cron/publish (Vercel Cron)
│   │   ├── posts/
│   │   │   ├── create.ts              # POST /api/posts (criar post agendado)
│   │   │   └── [id]/
│   │   │       └── status.ts          # GET /api/posts/:id/status
│   │   └── platforms/
│   │       └── list.ts                # GET /api/platforms
│   │
│   ├── workers/
│   │   └── publish-worker.ts          # Worker standalone (VPS com PM2)
│   │
│   ├── utils/
│   │   ├── logger.ts                  # Logger com níveis e timestamps
│   │   ├── retry.ts                   # Retry com backoff exponencial
│   │   └── crypto.ts                  # AES-256-GCM para criptografar tokens
│   │
│   ├── postiz.js                      # (legado) wrapper Postiz
│   ├── package.json                   # (legado) dependências Postiz
│   └── examples/                      # (legado) exemplos Postiz
│       ├── post-text.js
│       ├── post-image.js
│       └── post-video.js
│
├── chatwoot/
│   ├── docker-compose.yml             # 4 serviços: web, worker, postgres, redis
│   ├── .env.example                   # Variáveis do Chatwoot
│   ├── setup.sh                       # Script de instalação automatizado
│   ├── backup.sh                      # Backup do banco com rotação 30 dias
│   ├── Caddyfile.example              # Reverse proxy HTTPS (Caddy)
│   ├── nginx.example.conf             # Reverse proxy HTTPS (Nginx)
│   ├── README.md                      # Documentação do Chatwoot
│   └── backups/                       # Diretório de backups
│
├── doc/
│   ├── plano-sistema-publicacao.md    # Plano detalhado do Publisher
│   ├── plano-chatwoot.md              # Plano detalhado do Chatwoot
│   ├── relatorio-comparacao-projetos.md # Comparação v1 (Postiz) vs v2 (APIs diretas)
│   ├── relatorio-alternativas-postiz.md # Pesquisa de alternativas
│   ├── relatorio-comentarios-dms.md   # Pesquisa APIs de comentários e DMs
│   └── relatorio-redes-sociais-apis.md # Pesquisa original das APIs
│
└── docker-compose.yml                 # (legado) Postiz
```

---

## Sistema 1: Publisher

### Instalação

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais
```

### Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Vá em **SQL Editor** e execute o conteúdo de `src/db/migrations/001_create_tables.sql`
3. Copie a **URL** e a **Service Role Key** para o `.env`
4. Em **Storage**, crie um bucket chamado `media` com acesso público

### Configurar as Redes Sociais

#### Instagram
1. Acesse [developers.facebook.com](https://developers.facebook.com) → **Create App** → tipo **Business**
2. Adicione o produto **Instagram Graph API**
3. Copie `App ID` e `App Secret` para o `.env`
4. A conta Instagram deve ser **Business ou Creator** vinculada a uma Facebook Page
5. Gere um **Long-Lived Access Token** via Graph API Explorer

#### TikTok
1. Acesse [developers.tiktok.com](https://developers.tiktok.com) → **Create App**
2. Adicione o produto **Content Posting API**
3. Copie `Client Key` e `Client Secret` para o `.env`
4. Sem aprovação do app, os posts ficam **privados**

### Variáveis de Ambiente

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

# Vercel Cron (autenticação)
CRON_SECRET=              # openssl rand -hex 16
```

### Rodar o Publisher

#### Opção A: VPS (PM2)

```bash
# Rodar o worker (executa a cada 1 minuto)
npx tsx src/workers/publish-worker.ts

# Com PM2 (produção)
pm2 start "npx tsx src/workers/publish-worker.ts" --name publisher
```

#### Opção B: Vercel

```bash
# Deploy na Vercel
vercel deploy

# O cron está configurado em vercel.json para rodar a cada 1 minuto
```

### Usar a API

#### Criar um post agendado

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "caption": "Meu post automático!",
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

| Tabela | Função |
|---|---|
| `platforms` | Redes sociais com tokens OAuth (criptografados AES-256) |
| `posts` | Publicações agendadas (status: `pending` → `processing` → `published`/`failed`/`partial`) |
| `post_platforms` | Relação N:N — status individual por plataforma |
| `media` | Arquivos de mídia com URLs públicas do Supabase Storage |
| `publish_logs` | Log de cada tentativa com request/response completos |

### Fluxo de Publicação

```
Cron (1 min)
  │
  ▼
Scheduler: SELECT * FROM posts WHERE status='pending' AND scheduled_at <= NOW()
  │
  ▼ Para cada post:
  ├── Marca status = 'processing'
  ├── Busca plataformas (post_platforms)
  ├── Busca mídias (media)
  │
  ▼ Para cada plataforma:
  ├── Verifica token válido (renova se expirado)
  ├── Chama publisher específico (Instagram/TikTok)
  ├── Atualiza post_platforms.status
  ├── Registra em publish_logs
  │
  ▼ Determina status final:
  ├── Todas OK → 'published'
  ├── Algumas OK → 'partial'
  └── Todas falharam → 'failed'
```

### Publishers Implementados

#### Instagram (Graph API v21.0)
1. `POST /{ig-user-id}/media` — cria container com `image_url` + `caption`
2. Polling `GET /{container_id}?fields=status_code` — aguarda `FINISHED`
3. `POST /{ig-user-id}/media_publish` — publica o container
4. Refresh automático de long-lived token (validade 60 dias)

#### TikTok (Content Posting API v2)
1. `POST /v2/post/publish/content/init/` — inicia publicação com URLs das fotos
2. Polling `GET /v2/post/publish/status/fetch/` — aguarda `PUBLISH_COMPLETE`
3. OAuth2 refresh token automático

### Deploy: Vercel vs VPS

| Aspecto | Vercel | VPS |
|---|---|---|
| Custo | Grátis (Hobby) / $20 (Pro) | $5-12/mês |
| Timeout | 10s (Hobby) / 60s (Pro) | Sem limite |
| Cron | 1x/dia (Hobby) / 1x/min (Pro) | 1x/min (crontab) |
| Vídeos grandes | Limitado pelo timeout | Sem problema |
| Setup | `vercel deploy` | PM2 + systemd |

---

## Sistema 2: Chatwoot

Inbox unificado para DMs e comentários. **Completamente separado** do Publisher.

### Instalação Rápida

```bash
cd chatwoot
cp .env.example .env
# Editar .env com suas configurações
./setup.sh
```

Acesse: `http://localhost:3000` (ou seu domínio com HTTPS)

### Funcionalidades

| Plataforma | DMs | Comentários |
|---|---|---|
| Instagram | Receber + Responder (janela 24h) | Menções e respostas |
| TikTok | Receber + Responder (janela 48h) | Indisponível via API |
| WhatsApp | Sim | N/A |
| Telegram | Sim | N/A |
| Email | Sim | N/A |

### Requisitos

- VPS com mínimo **2 GB RAM**, **2 vCPUs**, **20 GB SSD**
- Domínio com **HTTPS** (obrigatório para webhooks das redes sociais)
- App aprovado pela **Meta** (Instagram) e **TikTok** (DMs)

### HTTPS (obrigatório)

#### Com Caddy (recomendado — HTTPS automático)

```bash
# Instalar Caddy
sudo apt install -y caddy

# Copiar config
sudo cp Caddyfile.example /etc/caddy/Caddyfile
# Editar com seu domínio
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

# Backup automático diário (crontab)
crontab -e
# Adicionar: 0 3 * * * /caminho/para/chatwoot/backup.sh
```

> Documentação completa: [`chatwoot/README.md`](chatwoot/README.md)

---

## Documentação

| Documento | Descrição |
|---|---|
| [`doc/plano-sistema-publicacao.md`](doc/plano-sistema-publicacao.md) | Plano do Publisher: banco, publishers, deploy |
| [`doc/plano-chatwoot.md`](doc/plano-chatwoot.md) | Plano do Chatwoot: Docker, configuração, fases |
| [`doc/relatorio-comparacao-projetos.md`](doc/relatorio-comparacao-projetos.md) | Comparação v1 (Postiz) vs v2 (APIs diretas) |
| [`doc/relatorio-alternativas-postiz.md`](doc/relatorio-alternativas-postiz.md) | Pesquisa de alternativas open source |
| [`doc/relatorio-comentarios-dms.md`](doc/relatorio-comentarios-dms.md) | Pesquisa APIs de comentários e DMs |
| [`doc/relatorio-redes-sociais-apis.md`](doc/relatorio-redes-sociais-apis.md) | Pesquisa original das APIs |
| [`chatwoot/README.md`](chatwoot/README.md) | Guia completo do Chatwoot |

---

## Pré-requisitos

| Ferramenta | Versão | Uso |
|---|---|---|
| Node.js | 18+ | Publisher |
| npm | 9+ | Publisher |
| Docker | 24+ | Chatwoot |
| Docker Compose | v2+ | Chatwoot |
| Conta Supabase | — | Banco + Storage do Publisher |

### Contas de Desenvolvedor

| Plataforma | Portal | Necessário para |
|---|---|---|
| Meta (Instagram + Facebook) | [developers.facebook.com](https://developers.facebook.com) | Publicação + DMs |
| TikTok | [developers.tiktok.com](https://developers.tiktok.com) | Publicação + DMs |
| Google (YouTube) | [console.cloud.google.com](https://console.cloud.google.com) | Publicação de vídeos (futuro) |
| X (Twitter) | [developer.x.com](https://developer.x.com) | Publicação (futuro) |

---

## Limitações

| Rede | Limitação |
|---|---|
| **Instagram** | Apenas JPEG; conta Business/Creator obrigatória; 25 posts/dia; 200 chamadas/hora |
| **TikTok** | Sem aprovação: posts privados; 6 req/min; 15 posts/dia; HTTPS obrigatório |
| **Facebook** | Apenas Pages (não perfis pessoais) |
| **YouTube** | ~6 uploads/dia; auditoria Google para posts públicos |
| **X (Twitter)** | Plano Free: 500 posts/mês |
