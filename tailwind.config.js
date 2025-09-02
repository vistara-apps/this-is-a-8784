/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(200, 80%, 50%)',
        accent: 'hsl(160, 70%, 45%)',
        background: 'hsl(220, 10%, 95%)',
        surface: 'hsl(220, 10%, 100%)',
        textPrimary: 'hsl(220, 15%, 20%)',
      },
      borderRadius: {
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
      },
      spacing: {
        'sm': '8px',
        'md': '12px',
        'lg': '20px',
      },
      boxShadow: {
        'card': '0 4px 12px hsla(220, 15%, 20%, 0.08)',
        'focus': '0 0 0 3px hsl(200, 80%, 50%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

