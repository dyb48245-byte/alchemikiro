/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#09080d',
        vellum: '#17131e',
        vellumLight: '#221c2c',
        arcaneGold: '#d4af37',
        arcaneGoldBright: '#f5d061',
        crimsonCurse: '#b91c1c',
        emeraldBlessing: '#10b981',
      },
      fontFamily: {
        display: ['"Cinzel Decorative"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        grimoire: '0 25px 70px -15px rgba(0, 0, 0, 0.9), 0 0 40px rgba(212, 175, 55, 0.15)',
        goldGlow: '0 0 20px rgba(212, 175, 55, 0.35)',
      },
    },
  },
  plugins: [],
};
