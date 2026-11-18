import type { Post, Media, Platform, PublishResult, Credentials } from '../types/index.js';

/**
 * Interface base que todos os publishers devem implementar.
 * Cada rede social tem seu proprio publisher.
 */
export interface IPublisher {
  /** Nome identificador da plataforma (ex: 'instagram', 'tiktok') */
  readonly name: string;

  /**
   * Publica uma imagem na plataforma.
   */
  publishImage(post: Post, media: Media, platform: Platform): Promise<PublishResult>;

  /**
   * Publica um video na plataforma.
   */
  publishVideo(post: Post, media: Media, platform: Platform): Promise<PublishResult>;

  /**
   * Valida se as credenciais da plataforma estao corretas e o token valido.
   */
  validateCredentials(platform: Platform): Promise<boolean>;

  /**
   * Renova o token OAuth da plataforma.
   * Retorna as novas credenciais para serem salvas no banco.
   */
  refreshToken(platform: Platform): Promise<Credentials>;
}

/**
 * Classe abstrata base com implementacoes comuns para publishers.
 */
export abstract class BasePublisher implements IPublisher {
  abstract readonly name: string;

  abstract publishImage(post: Post, media: Media, platform: Platform): Promise<PublishResult>;
  abstract publishVideo(post: Post, media: Media, platform: Platform): Promise<PublishResult>;
  abstract validateCredentials(platform: Platform): Promise<boolean>;
  abstract refreshToken(platform: Platform): Promise<Credentials>;

  /**
   * Monta o texto completo do post (caption + hashtags).
   */
  protected buildCaption(post: Post): string {
    let caption = post.caption;
    if (post.hashtags && post.hashtags.length > 0) {
      const hashtagsStr = post.hashtags
        .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
        .join(' ');
      caption = `${caption}\n\n${hashtagsStr}`;
    }
    return caption;
  }

  /**
   * Aguarda um intervalo entre chamadas de polling.
   */
  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Verifica se o token da plataforma esta expirado ou proximo de expirar.
   */
  protected isTokenExpired(platform: Platform, bufferMinutes: number = 5): boolean {
    if (!platform.token_expires_at) {
      return false;
    }
    const expiresAt = new Date(platform.token_expires_at);
    const now = new Date();
    const buffer = bufferMinutes * 60 * 1000;
    return expiresAt.getTime() - buffer <= now.getTime();
  }
}
