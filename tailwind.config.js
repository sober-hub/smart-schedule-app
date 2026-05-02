/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
      },
      colors: {
        mist: '#F5FBFA',
        ink: '#16343A',
        sea: '#1FBBA6',
        sky: '#4A9BFF',
        leaf: '#67D38D',
        coral: '#FF7A72',
        sun: '#FFD166',
        lilac: '#B49CFF',
      },
      boxShadow: {
        glow: '0 18px 60px rgba(31, 187, 166, 0.18)',
        soft: '0 18px 46px rgba(22, 52, 58, 0.10)',
      },
      backgroundImage: {
        'soft-grid':
          'linear-gradient(rgba(74,155,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(31,187,166,.08) 1px, transparent 1px)',
      },
      keyframes: {
        pulseHeart: {
          '0%, 100%': { transform: 'scale(1)' },
          '35%': { transform: 'scale(1.16)' },
          '55%': { transform: 'scale(0.96)' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        heart: 'pulseHeart 1.8s ease-in-out infinite',
        floaty: 'floaty 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
