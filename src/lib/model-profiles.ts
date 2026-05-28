export type ModelProfileKey =
  | 'qwen-image' | 'flux' | 'ltx-video' | 'wan-video'
  | 'hunyuan' | 'seedance' | 'happyhorse' | 'veo3' | 'general'

export interface ModelProfile {
  label: string
  type: 'image' | 'video' | 'both'
  hint: string         // 顯示在編輯器下方的格式提示
  structure: string    // 顯示在標題旁的結構提示
  wordMin?: number
  wordMax?: number
}

export const MODEL_PROFILES: Record<ModelProfileKey, ModelProfile> = {
  'qwen-image': {
    label: 'Qwen-Image 2512',
    type: 'image',
    hint: '渲染文字放 "雙引號"，使用 clean sans-serif 等相對字體描述',
    structure: 'Subject → Environment → Details',
  },
  'flux': {
    label: 'FLUX.1',
    type: 'image',
    hint: '自然語言長文本，細節越豐富越好，不需要特殊格式',
    structure: 'Free-form, detail-rich description',
  },
  'ltx-video': {
    label: 'LTX-Video 2.3',
    type: 'video',
    hint: '固定順序寫成單段流暢文字，4–8 句，使用現在式動詞',
    structure: 'style → camera → character → scene → action → movement → audio',
  },
  'wan-video': {
    label: 'Wan Video 2.x',
    type: 'video',
    hint: '支援多鏡頭時間標記 [0-3s]、[3-7s]，最大 800 字元',
    structure: 'Entity + Scene + Motion + Aesthetic + Stylization',
    wordMax: 800,
  },
  'hunyuan': {
    label: 'HunyuanVideo',
    type: 'video',
    hint: '強調主體動作與空間關係（左/右、前/後景），使用現在式',
    structure: 'Subject + Action + Spatial relationship + Atmosphere',
  },
  'seedance': {
    label: 'Seedance 2.0',
    type: 'video',
    hint: '指名相機型號（Sony Venice / ARRI Alexa），對白放引號，多鏡頭需 200–500+ 字',
    structure: '[00:00–00:05] Shot → [00:05–00:10] Shot',
  },
  'happyhorse': {
    label: 'HappyHorse 1.0',
    type: 'video',
    hint: '30–55 字最佳，超過 60 字會被忽略，音訊描述放句末',
    structure: 'Subject → Context → Action → Style → Camera → Audio',
    wordMin: 30,
    wordMax: 55,
  },
  'veo3': {
    label: 'Veo 3 / Flow',
    type: 'video',
    hint: '支援原生對白與唇形同步，指定時長（4s / 6s / 8s）放句末',
    structure: 'Shot → Style → Lighting → Character → Location → Action → Dialogue',
  },
  'general': {
    label: '通用 / 自訂',
    type: 'both',
    hint: '自由格式，不套用任何模型限制',
    structure: 'Free-form',
  },
}

export const MODEL_PROFILE_KEYS = Object.keys(MODEL_PROFILES) as ModelProfileKey[]

export const IMAGE_PROFILES = MODEL_PROFILE_KEYS.filter(k => MODEL_PROFILES[k].type !== 'video')
export const VIDEO_PROFILES = MODEL_PROFILE_KEYS.filter(k => MODEL_PROFILES[k].type !== 'image')
