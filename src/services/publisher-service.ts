import { getPublisher, hasPublisher } from '../publishers/index.js';
import { scheduler } from './scheduler.js';
import { supabase } from '../db/supabase.js';
import { logger } from '../utils/logger.js';
import type { Post, PostPlatform, Platform, Media, PlatformName, PublishResult } from '../types/index.js';

/**
 * Servico orquestrador de publicacao.
 * Coordena o fluxo completo: busca posts pendentes, seleciona publishers,
 * publica em cada plataforma e atualiza status.
 */
export const publisherService = {
  /**
   * Executa um ciclo completo de publicacao.
   * Chamado pelo cron/worker a cada minuto.
   */
  async runPublishCycle(): Promise<{ processed: number; published: number; failed: number }> {
    const stats = { processed: 0, published: 0, failed: 0 };

    try {
      const pendingPosts = await scheduler.getPendingPosts();

      if (pendingPosts.length === 0) {
        logger.debug('PublisherService: nenhum post pendente');
        return stats;
      }

      logger.info('PublisherService: iniciando ciclo de publicacao', {
        pendingCount: pendingPosts.length,
      });

      for (const post of pendingPosts) {
        try {
          await this.processPost(post);
          stats.processed++;
        } catch (error) {
          stats.failed++;
          logger.error('PublisherService: erro ao processar post', {
            postId: post.id,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }

      stats.published = stats.processed - stats.failed;
      logger.info('PublisherService: ciclo concluido', stats);

      return stats;
    } catch (error) {
      logger.error('PublisherService: erro no ciclo de publicacao', {
        error: error instanceof Error ? error.message : String(error),
      });
      return stats;
    }
  },

  /**
   * Processa um post individual: publica em todas as plataformas associadas.
   */
  async processPost(post: Post): Promise<void> {
    logger.info('PublisherService: processando post', {
      postId: post.id,
      caption: post.caption.substring(0, 50),
      postType: post.post_type,
    });

    // Marcar como processing para evitar duplicacao
    await scheduler.markAsProcessing(post.id);

    // Buscar plataformas e midias
    const postPlatforms = await scheduler.getPostPlatforms(post.id);
    const mediaList = await scheduler.getPostMedia(post.id);

    if (postPlatforms.length === 0) {
      logger.warn('PublisherService: post sem plataformas associadas', { postId: post.id });
      await scheduler.markAsFailed(post.id, 'Nenhuma plataforma associada ao post');
      return;
    }

    if (mediaList.length === 0 && post.post_type !== 'text') {
      logger.warn('PublisherService: post sem midia', { postId: post.id });
      await scheduler.markAsFailed(post.id, 'Nenhuma midia associada ao post');
      return;
    }

    let publishedCount = 0;
    let failedCount = 0;

    // Publicar em cada plataforma
    for (const postPlatform of postPlatforms) {
      const platform = postPlatform.platform;

      try {
        const result = await this.publishToPlatform(post, postPlatform, platform, mediaList);

        if (result.success) {
          publishedCount++;
          await scheduler.updatePostPlatformStatus(postPlatform.id, 'published', {
            externalId: result.externalId,
            externalUrl: result.externalUrl,
          });
          await scheduler.createPublishLog(postPlatform.id, 'publish', 'success', {
            responsePayload: {
              externalId: result.externalId,
              externalUrl: result.externalUrl,
            },
          });
        } else {
          failedCount++;
          await scheduler.updatePostPlatformStatus(postPlatform.id, 'failed', {
            errorMessage: result.error,
          });
          await scheduler.createPublishLog(postPlatform.id, 'publish', 'error', {
            errorMessage: result.error,
          });
        }
      } catch (error) {
        failedCount++;
        const errorMessage = error instanceof Error ? error.message : String(error);

        await scheduler.updatePostPlatformStatus(postPlatform.id, 'failed', {
          errorMessage,
        });
        await scheduler.createPublishLog(postPlatform.id, 'publish', 'error', {
          errorMessage,
        });
      }
    }

    // Determinar status final do post
    if (failedCount === 0) {
      await scheduler.markAsPublished(post.id);
    } else if (publishedCount > 0) {
      await scheduler.markAsPartial(post.id);
    } else {
      await scheduler.markAsFailed(post.id, 'Todas as plataformas falharam');
    }

    logger.info('PublisherService: post processado', {
      postId: post.id,
      published: publishedCount,
      failed: failedCount,
      totalPlatforms: postPlatforms.length,
    });
  },

  /**
   * Publica em uma plataforma especifica.
   * Verifica token, renova se necessario, e chama o publisher correto.
   */
  async publishToPlatform(
    post: Post,
    _postPlatform: PostPlatform,
    platform: Platform,
    mediaList: Media[],
  ): Promise<PublishResult> {
    const platformName = platform.name as PlatformName;

    if (!hasPublisher(platformName)) {
      return {
        success: false,
        error: `Publisher nao disponivel para a plataforma: ${platformName}`,
      };
    }

    if (!platform.is_active) {
      return {
        success: false,
        error: `Plataforma ${platform.display_name} esta desativada`,
      };
    }

    const publisher = getPublisher(platformName);

    // Verificar e renovar token se necessario
    await this.ensureValidToken(platform, publisher);

    // Usar primeira midia disponivel (carousel sera implementado depois)
    const media = mediaList[0];

    if (!media && post.post_type !== 'text') {
      return {
        success: false,
        error: 'Nenhuma midia disponivel para publicacao',
      };
    }

    // Chamar o metodo correto baseado no tipo de post
    logger.info('PublisherService: publicando', {
      postId: post.id,
      platform: platformName,
      postType: post.post_type,
    });

    switch (post.post_type) {
      case 'image':
        return publisher.publishImage(post, media, platform);
      case 'video':
        return publisher.publishVideo(post, media, platform);
      default:
        return {
          success: false,
          error: `Tipo de post nao suportado: ${post.post_type}`,
        };
    }
  },

  /**
   * Verifica se o token da plataforma esta valido e renova se necessario.
   */
  async ensureValidToken(platform: Platform, publisher: ReturnType<typeof getPublisher>): Promise<void> {
    // Verificar se token esta proximo de expirar (5 minutos de margem)
    if (!platform.token_expires_at) {
      return;
    }

    const expiresAt = new Date(platform.token_expires_at);
    const now = new Date();
    const fiveMinutes = 5 * 60 * 1000;

    if (expiresAt.getTime() - fiveMinutes > now.getTime()) {
      return; // Token ainda valido
    }

    logger.info('PublisherService: renovando token expirado', {
      platform: platform.name,
      expiresAt: platform.token_expires_at,
    });

    try {
      const newCredentials = await publisher.refreshToken(platform);

      // Atualizar credenciais no banco
      const { error } = await supabase
        .from('platforms')
        .update({
          credentials: newCredentials,
          token_expires_at: this.calculateTokenExpiry(newCredentials as unknown as Record<string, unknown>),
        })
        .eq('id', platform.id);

      if (error) {
        throw new Error(`Erro ao salvar novas credenciais: ${error.message}`);
      }

      // Atualizar referencia local
      platform.credentials = newCredentials;

      logger.info('PublisherService: token renovado com sucesso', {
        platform: platform.name,
      });
    } catch (error) {
      logger.error('PublisherService: falha ao renovar token', {
        platform: platform.name,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  },

  /**
   * Calcula a data de expiracao do token baseado nas credenciais.
   */
  calculateTokenExpiry(credentials: Record<string, unknown>): string | null {
    const expiresIn = credentials.expires_in as number | undefined;
    if (!expiresIn) {
      return null;
    }
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);
    return expiresAt.toISOString();
  },
};
