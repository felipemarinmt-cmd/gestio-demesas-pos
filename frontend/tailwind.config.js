/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf8ed',
          100: '#F2CC85',
          200: '#F2B544',
          300: '#e08a28',
          400: '#d36e15',
          500: '#BF5B04',
          600: '#994903',
          700: '#733702',
          800: '#592902',
          900: '#401801',
        }
      }
    },
  },
  plugins: [],
}
