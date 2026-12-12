"use client";

import { Card } from '@/components/ui/Card';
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
    <div className="min-h-screen bg-surface dark:bg-background-dark p-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <PageHeader title="Formula Book" icon={<Calculator className="text-acca" />} />

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
            <input
              aria-label="Search formulas"
              type="search"
              placeholder="Search formulas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-background dark:bg-surface-dark border border-border dark:border-border-dark rounded-md focus:outline-none focus:border-acca w-full md:w-64"
            />
          </div>
        </div>

        {/* Formula Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredFormulas.length === 0 ? (
            <div className="col-span-full py-20 text-center text-text-secondary">No formulas found.</div>
          ) : (
            filteredFormulas.map((f) => (
              <Card key={f.id} className="p-6 hover:border-acca transition-all group">
                <h3 className="text-lg font-bold text-acca mb-3">{f.title}</h3>

                {/* 2. Sử dụng BlockMath thay cho thẻ div text thường */}
                <div className="bg-surface dark:bg-background-dark p-4 rounded-md text-center border border-dashed border-border dark:border-border-dark mb-4 overflow-x-auto text-text-primary dark:text-text-darkPrimary">
                  <BlockMath math={f.formula_content} />
                </div>

                {f.explanation && (
                  <div className="flex gap-2 text-sm text-text-secondary">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="italic">{f.explanation}</p>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
