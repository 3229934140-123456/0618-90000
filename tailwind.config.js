/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        primary: {
          50: '#FFF7F3',
          100: '#FFE8DC',
          200: '#FFD0B8',
          300: '#FFB18C',
          400: '#FF8A5A',
          500: '#FF7A45',
          600: '#F0602A',
          700: '#C94A1C',
          800: '#A03C19',
          900: '#823519',
        },
        secondary: {
          50: '#F0FBFA',
          100: '#D4F4F1',
          200: '#A9E9E2',
          300: '#75D7CD',
          400: '#4ECDC4',
          500: '#2CB8AE',
          600: '#1F968F',
          700: '#1D7872',
          800: '#1C5F5B',
          900: '#1B4F4C',
        },
        warm: {
          50: '#FAF8F5',
          100: '#F5F0E8',
          200: '#E8DFD3',
          300: '#D9C9B5',
          400: '#C4AF96',
          500: '#B09779',
          600: '#9A7E5F',
          700: '#7E654D',
          800: '#685341',
          900: '#574638',
        },
      },
      fontFamily: {
        display: ['"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        body: ['"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'warm': '0 4px 20px rgba(255, 122, 69, 0.1)',
        'warm-lg': '0 8px 30px rgba(255, 122, 69, 0.15)',
        'soft': '0 2px 12px rgba(0, 0, 0, 0.06)',
        'soft-lg': '0 4px 24px rgba(0, 0, 0, 0.08)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
