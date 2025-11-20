/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0f172a', // Keep for text/dark elements
        secondary: '#64748b',
        accent: '#2563eb', // Darker blue (blue-600) to match reference
        background: '#ffffff', // Pure white background as per analysis
        surface: '#ffffff',
        border: '#e2e8f0', // slate-200
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
