/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Avenir Next', 'Noto Sans CJK SC', 'Noto Sans CJK KR', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
        serif: ['Avenir Next', 'Noto Sans CJK SC', 'Noto Sans CJK KR', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
      colors: {
        border: 'oklch(var(--border))',
        input: 'oklch(var(--input))',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        background: 'oklch(var(--background) / <alpha-value>)',
        foreground: 'oklch(var(--foreground))',
        primary: { DEFAULT: 'oklch(var(--primary) / <alpha-value>)', foreground: 'oklch(var(--primary-foreground))' },
        secondary: { DEFAULT: 'oklch(var(--secondary))', foreground: 'oklch(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'oklch(var(--destructive) / <alpha-value>)', foreground: 'oklch(var(--destructive-foreground))' },
        muted: { DEFAULT: 'oklch(var(--muted))', foreground: 'oklch(var(--muted-foreground))' },
        accent: { DEFAULT: 'oklch(var(--accent))', foreground: 'oklch(var(--accent-foreground))' },
        popover: { DEFAULT: 'oklch(var(--popover))', foreground: 'oklch(var(--popover-foreground))' },
        card: { DEFAULT: 'oklch(var(--card))', foreground: 'oklch(var(--card-foreground))' },
      },
      borderRadius: { xl: 'calc(var(--radius) + 4px)', lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' },
      boxShadow: { xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)' },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
