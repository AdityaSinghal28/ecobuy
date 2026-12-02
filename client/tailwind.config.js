/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        forest: {
          50: '#f2f8f4',
          100: '#dfefe4',
          200: '#c0dfcb',
          300: '#94c7a7',
          400: '#62a97e',
          500: '#3f8b5f',
          600: '#2e6f4a',
          700: '#25583c',
          800: '#1f4732',
          900: '#1a3b2a',
          950: '#0d2117',
        },
        earth: {
          50: '#faf7f2',
          100: '#f2ece1',
          200: '#e4d7c1',
          300: '#d2bc9a',
          400: '#be9b6f',
          500: '#ae8150',
          600: '#9c6c43',
          700: '#815538',
          800: '#6a4632',
          900: '#583b2c',
        },
      },
    },
  },
  plugins: [],
};

