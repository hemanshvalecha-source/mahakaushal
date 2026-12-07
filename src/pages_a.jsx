import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { ArrowRight, Map as MapIcon, Layers, List, Search, Recycle, Briefcase, Database, Clock, ShieldCheck, Compass, FileText, Presentation, ArrowUpRight } from 'lucide-react';
import { useApp, I, Btn, Badge, Mono, Card, PageHead, Reliability, SourceLine, Skeleton, useLoad, Photo, Note, Empty } from './ui.jsx';
import { WARDS, wardName, MATERIALS, WARD_WASTE, TREND, DATASETS } from './data.js';

const C = { green: '#173F35', copper: '#B8754B', sage: '#A8B8A5', grey: '#747A75', char: '#202522', ivory: '#F7F6F1' };
const axis = { fontSize: 11, fill: C.grey, fontFamily: 'IBM Plex Mono, monospace' };

/* ---------------- Map (Leaflet + OSM, clustered) ---------------- */
const LAYER = { facility: { c: C.green, label: 'Collection & processing' }, business: { c: C.copper, label: 'Businesses' }, skill: { c: '#6B7FA3', label: 'Skills hotspots' } };
export function RegionMap({ records, height = 460, onPick, focus }) {
  const el = useRef(null); const map = useRef(null); const grp = useRef(null);
  useEffect(() => {
    let alive = true;
    map.current = L.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView([23.165, 79.94], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 18 }).addTo(map.current);
    window.L = L;
    import('leaflet.markercluster').then(() => { if (!alive) return; grp.current = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 40 }); map.current.addLayer(grp.current); draw(); });
    return () => { alive = false; map.current.remove(); map.current = null; };
  }, []);
  const draw = () => {
    if (!grp.current) return; grp.current.clearLayers();
    records.forEach(r => {
      const m = L.circleMarker(r.ll, { radius: 7, color: '#fff', weight: 2, fillColor: LAYER[r.type]?.c || C.grey, fillOpacity: 1 });
      m.bindTooltip(r.name); m.on('click', () => onPick?.(r)); grp.current.addLayer(m);
    });
  };
  useEffect(() => { draw(); }, [records]);
  useEffect(() => { if (focus && map.current) map.current.setView(focus, 15); }, [focus]);
  return <div className="map" style={{ height }} ref={el} role="region" aria-label="Regional map of Jabalpur" />;
}
export const MapLegend = () => <div className="legend">{Object.values(LAYER).map(l => <span key={l.label}><i style={{ background: l.c }} />{l.label}</span>)}<Badge>Illustrative positions</Badge></div>;

/* ---------------- Material flow (custom Sankey-style SVG) ---------------- */
export function MaterialFlow({ materials = MATERIALS, height = 320, highlight }) {
  const stages = [['Generated', () => 1], ['Collected', m => m.collected], ['Processed', m => m.processed], ['Reused / value', m => m.reused]];
  const W = 900, H = height, colW = 16, gap = 4, top = 24;
  const total = materials.reduce((a, m) => a + m.tpd, 0); const k = (H - top - 10 - gap * materials.length) / total;
  const xs = stages.map((_, i) => 40 + i * ((W - 120) / (stages.length - 1)));
  const cols = stages.map(([, f]) => { let y = top; return materials.map(m => { const full = m.tpd * k; const v = m.tpd * f(m) * k; const seg = { y, v, full }; y += full + gap; return seg; }); });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="flow" role="img" aria-label="Material flow from generation to reuse">
      {stages.map(([s], i) => <text key={s} x={xs[i] + colW / 2} y={14} textAnchor="middle" className="flow-h">{s}</text>)}
      {materials.map((m, mi) => {
        const dim = highlight && highlight !== m.id ? 0.15 : 1;
        return (
          <g key={m.id} opacity={dim}>
            {cols.slice(0, -1).map((col, ci) => {
              const a = col[mi], b = cols[ci + 1][mi], x1 = xs[ci] + colW, x2 = xs[ci + 1], mx = (x1 + x2) / 2;
              return <path key={ci} d={`M${x1},${a.y} C${mx},${a.y} ${mx},${b.y} ${x2},${b.y} L${x2},${b.y + b.v} C${mx},${b.y + b.v} ${mx},${a.y + b.v} ${x1},${a.y + b.v} Z`} fill={m.color} opacity=".28"><title>{`${m.name}: ${(m.tpd * (ci === 0 ? m.collected : ci === 1 ? m.processed : m.reused)).toFixed(1)} t/day`}</title></path>;
            })}
            {cols.map((col, ci) => <g key={ci}><rect x={xs[ci]} y={col[mi].y} width={colW} height={col[mi].full} fill="#E8E6DE" /><rect x={xs[ci]} y={col[mi].y} width={colW} height={Math.max(1, col[mi].v)} fill={m.color} /></g>)}
            <text x={xs[3] + colW + 8} y={cols[3][mi].y + cols[3][mi].full / 2 + 4} className="flow-l">{m.name} <tspan className="flow-n">{Math.round(m.reused * 100)}%</tspan></text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- Landing ---------------- */
export function Landing({ go }) {
  const { db } = useApp();
  return (
    <div className="landing">
      <nav className="lnav">
        <a className="brand" href="#/" aria-label="Mahakaushal home"><Logo /><span>Mahakaushal</span><Mono>1.0</Mono></a>
        <div className="lnav-l"><a href="#/app/overview">Platform</a><a href="#/app/map">Map</a><a href="#/app/opportunities">Opportunities</a><a href="#/app/reports">Reports</a><a href="#/present">Judge mode</a></div>
        <div className="lnav-r">{db.user ? <Btn v="primary" onClick={() => go('/app/overview')}>Open workspace</Btn> : <><Btn v="ghost" onClick={() => go('/login')}>Sign in</Btn><Btn v="primary" onClick={() => go('/app/overview')}>Explore as visitor</Btn></>}</div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="kicker">Jabalpur · Mahakaushal region</div>
          <h1 className="serif">Turning local resources into local opportunity.</h1>
          <p>Mahakaushal connects resource intelligence, circular economy opportunities, local skills and livelihoods to help build a more productive and sustainable Mahakaushal region.</p>
          <div className="row gap">
            <Btn v="primary" onClick={() => go('/app/overview')}>Explore intelligence {I(ArrowRight)}</Btn>
            <Btn v="ghost" onClick={() => go('/app/opportunities')}>Discover opportunities</Btn>
          </div>
          <p className="proto">Prototype. Every number on this site is sample or illustrative data and is labelled that way.</p>
        </div>
        <ProductPreview />
      </section>

      <section className="band">
        <Photo k="marble" className="band-photo" />
        <div className="band-copy">
          <div className="kicker">Why this region</div>
          <h2 className="serif">Marble workshops, wedding lawns, tailors, kabadiwalas.</h2>
          <p className="muted">The materials already move through Jabalpur every day. What is missing is a shared picture of where they are, who could use them, and which skills sit idle next door. Mahakaushal is that picture.</p>
        </div>
      </section>

      <section className="steps">
        {[[MapIcon, 'See', 'Map resources, facilities, businesses and skills by ward, with the source and reliability of every point.', '/app/map'],
          [Compass, 'Find', 'Pair a local problem with a resource and a skill. The analysis engine shows what is known and what is missing.', '/app/analysis'],
          [FileText, 'Act', 'Save opportunities into projects, contribute data for review and export a report for the ward office.', '/app/reports']].map(([Ic, t, d, to], i) => (
          <a key={t} href={'#' + to} className="step"><Mono>0{i + 1}</Mono><h3>{I(Ic, 18)} {t}</h3><p className="muted">{d}</p><span className="link">Open {I(ArrowUpRight, 14)}</span></a>
        ))}
      </section>

      <section className="feature">
        <div><div className="kicker">Circular economy</div><h2 className="serif">Follow a tonne from the bin to its next use.</h2><p className="muted">Eight material streams, from wet waste to marble slurry, traced through collection, processing and reuse. The gaps are where livelihoods can be built.</p><Btn v="ghost" onClick={() => go('/app/circular')}>Open circular economy {I(ArrowRight)}</Btn></div>
        <div className="frame"><MaterialFlow height={260} /><div className="frame-foot"><SourceLine ds="ds-waste" /></div></div>
      </section>

      <section className="metrics">
        {[[db.opps.length, 'opportunities in the register'], [db.records.filter(r => r.type === 'business').length, 'enterprise types mapped'], [WARDS.length, 'wards covered'], [DATASETS.length, 'datasets with sources']].map(([v, l]) => <div key={l}><b className="mono">{v}</b><span>{l}</span></div>)}
        <span className="xs muted">Counts of sample records in this prototype.</span>
      </section>

      <Footer go={go} />
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="preview" aria-label="Product preview">
      <div className="pv-bar"><i /><i /><i /><Mono>mahakaushal.io/app/overview</Mono></div>
      <div className="pv-body">
        <div className="pv-side">{['Overview', 'Regional map', 'Circular economy', 'Opportunities', 'Reports'].map((x, i) => <span key={x} className={i === 0 ? 'on' : ''}>{x}</span>)}</div>
        <div className="pv-main">
          <div className="pv-kpis">{(() => { const t = MATERIALS.reduce((a, m) => a + m.tpd, 0); return [['Collected', Math.round(MATERIALS.reduce((a, m) => a + m.tpd * m.collected, 0) / t * 100) + '%'], ['Reused', Math.round(MATERIALS.reduce((a, m) => a + m.tpd * m.reused, 0) / t * 100) + '%'], ['Open opps', '10']]; })().map(([k, v]) => <div key={k}><span>{k}</span><b className="mono">{v}</b></div>)}</div>
          <div className="pv-chart"><ResponsiveContainer width="100%" height={110}><AreaChart data={TREND} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}><XAxis dataKey="m" tick={axis} axisLine={false} tickLine={false} /><YAxis tick={axis} axisLine={false} tickLine={false} /><Area dataKey="collected" stroke={C.green} fill={C.green} fillOpacity={.12} /><Area dataKey="reused" stroke={C.copper} fill={C.copper} fillOpacity={.12} /></AreaChart></ResponsiveContainer></div>
          <table className="pv-table"><tbody>{[['Marble offcuts to tiles', 'Bhedaghat', 'Needs data'], ['Food surplus to shelters', 'Civil Lines', 'Pilot-ready'], ['E-waste drop boxes', 'Vijay Nagar', 'Exploring']].map(r => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td><span className="dot-s" />{r[2]}</td></tr>)}</tbody></table>
        </div>
      </div>
    </div>
  );
}

export const Logo = () => <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="6" fill="#173F35" /><path d="M7 22 L12.5 11 L16 17 L19.5 11 L25 22" fill="none" stroke="#F7F6F1" strokeWidth="2" strokeLinejoin="round" /><circle cx="16" cy="24.5" r="1.6" fill="#B8754B" /></svg>;

export function Footer({ go }) {
  return (
    <footer className="foot">
      <div><a className="brand" href="#/"><Logo /><span>Mahakaushal</span></a><p className="muted xs">Founded and created by <b>Soumya Manya Tiwari</b>. Prototype for the Jabalpur / Mahakaushal region.</p></div>
      <div><b>Platform</b><a href="#/app/overview">Overview</a><a href="#/app/map">Regional map</a><a href="#/app/circular">Circular economy</a><a href="#/app/opportunities">Opportunities</a></div>
      <div><b>Contribute</b><a href="#/app/contribute">Submit data</a><a href="#/app/reports">Reports</a><a href="#/present">Judge mode</a><a href="#/login">Sign in</a></div>
      <div><b>Built with</b><span className="muted xs">UI patterns from shadcn/ui (MIT) · Charts: Recharts (MIT) · Maps: Leaflet + OpenStreetMap · Icons: Lucide (ISC) · Type: Manrope, Instrument Serif, IBM Plex Mono (OFL) · Photos: Wikimedia Commons (credited)</span></div>
    </footer>
  );
}

/* ---------------- App: Overview ---------------- */
export function Overview({ go }) {
  const { db, ward } = useApp(); const ok = useLoad(); const [range, setRange] = useState(6); const trend = TREND.slice(-range);
  const byWard = WARD_WASTE.filter(w => !ward || w.ward === ward).map(w => ({ name: wardName(w.ward).replace('O.F. ', ''), ...w }));
  const tot = MATERIALS.reduce((a, m) => a + m.tpd, 0); const col = MATERIALS.reduce((a, m) => a + m.tpd * m.collected, 0); const reu = MATERIALS.reduce((a, m) => a + m.tpd * m.reused, 0);
  const opps = db.opps.filter(o => !ward || o.ward === ward);
  const recs = db.records.filter(r => !ward || r.ward === ward);
  const kpi = [['Waste generated', `${Math.round(tot)} t/day`, 'ds-waste'], ['Collected', `${Math.round(col / tot * 100)}%`, 'ds-waste'], ['Reused or recovered', `${Math.round(reu / tot * 100)}%`, 'ds-waste'], ['Open opportunities', opps.length, 'ds-opps']];
  return (
    <>
      <PageHead kicker="Overview" title={ward ? wardName(ward) : 'Jabalpur at a glance'} desc="Where materials go, which skills are available, and which opportunities are worth a closer look." actions={<><select value={range} onChange={e => setRange(+e.target.value)} aria-label="Date range"><option value={3}>Last 3 months</option><option value={6}>Last 6 months</option></select><Btn v="ghost" onClick={() => go('/app/reports')}>{I(FileText)} Build report</Btn></>} />
      <div className="kpis">{kpi.map(([k, v, ds]) => <div key={k} className="kpi"><span className="muted xs">{k}</span><b className="mono">{ok ? v : '—'}</b><span className="fresh">{I(Clock, 12)} <Mono>{DATASETS.find(d => d.id === ds).updated}</Mono> · <Reliability r={DATASETS.find(d => d.id === ds).reliability} /></span></div>)}</div>
      <div className="grid g-2-1">
        <Card title="Collected vs reused" sub={`Share of generated waste, last ${range} months`} actions={<SourceLine ds="ds-waste" />}>
          {ok ? <ResponsiveContainer width="100%" height={240}><AreaChart data={trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke="#ECEAE3" vertical={false} /><XAxis dataKey="m" tick={axis} axisLine={false} tickLine={false} /><YAxis unit="%" tick={axis} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} /><Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} /><Area name="Collected" dataKey="collected" stroke={C.green} fill={C.green} fillOpacity={.1} strokeWidth={1.5} /><Area name="Reused" dataKey="reused" stroke={C.copper} fill={C.copper} fillOpacity={.1} strokeWidth={1.5} /></AreaChart></ResponsiveContainer> : <Skeleton rows={6} />}
        </Card>
        <Card title="Priority opportunities" actions={<a className="link xs" href="#/app/opportunities">All {I(ArrowRight, 13)}</a>} pad={false}>
          {opps.length ? <ul className="list">{opps.slice(0, 5).map(o => <li key={o.id}><a href={'#/app/opportunities/' + o.id}><b>{o.title}</b><span className="muted xs">{wardName(o.ward)} · {o.category}</span></a><Badge tone={o.status.startsWith('Pilot') ? 'green' : o.status === 'Needs data' ? 'copper' : 'neutral'}>{o.status}</Badge></li>)}</ul> : <Empty>No opportunities recorded for this ward yet.</Empty>}
        </Card>
      </div>
      <div className="grid g-1-1">
        <Card title="Waste by ward and material" sub="Tonnes per day" actions={<SourceLine ds="ds-waste" />}>
          {ok ? <ResponsiveContainer width="100%" height={250}><BarChart data={byWard} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke="#ECEAE3" vertical={false} /><XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} interval={0} angle={-20} textAnchor="end" height={46} /><YAxis tick={axis} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} /><Legend wrapperStyle={{ fontSize: 12 }} /><Bar name="Organic" dataKey="organic" stackId="a" fill={C.green} /><Bar name="Debris" dataKey="cd" stackId="a" fill={C.sage} /><Bar name="Paper" dataKey="paper" stackId="a" fill={C.grey} /><Bar name="Plastic" dataKey="plastic" stackId="a" fill={C.copper} /></BarChart></ResponsiveContainer> : <Skeleton rows={6} />}
        </Card>
        <Card title="Regional map preview" actions={<a className="link xs" href="#/app/map">Open map {I(ArrowRight, 13)}</a>} pad={false}>
          <RegionMap records={recs.filter(r => r.type !== 'skill')} height={290} onPick={() => go('/app/map')} />
        </Card>
      </div>
      <div className="grid g-1-1">
        <Card title="Recent activity" pad={false}><ul className="list">{db.changes.slice(0, 6).map((c, i) => <li key={i}><span><b>{c.what}</b><span className="muted xs">{c.who}</span></span><Mono>{c.at}</Mono></li>)}</ul></Card>
        <Card title="Datasets" sub="Every chart on this page comes from one of these" pad={false}><ul className="list">{DATASETS.map(d => <li key={d.id}><span><b>{d.name}</b><span className="muted xs"><Mono>{d.id}</Mono> · {d.source}</span></span><span className="row gap-s"><Mono>{d.updated}</Mono><Reliability r={d.reliability} /></span></li>)}</ul></Card>
      </div>
    </>
  );
}

/* ---------------- App: Regional map ---------------- */
export function MapPage() {
  const { db, ward } = useApp();
  const [layers, setLayers] = useState({ facility: true, business: true, skill: true }); const [q, setQ] = useState(''); const [view, setView] = useState('map'); const [pick, setPick] = useState(null); const [focus, setFocus] = useState(null);
  const rows = db.records.filter(r => layers[r.type] && (!ward || r.ward === ward) && (r.name + r.desc + wardName(r.ward)).toLowerCase().includes(q.toLowerCase()));
  const goWard = () => { const w = WARDS.find(w => w.name.toLowerCase().includes(q.toLowerCase())); if (w) setFocus(w.ll); };
  return (
    <>
      <PageHead kicker="Regional intelligence" title="Regional map" desc="Facilities, businesses and skills by ward. Points sit near ward centres for illustration, not at real addresses." />
      <div className="toolbar">
        <div className="input-i">{I(Search)}<input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && goWard()} placeholder="Search a place or record, Enter to zoom to a ward" aria-label="Search map" /></div>
        <div className="seg" role="group" aria-label="Layers">{I(Layers)}{Object.entries(LAYER).map(([k, l]) => <label key={k} className="chk"><input type="checkbox" checked={layers[k]} onChange={e => setLayers({ ...layers, [k]: e.target.checked })} /><i style={{ background: l.c }} />{l.label}</label>)}</div>
        <div className="seg" role="tablist"><button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>{I(MapIcon)} Map</button><button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>{I(List)} List</button></div>
      </div>
      <div className="map-layout">
        {view === 'map' ? <div className="card"><RegionMap records={rows} height={560} onPick={setPick} focus={focus} /><div className="card-b"><MapLegend /></div></div>
          : <div className="card">{rows.length ? <table className="table"><thead><tr><th>Name</th><th>Type</th><th>Ward</th><th>Reliability</th></tr></thead><tbody>{rows.map(r => <tr key={r.id} className="click" onClick={() => setPick(r)}><td>{r.name}</td><td>{r.type}</td><td>{wardName(r.ward)}</td><td><Reliability r={r.reliability} /></td></tr>)}</tbody></table> : <Empty>No records match. Try another layer or search.</Empty>}</div>}
        <aside className="card detail">
          {pick ? <div className="card-b">
            <Badge>{pick.type}</Badge><h3 className="mt-s">{pick.name}</h3><p className="muted">{pick.desc}</p>
            <dl className="dl"><dt>Ward</dt><dd>{wardName(pick.ward)}</dd><dt>Category</dt><dd>{pick.category}</dd>{pick.workers && <><dt>People</dt><dd><Mono>{pick.workers}</Mono> (sample)</dd></>}<dt>Coordinates</dt><dd><Mono>{pick.ll.join(', ')}</Mono> (approx.)</dd><dt>Source</dt><dd>{pick.source}</dd><dt>Reliability</dt><dd><Reliability r={pick.reliability} /></dd><dt>Updated</dt><dd><Mono>{pick.updated}</Mono></dd></dl>
            {pick.related?.length > 0 && <><b className="xs">Related opportunities</b>{pick.related.map(id => { const o = db.opps.find(x => x.id === id); return o && <a key={id} className="link block" href={'#/app/opportunities/' + id}>{o.title}</a>; })}</>}
          </div> : <Empty title="Pick a point">Click a marker or a row to see its details, source and reliability.</Empty>}
        </aside>
      </div>
    </>
  );
}

/* ---------------- App: Circular economy ---------------- */
export function Circular({ go }) {
  const { db } = useApp(); const [hl, setHl] = useState(null);
  const gap = MATERIALS.map(m => ({ ...m, gapT: +(m.tpd * (1 - m.reused)).toFixed(1), jobs: Math.round(m.tpd * (m.collected - m.reused) * (m.id === 'organic' ? 0.6 : 1.2)) })).sort((a, b) => b.gapT - a.gapT);
  return (
    <>
      <PageHead kicker="Circular economy" title="Material flows" desc="How each material stream moves from generation to collection, processing and reuse. Hover or select a stream to isolate it." />
      <Card title="Generation → collection → processing → reuse" sub="Width of each band is tonnes per day. Grey is what drops out at that step." actions={<SourceLine ds="ds-waste" />}>
        <MaterialFlow highlight={hl} />
        <div className="chips">{MATERIALS.map(m => <button key={m.id} className={'chip' + (hl === m.id ? ' on' : '')} onClick={() => setHl(hl === m.id ? null : m.id)}><i style={{ background: m.color }} />{m.name}</button>)}</div>
      </Card>
      <Card title="Where the value is leaking" sub="Sorted by tonnes per day not reused" pad={false}>
        <div className="table-wrap"><table className="table"><thead><tr><th>Material</th><th className="r">Generated</th><th>Collected</th><th>Processed</th><th>Reused</th><th className="r">Not reused</th><th>Possible use</th><th className="r" title="Assumption: 1.2 jobs per t/day of collected-but-not-reused dry material, 0.6 for organic">Est. jobs*</th></tr></thead>
          <tbody>{gap.map(m => <tr key={m.id} className={hl === m.id ? 'sel' : ''} onMouseEnter={() => setHl(m.id)} onMouseLeave={() => setHl(null)}><td><i className="sw" style={{ background: m.color }} />{m.name}</td><td className="r mono">{m.tpd} t</td>{['collected', 'processed', 'reused'].map(k => <td key={k}><div className="meter"><i style={{ width: m[k] * 100 + '%' }} /></div><Mono>{Math.round(m[k] * 100)}%</Mono></td>)}<td className="r mono">{m.gapT} t</td><td>{m.value}</td><td className="r mono">{m.jobs}</td></tr>)}</tbody></table></div>
        <p className="xs muted pad">*Rule-of-thumb assumption for illustration, not a forecast. All figures are sample data.</p>
      </Card>
      <h2 className="h2">Circular business opportunities</h2>
      <div className="grid g-3">{db.opps.filter(o => ['Recycling', 'Enterprise', 'Market link'].includes(o.category)).map(o => <OppCard key={o.id} o={o} />)}</div>
    </>
  );
}

export function OppCard({ o }) {
  const { db, toggleSave } = useApp(); const saved = db.saved.opps.includes(o.id);
  return (
    <article className="card opp">
      <div className="card-b">
        <div className="row between"><Mono>{o.id.toUpperCase()}</Mono><Badge tone={o.status.startsWith('Pilot') ? 'green' : o.status === 'Needs data' ? 'copper' : 'neutral'}>{o.status}</Badge></div>
        <h3><a href={'#/app/opportunities/' + o.id}>{o.title}</a></h3>
        <p className="muted sm">{o.problem}</p>
        <div className="row between mt-s"><span className="xs muted">{wardName(o.ward)} · {o.category}</span><button className="link xs" onClick={() => toggleSave(o.id)}>{saved ? 'Saved' : 'Save'}</button></div>
      </div>
    </article>
  );
}
