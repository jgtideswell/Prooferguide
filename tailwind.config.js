/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./guides/**/*.html",
    "./assets/**/*.js",
    "./scripts/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FAF8F5',
          100: '#F5EFEB',
          200: '#E8DDD2',
          300: '#D8C3AE',
          400: '#D48A5C',
          500: '#C86D3B',
          600: '#B05929',
          700: '#8F4620',
          800: '#3D312A',
          900: '#231B17',
          accent: '#C86D3B',
          accentHover: '#B05929'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        heading: ['Outfit', 'Inter', 'sans-serif']
      }
    }
  },
  plugins: [
    require('@tailwindcss/typography')
  ]
};
