import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        relay: {
          ink: "#101827",
          panel: "#172235",
          line: "#27364b",
          mint: "rgb(var(--relay-accent) / <alpha-value>)",
          muted: "#91A0B5"
        }
      }
    }
  },
  plugins: []
};

export default config;
