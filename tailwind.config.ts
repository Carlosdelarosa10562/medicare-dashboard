import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0a0a0a',
          card: '#141414',
          elevated: '#1e1e1e',
          border: '#2a2a2a',
        },
      },
    },
  },
  plugins: [],
};

export default config;
