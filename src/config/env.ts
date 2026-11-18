import 'dotenv/config';
import type { EnvConfig } from '../types/index.js';

function getEnvVar(name: string, required: boolean = true): string {
  const value = process.env[name];
  if (required && (!value || value.trim() === '')) {
    throw new Error(`Variavel de ambiente obrigatoria nao definida: ${name}`);
  }
  return value ?? '';
}

function loadEnvConfig(): EnvConfig {
  return {
    SUPABASE_URL: getEnvVar('SUPABASE_URL'),
    SUPABASE_SERVICE_KEY: getEnvVar('SUPABASE_SERVICE_KEY'),
    SUPABASE_STORAGE_BUCKET: getEnvVar('SUPABASE_STORAGE_BUCKET', false) || 'post-media',
    ENCRYPTION_KEY: getEnvVar('ENCRYPTION_KEY', false),
    INSTAGRAM_APP_ID: getEnvVar('INSTAGRAM_APP_ID', false),
    INSTAGRAM_APP_SECRET: getEnvVar('INSTAGRAM_APP_SECRET', false),
    TIKTOK_CLIENT_KEY: getEnvVar('TIKTOK_CLIENT_KEY', false),
    TIKTOK_CLIENT_SECRET: getEnvVar('TIKTOK_CLIENT_SECRET', false),
    CRON_SECRET: getEnvVar('CRON_SECRET', false),
    NODE_ENV: getEnvVar('NODE_ENV', false) || 'development',
  };
}

export const env: EnvConfig = loadEnvConfig();
