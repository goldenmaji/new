import sanitize from 'sanitize-html';
export const cleanHtml = (h: string) => sanitize(h, {
  allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'b', 'i', 'br', 'img', 'figure', 'figcaption', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr'],
  allowedAttributes: { a: ['href'], img: ['src', 'alt', 'loading'] },
  allowedSchemes: ['https', 'http', 'mailto', 'tel'],
});

const plain = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim();
export type Part = { id?: string; title?: string; html: string; qa?: { q: string; a: string }[] };
/* One card per heading. Question sections become an accordion. */
export function splitArticle(html: string): Part[] {
  const seen = new Map<string, number>();
  return html.split(/(?=<h2>)/).map((x) => x.trim()).filter((x) => plain(x)).map((x) => {
    const m = x.match(/^<h2>([\s\S]*?)<\/h2>([\s\S]*)$/); if (!m) return { html: x };
    const title = plain(m[1]); let id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'; const n = seen.get(id) || 0; seen.set(id, n + 1); if (n) id += '-' + n;
    const q = /frequently asked|\bfaqs?\b|common questions/i.test(title) ? [...m[2].matchAll(/<h3>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3>|$)/g)].map((y) => ({ q: plain(y[1]), a: y[2] })).filter((y) => y.q && plain(y.a)) : [];
    return { id, title, html: m[2], qa: q.length > 1 ? q : undefined };
  });
}
