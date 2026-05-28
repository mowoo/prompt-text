import type { Metadata } from 'next'
import { IBM_Plex_Mono, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ui',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-code',
})

export const metadata: Metadata = {
  title: 'Prompt Editor — ComfyUI 多模型提示詞管理',
  description: '專為 ComfyUI 設計的提示詞編輯器，支援 Qwen、FLUX、LTX-Video、Wan Video、HunyuanVideo、Seedance 等主流模型格式輸出。',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW" className="dark">
      <body className={`${ibmPlexMono.variable} ${jetbrainsMono.variable} font-ui bg-ink text-ink-100 antialiased`}>
        {children}
      </body>
    </html>
  )
}
