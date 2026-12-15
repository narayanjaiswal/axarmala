import Link from 'next/link';
export function Logo({href='/au'}:{href?:string}){return <Link href={href} className="inline-flex items-center"><img src="/axarmala-logo.svg" alt="Axarmala.com" className="h-12 w-44 object-contain object-left sm:w-52"/></Link>}
