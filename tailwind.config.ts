import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Cinzel', 'serif'],
        body: ['var(--font-body)', 'Noto Sans KR', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        // Hextech palette (LoL client)
        bg: {
          deep:     '#010a13',
          primary:  '#091428',
          secondary:'#0a1428',
          tertiary: '#0f1e3c',
          surface:  '#1e2a3f',
        },
        gold: {
          bright: '#f0e6d2',
          DEFAULT:'#c8aa6e',
          muted:  '#a09b8c',
          dark:   '#785a28',
          deep:   '#463714',
        },
        hex: {
          blue:     '#0596aa',
          'blue-soft':'#0ac8b9',
          teal:     '#16d4a7',
        },
        accent: {
          red:    '#e2012d',
          orange: '#ff6b35',
          danger: '#ef4444',
        },
      },
      borderColor: {
        'gold-soft': 'rgba(200, 170, 110, 0.35)',
        'gold-strong': 'rgba(200, 170, 110, 0.6)',
        dim: '#1e2a3f',
      },
      keyframes: {
        'pulse-red': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.6)' },
          '50%': { opacity: '0.7', boxShadow: '0 0 0 6px rgba(239, 68, 68, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-red': 'pulse-red 1.8s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        'fade-up': 'fade-up 0.5s ease-out both',
      },
      backgroundImage: {
        'hex-grid':
          'linear-gradient(rgba(200, 170, 110, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(200, 170, 110, 0.04) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};

export default config;
