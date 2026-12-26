/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas:  { DEFAULT: '#ECE9E4', alt: '#E6E2DC' },
        surface: { DEFAULT: '#FFFFFF', secondary: '#FAF9F6', tertiary: '#F7F5F0', divider: '#F2EFE9' },
        ink:     { DEFAULT: '#18181B', secondary: '#71717A', muted: '#A1A1AA' },
        butter:  { DEFAULT: '#FAF089', light: '#FEF08A' },
        success: { bg: '#DCFCE7', fg: '#15803D' },
        danger:  { bg: '#FEE2E2', fg: '#DC2626' },
        tint:    { indigo: '#E0E7FF', blue: '#DBEAFE' },
        // legacy aliases kept for studyroom components
        primary: { 50: '#eff6ff', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' },
        focus:   { 500: '#8b5cf6', 600: '#7c3aed' },
        break:   { 500: '#10b981', 600: '#059669' },
      },
      fontFamily: {
        sans:  ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        serif: ['Instrument Serif', 'Playfair Display', 'Georgia', 'serif'],
      },
      borderRadius: {
        bento: '26px',
        card:  '15px',
        pill:  '9999px',
      },
      boxShadow: {
        bento: '0 1px 3px rgba(24,24,27,0.06), 0 4px 16px rgba(24,24,27,0.04)',
        card:  '0 1px 2px rgba(24,24,27,0.05)',
      },
    },
  },
  plugins: [],
};
