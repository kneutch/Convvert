export function exportToJson(records: Record<string, unknown>[]): string {
  return JSON.stringify(records, null, 2);
}
