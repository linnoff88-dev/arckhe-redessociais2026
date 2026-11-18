import { publisherService } from '../services/publisher-service.js';
import { logger } from '../utils/logger.js';

const INTERVAL_MS = 60_000; // 1 minuto

let isRunning = false;

/**
 * Worker standalone para publicacao automatica.
 * Roda a cada 1 minuto via setInterval (para VPS com PM2/systemd).
 *
 * Uso:
 *   npx tsx src/workers/publish-worker.ts
 *   # ou com PM2:
 *   pm2 start dist/workers/publish-worker.js --name "publish-worker"
 */
async function runCycle(): Promise<void> {
  if (isRunning) {
    logger.warn('Worker: ciclo anterior ainda em execucao, pulando');
    return;
  }

  isRunning = true;

  try {
    const stats = await publisherService.runPublishCycle();

    if (stats.processed > 0) {
      logger.info('Worker: ciclo concluido', stats);
    }
  } catch (error) {
    logger.error('Worker: erro no ciclo', {
      error: error instanceof Error ? error.message : String(error),
    });
  } finally {
    isRunning = false;
  }
}

function start(): void {
  logger.info('Worker: iniciando publish-worker', {
    intervalMs: INTERVAL_MS,
    pid: process.pid,
  });

  // Executar imediatamente na inicializacao
  runCycle();

  // Agendar execucao a cada 1 minuto
  const intervalId = setInterval(runCycle, INTERVAL_MS);

  // Graceful shutdown
  const shutdown = (signal: string): void => {
    logger.info(`Worker: recebido ${signal}, encerrando...`);
    clearInterval(intervalId);

    // Aguardar ciclo atual terminar (max 30s)
    const shutdownTimeout = setTimeout(() => {
      logger.warn('Worker: timeout no shutdown, forcando saida');
      process.exit(1);
    }, 30_000);

    const checkRunning = setInterval(() => {
      if (!isRunning) {
        clearInterval(checkRunning);
        clearTimeout(shutdownTimeout);
        logger.info('Worker: encerrado com sucesso');
        process.exit(0);
      }
    }, 500);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

// Iniciar worker
start();
