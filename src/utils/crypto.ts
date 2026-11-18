import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { env } from '../config/env.js';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const SALT_LENGTH = 32;
const KEY_LENGTH = 32;

/**
 * Deriva uma chave AES-256 a partir da ENCRYPTION_KEY usando scrypt.
 */
function deriveKey(salt: Buffer): Buffer {
  if (!env.ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY nao definida. Gere uma com: openssl rand -hex 32');
  }
  return scryptSync(env.ENCRYPTION_KEY, salt, KEY_LENGTH);
}

/**
 * Criptografa um texto usando AES-256-GCM.
 * Formato de saida: salt(hex):iv(hex):tag(hex):ciphertext(hex)
 */
export function encrypt(plaintext: string): string {
  const salt = randomBytes(SALT_LENGTH);
  const key = deriveKey(salt);
  const iv = randomBytes(IV_LENGTH);

  const cipher = createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const tag = cipher.getAuthTag();

  return [
    salt.toString('hex'),
    iv.toString('hex'),
    tag.toString('hex'),
    encrypted,
  ].join(':');
}

/**
 * Descriptografa um texto criptografado com encrypt().
 */
export function decrypt(encryptedData: string): string {
  const parts = encryptedData.split(':');
  if (parts.length !== 4) {
    throw new Error('Formato de dados criptografados invalido');
  }

  const [saltHex, ivHex, tagHex, ciphertext] = parts;
  const salt = Buffer.from(saltHex, 'hex');
  const iv = Buffer.from(ivHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');
  const key = deriveKey(salt);

  if (tag.length !== TAG_LENGTH) {
    throw new Error('Tag de autenticacao invalida');
  }

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * Criptografa um objeto credentials para armazenar no banco.
 */
export function encryptCredentials(credentials: Record<string, unknown>): string {
  return encrypt(JSON.stringify(credentials));
}

/**
 * Descriptografa credentials armazenadas no banco.
 */
export function decryptCredentials<T extends Record<string, unknown>>(encryptedCredentials: string): T {
  const decrypted = decrypt(encryptedCredentials);
  return JSON.parse(decrypted) as T;
}
