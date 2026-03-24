/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      colors: {
        blush: {
          50: "#fff1f6",
          100: "#ffe4ee",
          200: "#ffc7dc",
          300: "#ff9fc2",
          400: "#ff6fae",
          500: "#ff3b97",
          600: "#f0147f",
          700: "#c50e65",
          800: "#9f0f55",
          900: "#85124c"
        },
        lilac: {
          50: "#f6f3ff",
          100: "#efe9ff",
          200: "#ded3ff",
          300: "#c6b0ff",
          400: "#a886ff",
          500: "#8a5cff",
          600: "#7439ff",
          700: "#5f22f5",
          800: "#4d1bc4",
          900: "#40189b"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(255, 59, 151, 0.12), 0 2px 10px rgba(138, 92, 255, 0.10)",
        float: "0 20px 60px rgba(0,0,0,0.18)"
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-30%)" },
          "100%": { transform: "translateX(130%)" }
        }
      },
      animation: {
        shimmer: "shimmer 1.8s ease-in-out infinite"
      }
    },
  },
  plugins: [require("@tailwindcss/forms")],
};

