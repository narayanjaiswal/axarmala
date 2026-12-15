import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:{default:'Axarmala | Little Minds. Big Discoveries.',template:'%s | Axarmala'},description:'Fun printable e-books, worksheets and workbooks for children aged 3–6. Instant PDF downloads.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
