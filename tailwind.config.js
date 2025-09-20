/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',   // add this
    200: '#bfdbfe',   // optional
    300: '#93c5fd',   // optional
    400: '#60a5fa',   // optional
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',   // optional
    900: '#1e3a8a',
  },
}
    },
  },
  plugins: [],
  darkMode: 'class',
};
