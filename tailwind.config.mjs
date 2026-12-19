import plugin from "tailwindcss/plugin";
import animatePlugin from "tailwindcss-animate";

const token = (name) => `hsl(var(--${name}) / <alpha-value>)`;

const type = (name, { weight = true } = {}) => [
  `var(--fs-${name})`,
  {
    lineHeight: `var(--lh-${name})`,
    ...(["body", "small", "caption", "lead"].includes(name)
      ? {}
      : { letterSpacing: `var(--ls-${name})` }),
    ...(weight && ["display", "h1", "h2", "h3", "h4", "stat"].includes(name)
      ? { fontWeight: `var(--fw-${name})` }
      : {}),
  },
];

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      /* ---- colors ---- */
      colors: {
        background: token("background"),
        foreground: token("foreground"),
        card: { DEFAULT: token("card"), foreground: token("card-foreground") },
        popover: { DEFAULT: token("popover"), foreground: token("popover-foreground") },
        primary: {
          DEFAULT: token("primary"),
          foreground: token("primary-foreground"),
          hover: token("primary-hover"),
          soft: token("primary-soft"),
        },
        secondary: { DEFAULT: token("secondary"), foreground: token("secondary-foreground") },
        muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
        subtle: { foreground: token("subtle-foreground") },
        accent: { DEFAULT: token("accent"), foreground: token("accent-foreground") },
        destructive: { DEFAULT: token("destructive"), foreground: token("destructive-foreground") },
        success: { DEFAULT: token("success"), foreground: token("success-foreground") },
        warning: { DEFAULT: token("warning"), foreground: token("warning-foreground") },
        info: { DEFAULT: token("info"), foreground: token("info-foreground") },
        border: token("border"),
        input: token("input"),
        ring: token("ring"),
        chart: {
          1: token("chart-1"),
          2: token("chart-2"),
          3: token("chart-3"),
          4: token("chart-4"),
          5: token("chart-5"),
        },
      },

      /* ---- radius ---- */
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        panel: "var(--radius-panel)",
      },

      /* ---- type scale ---- */
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      fontSize: {
        display: type("display"),
        h1: type("h1"),
        h2: type("h2"),
        h3: type("h3"),
        h4: type("h4"),
        stat: type("stat"),
        lead: type("lead"),
        body: type("body"),
        small: type("small"),
        caption: type("caption"),
      },

      /* ---- spacing ---- */
      spacing: {
        section: "var(--section-y)",
        nav: "var(--nav-offset)",
      },
      maxWidth: {
        container: "var(--container-max)",
      },

      /* ---- shadows ---- */
      boxShadow: {
        elevated: "var(--shadow-elevated)",
        "glow-sm": "var(--shadow-glow-sm)",
        glow: "var(--shadow-glow)",
        "glow-lg": "var(--shadow-glow-lg)",
      },

      /* ---- motion ---- */
      transitionTimingFunction: {
        "out-expo": "var(--ease-out-expo)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
      },

      /* ---- background images ---- */
      backgroundImage: {
        "gradient-accent": "linear-gradient(to right, hsl(var(--gradient-from)), hsl(var(--gradient-to)))",
      },

      /* ---- keyframes + animations ---- */
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(calc(-100% - var(--gap)))" },
        },
        "marquee-vertical": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(calc(-100% - var(--gap)))" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "border-beam": {
          "100%": { "offset-distance": "100%" },
        },
        shine: {
          "0%": { "background-position": "0% 0%" },
          "50%": { "background-position": "100% 100%" },
          to: { "background-position": "0% 0%" },
        },
      },
      animation: {
        marquee: "marquee var(--duration) infinite linear",
        "marquee-vertical": "marquee-vertical var(--duration) linear infinite",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "border-beam": "border-beam calc(var(--duration)*1s) infinite linear",
        shine: "shine var(--duration) infinite linear",
      },
    },
  },
  plugins: [
    animatePlugin,
    plugin(({ addUtilities }) => {
      addUtilities({
        ".text-gradient-accent": {
          "background-image": "linear-gradient(to right, hsl(var(--gradient-from)), hsl(var(--gradient-to)))",
          "-webkit-background-clip": "text",
          "background-clip": "text",
          color: "transparent",
        },
        ".bg-grid": {
          "background-image":
            "linear-gradient(hsl(var(--foreground) / 0.05) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.05) 1px, transparent 1px)",
          "background-size": "var(--grid-size) var(--grid-size)",
        },
        ".bg-glow-top-right": {
          "background-image":
            "radial-gradient(55% 60% at 80% 0%, hsl(var(--primary) / 0.14), transparent 70%)",
        },
        ".bg-glow-center": {
          "background-image":
            "radial-gradient(45% 40% at 50% 50%, hsl(var(--primary) / 0.08), transparent 70%)",
        },
        ".mask-fade-radial": {
          "mask-image": "radial-gradient(ellipse at 70% 40%, black, transparent 70%)",
          "-webkit-mask-image": "radial-gradient(ellipse at 70% 40%, black, transparent 70%)",
        },
        ".mask-fade-b": {
          "mask-image": "linear-gradient(to bottom, black, transparent 85%)",
          "-webkit-mask-image": "linear-gradient(to bottom, black, transparent 85%)",
        },
        ".mask-fade-x": {
          "mask-image": "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          "-webkit-mask-image":
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        },
        ".scrollbar-none": {
          "scrollbar-width": "none",
          "&::-webkit-scrollbar": { display: "none" },
        },
        ".tabular": { "font-variant-numeric": "tabular-nums" },
      });
    }),
  ],
};
