import { supabase } from '../../db/supabase.js';
import { logger } from '../../utils/logger.js';
import type { CreatePostRequest, Post, PostType } from '../../types/index.js';

const VALID_POST_TYPES: PostType[] = ['image', 'video', 'carousel', 'text'];

/**
 * Handler para criar um post agendado.
 * Endpoint: POST /api/posts
 *
 * Body (JSON):
 * {
 *   "caption": "Legenda do post",
 *   "hashtags": ["marketing", "design"],
 *   "scheduled_at": "2026-03-15T10:00:00Z",
 *   "platform_ids": ["uuid-instagram", "uuid-tiktok"],
 *   "media_urls": ["https://storage.supabase.co/.../image.jpg"],
 *   "post_type": "image",
 *   "metadata": {}
 * }
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as CreatePostRequest;

    // Validacoes
    const validationError = validateRequest(body);
    if (validationError) {
      return new Response(
        JSON.stringify({ error: validationError }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Verificar se as plataformas existem e estao ativas
    const { data: platforms, error: platformError } = await supabase
      .from('platforms')
      .select('id, name, display_name, is_active')
      .in('id', body.platform_ids);

    if (platformError) {
      throw new Error(`Erro ao buscar plataformas: ${platformError.message}`);
    }

    if (!platforms || platforms.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Nenhuma plataforma encontrada com os IDs fornecidos' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const inactivePlatforms = platforms.filter((p) => !p.is_active);
    if (inactivePlatforms.length > 0) {
      return new Response(
        JSON.stringify({
          error: `Plataformas desativadas: ${inactivePlatforms.map((p) => p.display_name).join(', ')}`,
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Criar o post
    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert({
        caption: body.caption,
        hashtags: body.hashtags ?? [],
        scheduled_at: body.scheduled_at,
        status: 'pending',
        post_type: body.post_type ?? 'image',
        metadata: body.metadata ?? {},
      })
      .select()
      .single();

    if (postError || !post) {
      throw new Error(`Erro ao criar post: ${postError?.message ?? 'Dados nao retornados'}`);
    }

    const createdPost = post as Post;

    // Criar post_platforms (relacao N:N)
    const postPlatformsData = platforms.map((platform) => ({
      post_id: createdPost.id,
      platform_id: platform.id,
      status: 'pending' as const,
    }));

    const { error: ppError } = await supabase
      .from('post_platforms')
      .insert(postPlatformsData);

    if (ppError) {
      // Limpar post criado em caso de erro
      await supabase.from('posts').delete().eq('id', createdPost.id);
      throw new Error(`Erro ao associar plataformas: ${ppError.message}`);
    }

    // Criar registros de midia (se URLs fornecidas)
    if (body.media_urls && body.media_urls.length > 0) {
      const mediaData = body.media_urls.map((url, index) => ({
        post_id: createdPost.id,
        file_path: url,
        public_url: url,
        mime_type: inferMimeType(url),
        sort_order: index,
      }));

      const { error: mediaError } = await supabase
        .from('media')
        .insert(mediaData);

      if (mediaError) {
        logger.warn('Erro ao criar registros de midia (post criado com sucesso)', {
          postId: createdPost.id,
          error: mediaError.message,
        });
      }
    }

    logger.info('API: post agendado criado', {
      postId: createdPost.id,
      scheduledAt: body.scheduled_at,
      platforms: platforms.map((p) => p.name),
    });

    return new Response(
      JSON.stringify({
        success: true,
        post: createdPost,
        platforms: platforms.map((p) => ({
          id: p.id,
          name: p.name,
          display_name: p.display_name,
        })),
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('API: erro ao criar post', { error: errorMessage });

    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
}

function validateRequest(body: CreatePostRequest): string | null {
  if (!body.caption || body.caption.trim() === '') {
    return 'Campo "caption" e obrigatorio';
  }

  if (!body.scheduled_at) {
    return 'Campo "scheduled_at" e obrigatorio';
  }

  const scheduledDate = new Date(body.scheduled_at);
  if (isNaN(scheduledDate.getTime())) {
    return 'Campo "scheduled_at" deve ser uma data ISO 8601 valida';
  }

  if (!body.platform_ids || body.platform_ids.length === 0) {
    return 'Campo "platform_ids" deve conter ao menos um ID de plataforma';
  }

  if (body.post_type && !VALID_POST_TYPES.includes(body.post_type)) {
    return `Campo "post_type" invalido. Valores aceitos: ${VALID_POST_TYPES.join(', ')}`;
  }

  return null;
}

function inferMimeType(url: string): string {
  const lower = url.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  return 'application/octet-stream';
}
