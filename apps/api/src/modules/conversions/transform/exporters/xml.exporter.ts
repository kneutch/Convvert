export function exportToXml(records: Record<string, unknown>[], rootElement = 'records', itemElement = 'record'): string {
  const items = records
    .map((record) => {
      const fields = Object.entries(record)
        .map(([key, value]) => {
          const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
          const safeValue = String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          return `    <${safeKey}>${safeValue}</${safeKey}>`;
        })
        .join('\n');
      return `  <${itemElement}>\n${fields}\n  </${itemElement}>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<${rootElement}>\n${items}\n</${rootElement}>`;
}
