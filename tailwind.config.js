/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palet UI biru atmosferik 6-tingkat (PRD Bagian 3.1)
        abyss: '#000f22',
        navy: '#1b3554',
        ocean: '#3f6593',
        steel: '#5b86b6',
        sky: '#80aad3',
        ice: '#c0e6fd',
        // Palet data PCI (khusus visualisasi ilmiah — JANGAN dipakai untuk UI chrome)
        'pci-uniform': '#1a9850',
        'pci-moderate': '#91cf60',
        'pci-light': '#d9ef8b',
        'pci-neutral': '#ffffbf',
        'pci-irregular': '#fee08b',
        'pci-high': '#fc8d59',
        'pci-strong': '#d73027',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(192, 230, 253, 0.22)',
        'glow-sm': '0 0 12px rgba(192, 230, 253, 0.18)',
        card: '0 12px 40px rgba(0, 6, 18, 0.55)',
      },
      animation: {
        'drift-slow': 'drift 26s ease-in-out infinite alternate',
        'drift-slower': 'drift 40s ease-in-out infinite alternate-reverse',
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-soft': 'pulseSoft 3.2s ease-in-out infinite',
      },
      keyframes: {
        drift: {
          '0%': { transform: 'translate3d(-4%, 0, 0) scale(1)' },
          '100%': { transform: 'translate3d(4%, 2%, 0) scale(1.06)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};