/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        emergency: {
          red: '#DC2626',
          dark: '#991B1B',
          light: '#FEE2E2',
        },
        safe: {
          green: '#16A34A',
          light: '#DCFCE7',
        },
        warning: {
          amber: '#D97706',
          light: '#FEF3C7',
        },
        primary: {
          50: '#FFF1F2',
          100: '#FFE4E6',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
          800: '#9F1239',
          900: '#881337',
        },
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
