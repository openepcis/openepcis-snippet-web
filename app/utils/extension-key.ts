// EPCIS 2.0 needs the prefix on every extension name, gs1 names included
export function extensionPropertyKey(prefix: string, localName: string): string {
  return `${prefix}:${localName}`;
}
