/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#CF4520',
          cream: '#F0EBE3',
        },
        abridge: {
          teal: '#2BB5A0',
          indigo: '#6B5BDB',
          mint: '#EBF7F4',
          dark: '#1A1A2E',
          yellow: '#F5C842',
        },
      },
    },
  },
  plugins: [],
};
