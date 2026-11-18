import { supabase } from '../db/supabase.js';
import { logger } from '../utils/logger.js';
import type { Post, PostPlatform, Platform, Media } from '../types/index.js';

/**
 * Servico de agendamento.
 * Busca posts pendentes no Supabase e gerencia status.
 */
export const scheduler = {
  /**
   * Busca posts com status='pending' e scheduled_at <= NOW().
   * Retorna posts prontos para serem publicados.
   */
  async getPendingPosts(): Promise<Post[]> {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_at', now)
      .order('scheduled_at', { ascending: true })
      .limit(10); // Processar no maximo 10 por ciclo

    if (error) {
      logger.error('Scheduler: erro ao buscar posts pendentes', { error: error.message });
      throw new Error(`Falha ao buscar posts pendentes: ${error.message}`);
    }

    if (data && data.length > 0) {
      logger.info('Scheduler: posts pendentes encontrados', { count: data.length });
    }

    return (data ?? []) as Post[];
  },

  /**
   * Busca as plataformas pendentes de um post.
   */
  async getPostPlatforms(postId: string): Promise<(PostPlatform & { platform: Platform })[]> {
    const { data, error } = await supabase
      .from('post_platforms')
      .select(`
        *,
        platform:platforms(*)
      `)
      .eq('post_id', postId)
      .eq('status', 'pending');

    if (error) {
      logger.error('Scheduler: erro ao buscar plataformas do post', {
        postId,
        error: error.message,
      });
      throw new Error(`Falha ao buscar plataformas do post: ${error.message}`);
    }

    return (data ?? []) as (PostPlatform & { platform: Platform })[];
  },

  /**
   * Busca as midias associadas a um post.
   */
  async getPostMedia(postId: string): Promise<Media[]> {
    const { data, error } = await supabase
      .from('media')
      .select('*')
      .eq('post_id', postId)
      .order('sort_order', { ascending: true });

    if (error) {
      logger.error('Scheduler: erro ao buscar midias do post', {
        postId,
        error: error.message,
      });
      throw new Error(`Falha ao buscar midias do post: ${error.message}`);
    }

    return (data ?? []) as Media[];
  },

  /**
   * Marca um post como 'processing' para evitar processamento duplicado.
   */
  async markAsProcessing(postId: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .update({ status: 'processing' })
      .eq('id', postId)
      .eq('status', 'pending'); // Condicao para evitar race condition

    if (error) {
      logger.error('Scheduler: erro ao marcar post como processing', {
        postId,
        error: error.message,
      });
      throw new Error(`Falha ao marcar post como processing: ${error.message}`);
    }
  },

  /**
   * Marca um post com seu status final apos publicacao.
   */
  async markAsPublished(postId: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .update({ status: 'published' })
      .eq('id', postId);

    if (error) {
      logger.error('Scheduler: erro ao marcar post como published', {
        postId,
        error: error.message,
      });
    }
  },

  /**
   * Marca um post como parcialmente publicado (algumas plataformas falharam).
   */
  async markAsPartial(postId: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .update({ status: 'partial' })
      .eq('id', postId);

    if (error) {
      logger.error('Scheduler: erro ao marcar post como partial', {
        postId,
        error: error.message,
      });
    }
  },

  /**
   * Marca um post como falho.
   */
  async markAsFailed(postId: string, errorMessage: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .update({
        status: 'failed',
        metadata: { last_error: errorMessage },
      })
      .eq('id', postId);

    if (error) {
      logger.error('Scheduler: erro ao marcar post como failed', {
        postId,
        error: error.message,
      });
    }
  },

  /**
   * Atualiza o status de uma post_platform individual.
   */
  async updatePostPlatformStatus(
    postPlatformId: string,
    status: 'published' | 'failed',
    details: {
      externalId?: string;
      externalUrl?: string;
      errorMessage?: string;
    } = {},
  ): Promise<void> {
    const updateData: Record<string, unknown> = { status };

    if (status === 'published') {
      updateData.published_at = new Date().toISOString();
    }
    if (details.externalId) {
      updateData.external_id = details.externalId;
    }
    if (details.externalUrl) {
      updateData.external_url = details.externalUrl;
    }
    if (details.errorMessage) {
      updateData.error_message = details.errorMessage;
    }

    const { error } = await supabase
      .from('post_platforms')
      .update(updateData)
      .eq('id', postPlatformId);

    if (error) {
      logger.error('Scheduler: erro ao atualizar status da post_platform', {
        postPlatformId,
        error: error.message,
      });
    }
  },

  /**
   * Registra um log de publicacao.
   */
  async createPublishLog(
    postPlatformId: string,
    action: string,
    status: 'success' | 'error',
    details: {
      requestPayload?: Record<string, unknown>;
      responsePayload?: Record<string, unknown>;
      errorMessage?: string;
    } = {},
  ): Promise<void> {
    const { error } = await supabase
      .from('publish_logs')
      .insert({
        post_platform_id: postPlatformId,
        action,
        status,
        request_payload: details.requestPayload ?? null,
        response_payload: details.responsePayload ?? null,
        error_message: details.errorMessage ?? null,
      });

    if (error) {
      logger.error('Scheduler: erro ao criar publish log', {
        postPlatformId,
        error: error.message,
      });
    }
  },
};
