// ============================================================
// Tipos TypeScript para o sistema de publicaçêo
// ============================================================

// --- Enums ---

export type PostStatus = 'pending' | 'processing' | 'published' | 'partial' | 'failed' | 'cancelled';

export type PostType = 'image' | 'video' | 'carousel' | 'text';

export type LogStatus = 'success' | 'error';

export type PlatformName = 'instagram' | 'tiktok' | 'facebook' | 'youtube' | 'twitter';

// --- Credentials ---

export interface InstagramCredentials {
  access_token: string;
  ig_user_id: string;
  app_id?: string;
  app_secret?: string;
  token_type?: string;
}

export interface TikTokCredentials {
  access_token: string;
  refresh_token: string;
  open_id: string;
  client_key?: string;
  client_secret?: string;
  token_type?: string;
  expires_in?: number;
  refresh_expires_in?: number;
}

export type Credentials = InstagramCredentials | TikTokCredentials | Record<string, string>;

// --- Database Models ---

export interface Platform {
  id: string;
  name: PlatformName;
  display_name: string;
  credentials: Credentials;
  account_info: Record<string, unknown>;
  is_active: boolean;
  token_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  caption: string;
  hashtags: string[];
  scheduled_at: string;
  status: PostStatus;
  post_type: PostType;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface PostPlatform {
  id: string;
  post_id: string;
  platform_id: string;
  status: PostStatus;
  external_id: string | null;
  external_url: string | null;
  error_message: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Media {
  id: string;
  post_id: string;
  file_path: string;
  public_url: string;
  mime_type: string;
  file_size: number | null;
  sort_order: number;
  created_at: string;
}

export interface PublishLog {
  id: string;
  post_platform_id: string;
  action: string;
  status: LogStatus;
  request_payload: Record<string, unknown> | null;
  response_payload: Record<string, unknown> | null;
  error_message: string | null;
  created_at: string;
}

// --- Service Types ---

export interface PublishResult {
  success: boolean;
  externalId?: string;
  externalUrl?: string;
  error?: string;
}

export interface PostWithRelations extends Post {
  post_platforms: (PostPlatform & { platform: Platform })[];
  media: Media[];
}

// --- API Request/Response Types ---

export interface CreatePostRequest {
  caption: string;
  hashtags?: string[];
  scheduled_at: string;
  platform_ids: string[];
  media_urls?: string[];
  post_type?: PostType;
  metadata?: Record<string, unknown>;
}

export interface PostStatusResponse {
  post: Post;
  platforms: (PostPlatform & { platform: Pick<Platform, 'id' | 'name' | 'display_name'> })[];
  media: Media[];
}

export interface PlatformListResponse {
  platforms: Pick<Platform, 'id' | 'name' | 'display_name' | 'is_active' | 'token_expires_at'>[];
}

// --- Config Types ---

export interface EnvConfig {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_KEY: string;
  SUPABASE_STORAGE_BUCKET: string;
  ENCRYPTION_KEY: string;
  INSTAGRAM_APP_ID: string;
  INSTAGRAM_APP_SECRET: string;
  TIKTOK_CLIENT_KEY: string;
  TIKTOK_CLIENT_SECRET: string;
  CRON_SECRET: string;
  NODE_ENV: string;
}

// --- Media Validation ---

export interface MediaValidation {
  maxFileSizeMB: number;
  allowedMimeTypes: string[];
  maxDurationSeconds?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
}
