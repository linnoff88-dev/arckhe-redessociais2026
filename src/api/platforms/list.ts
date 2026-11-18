import { supabase } from '../../db/supabase.js';
import { logger } from '../../utils/logger.js';
import type { PlatformListResponse } from '../../types/index.js';

/**
 * Handler para listar plataformas configuradas.
 * Endpoint: GET /api/platforms
 *
 * Retorna apenas dados publicos (sem credenciais/tokens).
 */
export async function GET(_request: Request): Promise<Response> {
  try {
    const { data, error } = await supabase
      .from('platforms')
      .select('id, name, display_name, is_active, token_expires_at')
      .order('name', { ascending: true });

    if (error) {
      throw new Error(`Erro ao listar plataformas: ${error.message}`);
    }

    const response: PlatformListResponse = {
      platforms: data ?? [],
    };

    return new Response(
      JSON.stringify(response),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('API: erro ao listar plataformas', { error: errorMessage });

    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
}
