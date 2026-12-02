/**
 * Backend response থেকে transaction list বের করে।
 * Supports: [...] | {rows: [...]} | {data: [...]} | {data: {rows: [...]}}
 */
export function extractList(raw: any): any[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw.rows)) return raw.rows;
  if (Array.isArray(raw.data)) return raw.data;
  if (raw.data && Array.isArray(raw.data.rows)) return raw.data.rows;
  return [];
}