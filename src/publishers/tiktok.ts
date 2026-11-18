import axios, { AxiosInstance } from 'axios';
import { BasePublisher } from './base.js';
import type { Post, Media, Platform, PublishResult, Credentials, TikTokCredentials } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { retry } from '../utils/retry.js';
import { env } from '../config/env.js';

const TIKTOK_API_BASE = 'https://open.tiktokapis.com';
const PUBLISH_STATUS_CHECK_INTERVAL_MS = 5000;
const PUBLISH_STATUS_MAX_CHECKS = 60; // ~5 minutos

/**
 * Publisher para TikTok usando a Content Posting API v2 oficial.
 *
 * Fluxo para foto:
 * 1. POST /v2/post/publish/content/init/ com photo_images + post_info
 * 2. Polling GET /v2/post/publish/status/fetch/ ate PUBLISH_COMPLETE
 *
 * Fluxo para video:
 * 1. POST /v2/post/publish/content/init/ com video info
 * 2. Upload do video via URL ou chunk
 * 3. Polling GET /v2/post/publish/status/fetch/ ate PUBLISH_COMPLETE
 */
export class TikTokPublisher extends BasePublisher {
  readonly name = 'tiktok';
  private http: AxiosInstance;

  constructor() {
    super();
    this.http = axios.create({
      baseURL: TIKTOK_API_BASE,
      timeout: 120000,
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
    });
  }

  private getCredentials(platform: Platform): TikTokCredentials {
    const creds = platform.credentials as TikTokCredentials;
    if (!creds.access_token || !creds.open_id) {
      throw new Error('TikTok: credenciais incompletas (access_token e open_id obrigatorios)');
    }
    return creds;
  }

  async publishImage(post: Post, media: Media, platform: Platform): Promise<PublishResult> {
    const creds = this.getCredentials(platform);
    const caption = this.buildCaption(post);

    try {
      logger.info('TikTok: iniciando publicacao de foto', {
        postId: post.id,
        openId: creds.open_id,
      });

      // Passo 1: Iniciar publicacao com photo_images
      const publishId = await retry(
        async () => {
          const response = await this.http.post(
            '/v2/post/publish/content/init/',
            {
              post_info: {
                title: caption,
                description: caption,
                privacy_level: 'SELF_ONLY', // Comecar como privado por seguranca
                disable_comment: false,
                auto_add_music: true,
              },
              source_info: {
                source: 'PULL_FROM_URL',
                photo_cover_index: 0,
                photo_images: [media.public_url],
              },
              post_mode: 'DIRECT_POST',
              media_type: 'PHOTO',
            },
            {
              headers: {
                Authorization: `Bearer ${creds.access_token}`,
              },
            },
          );

          if (response.data.error?.code !== 'ok' && response.data.error?.code) {
            throw new Error(`TikTok API erro: ${response.data.error.code} - ${response.data.error.message}`);
          }

          return response.data.data.publish_id as string;
        },
        { maxAttempts: 2, operationName: 'TikTok:initPhotoPublish' },
      );

      logger.info('TikTok: publicacao iniciada', { publishId });

      // Passo 2: Polling status
      const result = await this.waitForPublishComplete(publishId, creds.access_token);

      logger.info('TikTok: foto publicada com sucesso', {
        publishId,
        externalId: result.externalId,
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('TikTok: erro ao publicar foto', {
        postId: post.id,
        error: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  async publishVideo(post: Post, media: Media, platform: Platform): Promise<PublishResult> {
    const creds = this.getCredentials(platform);
    const caption = this.buildCaption(post);

    try {
      logger.info('TikTok: iniciando publicacao de video', {
        postId: post.id,
        openId: creds.open_id,
      });

      // Passo 1: Iniciar publicacao com video via URL
      const publishId = await retry(
        async () => {
          const response = await this.http.post(
            '/v2/post/publish/content/init/',
            {
              post_info: {
                title: caption,
                description: caption,
                privacy_level: 'SELF_ONLY',
                disable_comment: false,
                auto_add_music: false,
              },
              source_info: {
                source: 'PULL_FROM_URL',
                video_url: media.public_url,
              },
              post_mode: 'DIRECT_POST',
              media_type: 'VIDEO',
            },
            {
              headers: {
                Authorization: `Bearer ${creds.access_token}`,
              },
            },
          );

          if (response.data.error?.code !== 'ok' && response.data.error?.code) {
            throw new Error(`TikTok API erro: ${response.data.error.code} - ${response.data.error.message}`);
          }

          return response.data.data.publish_id as string;
        },
        { maxAttempts: 2, operationName: 'TikTok:initVideoPublish' },
      );

      logger.info('TikTok: publicacao de video iniciada', { publishId });

      // Passo 2: Polling status
      const result = await this.waitForPublishComplete(publishId, creds.access_token);

      logger.info('TikTok: video publicado com sucesso', {
        publishId,
        externalId: result.externalId,
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('TikTok: erro ao publicar video', {
        postId: post.id,
        error: errorMessage,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Faz polling do status da publicacao ate conclusao.
   * Status possiveis: PROCESSING_UPLOAD, PROCESSING_DOWNLOAD, SEND_TO_USER_INBOX,
   * PUBLISH_COMPLETE, FAILED.
   */
  private async waitForPublishComplete(publishId: string, accessToken: string): Promise<PublishResult> {
    for (let check = 0; check < PUBLISH_STATUS_MAX_CHECKS; check++) {
      // Rate limit TikTok: 6 req/min — intervalo de 5s e seguro
      await this.sleep(PUBLISH_STATUS_CHECK_INTERVAL_MS);

      const response = await this.http.post(
        '/v2/post/publish/status/fetch/',
        {
          publish_id: publishId,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const status: string = response.data.data?.status ?? '';

      logger.debug('TikTok: status da publicacao', {
        publishId,
        status,
        check: check + 1,
        maxChecks: PUBLISH_STATUS_MAX_CHECKS,
      });

      if (status === 'PUBLISH_COMPLETE') {
        const publiclyAvailablePostId = response.data.data?.publicaly_available_post_id;
        return {
          success: true,
          externalId: publiclyAvailablePostId?.[0] ?? publishId,
          externalUrl: publiclyAvailablePostId?.[0]
            ? `https://www.tiktok.com/@user/video/${publiclyAvailablePostId[0]}`
            : undefined,
        };
      }

      if (status === 'FAILED') {
        const failReason = response.data.data?.fail_reason ?? 'Motivo desconhecido';
        throw new Error(`TikTok: publicacao falhou - ${failReason}`);
      }

      // PROCESSING_UPLOAD, PROCESSING_DOWNLOAD, SEND_TO_USER_INBOX — continuar aguardando
    }

    throw new Error(`TikTok: timeout aguardando publicacao ${publishId} completar`);
  }

  async validateCredentials(platform: Platform): Promise<boolean> {
    try {
      const creds = this.getCredentials(platform);
      const response = await this.http.get('/v2/user/info/', {
        headers: {
          Authorization: `Bearer ${creds.access_token}`,
        },
        params: {
          fields: 'open_id,display_name',
        },
      });
      return response.data.data?.user?.open_id === creds.open_id;
    } catch (error) {
      logger.error('TikTok: credenciais invalidas', {
        error: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }

  /**
   * Renova o access_token usando o refresh_token.
   * POST https://open.tiktokapis.com/v2/oauth/token/
   */
  async refreshToken(platform: Platform): Promise<Credentials> {
    const creds = this.getCredentials(platform);
    const clientKey = env.TIKTOK_CLIENT_KEY || creds.client_key;
    const clientSecret = env.TIKTOK_CLIENT_SECRET || creds.client_secret;

    if (!clientKey || !clientSecret) {
      throw new Error('TikTok: TIKTOK_CLIENT_KEY e TIKTOK_CLIENT_SECRET necessarios para renovar token');
    }

    if (!creds.refresh_token) {
      throw new Error('TikTok: refresh_token nao disponivel nas credenciais');
    }

    try {
      const response = await this.http.post('/v2/oauth/token/', {
        client_key: clientKey,
        client_secret: clientSecret,
        grant_type: 'refresh_token',
        refresh_token: creds.refresh_token,
      });

      const data = response.data;

      if (data.error && data.error !== '') {
        throw new Error(`TikTok OAuth erro: ${data.error} - ${data.error_description}`);
      }

      logger.info('TikTok: token renovado com sucesso', {
        expiresIn: `${Math.floor((data.expires_in ?? 0) / 3600)} horas`,
      });

      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        open_id: data.open_id ?? creds.open_id,
        client_key: clientKey,
        client_secret: clientSecret,
        token_type: data.token_type ?? 'bearer',
        expires_in: data.expires_in,
        refresh_expires_in: data.refresh_expires_in,
      } satisfies TikTokCredentials;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('TikTok: erro ao renovar token', { error: errorMessage });
      throw new Error(`TikTok: falha ao renovar token - ${errorMessage}`);
    }
  }
}
