/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: "#3713ec",
        "background-light": "#f6f6f8",
        "background-dark": "#131022",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: "0 4px 20px rgba(0, 0, 0, 0.05)",
        glass: "0 8px 32px 0 rgba(55, 19, 236, 0.07)",
      },
    },
  },
  plugins: [],
}