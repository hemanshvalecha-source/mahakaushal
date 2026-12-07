import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Search, ArrowLeft, Bookmark, BookmarkCheck, FolderPlus, AlertTriangle, CheckCircle2, Plus, KeyRound } from 'lucide-react';
import { useApp, I, Btn, Badge, Mono, Card, PageHead, Reliability, SourceLine, Empty, Paged, Field, Note, Modal, Drawer, useLoad, Skeleton } from './ui.jsx';
import { WARDS, wardName, MATERIALS, DATASETS } from './data.js';
import { OppCard } from './pages_a.jsx';

const CATS = ['Recycling', 'Enterprise', 'Service', 'Skill pathway', 'Market link'];
const statusTone = s => s.startsWith('Pilot') ? 'green' : s === 'Needs data' ? 'copper' : 'neutral';

/* ---------------- Opportunities ---------------- */
export function Opportunities() {
  const { db, ward } = useApp(); const ok = useLoad();
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [w, setW] = useState(ward || ''); const [sort, setSort] = useState('status');
  const order = { 'Pilot-ready (sample)': 0, Exploring: 1, 'Needs data': 2 };
  const rows = db.opps.filter(o => (!cat || o.category === cat) && (!w || o.ward === w) && (o.title + o.problem + o.resource).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === 'status' ? order[a.status] - order[b.status] : sort === 'ward' ? wardName(a.ward).localeCompare(wardName(b.ward)) : a.title.localeCompare(b.title));
  return (
    <>
      <PageHead kicker="Livelihoods" title="Opportunity explorer" desc="Local problems paired with a resource, a skill and a possible business pathway. None of these are verified jobs, funding or schemes." />
      <div className="toolbar">
        <div className="input-i">{I(Search)}<input value={q} onChange={e => setQ(e.target.value)} placeholder="Search problems, resources" aria-label="Search opportunities" /></div>
        <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{CATS.map(c => <option key={c}>{c}</option>)}</select>
        <select value={w} onChange={e => setW(e.target.value)} aria-label="Ward"><option value="">All wards</option>{WARDS.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort"><option value="status">Sort: readiness</option><option value="ward">Sort: ward</option><option value="title">Sort: A–Z</option></select>
      </div>
      {!ok ? <div className="grid g-3">{[1, 2, 3].map(i => <div key={i} className="card card-b"><Skeleton /></div>)}</div>
        : rows.length ? <div className="grid g-3">{rows.map(o => <OppCard key={o.id} o={o} />)}</div>
          : <Empty title="No matches">Clear a filter, or <a className="link" href="#/app/contribute">submit an opportunity</a> you know about.</Empty>}
    </>
  );
}

export function OppDetail({ id, go }) {
  const { db, toggleSave, addToProject } = useApp(); const o = db.opps.find(x => x.id === id);
  const [pick, setPick] = useState(false);
  if (!o) return <Empty title="Opportunity not found"><a className="link" href="#/app/opportunities">Back to the explorer</a></Empty>;
  const saved = db.saved.opps.includes(o.id);
  const related = db.records.filter(r => r.related?.includes(o.id) || (r.type === 'skill' && o.skills.includes(r.name)));
  return (
    <>
      <button className="link back" onClick={() => go('/app/opportunities')}>{I(ArrowLeft, 14)} Opportunities</button>
      <PageHead kicker={<><Mono>{o.id.toUpperCase()}</Mono> · {o.category}</>} title={o.title}
        actions={<><Btn v="ghost" onClick={() => toggleSave(o.id)}>{I(saved ? BookmarkCheck : Bookmark)} {saved ? 'Saved' : 'Save'}</Btn><Btn v="primary" onClick={() => setPick(true)}>{I(FolderPlus)} Add to project</Btn></>} />
      <div className="grid g-2-1">
        <div className="stack">
          <Card title="Problem"><p>{o.problem}</p></Card>
          <Card title="Proposed solution"><p>{o.solution}</p></Card>
          <Card title="Supporting information" pad={false}><ul className="list">{o.support.map(s => <li key={s}><span>{s}</span></li>)}</ul></Card>
          <Card title="What we don't know yet"><ul className="bul">{o.missing.map(m => <li key={m}>{I(AlertTriangle, 14)} {m}</li>)}</ul></Card>
        </div>
        <aside className="stack">
          <Card><dl className="dl">
            <dt>Status</dt><dd><Badge tone={statusTone(o.status)}>{o.status}</Badge></dd>
            <dt>Location</dt><dd>{wardName(o.ward)}</dd>
            <dt>Resource / skill</dt><dd>{o.resource}</dd>
            <dt>Investment</dt><dd>{o.investment || <span className="muted">Not estimated. No data supports a figure yet.</span>}</dd>
            <dt>Beneficiaries</dt><dd>{o.beneficiaries}</dd>
            <dt>Relevant skills</dt><dd>{o.skills.join(', ')}</dd>
            <dt>Contact</dt><dd className="muted">Not available in the demo.</dd>
          </dl></Card>
          <Card title="Sources" pad={false}><ul className="list">{o.sources.map(s => <li key={s}><SourceLine ds={s} /></li>)}</ul></Card>
          {related.length > 0 && <Card title="Related records" pad={false}><ul className="list">{related.map(r => <li key={r.id}><span><b>{r.name}</b><span className="muted xs">{r.type} · {wardName(r.ward)}</span></span></li>)}</ul></Card>}
        </aside>
      </div>
      {pick && <Modal title="Add to project" onClose={() => setPick(false)}>
        {db.projects.map(p => <button key={p.id} className="row-btn" onClick={() => { addToProject(p.id, o.id); setPick(false); }}><b>{p.name}</b><span className="muted xs">{p.items.length} items</span></button>)}
        <Btn v="ghost" className="mt" onClick={() => { addToProject(null, o.id); setPick(false); }}>{I(Plus)} New project with this opportunity</Btn>
      </Modal>}
    </>
  );
}

/* ---------------- Opportunity analysis engine (rule-based, transparent) ---------------- */
const PROBLEMS = ['Waste is dumped in the open', 'Material has no local buyer', 'Skilled people lack steady work', 'Food is wasted after events', 'Items are thrown away instead of repaired'];
export function Analysis() {
  const { db } = useApp();
  const [f, setF] = useState({ problem: PROBLEMS[0], resource: 'cd', ward: 'adhartal', skill: 'Mason', biz: 'Recycling' });
  const [run, setRun] = useState(null);
  const analyse = () => {
    const m = MATERIALS.find(x => x.id === f.resource);
    const opps = db.opps.filter(o => o.resource === m.name || o.ward === f.ward || o.skills.includes(f.skill) || o.category === f.biz)
      .map(o => ({ o, score: (o.resource === m.name) * 3 + (o.ward === f.ward) * 2 + o.skills.includes(f.skill) * 2 + (o.category === f.biz) })).sort((a, b) => b.score - a.score).slice(0, 3);
    const skills = db.records.filter(r => r.type === 'skill' && (r.name === f.skill || r.ward === f.ward));
    const biz = db.records.filter(r => r.type === 'business' && (r.ward === f.ward || r.tags.includes(m.id)));
    const missing = ['Measured volumes for this ward (all figures are sample)', ...(biz.length ? [] : ['No local business of this kind recorded']), ...(skills.length ? [] : [`No ${f.skill} workers recorded in ${wardName(f.ward)}`]), 'Costs and buyer prices'];
    const evidence = biz.length && skills.length ? 'Weak (sample data only, but every input is present)' : 'Very weak (sample data with gaps)';
    setRun({ m, opps, skills, biz, missing, evidence });
  };
  const sel = (k, opts) => <select value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}>{opts}</select>;
  return (
    <>
      <PageHead kicker="Opportunity analysis" title="Analysis engine" desc="Pick a problem, a resource, a place, a skill and a business type. The engine matches them against the datasets using plain rules you can read below." />
      <Note>No AI model is connected. This is a rule-based match: resource +3, same ward +2, matching skill +2, same business type +1.</Note>
      <Card>
        <div className="form-grid">
          <Field label="Local problem">{sel('problem', PROBLEMS.map(p => <option key={p}>{p}</option>))}</Field>
          <Field label="Resource">{sel('resource', MATERIALS.map(m => <option key={m.id} value={m.id}>{m.name}</option>))}</Field>
          <Field label="Location">{sel('ward', WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>))}</Field>
          <Field label="Skill category">{sel('skill', [...new Set(db.records.filter(r => r.type === 'skill').map(r => r.name))].map(s => <option key={s}>{s}</option>))}</Field>
          <Field label="Business category">{sel('biz', CATS.map(c => <option key={c}>{c}</option>))}</Field>
        </div>
        <Btn v="primary" className="mt" onClick={analyse}>Run analysis</Btn>
      </Card>
      {run && <div className="grid g-2-1 mt">
        <div className="stack">
          <Card title="Problem"><p><b>{f.problem}</b> in {wardName(f.ward)}, involving {run.m.name.toLowerCase()}.</p><p className="muted sm">Citywide, {run.m.tpd} t/day of this material is generated and {Math.round(run.m.reused * 100)}% is reused (sample).</p></Card>
          <Card title="Possible business pathways" pad={false}>{run.opps.length ? <ul className="list">{run.opps.map(({ o, score }) => <li key={o.id}><a href={'#/app/opportunities/' + o.id}><b>{o.title}</b><span className="muted xs">{o.solution}</span></a><Badge>match {score}</Badge></li>)}</ul> : <Empty>No match in the register.</Empty>}</Card>
          <Card title="Existing local capability" pad={false}><ul className="list">{[...run.biz, ...run.skills].slice(0, 6).map(r => <li key={r.id}><span><b>{r.name}</b><span className="muted xs">{r.type} · {wardName(r.ward)}{r.workers ? ` · ${r.workers} people (sample)` : ''}</span></span></li>)}{!run.biz.length && !run.skills.length && <li className="muted">None recorded.</li>}</ul></Card>
        </div>
        <aside className="stack">
          <Card title="Stakeholders"><p className="sm">Ward office, {run.biz[0]?.name.replace(' (placeholder)', '') || 'local enterprises'}, {f.skill.toLowerCase()} workers, residents' welfare association.</p></Card>
          <Card title="Missing information"><ul className="bul">{run.missing.map(m => <li key={m}>{I(AlertTriangle, 14)} {m}</li>)}</ul></Card>
          <Card title="Evidence quality"><p className="sm">{run.evidence}</p><div className="mt-s">{['ds-waste', 'ds-biz', 'ds-skills'].map(d => <div key={d}><SourceLine ds={d} /></div>)}</div></Card>
        </aside>
      </div>}
    </>
  );
}

/* ---------------- Businesses ---------------- */
export function Businesses() {
  const { db, ward } = useApp(); const [q, setQ] = useState(''); const [cat, setCat] = useState('');
  const rows = db.records.filter(r => r.type === 'business' && (!ward || r.ward === ward) && (!cat || r.category === cat) && (r.name + r.desc).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHead kicker="Directory" title="Local businesses and industry" desc="Enterprise types that produce or use secondary materials. Names are placeholders, not real firms." />
      <div className="toolbar"><div className="input-i">{I(Search)}<input value={q} onChange={e => setQ(e.target.value)} placeholder="Search businesses" aria-label="Search businesses" /></div>
        <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{[...new Set(db.records.filter(r => r.type === 'business').map(r => r.category))].map(c => <option key={c}>{c}</option>)}</select></div>
      <Card pad={false} actions={<SourceLine ds="ds-biz" />} title={<><Mono>{rows.length}</Mono> records</>}>
        {rows.length ? <Paged rows={rows} head={['Business', 'Category', 'Ward', 'People', 'Materials', 'Reliability']} render={r => <tr key={r.id}><td><b>{r.name}</b><div className="muted xs">{r.desc}</div></td><td>{r.category}</td><td>{wardName(r.ward)}</td><td className="mono">{r.workers ?? '—'}</td><td>{r.tags.map(t => <Badge key={t}>{t}</Badge>)}</td><td><Reliability r={r.reliability} /></td></tr>} />
          : <Empty>No businesses match this filter.</Empty>}
      </Card>
    </>
  );
}

/* ---------------- Skills ---------------- */
export function Skills() {
  const { db, ward } = useApp(); const rows = db.records.filter(r => r.type === 'skill' && (!ward || r.ward === ward));
  const data = rows.map(r => ({ name: r.name, workers: r.workers })).sort((a, b) => b.workers - a.workers);
  return (
    <>
      <PageHead kicker="Workforce" title="Skills and workforce hub" desc="Who is available, where, and how much demand there is. Counts are sample data." />
      <div className="grid g-1-1">
        <Card title="People by skill" actions={<SourceLine ds="ds-skills" />}>
          {data.length ? <ResponsiveContainer width="100%" height={300}><BarChart data={data} layout="vertical" margin={{ left: 40, right: 16 }}><CartesianGrid stroke="#ECEAE3" horizontal={false} /><XAxis type="number" tick={{ fontSize: 11, fill: '#747A75' }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#202522' }} width={110} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ fontSize: 12 }} /><Bar dataKey="workers" fill="#173F35" barSize={14} /></BarChart></ResponsiveContainer> : <Empty>No skills recorded in this ward.</Empty>}
        </Card>
        <Card title="Demand vs availability" pad={false}>
          <table className="table"><thead><tr><th>Skill</th><th>Ward</th><th className="r">People</th><th>Demand</th><th>Pathway</th></tr></thead>
            <tbody>{rows.map(r => <tr key={r.id}><td>{r.name}</td><td>{wardName(r.ward)}</td><td className="r mono">{r.workers}</td><td><Badge tone={r.demand === 'High' ? 'copper' : 'neutral'}>{r.demand}</Badge></td><td>{(db.opps.find(o => o.skills.includes(r.name)) || {}).id ? <a className="link xs" href={'#/app/opportunities/' + db.opps.find(o => o.skills.includes(r.name)).id}>See opportunity</a> : <span className="muted xs">None yet</span>}</td></tr>)}</tbody></table>
        </Card>
      </div>
    </>
  );
}

/* ---------------- Resource exchange ---------------- */
export function Exchange() {
  const { db, set, toast, log, user } = useApp(); const [add, setAdd] = useState(false); const [pass, setPass] = useState(null);
  const [f, setF] = useState({ kind: 'Offer', title: '', ward: 'ranjhi', qty: '', price: '' }); const [err, setErr] = useState('');
  const save = () => {
    if (f.title.length < 3 || !f.qty) return setErr('Add a title and a quantity');
    set(d => ({ exchange: [{ ...f, id: 'x' + Date.now(), price: +f.price || 0, by: user?.name || 'Visitor', status: 'Open' }, ...d.exchange] })); log(`Posted ${f.kind.toLowerCase()}: ${f.title}`); toast('Listing posted'); setAdd(false); setF({ kind: 'Offer', title: '', ward: 'ranjhi', qty: '', price: '' }); setErr('');
  };
  const reserve = (x) => { const code = String(1000 + Math.floor(Math.random() * 9000)); set(d => ({ exchange: d.exchange.map(y => y.id === x.id ? { ...y, status: 'Reserved' } : y) })); log(`Reserved: ${x.title}`); setPass({ x, code }); };
  return (
    <>
      <PageHead kicker="Resources" title="Resource exchange" desc="Offer leftover material or ask for what you need. Handover is confirmed with a 4-digit code." actions={<Btn v="primary" onClick={() => setAdd(true)}>{I(Plus)} New listing</Btn>} />
      <Card pad={false} actions={<SourceLine ds="ds-exchange" />} title={<><Mono>{db.exchange.length}</Mono> listings</>}>
        <Paged rows={db.exchange} head={['Type', 'Item', 'Ward', 'Quantity', 'Price', 'By', '']} render={x => <tr key={x.id}><td><Badge tone={x.kind === 'Offer' ? 'green' : 'copper'}>{x.kind}</Badge></td><td><b>{x.title}</b></td><td>{wardName(x.ward)}</td><td className="mono">{x.qty}</td><td className="mono">{x.price ? '₹' + x.price.toLocaleString('en-IN') : 'Free'}</td><td className="xs">{x.by}</td><td>{x.status === 'Open' ? <Btn size="sm" onClick={() => reserve(x)}>{x.kind === 'Offer' ? 'Reserve' : 'I can supply'}</Btn> : <Badge>{x.status}</Badge>}</td></tr>} />
      </Card>
      {add && <Modal title="New listing" onClose={() => setAdd(false)} footer={<><Btn v="ghost" onClick={() => setAdd(false)}>Cancel</Btn><Btn v="primary" onClick={save}>Post listing</Btn></>}>
        <div className="seg mb">{['Offer', 'Request'].map(k => <button key={k} className={f.kind === k ? 'on' : ''} onClick={() => setF({ ...f, kind: k })}>{k}</button>)}</div>
        <Field label="What is it?" error={err}><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="e.g. 30 kg cotton offcuts" /></Field>
        <div className="form-grid"><Field label="Quantity"><input value={f.qty} onChange={e => setF({ ...f, qty: e.target.value })} placeholder="30 kg" /></Field><Field label="Price (₹, 0 = free)"><input inputMode="numeric" value={f.price} onChange={e => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} /></Field>
          <Field label="Ward"><select value={f.ward} onChange={e => setF({ ...f, ward: e.target.value })}>{WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></Field></div>
      </Modal>}
      {pass && <Drawer title="Handover code" onClose={() => setPass(null)}>
        <p className="muted">{pass.x.title} · {wardName(pass.x.ward)}</p>
        <div className="otp">{pass.code.split('').map((d, i) => <b key={i} className="mono">{d}</b>)}</div>
        <Note>Share this code only at handover. In a live version it would be sent by SMS; here it is shown on screen.</Note>
        <Btn v="primary" className="mt" onClick={() => setPass(null)}>Done</Btn>
      </Drawer>}
    </>
  );
}
