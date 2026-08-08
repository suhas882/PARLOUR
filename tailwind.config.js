/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#D4A373',
          hover: '#b88656',
          glow: 'rgba(212, 163, 115, 0.2)',
        },
        bg: {
          dark: '#09090b',
          surface: '#121214',
          surfaceHover: '#1c1c1f',
        },
        text: {
          main: '#f4f4f5',
          muted: '#a1a1aa',
        },
        gold: {
          light: '#f5e6d3',
          DEFAULT: '#D4A373',
          dark: '#b88656',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      transitionTimingFunction: {
        custom: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }
    },
  },
  plugins: [],
}
