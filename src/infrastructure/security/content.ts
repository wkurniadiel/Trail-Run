const htmlTag = /<\/?[a-z][^>]*>/gi;
const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const unsafeProtocol = /\b(?:javascript|data|vbscript)\s*:/gi;
const mention = /(^|\s)@[a-z0-9_]{3,24}\b/gi;

// Konten MVP disimpan sebagai sumber Markdown, bukan HTML tepercaya.
export function sanitizeRichTextSource(value: string): string {
  return value
    .replace(controlCharacters, "")
    .replace(htmlTag, "")
    .replace(unsafeProtocol, "")
    .trim();
}

export function countMentions(value: string): number {
  return [...value.matchAll(mention)].length;
}
