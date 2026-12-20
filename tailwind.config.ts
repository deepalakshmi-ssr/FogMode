import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: {
      ink: "#101827",
      muted: "#758197",
      canvas: "#f5f7fb",
      brand: "#5267e8",
      mint: "#dff7ef"
    },
    boxShadow: { soft: "0 18px 55px rgba(22,34,64,.07)" }
  }},
  plugins: []
};
export default config;
