/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#E01E8F",
        secondary: "#333333",
        success: "#4CAF50",
        danger: "#FF5252",
      }
    },
  },
  plugins: [],
}
