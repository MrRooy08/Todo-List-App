/** @type {import('tailwindcss').Config} */
export default {
  safelist: [
    'bg-pink-gradient',
    'bg-destructive',
    'text-destructive-foreground',
    'bg-accent',
    'text-accent-foreground',
    'bg-muted',
    'text-muted-foreground',
  ],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
        backgroundImage: {
          'pink-gradient': 'linear-gradient(90deg, #F77FBE 0%, #FBAED2 100%)',
          'wine-gradient': 'linear-gradient(90deg, #722F37 0%, #F5F5F5 100%)',
          'champagne-pink': 'linear-gradient(135deg, #FCE4D8 10%, #F75590 90%)',
        },		
    },
  },
  plugins: [],
}
