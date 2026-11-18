import { publisherService } from '../../services/publisher-service.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';

/**
 * Handler para Vercel Cron Job.
 * Endpoint: GET /api/cron/publish
 *
 * Configurado no vercel.json para rodar a cada 1 minuto.
 * Protegido por CRON_SECRET para evitar execucoes nao autorizadas.
 *
 * Vercel envia o header `authorization: Bearer <CRON_SECRET>` automaticamente.
 */
export async function GET(request: Request): Promise<Response> {
  try {
    // Verificar autenticacao do cron
    if (env.CRON_SECRET) {
      const authHeader = request.headers.get('authorization');
      if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
        logger.warn('Cron: tentativa de acesso nao autorizado');
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    logger.info('Cron: executando ciclo de publicacao');

    const stats = await publisherService.runPublishCycle();

    return new Response(
      JSON.stringify({
        success: true,
        stats,
        executedAt: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('Cron: erro no ciclo de publicacao', { error: errorMessage });

    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
}
