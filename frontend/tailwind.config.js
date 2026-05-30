/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f5f1ea",
        foreground: "#11233b",

        graphite: "#16212f",
        navy: "#1a2b44",
        bankgold: "#c8a96a",

        "premium-dark": "#0f1c2e",
        "premium-navy": "#16253b",
        "premium-deep": "#203a56",
        "premium-teal": "#2f8f88",
        "premium-sky": "#8ab9e8",
        "premium-gold": "#c8a96a",
        "premium-rose": "#9d6a71",

        "panel-light": "rgba(255, 253, 249, 0.82)",
        "panel-strong": "rgba(255, 251, 245, 0.94)",
        card: "rgba(255, 252, 247, 0.78)",
        border: "rgba(17, 35, 59, 0.10)",
        muted: "#6b7280"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"]
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.875rem"
      },
      boxShadow: {
        premium: "0 24px 70px rgba(17, 35, 59, 0.10)",
        "premium-glow": "0 0 40px rgba(47, 143, 136, 0.16)",
        "premium-card": "0 20px 60px rgba(17, 35, 59, 0.12)",
        "premium-light": "0 12px 36px rgba(17, 35, 59, 0.08)"
      },
      backdropFilter: {
        glass: "blur(22px)"
      },
      animation: {
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        shimmer: "shimmer 2s ease-in-out infinite"
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { opacity: "0.85" },
          "50%": { opacity: "1" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" }
        }
      }
    }
  },
  plugins: []
};