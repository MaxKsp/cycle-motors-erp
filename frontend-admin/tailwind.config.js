/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        preto: {
          DEFAULT: 'rgb(var(--c-bg) / <alpha-value>)',
          light:   'rgb(var(--c-surface) / <alpha-value>)',
          muted:   'rgb(var(--c-surface2) / <alpha-value>)',
        },
        texto:    'rgb(var(--c-text) / <alpha-value>)',
        subtexto: 'rgb(var(--c-text-muted) / <alpha-value>)',
        borda:    'rgb(var(--c-border) / <alpha-value>)',
        vermelho: { DEFAULT: '#C0191B', light: '#E02020', dark: '#8B0000' },
        dourado:  { DEFAULT: '#C8972A', light: '#DDB347', dark: '#9A6F1A' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: 'var(--c-card-shadow)',
      },
    },
  },
  plugins: [],
}
