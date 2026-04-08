import { XMLParser } from 'fast-xml-parser';

export function parseXml(content: string): Record<string, unknown>[] {
  const parser = new XMLParser({ ignoreAttributes: false });
  const result = parser.parse(content) as Record<string, unknown>;

  const keys = Object.keys(result);
  if (keys.length === 0) return [];

  const root = result[keys[0]];
  if (Array.isArray(root)) return root as Record<string, unknown>[];

  if (typeof root === 'object' && root !== null) {
    const rootObj = root as Record<string, unknown>;
    const innerKeys = Object.keys(rootObj);
    if (innerKeys.length > 0 && Array.isArray(rootObj[innerKeys[0]])) {
      return rootObj[innerKeys[0]] as Record<string, unknown>[];
    }
    return [rootObj];
  }

  return [result];
}
