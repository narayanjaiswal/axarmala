import Link from 'next/link';
export function Logo({href='/au'}:{href?:string}){
  return <Link href={href} className="inline-flex shrink-0 items-center" aria-label="Axarmala.com home">
    <img src="/axarmala-kids-logo.webp" alt="Axarmala.com — Kids Learning Materials" width={220} height={77} className="h-auto w-44 object-contain sm:w-56" />
  </Link>;
}
