/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        surface: '#FFFFFF',
        structural: '#F5F5F7',
        cloud: '#F8F9FA',
        obsidian: '#1D1D1F',
        ink: '#1D1D1F',
        muted: '#6E6E73',
        subtle: '#86868B',
        hairline: '#E5E5EA',
        cobalt: '#0071E3',
        cobaltHover: '#0077ED',
        ochre: '#D97706',
        emerald: '#188038',
        crimson: '#D93025',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        arch: '20px',
        bento: '28px',
      },
      boxShadow: {
        bento: '0 2px 14px rgba(0, 0, 0, 0.03)',
        'bento-hover': '0 20px 48px rgba(0, 0, 0, 0.07)',
      },
    },
  },
  plugins: [],
};
