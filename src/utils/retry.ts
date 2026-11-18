import { logger } from './logger.js';

interface RetryOptions {
  /** Numero maximo de tentativas (incluindo a primeira) */
  maxAttempts: number;
  /** Delay base em ms entre tentativas */
  baseDelayMs: number;
  /** Fator multiplicador para backoff exponencial */
  backoffFactor: number;
  /** Delay maximo em ms */
  maxDelayMs: number;
  /** Nome da operacao para logs */
  operationName?: string;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxAttempts: 3,
  baseDelayMs: 1000,
  backoffFactor: 2,
  maxDelayMs: 30000,
  operationName: 'operation',
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executa uma funcao com retry e backoff exponencial.
 *
 * @param fn - Funcao async a ser executada
 * @param options - Configuracoes de retry
 * @returns Resultado da funcao
 * @throws Ultimo erro apos esgotar todas as tentativas
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options?: Partial<RetryOptions>,
): Promise<T> {
  const opts: RetryOptions = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt === opts.maxAttempts) {
        logger.error(`${opts.operationName}: falhou apos ${opts.maxAttempts} tentativas`, {
          error: lastError.message,
        });
        throw lastError;
      }

      const delay = Math.min(
        opts.baseDelayMs * Math.pow(opts.backoffFactor, attempt - 1),
        opts.maxDelayMs,
      );

      logger.warn(`${opts.operationName}: tentativa ${attempt}/${opts.maxAttempts} falhou, retentando em ${delay}ms`, {
        error: lastError.message,
        attempt,
        nextDelayMs: delay,
      });

      await sleep(delay);
    }
  }

  // Nunca deve chegar aqui, mas TypeScript precisa
  throw lastError ?? new Error('Retry falhou sem erro capturado');
}
