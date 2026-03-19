/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#050810",
          900: "#0a0e1a",
          800: "#0f1629",
          700: "#161f38",
          600: "#1e2d4d",
        },
        emerald: { DEFAULT: "#10b981" },
        gold:    { DEFAULT: "#f59e0b" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
