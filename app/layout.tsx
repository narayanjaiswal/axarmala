import type { Metadata } from 'next';
import { Baloo_2, Nunito } from 'next/font/google';
import './globals.css';

const reading = Nunito({ subsets: ['latin'], display: 'swap', variable: '--font-reading' });
const heading = Baloo_2({ subsets: ['latin'], display: 'swap', variable: '--font-heading' });

export const metadata:Metadata={title:{default:'Axarmala | Little Minds. Big Discoveries.',template:'%s | Axarmala'},description:'Fun printable e-books, worksheets and workbooks for children aged 3–6. Instant PDF downloads.'};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${reading.variable} ${heading.variable}`}>
      <head>
        <style>{`
          html, body, .font-sans, button, input, select, textarea {
            font-family: var(--font-reading), system-ui, sans-serif;
          }
          h1, h2, h3, h4, h5, h6 {
            font-family: var(--font-heading), var(--font-reading), system-ui, sans-serif;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
