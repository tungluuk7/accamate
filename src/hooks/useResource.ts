import { useEffect, useState } from 'react';

type Result<T> = { status: 'ready'; data: T } | { status: 'failed' };

// Pass a module-level loader or a callback memoized with its route parameters.
export function useResource<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{ load: typeof load; value: Result<T> }>();

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const data = await load();
        if (active) setResult({ load, value: { status: 'ready', data } });
      } catch (error) {
        if (!active) return;
        console.error('Failed to load study data', error);
        setResult({ load, value: { status: 'failed' } });
      }
    }
    void run();
    return () => { active = false; };
  }, [load]);

  // Never show the previous route's result while its replacement is loading.
  return result?.load === load ? result.value : { status: 'loading' } as const;
}
