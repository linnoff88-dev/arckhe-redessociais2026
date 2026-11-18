import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { supabase } from '../db/supabase.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { PlatformName, MediaValidation } from '../types/index.js';

/**
 * Regras de validacao de midia por plataforma.
 */
const PLATFORM_MEDIA_RULES: Record<PlatformName, MediaValidation> = {
  instagram: {
    maxFileSizeMB: 8,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    minWidth: 320,
    minHeight: 320,
    maxWidth: 1440,
    maxHeight: 1440,
  },
  tiktok: {
    maxFileSizeMB: 50,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime'],
    maxDurationSeconds: 600,
  },
  facebook: {
    maxFileSizeMB: 10,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  youtube: {
    maxFileSizeMB: 256000,
    allowedMimeTypes: ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'],
    maxDurationSeconds: 43200,
  },
  twitter: {
    maxFileSizeMB: 5,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
};

/**
 * Servico de gerenciamento de midia.
 * Upload para Supabase Storage e validacao por plataforma.
 */
export const mediaService = {
  /**
   * Faz upload de um arquivo local para o Supabase Storage.
   * @param filePath - Caminho absoluto do arquivo local
   * @returns URL publica do arquivo no Supabase Storage
   */
  async uploadToSupabase(filePath: string): Promise<{ storagePath: string; publicUrl: string }> {
    const fileName = path.basename(filePath);
    const timestamp = Date.now();
    const storagePath = `uploads/${timestamp}_${fileName}`;

    logger.info('MediaService: iniciando upload para Supabase Storage', {
      filePath,
      storagePath,
    });

    const fileBuffer = await readFile(filePath);
    const mimeType = getMimeType(fileName);

    const { error } = await supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Falha no upload para Supabase Storage: ${error.message}`);
    }

    const publicUrl = this.getPublicUrl(storagePath);

    logger.info('MediaService: upload concluido', { storagePath, publicUrl });

    return { storagePath, publicUrl };
  },

  /**
   * Retorna a URL publica de um arquivo no Supabase Storage.
   */
  getPublicUrl(storagePath: string): string {
    const { data } = supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    return data.publicUrl;
  },

  /**
   * Valida se um arquivo e compativel com uma plataforma especifica.
   * @param mimeType - Tipo MIME do arquivo
   * @param fileSizeBytes - Tamanho do arquivo em bytes
   * @param platformName - Nome da plataforma
   * @returns Objeto com resultado da validacao e mensagem de erro
   */
  validateMedia(
    mimeType: string,
    fileSizeBytes: number,
    platformName: PlatformName,
  ): { valid: boolean; error?: string } {
    const rules = PLATFORM_MEDIA_RULES[platformName];
    if (!rules) {
      return { valid: true }; // Sem regras definidas, aceitar
    }

    // Validar tipo MIME
    if (!rules.allowedMimeTypes.includes(mimeType)) {
      return {
        valid: false,
        error: `${platformName}: tipo de arquivo ${mimeType} nao suportado. Aceitos: ${rules.allowedMimeTypes.join(', ')}`,
      };
    }

    // Validar tamanho
    const fileSizeMB = fileSizeBytes / (1024 * 1024);
    if (fileSizeMB > rules.maxFileSizeMB) {
      return {
        valid: false,
        error: `${platformName}: arquivo muito grande (${fileSizeMB.toFixed(1)}MB). Maximo: ${rules.maxFileSizeMB}MB`,
      };
    }

    return { valid: true };
  },
};

/**
 * Detecta o tipo MIME baseado na extensao do arquivo.
 */
function getMimeType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.mov': 'video/quicktime',
    '.avi': 'video/x-msvideo',
    '.webm': 'video/webm',
  };
  return mimeMap[ext] ?? 'application/octet-stream';
}
