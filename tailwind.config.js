/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          light: '#f4f7fb',
          dark: '#080d19',
        },
        surface: {
          light: '#ffffff',
          dark: '#0f172a',
          raised: '#151f35',
        },
        ink: {
          DEFAULT: '#172033',
          soft: '#526078',
          dark: '#e7edf7',
          muted: '#94a3b8',
        },
        lab: {
          indigo: '#6366f1',
          indigoDeep: '#4338ca',
          amber: '#f59e0b',
          rose: '#f43f5e',
          emerald: '#10b981',
          cyan: '#06b6d4',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk Variable"', '"Space Grotesk"', 'ui-sans-serif', 'sans-serif'],
        sans: ['"Manrope Variable"', '"Manrope"', 'ui-sans-serif', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      opacity: {
        35: '0.35',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        78: '0.78',
        82: '0.82',
        88: '0.88',
        92: '0.92',
      },
      boxShadow: {
        lab: '0 18px 50px -28px rgba(30, 41, 59, 0.35), 0 4px 16px -10px rgba(30, 41, 59, 0.16)',
        'lab-dark': '0 24px 70px -32px rgba(0, 0, 0, 0.9), 0 4px 22px -12px rgba(2, 6, 23, 0.8)',
        amber: '0 0 0 1px rgba(245, 158, 11, 0.34), 0 0 22px -8px rgba(245, 158, 11, 0.8)',
        rose: '0 0 0 1px rgba(244, 63, 94, 0.34), 0 0 22px -8px rgba(244, 63, 94, 0.72)',
        emerald: '0 0 0 1px rgba(16, 185, 129, 0.32), 0 0 22px -8px rgba(16, 185, 129, 0.68)',
      },
      backgroundImage: {
        'dot-grid-light':
          'radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.28) 1px, transparent 0)',
        'dot-grid-dark':
          'radial-gradient(circle at 1px 1px, rgb(100 116 139 / 0.24) 1px, transparent 0)',
        'lab-radial':
          'radial-gradient(circle at 18% 8%, rgb(99 102 241 / 0.10), transparent 34%), radial-gradient(circle at 85% 92%, rgb(6 182 212 / 0.08), transparent 28%)',
        'lab-radial-dark':
          'radial-gradient(circle at 18% 8%, rgb(99 102 241 / 0.16), transparent 34%), radial-gradient(circle at 85% 92%, rgb(6 182 212 / 0.10), transparent 28%)',
      },
      backgroundSize: {
        'dot-grid': '22px 22px',
      },
      keyframes: {
        'soft-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.72' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'soft-pulse': 'soft-pulse 1.8s ease-in-out infinite',
        'rise-in': 'rise-in 420ms ease-out both',
      },
    },
  },
  plugins: [],
};
