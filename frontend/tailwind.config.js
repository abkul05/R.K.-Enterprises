/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F7F4',
        surface: '#FFFFFF',
        stoneborder: '#E4E0D8',
        ink: '#14181F',
        slateink: '#525C6A',
        brass: {
          DEFAULT: '#C2702A',
          dark: '#A35A1D',
          light: '#FBF3EC',
        },
        stockgreen: '#0F766E',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
