import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6C5CE7',
          'primary-hover': '#5A4BD1',
          'primary-light': 'rgba(108, 92, 231, 0.15)',
          secondary: '#00D4FF',
          'secondary-light': 'rgba(0, 212, 255, 0.15)',
        },
        background: {
          DEFAULT: '#0B1020',
          surface: '#111827',
          elevated: '#1A2035',
          overlay: 'rgba(11, 16, 32, 0.8)',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          subtle: 'rgba(255,255,255,0.04)',
          strong: 'rgba(255,255,255,0.12)',
          brand: 'rgba(108, 92, 231, 0.4)',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          tertiary: '#64748B',
          disabled: '#334155',
          brand: '#6C5CE7',
          accent: '#00D4FF',
        },
        status: {
          success: '#00C48C',
          'success-light': 'rgba(0, 196, 140, 0.15)',
          warning: '#FFB020',
          'warning-light': 'rgba(255, 176, 32, 0.15)',
          danger: '#FF5C7A',
          'danger-light': 'rgba(255, 92, 122, 0.15)',
          info: '#00D4FF',
          'info-light': 'rgba(0, 212, 255, 0.15)',
        },
      },
      fontFamily: {
        heading: ['Space Grotesk', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
