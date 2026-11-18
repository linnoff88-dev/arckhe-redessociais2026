# Relatório: Alternativas ao Postiz para Publicação em Redes Sociais

Data: 2026-03-11

---

## Ferramentas Open Source Self-Hosted

### 1. Postiz (referência)
- **Licença**: AGPL-3.0 (open source, self-hosted idêntico ao cloud)
- **Suporte**: Instagram, TikTok, Facebook, YouTube, X, LinkedIn, Threads, Pinterest, Reddit, Bluesky, Mastodon, Discord, Slack, Telegram, Google My Business, Skool, Whop, Dribbble (20 plataformas)
- **Status**: Muito ativo - release v2.20.2 em março de 2026
- **Stack**: Next.js + NestJS + Prisma + Temporal
- **Self-hosted vs Cloud**: Funcionalmente idênticos. No self-hosted você cria seus próprios apps de desenvolvedor em cada rede

### 2. Mixpost
- **Licença**: MIT (versão Lite) / Comercial (Pro e Enterprise)
- **Instagram**: Funciona na versão gratuita (Lite)
- **TikTok**: APENAS na versão Pro/Enterprise (paga)
- **Stack**: PHP + Laravel + Vue.js
- **Veredicto**: Serve só para Instagram de graça

### 3. Bulkit.dev
- **Licença**: Apache 2.0
- **Status**: Projeto novo (set/2024), documentação incompleta
- **Veredicto**: Imaturo, não recomendado para produção

---

## APIs Diretas (sem intermediário)

### Instagram Graph API (gratuita)
- Conta Business/Creator obrigatória + Facebook Page vinculada
- Imagem precisa estar numa URL pública
- Limite: 25 posts/dia, 200 chamadas/hora
- Biblioteca Node.js: `instagram-graph-api-lib`
- Fluxo: POST /{ig-user-id}/media → POST /{ig-user-id}/media_publish

### TikTok Content Posting API (gratuita)
- Suporta fotos (até 35 por post) e vídeos
- Sem auditoria do app: posts ficam privados
- Auditoria leva 2-4 semanas
- Sem SDK oficial robusto — HTTP direto (OAuth2 + REST)
- Endpoint: POST /v2/post/publish/content/init/
- Rate limits: 6 req/min por token, ~15 posts/dia

---

## Bibliotecas

### Instagram (Node.js)
- `instagram-graph-api-lib` (oficial, MIT) - Recomendado
- `instagram-graph-api` (npm)
- Facebook JS SDK oficial (Meta)

### TikTok
- Sem SDK oficial robusto para Node.js
- Integração via chamadas REST diretas ao open.tiktokapis.com

---

## Decisão
Optamos por usar as **APIs diretas** (sem Postiz) para ter controle total, integrando com Supabase como banco de dados para agendamento.
