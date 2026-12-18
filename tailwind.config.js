/** @type {import('tailwindcss').Config} */
export default { content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'], theme: { extend: { colors: { ink: '#183b32', leaf: '#d7eeaa', cream: '#f8faf6', muted: '#71817b' }, fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'] }, boxShadow: { soft: '0 12px 35px rgba(25, 55, 43, .08)' } } }, plugins: [] }
