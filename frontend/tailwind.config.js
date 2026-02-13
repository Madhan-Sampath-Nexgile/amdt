/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Nexgile-Versionmind Theme Colors - Green Theme
        'primary-green': '#059669',       // Primary green
        'primary-green-light': '#10b981', // Light green
        'primary-green-dark': '#047857',  // Dark green
        'primary-navy': '#065f46',        // Deep green navy
        'accent-orange': '#F59E0B',       // Industrial orange
        'accent-light-orange': '#FCD34D', // Light orange
        'executive-dark': '#064e3b',      // Executive dark green
        'premium-green': '#059669',       // Premium green
        'deep-green': '#047857',          // Deep green
        'rich-orange': '#D97706',         // Rich orange
        'success-green': '#059669',       // Success green
        'warning-amber': '#D97706',       // Warning amber
        'danger-red': '#DC2626',          // Danger red
        'info-cyan': '#0891B2',           // Info cyan
        'ot-green': '#059669',            // OT Security green
        'compliance-green': '#059669',    // Compliance green
        'maintenance-orange': '#F59E0B',  // Maintenance orange
        'security-red': '#DC2626',        // Security red
      },
      fontFamily: {
        'sans': ['IBM Plex Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        'display': ['IBM Plex Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        'primary': ['IBM Plex Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        'executive': ['IBM Plex Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-executive': 'linear-gradient(180deg, #064e3b 0%, #047857 50%, #059669 100%)',
        'gradient-orange': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
        'gradient-card': 'linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.95) 100%)',
        'gradient-manufacturing': 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
        'gradient-ot': 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        'gradient-compliance': 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        'gradient-primary': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out',
        'slide-in': 'slideIn 0.6s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 3s ease-in-out infinite',
        'pulse-orange': 'pulseOrange 2s ease-in-out infinite',
        'pulse-green': 'pulseGreen 2s ease-in-out infinite',
        'pulse-ot': 'pulseOT 2s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'bounce-slow': 'bounce 3s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '25%': { transform: 'translateY(-5px) rotate(1deg)' },
          '75%': { transform: 'translateY(5px) rotate(-1deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        pulseOrange: {
          '0%, 100%': { boxShadow: '0 20px 40px rgba(245, 158, 11, 0.25)' },
          '50%': { boxShadow: '0 25px 50px rgba(245, 158, 11, 0.35)' },
        },
        pulseGreen: {
          '0%, 100%': { boxShadow: '0 20px 40px rgba(5, 150, 105, 0.25)' },
          '50%': { boxShadow: '0 25px 50px rgba(5, 150, 105, 0.35)' },
        },
        pulseOT: {
          '0%, 100%': { boxShadow: '0 20px 40px rgba(5, 150, 105, 0.3)' },
          '50%': { boxShadow: '0 25px 50px rgba(5, 150, 105, 0.4)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(5, 150, 105, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(5, 150, 105, 0.6)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'enterprise': '0 30px 60px rgba(6, 78, 59, 0.3), 0 10px 20px rgba(6, 78, 59, 0.2)',
        'orange': '0 20px 40px rgba(245, 158, 11, 0.25), 0 10px 20px rgba(245, 158, 11, 0.15)',
        'orange-lg': '0 30px 60px rgba(245, 158, 11, 0.35), 0 15px 30px rgba(245, 158, 11, 0.25)',
        'green': '0 20px 40px rgba(5, 150, 105, 0.25), 0 10px 20px rgba(5, 150, 105, 0.15)',
        'green-lg': '0 30px 60px rgba(5, 150, 105, 0.35), 0 15px 30px rgba(5, 150, 105, 0.25)',
        'ot': '0 20px 40px rgba(5, 150, 105, 0.3), 0 10px 20px rgba(5, 150, 105, 0.2)',
        'compliance': '0 20px 40px rgba(5, 150, 105, 0.25), 0 10px 20px rgba(5, 150, 105, 0.15)',
        'security': '0 20px 40px rgba(220, 38, 38, 0.25), 0 10px 20px rgba(220, 38, 38, 0.15)',
      },
    },
  },
  plugins: [],
}
