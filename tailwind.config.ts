import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'],theme:{extend:{colors:{navy:'#102B66',orange:'#FF781F',cream:'#FFF9EE',lemon:'#FFD35A'},fontFamily:{sans:['Arial','sans-serif']}}},plugins:[] } satisfies Config;
