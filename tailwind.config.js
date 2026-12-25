/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    borderRadius: {
      none: '0px',
      DEFAULT: '0px',
    },
    extend: {
      fontFamily: {
        sans: ['"Chakra Petch"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cockpit: '#040812',
        obsidian: '#07080a',
        surface: '#081220',
        hudCyan: '#00d8ff',
        hudGold: '#f5a623',
        hudCrimson: '#ff3b5c',
        hudSteel: '#e4e4e7',
        hudMuted: '#71717a',
      },
    },
  },
  plugins: [],
};
