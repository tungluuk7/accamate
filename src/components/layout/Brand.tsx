import Image from 'next/image';
import Link from 'next/link';
import { GlobalTools } from './GlobalTools';

export function Brand({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-[44px] whitespace-nowrap items-center gap-2 font-display text-[clamp(1.25rem,6.4vw,1.5rem)] font-[1000] tracking-tight text-brand sm:text-[1.85rem] lg:max-xl:text-[1.65rem]">
      <Image alt="" src="/mark.svg" width={48} height={36} className="w-[min(11vw,2.5rem)] sm:w-12" priority />
      AccaMate
    </Link>
  );
}

export function Mate({ className = '' }: { className?: string }) {
  return <Image alt="" src="/mate.svg" width={520} height={410} priority className={className} />;
}

export function PublicHeader({ login = false }: { login?: boolean }) {
  return (
    <header className="border-b-2 border-border bg-background">
      <div className="mx-auto flex min-h-20 max-w-[1200px] flex-wrap items-center justify-between gap-2 px-[min(4vw,1rem)] py-3 sm:px-8">
        <Brand />
        <div className="flex items-center gap-2 sm:gap-6">
          <GlobalTools />
          {!login && <Link className="btn btn-outline hidden min-w-28 text-brand sm:inline-flex" href="/login">Sign in</Link>}
        </div>
      </div>
    </header>
  );
}
