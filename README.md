ï»¿# Redes Sociais 2026

Plataforma completa para **publicaêÂ§êÂ£o automêÂ¡tica** e **gestêÂ£o de engajamento** em redes sociais.

Dois sistemas independentes:

| Sistema | FunêÂ§êÂ£o | Stack |
|---|---|---|
| **Publisher** | Agendar e publicar conteêÂºdo automaticamente | TypeScript + Supabase + APIs diretas |
| **Chatwoot** | Inbox unificado para DMs e comentêÂ¡rios | Chatwoot self-hosted (Docker) |

---

## Arquitetura

```
ê¢âÅê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âÂ
ê¢ââ                        SUPABASE (cloud)                          ê¢ââ
ê¢ââ  posts ê¢ââ platforms ê¢ââ post_platforms ê¢ââ media ê¢ââ publish_logs        ê¢ââ
ê¢ââê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âÂ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âË
                             ê¢ââ
                    Cron (1 min)
                             ê¢ââ
ê¢âÅê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âÂ¼ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âÂ
ê¢ââ                 PUBLISHER SERVICE (TypeScript)                    ê¢ââ
ê¢ââ                                                                  ê¢ââ
ê¢ââ   Scheduler ê¢ââ¬ê¢ââ¬ê¢âÂº Media Upload ê¢ââ¬ê¢ââ¬ê¢âÂº Publishers                      ê¢ââ
ê¢ââ                                    ê¢âÅê¢ââ¬ê¢ââ¬ Instagram (Graph API v21) ê¢ââ
ê¢ââ                                    ê¢âÅê¢ââ¬ê¢ââ¬ TikTok (Content API v2)   ê¢ââ
ê¢ââ                                    ê¢âÅê¢ââ¬ê¢ââ¬ Facebook (futuro)         ê¢ââ
ê¢ââ                                    ê¢âÅê¢ââ¬ê¢ââ¬ YouTube (futuro)          ê¢ââ
ê¢ââ                                    ê¢ââê¢ââ¬ê¢ââ¬ X/Twitter (futuro)        ê¢ââ
ê¢ââê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âË

ê¢âÅê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âÂ
ê¢ââ                    CHATWOOT (self-hosted)                         ê¢ââ
ê¢ââ                                                                  ê¢ââ
ê¢ââ   Inbox Unificado ê¢ââê¢ââ¬ê¢ââ¬ Instagram DMs                              ê¢ââ
ê¢ââ                   ê¢ââê¢ââ¬ê¢ââ¬ TikTok DMs                                 ê¢ââ
ê¢ââ                   ê¢ââê¢ââ¬ê¢ââ¬ WhatsApp, Telegram, Email...               ê¢ââ
ê¢ââê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢ââ¬ê¢âË
```

---

## Estrutura do Projeto

```
redessociais/
ê¢ââ
ê¢âÅê¢ââ¬ê¢ââ¬ package.json                        # DependêÂªncias TypeScript do Publisher
ê¢âÅê¢ââ¬ê¢ââ¬ tsconfig.json                       # ConfiguraêÂ§êÂ£o TypeScript
ê¢âÅê¢ââ¬ê¢ââ¬ vercel.json                         # Cron job para Vercel
ê¢âÅê¢ââ¬ê¢ââ¬ .env.example                        # Template de variêÂ¡veis de ambiente
ê¢ââ
ê¢âÅê¢ââ¬ê¢ââ¬ src/
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ config/
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ env.ts                      # VariêÂ¡veis de ambiente tipadas e validadas
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ types/
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ index.ts                    # Tipos: Post, Platform, Media, PublishResult
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ db/
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ supabase.ts                 # Cliente Supabase (singleton)
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ migrations/
ê¢ââ   ê¢ââ       ê¢ââê¢ââ¬ê¢ââ¬ 001_create_tables.sql   # 5 tabelas + êÂ­ndices + RLS + triggers
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ publishers/
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ base.ts                     # Interface IPublisher + classe abstrata
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ instagram.ts               # Instagram Graph API v21.0
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ tiktok.ts                  # TikTok Content Posting API v2
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ index.ts                   # Registry: platform name ê¢â â publisher
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ services/
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ scheduler.ts               # Busca posts pendentes, atualiza status
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ media-service.ts           # Upload Supabase Storage, validaêÂ§êÂ£o
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ publisher-service.ts       # Orquestrador de publicaêÂ§êÂ£o
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ api/
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ cron/
ê¢ââ   ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ publish.ts             # GET /api/cron/publish (Vercel Cron)
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ posts/
ê¢ââ   ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ create.ts              # POST /api/posts (criar post agendado)
ê¢ââ   ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ [id]/
ê¢ââ   ê¢ââ   ê¢ââ       ê¢ââê¢ââ¬ê¢ââ¬ status.ts          # GET /api/posts/:id/status
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ platforms/
ê¢ââ   ê¢ââ       ê¢ââê¢ââ¬ê¢ââ¬ list.ts                # GET /api/platforms
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ workers/
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ publish-worker.ts          # Worker standalone (VPS com PM2)
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ utils/
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ logger.ts                  # Logger com nêÂ­veis e timestamps
ê¢ââ   ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ retry.ts                   # Retry com backoff exponencial
ê¢ââ   ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ crypto.ts                  # AES-256-GCM para criptografar tokens
ê¢ââ   ê¢ââ
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ postiz.js                      # (legado) wrapper Postiz
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ package.json                   # (legado) dependêÂªncias Postiz
ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ examples/                      # (legado) exemplos Postiz
ê¢ââ       ê¢âÅê¢ââ¬ê¢ââ¬ post-text.js
ê¢ââ       ê¢âÅê¢ââ¬ê¢ââ¬ post-image.js
ê¢ââ       ê¢ââê¢ââ¬ê¢ââ¬ post-video.js
ê¢ââ
ê¢âÅê¢ââ¬ê¢ââ¬ chatwoot/
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ docker-compose.yml             # 4 serviêÂ§os: web, worker, postgres, redis
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ .env.example                   # VariêÂ¡veis do Chatwoot
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ setup.sh                       # Script de instalaêÂ§êÂ£o automatizado
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ backup.sh                      # Backup do banco com rotaêÂ§êÂ£o 30 dias
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ Caddyfile.example              # Reverse proxy HTTPS (Caddy)
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ nginx.example.conf             # Reverse proxy HTTPS (Nginx)
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ README.md                      # DocumentaêÂ§êÂ£o do Chatwoot
ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ backups/                       # DiretêÂ³rio de backups
ê¢ââ
ê¢âÅê¢ââ¬ê¢ââ¬ doc/
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ plano-sistema-publicacao.md    # Plano detalhado do Publisher
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ plano-chatwoot.md              # Plano detalhado do Chatwoot
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ relatorio-comparacao-projetos.md # ComparaêÂ§êÂ£o v1 (Postiz) vs v2 (APIs diretas)
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ relatorio-alternativas-postiz.md # Pesquisa de alternativas
ê¢ââ   ê¢âÅê¢ââ¬ê¢ââ¬ relatorio-comentarios-dms.md   # Pesquisa APIs de comentêÂ¡rios e DMs
ê¢ââ   ê¢ââê¢ââ¬ê¢ââ¬ relatorio-redes-sociais-apis.md # Pesquisa original das APIs
ê¢ââ
ê¢ââê¢ââ¬ê¢ââ¬ docker-compose.yml                 # (legado) Postiz
```

---

## Sistema 1: Publisher

### InstalaêÂ§êÂ£o

```bash
# 1. Instalar dependêÂªncias
npm install

# 2. Configurar variêÂ¡veis de ambiente
cp .env.example .env
# Editar .env com suas credenciais
```

### Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. VêÂ¡ em **SQL Editor** e execute o conteêÂºdo de `src/db/migrations/001_create_tables.sql`
3. Copie a **URL** e a **Service Role Key** para o `.env`
4. Em **Storage**, crie um bucket chamado `media` com acesso pêÂºblico

### Configurar as Redes Sociais

#### Instagram
1. Acesse [developers.facebook.com](https://developers.facebook.com) ê¢â â **Create App** ê¢â â tipo **Business**
2. Adicione o produto **Instagram Graph API**
3. Copie `App ID` e `App Secret` para o `.env`
4. A conta Instagram deve ser **Business ou Creator** vinculada a uma Facebook Page
5. Gere um **Long-Lived Access Token** via Graph API Explorer

#### TikTok
1. Acesse [developers.tiktok.com](https://developers.tiktok.com) ê¢â â **Create App**
2. Adicione o produto **Content Posting API**
3. Copie `Client Key` e `Client Secret` para o `.env`
4. Sem aprovaêÂ§êÂ£o do app, os posts ficam **privados**

### VariêÂ¡veis de Ambiente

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

# Vercel Cron (autenticaêÂ§êÂ£o)
CRON_SECRET=              # openssl rand -hex 16
```

### Rodar o Publisher

#### OpêÂ§êÂ£o A: VPS (PM2)

```bash
# Rodar o worker (executa a cada 1 minuto)
npx tsx src/workers/publish-worker.ts

# Com PM2 (produêÂ§êÂ£o)
pm2 start "npx tsx src/workers/publish-worker.ts" --name publisher
```

#### OpêÂ§êÂ£o B: Vercel

```bash
# Deploy na Vercel
vercel deploy

# O cron estêÂ¡ configurado em vercel.json para rodar a cada 1 minuto
```

### Usar a API

#### Criar um post agendado

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "caption": "Meu post automêÂ¡tico!",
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

| Tabela | FunêÂ§êÂ£o |
|---|---|
| `platforms` | Redes sociais com tokens OAuth (criptografados AES-256) |
| `posts` | PublicaêÂ§êÂµes agendadas (status: `pending` ê¢â â `processing` ê¢â â `published`/`failed`/`partial`) |
| `post_platforms` | RelaêÂ§êÂ£o N:N ê¢â¬â status individual por plataforma |
| `media` | Arquivos de mêÂ­dia com URLs pêÂºblicas do Supabase Storage |
| `publish_logs` | Log de cada tentativa com request/response completos |

### Fluxo de PublicaêÂ§êÂ£o

```
Cron (1 min)
  ê¢ââ
  ê¢âÂ¼
Scheduler: SELECT * FROM posts WHERE status='pending' AND scheduled_at <= NOW()
  ê¢ââ
  ê¢âÂ¼ Para cada post:
  ê¢âÅê¢ââ¬ê¢ââ¬ Marca status = 'processing'
  ê¢âÅê¢ââ¬ê¢ââ¬ Busca plataformas (post_platforms)
  ê¢âÅê¢ââ¬ê¢ââ¬ Busca mêÂ­dias (media)
  ê¢ââ
  ê¢âÂ¼ Para cada plataforma:
  ê¢âÅê¢ââ¬ê¢ââ¬ Verifica token vêÂ¡lido (renova se expirado)
  ê¢âÅê¢ââ¬ê¢ââ¬ Chama publisher especêÂ­fico (Instagram/TikTok)
  ê¢âÅê¢ââ¬ê¢ââ¬ Atualiza post_platforms.status
  ê¢âÅê¢ââ¬ê¢ââ¬ Registra em publish_logs
  ê¢ââ
  ê¢âÂ¼ Determina status final:
  ê¢âÅê¢ââ¬ê¢ââ¬ Todas OK ê¢â â 'published'
  ê¢âÅê¢ââ¬ê¢ââ¬ Algumas OK ê¢â â 'partial'
  ê¢ââê¢ââ¬ê¢ââ¬ Todas falharam ê¢â â 'failed'
```

### Publishers Implementados

#### Instagram (Graph API v21.0)
1. `POST /{ig-user-id}/media` ê¢â¬â cria container com `image_url` + `caption`
2. Polling `GET /{container_id}?fields=status_code` ê¢â¬â aguarda `FINISHED`
3. `POST /{ig-user-id}/media_publish` ê¢â¬â publica o container
4. Refresh automêÂ¡tico de long-lived token (validade 60 dias)

#### TikTok (Content Posting API v2)
1. `POST /v2/post/publish/content/init/` ê¢â¬â inicia publicaêÂ§êÂ£o com URLs das fotos
2. Polling `GET /v2/post/publish/status/fetch/` ê¢â¬â aguarda `PUBLISH_COMPLETE`
3. OAuth2 refresh token automêÂ¡tico

### Deploy: Vercel vs VPS

| Aspecto | Vercel | VPS |
|---|---|---|
| Custo | GrêÂ¡tis (Hobby) / $20 (Pro) | $5-12/mêÂªs |
| Timeout | 10s (Hobby) / 60s (Pro) | Sem limite |
| Cron | 1x/dia (Hobby) / 1x/min (Pro) | 1x/min (crontab) |
| VêÂ­deos grandes | Limitado pelo timeout | Sem problema |
| Setup | `vercel deploy` | PM2 + systemd |

---

## Sistema 2: Chatwoot

Inbox unificado para DMs e comentêÂ¡rios. **Completamente separado** do Publisher.

### InstalaêÂ§êÂ£o RêÂ¡pida

```bash
cd chatwoot
cp .env.example .env
# Editar .env com suas configuraêÂ§êÂµes
./setup.sh
```

Acesse: `http://localhost:3000` (ou seu domêÂ­nio com HTTPS)

### Funcionalidades

| Plataforma | DMs | ComentêÂ¡rios |
|---|---|---|
| Instagram | Receber + Responder (janela 24h) | MenêÂ§êÂµes e respostas |
| TikTok | Receber + Responder (janela 48h) | IndisponêÂ­vel via API |
| WhatsApp | Sim | N/A |
| Telegram | Sim | N/A |
| Email | Sim | N/A |

### Requisitos

- VPS com mêÂ­nimo **2 GB RAM**, **2 vCPUs**, **20 GB SSD**
- DomêÂ­nio com **HTTPS** (obrigatêÂ³rio para webhooks das redes sociais)
- App aprovado pela **Meta** (Instagram) e **TikTok** (DMs)

### HTTPS (obrigatêÂ³rio)

#### Com Caddy (recomendado ê¢â¬â HTTPS automêÂ¡tico)

```bash
# Instalar Caddy
sudo apt install -y caddy

# Copiar config
sudo cp Caddyfile.example /etc/caddy/Caddyfile
# Editar com seu domêÂ­nio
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

# Backup automêÂ¡tico diêÂ¡rio (crontab)
crontab -e
# Adicionar: 0 3 * * * /caminho/para/chatwoot/backup.sh
```

> DocumentaêÂ§êÂ£o completa: [`chatwoot/README.md`](chatwoot/README.md)

---

## DocumentaêÂ§êÂ£o

| Documento | DescriêÂ§êÂ£o |
|---|---|
| [`doc/plano-sistema-publicacao.md`](doc/plano-sistema-publicacao.md) | Plano do Publisher: banco, publishers, deploy |
| [`doc/plano-chatwoot.md`](doc/plano-chatwoot.md) | Plano do Chatwoot: Docker, configuraêÂ§êÂ£o, fases |
| [`doc/relatorio-comparacao-projetos.md`](doc/relatorio-comparacao-projetos.md) | ComparaêÂ§êÂ£o v1 (Postiz) vs v2 (APIs diretas) |
| [`doc/relatorio-alternativas-postiz.md`](doc/relatorio-alternativas-postiz.md) | Pesquisa de alternativas open source |
| [`doc/relatorio-comentarios-dms.md`](doc/relatorio-comentarios-dms.md) | Pesquisa APIs de comentêÂ¡rios e DMs |
| [`doc/relatorio-redes-sociais-apis.md`](doc/relatorio-redes-sociais-apis.md) | Pesquisa original das APIs |
| [`chatwoot/README.md`](chatwoot/README.md) | Guia completo do Chatwoot |

---

## PrêÂ©-requisitos

| Ferramenta | VersêÂ£o | Uso |
|---|---|---|
| Node.js | 18+ | Publisher |
| npm | 9+ | Publisher |
| Docker | 24+ | Chatwoot |
| Docker Compose | v2+ | Chatwoot |
| Conta Supabase | ê¢â¬â | Banco + Storage do Publisher |

### Contas de Desenvolvedor

| Plataforma | Portal | NecessêÂ¡rio para |
|---|---|---|
| Meta (Instagram + Facebook) | [developers.facebook.com](https://developers.facebook.com) | PublicaêÂ§êÂ£o + DMs |
| TikTok | [developers.tiktok.com](https://developers.tiktok.com) | PublicaêÂ§êÂ£o + DMs |
| Google (YouTube) | [console.cloud.google.com](https://console.cloud.google.com) | PublicaêÂ§êÂ£o de vêÂ­deos (futuro) |
| X (Twitter) | [developer.x.com](https://developer.x.com) | PublicaêÂ§êÂ£o (futuro) |

---

## LimitaêÂ§êÂµes

| Rede | LimitaêÂ§êÂ£o |
|---|---|
| **Instagram** | Apenas JPEG; conta Business/Creator obrigatêÂ³ria; 25 posts/dia; 200 chamadas/hora |
| **TikTok** | Sem aprovaêÂ§êÂ£o: posts privados; 6 req/min; 15 posts/dia; HTTPS obrigatêÂ³rio |
| **Facebook** | Apenas Pages (nêÂ£o perfis pessoais) |
| **YouTube** | ~6 uploads/dia; auditoria Google para posts pêÂºblicos |
| **X (Twitter)** | Plano Free: 500 posts/mêÂªs |

---

Projeto  - ARCKHÉe