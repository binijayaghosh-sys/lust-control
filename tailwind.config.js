export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        violet: { 300: 'rgb(var(--a3) / <alpha-value>)', 500: 'rgb(var(--a5) / <alpha-value>)', 600: 'rgb(var(--a6) / <alpha-value>)', 700: 'rgb(var(--a7) / <alpha-value>)' },
        fuchsia: { 500: 'rgb(var(--b5) / <alpha-value>)', 600: 'rgb(var(--b6) / <alpha-value>)' },
        bg: 'rgb(var(--bg) / <alpha-value>)', card: 'rgb(var(--card) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)', mute: 'rgb(var(--mute) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)', accent: 'rgb(var(--accent) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
        display: ['"Sora Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
};
