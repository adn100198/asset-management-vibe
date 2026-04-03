/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // PVI AM brand palette
        pvi: {
          50:  '#eef2f8',
          100: '#d5e0ef',
          200: '#adc0df',
          300: '#7698c5',
          400: '#4d77ad',
          500: '#2a5594',
          600: '#193665',  // primary navy
          700: '#142d54',
          800: '#0f2240',
          900: '#09152a',
        },
        pvired: {
          50:  '#fde8e9',
          100: '#fac5c7',
          200: '#f5898d',
          300: '#ee5358',
          400: '#e83036',
          500: '#e32026',  // secondary red
          600: '#c71c21',
          700: '#aa171c',
          800: '#8e1217',
          900: '#5e0c0f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
  safelist: [
    { pattern: /^bg-pvi-/ },
    { pattern: /^text-pvi-/ },
    { pattern: /^border-pvi-/ },
    { pattern: /^ring-pvi-/ },
    { pattern: /^hover:bg-pvi-/ },
    { pattern: /^hover:text-pvi-/ },
    { pattern: /^focus:ring-pvi-/ },
    { pattern: /^focus:border-pvi-/ },
    { pattern: /^bg-pvired-/ },
    { pattern: /^text-pvired-/ },
    { pattern: /^border-pvired-/ },
    { pattern: /^hover:bg-pvired-/ },
  ],
};
