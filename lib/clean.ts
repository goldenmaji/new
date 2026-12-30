import sanitize from 'sanitize-html';
export const cleanHtml = (h: string) => sanitize(h, {
  allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'b', 'i', 'br', 'img', 'figure', 'figcaption', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr'],
  allowedAttributes: { a: ['href'], img: ['src', 'alt', 'loading'] },
  allowedSchemes: ['https', 'http', 'mailto', 'tel'],
});
