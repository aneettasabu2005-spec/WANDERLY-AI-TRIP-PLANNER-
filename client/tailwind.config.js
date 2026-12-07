/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f2f7fb',
          100: '#e3eef6',
          200: '#c3dceb',
          300: '#91c0dc',
          400: '#3f7089',
          500: '#2a6f96',
          600: '#246792',
          700: '#205376',
          800: '#204762',
          900: '#1f3c53',
          950: '#071b2e',
        },
        sky: {
          50: '#effaff',
          100: '#def5ff',
          200: '#b6edff',
          300: '#75e1ff',
          400: '#2cd2ff',
          500: '#06bdf1',
          600: '#0077a4',
          700: '#0078a7',
          800: '#08658a',
          900: '#0d5472',
          950: '#07354b',
        },
        teal: {
          50: '#effefb',
          100: '#c9fff3',
          200: '#94fee8',
          300: '#56f5da',
          400: '#24e0c7',
          500: '#0bc4ae',
          600: '#057f70',
          700: '#087e73',
          800: '#0b645d',
          900: '#0e534e',
          950: '#013330',
        },
        sand: {
          50: '#fdfaf4',
          100: '#faf2e3',
          200: '#f4e4c5',
          300: '#ebcd98',
          400: '#e2b36d',
          500: '#d99a4c',
          600: '#ca7e3a',
          700: '#a86331',
          800: '#87502e',
          900: '#6e4228',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 18px 60px -24px rgba(7, 27, 46, 0.22)',
        lift: '0 30px 80px -30px rgba(7, 27, 46, 0.35)',
        glow: '0 0 0 1px rgba(255,255,255,.16), 0 24px 64px -16px rgba(6, 189, 241, .35)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(to right, rgba(255,255,255,.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.055) 1px, transparent 1px)',
      },
      animation: {
        'fade-up': 'fadeUp .7s cubic-bezier(.22,1,.36,1) both',
        'fade-in': 'fadeIn .5s ease both',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 11s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
        'pulse-ring': 'pulseRing 2.8s ease-out infinite',
        marquee: 'marquee 38s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseRing: {
          '0%': { transform: 'scale(.85)', opacity: '0.65' },
          '80%, 100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
