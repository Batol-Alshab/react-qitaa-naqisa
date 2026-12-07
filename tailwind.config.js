
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],

  theme: {
    extend: {
      // Typography
      fontFamily: {
        arabic: ["var(--font-arabic)"],
        mono: ["var(--font-mono)"],
      },

      fontSize: {
        xs: ["0.8rem", { lineHeight: "1.12rem" }],
        sm: ["0.93rem", { lineHeight: "1.4rem" }],
        base: ["1.06rem", { lineHeight: "1.68rem" }],
        lg: ["1.2rem", { lineHeight: "1.96rem" }],
        xl: ["1.33rem", { lineHeight: "1.96rem" }],
        "2xl": ["1.6rem", { lineHeight: "2.24rem" }],
        "3xl": ["2rem", { lineHeight: "2.52rem" }],
        "4xl": ["2.39rem", { lineHeight: "2.8rem" }],
        "5xl": ["3.19rem", { lineHeight: "1" }],
        "6xl": ["3.99rem", { lineHeight: "1" }],
        "7xl": ["4.79rem", { lineHeight: "1" }],
        "8xl": ["6.38rem", { lineHeight: "1" }],
        "9xl": ["8.51rem", { lineHeight: "1" }],
        meta: ["var(--landing-font-meta, 0.8rem)", { lineHeight: "1.4" }],
        caption: ["var(--landing-font-caption, 0.86rem)", { lineHeight: "1.45" }],
        "body-sm": ["var(--landing-font-body-sm, 0.93rem)", { lineHeight: "1.6" }],
        body: ["var(--landing-font-body, 1.06rem)", { lineHeight: "1.65" }],
        "card-title": ["var(--landing-font-card-title, 1.06rem)", { lineHeight: "1.35" }],
        "card-title-lg": ["var(--landing-font-card-title-lg, 1.2rem)", { lineHeight: "1.35" }],
        "section-title": ["var(--landing-font-section-title, 1.33rem)", { lineHeight: "1.25" }],
        "section-title-lg": ["var(--landing-font-section-title-lg, 1.6rem)", { lineHeight: "1.25" }],
        "hero-title-mobile": [
          "var(--landing-font-hero-title-mobile, clamp(1.33rem, 7.66vw, 2rem))",
          { lineHeight: "1.3" },
        ],
        "hero-title": [
          "var(--landing-font-hero-title, clamp(1.06rem, 2.66vw, 4.26rem))",
          { lineHeight: "1.4" },
        ],
        "hero-tagline-mobile": [
          "var(--landing-font-hero-tagline-mobile, clamp(0.86rem, 5vw, 1.33rem))",
          { lineHeight: "1.5" },
        ],
        "hero-tagline": [
          "var(--landing-font-hero-tagline, clamp(0.8rem, 1.62vw, 2.79rem))",
          { lineHeight: "1.5" },
        ],
        "tech-meta": "var(--landing-font-meta, 0.8rem)",
        "tech-caption": "var(--landing-font-caption, 0.86rem)",
        "tech-body-sm": "var(--landing-font-body-sm, 0.93rem)",
        "tech-body": "var(--landing-font-body, 1.06rem)",
        "tech-card": "var(--landing-font-card-title, 1.06rem)",
        "tech-card-lg": "var(--landing-font-card-title-lg, 1.2rem)",
        "tech-section": "var(--landing-font-section-title, 1.33rem)",
        "tech-section-lg": "var(--landing-font-section-title-lg, 1.6rem)",
      },

      // Colors - Qitaa Naqisa Design System
      colors: {
        brand: {
          50: "#E6F5F6",
          100: "#C0E5E8",
          200: "#8ACFD4",
          300: "#5BB4BD",
          400: "#2A9EAA",
          500: "#028B99",
          600: "#027582",
          700: "#025F69",
          800: "#034950",
          900: "#02363C",
        },

        accent: {
          400: "#F2B632",
          500: "#E5A91F",
        },

        surface: {
          950: "#0E1113",
          900: "#14181B",
          800: "#1D2124",
          700: "#24282C",
          600: "#2A2F34",
        },

        content: {
          primary: "#F2F5F6",
          secondary: "#A5A8AA",
          muted: "#7F8285",
        },

        border: {
          DEFAULT: "#2E3439",
          strong: "#3F4448",
        },

        danger: {
          DEFAULT: "#D05C4A",
          light: "#E08F80",
        },
      },

      // Border Radius
      borderRadius: {
        card: "6px",
        button: "4px",
      },

      // Shadows
      boxShadow: {
        card: "0 4px 20px rgba(0, 0, 0, 0.2)",
        glow: "0 0 20px rgba(2, 139, 153, 0.15)",
      },

      // Container
      maxWidth: {
        site: "1280px",
      },
    },
  },

  plugins: [],
};
