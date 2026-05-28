import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        ui:   ['var(--font-ui)', 'ui-monospace', 'monospace'],
        code: ['var(--font-code)', 'ui-monospace', 'monospace'],
        sans: ['var(--font-ui)', 'ui-monospace', 'monospace'],
        mono: ['var(--font-code)', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Brutalist ink palette — replaces gray-*
        ink: {
          DEFAULT: '#0e0e0e',
          50:  '#f2f2f2',
          100: '#d6d6d6',
          200: '#ababab',
          300: '#808080',
          400: '#555555',
          500: '#3a3a3a',
          600: '#282828',
          700: '#1e1e1e',
          800: '#181818',
          900: '#141414',
          950: '#0e0e0e',
        },
        // Fluorescent accent
        accent: {
          DEFAULT: '#e8ff00',
          dim:    'rgba(232,255,0,0.12)',
          muted:  'rgba(232,255,0,0.35)',
        },
        // Keep semantic colors
        background: 'var(--background)',
        foreground: 'var(--foreground)',
      },
      borderRadius: {
        none: '0px',
        sm:   '2px',
        DEFAULT: '2px',
        md:   '3px',
        lg:   '4px',
        xl:   '4px',
        '2xl': '4px',
        full: '9999px',
      },
    },
  },
  plugins: [],
};
export default config;
