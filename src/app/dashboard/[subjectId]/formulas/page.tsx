"use client";

import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { PageHeader } from '@/components/ui/PageHeader';
import { useCallback, useState } from 'react';
import { useParams } from 'next/navigation';
import { Calculator, Search, Info } from 'lucide-react';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadFormulas } from '@/features/formulas/queries';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

export default function FormulaBookPage() {
  const params = useParams();
  const subjectId = params.subjectId as string;
  const [searchTerm, setSearchTerm] = useState("");

  const result = useResource(useCallback(() => loadFormulas(subjectId), [subjectId]));
  if (result.status === 'failed') return <LoadError resource="the formula book" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const formulas = result.data;
  const filteredFormulas = formulas.filter(f =>
    f.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.formula_content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader eyebrow={subjectId} title="Formula Book" icon={<Calculator />} />
      <label className="block max-w-xl font-bold">
        Search formulas
        <span className="relative mt-2 block">
          <Search className="absolute left-4 top-4 text-muted-foreground" size={20} />
          <input type="search" placeholder="Title or formula" value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)} className="field pl-12" />
        </span>
      </label>
      <p role="status" className="text-sm font-bold text-muted-foreground">{filteredFormulas.length} of {formulas.length} {formulas.length === 1 ? 'formula' : 'formulas'}</p>
      {!filteredFormulas.length && <EmptyState title="No formulas found." icon={<Calculator />} />}
      <div className="grid gap-5 md:grid-cols-2">
        {filteredFormulas.map(f => (
          <article key={f.id} className="panel">
            <h2 className="text-xl">{f.title}</h2>
            <div className="math my-4 rounded-2xl bg-sky px-4 py-3 text-center">
              <BlockMath math={f.formula_content} />
            </div>
            {f.explanation && <p className="flex gap-2 text-muted-foreground">
              <Info className="mt-1 text-info" size={18} />{f.explanation}
            </p>}
          </article>
        ))}
      </div>
    </div>
  );
}
