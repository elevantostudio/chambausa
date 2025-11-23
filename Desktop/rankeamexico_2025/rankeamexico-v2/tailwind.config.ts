import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta mexicana moderna
        'mexico-red': '#D42E12',
        'mexico-orange': '#F46036',
        'mexico-green': '#1B998B',
        'mexico-jade': '#52D681',
        'mexico-navy': '#2E294E',
        'mexico-sand': '#F4E3D7',
      },
      backgroundImage: {
        'gradient-mexico': 'linear-gradient(135deg, #D42E12 0%, #F46036 100%)',
        'gradient-jade': 'linear-gradient(135deg, #1B998B 0%, #52D681 100%)',
        'gradient-sunset': 'linear-gradient(135deg, #F46036 0%, #D42E12 50%, #2E294E 100%)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-outfit)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
} satisfies Config;
