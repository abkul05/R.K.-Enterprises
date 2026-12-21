/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F3EE',
        surface: '#FFFFFF',
        stoneborder: '#E4D8CC',
        ink: '#2C1D18',
        slateink: '#6B564D',
        coffee: {
          DEFAULT: '#5D4037',
          dark: '#3B251E',
          deep: '#2A1A15',
          medium: '#795548',
          light: '#F1E9E1',
          cream: '#FAF6F1',
        },
        // Remapped so all components seamlessly adopt the rich Coffee palette
        rknavy: {
          DEFAULT: '#5D4037',
          dark: '#3B251E',
          light: '#F1E9E1',
        },
        rkred: {
          DEFAULT: '#B83227',
          dark: '#96271E',
          light: '#FBECEB',
        },
        brass: {
          DEFAULT: '#8D5B3C',
          dark: '#5D4037',
          light: '#F1E9E1',
        },
        stockgreen: '#2E6F4E',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(44, 29, 24, 0.06), 0 1px 2px rgba(44, 29, 24, 0.04)',
        elevated: '0 14px 32px -12px rgba(59, 37, 30, 0.22)',
      },
    },
  },
  plugins: [],
};
