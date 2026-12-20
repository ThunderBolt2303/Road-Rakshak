/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          cyan: '#00f0ff',
          green: '#00e676',
          amber: '#f59e0b',
          red: '#ef4444',
          dark: '#060913',
          card: '#0f172a'
        }
      }
    },
  },
  plugins: [],
}
