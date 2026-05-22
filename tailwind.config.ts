import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#ff8c00",
          primaryDark: "#904d00",
          warning: "#fff3e0"
        },
        surface: {
          page: "#f9f9f9",
          card: "#ffffff",
          muted: "#f5f5f5",
          border: "#e0e0e0"
        },
        ink: {
          DEFAULT: "#1a1c1c",
          muted: "#5f5e5e",
          soft: "#656464"
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 8px 20px rgb(0 0 0 / 0.06)"
      }
    }
  },
  plugins: []
}

export default config
