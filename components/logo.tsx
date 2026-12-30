import Image from 'next/image';
import Link from 'next/link';

export function Logo({ href = '/', priority = false }: { href?: string; priority?: boolean }) {
  return (
    <Link href={href} aria-label="Axarmala.com home"
      className="inline-flex w-52 max-w-full shrink-0 items-center lg:w-64">
      <Image
        src="/axarmala-9bee67e7.webp"
        alt="Axarmala.com — Kids Learning Materials"
        width={1200}
        height={420}
        sizes="(min-width: 1024px) 256px, 208px"
        priority={priority}
        quality={88}
        className="h-auto w-full"
      />
    </Link>
  );
}
