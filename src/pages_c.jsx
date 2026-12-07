import React, { useState } from 'react';
import { Printer, Share2, Presentation, Plus, Trash2, Pencil, Upload, Check, X, ArrowRight, ArrowLeft, Lock, LogOut, RotateCcw, FileUp } from 'lucide-react';
import { useApp, I, Btn, Badge, Mono, Card, PageHead, Reliability, SourceLine, Empty, Paged, Field, Note, Modal, Confirm } from './ui.jsx';
import { WARDS, wardName, MATERIALS, DATASETS, validate, parseCSV, DEMO_PASSWORD } from './data.js';
import { MaterialFlow, RegionMap, Logo } from './pages_a.jsx';

const can = (user, role) => { const order = ['Public Visitor', 'Registered User', 'Data Contributor', 'Administrator']; return order.indexOf(user?.role || 'Public Visitor') >= order.indexOf(role); };
export function Gate({ role, children }) {
  const { db } = useApp();
  if (can(db.user, role)) return children;
  return <div className="gate card card-b">{I(Lock, 22)}<h3>This needs a {role.toLowerCase()} account</h3><p className="muted">You're browsing as {db.user ? db.user.role.toLowerCase() : 'a public visitor'}. Sign in with a demo account to continue.</p><Btn v="primary" onClick={() => (location.hash = '/login')}>Sign in</Btn></div>;
}

/* ---------------- Reports ---------------- */
const SECTIONS = [['overview', 'Regional overview'], ['resources', 'Resource analysis'], ['circular', 'Circular economy insights'], ['opps', 'Livelihood opportunities'], ['map', 'Map'], ['sources', 'Source references']];
export function Reports({ go }) {
  const { db, set, toast } = useApp();
  const [ward, setWard] = useState(''); const [secs, setSecs] = useState(SECTIONS.map(s => s[0])); const [title, setTitle] = useState('Jabalpur circular economy brief');
  const share = () => { const id = 'r' + Date.now().toString(36); set(d => ({ reports: [{ id, title, ward, secs, at: new Date().toISOString().slice(0, 10) }, ...d.reports] })); go('/report/' + id); toast('Shareable view created on this device'); };
  return (
    <>
      <PageHead kicker="Reports" title="Report studio" desc="Choose what goes in, preview it, then print or save as PDF." actions={<><Btn v="ghost" onClick={() => go('/present')}>{I(Presentation)} Presentation mode</Btn><Btn v="ghost" onClick={share}>{I(Share2)} Shareable view</Btn><Btn v="primary" onClick={() => window.print()}>{I(Printer)} Print / PDF</Btn></>} />
      <div className="grid g-1-2">
        <Card title="Contents" className="no-print">
          <Field label="Title"><input value={title} onChange={e => setTitle(e.target.value)} /></Field>
          <Field label="Area"><select value={ward} onChange={e => setWard(e.target.value)}><option value="">All Jabalpur</option>{WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></Field>
          <div className="checks">{SECTIONS.map(([k, l]) => <label key={k} className="chk"><input type="checkbox" checked={secs.includes(k)} onChange={e => setSecs(e.target.checked ? [...secs, k] : secs.filter(x => x !== k))} />{l}</label>)}</div>
          {db.reports.length > 0 && <><b className="xs">Saved views</b>{db.reports.map(r => <a key={r.id} className="link block xs" href={'#/report/' + r.id}>{r.title} · <Mono>{r.at}</Mono></a>)}</>}
        </Card>
        <ReportDoc title={title} ward={ward} secs={secs} />
      </div>
    </>
  );
}
export function ReportDoc({ title, ward, secs }) {
  const { db } = useApp(); const opps = db.opps.filter(o => !ward || o.ward === ward);
  const tot = MATERIALS.reduce((a, m) => a + m.tpd, 0);
  return (
    <article className="report card" id="print-area">
      <header><div className="row gap-s"><Logo /><b>Mahakaushal</b></div><Mono>{new Date().toISOString().slice(0, 10)}</Mono></header>
      <h1 className="serif">{title}</h1><p className="muted">{ward ? wardName(ward) : 'All Jabalpur'} · Prepared with sample and illustrative data. Not for decisions without field verification.</p>
      {secs.includes('overview') && <section><h2>Regional overview</h2><p>About <b>{Math.round(tot)} t/day</b> of waste across eight material streams (sample). {opps.length} opportunities are recorded for this area.</p></section>}
      {secs.includes('resources') && <section><h2>Resource analysis</h2><table className="table"><thead><tr><th>Material</th><th className="r">t/day</th><th className="r">Reused</th></tr></thead><tbody>{MATERIALS.map(m => <tr key={m.id}><td>{m.name}</td><td className="r mono">{m.tpd}</td><td className="r mono">{Math.round(m.reused * 100)}%</td></tr>)}</tbody></table></section>}
      {secs.includes('circular') && <section><h2>Circular economy insights</h2><MaterialFlow height={240} /></section>}
      {secs.includes('opps') && <section><h2>Livelihood opportunities</h2>{opps.length ? <ol>{opps.map(o => <li key={o.id}><b>{o.title}</b> ({wardName(o.ward)}, {o.status}). {o.solution}</li>)}</ol> : <p className="muted">None recorded.</p>}</section>}
      {secs.includes('map') && <section className="no-print-map"><h2>Map</h2><RegionMap records={db.records.filter(r => r.type !== 'skill' && (!ward || r.ward === ward))} height={260} /><p className="xs muted">Positions are illustrative.</p></section>}
      {secs.includes('sources') && <section><h2>Sources</h2><ul>{DATASETS.map(d => <li key={d.id} className="xs"><SourceLine ds={d.id} /></li>)}</ul></section>}
      <footer className="xs muted">Mahakaushal 1.0 prototype · founded by Soumya Manya Tiwari</footer>
    </article>
  );
}
export function SharedReport({ id, go }) {
  const { db } = useApp(); const r = db.reports.find(x => x.id === id);
  return <div className="shared"><button className="link back no-print" onClick={() => go('/app/reports')}>{I(ArrowLeft, 14)} Report studio</button>{r ? <ReportDoc {...r} /> : <Empty title="Report not found">Shared views are stored on the device that created them in this prototype.</Empty>}</div>;
}

/* ---------------- Projects ---------------- */
export function Projects() {
  const { db, set, toast, toggleSave } = useApp(); const [name, setName] = useState(''); const [del, setDel] = useState(null);
  return (
    <Gate role="Registered User">
      <PageHead kicker="Workspace" title="My projects" desc="Group saved opportunities and keep notes as you plan." />
      <div className="toolbar"><input value={name} onChange={e => setName(e.target.value)} placeholder="New project name" aria-label="New project name" /><Btn v="primary" onClick={() => { if (name.trim().length < 3) return toast('Give the project a name', 'err'); set(d => ({ projects: [...d.projects, { id: 'p' + Date.now(), name, note: '', items: [] }] })); setName(''); }}>{I(Plus)} Create</Btn></div>
      <div className="grid g-2">
        {db.projects.map(p => <Card key={p.id} title={p.name} actions={<button className="icon" aria-label="Delete project" onClick={() => setDel(p)}>{I(Trash2)}</button>}>
          <textarea rows="2" value={p.note} placeholder="Notes" onChange={e => set(d => ({ projects: d.projects.map(x => x.id === p.id ? { ...x, note: e.target.value } : x) }))} aria-label="Project notes" />
          {p.items.length ? <ul className="list">{p.items.map(id => { const o = db.opps.find(x => x.id === id); return o && <li key={id}><a href={'#/app/opportunities/' + id}>{o.title}</a><button className="link xs" onClick={() => set(d => ({ projects: d.projects.map(x => x.id === p.id ? { ...x, items: x.items.filter(i => i !== id) } : x) }))}>Remove</button></li>; })}</ul> : <p className="muted xs mt-s">No opportunities yet. Open one and press "Add to project".</p>}
        </Card>)}
      </div>
      <h2 className="h2">Saved opportunities</h2>
      <Card pad={false}>{db.saved.opps.length ? <ul className="list">{db.saved.opps.map(id => { const o = db.opps.find(x => x.id === id); return o && <li key={id}><a href={'#/app/opportunities/' + id}><b>{o.title}</b><span className="muted xs">{wardName(o.ward)}</span></a><button className="link xs" onClick={() => toggleSave(id)}>Unsave</button></li>; })}</ul> : <Empty>Nothing saved yet.</Empty>}</Card>
      {del && <Confirm text={`Delete "${del.name}"? Its notes will be lost.`} onNo={() => setDel(null)} onYes={() => { set(d => ({ projects: d.projects.filter(x => x.id !== del.id) })); setDel(null); toast('Project deleted'); }} />}
    </Gate>
  );
}

/* ---------------- Data contribution ---------------- */
const SUB_CATS = ['Local resource', 'Waste management', 'Business details', 'Skill availability', 'Livelihood opportunity', 'Community challenge', 'Local infrastructure'];
export function Contribute() {
  const { db, set, toast, log } = useApp(); const [step, setStep] = useState(0);
  const blank = { category: '', title: '', detail: '', ward: '', landmark: '', source: '', file: null };
  const [f, setF] = useState(blank); const [err, setErr] = useState({});
  const steps = ['What kind', 'Details', 'Where', 'Evidence', 'Preview'];
  const check = () => {
    const e = {};
    if (step === 0 && !f.category) e.category = 'Pick one';
    if (step === 1 && f.title.trim().length < 5) e.title = 'A short title, at least 5 characters';
    if (step === 2 && !f.ward) e.ward = 'Choose a ward';
    if (step === 3 && !f.source) e.source = 'Say how you know this';
    setErr(e); return !Object.keys(e).length;
  };
  const submit = () => { set(d => ({ submissions: [{ id: 'sub' + Date.now(), ...f, file: f.file?.name || null, by: db.user.name, status: 'Pending', at: new Date().toISOString().slice(0, 10) }, ...d.submissions] })); log(`Submitted for review: ${f.title}`); toast('Sent for review'); setF(blank); setStep(0); };
  const mine = db.submissions.filter(s => s.by === db.user?.name);
  return (
    <Gate role="Data Contributor">
      <PageHead kicker="Contribute" title="Share what you know" desc="Five short steps. An admin reviews every submission before it appears anywhere." />
      <div className="grid g-2-1">
        <Card>
          <ol className="stepper">{steps.map((s, i) => <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}><Mono>{i + 1}</Mono>{s}</li>)}</ol>
          {step === 0 && <div className="choices">{SUB_CATS.map(c => <button key={c} className={'choice' + (f.category === c ? ' on' : '')} onClick={() => setF({ ...f, category: c })}>{c}</button>)}{err.category && <small className="err">{err.category}</small>}</div>}
          {step === 1 && <><Field label="Title" error={err.title} hint="Example: 6 tailors in Ranjhi looking for bulk orders"><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field><Field label="Details (optional)"><textarea rows="4" value={f.detail} onChange={e => setF({ ...f, detail: e.target.value })} /></Field></>}
          {step === 2 && <><Field label="Ward" error={err.ward}><select value={f.ward} onChange={e => setF({ ...f, ward: e.target.value })}><option value="">Choose</option>{WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></Field><Field label="Nearby landmark (optional)" hint="We don't ask for exact addresses."><input value={f.landmark} onChange={e => setF({ ...f, landmark: e.target.value })} /></Field></>}
          {step === 3 && <><Field label="How do you know this?" error={err.source}><select value={f.source} onChange={e => setF({ ...f, source: e.target.value })}><option value="">Choose</option>{['Own observation', 'Self-reported', 'Phone call', 'Newspaper or report', 'Official notice'].map(s => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Photo or document (optional)"><label className="upload">{I(Upload)} {f.file ? f.file.name : 'Choose a file'}<input type="file" hidden onChange={e => setF({ ...f, file: e.target.files[0] || null })} /></label></Field></>}
          {step === 4 && <dl className="dl"><dt>Category</dt><dd>{f.category}</dd><dt>Title</dt><dd>{f.title}</dd><dt>Details</dt><dd>{f.detail || '—'}</dd><dt>Ward</dt><dd>{wardName(f.ward)}{f.landmark && `, near ${f.landmark}`}</dd><dt>Source</dt><dd>{f.source}</dd><dt>Attachment</dt><dd>{f.file?.name || 'None'}</dd></dl>}
          <div className="row between mt"><Btn v="ghost" disabled={!step} onClick={() => setStep(step - 1)}>{I(ArrowLeft)} Back</Btn>{step < 4 ? <Btn v="primary" onClick={() => check() && setStep(step + 1)}>Next {I(ArrowRight)}</Btn> : <Btn v="primary" onClick={submit}>Submit for review</Btn>}</div>
        </Card>
        <Card title="Your submissions" pad={false}>{mine.length ? <ul className="list">{mine.map(s => <li key={s.id}><span><b>{s.title}</b><span className="muted xs">{s.category} · <Mono>{s.at}</Mono></span></span><Badge tone={s.status === 'Approved' ? 'green' : s.status === 'Rejected' ? 'red' : 'copper'}>{s.status}</Badge></li>)}</ul> : <Empty>Nothing sent yet.</Empty>}</Card>
      </div>
    </Gate>
  );
}

/* ---------------- Admin ---------------- */
export function Admin() {
  const { db, set, toast, log } = useApp(); const [tab, setTab] = useState('review');
  const [edit, setEdit] = useState(null); const [del, setDel] = useState(null); const [csv, setCsv] = useState(null); const [newCat, setNewCat] = useState('');
  const review = (s, status) => {
    set(d => ({ submissions: d.submissions.map(x => x.id === s.id ? { ...x, status } : x), ...(status === 'Approved' ? { records: [...d.records, { id: 'r' + Date.now(), type: 'facility', dataset: 'ds-sites', name: s.title, category: s.category, ward: s.ward, desc: s.detail || s.category, source: s.source + ' (contributor)', reliability: 'Reviewed', updated: new Date().toISOString().slice(0, 10), tags: [], related: [], ll: WARDS.find(w => w.id === s.ward).ll }] } : {}) }));
    log(`${status} submission: ${s.title}`); toast(status);
  };
  const saveRec = () => { const e = validate(edit); if (Object.keys(e).length) return setEdit({ ...edit, _e: e }); const { _e, ...r } = edit;
    set(d => ({ records: r.id ? d.records.map(x => x.id === r.id ? { ...r, updated: new Date().toISOString().slice(0, 10) } : x) : [...d.records, { ...r, id: 'r' + Date.now(), type: r.type || 'business', reliability: 'Reviewed', tags: [], related: [], updated: new Date().toISOString().slice(0, 10), ll: WARDS.find(w => w.id === r.ward).ll }] }));
    log(`${r.id ? 'Edited' : 'Added'} record: ${r.name}`); toast('Saved'); setEdit(null); };
  const onFile = (e) => { const file = e.target.files[0]; if (!file) return; file.text().then(t => {
    if (file.name.endsWith('.json')) { try { const arr = JSON.parse(t); setCsv(arr.map((rec, i) => ({ row: i + 1, rec, errors: validate(rec) }))); } catch { toast('That JSON file could not be read', 'err'); } }
    else setCsv(parseCSV(t)); }); e.target.value = ''; };
  const importRows = () => { const good = csv.filter(r => !Object.keys(r.errors).length).map((r, i) => ({ id: 'imp' + Date.now() + i, type: r.rec.type || 'business', dataset: 'ds-biz', reliability: 'Submitted', tags: [], related: [], updated: new Date().toISOString().slice(0, 10), ll: WARDS.find(w => w.id === r.rec.ward).ll, ...r.rec }));
    set(d => ({ records: [...d.records, ...good] })); log(`Imported ${good.length} rows`); toast(`${good.length} rows imported, ${csv.length - good.length} skipped`); setCsv(null); };
  const sample = 'name,category,ward,desc,source\nGarha cooler repair bench,Repair,Garha,Fixes desert coolers,Phone call\nRanjhi paper baling,Recycling,Ranjhi,Bales cardboard,Own observation\nBad row,,Nowhere,,';
  const tabs = [['review', 'Review submissions'], ['records', 'Records'], ['import', 'Import'], ['categories', 'Categories'], ['users', 'Users'], ['log', 'Change log']];
  return (
    <Gate role="Administrator">
      <PageHead kicker="Admin" title="Data management" desc="Review what contributors send, edit records, import files and see every change." />
      <div className="tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{k === 'review' && <Badge tone="copper">{db.submissions.filter(s => s.status === 'Pending').length}</Badge>}</button>)}</div>
      {tab === 'review' && <Card pad={false}>{db.submissions.length ? <Paged rows={db.submissions} head={['Submission', 'Ward', 'Source', 'By', 'Status', '']} render={s => <tr key={s.id}><td><b>{s.title}</b><div className="muted xs">{s.category}{s.file && ` · attachment: ${s.file}`}</div></td><td>{wardName(s.ward)}</td><td className="xs">{s.source}</td><td className="xs">{s.by}</td><td><Badge tone={s.status === 'Approved' ? 'green' : s.status === 'Rejected' ? 'red' : 'copper'}>{s.status}</Badge></td><td className="r">{s.status === 'Pending' && <span className="row gap-s"><Btn size="sm" onClick={() => review(s, 'Approved')}>{I(Check)} Approve</Btn><Btn size="sm" v="ghost" onClick={() => review(s, 'Rejected')}>{I(X)} Reject</Btn></span>}</td></tr>} /> : <Empty>No submissions.</Empty>}</Card>}
      {tab === 'records' && <Card pad={false} title={<><Mono>{db.records.length}</Mono> records</>} actions={<Btn size="sm" v="primary" onClick={() => setEdit({ name: '', category: '', ward: '', desc: '', source: '', type: 'business' })}>{I(Plus)} Add record</Btn>}>
        <Paged rows={db.records} size={10} head={['Name', 'Type', 'Ward', 'Source', 'Reliability', '']} render={r => <tr key={r.id}><td>{r.name}</td><td>{r.type}</td><td>{wardName(r.ward)}</td><td className="xs">{r.source}</td><td><Reliability r={r.reliability} /></td><td className="r"><button className="icon" aria-label={'Edit ' + r.name} onClick={() => setEdit(r)}>{I(Pencil)}</button><button className="icon" aria-label={'Delete ' + r.name} onClick={() => setDel(r)}>{I(Trash2)}</button></td></tr>} /></Card>}
      {tab === 'import' && <Card title="Import CSV or JSON" sub="Columns: name, category, ward, desc, source. Each row is validated before import.">
        <div className="row gap"><label className="btn btn-primary">{I(FileUp)} Choose file<input type="file" accept=".csv,.json" hidden onChange={onFile} /></label><Btn v="ghost" onClick={() => setCsv(parseCSV(sample))}>Try a sample CSV</Btn></div>
        {csv && <><div className="table-wrap mt"><table className="table"><thead><tr><th>Row</th><th>Name</th><th>Ward</th><th>Check</th></tr></thead><tbody>{csv.map(r => <tr key={r.row}><td className="mono">{r.row}</td><td>{r.rec.name || '—'}</td><td>{r.rec.ward || '—'}</td><td>{Object.keys(r.errors).length ? <span className="err xs">{Object.values(r.errors).join('; ')}</span> : <Badge tone="green">OK</Badge>}</td></tr>)}</tbody></table></div>
          <Btn v="primary" className="mt" onClick={importRows}>Import {csv.filter(r => !Object.keys(r.errors).length).length} valid rows</Btn></>}
      </Card>}
      {tab === 'categories' && <Card title="Categories"><div className="chips">{db.categories.map(c => <span key={c} className="chip">{c}<button aria-label={'Remove ' + c} onClick={() => set(d => ({ categories: d.categories.filter(x => x !== c) }))}>{I(X, 12)}</button></span>)}</div>
        <div className="row gap mt"><input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="New category" aria-label="New category" /><Btn onClick={() => { if (newCat.trim()) { set(d => ({ categories: [...d.categories, newCat.trim()] })); log('Added category ' + newCat); setNewCat(''); } }}>Add</Btn></div></Card>}
      {tab === 'users' && <Card pad={false}><table className="table"><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>{db.users.map(u => <tr key={u.id}><td>{u.name}</td><td className="mono xs">{u.email}</td><td><select value={u.role} onChange={e => { set(d => ({ users: d.users.map(x => x.id === u.id ? { ...x, role: e.target.value } : x) })); log(`Changed ${u.name} to ${e.target.value}`); }} aria-label={'Role of ' + u.name}>{['Registered User', 'Data Contributor', 'Administrator'].map(r => <option key={r}>{r}</option>)}</select></td></tr>)}</tbody></table></Card>}
      {tab === 'log' && <Card pad={false}><ul className="list">{db.changes.map((c, i) => <li key={i}><span><b>{c.what}</b><span className="muted xs">{c.who}</span></span><Mono>{c.at}</Mono></li>)}</ul></Card>}
      {edit && <Modal title={edit.id ? 'Edit record' : 'Add record'} onClose={() => setEdit(null)} footer={<><Btn v="ghost" onClick={() => setEdit(null)}>Cancel</Btn><Btn v="primary" onClick={saveRec}>Save</Btn></>}>
        <Field label="Name" error={edit._e?.name}><input value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></Field>
        <div className="form-grid"><Field label="Type"><select value={edit.type} onChange={e => setEdit({ ...edit, type: e.target.value })}>{['business', 'facility', 'skill'].map(t => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Category" error={edit._e?.category}><select value={edit.category} onChange={e => setEdit({ ...edit, category: e.target.value })}><option value="">Choose</option>{db.categories.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Ward" error={edit._e?.ward}><select value={edit.ward} onChange={e => setEdit({ ...edit, ward: e.target.value })}><option value="">Choose</option>{WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></Field></div>
        <Field label="Description"><textarea rows="3" value={edit.desc} onChange={e => setEdit({ ...edit, desc: e.target.value })} /></Field>
        <Field label="Source" error={edit._e?.source}><input value={edit.source} onChange={e => setEdit({ ...edit, source: e.target.value })} /></Field>
      </Modal>}
      {del && <Confirm text={`Delete "${del.name}"? This removes it from every map and table.`} onNo={() => setDel(null)} onYes={() => { set(d => ({ records: d.records.filter(x => x.id !== del.id) })); log('Deleted record: ' + del.name); toast('Deleted'); setDel(null); }} />}
    </Gate>
  );
}

/* ---------------- Login / signup ---------------- */
export function Login({ go }) {
  const { db, set, toast, log } = useApp(); const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '', name: '' }); const [err, setErr] = useState('');
  const signIn = (u) => { set({ user: u }); log(`${u.name} signed in`); toast(`Signed in as ${u.name}`); go('/app/overview'); };
  const submit = (e) => { e.preventDefault(); setErr('');
    if (mode === 'forgot') { toast('In the demo no email is sent. Use password demo1234.'); return setMode('login'); }
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email');
    if (mode === 'signup') { if (f.name.trim().length < 2 || f.password.length < 6) return setErr('Add your name and a password of 6+ characters'); const u = { id: 'u' + Date.now(), email: f.email, name: f.name, role: 'Registered User', ward: 'ranjhi' }; set(d => ({ users: [...d.users, u] })); return signIn(u); }
    const u = db.users.find(x => x.email === f.email.toLowerCase()); if (!u || f.password !== DEMO_PASSWORD) return setErr('Email or password is wrong. Demo password: demo1234'); signIn(u); };
  return (
    <div className="auth">
      <div className="auth-card card card-b">
        <a className="brand" href="#/"><Logo /><span>Mahakaushal</span></a>
        <h1 className="serif">{mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create an account' : 'Reset password'}</h1>
        <Note>Demo account system. Accounts live in this browser only; this is not a secure production login.</Note>
        <form onSubmit={submit} className="stack-s">
          {mode === 'signup' && <Field label="Name"><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></Field>}
          <Field label="Email"><input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
          {mode !== 'forgot' && <Field label="Password"><input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></Field>}
          {err && <small className="err">{err}</small>}
          <Btn v="primary" type="submit">{mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</Btn>
        </form>
        <div className="row between xs mt-s">{mode === 'login' ? <><button className="link" onClick={() => setMode('signup')}>Create an account</button><button className="link" onClick={() => setMode('forgot')}>Forgot password?</button></> : <button className="link" onClick={() => setMode('login')}>Back to sign in</button>}</div>
        <div className="demo-accts"><b className="xs">One-click demo accounts</b>{db.users.slice(0, 3).map(u => <button key={u.id} className="row-btn" onClick={() => signIn(u)}><b>{u.name}</b><span className="muted xs">{u.role} · {u.email}</span></button>)}<button className="link xs" onClick={() => { set({ user: null }); go('/app/overview'); }}>Continue as public visitor</button></div>
      </div>
    </div>
  );
}

/* ---------------- Profile & settings ---------------- */
export function Settings({ go }) {
  const { db, set, toast, reset } = useApp(); const [conf, setConf] = useState(false); const u = db.user;
  return (
    <>
      <PageHead kicker="Account" title="Profile and settings" />
      <div className="grid g-1-1">
        <Card title="Profile">{u ? <><dl className="dl"><dt>Name</dt><dd>{u.name}</dd><dt>Email</dt><dd className="mono">{u.email}</dd><dt>Role</dt><dd><Badge tone="green">{u.role}</Badge></dd></dl>
          <Field label="Home ward"><select value={u.ward} onChange={e => set(d => ({ user: { ...d.user, ward: e.target.value } }))}>{WARDS.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></Field>
          <Btn v="ghost" className="mt" onClick={() => { set({ user: null }); toast('Signed out'); go('/'); }}>{I(LogOut)} Sign out</Btn></> : <><p className="muted">You're a public visitor.</p><Btn v="primary" onClick={() => go('/login')}>Sign in</Btn></>}</Card>
        <Card title="Your activity" pad={false}><ul className="list">{db.changes.filter(c => c.who === u?.name).slice(0, 8).map((c, i) => <li key={i}><span>{c.what}</span><Mono>{c.at}</Mono></li>)}{!db.changes.some(c => c.who === u?.name) && <li className="muted">No activity yet.</li>}</ul></Card>
        <Card title="Saved"><p><Mono>{db.saved.opps.length}</Mono> opportunities · <Mono>{db.projects.length}</Mono> projects</p><a className="link" href="#/app/projects">Open my projects</a></Card>
        <Card title="About this prototype"><p className="sm">Mahakaushal was founded and created by <b>Soumya Manya Tiwari</b>.</p><p className="sm muted">Data is stored in this browser (localStorage). The data service is written so it can be pointed at Supabase or PostgreSQL; authentication, file storage and SMS codes need a backend.</p>
          <Btn v="danger" className="mt" onClick={() => setConf(true)}>{I(RotateCcw)} Reset demo data</Btn></Card>
      </div>
      {conf && <Confirm yes="Reset" text="Reset all demo data, accounts, projects and submissions on this device?" onNo={() => setConf(false)} onYes={() => { reset(); setConf(false); }} />}
    </>
  );
}
