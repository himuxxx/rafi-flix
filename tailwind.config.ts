import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        nf: { red: "#E50914", black: "#141414", dark: "#0b0b0b" },
      },
    },
  },
  plugins: [],
};
export default config;
