import type { IPublisher } from './base.js';
import { InstagramPublisher } from './instagram.js';
import { TikTokPublisher } from './tiktok.js';
import type { PlatformName } from '../types/index.js';

/**
 * Registry de publishers.
 * Mapeia platform.name para a instancia do publisher correspondente.
 */
const publisherRegistry: Map<PlatformName, IPublisher> = new Map();

// Registrar publishers disponíveis
const instagramPublisher = new InstagramPublisher();
const tiktokPublisher = new TikTokPublisher();

publisherRegistry.set('instagram', instagramPublisher);
publisherRegistry.set('tiktok', tiktokPublisher);

/**
 * Retorna o publisher para uma plataforma especifica.
 * @throws Error se nao houver publisher registrado para a plataforma.
 */
export function getPublisher(platformName: PlatformName): IPublisher {
  const publisher = publisherRegistry.get(platformName);
  if (!publisher) {
    throw new Error(`Publisher nao encontrado para a plataforma: ${platformName}`);
  }
  return publisher;
}

/**
 * Verifica se existe um publisher registrado para a plataforma.
 */
export function hasPublisher(platformName: PlatformName): boolean {
  return publisherRegistry.has(platformName);
}

/**
 * Lista todas as plataformas com publishers registrados.
 */
export function getRegisteredPlatforms(): PlatformName[] {
  return Array.from(publisherRegistry.keys());
}
