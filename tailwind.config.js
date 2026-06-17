/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FFF7F2',
          100: '#FFE8D9',
          200: '#FFD0B3',
          300: '#FFB080',
          400: '#FF8B4D',
          500: '#FF6B35',
          600: '#E55A2B',
          700: '#B84621',
          800: '#8C3519',
          900: '#5E2411',
        },
        warm: {
          50: '#FFFBF5',
          100: '#FFF8F0',
          200: '#F5E6D3',
          300: '#E8D4BE',
          400: '#D4B896',
          500: '#B8956A',
          600: '#8B6E47',
          700: '#5D4A31',
          800: '#3D3020',
          900: '#1F1810',
        },
        success: {
          500: '#10B981',
          600: '#059669',
        },
        danger: {
          500: '#EF4444',
          600: '#DC2626',
        },
      },
      fontFamily: {
        display: ['"Playfair Display', 'serif'],
        body: ['"Noto Sans SC"', 'sans-serif'],
      },
      boxShadow: {
        'warm': '0 4px 20px rgba(255, 107, 53, 0.15)',
        'card': '0 2px 12px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 30px rgba(0, 0, 0, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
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
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
};
