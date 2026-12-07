import React, { createContext, useContext, useEffect, useState } from 'react';
import { X, Info, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { RELIABILITY, DATASETS } from './data.js';

export const App = createContext(null);
export const useApp = () => useContext(App);
export const I = (Icon, size = 16) => <Icon size={size} strokeWidth={1.5} aria-hidden />;

export const Btn = ({ v = 'default', size, className = '', children, ...p }) =>
  <button className={`btn btn-${v}${size ? ' btn-' + size : ''} ${className}`} {...p}>{children}</button>;
export const Badge = ({ tone = 'neutral', children, title }) => <span className={'badge b-' + tone} title={title}>{children}</span>;
export const Mono = ({ children }) => <span className="mono">{children}</span>;

export const Reliability = ({ r }) => <Badge tone={r === 'Reviewed' ? 'green' : r === 'Submitted' ? 'copper' : 'neutral'} title={RELIABILITY[r]}>{r}</Badge>;
export const SourceLine = ({ ds }) => {
  const d = DATASETS.find(x => x.id === ds); if (!d) return null;
  return <span className="source"><Mono>{d.id}</Mono> · {d.source} · updated <Mono>{d.updated}</Mono> · <Reliability r={d.reliability} /></span>;
};

export function PageHead({ kicker, title, desc, actions, children }) {
  return (
    <header className="phead">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        <h1>{title}</h1>
        {desc && <p className="muted">{desc}</p>}
      </div>
      {actions && <div className="phead-a">{actions}</div>}
      {children}
    </header>
  );
}

export const Card = ({ title, sub, actions, className = '', children, pad = true }) => (
  <section className={'card ' + className}>
    {(title || actions) && <div className="card-h"><div><h3>{title}</h3>{sub && <p className="muted xs">{sub}</p>}</div>{actions}</div>}
    <div className={pad ? 'card-b' : ''}>{children}</div>
  </section>
);

export const Empty = ({ title = 'Nothing here yet', children }) => (
  <div className="empty">{I(Inbox, 22)}<b>{title}</b><p className="muted">{children}</p></div>
);
export const Skeleton = ({ rows = 4 }) => <div className="skel">{Array.from({ length: rows }).map((_, i) => <i key={i} style={{ width: 60 + (i * 13) % 40 + '%' }} />)}</div>;

/* fake latency so loading states are visible and honest about being local */
export function useLoad(ms = 350) { const [ok, setOk] = useState(false); useEffect(() => { const t = setTimeout(() => setOk(true), ms); return () => clearTimeout(t); }, []); return ok; }

export function Modal({ title, onClose, children, wide, footer }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title} onMouseDown={e => e.stopPropagation()}>
        <div className="modal-h"><h3>{title}</h3><button className="icon" onClick={onClose} aria-label="Close">{I(X)}</button></div>
        <div className="modal-b">{children}</div>
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>
  );
}
export function Drawer({ title, onClose, children }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="overlay right" onMouseDown={onClose}>
      <aside className="drawer" role="dialog" aria-label={title} onMouseDown={e => e.stopPropagation()}>
        <div className="modal-h"><h3>{title}</h3><button className="icon" onClick={onClose} aria-label="Close">{I(X)}</button></div>
        <div className="modal-b">{children}</div>
      </aside>
    </div>
  );
}
export function Confirm({ text, onYes, onNo, yes = 'Delete' }) {
  return <Modal title="Are you sure?" onClose={onNo} footer={<><Btn v="ghost" onClick={onNo}>Cancel</Btn><Btn v="danger" onClick={onYes}>{yes}</Btn></>}><p>{text}</p></Modal>;
}

export function Paged({ rows, size = 8, render, head }) {
  const [p, setP] = useState(0); const pages = Math.max(1, Math.ceil(rows.length / size));
  useEffect(() => { if (p >= pages) setP(0); }, [rows.length]);
  const slice = rows.slice(p * size, p * size + size);
  return (
    <>
      <div className="table-wrap"><table className="table"><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{slice.map(render)}</tbody></table></div>
      <div className="pager"><span className="muted xs"><Mono>{rows.length ? p * size + 1 : 0}–{Math.min(rows.length, (p + 1) * size)}</Mono> of <Mono>{rows.length}</Mono></span>
        <div><button className="icon" disabled={!p} onClick={() => setP(p - 1)} aria-label="Previous page">{I(ChevronLeft)}</button><button className="icon" disabled={p >= pages - 1} onClick={() => setP(p + 1)} aria-label="Next page">{I(ChevronRight)}</button></div></div>
    </>
  );
}

export const Field = ({ label, error, hint, children }) => (
  <label className="field"><span>{label}</span>{children}{hint && !error && <small className="muted">{hint}</small>}{error && <small className="err">{error}</small>}</label>
);
export const Note = ({ children }) => <div className="note">{I(Info, 15)}<span>{children}</span></div>;

/* Real, credited photos (verified on Wikimedia Commons). Falls back to a plain tile if blocked. */
const PHOTOS = {
  marble: { f: 'Bhedaghat_Marble_Rocks.jpg', cap: 'Marble Rocks, Bhedaghat, Jabalpur', by: 'Sandyadav080, CC BY-SA 3.0' },
  white: { f: 'White_Marble_Rocks_at_Bhedaghat.jpg', cap: 'Marble at Bhedaghat', by: 'Sandyadav080, CC BY-SA 3.0' },
  bhedaghat: { f: 'Bhedaghat_Jabalpur_Madhya_Pradesh.jpg', cap: 'Bhedaghat, Jabalpur', by: 'Channabasava123, CC BY-SA 4.0' }
};
export function Photo({ k, className = '', w = 1400 }) {
  const [bad, setBad] = useState(false); const p = PHOTOS[k];
  return (
    <figure className={'photo ' + className}>
      {bad ? <div className="photo-fallback">{p.cap}</div> : <img src={`https://commons.wikimedia.org/wiki/Special:FilePath/${p.f}?width=${w}`} alt={p.cap} loading="lazy" onError={() => setBad(true)} />}
      <figcaption>{p.cap}. Photo: {p.by}, <a href={'https://commons.wikimedia.org/wiki/File:' + p.f} target="_blank" rel="noreferrer">Wikimedia Commons</a></figcaption>
    </figure>
  );
}
