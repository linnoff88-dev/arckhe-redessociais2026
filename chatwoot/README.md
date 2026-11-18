# Chatwoot — Inbox Unificado para Redes Sociais

Chatwoot self-hosted para gerenciar DMs e comentários de Instagram e TikTok num inbox unificado, com suporte a múltiplos canais (WhatsApp, Telegram, etc).

## Arquitetura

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
│        │ - DMs         │                                 │
│        │ - Comentários │                                 │
│        │ - Menções     │                                 │
│        └───────────────┘                                 │
│                                                          │
│  Componentes Docker:                                     │
│  ├── chatwoot-web     (Rails, porta 3000)                │
│  ├── chatwoot-worker  (Sidekiq)                          │
│  ├── chatwoot-postgres (PostgreSQL 17)                   │
│  └── chatwoot-redis   (Redis 7.2)                        │
└──────────────────────────────────────────────────────────┘
```

## Pre-requisitos

| Recurso | Minimo | Recomendado |
|---------|--------|-------------|
| RAM | 2 GB | 4 GB |
| vCPUs | 2 | 4 |
| Disco | 20 GB SSD | 40 GB SSD |
| OS | Ubuntu 22.04+ | Ubuntu 24.04 |
| IP fixo | Sim | Sim |
| Dominio | Sim (HTTPS obrigatorio) | Sim |

Software necessario:
- Docker Engine 24+
- Docker Compose v2 (integrado ao Docker)
- Dominio apontando para o IP do servidor
- Porta 80 e 443 abertas no firewall

## Instalacao Passo-a-Passo

### 1. Instalar Docker (se ainda nao tiver)

```bash
# Instalar Docker
curl -fsSL https://get.docker.com | sh

# Adicionar seu usuario ao grupo docker
sudo usermod -aG docker $USER

# Relogar para aplicar o grupo
newgrp docker
```

### 2. Clonar e configurar

```bash
# Entrar no diretorio do chatwoot
cd chatwoot/

# Copiar o arquivo de configuracao
cp .env.example .env

# Editar as configuracoes (pelo menos FRONTEND_URL e POSTGRES_PASSWORD)
nano .env
```

### 3. Executar o setup

```bash
# Tornar o script executavel (se necessario)
chmod +x setup.sh

# Rodar o setup
./setup.sh
```

O script vai:
1. Verificar Docker e Docker Compose
2. Criar `.env` se nao existir
3. Gerar `SECRET_KEY_BASE` automaticamente
4. Subir os containers
5. Aguardar os servicos ficarem saudaveis
6. Executar as migrations do banco de dados
7. Mostrar as URLs de acesso

### 4. Criar conta admin

Acesse `http://SEU_IP:3000` e crie sua conta de administrador.

### 5. Configurar HTTPS

Veja a secao "Configurar HTTPS" abaixo.

## Configurar Instagram

### Pre-requisitos Instagram

1. Conta Instagram **Business** ou **Creator**
2. Pagina do Facebook vinculada a conta Instagram
3. App no [Meta for Developers](https://developers.facebook.com/)

### Passo-a-passo

1. **Criar App no Meta for Developers**
   - Acesse https://developers.facebook.com/apps/
   - Clique em "Criar App"
   - Selecione "Business" como tipo
   - Preencha nome e email de contato

2. **Adicionar produto Instagram Messaging**
   - No painel do app, va em "Adicionar Produtos"
   - Adicione "Instagram" (Messenger Platform)
   - Isso habilita o recebimento de DMs via webhook

3. **Configurar permissoes**
   - Va em "Permissoes e Recursos"
   - Solicite as permissoes:
     - `instagram_business_manage_messages` (DMs)
     - `instagram_basic` (informacoes da conta)
     - `pages_manage_metadata` (gerenciar pagina)

4. **Configurar webhooks**
   - No Meta for Developers, va em Instagram > Webhooks
   - URL do callback: `https://chat.seudominio.com/webhooks/instagram`
   - Token de verificacao: o valor de `IG_VERIFY_TOKEN` do seu `.env`
   - Assine os campos: `messages`, `messaging_postbacks`, `message_deliveries`

5. **Conectar no Chatwoot**
   - No Chatwoot, va em Configuracoes > Caixas de Entrada > Adicionar
   - Selecione "Instagram"
   - Insira o Page Access Token e App ID/Secret
   - Siga as instrucoes na tela

6. **Submeter App Review**
   - Obrigatorio para producao
   - Va em "App Review" no Meta for Developers
   - Submeta as permissoes para revisao
   - Precisa demonstrar: fluxo funcional, politica de privacidade, URL publica
   - Tempo estimado: 1-4 semanas

### Testar Instagram

1. Envie uma DM para sua conta Instagram Business
2. A mensagem deve aparecer no inbox do Chatwoot
3. Responda pelo Chatwoot e verifique se chega no Instagram

## Configurar TikTok

### Pre-requisitos TikTok

1. Conta TikTok **Business** verificada
2. Acesso ao [TikTok Developer Portal](https://developers.tiktok.com/)
3. **Verificar disponibilidade regional**: nao funciona na EU, EUA ou UK. Funciona no Brasil.

### Passo-a-passo

1. **Registrar no TikTok Developer Portal**
   - Acesse https://developers.tiktok.com/
   - Crie uma conta de desenvolvedor
   - Vincule a conta Business

2. **Criar App com Business Messaging API**
   - Va em "Manage Apps" > "Create App"
   - Selecione "Business Messaging API" como produto
   - Preencha as informacoes do app

3. **Configurar webhooks**
   - URL do webhook: `https://chat.seudominio.com/webhooks/tiktok`
   - Configure os eventos: `direct_message`
   - O TikTok fara uma validacao do endpoint

4. **Solicitar aprovacao**
   - O TikTok exige aprovacao manual
   - Preencha o formulario com detalhes do uso
   - Aguarde a aprovacao (pode levar dias/semanas)

5. **Conectar no Chatwoot**
   - No Chatwoot, va em Configuracoes > Caixas de Entrada
   - Adicione um canal "API" personalizado ou use integracao nativa (se disponivel)
   - Configure com as credenciais do TikTok

### Limitacoes do TikTok

- **Apenas DMs**: a API do TikTok nao permite gerenciar comentarios
- **Janela de 48h**: so pode responder DMs recebidas nas ultimas 48 horas
- **Bloqueio regional**: nao funciona para contas na EU, EUA e UK

## Configurar HTTPS

HTTPS e **obrigatorio** para webhooks do Instagram e TikTok.

### Opcao 1: Caddy (recomendado, mais simples)

O Caddy obtem e renova certificados SSL automaticamente.

```bash
# Instalar Caddy
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install caddy

# Copiar a configuracao de exemplo
sudo cp Caddyfile.example /etc/caddy/Caddyfile

# Editar com seu dominio real
sudo nano /etc/caddy/Caddyfile

# Reiniciar o Caddy
sudo systemctl restart caddy
sudo systemctl enable caddy
```

Exemplo de Caddyfile:

```
chat.seudominio.com {
    reverse_proxy localhost:3000 {
        header_up X-Real-IP {remote_host}
        header_up X-Forwarded-For {remote_host}
        header_up X-Forwarded-Proto {scheme}
    }
    encode gzip zstd
}
```

### Opcao 2: Nginx + Let's Encrypt

```bash
# Instalar Nginx e Certbot
sudo apt install -y nginx certbot python3-certbot-nginx

# Copiar a configuracao de exemplo
sudo cp nginx.example.conf /etc/nginx/sites-available/chatwoot

# Editar com seu dominio real
sudo nano /etc/nginx/sites-available/chatwoot

# Ativar o site
sudo ln -s /etc/nginx/sites-available/chatwoot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Obter certificado SSL
sudo certbot --nginx -d chat.seudominio.com

# O Certbot configura renovacao automatica
sudo systemctl enable certbot.timer
```

### Atualizar FRONTEND_URL

Apos configurar HTTPS, atualize o `.env`:

```bash
# Editar .env
nano .env
# Alterar FRONTEND_URL para: https://chat.seudominio.com

# Reiniciar o Chatwoot
docker compose restart
```

## Backup e Restore

### Backup manual

```bash
./backup.sh
```

Os backups sao salvos em `chatwoot/backups/` com timestamp no nome.

### Backup automatico (cron)

```bash
# Editar o crontab
crontab -e

# Adicionar (backup diario as 3h da manha):
0 3 * * * /caminho/completo/chatwoot/backup.sh >> /var/log/chatwoot-backup.log 2>&1
```

### Restore

```bash
# Listar backups disponiveis
ls -la backups/

# Restaurar um backup especifico
gunzip < backups/chatwoot_backup_20260312_030000.sql.gz | docker exec -i chatwoot-postgres psql -U chatwoot -d chatwoot
```

### Retencao

O script de backup remove automaticamente backups com mais de 30 dias.

## Comandos Uteis

### Logs

```bash
# Ver logs do Chatwoot web (em tempo real)
docker logs -f chatwoot-web

# Ver logs do worker (Sidekiq)
docker logs -f chatwoot-worker

# Ver logs de todos os servicos
docker compose logs -f

# Ver ultimas 100 linhas
docker logs --tail 100 chatwoot-web
```

### Gerenciamento

```bash
# Parar todos os servicos
docker compose down

# Reiniciar todos os servicos
docker compose restart

# Reiniciar apenas o web
docker compose restart chatwoot-web

# Ver status dos containers
docker compose ps

# Abrir console Rails (para comandos avancados)
docker compose exec chatwoot-web bundle exec rails console
```

### Atualizar o Chatwoot

```bash
# Fazer backup antes de atualizar!
./backup.sh

# Baixar nova imagem
docker compose pull

# Reiniciar com a nova versao
docker compose up -d

# Executar migrations (se houver)
docker compose exec chatwoot-web bundle exec rails db:chatwoot_prepare
```

### Gerenciar usuarios via console

```bash
# Abrir console Rails
docker compose exec chatwoot-web bundle exec rails console

# Dentro do console:
# Criar super admin
SuperAdmin.create!(email: 'admin@seudominio.com', password: 'senha_segura', name: 'Admin')

# Resetar senha de um usuario
user = User.find_by(email: 'admin@seudominio.com')
user.update!(password: 'nova_senha')
```

## Troubleshooting

### Container nao inicia

```bash
# Verificar logs do container
docker logs chatwoot-web

# Verificar se as portas estao livres
sudo lsof -i :3000

# Verificar se o Docker tem espaco em disco
docker system df
```

### Erro de conexao com banco de dados

```bash
# Verificar se o PostgreSQL esta rodando
docker compose ps chatwoot-postgres

# Verificar health do PostgreSQL
docker inspect chatwoot-postgres | grep -A5 Health

# Testar conexao manualmente
docker compose exec chatwoot-postgres psql -U chatwoot -d chatwoot -c "SELECT 1;"
```

### Webhooks nao funcionam

1. **Verifique HTTPS**: webhooks do Instagram e TikTok exigem HTTPS valido
2. **Verifique a URL**: deve ser acessivel publicamente
3. **Verifique o firewall**: portas 80 e 443 devem estar abertas
4. **Teste o endpoint**:
   ```bash
   curl -I https://chat.seudominio.com
   ```
5. **Verifique os logs**: `docker logs -f chatwoot-web | grep webhook`

### Chatwoot lento ou sem resposta

```bash
# Verificar uso de recursos
docker stats

# Verificar se o Sidekiq esta processando filas
docker logs chatwoot-worker | tail -20

# Reiniciar os servicos
docker compose restart

# Limpar cache se necessario
docker compose exec chatwoot-web bundle exec rails runner "Rails.cache.clear"
```

### Erro nas migrations

```bash
# Rodar migrations novamente
docker compose exec chatwoot-web bundle exec rails db:chatwoot_prepare

# Se der erro de banco ja existente, e normal — as migrations sao idempotentes

# Para um reset completo (CUIDADO: apaga todos os dados!):
# docker compose down -v
# docker compose up -d
# docker compose exec chatwoot-web bundle exec rails db:chatwoot_prepare
```

### Falta de espaco em disco

```bash
# Limpar imagens Docker antigas
docker image prune -a

# Limpar volumes nao utilizados
docker volume prune

# Verificar tamanho dos backups
du -sh backups/
```
