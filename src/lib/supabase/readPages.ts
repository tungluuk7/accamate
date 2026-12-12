type Page<T> = { data: T[]; count: number | null };

// Each query must request an exact count and use a stable, unique ordering.
export async function readPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T>>,
  pageSize = 500,
) {
  const rows: T[] = [];
  while (true) {
    const { data, count } = await fetchPage(rows.length, rows.length + pageSize - 1);
    if (count === null) throw new Error('Missing result count');
    rows.push(...data);
    if (rows.length >= count) return rows;
    if (!data.length) throw new Error('Incomplete query result');
  }
}
