import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Base Blue Color Palette
        base: {
          DEFAULT: '#0052FF',
          50: '#E6EEFF',
          100: '#CCE0FF',
          200: '#99C2FF',
          300: '#66A3FF',
          400: '#3385FF',
          500: '#0052FF',
          600: '#0047E0',
          700: '#003BB8',
          800: '#002E8F',
          900: '#002266',
          950: '#001433',
        },
        // Dark theme colors
        dark: {
          DEFAULT: '#0A0B0D',
          50: '#1A1B1F',
          100: '#141517',
          200: '#0F1012',
          300: '#0A0B0D',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'base-gradient': 'linear-gradient(135deg, #0052FF 0%, #3385FF 100%)',
      },
    },
  },
  plugins: [],
}

export default config
