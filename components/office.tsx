import { Clock, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { getSettings } from '@/lib/data';
import { tel } from '@/lib/format';
import { directions, MAP_LINK, mapOf, STREET_VIEW } from '@/lib/office';
export const StreetView = () => <iframe className="sv" title="Street view of the Golden Care NC office at 837 Oakwater Drive, Garner" src={STREET_VIEW} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
/* Office details with street view and map, for the contact and locations pages */
export async function Office({ title = 'Visit our Garner office' }: { title?: string }) {
  const s = await getSettings();
  return (<section className="s office" id="office"><div className="box stack"><h2 className="big">{title}</h2>
    <ul className="lines"><li><MapPin size={20} /><a href={MAP_LINK} target="_blank" rel="noreferrer">{s.address}</a></li><li><Phone size={20} /><span>{[s.phone, s.phone2, s.phone3].filter(Boolean).map((p) => <a key={p} href={tel(p)} style={{ display: 'block' }}>{p}</a>)}</span></li><li><Mail size={20} /><a href={'mailto:' + s.email}>{s.email}</a></li><li><Clock size={20} /><span>{s.hours}</span></li></ul>
    <p>Please call before you come, so the right person is there to meet you.</p>
    <div className="row"><a className="btn" href={directions()} target="_blank" rel="noreferrer"><Navigation size={18} />Get directions</a><a className="btn soft" href={MAP_LINK} target="_blank" rel="noreferrer">Open in Google Maps</a></div></div>
    <div className="office-v"><StreetView /><iframe className="sv" title="Map to the Golden Care NC office" src={mapOf(s.address)} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div></section>);
}
