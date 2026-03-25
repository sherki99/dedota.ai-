import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Standardized colors (I8)
      colors: {
        // Primary brand color - Emerald/Green
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981', // Main primary
          600: '#059669', // Hover
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        // Accent color - Orange
        accent: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316', // Main accent
          600: '#ea580c', // Hover
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        // Success/Error states
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      // Standardized border radius (I7)
      borderRadius: {
        'btn': '0.75rem',       // 12px - Standard button
        'btn-lg': '1rem',       // 16px - Large button
        'card': '1rem',         // 16px - Cards
        'card-lg': '1.5rem',    // 24px - Large cards
        'input': '0.5rem',      // 8px - Inputs
        'modal': '1.25rem',     // 20px - Modals
      },
      // Standardized spacing (I10)
      spacing: {
        'page-x': '1rem',        // Mobile horizontal padding
        'page-x-sm': '1.5rem',   // Tablet horizontal padding
        'page-x-lg': '2rem',     // Desktop horizontal padding
        'page-y': '2rem',        // Vertical page padding
        'section': '4rem',       // Section spacing
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      // Animation utilities
      animation: {
        'spin-slow': 'spin 2s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      // Box shadows for depth
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'btn': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'btn-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      },
    },
  },
  plugins: [],
};

export default config;
