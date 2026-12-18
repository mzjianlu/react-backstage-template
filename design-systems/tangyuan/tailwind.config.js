/** @type {import('tailwindcss').Config} */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        desk: '#F2F5F3',
        paper: '#FFFFFF',
        ink: '#1B2421',
        'ink-muted': '#66706C',
        hairline: '#E4E9E6',
        celadon: '#0E7A62',
        'celadon-hover': '#0B6350',
        'celadon-soft': '#E7F3EF',
        danger: '#D14343',
        'danger-hover': '#B83535',
      },
      fontFamily: {
        body: ['"PingFang SC"', '"Noto Sans SC"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'title-lg': ['20px', { lineHeight: '28px', fontWeight: '560', letterSpacing: '-0.015em' }],
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'body-medium': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'meta-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'mono-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
      },
      borderRadius: {
        paper: '12px',
        control: '8px',
      },
      boxShadow: {
        paper: '0 1px 2px rgba(16, 24, 20, 0.04), 0 12px 32px rgba(16, 24, 20, 0.06)',
        nav: '0 1px 2px rgba(16, 24, 20, 0.05)',
      },
      spacing: {
        sidebar: '232px',
        row: '44px',
        control: '34px',
      },
    },
  },
};
