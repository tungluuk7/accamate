import typography from '@tailwindcss/typography';
import type { Config } from 'tailwindcss';

const colors = [
  'primary', 'brand', 'blush', 'info', 'sky', 'secondary', 'success', 'mint', 'gold',
  'cream', 'reward', 'destructive', 'coral', 'background', 'foreground', 'card',
  'muted', 'muted-foreground', 'border', 'edge', 'control',
];

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: Object.fromEntries(colors.map(name => [name, `var(--color-${name})`])),
      fontFamily: { sans: 'var(--font-body)', display: 'var(--font-heading)' },
    },
  },
  plugins: [typography],
} satisfies Config;
