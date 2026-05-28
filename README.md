# Prompt Editor — ComfyUI 多模型提示詞管理工具

> 一個為 AI 影像與影片生成設計的提示詞編輯器，支援 9 種主流模型格式。  
> A structured prompt management tool for AI image/video generation workflows.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=nextdotjs)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss)
![Ollama](https://img.shields.io/badge/Ollama-Local%20LLM-black?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

---

## 目錄 Table of Contents

- [專案簡介](#專案簡介)
- [功能特色](#功能特色)
- [系統架構](#系統架構)
- [支援模型](#支援模型)
- [環境需求](#環境需求)
- [安裝與設定](#安裝與設定)
- [操作手冊](#操作手冊)
- [標籤庫說明](#標籤庫說明)
- [Roadmap](#roadmap)
- [常見問題 FAQ](#常見問題-faq)
- [Tech Stack](#tech-stack)
- [Contributing](#contributing)
- [License](#license)

---

## 專案簡介

不同的 AI 圖像 / 影片生成模型（FLUX、LTX-Video、Wan Video、HunyuanVideo 等）需要截然不同的 Prompt 格式。  
手動在每個模型之間轉換格式、維護多個版本的提示詞，既費時又容易出錯。

**Prompt Editor** 解決這個問題：

- 以**專案 → 分鏡**層級組織你的創作內容
- 用**中文描述想法**，讓 Local LLM 自動翻譯並依目標模型**結構化輸出**英文 Prompt
- 內建**標籤庫**快速插入常用的鏡頭、運鏡、人物、光影描述
- **快照版本管理**：一鍵保存任意時間點的 Prompt 版本，隨時還原
- 所有資料儲存於你自己的 Supabase 專案，完全掌控

---

## 功能特色

### 核心功能

| 功能 | 說明 |
|------|------|
| **專案管理** | 建立多個創作專案，側欄快速切換 |
| **分鏡管理** | 每個專案包含多個分鏡（Shot），支援拖曳排序 |
| **雙語編輯器** | 左側輸入中文描述，右側輸出英文 Prompt |
| **LLM 翻譯** | 連接本地 Ollama，依目標模型格式翻譯中文 |
| **結構化轉換** | 將自然語言描述依模型 structure 重新組裝 |
| **快照版本** | 手動儲存任意版本，附自訂標籤，可隨時還原 |
| **自動存檔** | 1.5 秒 debounce 自動儲存至 Supabase |
| **字數計量** | 即時顯示字數，並提示是否符合模型的 min/max 建議 |

### 標籤庫

| 類別 | 子類別 | 說明 |
|------|--------|------|
| 鏡頭描述 | — | 中景、特寫、航拍等 10 種鏡頭 |
| 運鏡方式 | — | 推鏡、拉鏡、環繞等 9 種（影片模型限定） |
| 人物描述 | 年齡 / 人種 / 髮型 | 細分子類別的人物描述標籤 |
| 環境光影 | — | 自然光、霓虹燈、賽博龐克等 7 種 |
| 相機型號 | — | Sony Venice、ARRI Alexa 等（Seedance 專用） |
| 自訂標籤 | — | 使用者可新增個人常用片段 |

---

## 系統架構

```
User
 │
 ▼
Next.js 14 (App Router)
 ├── /app/projects/[id]/shots/[shotId]   ← 編輯器頁面
 ├── Server Actions                       ← 資料存取層
 └── /components/editor/                 ← PromptEditor, TagLibrary, Snapshots
         │
         ├── Supabase (PostgreSQL + RLS)
         │    ├── projects
         │    ├── shots
         │    ├── prompts           ← UNIQUE(shot_id)
         │    ├── prompt_versions   ← 快照
         │    └── tag_library       ← 系統 + 個人標籤
         │
         └── Ollama (localhost:11434)
              └── /api/chat         ← 翻譯 + 結構化轉換
```

---

## 支援模型

| 模型 Key | 顯示名稱 | 類型 | 格式結構 | 字數建議 |
|----------|---------|------|---------|---------|
| `general` | General | 通用 | Free-form description | — |
| `qwen-image` | Qwen-Image | 圖片 | Free-form, detail-rich | — |
| `flux` | FLUX.1 | 圖片 | Free-form, detail-rich | — |
| `ltx-video` | LTX-Video 2.3 | 影片 | style → camera → character → scene → action → movement → audio | 50–200 字 |
| `wan-video` | Wan Video | 影片 | subject + action + scene + style + camera | 50–150 字 |
| `hunyuan` | HunyuanVideo | 影片 | scene + character + action + camera + style | 80–200 字 |
| `seedance` | Seedance 2.0 | 影片 | camera + subject + scene + lighting + style + motion | 50–150 字 |
| `happyhorse` | HappyHorse 1.0 | 影片 | character + environment + action + style + camera | 40–120 字 |
| `veo3` | Veo 3 / Flow | 影片 | scene + character + action + dialogue + camera + audio | 60–200 字 |

---

## 環境需求

| 項目 | 版本 / 說明 |
|------|------------|
| Node.js | v18 以上 |
| npm | 隨 Node.js 附帶 |
| Supabase | Free Tier 即可（最多 3 人協作） |
| Ollama | 本地安裝，用於 LLM 翻譯功能（**可選**） |
| 推薦 LLM 模型 | `qwen3:8b`（~5GB）或 `gemma4:26b`（~18GB） |

> **注意：** Ollama 為可選功能。不安裝亦可手動輸入英文 Prompt，但翻譯與結構化功能將無法使用。

---

## 安裝與設定

### 1. Clone 專案

```bash
git clone https://github.com/YOUR_USERNAME/prompt-editor.git
cd prompt-editor
npm install
```

### 2. 建立 Supabase 專案

1. 前往 [supabase.com](https://supabase.com) 建立新專案
2. 記下 **Project URL** 與 **anon key**（Project Settings → API）
3. 在 **SQL Editor** 執行 `supabase/schema.sql`（建表、RLS、seed 系統標籤）
4. 接著執行以下補充 SQL：

```sql
-- INSERT WITH CHECK 政策
CREATE POLICY "projects_insert" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "shots_insert" ON shots
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM projects WHERE projects.id = shots.project_id AND projects.user_id = auth.uid())
  );

CREATE POLICY "prompts_insert" ON prompts
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM shots
      JOIN projects ON projects.id = shots.project_id
      WHERE shots.id = prompts.shot_id AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "prompt_versions_insert" ON prompt_versions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM prompts
      JOIN shots ON shots.id = prompts.shot_id
      JOIN projects ON projects.id = shots.project_id
      WHERE prompts.id = prompt_versions.prompt_id AND projects.user_id = auth.uid()
    )
  );

-- GRANT 執行權限
GRANT ALL ON projects        TO authenticated;
GRANT ALL ON shots           TO authenticated;
GRANT ALL ON prompts         TO authenticated;
GRANT ALL ON prompt_versions TO authenticated;
GRANT ALL ON tag_library     TO authenticated;

-- UNIQUE 約束（防止 prompt 重複建立）
ALTER TABLE prompts ADD CONSTRAINT prompts_shot_id_unique UNIQUE (shot_id);
```

### 3. 設定 GitHub OAuth

1. GitHub → Settings → Developer settings → OAuth Apps → **New OAuth App**
   - **Homepage URL：** `http://localhost:3000`
   - **Authorization callback URL：** `https://<your-project-id>.supabase.co/auth/v1/callback`
2. 複製 Client ID 與 Client Secret
3. Supabase Dashboard → **Authentication → Providers → GitHub** → 填入後儲存

### 4. 設定環境變數

```bash
cp .env.local.example .env.local
```

填入 `.env.local`：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

# Site URL（本地開發）
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Local LLM（可選）
NEXT_PUBLIC_LOCAL_LLM_API_URL=http://localhost:11434
NEXT_PUBLIC_LOCAL_LLM_MODEL=qwen3:8b
```

> ⚠️ `.env.local` 已加入 `.gitignore`，請勿推上 Git。

### 5. 安裝 Ollama（可選）

前往 [ollama.com](https://ollama.com) 下載安裝後：

```bash
# 拉取推薦模型（擇一）
ollama pull qwen3:8b      # 輕量快速，推薦
ollama pull gemma4:26b    # 品質更高，需較多 VRAM

# 確認運行狀態
curl http://localhost:11434/api/tags
```

### 6. 啟動開發伺服器

```bash
npm run dev
# 開啟 → http://localhost:3000
```

---

## 操作手冊

### 登入

開啟 `http://localhost:3000`，點擊「**使用 GitHub 登入**」完成 OAuth 授權。

---

### 建立專案

1. 左側欄點擊 **+** 按鈕
2. 輸入專案名稱，按 Enter 或點「建立」
3. 系統自動導向至新專案頁面

---

### 管理分鏡（Shot）

1. 在專案頁面點擊「**＋ 新增分鏡**」
2. **雙擊**分鏡名稱可重新命名（按 Enter 確認，Escape 取消）
3. 拖曳左側 ⠿ 圖示調整順序
4. 點擊分鏡名稱進入 Prompt 編輯器

---

### 編寫 Prompt

#### Step 1 — 選擇目標模型
左上角下拉選單選擇模型，「格式結構」欄位即時更新。

#### Step 2 — 輸入中文描述
在「**中文描述**」欄位輸入想法，不需考慮格式。

#### Step 3 — 翻譯或結構化

| 按鈕 | 說明 |
|------|------|
| **翻譯 →** | 中文 → 英文，依目標模型格式輸出 |
| **結構化 ⚡** | 將現有文字重新依模型 structure 排列 |

> 兩個功能都需要 Ollama 運行中。

#### Step 4 — 微調與插入標籤
- 直接在英文 Prompt 欄位手動編輯
- 從右側標籤庫點擊標籤 → 插入游標位置

#### Step 5 — 複製使用
右上角「**複製**」按鈕，直接複製至剪貼簿，貼入 ComfyUI 或其他工具。

---

### 快照版本管理

| 操作 | 說明 |
|------|------|
| 儲存快照 | 編輯器底部「儲存快照」→ 輸入名稱（可選）→ Enter |
| 查看版本 | 右側「快照」Tab，顯示模型 badge + 時間戳 |
| 還原版本 | 點擊快照展開 → 「還原」→ 內容載入至編輯器 |
| 刪除版本 | 展開後點垃圾桶圖示 |

---

### 自動存檔

每次修改後 **1.5 秒**自動存入 Supabase：

- ✓ `已儲存` — 同步完成
- ⟳ `儲存中` — 寫入中
- ✗ `儲存失敗` — 確認網路或重新整理

---

## 標籤庫說明

### 使用標籤
1. 點擊右側「標籤庫」Tab
2. 展開分類
3. 點擊標籤 → 自動插入英文 Prompt 游標位置
4. 搜尋欄支援中英關鍵字過濾

### 新增自訂標籤
1. 底部點「**+ 新增自訂標籤**」
2. 填入：分類、顯示名稱、英文 Prompt 片段
3. 儲存後立即可用

> 自訂標籤 hover 後右上角出現 × 可刪除。系統內建標籤不可刪除。

### 模型相容性
部分標籤（運鏡方式、相機型號）僅對特定影片模型顯示，系統依目前選擇自動過濾。

---

## Roadmap

### ✅ 已完成 Phase 1–4

- [x] GitHub OAuth 登入
- [x] 專案 / 分鏡 CRUD + 拖曳排序
- [x] 雙語 Prompt 編輯器（中 → 英）
- [x] 9 種模型 Profile + 格式結構提示
- [x] Ollama 翻譯 + 結構化轉換
- [x] 手動快照版本管理
- [x] 系統 + 個人標籤庫（5 大類別）
- [x] 自動存檔 + 錯誤回饋

### 🔲 Phase 5 計畫中

- [ ] `(keyword:1.5)` 權重語法支援（SDXL / FLUX）
- [ ] ComfyUI workflow JSON 匯出
- [ ] 批次匯出所有分鏡的 Prompt（Markdown / JSON / CSV）
- [ ] Seedance 分鏡內時間軸欄位
- [ ] 更多模型：Gemini Omni、CogVideoX、Kling、Mochi 1
- [ ] 圖片 / 影片上傳 → 反推 Prompt（Reverse Prompt）
- [ ] 雲端 LLM 整合（OpenAI / Claude API 作為 Ollama 備用）

---

## 常見問題 FAQ

**Q: 點擊「使用 GitHub 登入」後沒有反應？**  
確認 `src/lib/supabase/middleware.ts` 中 `/auth/` 已列為公開路徑：
```typescript
const isPublicPath = pathname.startsWith('/login') || pathname.startsWith('/auth/')
```

**Q: 翻譯按鈕點了沒有回應？**  
1. 確認 Ollama 正在運行：`curl http://localhost:11434/api/tags`  
2. 確認 `.env.local` 的 model 名稱與 `ollama list` 一致  
3. 重新啟動 dev server（`npm run dev`）

**Q: 重新整理後 Prompt 內容消失？**  
確認已執行 `ALTER TABLE prompts ADD CONSTRAINT prompts_shot_id_unique UNIQUE (shot_id);`  
若已執行仍消失，前往 Supabase Table Editor → prompts，刪除重複的 shot_id 記錄，只保留最舊一筆。

**Q: 顯示「permission denied for table」？**  
執行 GRANT 指令（見[安裝與設定 Step 2](#2-建立-supabase-專案)）。

**Q: 想換用其他 LLM 模型？**  
修改 `.env.local` 的 `NEXT_PUBLIC_LOCAL_LLM_MODEL`，重啟 dev server 即可。

**Q: 可以部署到 Vercel？**  
可以。需將所有 `.env.local` 變數加入 Vercel 環境變數，並更新 Supabase OAuth Callback URL 為 Vercel 網址。Ollama 功能需自行架設可公開訪問的 LLM 服務。

---

## Tech Stack

| 技術 | 版本 | 用途 |
|------|------|------|
| Next.js | 14.x App Router | 框架 + Server Actions |
| React | 18.x | UI |
| Tailwind CSS | 3.x | 樣式 |
| Supabase JS | 2.x | 資料庫 client |
| @supabase/ssr | — | Server-side 認證 |
| @dnd-kit | 6.x / 10.x | 拖曳排序 |
| IBM Plex Mono | — | UI 字型 |
| JetBrains Mono | — | Code 字型 |
| Ollama | — | Local LLM 推論 |

---

## For AI Agents — 自動化安裝輔助指南

> 本章節專為 AI coding agent（Claude Code、Cursor、Copilot 等）在協助其他用戶安裝本系統時提供機器可讀的參考資訊。

### 系統識別

```
Project: prompt-editor
Type: Next.js 14 web application
Database: Supabase (PostgreSQL + Row Level Security)
Auth: GitHub OAuth via Supabase
LLM: Ollama local inference (optional)
Entry point: src/app/page.tsx → redirects to /login or /projects
```

### 關鍵目錄結構

```
prompt-editor/
├── src/
│   ├── app/
│   │   ├── actions/          ← Server Actions (prompts.ts, shots.ts, projects.ts, tags.ts)
│   │   ├── auth/             ← OAuth callback handler
│   │   ├── login/            ← Login page
│   │   └── projects/         ← Main app routes
│   ├── components/
│   │   ├── editor/           ← PromptEditor, RightPanel, TagLibraryPanel, SnapshotPanel
│   │   ├── projects/         ← ProjectSidebar
│   │   └── shots/            ← ShotList, ShotCard
│   └── lib/
│       ├── model-profiles.ts ← 9 model definitions with structure/hint/wordMin/wordMax
│       └── supabase/         ← client.ts, server.ts, middleware.ts
├── supabase/
│   └── schema.sql            ← Full schema + RLS + seed tags
└── .env.local.example        ← Required environment variable template
```

### 必要環境變數（`.env.local`）

| 變數名稱 | 必要 | 說明 |
|---------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase Project URL，格式：`https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon public key（JWT 格式） |
| `NEXT_PUBLIC_SITE_URL` | ✅ | 部署網址，本地開發為 `http://localhost:3000` |
| `NEXT_PUBLIC_LOCAL_LLM_API_URL` | ⬜ | Ollama API，預設 `http://localhost:11434` |
| `NEXT_PUBLIC_LOCAL_LLM_MODEL` | ⬜ | Ollama 模型名稱，如 `qwen3:8b` |

> ⬜ = 可選，不填則 LLM 翻譯功能停用，其餘功能正常。

### 已知安裝陷阱與修正方式

Agent 協助安裝時，遇到以下錯誤請對應處理：

#### 1. `permission denied for table projects`
**原因：** Supabase RLS 的 INSERT WITH CHECK policy 未建立，或 GRANT 未執行。  
**修正：** 在 Supabase SQL Editor 執行 schema.sql 後，額外執行 README 中「安裝步驟 2」的補充 SQL。

#### 2. 登入後立刻跳回 `/login`（無限循環）
**原因：** `src/lib/supabase/middleware.ts` 的 `isPublicPath` 未包含 `/auth/`。  
**修正：** 確認 middleware 中有以下判斷：
```typescript
const isPublicPath = pathname.startsWith('/login') || pathname.startsWith('/auth/')
```

#### 3. 重新整理後 Prompt 內容消失
**原因：** `prompts` 表缺少 `UNIQUE(shot_id)` 約束，`getOrCreatePrompt` 每次可能建立新記錄。  
**修正：**
```sql
ALTER TABLE prompts ADD CONSTRAINT prompts_shot_id_unique UNIQUE (shot_id);
```

#### 4. Ollama 翻譯顯示錯誤
**原因：** Ollama 未啟動，或 `.env.local` 的 model 名稱與已安裝模型不符。  
**診斷指令：** `curl http://localhost:11434/api/tags`（應回傳 JSON）  
**查看已安裝模型：** `ollama list`

#### 5. `schema.sql` 執行報 "already exists" 錯誤
**原因：** Schema 已套用過，重複執行會報錯。  
**處理：** 可安全忽略，只需補執行 INSERT WITH CHECK policy 和 GRANT 部分。

### 設定驗證清單

Agent 完成安裝後，可依序驗證以下項目：

```
□ npm run dev 啟動後 localhost:3000 回傳 307（重導向至 /login）
□ 點擊 GitHub 登入後，callback URL 成功導回 /projects
□ 可建立新專案（左側欄 + 按鈕）
□ 專案頁可新增分鏡
□ 進入分鏡編輯器，輸入文字後 1.5 秒顯示「已儲存」
□ 重新整理後編輯內容仍在
□ （選用）curl http://localhost:11434/api/tags 有回應 → 翻譯功能可用
```

### Supabase 資料表快速參考

```sql
-- 查看現有 prompts（診斷重複問題）
SELECT id, shot_id, created_at FROM prompts ORDER BY shot_id, created_at;

-- 查看 RLS policies
SELECT schemaname, tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public';

-- 查看 UNIQUE constraints
SELECT conname, contype FROM pg_constraint
WHERE conrelid = 'prompts'::regclass AND contype = 'u';
```

---

## Contributing

歡迎任何形式的貢獻！

1. Fork 此 repo
2. 建立 feature branch：`git checkout -b feature/your-feature-name`
3. Commit：`git commit -m "feat: 新增功能說明"`
4. Push：`git push origin feature/your-feature-name`
5. 開 Pull Request

**Commit 風格：**
```
feat:     新增功能
fix:      修復問題
docs:     文件更新
style:    樣式調整（不影響功能）
refactor: 重構
chore:    雜項維護
```

---

## License

MIT License — 詳見 [LICENSE](LICENSE) 檔案。

---

<div align="center">

Built with Next.js · Supabase · Ollama  
Made for ComfyUI creators

</div>
