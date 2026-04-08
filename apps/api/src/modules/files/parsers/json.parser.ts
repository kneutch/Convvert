export function parseJson(content: string): Record<string, unknown>[] {
  const parsed: unknown = JSON.parse(content);
  if (Array.isArray(parsed)) return parsed as Record<string, unknown>[];
  return [parsed as Record<string, unknown>];
}
