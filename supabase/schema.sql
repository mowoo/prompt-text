-- ============================================================
-- ComfyUI Prompt Editor - Supabase Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TABLE projects (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SHOTS (鏡頭 / 場景)
-- ============================================================
CREATE TABLE shots (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title       TEXT NOT NULL DEFAULT 'Untitled Shot',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PROMPTS
-- ============================================================
CREATE TABLE prompts (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shot_id        UUID NOT NULL REFERENCES shots(id) ON DELETE CASCADE,
  content_zh     TEXT,                   -- 中文原文
  content_en     TEXT,                   -- 英文輸出
  model_profile  TEXT NOT NULL DEFAULT 'general',  -- qwen-image | flux | ltx-video | wan-video | hunyuan | seedance | happyhorse | veo3 | general
  structured_json JSONB,                 -- 結構化欄位資料
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PROMPT VERSIONS (快照)
-- ============================================================
CREATE TABLE prompt_versions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prompt_id      UUID NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  content_zh     TEXT,
  content_en     TEXT NOT NULL,
  model_profile  TEXT NOT NULL,          -- qwen-image | flux | ltx-video | wan-video | hunyuan | seedance | happyhorse | veo3 | general
  structured_json JSONB,
  snapshot_label TEXT,                   -- 使用者自訂快照名稱
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TAG LIBRARY (標籤庫)
-- ============================================================
CREATE TABLE tag_library (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE,  -- NULL = 系統內建
  category     TEXT NOT NULL,            -- camera | motion | character | environment | camera_model
  sub_category TEXT,                     -- character 子集: age | height | ethnicity | hair | clothing
  label        TEXT NOT NULL,            -- 顯示名稱 (中文)
  content      TEXT NOT NULL,            -- 實際插入的英文 prompt 片段
  model_compat TEXT[] DEFAULT '{}',      -- 相容模型: ['ltx-video', 'wan-video', 'seedance'] 空=全部
  is_system    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_shots_project_id    ON shots(project_id);
CREATE INDEX idx_shots_order         ON shots(project_id, order_index);
CREATE INDEX idx_prompts_shot_id     ON prompts(shot_id);
CREATE INDEX idx_prompt_versions_pid ON prompt_versions(prompt_id);
CREATE INDEX idx_tag_library_cat     ON tag_library(category, sub_category);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_shots_updated_at
  BEFORE UPDATE ON shots
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_prompts_updated_at
  BEFORE UPDATE ON prompts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE projects       ENABLE ROW LEVEL SECURITY;
ALTER TABLE shots          ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts        ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tag_library    ENABLE ROW LEVEL SECURITY;

-- Projects: 只能看自己的
CREATE POLICY "projects_owner" ON projects
  USING (auth.uid() = user_id);

-- Shots: 透過 project 驗證擁有權
CREATE POLICY "shots_owner" ON shots
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = shots.project_id
        AND projects.user_id = auth.uid()
    )
  );

-- Prompts: 透過 shot → project 驗證
CREATE POLICY "prompts_owner" ON prompts
  USING (
    EXISTS (
      SELECT 1 FROM shots
      JOIN projects ON projects.id = shots.project_id
      WHERE shots.id = prompts.shot_id
        AND projects.user_id = auth.uid()
    )
  );

-- Prompt versions: 同上
CREATE POLICY "prompt_versions_owner" ON prompt_versions
  USING (
    EXISTS (
      SELECT 1 FROM prompts
      JOIN shots ON shots.id = prompts.shot_id
      JOIN projects ON projects.id = shots.project_id
      WHERE prompts.id = prompt_versions.prompt_id
        AND projects.user_id = auth.uid()
    )
  );

-- Tag library: 系統標籤全員可讀，個人標籤只能自己看
CREATE POLICY "tag_library_read" ON tag_library
  FOR SELECT USING (is_system = TRUE OR auth.uid() = user_id);

CREATE POLICY "tag_library_write" ON tag_library
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- SEED: 系統內建標籤
-- ============================================================
INSERT INTO tag_library (category, sub_category, label, content, model_compat, is_system) VALUES

-- 鏡頭描述
('camera', NULL, '特寫', 'close-up shot', '{}', TRUE),
('camera', NULL, '大特寫', 'extreme close-up', '{}', TRUE),
('camera', NULL, '中景', 'medium shot', '{}', TRUE),
('camera', NULL, '廣角', 'wide shot', '{}', TRUE),
('camera', NULL, '超廣角', 'extreme wide shot', '{}', TRUE),
('camera', NULL, '俯視', 'high angle shot', '{}', TRUE),
('camera', NULL, '仰視', 'low angle shot', '{}', TRUE),
('camera', NULL, '主觀視角', 'POV shot, first-person perspective', '{}', TRUE),
('camera', NULL, '過肩鏡頭', 'over-the-shoulder shot', '{}', TRUE),
('camera', NULL, '空拍', 'aerial shot, drone view', '{}', TRUE),

-- 運鏡方式 (影片模型)
('motion', NULL, '推鏡', 'slow dolly push in toward subject', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '拉鏡', 'slow dolly pull back', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '橫移', 'smooth pan left to right', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '垂直移', 'gentle tilt up', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '環繞', 'arc shot orbiting subject', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '跟拍', 'tracking shot following subject', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '手持感', 'handheld camera, slight natural shake', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '固定鏡頭', 'static camera, locked off', ARRAY['ltx-video','wan-video','seedance','hunyuan'], TRUE),
('motion', NULL, '慢速縮放', 'slow zoom in', ARRAY['ltx-video','wan-video','seedance'], TRUE),

-- 人物描述 - 年齡
('character', 'age', '青少年', 'teenager, around 16-18 years old', '{}', TRUE),
('character', 'age', '青年', 'young adult, mid-20s', '{}', TRUE),
('character', 'age', '中年', 'middle-aged, around 40s', '{}', TRUE),
('character', 'age', '老年', 'elderly, around 70s', '{}', TRUE),

-- 人物描述 - 人種
('character', 'ethnicity', '東亞', 'East Asian appearance', '{}', TRUE),
('character', 'ethnicity', '南亞', 'South Asian appearance', '{}', TRUE),
('character', 'ethnicity', '歐美白人', 'Caucasian appearance', '{}', TRUE),
('character', 'ethnicity', '非裔', 'Black African appearance', '{}', TRUE),
('character', 'ethnicity', '拉丁裔', 'Latino appearance', '{}', TRUE),

-- 人物描述 - 髮型
('character', 'hair', '短髮', 'short hair', '{}', TRUE),
('character', 'hair', '長直髮', 'long straight hair', '{}', TRUE),
('character', 'hair', '捲髮', 'curly hair', '{}', TRUE),
('character', 'hair', '馬尾', 'ponytail', '{}', TRUE),
('character', 'hair', '雙馬尾', 'twin tails', '{}', TRUE),

-- 環境與光影
('environment', NULL, '自然光', 'natural lighting, soft daylight', '{}', TRUE),
('environment', NULL, '黃金時段', 'golden hour lighting, warm sunset glow', '{}', TRUE),
('environment', NULL, '藍調時分', 'blue hour, twilight atmosphere', '{}', TRUE),
('environment', NULL, '霓虹燈', 'neon lights, vibrant colored reflections', '{}', TRUE),
('environment', NULL, '賽博龐克', 'cyberpunk style, neon signs, rain-soaked streets', '{}', TRUE),
('environment', NULL, '工作室燈光', 'studio lighting, clean background', '{}', TRUE),
('environment', NULL, '逆光', 'backlit, silhouette effect', '{}', TRUE),

-- 相機型號 (Seedance / 高品質影片)
('camera_model', NULL, 'Sony Venice', 'shot on Sony Venice, cinematic quality', ARRAY['seedance'], TRUE),
('camera_model', NULL, 'ARRI Alexa', 'shot on ARRI Alexa, film-grade color science', ARRAY['seedance'], TRUE),
('camera_model', NULL, 'Sony A7S3', 'shot on Sony A7S3, high dynamic range', ARRAY['seedance'], TRUE),
('camera_model', NULL, '變形鏡頭', 'anamorphic lens, cinematic widescreen look', ARRAY['seedance','ltx-video'], TRUE);
