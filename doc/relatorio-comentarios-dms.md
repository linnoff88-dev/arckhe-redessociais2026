# Relatório: APIs de Comentários e DMs — Instagram e TikTok

Data: 2026-03-11

---

## Instagram (Graph API)

### Comentários
- **Ler**: GET /{ig-media-id}/comments — Permissêo: `instagram_business_manage_comments`
- **Responder**: POST /{ig-comment-id}/replies — Mesma permissêo
- **Ocultar/Deletar**: POST /{ig-comment-id}?hide=true / DELETE /{ig-comment-id}
- Campos: id, text, timestamp, username, from, like_count, hidden, parent_id, replies

### DMs (via Messenger Platform)
- **Ler**: Webhooks em tempo real + GET /me/conversations + GET /{conversation-id}/messages
- **Enviar**: POST /me/messages — Permissêo: `instagram_business_manage_messages`
- **Janela de 24h**: Só pode enviar se o usuário interagiu nas últimas 24h
- **Tipos**: Texto (1000 chars), imagens (8MB), áudio/vídeo (25MB), quick replies (13 opções)
- **Rate limit**: 200 DMs automatizados/hora por conta

### Requisitos
- Conta Business/Creator + Facebook Page
- App Review da Meta para acesso avançado (produçêo)
- Rate limit geral: 200 chamadas/hora (reduzido em 2026)

---

## TikTok

### Comentários
- **Ler**: Via Research API (fluxo assíncrono) — acesso restrito a pesquisadores
- **Responder**: NêO DISPONÍVEL via API oficial
- Escopo: `research.data.basic`

### DMs (Business Messaging API)
- **Ler/Enviar**: Via business-api.tiktok.com com webhooks
- **Janela de 48h** (mais longa que Instagram)
- **Requer**: Conta TikTok Business verificada + aprovaçêo manual
- **Bloqueado na EU, EEA, Suíça, UK e EUA** — funciona no Brasil
- Suporta: texto, imagens, posts compartilhados, templates interativos

---

## Ferramenta Recomendada: Chatwoot

- **GitHub**: chatwoot/chatwoot (20k+ stars, MIT)
- **Self-hosted**: Sim (Docker)
- **Instagram**: DMs, respostas a Stories, menções
- **TikTok**: Suporte nativo desde dez/2025 (Business Messaging API)
- **Também suporta**: WhatsApp, Telegram, Facebook Messenger, email, live chat
- Funciona como inbox unificado

---

## Decisêo
Usaremos o Chatwoot self-hosted como sistema separado para gerenciar comentários e DMs.
