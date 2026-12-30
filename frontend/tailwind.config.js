/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#062450',
          dark: '#041938',
          light: '#0C3570',
        },
        brand: {
          orange: '#F77A09',
          orangeHover: '#DF6C06',
          sky: '#0086D9',
          skySoft: '#EBF5FC',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F4F7FB',
        },
        ink: {
          DEFAULT: '#334155',
          muted: '#64748B',
        },
        line: {
          DEFAULT: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'],
      },
      maxWidth: {
        site: '1240px',
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(6, 36, 80, 0.06)',
        card: '0 10px 30px rgba(6, 36, 80, 0.08)',
      },
    },
  },
  plugins: [],
};
