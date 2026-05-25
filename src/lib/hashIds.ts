export function parseHashIds(
  hash: string,
  fallback: readonly string[],
): string[] {
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(cleaned);
  const raw = params.get('ids');
  if (raw === null || raw.trim() === '') return [...fallback];
  const tokens = raw.split(',').map((t) => t.trim());
  if (tokens.some((t) => !/^\d+$/.test(t))) {
    console.warn(`[hashIds] Malformed #ids=${raw}; falling back to default.`);
    return [...fallback];
  }
  return Array.from(new Set(tokens));
}
