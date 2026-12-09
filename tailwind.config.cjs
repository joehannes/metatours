/**
 * Francia Tours — "Larimar & Flamboyán".
 *
 * Larimar, the blue stone found only in the Dominican Republic, for the sea
 * and for calm; flamboyán, the red-orange tree that blooms in June, for every
 * action; mamajuana amber for warmth and prices; cacao instead of navy for
 * ink; coco cream for paper. Bricolage Grotesque for the shouting, Figtree
 * for the reading, Caveat for Francia's handwritten notes.
 *
 * The nine colour families every branch defines are all here under the same
 * names, so the shared admin and planner code keeps resolving. Only their
 * values are this site's own.
 */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cacao: the ink. Warmer than navy, softer than black.
        ink: {
          DEFAULT: '#2B1D17',
          soft: '#5E4B40',
          light: '#907C70',
        },
        // Coco cream, sand, and the white of a card.
        paper: {
          DEFAULT: '#FFF6E9',
          warm: '#FCEBD3',
          deep: '#F3DCBC',
          card: '#FFFFFF',
        },
        // Mamajuana amber: prices, stars, warmth.
        mango: {
          light: '#FBDDAD',
          DEFAULT: '#E9A23B',
          dark: '#A3621A',
        },
        hibiscus: {
          light: '#FFC6B8',
          DEFAULT: '#E0432A',
          dark: '#AF2D18',
        },
        // Larimar, deepened enough to carry white text.
        lagoon: {
          light: '#C2EAF4',
          DEFAULT: '#1A86A8',
          dark: '#0F6280',
        },
        sky: {
          light: '#DDF3F8',
          DEFAULT: '#36A9C9',
          dark: '#1F87A6',
        },
        // Palm green; WhatsApp gets its own brighter one below.
        jungle: {
          light: '#CBEBD3',
          DEFAULT: '#23824F',
          dark: '#17603A',
        },
        sunset: {
          light: '#FFD6C2',
          DEFAULT: '#F2784B',
          dark: '#C2522A',
        },
        grape: {
          light: '#F5CDE6',
          DEFAULT: '#A3367F',
          dark: '#7C2560',
        },
        // Mamajuana gold: hairlines and small caps.
        gold: {
          light: '#F6DDB2',
          DEFAULT: '#C9822B',
          dark: '#94591A',
        },
        whatsapp: {
          DEFAULT: '#25D366',
          dark: '#128C4B',
        },
        // Roles the admin panel is written against.
        coral: {
          deep: '#AF2D18',
        },
        sea: {
          deep: '#0F6280',
        },
        abyss: {
          DEFAULT: '#2B1D17',
          light: '#3D2B22',
        },

        tropicalGreen: '#23824F',
        tropicalBlue: '#36A9C9',
        sandyBeige: '#FCEBD3',
        sunsetOrange: '#F2784B',
        oceanWave: '#1A86A8',
      },
      // `border-ink` is everywhere in the shared markup: here a fine hairline.
      borderColor: {
        ink: {
          DEFAULT: 'rgb(43 29 23 / 0.14)',
          soft: 'rgb(43 29 23 / 0.22)',
          light: 'rgb(43 29 23 / 0.08)',
        },
      },
      fontFamily: {
        heading: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        serif: ['Caveat', 'cursive'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        body: ['Figtree', 'system-ui', 'sans-serif'],
        condensed: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        accent: ['Caveat', 'cursive'],
        script: ['Caveat', 'cursive'],
        hand: ['Caveat', 'cursive'],
      },
      backgroundImage: {
        'sun-rays': 'radial-gradient(circle at 70% 20%, rgba(233,162,59,0.32) 0%, transparent 60%)',
        'sky-wash': 'linear-gradient(180deg, #FFFFFF 0%, #FFF6E9 100%)',
        'sunset-wash': 'linear-gradient(135deg, #FBDDAD 0%, #E9A23B 55%, #E0432A 100%)',
        'lagoon-wash': 'linear-gradient(135deg, #C2EAF4 0%, #1A86A8 100%)',
        'jungle-wash': 'linear-gradient(135deg, #CBEBD3 0%, #23824F 100%)',
        'paper-wash': 'linear-gradient(180deg, #FFF6E9 0%, #FCEBD3 100%)',
        'abyss-wash': 'linear-gradient(180deg, #3D2B22 0%, #2B1D17 100%)',
      },
      boxShadow: {
        'ink-sm': '0 2px 8px -3px rgba(43, 29, 23, 0.18)',
        'ink': '0 12px 30px -14px rgba(43, 29, 23, 0.28)',
        'ink-lg': '0 24px 50px -22px rgba(43, 29, 23, 0.34)',
        'ink-xl': '0 36px 70px -28px rgba(43, 29, 23, 0.4)',
        'mango': '0 14px 30px -14px rgba(163, 98, 26, 0.55)',
        'lagoon': '0 14px 30px -14px rgba(15, 98, 128, 0.5)',
        'hibiscus': '0 14px 30px -14px rgba(175, 45, 24, 0.5)',
        'lift': '0 16px 34px -16px rgba(43, 29, 23, 0.4)',
        'glow': '0 0 0 4px rgba(242, 163, 58, 0.3)',
        'gold': '0 0 0 1px rgba(198, 161, 91, 0.45)',
      },
      borderRadius: {
        'sm': '8px',
        'md': '12px',
        'lg': '18px',
        'xl': '24px',
        '2xl': '28px',
        '3xl': '34px',
        'blob': '18px',
        'leaf': '999px',
        'pebble': '14px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'sway': 'sway 7s ease-in-out infinite',
        'spin-slow': 'spin 40s linear infinite',
        'bob': 'bob 4.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.7s ease-out forwards',
        'slide-up': 'slideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'drift': 'drift 60s linear infinite',
        'flutter': 'flutter 0.18s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        drift: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
        flutter: {
          from: { transform: 'scaleY(1)' },
          to: { transform: 'scaleY(0.35)' },
        },
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
