# Plano: Sistema de Publicação Automática em Redes Sociais

Data: 2026-03-11

---

## Visão Geral

Sistema que busca publicações agendadas no **Supabase**, faz upload de mídia e publica automaticamente nas redes sociais (Instagram e TikTok inicialmente) usando as **APIs oficiais diretamente** (sem Postiz).

```
┌──────────────────────────────────────────────────────────┐
│                      SUPABASE                            │
│                                                          │
│  posts (agendados)  │  platforms  │  media  │  logs      │
└──────────┬───────────────────────────────────────────────┘
           │
           │ Cron (a cada 1 min)
           ▼
┌──────────────────────────────────────────────────────────┐
│              PUBLISHER SERVICE (Node.js)                  │
│                                                          │
│  ┌─────────────┐   ┌──────────────┐   ┌──────────────┐  │
│  │ Scheduler    │──▶│ Media Upload  │──▶│ Publishers   │  │
│  │ (busca posts │   │ (prepara     │   │              │  │
│  │  pendentes)  │   │  mídia p/    │   │ ├─Instagram  │  │
│  └─────────────┘   │  cada rede)  │   │ ├─TikTok     │  │
│                     └──────────────┘   │ ├─Facebook   │  │
│                                        │ ├─YouTube    │  │
│                                        │ └─X/Twitter  │  │
│                                        └──────────────┘  │
└──────────────────────────────────────────────────────────┘
           │
           ▼
     Instagram, TikTok, etc.
```

---

## Stack Tecnológico

| Componente | Tecnologia | Justificativa |
|---|---|---|
| Linguagem | TypeScript (Node.js) | Tipagem, ecosystem maduro |
| Banco de dados | Supabase (PostgreSQL) | Já é preferência do projeto, tem cron nativo |
| Storage de mídia | Supabase Storage | Gera URLs públicas (necessário para Instagram API) |
| Runtime | Vercel (cron functions) ou VPS (PM2/systemd) | Flexível |
| Framework | Next.js API Routes (Vercel) ou script standalone (VPS) | Depende do deploy |

---

## Estrutura do Banco (Supabase)

### Tabela: `platforms`
Redes sociais configuradas com tokens OAuth.

```sql
CREATE TABLE platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,                    -- 'instagram', 'tiktok', 'facebook', 'youtube', 'twitter'
  display_name TEXT NOT NULL,            -- 'Instagram', 'TikTok'
  credentials JSONB NOT NULL DEFAULT '{}', -- tokens OAuth, client_id, etc (criptografado)
  account_info JSONB DEFAULT '{}',       -- username, account_id, page_id, etc
  is_active BOOLEAN DEFAULT true,
  token_expires_at TIMESTAMPTZ,          -- controle de expiração do token
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### Tabela: `posts`
Publicações agendadas.

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caption TEXT NOT NULL,                 -- texto/legenda do post
  hashtags TEXT[] DEFAULT '{}',          -- hashtags separadas
  scheduled_at TIMESTAMPTZ NOT NULL,     -- quando publicar
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'published', 'failed', 'cancelled'
  post_type TEXT NOT NULL DEFAULT 'image', -- 'image', 'video', 'carousel', 'text'
  metadata JSONB DEFAULT '{}',           -- dados extras (título do YouTube, etc)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índice para busca eficiente de posts pendentes
CREATE INDEX idx_posts_pending ON posts (scheduled_at)
  WHERE status = 'pending';
```

### Tabela: `post_platforms`
Relaciona posts com as plataformas onde serão publicados (N:N).

```sql
CREATE TABLE post_platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  platform_id UUID NOT NULL REFERENCES platforms(id),
  status TEXT NOT NULL DEFAULT 'pending', -- status individual por plataforma
  external_id TEXT,                       -- ID do post na plataforma após publicação
  external_url TEXT,                      -- URL do post na plataforma
  error_message TEXT,                     -- mensagem de erro se falhar
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Tabela: `media`
Arquivos de mídia associados aos posts.

```sql
CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,               -- caminho no Supabase Storage
  public_url TEXT NOT NULL,              -- URL pública (necessária para Instagram API)
  mime_type TEXT NOT NULL,               -- 'image/jpeg', 'video/mp4'
  file_size INTEGER,                     -- tamanho em bytes
  sort_order INTEGER DEFAULT 0,          -- ordem no carousel
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Tabela: `publish_logs`
Log de cada tentativa de publicação.

```sql
CREATE TABLE publish_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_platform_id UUID NOT NULL REFERENCES post_platforms(id),
  action TEXT NOT NULL,                  -- 'upload_media', 'create_container', 'publish', 'retry'
  status TEXT NOT NULL,                  -- 'success', 'error'
  request_payload JSONB,                 -- o que foi enviado
  response_payload JSONB,               -- o que foi recebido
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## Estrutura do Código

```
redessociais/
├── src/
│   ├── config/
│   │   └── env.ts                      # Variáveis de ambiente tipadas
│   ├── db/
│   │   ├── supabase.ts                 # Cliente Supabase
│   │   └── migrations/
│   │       └── 001_create_tables.sql   # SQL das tabelas acima
│   ├── publishers/
│   │   ├── base.ts                     # Interface/classe base Publisher
│   │   ├── instagram.ts               # Instagram Graph API publisher
│   │   ├── tiktok.ts                  # TikTok Content Posting API publisher
│   │   ├── facebook.ts               # (futuro) Facebook Graph API
│   │   ├── youtube.ts                # (futuro) YouTube Data API
│   │   └── index.ts                   # Registry: name → Publisher
│   ├── services/
│   │   ├── scheduler.ts               # Busca posts pendentes no Supabase
│   │   ├── media-service.ts           # Upload/gestão de mídia
│   │   └── publisher-service.ts       # Orquestra a publicação
│   ├── api/                           # (se Vercel) API Routes
│   │   ├── cron/
│   │   │   └── publish.ts            # GET /api/cron/publish (Vercel Cron)
│   │   └── posts/
│   │       ├── create.ts             # POST /api/posts (criar post agendado)
│   │       └── [id]/status.ts        # GET /api/posts/:id/status
│   ├── workers/
│   │   └── publish-worker.ts          # (se VPS) Worker com setInterval/cron
│   ├── types/
│   │   └── index.ts                   # Tipos TypeScript
│   └── utils/
│       ├── logger.ts                  # Logger estruturado
│       └── retry.ts                   # Retry com backoff exponencial
├── package.json
├── tsconfig.json
├── vercel.json                        # Config Vercel (se usar Vercel)
└── .env.example
```

---

## Publishers: Como Cada Rede Funciona

### Interface Base

```typescript
interface Publisher {
  name: string
  publishImage(post: Post, media: Media, platform: Platform): Promise<PublishResult>
  publishVideo(post: Post, media: Media, platform: Platform): Promise<PublishResult>
  validateCredentials(platform: Platform): Promise<boolean>
  refreshToken(platform: Platform): Promise<Credentials>
}

interface PublishResult {
  success: boolean
  externalId?: string
  externalUrl?: string
  error?: string
}
```

### Instagram Publisher
1. Validar que mídia está em URL pública (Supabase Storage)
2. POST `/{ig-user-id}/media` com `image_url` + `caption` → recebe `container_id`
3. Aguardar container ficar pronto (polling GET `/{container_id}?fields=status_code`)
4. POST `/{ig-user-id}/media_publish` com `creation_id` → recebe `media_id`
5. Salvar `media_id` como `external_id`

### TikTok Publisher
1. POST `/v2/post/publish/content/init/` com `photo_images` + `post_info`
2. Para imagens: enviar URLs públicas das fotos
3. Receber `publish_id`
4. Polling GET `/v2/post/publish/status/fetch/` até status = `PUBLISH_COMPLETE`
5. Salvar IDs

---

## Fluxo de Publicação

```
1. Cron dispara a cada 1 minuto
2. Scheduler busca: SELECT * FROM posts WHERE status = 'pending' AND scheduled_at <= NOW()
3. Para cada post:
   a. Marca status = 'processing' (evitar duplicação)
   b. Busca plataformas: SELECT * FROM post_platforms WHERE post_id = :id AND status = 'pending'
   c. Busca mídias: SELECT * FROM media WHERE post_id = :id ORDER BY sort_order
   d. Para cada plataforma:
      - Verifica token válido (renova se expirado)
      - Chama publisher específico
      - Atualiza post_platforms.status = 'published' ou 'failed'
      - Registra em publish_logs
   e. Se todas as plataformas concluíram: marca post.status = 'published'
      Se alguma falhou: marca post.status = 'partial' ou 'failed'
```

---

## Deploy: Vercel vs VPS

### Opção A: Vercel (serverless)

**Prós:**
- Deploy automático via Git
- Escalável, sem gerenciar servidor
- Vercel Cron Jobs para agendar execução
- Gratuito para projetos pequenos

**Contras:**
- Timeout de 10s (Hobby) ou 60s (Pro) por execução
- Não serve para uploads de vídeos grandes
- Cron mínimo: 1 vez por minuto (plano Pro), 1 vez por dia (Hobby)

**Config (`vercel.json`):**
```json
{
  "crons": [
    {
      "path": "/api/cron/publish",
      "schedule": "* * * * *"
    }
  ]
}
```

**Veredicto:** Funciona bem para publicar **imagens** com texto. Limitado para vídeos grandes.

### Opção B: VPS (PM2 ou systemd)

**Prós:**
- Sem timeout — pode processar vídeos grandes
- Cron real com granularidade de 1 minuto
- Controle total do ambiente
- Pode rodar junto com o Chatwoot

**Contras:**
- Precisa gerenciar servidor (updates, segurança, uptime)
- Custo fixo mensal (a partir de ~$5/mês)

**Veredicto:** Melhor opção se vai publicar vídeos ou quer controle total.

### Recomendação

| Cenário | Opção |
|---|---|
| Só imagens, poucos posts/dia | **Vercel** (grátis/barato) |
| Imagens + vídeos, volume maior | **VPS** (controle total) |
| Já tem VPS para Chatwoot | **VPS** (roda tudo junto) |

---

## Variáveis de Ambiente

```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...        # Service role key (server-side only)

# Instagram (Meta Graph API)
INSTAGRAM_APP_ID=
INSTAGRAM_APP_SECRET=
# Token gerado via OAuth (salvo na tabela platforms)

# TikTok
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
# Token gerado via OAuth (salvo na tabela platforms)

# Opcional: Criptografia dos tokens no banco
ENCRYPTION_KEY=                     # Para criptografar credentials em platforms
```

---

## Fases de Implementação

### Fase 1 — Fundação (MVP)
- [ ] Setup TypeScript + Supabase client
- [ ] Criar tabelas no Supabase (migration SQL)
- [ ] Implementar Instagram Publisher (imagem)
- [ ] Implementar Scheduler (busca posts pendentes)
- [ ] Implementar Publisher Service (orquestrador)
- [ ] Worker/Cron para disparar publicações
- [ ] API para criar post agendado (POST /api/posts)
- [ ] Testes com conta Instagram real

### Fase 2 — TikTok + Robustez
- [ ] Implementar TikTok Publisher (imagem)
- [ ] Retry com backoff exponencial
- [ ] Renovação automática de tokens OAuth
- [ ] Publish logs detalhados
- [ ] API para consultar status (GET /api/posts/:id/status)

### Fase 3 — Expansão
- [ ] Publisher Facebook
- [ ] Publisher YouTube (vídeos)
- [ ] Publisher X/Twitter
- [ ] Suporte a carousel (múltiplas imagens)
- [ ] Suporte a vídeo (Reels, Shorts)
- [ ] Dashboard web para gerenciar posts (opcional)

---

## Segurança

- Tokens OAuth armazenados com **criptografia AES-256** no campo `credentials` (JSONB)
- `SUPABASE_SERVICE_KEY` nunca exposto no client-side
- Row Level Security (RLS) ativado no Supabase
- Rate limiting nas API routes
- Validação de mime_type antes de upload
