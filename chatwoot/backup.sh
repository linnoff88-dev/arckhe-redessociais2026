#!/usr/bin/env bash
# =============================================================================
# Chatwoot — Script de Backup do PostgreSQL
# =============================================================================
# Uso:
#   ./backup.sh                    # Backup manual
#   crontab -e                     # Para backup automático, adicione:
#   0 3 * * * /caminho/chatwoot/backup.sh >> /var/log/chatwoot-backup.log 2>&1
# =============================================================================

set -euo pipefail

# Diretório onde este script está localizado
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Configurações
BACKUP_DIR="$SCRIPT_DIR/backups"
CONTAINER_NAME="chatwoot-postgres"
DB_USER="chatwoot"
DB_NAME="chatwoot"
RETENTION_DAYS=30
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/chatwoot_backup_${TIMESTAMP}.sql.gz"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] ${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] ${GREEN}[OK]${NC} $1"
}

log_error() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] ${RED}[ERRO]${NC} $1"
}

# -----------------------------------------------------------------------------
# 1. Verificar se o container do PostgreSQL está rodando
# -----------------------------------------------------------------------------
log_info "Verificando container do PostgreSQL..."

CONTAINER_STATUS=$(docker inspect --format='{{.State.Status}}' "$CONTAINER_NAME" 2>/dev/null || echo "not_found")

if [ "$CONTAINER_STATUS" != "running" ]; then
    log_error "Container '$CONTAINER_NAME' nêo está rodando (status: $CONTAINER_STATUS)"
    log_error "Inicie os serviços com: docker compose up -d"
    exit 1
fi

log_info "Container '$CONTAINER_NAME' está rodando"

# -----------------------------------------------------------------------------
# 2. Criar diretório de backups se nêo existir
# -----------------------------------------------------------------------------
mkdir -p "$BACKUP_DIR"

# -----------------------------------------------------------------------------
# 3. Executar o dump do PostgreSQL
# -----------------------------------------------------------------------------
log_info "Iniciando backup do banco de dados '$DB_NAME'..."

if docker exec "$CONTAINER_NAME" pg_dump -U "$DB_USER" -d "$DB_NAME" --no-owner --clean --if-exists | gzip > "$BACKUP_FILE"; then
    BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    log_success "Backup concluído: $BACKUP_FILE ($BACKUP_SIZE)"
else
    log_error "Falha ao criar backup!"
    # Remover arquivo parcial se existir
    rm -f "$BACKUP_FILE"
    exit 1
fi

# Verificar se o arquivo nêo está vazio
if [ ! -s "$BACKUP_FILE" ]; then
    log_error "Arquivo de backup está vazio — algo deu errado."
    rm -f "$BACKUP_FILE"
    exit 1
fi

# -----------------------------------------------------------------------------
# 4. Remover backups antigos (mais de RETENTION_DAYS dias)
# -----------------------------------------------------------------------------
log_info "Removendo backups com mais de $RETENTION_DAYS dias..."

DELETED_COUNT=0
while IFS= read -r -d '' old_backup; do
    rm -f "$old_backup"
    log_info "Removido: $(basename "$old_backup")"
    DELETED_COUNT=$((DELETED_COUNT + 1))
done < <(find "$BACKUP_DIR" -name "chatwoot_backup_*.sql.gz" -type f -mtime +"$RETENTION_DAYS" -print0 2>/dev/null)

if [ "$DELETED_COUNT" -gt 0 ]; then
    log_info "$DELETED_COUNT backup(s) antigo(s) removido(s)"
else
    log_info "Nenhum backup antigo para remover"
fi

# -----------------------------------------------------------------------------
# 5. Listar backups existentes
# -----------------------------------------------------------------------------
TOTAL_BACKUPS=$(find "$BACKUP_DIR" -name "chatwoot_backup_*.sql.gz" -type f | wc -l)
TOTAL_SIZE=$(du -sh "$BACKUP_DIR" 2>/dev/null | cut -f1)

echo ""
log_success "Backup finalizado com sucesso!"
log_info "Total de backups: $TOTAL_BACKUPS (ocupando $TOTAL_SIZE)"
echo ""
echo "  Para restaurar este backup:"
echo "  gunzip < $BACKUP_FILE | docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME"
echo ""
