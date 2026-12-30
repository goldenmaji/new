'use client';
import { useRef, useState } from 'react';
/* Small visual editor. The server cleans the HTML again before showing it. */
export function Editor({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null), [val, set] = useState(html);
  const run = (cmd: string, v?: string) => { ref.current?.focus(); document.execCommand(cmd, false, v); set(ref.current?.innerHTML || ''); };
  const B = ({ t, f }: { t: string; f: () => void }) => <button type="button" className="btn soft small" onMouseDown={(e) => e.preventDefault()} onClick={f}>{t}</button>;
  return <div style={{ display: 'grid', gap: 10 }}><b style={{ fontWeight: 500 }} id="ed">Page text</b>
    <div className="row" style={{ gap: 6 }}><B t="Heading" f={() => run('formatBlock', 'h2')} /><B t="Subheading" f={() => run('formatBlock', 'h3')} /><B t="Paragraph" f={() => run('formatBlock', 'p')} /><B t="Bold" f={() => run('bold')} /><B t="List" f={() => run('insertUnorderedList')} /><B t="Link" f={() => { const u = window.prompt('Link address, such as /contact-us'); if (u && /^(\/|https?:|mailto:|tel:)/.test(u)) run('createLink', u); }} /></div>
    <div ref={ref} className="prose inp" role="textbox" aria-multiline="true" aria-labelledby="ed" contentEditable suppressContentEditableWarning style={{ maxHeight: 560, overflow: 'auto', minHeight: 260, padding: 24 }} onInput={(e) => set(e.currentTarget.innerHTML)} onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }} dangerouslySetInnerHTML={useRef({ __html: html }).current} />
    <input type="hidden" name="html" value={val} /></div>;
}
