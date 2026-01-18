/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0b0f14",
          800: "#121824",
          700: "#1b2433",
          600: "#2b3648",
        },
        fog: {
          100: "#f5f7fb",
          200: "#eef2f8",
          300: "#d6dce8",
        },
        accent: {
          500: "#2ea4ff",
          600: "#1a76d2",
        },
      },
    },
  },
  plugins: [],
};
