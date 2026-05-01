/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        ink: {
          50: '#f6f7fb',
          100: '#eceef6',
          200: '#d6d9e8',
          300: '#aab0cc',
          400: '#7e85a8',
          500: '#525a86',
          600: '#3a416b',
          700: '#272d52',
          800: '#171b3b',
          900: '#0b0d22',
          950: '#04051a'
        },
        accent: {
          violet: '#8b5cf6',
          indigo: '#6366f1',
          fuchsia: '#d946ef',
          cyan: '#22d3ee',
          lime: '#a3e635',
          amber: '#fbbf24'
        }
      },
      backgroundImage: {
        'mesh-light':
          'radial-gradient(at 8% 12%, rgba(139,92,246,0.18) 0px, transparent 45%), radial-gradient(at 92% 18%, rgba(34,211,238,0.16) 0px, transparent 45%), radial-gradient(at 50% 95%, rgba(217,70,239,0.14) 0px, transparent 45%)',
        'grid-fade':
          'linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0)), repeating-linear-gradient(0deg, rgba(11,13,34,0.05) 0 1px, transparent 1px 32px), repeating-linear-gradient(90deg, rgba(11,13,34,0.05) 0 1px, transparent 1px 32px)',
        'shine':
          'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.5) 50%, transparent 70%)'
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(99,102,241,0.18), 0 12px 40px -12px rgba(99,102,241,0.45)',
        soft: '0 1px 2px rgba(11,13,34,0.04), 0 8px 24px -8px rgba(11,13,34,0.08)',
        ring: '0 0 0 4px rgba(139,92,246,0.18)'
      },
      animation: {
        'gradient-pan': 'gradient-pan 8s ease infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flow': 'flow 2s linear infinite',
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'shine': 'shine 2.5s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite'
      },
      keyframes: {
        'gradient-pan': {
          '0%, 100%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' }
        },
        flow: {
          '0%': { 'stroke-dashoffset': '24' },
          '100%': { 'stroke-dashoffset': '0' }
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        shine: {
          '0%': { 'background-position': '-200% 0' },
          '100%': { 'background-position': '200% 0' }
        }
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
}
