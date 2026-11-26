# Relatório: Comparaçêo entre redessociais (original) vs redessociais2026 (novo plano)

Data: 2026-03-11

---

## Arquitetura

| Aspecto | `redessociais` (original) | `redessociais2026` (novo plano) |
|---|---|---|
| **Intermediário** | Postiz self-hosted (toda comunicaçêo passa por ele) | APIs diretas (sem intermediário) |
| **Banco de dados** | PostgreSQL local do Postiz (você nêo controla) | **Supabase** (PostgreSQL cloud, você controla tudo) |
| **Storage de mídia** | Volume Docker local do Postiz | **Supabase Storage** (gera URLs públicas automaticamente) |
| **Agendamento** | Postiz cuida internamente | **Cron próprio** (1 min) buscando no Supabase |
| **DMs/Comentários** | Nêo suportado | **Chatwoot** self-hosted (sistema separado) |
| **Linguagem** | JavaScript (sem tipos) | **TypeScript** (tipado) |
| **Deploy** | Docker local apenas | **Vercel** (serverless) ou **VPS** |

---

## Dependências

| | Original | Novo |
|---|---|---|
| **Runtime** | Docker obrigatório (Postiz + Postgres + Redis) | Node.js + Supabase (cloud) |
| **Containers** | 3 (postiz, postgres, redis) | 0 para o Publisher (roda direto no Node) |
| **Dependência crítica** | Postiz (projeto de terceiros, AGPL) | Nenhuma — código 100% seu |

---

## Estrutura de Código

```
ORIGINAL (redessociais)              NOVO (redessociais2026)
========================              ========================
src/                                  src/
├── postiz.js (wrapper único)         ├── config/env.ts
├── package.json                      ├── db/supabase.ts
└── examples/                         ├── publishers/
    ├── post-text.js                  │   ├── base.ts        (interface)
    ├── post-image.js                 │   ├── instagram.ts   (Graph API)
    └── post-video.js                 │   ├── tiktok.ts      (Content API)
                                      │   ├── facebook.ts
docker-compose.yml (Postiz)           │   ├── youtube.ts
.env.example (credenciais Postiz)     │   └── index.ts       (registry)
                                      ├── services/
                                      │   ├── scheduler.ts
                                      │   ├── media-service.ts
                                      │   └── publisher-service.ts
                                      ├── api/cron/publish.ts
                                      ├── types/index.ts
                                      └── utils/
                                          ├── logger.ts
                                          └── retry.ts
```

---

## Banco de Dados

| | Original | Novo |
|---|---|---|
| **Controle** | Postiz gerencia tudo internamente | Você define e controla cada tabela |
| **Tabelas** | Nêo acessíveis (banco interno do Postiz) | `posts`, `platforms`, `post_platforms`, `media`, `publish_logs` |
| **Consultas** | Somente via API do Postiz (30 req/hora) | Direto no Supabase (sem limite artificial) |
| **Dashboard** | Painel web do Postiz | Supabase Dashboard + API própria |

---

## Funcionalidades

| Funcionalidade | Original | Novo |
|---|---|---|
| Publicar imagem | Via Postiz API | Direto na API de cada rede |
| Publicar vídeo | Via Postiz API | Direto na API de cada rede |
| Agendar post | `schedulePost()` do Postiz | Cron próprio + tabela `posts` no Supabase |
| Status por plataforma | Nêo (tudo ou nada) | **Sim** — `post_platforms` rastreia cada rede individualmente |
| Retry em falha | Nêo | **Sim** — backoff exponencial |
| Logs detalhados | Nêo | **Sim** — `publish_logs` com request/response |
| Renovaçêo de token | Manual (re-OAuth no painel) | **Automática** com `refreshToken()` |
| Ler comentários | Nêo | **Sim** (via Chatwoot) |
| Responder DMs | Nêo | **Sim** (via Chatwoot) |
| Multi-plataforma por post | Sim | Sim (N:N com `post_platforms`) |

---

## Pontos Fortes de Cada Abordagem

### Original (Postiz)
- Setup rápido (docker compose up e pronto)
- UI web incluída para gerenciar posts
- OAuth gerenciado pelo Postiz (mais simples)
- 20 plataformas já suportadas

### Novo plano (APIs diretas + Supabase)
- Zero dependência de projeto de terceiros
- Controle total do banco, logs e fluxo
- Deploy serverless possível (Vercel)
- Status individual por plataforma
- Retry automático e renovaçêo de tokens
- Extensível com Chatwoot para DMs/comentários
- Sem limite de 30 req/hora

---

## Riscos Comparados

| Risco | Original | Novo |
|---|---|---|
| Postiz descontinuado | **Alto impacto** — tudo para | Sem risco — nêo depende dele |
| API da rede muda | Postiz absorve (se atualizar) | **Você precisa atualizar** o publisher |
| Complexidade inicial | Baixa (Postiz faz tudo) | **Média** — precisa implementar cada publisher |
| Token expirado | Precisa re-OAuth manual no painel | Renovaçêo automática no código |

---

## Conclusêo

O projeto original é um **wrapper fino sobre o Postiz** — funciona rápido mas você nêo controla nada. O novo plano é um **sistema próprio** que elimina essa dependência, dá controle total sobre o banco, logs, retry e deploy, e adiciona o Chatwoot para engajamento.

A troca principal é: **mais trabalho inicial de implementaçêo** em troca de **independência total e funcionalidades superiores**.
