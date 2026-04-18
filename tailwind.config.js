/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-cairo)", "sans-serif"],
      },
      colors: {
        main: "hsl(var(--bg-main) / <alpha-value>)",
        surface: "hsl(var(--bg-surface) / <alpha-value>)",

        primary: "hsl(var(--text-primary) / <alpha-value>)",
        secondary: "hsl(var(--text-secondary) / <alpha-value>)",
        inverted: "hsl(var(--text-inverted) / <alpha-value>)",

        border: "hsl(var(--border-color) / <alpha-value>)",

        turbo: {
          yellow: "hsl(var(--brand-yellow) / <alpha-value>)",
          red: "hsl(var(--brand-red) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
};