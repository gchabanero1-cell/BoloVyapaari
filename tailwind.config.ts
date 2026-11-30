import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        emeraldDeep: "#065F46",
        saffron: "#D97706",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(6,95,70,0.25)",
      },
    },
  },
  plugins: [],
};
export default config;