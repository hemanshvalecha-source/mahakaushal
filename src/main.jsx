import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutDashboard, Map as MapIcon, Recycle, Boxes, Briefcase, Wrench, Building2, Compass, FileText, FolderKanban, Upload, ShieldCheck, Settings as Cog, Search, HelpCircle, Presentation, Menu, X, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, MessageSquare, Send, UserRound } from 'lucide-react';
import './style.css';
import { App, I, Btn, Badge, Mono, Modal, Photo } from './ui.jsx';
import { loadDB, saveDB, resetDB, WARDS, wardName, DATASETS, MATERIALS } from './data.js';
import { Landing, Overview, MapPage, Circular, MaterialFlow, RegionMap, MapLegend, Logo } from './pages_a.jsx';
import { Opportunities, OppDetail, Analysis, Businesses, Skills, Exchange } from './pages_b.jsx';
import { Reports, SharedReport, Projects, Contribute, Admin, Login, Settings } from './pages_c.jsx';

const NAV = [
  ['Explore', [['overview', 'Overview', LayoutDashboard], ['map', 'Regional intelligence', MapIcon], ['circular', 'Circular economy', Recycle], ['exchange', 'Resources', Boxes], ['opportunities', 'Livelihoods', Briefcase], ['skills', 'Skills', Wrench], ['businesses', 'Local businesses', Building2], ['analysis', 'Opportunity explorer', Compass]]],
  ['Work', [['reports', 'Reports', FileText], ['projects', 'My projects', FolderKanban], ['contribute', 'Data contributions', Upload], ['admin', 'Admin', ShieldCheck], ['settings', 'Settings', Cog]]]
];
const PAGES = { overview: Overview, map: MapPage, circular: Circular, exchange: Exchange, opportunities: Opportunities, skills: Skills, businesses: Businesses, analysis: Analysis, reports: Reports, projects: Projects, contribute: Contribute, admin: Admin, settings: Settings };
const FLAT = NAV.flatMap(([, items]) => items);

function useHash() { const [h, setH] = useState(location.hash.slice(1) || '/'); useEffect(() => { const f = () => { setH(location.hash.slice(1) || '/'); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return h; }

function Root() {
  const [db, setDb] = useState(loadDB); const [toasts, setToasts] = useState([]); const [ward, setWard] = useState(''); const [cmd, setCmd] = useState(false); const [guide, setGuide] = useState(false);
  const path = useHash(); const go = (p) => { location.hash = p; };
  useEffect(() => { saveDB(db); }, [db]);
  useEffect(() => { const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd(c => !c); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { if (path.startsWith('/app') && !localStorage.getItem('mk1.guided')) { setGuide(true); localStorage.setItem('mk1.guided', '1'); } }, [path]);
  const set = (p) => setDb(d => ({ ...d, ...(typeof p === 'function' ? p(d) : p) }));
  const toast = (msg, tone = 'ok') => { const id = Math.random(); setToasts(t => [...t, { id, msg, tone }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200); };
  const log = (what) => setDb(d => ({ ...d, changes: [{ at: new Date().toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }).replace(',', ''), who: d.user?.name || 'Visitor', what }, ...d.changes].slice(0, 100) }));
  const toggleSave = (id) => { if (!db.user) { toast('Sign in to save opportunities', 'err'); return go('/login'); } set(d => ({ saved: { ...d.saved, opps: d.saved.opps.includes(id) ? d.saved.opps.filter(x => x !== id) : [...d.saved.opps, id] } })); };
  const addToProject = (pid, oid) => { if (!db.user) { toast('Sign in to use projects', 'err'); return go('/login'); }
    set(d => ({ projects: pid ? d.projects.map(p => p.id === pid && !p.items.includes(oid) ? { ...p, items: [...p.items, oid] } : p) : [...d.projects, { id: 'p' + Date.now(), name: 'New project', note: '', items: [oid] }] })); toast('Added to project'); };
  const reset = () => { setDb(resetDB()); toast('Demo data reset'); };
  const ctx = { db, set, toast, log, toggleSave, addToProject, reset, ward, setWard, go, user: db.user };

  let view;
  if (path === '/' || path === '') view = <Landing go={go} />;
  else if (path === '/login') view = <Login go={go} />;
  else if (path === '/present') view = <Present go={go} />;
  else if (path.startsWith('/report/')) view = <SharedReport id={path.split('/')[2]} go={go} />;
  else { const [, , page = 'overview', id] = path.split('/'); view = <Shell page={page} id={id} go={go} openCmd={() => setCmd(true)} openGuide={() => setGuide(true)} />; }

  return (
    <App.Provider value={ctx}>
      {view}
      {cmd && <Command onClose={() => setCmd(false)} go={go} />}
      {guide && <Guide onClose={() => setGuide(false)} />}
      <div className="toasts" role="status" aria-live="polite">{toasts.map(t => <div key={t.id} className={'toast ' + t.tone}>{I(t.tone === 'err' ? AlertCircle : CheckCircle2)} {t.msg}</div>)}</div>
    </App.Provider>
  );
}

function Shell({ page, id, go, openCmd, openGuide }) {
  const { db, ward, setWard } = React.useContext(App); const [open, setOpen] = useState(false);
  const Page = PAGES[page] || Overview; const cur = FLAT.find(n => n[0] === page) || FLAT[0];
  useEffect(() => { setOpen(false); }, [page, id]);
  return (
    <div className="shell">
      <aside className={'side' + (open ? ' open' : '')}>
        <a className="brand" href="#/"><Logo /><span>Mahakaushal</span><Mono>1.0</Mono></a>
        <button className="search-btn" onClick={openCmd}>{I(Search)} Search<kbd>Ctrl K</kbd></button>
        <nav aria-label="Main">{NAV.map(([sec, items]) => <div key={sec}><div className="sec">{sec}</div>{items.map(([k, l, Ic]) => <a key={k} href={'#/app/' + k} className={'nav' + (page === k ? ' on' : '')} aria-current={page === k ? 'page' : undefined}>{I(Ic)}{l}{k === 'admin' && db.user?.role !== 'Administrator' && <span className="lock">admin</span>}</a>)}</div>)}</nav>
        <div className="side-foot">
          <a href="#/present" className="nav">{I(Presentation)} Judge mode</a>
          <a href={db.user ? '#/app/settings' : '#/login'} className="me"><span className="av">{db.user ? db.user.name.split(' ').map(x => x[0]).join('').slice(0, 2) : I(UserRound, 14)}</span><span><b>{db.user?.name || 'Public visitor'}</b><small>{db.user?.role || 'Sign in for more'}</small></span></a>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="top">
          <button className="icon mob" onClick={() => setOpen(true)} aria-label="Open menu">{I(Menu)}</button>
          <div className="crumb"><a href="#/app/overview">Mahakaushal</a><span>/</span><b>{cur[1]}</b></div>
          <div className="top-r">
            <select value={ward} onChange={e => setWard(e.target.value)} aria-label="Location filter"><option value="">All Jabalpur</option>{WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
            <button className="icon" onClick={openGuide} aria-label="How this works" title="How this works">{I(HelpCircle)}</button>
            <Btn size="sm" v="ghost" className="hide-s" onClick={() => go('/present')}>{I(Presentation)} Judge mode</Btn>
          </div>
        </header>
        <main className="content" key={page + (id || '')}>
          {page === 'opportunities' && id ? <OppDetail id={id} go={go} /> : <Page go={go} />}
        </main>
      </div>
      <Sahayak />
    </div>
  );
}

/* ---------------- Ctrl+K command palette ---------------- */
function Command({ onClose, go }) {
  const { db } = React.useContext(App); const [q, setQ] = useState(''); const [i, setI] = useState(0); const inp = useRef(null);
  useEffect(() => { inp.current?.focus(); }, []);
  const items = useMemo(() => [
    ...FLAT.map(([k, l]) => ({ g: 'Pages', l, to: '/app/' + k })),
    ...db.opps.map(o => ({ g: 'Opportunities', l: o.title, s: wardName(o.ward), to: '/app/opportunities/' + o.id })),
    ...db.records.map(r => ({ g: 'Records', l: r.name, s: `${r.type} · ${wardName(r.ward)}`, to: '/app/map' })),
    ...DATASETS.map(d => ({ g: 'Datasets', l: d.name, s: d.id, to: '/app/overview' })),
    { g: 'Actions', l: 'Open judge mode', to: '/present' }, { g: 'Actions', l: 'Submit data', to: '/app/contribute' }, { g: 'Actions', l: 'Sign in', to: '/login' }
  ], [db]);
  const res = items.filter(x => (x.l + ' ' + (x.s || '')).toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  const pick = (x) => { go(x.to); onClose(); };
  return (
    <div className="overlay top-al" onMouseDown={onClose}>
      <div className="cmd" role="dialog" aria-label="Search" onMouseDown={e => e.stopPropagation()}>
        <div className="cmd-in">{I(Search)}<input ref={inp} value={q} onChange={e => { setQ(e.target.value); setI(0); }} placeholder="Search pages, opportunities, records, datasets"
          onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(i + 1, res.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(i - 1, 0)); } if (e.key === 'Enter' && res[i]) pick(res[i]); if (e.key === 'Escape') onClose(); }} aria-label="Search" /><kbd>Esc</kbd></div>
        <ul>{res.map((x, j) => <li key={x.g + x.l + j} className={j === i ? 'on' : ''} onMouseEnter={() => setI(j)} onMouseDown={() => pick(x)}><span className="muted xs">{x.g}</span><b>{x.l}</b>{x.s && <span className="muted xs">{x.s}</span>}</li>)}{!res.length && <li className="muted">No results for "{q}"</li>}</ul>
      </div>
    </div>
  );
}

/* ---------------- First-visit guide ---------------- */
function Guide({ onClose }) {
  const steps = [
    ['What this is', 'Mahakaushal shows where Jabalpur’s materials, skills and businesses are, and which local problems they could solve together.'],
    ['Where to start', 'Overview gives the big picture. Regional intelligence is the map. Livelihoods lists opportunities, each with a detail page and its sources.'],
    ['How honest is the data?', 'Every dataset carries a source, a date and a reliability label. In this prototype all of it is Sample or Illustrative, never presented as verified.'],
    ['Doing things', 'Sign in with a demo account to save opportunities, build projects, contribute data or review it as admin. Press Ctrl+K anywhere to search.']
  ];
  const [s, setS] = useState(0);
  return (
    <Modal title={`How this works · ${s + 1} of ${steps.length}`} onClose={onClose} footer={<><Btn v="ghost" onClick={onClose}>Skip</Btn>{s < steps.length - 1 ? <Btn v="primary" onClick={() => setS(s + 1)}>Next {I(ArrowRight)}</Btn> : <Btn v="primary" onClick={onClose}>Start exploring</Btn>}</>}>
      <h3 className="serif big">{steps[s][0]}</h3><p>{steps[s][1]}</p>
      <div className="dots">{steps.map((_, i) => <i key={i} className={i === s ? 'on' : ''} />)}</div>
    </Modal>
  );
}

/* ---------------- Judge / presentation mode ---------------- */
function Present({ go }) {
  const { db } = React.useContext(App); const [s, setS] = useState(0);
  const o = db.opps.find(x => x.id === 'o1') || db.opps[0];
  const slides = [
    { k: 'Purpose', body: <><h1 className="serif">Turning local resources into local opportunity.</h1><p>A shared picture of Jabalpur’s materials, skills and enterprises, so wards can see which problems they can solve with what they already have.</p></> },
    { k: 'The problem', body: <div className="pgrid"><div><h2 className="serif">Value is leaking at every step.</h2><p>Of every tonne generated, only part is collected, less is processed, and less still finds a second use. Marble offcuts at Bhedaghat, banquet food in Civil Lines and tailoring offcuts in Vijay Nagar are examples.</p></div><Photo k="marble" w={1000} /></div> },
    { k: 'Material flow', body: <><h2 className="serif">Follow a tonne from the bin to its next use.</h2><MaterialFlow height={330} /><p className="xs">Sample data, dataset <Mono>ds-waste</Mono>.</p></> },
    { k: 'Regional map', body: <><h2 className="serif">See it by ward.</h2><RegionMap records={db.records.filter(r => r.type !== 'skill')} height={380} /><MapLegend /></> },
    { k: 'An opportunity', body: <div className="pgrid"><div><Badge tone="copper">{o.status}</Badge><h2 className="serif">{o.title}</h2><p><b>Problem.</b> {o.problem}</p><p><b>Solution.</b> {o.solution}</p><p><b>Still missing:</b> {o.missing.join('; ')}.</p></div><div className="pcard"><b>Why it’s honest</b><p>Investment is left blank because no data supports a figure. Sources are listed. The analysis engine uses readable rules, and says so.</p></div></div> },
    { k: 'Data provenance', body: <><h2 className="serif">Live data vs sample data.</h2><table className="table"><thead><tr><th>Dataset</th><th>Source</th><th>Updated</th><th>Status</th></tr></thead><tbody>{DATASETS.map(d => <tr key={d.id}><td>{d.name}</td><td>{d.source}</td><td className="mono">{d.updated}</td><td><Badge>{d.reliability}</Badge></td></tr>)}</tbody></table><p className="xs">No dataset in this prototype is live or verified. Contributors can submit data; admins review it before it appears.</p></> },
    { k: 'Who built it', body: <><h2 className="serif">Mahakaushal 1.0</h2><p>Founded and created by <b>Soumya Manya Tiwari</b>.</p><p className="xs">Built with React and Vite; UI patterns from shadcn/ui, charts by Recharts, maps by Leaflet and OpenStreetMap, icons by Lucide. Photos from Wikimedia Commons with credits.</p><Btn v="primary" onClick={() => go('/app/overview')}>Open the live workspace {I(ArrowRight)}</Btn></> }
  ];
  useEffect(() => { const k = e => { if (e.key === 'ArrowRight' || e.key === ' ') setS(x => Math.min(x + 1, slides.length - 1)); if (e.key === 'ArrowLeft') setS(x => Math.max(x - 1, 0)); if (e.key === 'Escape') go('/app/overview'); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (
    <div className="present">
      <header><span className="row gap-s"><Logo /><b>Mahakaushal · Judge mode</b></span><span className="row gap-s"><Mono>{s + 1} / {slides.length}</Mono><Badge>Sample data</Badge><button className="icon" onClick={() => go('/app/overview')} aria-label="Exit">{I(X)}</button></span></header>
      <div className="pslide" key={s}><div className="kicker">{slides[s].k}</div>{slides[s].body}</div>
      <footer><Btn v="ghost" disabled={!s} onClick={() => setS(s - 1)}>{I(ArrowLeft)} Back</Btn><div className="dots">{slides.map((_, i) => <button key={i} className={i === s ? 'on' : ''} onClick={() => setS(i)} aria-label={'Slide ' + (i + 1)} />)}</div><Btn v="primary" disabled={s === slides.length - 1} onClick={() => setS(s + 1)}>Next {I(ArrowRight)}</Btn></footer>
    </div>
  );
}

/* ---------------- Sahayak (rule-based help, remembers the chat) ---------------- */
function reply(t, db, ward) {
  const q = t.toLowerCase();
  if (/best\s*-?\s*friend|bestfriend|bestie/.test(q)) return ['Her best friend is Hemansh Valecha.'];
  if (/founder|creator|who (built|made|created|founded|developed|designed|owns)|kisne bana|made this|built this|created this/.test(q)) return ['Mahakaushal was founded and created by Soumya Manya Tiwari.'];
  const page = FLAT.find(([k, l]) => q.includes(l.toLowerCase()) || q.includes(k));
  if (page) return [`${page[1]} is in the left menu.`, '/app/' + page[0]];
  const m = MATERIALS.find(x => q.includes(x.id) || q.includes(x.name.toLowerCase().split(' ')[0]));
  if (m) return [`${m.name}: ${m.tpd} t/day generated, ${Math.round(m.collected * 100)}% collected, ${Math.round(m.reused * 100)}% reused (sample data). Possible uses: ${m.value}.`, '/app/circular'];
  if (/opportunit|idea|business|livelihood|job/.test(q)) { const o = db.opps.filter(x => !ward || x.ward === ward)[0] || db.opps[0]; return [`A good one to start with${ward ? ' in ' + wardName(ward) : ''}: "${o.title}". It's ${o.status.toLowerCase()}.`, '/app/opportunities/' + o.id]; }
  if (/data|source|real|verified|true/.test(q)) return ['Everything in this prototype is sample or illustrative data. Each dataset shows its source, date and reliability label.', '/app/overview'];
  if (/sign|login|account/.test(q)) return ['Use a one-click demo account on the sign-in page. Password for all of them: demo1234.', '/login'];
  return ['I can point you to a page, explain a material stream, suggest an opportunity, or tell you who built this. Try "plastics", "opportunities" or "who founded this?".'];
}
function Sahayak() {
  const { db, set, ward, go } = React.useContext(App); const [open, setOpen] = useState(false); const [t, setT] = useState(''); const end = useRef(null);
  const chat = db.chat || [];
  useEffect(() => { end.current?.scrollIntoView(); }, [chat.length, open]);
  const send = (e) => { e.preventDefault(); if (!t.trim()) return; const [a, to] = reply(t, db, ward); set(d => ({ chat: [...(d.chat || []), { me: 1, t }, { t: a, to }].slice(-30) })); setT(''); };
  return open ? (
    <div className="bot" role="dialog" aria-label="Sahayak help">
      <div className="bot-h"><b>Sahayak</b><span className="muted xs">Rule-based help · remembers this chat</span><button className="link xs" onClick={() => set({ chat: [] })}>Clear</button><button className="icon" onClick={() => setOpen(false)} aria-label="Close">{I(X)}</button></div>
      <div className="bot-b">{!chat.length && <p className="muted sm">Ask where something is, what a number means, or who built this.</p>}{chat.map((m, i) => <div key={i} className={'msg' + (m.me ? ' me' : '')}>{m.t}{m.to && <button className="link xs block" onClick={() => go(m.to)}>Open {I(ArrowRight, 12)}</button>}</div>)}<div ref={end} /></div>
      <form className="bot-f" onSubmit={send}><input value={t} onChange={e => setT(e.target.value)} placeholder="Ask Sahayak" aria-label="Message" /><button className="btn btn-primary btn-sm" aria-label="Send">{I(Send)}</button></form>
    </div>
  ) : <button className="fab" onClick={() => setOpen(true)}>{I(MessageSquare)} Ask Sahayak</button>;
}

createRoot(document.getElementById('root')).render(<Root />);
