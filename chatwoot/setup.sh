#!/usr/bin/env bash
# =============================================================================
# Chatwoot — Script de Setup
# Instala e configura o Chatwoot via Docker Compose
# =============================================================================
# Uso: ./setup.sh
# Este script é idempotente — pode ser executado múltiplas vezes com segurança.
# =============================================================================

set -euo pipefail

# Diretório onde este script está localizado
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # Sem cor

# Funções auxiliares
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[OK]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[AVISO]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERRO]${NC} $1"
}

# -----------------------------------------------------------------------------
# 1. Verificar pré-requisitos
# -----------------------------------------------------------------------------
log_info "Verificando pré-requisitos..."

# Verificar Docker
if ! command -v docker &> /dev/null; then
    log_error "Docker não está instalado."
    echo "  Instale com: curl -fsSL https://get.docker.com | sh"
    echo "  Depois adicione seu usuário ao grupo docker: sudo usermod -aG docker \$USER"
    exit 1
fi
log_success "Docker encontrado: $(docker --version)"

# Verificar Docker Compose (v2 integrado ao Docker CLI)
if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
    log_success "Docker Compose encontrado: $(docker compose version --short)"
elif command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
    log_success "Docker Compose encontrado: $(docker-compose --version)"
else
    log_error "Docker Compose não está instalado."
    echo "  O Docker Compose v2 vem integrado ao Docker Engine."
    echo "  Atualize o Docker ou instale o plugin: sudo apt install docker-compose-plugin"
    exit 1
fi

# Verificar se o Docker está rodando
if ! docker info &> /dev/null; then
    log_error "O daemon do Docker não está rodando."
    echo "  Inicie com: sudo systemctl start docker"
    exit 1
fi
log_success "Docker daemon está rodando"

# -----------------------------------------------------------------------------
# 2. Configurar arquivo .env
# -----------------------------------------------------------------------------
log_info "Verificando arquivo de configuração .env..."

if [ ! -f "$SCRIPT_DIR/.env" ]; then
    if [ -f "$SCRIPT_DIR/.env.example" ]; then
        cp "$SCRIPT_DIR/.env.example" "$SCRIPT_DIR/.env"
        log_warn "Arquivo .env criado a partir do .env.example"
        log_warn "Edite o arquivo .env com suas configurações antes de continuar em produção."
    else
        log_error "Arquivo .env.example não encontrado!"
        exit 1
    fi
else
    log_success "Arquivo .env já existe"
fi

# -----------------------------------------------------------------------------
# 3. Gerar SECRET_KEY_BASE se não estiver definida
# -----------------------------------------------------------------------------
log_info "Verificando SECRET_KEY_BASE..."

# Lê o valor atual do SECRET_KEY_BASE
CURRENT_SECRET=$(grep -E "^SECRET_KEY_BASE=" "$SCRIPT_DIR/.env" | cut -d'=' -f2- || true)

if [ -z "$CURRENT_SECRET" ]; then
    NEW_SECRET=$(openssl rand -hex 64)
    # Substitui a linha no .env
    if grep -q "^SECRET_KEY_BASE=" "$SCRIPT_DIR/.env"; then
        sed -i "s|^SECRET_KEY_BASE=.*|SECRET_KEY_BASE=${NEW_SECRET}|" "$SCRIPT_DIR/.env"
    else
        echo "SECRET_KEY_BASE=${NEW_SECRET}" >> "$SCRIPT_DIR/.env"
    fi
    log_success "SECRET_KEY_BASE gerada automaticamente"
else
    log_success "SECRET_KEY_BASE já está definida"
fi

# -----------------------------------------------------------------------------
# 4. Subir os serviços com Docker Compose
# -----------------------------------------------------------------------------
log_info "Iniciando serviços com Docker Compose..."

$COMPOSE_CMD up -d

log_success "Containers iniciados"

# -----------------------------------------------------------------------------
# 5. Aguardar serviços ficarem healthy
# -----------------------------------------------------------------------------
log_info "Aguardando serviços ficarem saudáveis..."

MAX_WAIT=120  # segundos
ELAPSED=0
INTERVAL=5

# Aguardar PostgreSQL
log_info "Aguardando PostgreSQL..."
while [ $ELAPSED -lt $MAX_WAIT ]; do
    PG_STATUS=$(docker inspect --format='{{.State.Health.Status}}' chatwoot-postgres 2>/dev/null || echo "not_found")
    if [ "$PG_STATUS" = "healthy" ]; then
        log_success "PostgreSQL está saudável"
        break
    fi
    sleep $INTERVAL
    ELAPSED=$((ELAPSED + INTERVAL))
done

if [ $ELAPSED -ge $MAX_WAIT ]; then
    log_error "PostgreSQL não ficou saudável após ${MAX_WAIT}s"
    log_error "Verifique os logs: docker logs chatwoot-postgres"
    exit 1
fi

# Aguardar Redis
ELAPSED=0
log_info "Aguardando Redis..."
while [ $ELAPSED -lt $MAX_WAIT ]; do
    REDIS_STATUS=$(docker inspect --format='{{.State.Health.Status}}' chatwoot-redis 2>/dev/null || echo "not_found")
    if [ "$REDIS_STATUS" = "healthy" ]; then
        log_success "Redis está saudável"
        break
    fi
    sleep $INTERVAL
    ELAPSED=$((ELAPSED + INTERVAL))
done

if [ $ELAPSED -ge $MAX_WAIT ]; then
    log_error "Redis não ficou saudável após ${MAX_WAIT}s"
    log_error "Verifique os logs: docker logs chatwoot-redis"
    exit 1
fi

# Aguardar o Chatwoot Web iniciar
ELAPSED=0
log_info "Aguardando Chatwoot Web inicializar..."
while [ $ELAPSED -lt $MAX_WAIT ]; do
    WEB_STATUS=$(docker inspect --format='{{.State.Status}}' chatwoot-web 2>/dev/null || echo "not_found")
    if [ "$WEB_STATUS" = "running" ]; then
        log_success "Chatwoot Web está rodando"
        break
    fi
    sleep $INTERVAL
    ELAPSED=$((ELAPSED + INTERVAL))
done

if [ $ELAPSED -ge $MAX_WAIT ]; then
    log_error "Chatwoot Web não iniciou após ${MAX_WAIT}s"
    log_error "Verifique os logs: docker logs chatwoot-web"
    exit 1
fi

# -----------------------------------------------------------------------------
# 6. Executar migrations do banco de dados
# -----------------------------------------------------------------------------
log_info "Executando migrations do banco de dados..."

# Aguardar mais um pouco para o Rails terminar de inicializar
sleep 10

if $COMPOSE_CMD exec -T chatwoot-web bundle exec rails db:chatwoot_prepare 2>&1; then
    log_success "Migrations executadas com sucesso"
else
    log_warn "As migrations podem já ter sido executadas anteriormente (isso é normal em re-execuções)"
fi

# -----------------------------------------------------------------------------
# 7. Mostrar informações de acesso
# -----------------------------------------------------------------------------
echo ""
echo "============================================================================="
echo -e "${GREEN}  Chatwoot instalado com sucesso!${NC}"
echo "============================================================================="
echo ""
echo "  URLs de acesso:"
echo "  ----------------------------------------"
echo -e "  Interface Web:  ${BLUE}http://localhost:3000${NC}"
echo ""

# Mostrar FRONTEND_URL se configurada
FRONTEND_URL=$(grep -E "^FRONTEND_URL=" "$SCRIPT_DIR/.env" | cut -d'=' -f2- || true)
if [ -n "$FRONTEND_URL" ] && [ "$FRONTEND_URL" != "https://chat.seudominio.com" ]; then
    echo -e "  URL pública:    ${BLUE}${FRONTEND_URL}${NC}"
    echo ""
fi

echo "  Próximos passos:"
echo "  ----------------------------------------"
echo "  1. Acesse http://localhost:3000 e crie sua conta admin"
echo "  2. Configure o domínio e HTTPS (veja Caddyfile.example ou nginx.example.conf)"
echo "  3. Atualize FRONTEND_URL no .env com seu domínio"
echo "  4. Configure os canais (Instagram, TikTok) no painel do Chatwoot"
echo ""
echo "  Comandos úteis:"
echo "  ----------------------------------------"
echo "  Ver logs:       docker logs -f chatwoot-web"
echo "  Parar:          $COMPOSE_CMD down"
echo "  Reiniciar:      $COMPOSE_CMD restart"
echo "  Backup:         ./backup.sh"
echo ""
echo "============================================================================="
