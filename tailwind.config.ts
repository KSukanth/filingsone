import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

/**
 * FilingsOne design tokens.
 * Brand orange (#FF6500) is used for large text, accents and button fills (with navy labels).
 * Small orange text uses `orange-ink`, a darker shade that meets WCAG AA on white.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', sm: '1.5rem', lg: '2rem' }, screens: { '2xl': '1240px' } },
    extend: {
      colors: {
        navy: { 950: '#04152D', 900: '#071F41', 800: '#0B2D55', 700: '#17406F', 100: '#E3EAF4', 50: '#EEF3F9' },
        brand: { orange: '#FF6500', 'orange-soft': '#FFF1E8', 'orange-ink': '#B84600' },
        surface: '#F5F7FA',
        ink: { DEFAULT: '#29364A', muted: '#5B6A80', soft: '#8794A8' },
        line: '#E3E8EF',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['3.5rem', { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '800' }],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(7,31,65,0.04), 0 4px 16px rgba(7,31,65,0.06)',
        lift: '0 2px 4px rgba(7,31,65,0.05), 0 16px 40px rgba(7,31,65,0.10)',
        float: '0 8px 30px rgba(7,31,65,0.14)',
      },
      borderRadius: { xl: '0.875rem', '2xl': '1.125rem' },
      keyframes: {
        'float-y': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        'modal-in': { from: { opacity: '0', transform: 'translateY(12px) scale(0.98)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { 'float-y': 'float-y 6s ease-in-out infinite', 'modal-in': 'modal-in 0.22s ease-out' },
    },
  },
  plugins: [typography],
};

export default config;
