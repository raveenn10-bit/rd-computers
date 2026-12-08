import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        rd: {
          red: '#D71920',
          redDark: '#B01218',
          black: '#101114',
          surface: '#181A20',
          light: '#F4F5F7',
          gold: '#FFB800',
        },
      },
      fontFamily: {
        heading: ['var(--font-display)', 'var(--font-space-grotesk)', 'sans-serif'],
        label: ['var(--font-space-grotesk)', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        sans: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
