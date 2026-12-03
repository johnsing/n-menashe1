// Sefaria returns prayer and verse text as small HTML fragments. Only inline
// formatting that appears in their texts is allowed; everything else is
// stripped before the string reaches dangerouslySetInnerHTML.
const ALLOWED_TAG =
  /^<\s*(\/?)\s*(b|i|em|strong|small|big|sup|sub|u|br)\b[^>]*>$/i;

export function sanitizeSefariaHtml(html: string): string {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, (tag) => {
      const match = ALLOWED_TAG.exec(tag);
      if (!match) return "";
      const [, closing, name] = match;
      return `<${closing ? "/" : ""}${name.toLowerCase()}>`;
    });
}
