/**
 * Tiny, dependency-free HTML reader for pages we did not write. One forward pass: every step moves
 * the cursor on, so a hostile page cannot trigger the quadratic backtracking a big regex would.
 */

export type Attrs = Record<string, string>;
export type ScannedHtml = {
  title: string;
  /** Attributes of every occurrence of the requested tags, in document order. */
  tags: (name: string) => Attrs[];
  /** Raw contents of <script type="application/ld+json"> blocks. */
  jsonLd: string[];
};

const NAME = /[a-zA-Z][a-zA-Z0-9:-]*/y;
const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
/** Their content is text, not markup. */
const RAW_TEXT: Record<string, RegExp> = { script: /<\/script/gi, style: /<\/style/gi, title: /<\/title/gi, textarea: /<\/textarea/gi };

export function scanHtml(html: string, wanted: readonly string[]): ScannedHtml {
  const want = new Set(wanted);
  const found = new Map<string, Attrs[]>();
  const jsonLd: string[] = [];
  let title: string | undefined;
  let svgDepth = 0; // an inline <svg> may carry its own <title>

  let i = 0;
  while ((i = html.indexOf("<", i)) !== -1) {
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      if (end === -1) break;
      i = end + 3;
      continue;
    }
    if (html.startsWith("</svg", i)) svgDepth = Math.max(0, svgDepth - 1);
    NAME.lastIndex = i + 1;
    const name = NAME.exec(html)?.[0].toLowerCase();
    if (!name) {
      i += 1;
      continue;
    }
    const start = i + 1 + name.length;
    const end = tagEnd(html, start);
    if (end === -1) break;
    i = end + 1;

    const raw = RAW_TEXT[name];
    const isWanted = want.has(name);
    const attrs = isWanted || name === "script" ? readAttrs(html.slice(start, end)) : undefined;
    if (isWanted && attrs) {
      const list = found.get(name);
      if (list) list.push(attrs);
      else found.set(name, [attrs]);
    }
    if (name === "svg" && html[end - 1] !== "/") svgDepth += 1;
    if (!raw) continue;

    raw.lastIndex = i;
    const close = raw.exec(html);
    if (!close) break;
    if (name === "title" && title === undefined && svgDepth === 0) title = decodeEntities(html.slice(i, close.index));
    if (name === "script" && attrs?.type?.toLowerCase() === "application/ld+json") jsonLd.push(html.slice(i, close.index));
    i = close.index;
  }

  return { title: title ?? "", tags: (name) => found.get(name) ?? [], jsonLd };
}

/** Index of the ">" that closes a tag, ignoring any inside quoted attribute values. */
function tagEnd(html: string, from: number): number {
  let quote = "";
  for (let i = from; i < html.length; i++) {
    const c = html[i];
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === ">") return i;
  }
  return -1;
}

function readAttrs(source: string): Attrs {
  const attrs: Attrs = {};
  for (const m of source.matchAll(ATTR)) {
    const key = m[1].toLowerCase();
    if (!(key in attrs)) attrs[key] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return attrs;
}

export const decodeEntities = (s: string) =>
  s
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&#(\d{1,7});/g, (_, n) => codePoint(Number(n)))
    .replace(/&#x([0-9a-f]{1,6});/gi, (_, n) => codePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&") // last, so "&amp;lt;" stays the text "&lt;"
    .replace(/\s+/g, " ")
    .trim();

const codePoint = (n: number) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "");

/** First non-empty value per <meta name|property|itemprop>. */
export function metaMap(page: ScannedHtml): Map<string, string> {
  const meta = new Map<string, string>();
  for (const t of page.tags("meta")) {
    const key = (t.property ?? t.name ?? t.itemprop ?? "").toLowerCase();
    if (key && t.content && !meta.has(key)) meta.set(key, decodeEntities(t.content));
  }
  return meta;
}
