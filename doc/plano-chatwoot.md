# Plano: Chatwoot — Inbox Unificado para Comentários e DMs

Data: 2026-03-11

---

## Visão Geral

Sistema separado usando **Chatwoot** self-hosted para gerenciar comentários e mensagens diretas de Instagram e TikTok num inbox unificado.

```
┌──────────────────────────────────────────────────────────┐
│                    CHATWOOT (self-hosted)                 │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ Instagram │  │ TikTok   │  │ WhatsApp │  (+ outros)   │
│  │ Channel   │  │ Channel  │  │ Channel  │               │
│  └─────┬─────┘  └─────┬────┘  └─────┬────┘               │
│        └────────┬──────┴─────────────┘                   │
│                 ▼                                        │
│        ┌───────────────┐                                 │
│        │ INBOX UNIFICADO│                                │
│        │               │                                 │
│        │ - DMs         │                                 │
│        │ - Comentários │                                 │
│        │ - Menções     │                                 │
│        │ - Stories     │                                 │
│        └───────────────┘                                 │
└──────────────────────────────────────────────────────────┘
```

---

## Stack

| Componente | Tecnologia |
|---|---|
| Plataforma | Chatwoot (Ruby on Rails + Vue.js) |
| Banco de dados | PostgreSQL |
| Cache/Filas | Redis + Sidekiq |
| Deploy | Docker Compose numa VPS |
| Licença | MIT (100% open source) |

---

## Funcionalidades Cobertas

### Instagram (via Graph API + Messenger Platform)
| Funcionalidade | Suportado | Observação |
|---|---|---|
| Receber DMs | Sim | Via webhooks em tempo real |
| Responder DMs | Sim | Janela de 24h |
| Menções em Stories | Sim | Aparece no inbox |
| Comentários em posts | Parcial | Via menções e respostas |
| Mídia nas DMs | Sim | Imagens, vídeos, áudio |

### TikTok (via Business Messaging API)
| Funcionalidade | Suportado | Observação |
|---|---|---|
| Receber DMs | Sim | Desde dez/2025 |
| Responder DMs | Sim | Janela de 48h |
| Texto + Imagens | Sim | Posts compartilhados também |
| Templates interativos | Sim | Botões, quick replies |
| Comentários | Não | API do TikTok não permite |
| Disponibilidade regional | Parcial | Bloqueado na EU/EUA/UK, funciona no Brasil |

---

## Requisitos Prévios

### Para Instagram
1. Conta Instagram **Business ou Creator**
2. Página do Facebook vinculada
3. App no Meta for Developers com:
   - Produto: **Instagram Messaging** (Messenger Platform)
   - Permissões: `instagram_business_manage_messages`, `instagram_basic`, `pages_manage_metadata`
4. **App Review da Meta** aprovado (obrigatório para produção)
   - Precisa demonstrar: fluxo de escalada para humanos, política de privacidade, webhooks configurados
   - Tempo estimado: 1-4 semanas

### Para TikTok
1. Conta TikTok **Business** verificada
2. App no TikTok Developer Portal com:
   - Produto: **Business Messaging API**
   - Acesso ao portal business-api.tiktok.com
3. Aprovação manual do TikTok
4. Domínio público com HTTPS para webhooks
5. **Verificar disponibilidade regional** (não funciona na EU/EUA/UK)

---

## Infraestrutura (Docker Compose)

```yaml
# docker-compose.chatwoot.yml
services:
  chatwoot-web:
    image: chatwoot/chatwoot:latest
    container_name: chatwoot-web
    restart: unless-stopped
    depends_on:
      - chatwoot-postgres
      - chatwoot-redis
    ports:
      - "3000:3000"
    env_file:
      - .env.chatwoot
    environment:
      - NODE_ENV=production
      - RAILS_ENV=production
    command: bundle exec rails s -p 3000 -b 0.0.0.0
    volumes:
      - chatwoot-storage:/app/storage

  chatwoot-worker:
    image: chatwoot/chatwoot:latest
    container_name: chatwoot-worker
    restart: unless-stopped
    depends_on:
      - chatwoot-postgres
      - chatwoot-redis
    env_file:
      - .env.chatwoot
    environment:
      - NODE_ENV=production
      - RAILS_ENV=production
    command: bundle exec sidekiq -C config/sidekiq.yml

  chatwoot-postgres:
    image: postgres:17-alpine
    container_name: chatwoot-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: chatwoot
      POSTGRES_PASSWORD: chatwoot
      POSTGRES_DB: chatwoot
    volumes:
      - chatwoot-pg-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U chatwoot"]
      interval: 5s
      timeout: 5s
      retries: 10

  chatwoot-redis:
    image: redis:7.2-alpine
    container_name: chatwoot-redis
    restart: unless-stopped
    volumes:
      - chatwoot-redis-data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  chatwoot-storage:
  chatwoot-pg-data:
  chatwoot-redis-data:
```

---

## Variáveis de Ambiente (.env.chatwoot)

```env
# App
SECRET_KEY_BASE=           # rails secret (gerar com: openssl rand -hex 64)
FRONTEND_URL=https://chat.seudominio.com
DEFAULT_LOCALE=pt_BR

# Banco
POSTGRES_HOST=chatwoot-postgres
POSTGRES_PORT=5432
POSTGRES_DATABASE=chatwoot
POSTGRES_USERNAME=chatwoot
POSTGRES_PASSWORD=chatwoot

# Redis
REDIS_URL=redis://chatwoot-redis:6379

# Email (para notificações)
MAILER_SENDER_EMAIL=noreply@seudominio.com
SMTP_ADDRESS=
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=

# Instagram (Meta)
IG_VERIFY_TOKEN=             # Token de verificação do webhook (você define)
# As credenciais do app Meta são configuradas no painel do Chatwoot

# Storage
ACTIVE_STORAGE_SERVICE=local
```

---

## Fases de Implementação

### Fase 1 — Setup Básico
- [ ] Provisionar VPS (mínimo 2GB RAM, 2 vCPUs)
- [ ] Instalar Docker e Docker Compose
- [ ] Subir Chatwoot com docker-compose
- [ ] Configurar domínio + HTTPS (Nginx + Let's Encrypt ou Caddy)
- [ ] Criar conta admin no Chatwoot
- [ ] Configurar idioma para pt_BR

### Fase 2 — Instagram
- [ ] Criar/atualizar App no Meta for Developers
- [ ] Adicionar produto "Instagram Messaging"
- [ ] Configurar webhooks apontando para o Chatwoot
- [ ] Solicitar permissões: instagram_business_manage_messages
- [ ] Conectar canal Instagram no Chatwoot
- [ ] Submeter App Review da Meta
- [ ] Testar: receber DM → responder pelo Chatwoot

### Fase 3 — TikTok
- [ ] Criar/verificar conta TikTok Business
- [ ] Registrar app no TikTok Developer Portal (Business API)
- [ ] Configurar webhooks para o Chatwoot
- [ ] Conectar canal TikTok no Chatwoot
- [ ] Testar: receber DM → responder pelo Chatwoot

### Fase 4 — Otimização
- [ ] Configurar respostas automáticas (Auto-reply)
- [ ] Criar macros para respostas frequentes
- [ ] Configurar horário de atendimento
- [ ] Adicionar outros canais: WhatsApp, Telegram (se necessário)
- [ ] Configurar notificações por email/push
- [ ] Backup automático do banco de dados

---

## Requisitos de Servidor

| Recurso | Mínimo | Recomendado |
|---|---|---|
| RAM | 2 GB | 4 GB |
| vCPUs | 2 | 4 |
| Disco | 20 GB SSD | 40 GB SSD |
| OS | Ubuntu 22.04+ | Ubuntu 24.04 |
| IP fixo | Sim | Sim |
| Domínio | Sim (HTTPS obrigatório) | Sim |

**Custo estimado VPS:** $5-12/mês (Hetzner, DigitalOcean, Contabo)

---

## Separação dos Sistemas

```
VPS (ou duas VPS separadas)
│
├── Sistema de Publicação (porta 4000)
│   ├── API Node.js (publisher)
│   └── Supabase (cloud - banco externo)
│
└── Chatwoot (porta 3000)
    ├── chatwoot-web
    ├── chatwoot-worker
    ├── chatwoot-postgres
    └── chatwoot-redis
```

Os dois sistemas são **completamente independentes**:
- Publicação: Node.js + Supabase → publica nas redes
- Chatwoot: Ruby/Rails → gerencia inbox de DMs/comentários
- Não compartilham banco, nem código, nem dependências
- Podem rodar na mesma VPS ou em VPS separadas
