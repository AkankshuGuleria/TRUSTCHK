import type { Config } from "tailwindcss";

/**
 * TrustCheck design tokens.
 *
 * Palette: dark teal surfaces with one restrained teal accent.
 * Risk colors remain distinct to preserve status meaning.
 *
 * Shape rule: cards 24px (rounded-3xl), panels/inputs 14px (rounded-xl+),
 * every interactive button is a full pill.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1360px" } },
    extend: {
      colors: {
        // MD3 flat color tokens
        "surface-container-low": "#152425",
        "off-white": "#E8F2F0",
        "risk-neutral": "#91A8A5",
        "on-surface": "#E8F2F0",
        "on-primary-fixed": "#071718",
        "surface-container-highest": "#233536",
        "warm-ivory": "#E8F2F0",
        "surface-dim": "#081112",
        "outline": "#789391",
        "surface-container": "#152425",
        "surface": "#0C1718",
        "surface-bright": "#1B2B2C",
        "primary": "#4CB7AE",
        "background": "#081112",
        "error-container": "#4A2026",
        "outline-variant": "#304647",
        "risk-high": "#DC3545",
        "on-primary": "#071718",
        "tertiary-container": "#294a49",
        "surface-variant": "#233536",
        "on-background": "#E8F2F0",
        "tertiary-fixed": "#CDE9E5",
        "secondary": "#72C9C1",
        "primary-container": "#1C6663",
        "on-surface-variant": "#B5C9C6",
        "soft-sage": "#183331",
        "surface-container-lowest": "#0C1718",
        "tertiary-fixed-dim": "#92C9C3",
        "secondary-container": "#183331",
        "tertiary": "#A7CFCA",
        "on-primary-container": "#D2F2EE",
        "risk-caution": "#E69A19",
        "on-secondary-container": "#BDE9E4",
        "on-secondary": "#071718",
        "deep-emerald": "#1C6663",
        "primary-fixed": "#CDE9E5",
        "secondary-fixed-dim": "#92C9C3",
        "midnight": "#081112",
        "on-error": "#ffffff",
        "surface-container-high": "#1B2B2C",
        "risk-positive": "#72C9C1",
        "secondary-fixed": "#CDE9E5",
        "primary-fixed-dim": "#92C9C3",
        "on-tertiary": "#071718",
        "error": "#F87171",
        "on-primary-fixed-variant": "#1C6663",
        "on-secondary-fixed": "#071718",
        "on-tertiary-fixed": "#102525",
        "on-error-container": "#FECACA",
        "on-tertiary-container": "#D2F2EE",
        "inverse-surface": "#E8F2F0",
        "inverse-on-surface": "#122021",
        "surface-tint": "#4CB7AE",
        "on-secondary-fixed-variant": "#1C6663",
        // New TrustCheck palette from brief
        primaryBg: {
          ivory: "#E8F2F0",
          offwhite: "#DCEBE9",
        },
        primarySurface: {
          charcoal: "#0C1718",
          midnight: "#081112",
        },
        primaryAccent: {
          emerald: "#4CB7AE",
          deepEmerald: "#1C6663",
        },
        secondaryAccent: {
          mutedTeal: "#72C9C1",
          softSage: "#183331",
          champagne: "#A7CFCA",
        },
        supporting: {
          slate: "#789391",
          warmGrey: "#AFC2BF",
          softGraphite: "#304647",
        },
        semantic: {
          positive: "#72C9C1",
          warning: "#F59E0B", // Amber
          danger: "#EF4444",
          neutral: "#91A8A5",
        },
        ink: {
          950: "#081112",
          900: "#0C1718",
          850: "#122021",
          800: "#192829",
          700: "#233536",
          600: "#304647",
          500: "#496261",
        },
        fg: {
          DEFAULT: "#E8F2F0",
          muted: "#B5C9C6",
          dim: "#789391",
        },
        plasma: { DEFAULT: "#4CB7AE", soft: "#92D4CE", deep: "#1C6663" },
        ember: { DEFAULT: "#72C9C1", soft: "#A7DFD9", deep: "#287B76" },
        mint: { DEFAULT: "#72C9C1", soft: "#BDE9E4", deep: "#287B76" },
        risk: {
          low: "#72C9C1",
          moderate: "#FFB547",
          high: "#FF5470",
          critical: "#FF2D55",
          none: "#789391",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        display: ["var(--font-geist-sans)", "ui-sans-serif", "sans-serif"],
      },
      spacing: {
        "space-xs": "0.25rem",
        "space-sm": "0.5rem",
        "space-md": "1rem",
        "space-lg": "1.5rem",
        "space-xl": "2.5rem",
        "gutter": "1.5rem",
        "margin": "3rem",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      zIndex: {
        // Systemic layers only: content < header < overlay < grain
        header: "40",
        overlay: "50",
        toast: "60",
        grain: "70",
      },
      backgroundImage: {
        "tri-mix": "linear-gradient(110deg, #ffad78 0%, #ffc39d 100%)",
        "tri-mix-soft": "linear-gradient(110deg, rgba(255,173,120,.18) 0%, rgba(158,186,255,.12) 100%)",
      },
      boxShadow: {
        clay: "inset 0 1px 0 rgba(255,255,255,.08), 0 18px 40px -14px rgba(0,0,0,.65)",
        "clay-sm": "inset 0 1px 0 rgba(255,255,255,.08), 0 8px 18px -10px rgba(0,0,0,.65)",
        neu: "inset 3px 3px 8px rgba(0,0,0,.35), inset -2px -2px 6px rgba(255,255,255,.04)",
        glass: "inset 0 1px 0 rgba(255,255,255,.08), 0 24px 60px -24px rgba(0,0,0,.55)",
        "glow-plasma": "0 0 0 1px rgba(76,183,174,.28), 0 12px 40px -12px rgba(76,183,174,.25)",
        "glow-ember": "0 0 0 1px rgba(114,201,193,.24), 0 12px 40px -12px rgba(114,201,193,.2)",
        "glow-mint": "0 0 0 1px rgba(114,201,193,.24), 0 12px 40px -12px rgba(114,201,193,.2)",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        shimmer: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        "beam-x": { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(400%)" } },
        scan: { "0%": { transform: "translateY(-10%)" }, "100%": { transform: "translateY(110%)" } },
        "pulse-ring": {
          "0%": { transform: "scale(.8)", opacity: ".8" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee var(--marquee-duration, 40s) linear infinite",
        "spin-slow": "spin-slow 14s linear infinite",
        shimmer: "shimmer 2.4s linear infinite",
        "beam-x": "beam-x 3.2s cubic-bezier(.16,1,.3,1) infinite",
        scan: "scan 2.2s cubic-bezier(.65,0,.35,1) infinite alternate",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(.16,1,.3,1) infinite",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(.16,1,.3,1)",
      },
    },
  },
  plugins: [],
};

export default config;
