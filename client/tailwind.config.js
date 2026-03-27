/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#f0f3f9', 100: '#d9e0ef', 200: '#b3c1df', 300: '#8da2cf', 400: '#4e6faf', 500: '#1B3A6B', 600: '#173260', 700: '#122750', 800: '#0e1d3d', 900: '#091329' },
        gold: { 50: '#FFFBEB', 100: '#FFF3C4', 200: '#FCE588', 300: '#F4A300', 400: '#E09200', 500: '#C47F00', 600: '#A06700', 700: '#7C5000', 800: '#583900', 900: '#342200' },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        heading: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
