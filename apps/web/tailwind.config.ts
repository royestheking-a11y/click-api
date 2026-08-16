import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // ─── ClickAPI Design System Tokens ─────────────────────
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

      // ─── Typography ─────────────────────────────────────────
      fontFamily: {
        heading: ['Space Grotesk', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1.1' }],
        '6xl': ['3.75rem', { lineHeight: '1.1' }],
        '7xl': ['4.5rem', { lineHeight: '1.05' }],
      },

      // ─── Spacing ─────────────────────────────────────────────
      spacing: {
        '4.5': '1.125rem',
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },

      // ─── Border Radius ────────────────────────────────────────
      borderRadius: {
        '2xs': '2px',
        xs: '4px',
        sm: '6px',
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        '3xl': '24px',
      },

      // ─── Shadows ─────────────────────────────────────────────
      boxShadow: {
        'brand-sm': '0 0 0 1px rgba(108, 92, 231, 0.3)',
        brand: '0 0 20px rgba(108, 92, 231, 0.2)',
        'brand-lg': '0 0 40px rgba(108, 92, 231, 0.3)',
        card: '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.4)',
        glow: '0 0 60px rgba(108, 92, 231, 0.15)',
      },

      // ─── Animations ──────────────────────────────────────────
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-out': {
          from: { opacity: '1', transform: 'translateY(0)' },
          to: { opacity: '0', transform: 'translateY(8px)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        spin: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        'fade-out': 'fade-out 0.2s ease-in',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'slide-in-left': 'slide-in-left 0.3s ease-out',
        shimmer: 'shimmer 2s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        spin: 'spin 0.8s linear infinite',
      },

      // ─── Backdrop ─────────────────────────────────────────────
      backdropBlur: {
        xs: '2px',
        sm: '8px',
        DEFAULT: '12px',
        md: '16px',
        lg: '24px',
      },

      // ─── Transitions ──────────────────────────────────────────
      transitionDuration: {
        DEFAULT: '200ms',
        fast: '100ms',
        slow: '350ms',
      },
    },
  },
  plugins: [],
};

export default config;
