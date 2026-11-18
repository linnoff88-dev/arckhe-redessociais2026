import axios, { AxiosInstance } from 'axios';
import { BasePublisher } from './base.js';
import type { Post, Media, Platform, PublishResult, Credentials, InstagramCredentials } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { retry } from '../utils/retry.js';
import { env } from '../config/env.js';

const GRAPH_API_BASE = 'https://graph.facebook.com/v21.0';
const CONTAINER_STATUS_CHECK_INTERVAL_MS = 3000;
const CONTAINER_STATUS_MAX_CHECKS = 40; // ~2 minutos
// Rate limit: 200 chamadas/hora (monitorar externamente)

/**
 * Publisher para Instagram usando a Graph API oficial (v21.0).
 *
 * Fluxo para imagem:
 * 1. POST /{ig-user-id}/media com image_url + caption -> container_id
 * 2. Polling GET /{container_id}?fields=status_code ate FINISHED
 * 3. POST /{ig-user-id}/media_publish com creation_id -> media_id
 *
 * Fluxo para video (Reels):
 * 1. POST /{ig-user-id}/media com video_url + caption + media_type=REELS -> container_id
 * 2. Polling GET /{container_id}?fields=status_code ate FINISHED
 * 3. POST /{ig-user-id}/media_publish com creation_id -> media_id
 */
export class InstagramPublisher extends BasePublisher {
  readonly name = 'instagram';
  private http: AxiosInstance;

  constructor() {
    super();
    this.http = axios.create({
      baseURL: GRAPH_API_BASE,
      timeout: 60000,
    });
  }

  private getCredentials(platform: Platform): InstagramCredentials {
    const creds = platform.credentials as InstagramCredentials;
    if (!creds.access_token || !creds.ig_user_id) {
      throw new Error('Instagram: credenciais incompletas (access_token e ig_user_id obrigatorios)');
    }
    return creds;
  }

  async publishImage(post: Post, media: Media, platform: Platform): Promise<PublishResult> {
    const creds = this.getCredentials(platform);
    const caption = this.buildCaption(post);

    try {
      // Passo 1: Criar container de midia
      logger.info('Instagram: criando container de imagem', {
        postId: post.id,
        igUserId: creds.ig_user_id,
      });

      const containerId = await retry(
        async () => {
          const response = await this.http.post(`/${creds.ig_user_id}/media`, null, {
            params: {
              image_url: media.public_url,
              caption,
              access_token: creds.access_token,
            },
          });
          return response.data.id as string;
        },
        { maxAttempts: 3, operationName: 'Instagram:createContainer' },
      );

      logger.info('Instagram: container criado', { containerId });

      // Passo 2: Polling ate container ficar pronto
      await this.waitForContainerReady(containerId, creds.access_token);

      // Passo 3: Publicar
      const mediaId = await retry(
        async () => {
          const response = await this.http.post(`/${creds.ig_user_id}/media_publish`, null, {
            params: {
              creation_id: containerId,
              access_token: creds.access_token,
            },
          });
          return response.data.id as string;
        },
        { maxAttempts: 3, operationName: 'Instagram:publishMedia' },
      );

      const externalUrl = `https://www.instagram.com/p/${mediaId}/`;

      logger.info('Instagram: publicacao concluida', { mediaId, externalUrl });

      return {
        success: true,
        externalId: mediaId,
        externalUrl,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Instagram: erro ao publicar imagem', {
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
      // Passo 1: Criar container de video (Reels)
      logger.info('Instagram: criando container de video (Reels)', {
        postId: post.id,
        igUserId: creds.ig_user_id,
      });

      const containerId = await retry(
        async () => {
          const response = await this.http.post(`/${creds.ig_user_id}/media`, null, {
            params: {
              video_url: media.public_url,
              caption,
              media_type: 'REELS',
              access_token: creds.access_token,
            },
          });
          return response.data.id as string;
        },
        { maxAttempts: 3, operationName: 'Instagram:createVideoContainer' },
      );

      logger.info('Instagram: container de video criado', { containerId });

      // Passo 2: Polling ate container ficar pronto (videos demoram mais)
      await this.waitForContainerReady(containerId, creds.access_token);

      // Passo 3: Publicar
      const mediaId = await retry(
        async () => {
          const response = await this.http.post(`/${creds.ig_user_id}/media_publish`, null, {
            params: {
              creation_id: containerId,
              access_token: creds.access_token,
            },
          });
          return response.data.id as string;
        },
        { maxAttempts: 3, operationName: 'Instagram:publishVideo' },
      );

      const externalUrl = `https://www.instagram.com/reel/${mediaId}/`;

      logger.info('Instagram: video publicado com sucesso', { mediaId, externalUrl });

      return {
        success: true,
        externalId: mediaId,
        externalUrl,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Instagram: erro ao publicar video', {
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
   * Faz polling do status do container ate estar pronto para publicacao.
   * Status possiveis: IN_PROGRESS, FINISHED, ERROR, EXPIRED.
   */
  private async waitForContainerReady(containerId: string, accessToken: string): Promise<void> {
    for (let check = 0; check < CONTAINER_STATUS_MAX_CHECKS; check++) {
      const response = await this.http.get(`/${containerId}`, {
        params: {
          fields: 'status_code,status',
          access_token: accessToken,
        },
      });

      const statusCode: string = response.data.status_code;

      logger.debug('Instagram: status do container', {
        containerId,
        statusCode,
        check: check + 1,
        maxChecks: CONTAINER_STATUS_MAX_CHECKS,
      });

      if (statusCode === 'FINISHED') {
        return;
      }

      if (statusCode === 'ERROR') {
        const errorStatus = response.data.status ?? 'Erro desconhecido';
        throw new Error(`Instagram: container com erro - ${errorStatus}`);
      }

      if (statusCode === 'EXPIRED') {
        throw new Error('Instagram: container expirado');
      }

      // IN_PROGRESS — aguardar
      await this.sleep(CONTAINER_STATUS_CHECK_INTERVAL_MS);
    }

    throw new Error(`Instagram: timeout aguardando container ${containerId} ficar pronto`);
  }

  async validateCredentials(platform: Platform): Promise<boolean> {
    try {
      const creds = this.getCredentials(platform);
      const response = await this.http.get('/me', {
        params: {
          access_token: creds.access_token,
          fields: 'id,name',
        },
      });
      return !!response.data.id;
    } catch (error) {
      logger.error('Instagram: credenciais invalidas', {
        error: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }

  /**
   * Troca um token de curta duracao por um long-lived token (60 dias).
   * Endpoint: GET /oauth/access_token com grant_type=fb_exchange_token
   *
   * Para renovar um long-lived token proximo de expirar:
   * GET /{ig-user-id}?fields=access_token (gera novo token a partir do existente)
   */
  async refreshToken(platform: Platform): Promise<Credentials> {
    const creds = this.getCredentials(platform);
    const appId = env.INSTAGRAM_APP_ID || creds.app_id;
    const appSecret = env.INSTAGRAM_APP_SECRET || creds.app_secret;

    if (!appId || !appSecret) {
      throw new Error('Instagram: INSTAGRAM_APP_ID e INSTAGRAM_APP_SECRET necessarios para renovar token');
    }

    try {
      const response = await this.http.get('/oauth/access_token', {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: appId,
          client_secret: appSecret,
          fb_exchange_token: creds.access_token,
        },
      });

      const newToken = response.data.access_token as string;
      const expiresIn = response.data.expires_in as number | undefined;

      logger.info('Instagram: token renovado com sucesso', {
        expiresIn: expiresIn ? `${Math.floor(expiresIn / 86400)} dias` : 'indefinido',
      });

      return {
        ...creds,
        access_token: newToken,
        token_type: response.data.token_type ?? 'bearer',
      } satisfies InstagramCredentials;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Instagram: erro ao renovar token', { error: errorMessage });
      throw new Error(`Instagram: falha ao renovar token - ${errorMessage}`);
    }
  }
}
