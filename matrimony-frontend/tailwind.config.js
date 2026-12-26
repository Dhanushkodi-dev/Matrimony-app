/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#B22222', // deep red
          hover: '#991B1B',
          dark: '#8B0000',
          light: '#FDE8E8',
        },
        secondary: {
          DEFAULT: '#DAA520', // golden
          hover: '#B8860B',
          dark: '#996515',
          light: '#FEF9C3',
        },
        accent: {
          DEFAULT: '#FFF8DC', // cream
          hover: '#FDF5D0',
          dark: '#F5DEB3',
        },
        dark: {
          DEFAULT: '#2C3E50',
          hover: '#1A252F',
          light: '#34495E',
        },
      },
    },
  },
  plugins: [],
};
