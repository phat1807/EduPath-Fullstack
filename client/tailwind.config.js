/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        // Giữ nguyên font cũ của bạn
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        
        // <<< DÒNG THÊM VÀO (ĐÃ LÀM SẠCH) >>>
        'patrick-hand': ['"Patrick Hand"', 'cursive'],
      },
      colors: {
        brand: {
          DEFAULT: '#2563EB',
          soft: '#EFF6FF',
          dark: '#1D4ED8',
        },
      },
    },
  },
  plugins: [],
};