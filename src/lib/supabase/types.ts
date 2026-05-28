// Database types matching schema.sql

export type ModelProfile =
  | 'qwen-image'
  | 'flux'
  | 'ltx-video'
  | 'wan-video'
  | 'hunyuan'
  | 'seedance'
  | 'happyhorse'
  | 'veo3'
  | 'general'

export type TagCategory =
  | 'camera'
  | 'motion'
  | 'character'
  | 'environment'
  | 'camera_model'

export type TagSubCategory =
  | 'age'
  | 'height'
  | 'ethnicity'
  | 'hair'
  | 'clothing'
  | null

export interface Project {
  id: string
  user_id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface Shot {
  id: string
  project_id: string
  title: string
  order_index: number
  created_at: string
  updated_at: string
}

export interface Prompt {
  id: string
  shot_id: string
  content_zh: string | null
  content_en: string | null
  model_profile: ModelProfile
  structured_json: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface PromptVersion {
  id: string
  prompt_id: string
  content_zh: string | null
  content_en: string
  model_profile: ModelProfile
  structured_json: Record<string, unknown> | null
  snapshot_label: string | null
  created_at: string
}

export interface TagLibraryItem {
  id: string
  user_id: string | null
  category: TagCategory
  sub_category: TagSubCategory
  label: string
  content: string
  model_compat: string[]
  is_system: boolean
  created_at: string
}
