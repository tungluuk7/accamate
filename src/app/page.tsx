import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronDown, GraduationCap, Target, Zap } from 'lucide-react';
import { Mate, PublicHeader } from '@/components/layout/Brand';
import { ACCA_SUBJECTS } from '@/lib/constants';

const features = [
  { Icon: BookOpen, color: 'text-info bg-sky', title: 'Study by chapter', copy: 'Keep theory notes and key formulas together for each paper.' },
  { Icon: Zap, color: 'text-gold bg-cream', title: 'Practise with feedback', copy: 'Check your answers and see the reasoning while it’s fresh.' },
  { Icon: Target, color: 'text-success bg-mint', title: 'Track your progress', copy: 'See what you’ve mastered and revisit mistakes or flagged questions.' },
];

export default function Home() {
  return (
    <>
      <PublicHeader />
      <main id="main" className="mx-auto max-w-[1200px] px-5 pb-12 sm:px-8">
        <section className="grid items-center gap-x-6 pb-10 pt-4 text-center md:grid-cols-[1.15fr_1fr] md:py-[clamp(3rem,8vh,6rem)] md:text-left">
          <Mate className="mx-auto w-[min(72vw,20rem)] md:order-last md:w-full" />
          <div>
            <p className="badge mb-4 bg-blush text-brand"><GraduationCap size={20} /> ACCA study companion</p>
            <h1 className="text-[clamp(2.1rem,4.65vw,4.2rem)] font-[1000] leading-[1.07] tracking-[-.045em]">
              Master ACCA,<br /><span className="text-brand">one step at a time.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[29rem] text-lg leading-relaxed text-muted-foreground md:mx-0 lg:text-xl">
              From your first chapter to your final exam, build confidence with focused practice and instant feedback.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link href="/dashboard" className="btn btn-primary btn-large w-full sm:w-auto">Get started <ArrowRight /></Link>
              <a href="#subjects" className="btn btn-outline btn-large w-full sm:w-auto">Explore subjects <ChevronDown size={20} /></a>
            </div>
          </div>
        </section>
        <section aria-label="Study tools" className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {features.map(({ Icon, color, title, copy }) => (
            <div key={title} className="panel raised flex gap-4 md:block lg:flex">
              <span className={`inline-flex size-14 shrink-0 items-center justify-center rounded-2xl md:mb-4 lg:mb-0 ${color}`}>
                <Icon size={30} strokeWidth={2.5} />
              </span>
              <div>
                <h2 className="mb-1 text-xl">{title}</h2>
                <p className="text-muted-foreground">{copy}</p>
              </div>
            </div>
          ))}
        </section>
        <section id="subjects" className="mt-20 border-t-2 border-border pt-12">
          <h2 className="mb-6 text-3xl">Explore ACCA subjects</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ACCA_SUBJECTS.map(subject => (
              <Link key={subject.id} href={`/dashboard/${subject.id}`} className="card raised flex items-center gap-3 p-4 font-bold">
                <span className="badge shrink-0 bg-blush text-brand">{subject.id}</span>
                {subject.name} ({subject.code})
                <ArrowRight size={18} className="ml-auto text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
