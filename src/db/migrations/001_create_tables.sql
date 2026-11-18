-- ============================================================
-- Migration 001: Criar tabelas do sistema de publicação
-- ============================================================

-- Enum para status de posts e post_platforms
CREATE TYPE post_status AS ENUM (
  'pending',
  'processing',
  'published',
  'partial',
  'failed',
  'cancelled'
);

-- Enum para tipo de post
CREATE TYPE post_type AS ENUM (
  'image',
  'video',
  'carousel',
  'text'
);

-- Enum para status de log
CREATE TYPE log_status AS ENUM (
  'success',
  'error'
);

-- ============================================================
-- Tabela: platforms
-- Redes sociais configuradas com tokens OAuth.
-- ============================================================
CREATE TABLE platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  credentials JSONB NOT NULL DEFAULT '{}',
  account_info JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índice para busca por nome da plataforma
CREATE INDEX idx_platforms_name ON platforms (name);
CREATE INDEX idx_platforms_active ON platforms (is_active) WHERE is_active = true;

-- ============================================================
-- Tabela: posts
-- Publicações agendadas.
-- ============================================================
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caption TEXT NOT NULL,
  hashtags TEXT[] DEFAULT '{}',
  scheduled_at TIMESTAMPTZ NOT NULL,
  status post_status NOT NULL DEFAULT 'pending',
  post_type post_type NOT NULL DEFAULT 'image',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índice para busca eficiente de posts pendentes
CREATE INDEX idx_posts_pending ON posts (scheduled_at)
  WHERE status = 'pending';

-- Índice para consultas por status
CREATE INDEX idx_posts_status ON posts (status);

-- ============================================================
-- Tabela: post_platforms
-- Relaciona posts com as plataformas (N:N) com status individual.
-- ============================================================
CREATE TABLE post_platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  platform_id UUID NOT NULL REFERENCES platforms(id),
  status post_status NOT NULL DEFAULT 'pending',
  external_id TEXT,
  external_url TEXT,
  error_message TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índices para post_platforms
CREATE INDEX idx_post_platforms_post_id ON post_platforms (post_id);
CREATE INDEX idx_post_platforms_platform_id ON post_platforms (platform_id);
CREATE INDEX idx_post_platforms_pending ON post_platforms (post_id)
  WHERE status = 'pending';
CREATE UNIQUE INDEX idx_post_platforms_unique ON post_platforms (post_id, platform_id);

-- ============================================================
-- Tabela: media
-- Arquivos de mídia associados aos posts.
-- ============================================================
CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índice para busca de mídia por post
CREATE INDEX idx_media_post_id ON media (post_id);

-- ============================================================
-- Tabela: publish_logs
-- Log de cada tentativa de publicação.
-- ============================================================
CREATE TABLE publish_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_platform_id UUID NOT NULL REFERENCES post_platforms(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  status log_status NOT NULL,
  request_payload JSONB,
  response_payload JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índice para busca de logs por post_platform
CREATE INDEX idx_publish_logs_post_platform_id ON publish_logs (post_platform_id);
CREATE INDEX idx_publish_logs_created_at ON publish_logs (created_at);

-- ============================================================
-- Trigger para atualizar updated_at automaticamente
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_platforms_updated_at
  BEFORE UPDATE ON platforms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_post_platforms_updated_at
  BEFORE UPDATE ON post_platforms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

-- Ativar RLS em todas as tabelas
ALTER TABLE platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE publish_logs ENABLE ROW LEVEL SECURITY;

-- Policies para service role (acesso total via SUPABASE_SERVICE_KEY)
-- O service role bypassa RLS por padrão, mas criamos policies explícitas
-- para quando RLS estiver ativo com outros roles.

CREATE POLICY "Service role full access on platforms"
  ON platforms FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access on posts"
  ON posts FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access on post_platforms"
  ON post_platforms FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access on media"
  ON media FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access on publish_logs"
  ON publish_logs FOR ALL
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- Dados iniciais: Plataformas
-- ============================================================
INSERT INTO platforms (name, display_name, credentials, account_info, is_active) VALUES
  ('instagram', 'Instagram', '{}', '{}', false),
  ('tiktok', 'TikTok', '{}', '{}', false);
