'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search } from 'lucide-react';
/* Sends people to the page for that service in that place, or the closest page we have. */
export function Finder({ services, areas }: { services: { slug: string; title: string }[]; areas: { slug: string; place: string }[] }) {
  const r = useRouter(), [s, setS] = useState(''), [a, setA] = useState(''), places = [...new Set(areas.map((x) => x.place))].sort();
  const go = () => { const stem = s.replace(/-services$/, '').replace(/^alzheimers-care$/, 'dementia-care').replace(/^(developmental|intellectual)-disability-care$/, 'disability-care'), here = areas.filter((x) => x.place === a), hit = s && here.find((x) => x.slug.startsWith(stem)); r.push(hit ? '/' + hit.slug : s ? '/' + s : here.length ? (here.length === 1 ? '/' + here[0].slug : '/areas-we-serve#' + a.toLowerCase().replace(/[^a-z]+/g, '-')) : '/our-services'); };
  return (<form className="finder" onSubmit={(e) => { e.preventDefault(); go(); }}><p>Find the right care</p>
    <label>What kind of care?<select value={s} onChange={(e) => setS(e.target.value)}><option value="">Any service</option>{services.map((x) => <option key={x.slug} value={x.slug}>{x.title.replace(/ Services$/, '')}</option>)}</select></label>
    <label>Where in North Carolina?<select value={a} onChange={(e) => setA(e.target.value)}><option value="">Any area</option>{places.map((x) => <option key={x}>{x}</option>)}</select></label>
    <button className="btn"><Search size={18} />Show care</button></form>);
}
