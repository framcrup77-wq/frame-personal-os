/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Chakra Petch"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cockpit: '#070d19',
        obsidian: '#0b1322',
        surface: '#0f1b2e',
        hudCyan: '#38bdf8',
        hudEmerald: '#2ee59d',
        hudGold: '#eab308',
        hudCrimson: '#fb4d6a',
        hudSteel: '#e4e4e7',
        hudMuted: '#94a3b8',
      },
    },
  },
  plugins: [],
};
