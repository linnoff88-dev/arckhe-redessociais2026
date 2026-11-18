import { supabase } from '../../../db/supabase.js';
import { logger } from '../../../utils/logger.js';
import type { PostStatusResponse, Post, PostPlatform, Platform, Media } from '../../../types/index.js';

/**
 * Handler para consultar o status de um post e de cada plataforma.
 * Endpoint: GET /api/posts/:id/status
 */
export async function GET(request: Request): Promise<Response> {
  try {
    // Extrair ID da URL
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    // Espera URL no formato /api/posts/{id}/status
    const postId = pathParts[pathParts.length - 2];

    if (!postId || postId === 'posts') {
      return new Response(
        JSON.stringify({ error: 'ID do post nao fornecido' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Buscar post
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select('*')
      .eq('id', postId)
      .single();

    if (postError || !post) {
      return new Response(
        JSON.stringify({ error: 'Post nao encontrado' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Buscar post_platforms com dados da plataforma
    const { data: postPlatforms, error: ppError } = await supabase
      .from('post_platforms')
      .select(`
        *,
        platform:platforms(id, name, display_name)
      `)
      .eq('post_id', postId);

    if (ppError) {
      throw new Error(`Erro ao buscar plataformas do post: ${ppError.message}`);
    }

    // Buscar midias
    const { data: mediaList, error: mediaError } = await supabase
      .from('media')
      .select('*')
      .eq('post_id', postId)
      .order('sort_order', { ascending: true });

    if (mediaError) {
      throw new Error(`Erro ao buscar midias do post: ${mediaError.message}`);
    }

    const response: PostStatusResponse = {
      post: post as Post,
      platforms: (postPlatforms ?? []) as (PostPlatform & {
        platform: Pick<Platform, 'id' | 'name' | 'display_name'>;
      })[],
      media: (mediaList ?? []) as Media[],
    };

    return new Response(
      JSON.stringify(response),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('API: erro ao consultar status do post', { error: errorMessage });

    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
}
