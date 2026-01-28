import type { Config } from "tailwindcss";

const config: Config = {
  mode: "jit",
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./containers/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        xl: "1200px",
      },
    },
    extend: {
      colors: {
        flin: {
          primary: "var(--flin-primary)",
          "green-1": "var(--flin-green-1)",
          "green-2": "var(--flin-green-2)",
          "green-3": "var(--flin-green-3)",
          "green-4": "var(--flin-green-4)",
          "purple-1": "var(--flin-purple-1)",
          "purple-2": "var(--flin-purple-2)",
          "purple-4": "var(--flin-purple-4)",
          "dark-blue": "var(--flin-dark-blue)",
          "dark-gray": "var(--flin-dark-gray)",
          dark: "var(--flin-dark)",
          white: "var(--flin-white)",
        },
        flin2: {
          foreground: "var(--flin2-foreground)",
          border: "var(--flin2-border)",
          primary: "var(--flin2-primary)",
        },
        background: "var(--background)",
        foreground: "var(--foreground)",
        chat: {
          DEFAULT: "var(--chat)",
          foreground: "var(--chat-foreground)",
        },
        "chat-user": {
          DEFAULT: "var(--chat-user)",
          foreground: "var(--chat-user-foreground)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        warning: "var(--warning)",
        "warning-foreground": "var(--warning-foreground)",
        error: "var(--error)",
        "error-foreground": "var(--error-foreground)",
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "shine-pulse": {
          "0%": {
            "background-position": "0% 0%",
          },
          "50%": {
            "background-position": "100% 100%",
          },
          to: {
            "background-position": "0% 0%",
          },
        },
        rainbow: {
          "0%": {
            "background-position": "0%",
          },
          "100%": {
            "background-position": "200%",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "shine-pulse":
          "shine-pulse var(--shine-pulse-duration, 14s) ease-out infinite",
        rainbow: "rainbow var(--speed, 2s) infinite linear",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
