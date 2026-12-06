import React, { useEffect, useMemo, useRef, useState, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  LayoutDashboard, PackageOpen, Wrench, Hammer, Scissors, Recycle, Soup, ChevronsLeft, ChevronsRight,
  Wallet, Languages, Activity, UserRound, X, Plus, Upload, MapPin, ShieldCheck, Phone, KeyRound,
  CheckCircle2, ArrowRight, RotateCcw, Minus, Clock, Thermometer, Printer, BadgePercent, Star,
  Truck, Search, Sparkles, Filter, Zap, Building2, Leaf, CircleDot
} from 'lucide-react';
import './style.css';

/* ---------------- i18n ---------------- */
const T = {
  en: {
    home: 'Home Overview', core: '6 Core Workspaces', w1: 'Unfinished Goods', w2: 'Direct Services', w3: 'Kaarigar Bounty',
    w4: 'Home Makers', w5: 'Scrap-to-Credit', w6: 'RaahiBhoj Corridor', credits: 'Credits', pulse: 'Simulate City Pulse',
    stop: 'Stop City Pulse', switch: 'Login / Switch Profile', reset: 'Reset Demo', hero: "Jabalpur's Hyperlocal Circular & Livelihood OS",
    heroSub: 'One workspace to resell half-finished goods, hire local workers at fixed rates, sell scrap for credit and rescue surplus food at night. Zero middlemen.',
    stream: 'Live Jabalpur Activity', open: 'Open workspace', sample: 'Sample data for demo'
  },
  hi: {
    home: 'होम ओवरव्यू', core: '6 मुख्य वर्कस्पेस', w1: 'अधूरा सामान', w2: 'सीधी सेवाएँ', w3: 'कारीगर बाउंटी',
    w4: 'गृहिणी उद्यम', w5: 'कबाड़ से क्रेडिट', w6: 'राहीभोज कॉरिडोर', credits: 'क्रेडिट', pulse: 'सिटी पल्स चलाएँ',
    stop: 'सिटी पल्स रोकें', switch: 'लॉगिन / प्रोफ़ाइल बदलें', reset: 'डेमो रीसेट', hero: 'जबलपुर का हाइपरलोकल सर्कुलर और आजीविका OS',
    heroSub: 'अधूरा सामान बेचें, तय दरों पर स्थानीय कारीगर बुलाएँ, कबाड़ बेचकर क्रेडिट पाएँ और रात में बचा भोजन बचाएँ। बिना बिचौलिये।',
    stream: 'जबलपुर लाइव गतिविधि', open: 'वर्कस्पेस खोलें', sample: 'डेमो हेतु नमूना डेटा'
  }
};

/* ---------------- Sample data (fictional demo profiles) ---------------- */
const PROFILES = [
  { id: 'aarav', name: 'Aarav Tiwari', role: 'Citizen Buyer', loc: 'Ranjhi', wallet: 650, trust: 98, badge: 'Verified Citizen' },
  { id: 'rajesh', name: 'Rajesh Vishwakarma', role: 'Master Electrician', loc: 'Sadar Bazaar', wallet: 1280, trust: 99, badge: '142 Jobs • 0% Fee' },
  { id: 'sunita', name: 'Sunita Patel', role: 'Home Maker & Tailor', loc: 'Vijay Nagar', wallet: 940, trust: 97, badge: 'Mohalla Verified' },
  { id: 'royal', name: 'Royal Orchid Catering', role: 'Event Partner', loc: 'Civil Lines', wallet: 3200, trust: 96, badge: 'Zero-Waste Certified' }
];
const LOCALITIES = ['All Jabalpur', 'Ranjhi', 'Civil Lines', 'Garha', 'Vijay Nagar', 'Sadar'];

const ITEMS = [
  { id: 'i1', title: '65% Finished Teakwood Study Desk', loc: 'Ranjhi', price: 850, pct: 65, art: 'desk', seller: 'Vikas S.' },
  { id: 'i2', title: '14 Unused Kajaria Floor Tiles', loc: 'Vijay Nagar', price: 600, pct: 90, art: 'tiles', seller: 'Meena K.' },
  { id: 'i3', title: 'Unassembled IIITDM Robotics Kit', loc: 'Dumna Road', price: 950, pct: 20, art: 'robot', seller: 'Student Club' },
  { id: 'i4', title: 'Unfinished Bhedaghat Marble Lamp Base', loc: 'Garha', price: 450, pct: 55, art: 'lamp', seller: 'Ramesh N.' }
];
const TECHS = [
  { id: 't1', name: 'Rajesh Vishwakarma', trade: 'Electrician', loc: 'Sadar', trust: 99, jobs: 142, phone: '+91 98XXX 41021', rates: [['Visit', 99], ['Fan Repair', 149], ['Switchboard', 199]], live: true },
  { id: 't2', name: 'Imran Khan', trade: 'Plumber', loc: 'Garha', trust: 96, jobs: 88, phone: '+91 97XXX 22310', rates: [['Visit', 99], ['Tap Fix', 129], ['Pipe Leak', 249]], live: true },
  { id: 't3', name: 'Deepak Sahu', trade: 'AC Tech', loc: 'Civil Lines', trust: 95, jobs: 210, phone: '+91 99XXX 77012', rates: [['Visit', 149], ['Gas Refill', 1499], ['Service', 499]], live: false },
  { id: 't4', name: 'Mohan Rajak', trade: 'Carpenter', loc: 'Ranjhi', trust: 97, jobs: 64, phone: '+91 96XXX 10984', rates: [['Visit', 99], ['Hinge Fix', 149], ['Polish /sqft', 35]], live: true },
  { id: 't5', name: 'Salim Ansari', trade: 'Bike Mechanic', loc: 'Vijay Nagar', trust: 94, jobs: 301, phone: '+91 95XXX 66120', rates: [['Puncture', 60], ['General Service', 349], ['Chain Set', 599]], live: true },
  { id: 't6', name: 'Anil Patel', trade: 'Electrician', loc: 'Ranjhi', trust: 93, jobs: 57, phone: '+91 94XXX 31877', rates: [['Visit', 99], ['MCB Change', 179], ['Fan Repair', 149]], live: false }
];
const BOUNTIES = [
  { id: 'b1', title: 'Sparking Bajaj Mixer Grinder', loc: 'Ranjhi', max: 250, desc: 'Sparks from motor base when switched on.', status: 'open',
    quotes: [{ by: 'Rajesh Vishwakarma', amt: 180, eta: 'Today 6 PM', trust: 99 }, { by: 'Anil Patel', amt: 220, eta: 'Tomorrow 11 AM', trust: 93 }] },
  { id: 'b2', title: 'Sand & Polish Unfinished Study Desk', loc: 'Civil Lines', max: 350, desc: 'Raw teakwood top, needs sanding + melamine polish.', status: 'open',
    quotes: [{ by: 'Mohan Rajak', amt: 320, eta: 'Tomorrow 10 AM', trust: 97 }] }
];
const MAKERS = [
  { id: 'm1', cat: 'Tailoring', name: 'Sunita Patel', loc: 'Vijay Nagar', item: 'Saree Pico + Fall', price: 80, tat: '24 Hrs', trust: 97 },
  { id: 'm2', cat: 'Tailoring', name: 'Rekha Dubey', loc: 'Garha', item: 'Blouse Stitching', price: 350, tat: '3 Days', trust: 95 },
  { id: 'm3', cat: 'Achaar', name: 'Kamla Ben', loc: 'Sadar', item: 'Aam ka Achaar (500g)', price: 180, tat: '24 Hrs', trust: 98 },
  { id: 'm4', cat: 'Achaar', name: 'Pushpa Tiwari', loc: 'Ranjhi', item: 'Urad Papad (1kg)', price: 240, tat: '48 Hrs', trust: 96 },
  { id: 'm5', cat: 'Torans', name: 'Anjali Soni', loc: 'Civil Lines', item: 'Wedding Toran (Gota work)', price: 650, tat: '4 Days', trust: 96 },
  { id: 'm6', cat: 'Stone Art', name: 'Bhedaghat Shilp Samooh', loc: 'Bhedaghat', item: 'Marble Ganesha (6 in)', price: 900, tat: '5 Days', trust: 97 }
];
const MAKER_CATS = [['Tailoring', 'Custom Tailoring & Pico/Fall'], ['Achaar', 'Homemade Achaar & Papad'], ['Torans', 'Wedding Torans'], ['Stone Art', 'Bhedaghat Stone Art']];
const SCRAP = [
  { id: 'news', name: 'Newspaper', rate: 14, unit: 'kg' },
  { id: 'iron', name: 'Iron', rate: 28, unit: 'kg' },
  { id: 'copper', name: 'Copper', rate: 420, unit: 'kg' },
  { id: 'ewaste', name: 'Old Laptop / E-Waste', rate: 350, unit: 'unit' }
];
const PRESETS = [
  { id: 'p1', name: 'Dal Makhani + Jeera Rice', qty: 60, host: 'Royal Orchid Catering', base: 240 },
  { id: 'p2', name: 'Veg Pulao + Raita', qty: 40, host: 'Shubh Vivah Lawn', base: 180 },
  { id: 'p3', name: 'Puri Sabzi', qty: 80, host: 'Narmada Banquet', base: 150 }
];
const TEMPS = [{ id: 14, label: '14°C Winter', f: 1.4 }, { id: 24, label: '24°C Clear', f: 1 }, { id: 36, label: '36°C Summer', f: 0.45 }];
const ORIGIN = { name: 'Civil Lines (Host)', ll: [23.1636, 79.9420] };
const DESTS = [
  { id: 'nscb', name: 'NSCB Medical College, Garha', ll: [23.1510, 79.9020], km: 5.6 },
  { id: 'jn', name: 'Jabalpur Junction', ll: [23.1668, 79.9518], km: 1.9 },
  { id: 'ranjhi', name: 'Ranjhi Shelter', ll: [23.1350, 80.0050], km: 8.4 }
];
const BIOCNG = { name: 'Gaushala / JMC Bio-CNG Unit', ll: [23.1900, 79.9650], km: 4.2 };

const otp = () => String(Math.floor(1000 + Math.random() * 9000));
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
const nowT = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

const SEED = () => ({
  profile: 'aarav', wallets: Object.fromEntries(PROFILES.map(p => [p.id, p.wallet])), lang: 'en', collapsed: false,
  items: ITEMS, bounties: BOUNTIES, passes: [], locality: 'All Jabalpur', temp: 24,
  activity: [
    { t: '09:42', icon: 'scrap', text: 'Doorstep pickup: 6 kg newspaper collected in Garha' },
    { t: '09:30', icon: 'wrench', text: 'Rajesh V. quoted ₹180 on a mixer repair in Ranjhi' },
    { t: '09:12', icon: 'food', text: '42 meals rescued Civil Lines → Jabalpur Junction' },
    { t: '08:55', icon: 'box', text: 'Teakwood desk reserved with Pickup OTP in Ranjhi' }
  ],
  stats: { meals: 1284, scrapKg: 3920, jobs: 612, items: 148 },
  rescue: null
});
const KEY = 'mahakaushal.state.v1';
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s ? { ...SEED(), ...s } : SEED(); } catch { return SEED(); } };

const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

/* ---------------- Small UI ---------------- */
const Pill = ({ tone = 'slate', children }) => <span className={'pill ' + tone}>{children}</span>;
function Modal({ title, onClose, children, wide }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className={'modal' + (wide ? ' wide' : '')} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-h"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.5} /></button></div>
        <div className="modal-b">{children}</div>
      </div>
    </div>
  );
}
function Drawer({ title, onClose, children }) {
  return (
    <div className="overlay right" onMouseDown={onClose}>
      <div className="drawer" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-h"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.5} /></button></div>
        <div className="modal-b">{children}</div>
      </div>
    </div>
  );
}
const OtpPass = ({ code, label, sub }) => (
  <div className="pass">
    <div className="pass-l"><span className="muted small">{label}</span><div className="otp num">{code.split('').map((d, i) => <b key={i}>{d}</b>)}</div><span className="muted small">{sub}</span></div>
    <ShieldCheck size={36} strokeWidth={1.5} className="teal" />
  </div>
);
const WsHeader = ({ icon: I, title, sub, tone, children }) => (
  <div className="ws-h">
    <div className="ws-t"><div className={'ws-ic ' + tone}><I size={22} strokeWidth={1.5} /></div><div><h1>{title}</h1><p className="muted">{sub}</p></div></div>
    <div className="ws-a">{children}</div>
  </div>
);

/* ---------------- Product SVG illustrations ---------------- */
function Art({ kind }) {
  const c = { desk: '#B45309', tiles: '#64748B', robot: '#2563EB', lamp: '#94A3B8', custom: '#EA580C' }[kind] || '#EA580C';
  return (
    <svg viewBox="0 0 200 120" className="art" aria-hidden>
      <rect width="200" height="120" fill="#F1F5F9" />
      {kind === 'desk' && <g stroke={c} strokeWidth="3" fill="none"><rect x="40" y="40" width="120" height="14" rx="2" fill="#FDE68A" /><path d="M50 54v40M150 54v40" /><rect x="110" y="54" width="34" height="26" strokeDasharray="5 4" /></g>}
      {kind === 'tiles' && <g fill="#E2E8F0" stroke={c} strokeWidth="2">{[0, 1, 2, 3].map(i => [0, 1].map(j => <rect key={i + '-' + j} x={45 + i * 28} y={32 + j * 28} width="24" height="24" rx="2" />))}</g>}
      {kind === 'robot' && <g stroke={c} strokeWidth="3" fill="none"><rect x="72" y="30" width="56" height="40" rx="6" fill="#DBEAFE" /><circle cx="88" cy="50" r="5" /><circle cx="112" cy="50" r="5" /><path d="M100 30V18M80 70v20M120 70v20M60 90h80" /></g>}
      {kind === 'lamp' && <g stroke={c} strokeWidth="3" fill="#F8FAFC"><path d="M80 95h40l-6-40h-28z" /><ellipse cx="100" cy="95" rx="28" ry="6" /><path d="M100 55V30" strokeDasharray="4 4" /></g>}
      {kind === 'custom' && <g stroke={c} strokeWidth="3" fill="none"><rect x="70" y="35" width="60" height="50" rx="6" /><path d="M85 60h30M100 45v30" /></g>}
    </svg>
  );
}

/* ---------------- Sidebar + Header ---------------- */
const NAV = [
  { id: 'home', icon: LayoutDashboard, k: 'home' },
  { id: 'goods', icon: PackageOpen, k: 'w1', n: 1 },
  { id: 'services', icon: Wrench, k: 'w2', n: 2 },
  { id: 'bounty', icon: Hammer, k: 'w3', n: 3 },
  { id: 'makers', icon: Scissors, k: 'w4', n: 4 },
  { id: 'scrap', icon: Recycle, k: 'w5', n: 5 },
  { id: 'raahi', icon: Soup, k: 'w6', n: 6 }
];
const Emblem = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden><rect width="32" height="32" rx="8" fill="#EA580C" /><path d="M7 23 L13 11 L17 18 L20 13 L25 23 Z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /><circle cx="22" cy="9" r="2" fill="#fff" /></svg>
);

function Sidebar({ route, go }) {
  const { s, set, t, user, wallet, pulse, setPulse, setLogin } = useApp();
  return (
    <aside className={'side' + (s.collapsed ? ' col' : '')}>
      <div className="brand">
        <Emblem />
        <div className="brand-t"><b>Mahakaushal.io</b><span className="os-pill">JABALPUR OS</span></div>
        <button className="icon-btn dark collapse" onClick={() => set({ collapsed: !s.collapsed })} aria-label="Collapse sidebar">
          {s.collapsed ? <ChevronsRight size={18} strokeWidth={1.5} /> : <ChevronsLeft size={18} strokeWidth={1.5} />}
        </button>
      </div>
      <nav>
        {NAV.slice(0, 1).map(n => <NavBtn key={n.id} n={n} route={route} go={go} t={t} label={'0. ' + t[n.k]} />)}
        <div className="sec">{t.core}</div>
        {NAV.slice(1).map(n => <NavBtn key={n.id} n={n} route={route} go={go} t={t} label={n.n + '. ' + t[n.k]} />)}
      </nav>
      <div className="side-b">
        <button className="me" onClick={() => setLogin(true)} title={t.switch}>
          <div className="av">{user.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>
          <div className="lbl"><b>{user.name}</b><span>{user.role} • {user.loc}</span></div>
        </button>
        <div className="wallet-card" title="Wallet">
          <Wallet size={18} strokeWidth={1.5} />
          <div className="lbl"><span>Live Wallet</span><b className="num">{inr(wallet)} {t.credits}</b></div>
        </div>
        <div className="row2">
          <button className="side-btn" onClick={() => set({ lang: s.lang === 'en' ? 'hi' : 'en' })} title="Language"><Languages size={18} strokeWidth={1.5} /><span className="lbl">{s.lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span></button>
        </div>
        <button className={'side-btn pulse-btn' + (pulse ? ' on' : '')} onClick={() => setPulse(!pulse)} title={t.pulse}>
          <Activity size={18} strokeWidth={1.5} /><span className="lbl">{pulse ? t.stop : t.pulse}</span>
        </button>
      </div>
    </aside>
  );
}
const NavBtn = ({ n, route, go, label }) => {
  const I = n.icon;
  return <button className={'nav' + (route === n.id ? ' on' : '')} onClick={() => go(n.id)} title={label}><I size={18} strokeWidth={1.5} /><span className="lbl">{label}</span></button>;
};

function Topbar({ route }) {
  const { t, user, setLogin, reset } = useApp();
  const cur = NAV.find(n => n.id === route);
  return (
    <header className="top">
      <div className="crumb"><span className="muted">Jabalpur OS</span><span className="muted">/</span><b>{t[cur.k]}</b></div>
      <div className="top-r">
        <span className="live"><span className="dot" /> Live</span>
        <button className="btn ghost sm" onClick={reset}><RotateCcw size={15} strokeWidth={1.5} /> {t.reset}</button>
        <button className="btn dark sm" onClick={() => setLogin(true)}><UserRound size={15} strokeWidth={1.5} /> {user.name.split(' ')[0]} <Pill tone="teal">{user.trust}%</Pill></button>
      </div>
    </header>
  );
}

/* ---------------- Login / Switch modal ---------------- */
function LoginModal() {
  const { set, setLogin, toast, log } = useApp();
  const [phone, setPhone] = useState(''); const [stage, setStage] = useState(0); const [code, setCode] = useState(''); const [err, setErr] = useState('');
  const pick = (p, how) => { set({ profile: p.id }); setLogin(false); toast(`Signed in as ${p.name}${how ? ' via OTP' : ''}`); log('user', `${p.name} signed in (${p.loc})`); };
  return (
    <Modal title="Login / Switch Profile" onClose={() => setLogin(false)} wide>
      <div className="login-grid">
        <div className="card flat">
          <h4><KeyRound size={16} strokeWidth={1.5} /> Mobile + OTP Login</h4>
          {stage === 0 ? <>
            <label>Mobile number</label>
            <div className="input-pre"><span>+91</span><input inputMode="numeric" maxLength={10} value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setErr(''); }} placeholder="10-digit number" /></div>
            {err && <p className="err">{err}</p>}
            <button className="btn primary full" onClick={() => phone.length === 10 ? setStage(1) : setErr('Enter a valid 10-digit number')}>Send OTP <ArrowRight size={16} strokeWidth={1.5} /></button>
          </> : <>
            <p className="muted small">OTP sent to +91 {phone}. Demo OTP is <b className="num">1234</b>.</p>
            <label>4-digit OTP</label>
            <input className="otp-in num" inputMode="numeric" maxLength={4} value={code} onChange={e => { setCode(e.target.value.replace(/\D/g, '')); setErr(''); }} placeholder="••••" />
            {err && <p className="err">{err}</p>}
            <button className="btn primary full" onClick={() => code === '1234' ? pick(PROFILES[0], true) : setErr('Incorrect OTP. Use 1234 for demo.')}>Verify & Login</button>
            <button className="btn ghost full" onClick={() => setStage(0)}>Change number</button>
          </>}
        </div>
        <div>
          <h4 className="mb"><Zap size={16} strokeWidth={1.5} /> Quick-Demo Profiles (1-click)</h4>
          <div className="prof-list">
            {PROFILES.map(p => (
              <button key={p.id} className="prof" onClick={() => pick(p)}>
                <div className="av lg">{p.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>
                <div className="grow"><b>{p.name}</b><span className="muted small">{p.role} • {p.loc}, Jabalpur</span><span className="small">{p.badge}</span></div>
                <div className="right"><Pill tone="teal">Trust {p.trust}%</Pill></div>
              </button>
            ))}
          </div>
          <p className="muted small mt">Fictional demo profiles.</p>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Screen 0: Home ---------------- */
function Home({ go }) {
  const { s, set, t } = useApp();
  const cards = [
    { id: 'goods', icon: PackageOpen, n: s.items.length, unit: 'listings', d: 'Resell half-finished furniture, tiles and kits.', tone: 'org' },
    { id: 'services', icon: Wrench, n: TECHS.filter(x => x.live).length, unit: 'workers live', d: 'Fixed rate cards, direct call, 0% commission.', tone: 'blue' },
    { id: 'bounty', icon: Hammer, n: s.bounties.filter(b => b.status === 'open').length, unit: 'open bounties', d: 'Post a broken item, accept a fixed bid.', tone: 'org' },
    { id: 'makers', icon: Scissors, n: MAKERS.length, unit: 'home makers', d: 'Tailoring, achaar, torans, stone art.', tone: 'teal' },
    { id: 'scrap', icon: Recycle, n: s.stats.scrapKg, unit: 'kg diverted', d: 'Daily mandi rates, +10% wallet bonus.', tone: 'teal' },
    { id: 'raahi', icon: Soup, n: s.stats.meals, unit: 'meals rescued', d: 'Midnight food rescue with shelter OTP.', tone: 'blue' }
  ];
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-txt">
          <Pill tone="org"><CircleDot size={12} strokeWidth={2} /> Jabalpur pilot • Circular economy</Pill>
          <h1>{t.hero}</h1>
          <p>{t.heroSub}</p>
          <div className="loc-row">{LOCALITIES.map(l => <button key={l} className={'chip' + (s.locality === l ? ' on' : '')} onClick={() => set({ locality: l })}><MapPin size={13} strokeWidth={1.5} /> {l}</button>)}</div>
          <div className="cta">
            <button className="btn primary" onClick={() => go('scrap')}>Sell Scrap for Credit <ArrowRight size={16} strokeWidth={1.5} /></button>
            <button className="btn ghost" onClick={() => go('services')}>Hire a Local Worker</button>
            <button className="btn ghost" onClick={() => go('raahi')}>Rescue Surplus Food</button>
          </div>
        </div>
        <div className="hero-stats">
          {[['Meals rescued', s.stats.meals], ['Scrap diverted (kg)', s.stats.scrapKg], ['Direct jobs', s.stats.jobs], ['Goods recirculated', s.stats.items]].map(([k, v]) => (
            <div key={k} className="stat"><span className="muted small">{k}</span><b className="num">{v.toLocaleString('en-IN')}</b></div>
          ))}
        </div>
      </section>
      <div className="how card">
        <b>How it works</b>
        <ol><li><span>1</span>Pick a profile (top right) or stay as Aarav.</li><li><span>2</span>Open any workspace and complete one action.</li><li><span>3</span>Every action issues a 4-digit OTP pass and updates your wallet.</li><li><span>4</span>Press "Simulate City Pulse" to watch the city live.</li></ol>
      </div>
      <div className="bento">
        {cards.map((c, i) => {
          const I = c.icon; const k = NAV.find(n => n.id === c.id);
          return (
            <button key={c.id} className={'bento-c card hov b' + i} onClick={() => go(c.id)}>
              <svg className="b-accent" viewBox="0 0 120 120" aria-hidden><circle cx="100" cy="20" r="60" /><circle cx="100" cy="20" r="36" /></svg>
              <div className={'ws-ic ' + c.tone}><I size={20} strokeWidth={1.5} /></div>
              <span className="muted small">Workspace {k.n}</span>
              <h3>{t[k.k]}</h3>
              <p className="muted small">{c.d}</p>
              <div className="b-foot"><span><b className="num">{c.n.toLocaleString('en-IN')}</b> <span className="muted small">{c.unit}</span></span><span className="open">{t.open} <ArrowRight size={14} strokeWidth={1.5} /></span></div>
            </button>
          );
        })}
      </div>
      <div className="card">
        <div className="card-h"><h3><span className="dot" /> {t.stream}</h3><span className="muted small">{s.locality}</span></div>
        <ul className="stream">
          {s.activity.slice(0, 8).map((a, i) => <li key={a.t + a.text + i} className="fade-in"><span className="num muted">{a.t}</span><span>{a.text}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- 1. Unfinished Goods ---------------- */
function Goods() {
  const { s, set, wallet, spend, toast, log, user } = useApp();
  const [drawer, setDrawer] = useState(false); const [buy, setBuy] = useState(null); const [pass, setPass] = useState(null); const [pay, setPay] = useState('wallet');
  const [f, setF] = useState({ title: '', pct: 50, price: '', loc: 'Ranjhi', img: '' });
  const list = s.items.filter(i => s.locality === 'All Jabalpur' || i.loc.startsWith(s.locality));
  const onImg = (e) => { const file = e.target.files?.[0]; if (!file) return; const r = new FileReader(); r.onload = () => setF(x => ({ ...x, img: r.result })); r.readAsDataURL(file); };
  const add = () => {
    if (!f.title || !f.price) return toast('Add a title and price', 'err');
    const it = { id: 'u' + Date.now(), title: f.title, loc: f.loc, price: +f.price, pct: f.pct, art: 'custom', img: f.img, seller: user.name };
    set({ items: [it, ...s.items] }); setDrawer(false); setF({ title: '', pct: 50, price: '', loc: 'Ranjhi', img: '' });
    toast('Listing published'); log('box', `New listing: ${it.title} — ${it.loc} (${inr(it.price)})`);
  };
  const confirm = () => {
    if (pay === 'wallet' && !spend(buy.price)) return toast('Not enough wallet credits. Choose Cash.', 'err');
    const code = otp(); setPass({ code, item: buy });
    set({ items: s.items.map(i => i.id === buy.id ? { ...i, reserved: code } : i), stats: { ...s.stats, items: s.stats.items + 1 } });
    log('box', `${buy.title} reserved with Pickup OTP in ${buy.loc}`); setBuy(null);
  };
  return (
    <div className="page">
      <WsHeader icon={PackageOpen} tone="org" title="Unfinished Goods Market" sub="Half-built, surplus and unassembled goods, bought and picked up within your mohalla.">
        <button className="btn primary" onClick={() => setDrawer(true)}><Plus size={16} strokeWidth={1.5} /> List Unfinished Item</button>
      </WsHeader>
      <div className="grid g4">
        {list.map(i => (
          <div key={i.id} className="card hov item">
            {i.img ? <img src={i.img} alt={i.title} className="art" /> : <Art kind={i.art} />}
            <div className="item-b">
              <div className="between"><Pill tone="blue">{i.pct}% complete</Pill><span className="muted small"><MapPin size={12} strokeWidth={1.5} /> {i.loc}</span></div>
              <h4>{i.title}</h4>
              <div className="bar"><i style={{ width: i.pct + '%' }} /></div>
              <div className="between"><b className="price num">{inr(i.price)}</b><span className="muted small">by {i.seller}</span></div>
              {i.reserved ? <div className="reserved"><CheckCircle2 size={16} strokeWidth={1.5} /> Reserved • OTP <b className="num">{i.reserved}</b></div>
                : <button className="btn primary full" onClick={() => setBuy(i)}>Buy / Reserve with Pickup OTP</button>}
            </div>
          </div>
        ))}
        {!list.length && <div className="empty card">No listings in {s.locality} yet. Be the first to list one.</div>}
      </div>
      {drawer && <Drawer title="List Unfinished Item" onClose={() => setDrawer(false)}>
        <label>Item title</label><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="e.g. Half-built bookshelf" />
        <label>Photo</label>
        <label className="upload">{f.img ? <img src={f.img} alt="preview" /> : <><Upload size={20} strokeWidth={1.5} /><span>Upload image</span></>}<input type="file" accept="image/*" hidden onChange={onImg} /></label>
        <label>Completion: <b className="num">{f.pct}%</b></label><input type="range" min="10" max="90" step="5" value={f.pct} onChange={e => setF({ ...f, pct: +e.target.value })} />
        <label>Asking price (₹)</label><input inputMode="numeric" className="num" value={f.price} onChange={e => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} placeholder="500" />
        <label>Locality</label><select value={f.loc} onChange={e => setF({ ...f, loc: e.target.value })}>{LOCALITIES.slice(1).map(l => <option key={l}>{l}</option>)}</select>
        <button className="btn primary full mt" onClick={add}>Publish Listing</button>
      </Drawer>}
      {buy && <Modal title="Reserve with Pickup OTP" onClose={() => setBuy(null)}>
        <h4>{buy.title}</h4><p className="muted">{buy.loc} • Seller: {buy.seller}</p>
        <div className="pay">
          <button className={'pay-o' + (pay === 'wallet' ? ' on' : '')} onClick={() => setPay('wallet')}><Wallet size={18} strokeWidth={1.5} /> Wallet Credits <span className="num muted small">Bal {inr(wallet)}</span></button>
          <button className={'pay-o' + (pay === 'cash' ? ' on' : '')} onClick={() => setPay('cash')}><Building2 size={18} strokeWidth={1.5} /> Cash on Pickup</button>
        </div>
        <div className="between total"><span>Total</span><b className="num">{inr(buy.price)}</b></div>
        <button className="btn primary full" onClick={confirm}>Confirm & Generate Pickup Pass</button>
      </Modal>}
      {pass && <Modal title="Pickup Pass Ready" onClose={() => setPass(null)}>
        <OtpPass code={pass.code} label="Pickup OTP" sub={`${pass.item.title} • ${pass.item.loc}`} />
        <p className="muted small mt">Share this OTP with the seller only at handover.</p>
      </Modal>}
    </div>
  );
}

/* ---------------- 2. Direct Services ---------------- */
function Services() {
  const { s, toast, log, set } = useApp();
  const [trade, setTrade] = useState('All'); const [call, setCall] = useState(null); const [book, setBook] = useState(null);
  const trades = ['All', 'Electrician', 'Plumber', 'AC Tech', 'Carpenter', 'Bike Mechanic'];
  const list = TECHS.filter(x => (trade === 'All' || x.trade === trade) && (s.locality === 'All Jabalpur' || x.loc === s.locality));
  const doBook = (x) => { const code = otp(); setBook({ x, code }); set({ stats: { ...s.stats, jobs: s.stats.jobs + 1 } }); log('wrench', `${x.name} booked (${x.trade}) in ${x.loc}`); toast('Arrival OTP generated'); };
  return (
    <div className="page">
      <WsHeader icon={Wrench} tone="blue" title="Direct Local Services" sub="Verified Jabalpur technicians with published rate cards. You pay the worker, not an app.">
        <Pill tone="teal"><BadgePercent size={14} strokeWidth={1.5} /> 0% Middleman Commission</Pill>
      </WsHeader>
      <div className="filters">
        <Filter size={16} strokeWidth={1.5} className="muted" />
        {trades.map(x => <button key={x} className={'chip' + (trade === x ? ' on' : '')} onClick={() => setTrade(x)}>{x}</button>)}
        <span className="muted small">Locality: {s.locality}</span>
      </div>
      <div className="grid g3">
        {list.map(x => (
          <div key={x.id} className="card hov tech">
            <div className="between">
              <div className="row"><div className="av lg">{x.name.split(' ').map(a => a[0]).join('')}</div><div><b>{x.name}</b><div className="muted small">{x.trade} • {x.loc}</div></div></div>
              <span className={'avail' + (x.live ? ' on' : '')}><span className="dot" />{x.live ? 'Available' : 'Busy'}</span>
            </div>
            <table className="rates"><tbody>{x.rates.map(([k, v]) => <tr key={k}><td>{k}</td><td className="num">{inr(v)}</td></tr>)}</tbody></table>
            <div className="between muted small"><span><Star size={13} strokeWidth={1.5} /> Trust <b className="num">{x.trust}%</b></span><span className="num">{x.jobs} jobs</span></div>
            <div className="row2">
              <button className="btn ghost" onClick={() => setCall(x)}><Phone size={15} strokeWidth={1.5} /> Direct Call</button>
              <button className="btn primary" onClick={() => doBook(x)}>Book Arrival OTP</button>
            </div>
          </div>
        ))}
        {!list.length && <div className="empty card">No {trade} listed in {s.locality} yet. Try All Jabalpur.</div>}
      </div>
      {call && <Modal title="Direct Call" onClose={() => setCall(null)}>
        <div className="center"><div className="av xl">{call.name.split(' ').map(a => a[0]).join('')}</div><h3>{call.name}</h3><p className="muted">{call.trade} • {call.loc}</p>
          <p className="phone num">{call.phone}</p><p className="muted small">Number masked in demo. No commission is added to the rate card.</p>
          <a className="btn primary full" href="tel:+910000000000"><Phone size={16} strokeWidth={1.5} /> Call Now</a></div>
      </Modal>}
      {book && <Modal title="Arrival OTP" onClose={() => setBook(null)}>
        <OtpPass code={book.code} label="Give this to the technician on arrival" sub={`${book.x.name} • Visit ${inr(book.x.rates[0][1])}`} />
      </Modal>}
    </div>
  );
}

/* ---------------- 3. Kaarigar Bounty ---------------- */
function Bounty() {
  const { s, set, toast, log } = useApp();
  const [post, setPost] = useState(false); const [view, setView] = useState(null); const [f, setF] = useState({ title: '', desc: '', max: '', img: '', loc: 'Ranjhi' });
  const onImg = (e) => { const file = e.target.files?.[0]; if (!file) return; const r = new FileReader(); r.onload = () => setF(x => ({ ...x, img: r.result })); r.readAsDataURL(file); };
  const add = () => {
    if (!f.title || !f.max) return toast('Add a title and budget', 'err');
    const max = +f.max;
    const b = { id: 'b' + Date.now(), ...f, max, status: 'open', quotes: [
      { by: 'Rajesh Vishwakarma', amt: Math.round(max * 0.72), eta: 'Today 7 PM', trust: 99 },
      { by: 'Mohan Rajak', amt: Math.round(max * 0.86), eta: 'Tomorrow 10 AM', trust: 97 },
      { by: 'Anil Patel', amt: Math.round(max * 0.8), eta: 'Tomorrow 1 PM', trust: 93 }] };
    set({ bounties: [b, ...s.bounties] }); setPost(false); setF({ title: '', desc: '', max: '', img: '', loc: 'Ranjhi' }); toast('Bounty posted. 3 quotes received.'); log('wrench', `Repair bounty posted: ${b.title} (max ${inr(max)})`);
  };
  const accept = (b, q) => {
    const code = otp();
    set({ bounties: s.bounties.map(x => x.id === b.id ? { ...x, status: 'accepted', accepted: { ...q, code } } : x), stats: { ...s.stats, jobs: s.stats.jobs + 1 } });
    setView({ ...b, status: 'accepted', accepted: { ...q, code } }); log('wrench', `${q.by} accepted for ${b.title} at ${inr(q.amt)}`); toast('Bid accepted');
  };
  return (
    <div className="page">
      <WsHeader icon={Hammer} tone="org" title="Kaarigar Repair Bounty" sub="Post a broken or unfinished item with a max budget. Local kaarigars send fixed bids.">
        <button className="btn primary" onClick={() => setPost(true)}><Plus size={16} strokeWidth={1.5} /> Post Repair Bounty</button>
      </WsHeader>
      <div className="grid g2">
        {s.bounties.map(b => (
          <div key={b.id} className="card hov bounty">
            {b.img && <img src={b.img} alt="" className="b-img" />}
            <div className="grow">
              <div className="between"><h4>{b.title}</h4>{b.status === 'open' ? <Pill tone="org">Open</Pill> : <Pill tone="teal">Accepted</Pill>}</div>
              <p className="muted small">{b.desc}</p>
              <div className="between"><span className="muted small"><MapPin size={12} strokeWidth={1.5} /> {b.loc} • Max <b className="num">{inr(b.max)}</b></span><span className="small num">{b.quotes.length} quotes</span></div>
              <button className="btn ghost full mt" onClick={() => setView(b)}>View Worker Quotes <ArrowRight size={15} strokeWidth={1.5} /></button>
            </div>
          </div>
        ))}
      </div>
      {post && <Modal title="Post Repair Bounty" onClose={() => setPost(false)}>
        <label>What needs fixing?</label><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="e.g. Ceiling fan wobbling" />
        <label>Problem description</label><textarea rows="3" value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} />
        <label>Photo</label><label className="upload">{f.img ? <img src={f.img} alt="preview" /> : <><Upload size={20} strokeWidth={1.5} /><span>Upload image</span></>}<input type="file" accept="image/*" hidden onChange={onImg} /></label>
        <div className="row2"><div><label>Max budget (₹)</label><input className="num" inputMode="numeric" value={f.max} onChange={e => setF({ ...f, max: e.target.value.replace(/\D/g, '') })} /></div>
          <div><label>Locality</label><select value={f.loc} onChange={e => setF({ ...f, loc: e.target.value })}>{LOCALITIES.slice(1).map(l => <option key={l}>{l}</option>)}</select></div></div>
        <button className="btn primary full mt" onClick={add}>Post Bounty</button>
      </Modal>}
      {view && <Drawer title="Worker Quotes" onClose={() => setView(null)}>
        <h4>{view.title}</h4><p className="muted small">{view.loc} • Max {inr(view.max)}</p>
        {view.status === 'accepted' ? <><OtpPass code={view.accepted.code} label="Job Start OTP" sub={`${view.accepted.by} • ${inr(view.accepted.amt)} • ${view.accepted.eta}`} /></>
          : view.quotes.map((q, i) => (
            <div key={i} className="quote">
              <div><b>{q.by}</b><div className="muted small">{q.eta} • Trust <span className="num">{q.trust}%</span></div></div>
              <div className="right"><b className="num price">{inr(q.amt)}</b><button className="btn primary sm" onClick={() => accept(view, q)}>Accept Bid</button></div>
            </div>))}
      </Drawer>}
    </div>
  );
}

/* ---------------- 4. Home Makers ---------------- */
function Makers() {
  const { s, spend, toast, log, wallet } = useApp();
  const [cat, setCat] = useState('Tailoring'); const [order, setOrder] = useState(null); const [done, setDone] = useState(null);
  const list = MAKERS.filter(m => m.cat === cat);
  const place = () => {
    if (!spend(order.price)) return toast('Not enough wallet credits', 'err');
    setDone({ ...order, code: otp() }); log('user', `Direct order: ${order.item} from ${order.name}`); setOrder(null);
  };
  return (
    <div className="page">
      <WsHeader icon={Scissors} tone="teal" title="Home Makers & Crafts" sub="Zero-commission micro-enterprises run from Jabalpur homes. Price set by the maker.">
        <Pill tone="teal"><ShieldCheck size={14} strokeWidth={1.5} /> Mohalla Verified</Pill>
      </WsHeader>
      <div className="tabs">{MAKER_CATS.map(([k, l]) => <button key={k} className={'tab' + (cat === k ? ' on' : '')} onClick={() => setCat(k)}>{l}</button>)}</div>
      <div className="grid g3">
        {list.map(m => (
          <div key={m.id} className="card hov">
            <div className="row"><div className="av lg teal-bg">{m.name.split(' ').map(a => a[0]).slice(0, 2).join('')}</div><div><b>{m.name}</b><div className="muted small">{m.loc} • Trust <span className="num">{m.trust}%</span></div></div></div>
            <h4 className="mt">{m.item}</h4>
            <div className="between"><b className="price num">{inr(m.price)}</b><span className="muted small"><Clock size={13} strokeWidth={1.5} /> <span className="num">{m.tat}</span></span></div>
            <button className="btn primary full mt" onClick={() => setOrder(m)}>Order Direct</button>
          </div>
        ))}
      </div>
      {order && <Modal title="Confirm Direct Order" onClose={() => setOrder(null)}>
        <h4>{order.item}</h4><p className="muted">{order.name} • {order.loc} • Ready in {order.tat}</p>
        <div className="between total"><span>Pay from wallet (bal <span className="num">{inr(wallet)}</span>)</span><b className="num">{inr(order.price)}</b></div>
        <p className="muted small">100% goes to the maker. 0% platform fee.</p>
        <button className="btn primary full" onClick={place}>Confirm Order</button>
      </Modal>}
      {done && <Modal title="Order Confirmed" onClose={() => setDone(null)}><OtpPass code={done.code} label="Delivery OTP" sub={`${done.item} • ${done.name}`} /></Modal>}
    </div>
  );
}

/* ---------------- 5. Scrap-to-Credit ---------------- */
function Scrap() {
  const { s, set, earn, log, toast } = useApp();
  const [q, setQ] = useState({ news: 0, iron: 0, copper: 0, ewaste: 0 }); const [done, setDone] = useState(null);
  const base = SCRAP.reduce((a, x) => a + x.rate * q[x.id], 0); const bonus = Math.round(base * 0.1); const total = base + bonus;
  const step = (id, d, unit) => setQ(v => ({ ...v, [id]: Math.max(0, +(v[id] + d * (unit === 'kg' && id === 'copper' ? 0.5 : 1)).toFixed(1)) }));
  const book = () => {
    if (!total) return toast('Add some weight first', 'err');
    const code = otp(); earn(total); const kg = q.news + q.iron + q.copper;
    set({ stats: { ...s.stats, scrapKg: Math.round(s.stats.scrapKg + kg) } });
    setDone({ code, total }); setQ({ news: 0, iron: 0, copper: 0, ewaste: 0 }); log('scrap', `Doorstep scrap pickup booked: ${inr(total)} credited`);
  };
  return (
    <div className="page">
      <WsHeader icon={Recycle} tone="teal" title="Scrap-to-Credit Board" sub="Transparent kabadi and e-waste rates. Payout lands in your wallet instantly.">
        <Pill tone="org"><Sparkles size={14} strokeWidth={1.5} /> +10% Bonus on Wallet Credit</Pill>
      </WsHeader>
      <div className="split">
        <div className="card">
          <div className="card-h"><h3><span className="dot" /> Jabalpur Daily Mandi Scrap Rates</h3><span className="muted small num">{new Date().toLocaleDateString('en-IN')}</span></div>
          {SCRAP.map(x => (
            <div key={x.id} className="scrap-row">
              <div><b>{x.name}</b><div className="muted small num">{inr(x.rate)} / {x.unit}</div></div>
              <div className="stepper">
                <button onClick={() => step(x.id, -1, x.unit)} aria-label="less"><Minus size={16} strokeWidth={1.5} /></button>
                <span className="num">{q[x.id]} {x.unit}</span>
                <button onClick={() => step(x.id, 1, x.unit)} aria-label="more"><Plus size={16} strokeWidth={1.5} /></button>
              </div>
              <b className="num sub">{inr(Math.round(x.rate * q[x.id]))}</b>
            </div>
          ))}
          <p className="muted small mt">Rates are sample demo values, not live mandi prices.</p>
        </div>
        <div className="card payout">
          <h3>Instant Payout</h3>
          <div className="between"><span className="muted">Scrap value</span><span className="num">{inr(Math.round(base))}</span></div>
          <div className="between"><span className="muted">+10% wallet bonus</span><span className="num teal">+{inr(bonus)}</span></div>
          <div className="between total"><span>You receive</span><b className="num big">{inr(Math.round(total))}</b></div>
          <button className="btn primary full" onClick={book}><Truck size={16} strokeWidth={1.5} /> Book Doorstep Collector</button>
          {done && <div className="mt"><OtpPass code={done.code} label="Doorstep Collector OTP" sub={`${inr(Math.round(done.total))} added to wallet`} /></div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 6. RaahiBhoj Corridor ---------------- */
function RouteMap({ dest, bio }) {
  const el = useRef(null); const map = useRef(null); const layer = useRef(null);
  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { scrollWheelZoom: false }).setView([23.16, 79.95], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 18 }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => { map.current?.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    if (!map.current) return; const g = layer.current; g.clearLayers();
    const pin = (ll, color, label) => L.circleMarker(ll, { radius: 9, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 }).bindTooltip(label).addTo(g);
    pin(ORIGIN.ll, '#EA580C', ORIGIN.name);
    const targets = bio ? [BIOCNG] : DESTS;
    targets.forEach(d => pin(d.ll, bio ? '#0D9488' : (d.id === dest ? '#2563EB' : '#94A3B8'), d.name));
    const to = bio ? BIOCNG : DESTS.find(d => d.id === dest);
    L.polyline([ORIGIN.ll, to.ll], { color: bio ? '#0D9488' : '#2563EB', weight: 4, dashArray: '8 8' }).addTo(g);
    map.current.fitBounds(L.latLngBounds([ORIGIN.ll, ...targets.map(d => d.ll)]).pad(0.25));
  }, [dest, bio]);
  return <div ref={el} className="map" />;
}

function Raahi() {
  const { s, set, user, log, toast } = useApp();
  const [dest, setDest] = useState('jn'); const [code, setCode] = useState(''); const [cert, setCert] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, []);
  const temp = TEMPS.find(x => x.id === s.temp);
  const r = s.rescue;
  const totalMin = r ? Math.round(r.base * temp.f) : 0;
  const leftSec = r ? Math.max(0, Math.round(totalMin * 60 - (Date.now() - r.start) / 1000 * 60)) : 0; // demo: 1 real sec = 1 min
  const leftMin = Math.floor(leftSec / 60);
  const bio = r && leftMin < 30;
  const d = DESTS.find(x => x.id === dest);
  const startPreset = (p) => { set({ rescue: { ...p, seal: 'TS-' + Math.random().toString(36).slice(2, 8).toUpperCase(), otp: otp(), start: Date.now(), verified: false } }); log('food', `${p.qty} meals listed by ${p.host} (tamper-sealed)`); toast('Batch sealed and listed'); };
  const verify = () => {
    if (code !== r.otp) return toast('Shelter OTP does not match', 'err');
    set({ rescue: { ...r, verified: true, to: bio ? BIOCNG.name : d.name, bio }, stats: { ...s.stats, meals: s.stats.meals + (bio ? 0 : r.qty) } });
    log('food', bio ? `${r.qty} portions rerouted to Bio-CNG` : `${r.qty} meals delivered to ${d.name}`); setCode('');
  };
  const fmt = (sec) => `${String(Math.floor(sec / 3600)).padStart(2, '0')}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  return (
    <div className="page">
      <WsHeader icon={Soup} tone="blue" title="RaahiBhoj Food Corridor" sub="Midnight surplus rescue from Civil Lines banquets to shelters, with zero extra manpower.">
        <div className="seg">{TEMPS.map(x => <button key={x.id} className={s.temp === x.id ? 'on' : ''} onClick={() => set({ temp: x.id })}><Thermometer size={14} strokeWidth={1.5} /> {x.label}</button>)}</div>
      </WsHeader>
      <div className="split">
        <div className="col-stack">
          <div className="card">
            <h3>1. Catering presets</h3>
            <div className="presets">{PRESETS.map(p => <button key={p.id} className="preset hov" onClick={() => startPreset(p)}><b>{p.name}</b><span className="muted small"><span className="num">{p.qty}</span> plates • {p.host}</span><span className="small">Safe window at {temp.label}: <b className="num">{Math.round(p.base * temp.f)} min</b></span></button>)}</div>
            <p className="muted small mt">Safe-edibility windows are prototype estimates, not FSSAI limits. Demo clock: 1 second = 1 minute.</p>
          </div>
          {r && <div className={'card rescue' + (bio ? ' bio' : '')}>
            <div className="between"><h3>2. Active batch</h3><Pill tone={bio ? 'teal' : 'blue'}>{r.seal}</Pill></div>
            <p><b>{r.name}</b> <span className="muted">• {r.qty} plates • {r.host}</span></p>
            <div className="timer"><Clock size={18} strokeWidth={1.5} /><span className="num">{fmt(leftSec)}</span><span className="muted small">safe-edibility left</span></div>
            {bio ? <div className="alert teal-a"><Leaf size={16} strokeWidth={1.5} /> Under 30 min: auto-converted to <b>Gaushala / JMC Bio-CNG Reroute</b></div>
              : <><label>Destination shelter</label><div className="dest">{DESTS.map(x => <button key={x.id} className={'chip' + (dest === x.id ? ' on' : '')} onClick={() => setDest(x.id)}>{x.name} <span className="num muted">{x.km} km</span></button>)}</div></>}
            {!r.verified ? <>
              <label>Shelter OTP verification</label>
              <p className="muted small">Shelter receives OTP <b className="num">{r.otp}</b> on handover (shown for demo).</p>
              <div className="row2"><input className="otp-in num" maxLength={4} inputMode="numeric" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder="••••" /><button className="btn primary" onClick={verify}>Verify Handover</button></div>
            </> : <div className="alert ok"><CheckCircle2 size={16} strokeWidth={1.5} /> Verified at {r.to}. <button className="btn dark sm" onClick={() => setCert(true)}><Printer size={14} strokeWidth={1.5} /> Zero-Waste Certificate</button></div>}
          </div>}
        </div>
        <div className="card map-card">
          <div className="card-h"><h3><MapPin size={16} strokeWidth={1.5} /> Jabalpur Route View</h3><span className="muted small">{bio ? BIOCNG.name : `Civil Lines → ${d.name}`}</span></div>
          <RouteMap dest={dest} bio={!!bio} />
          <div className="legend small"><span><i style={{ background: '#EA580C' }} />Host</span><span><i style={{ background: '#2563EB' }} />Selected shelter</span><span><i style={{ background: '#0D9488' }} />Bio-CNG</span></div>
        </div>
      </div>
      {cert && r && <Modal title="Host Zero-Waste Certificate" onClose={() => setCert(false)} wide>
        <div className="cert" id="cert">
          <Emblem /><span className="muted small">Mahakaushal.io • RaahiBhoj Corridor</span>
          <h2>Zero-Waste Certificate</h2>
          <p>This certifies that <b>{r.host}</b> rescued <b className="num">{r.qty}</b> plates of <b>{r.name}</b>, delivered to <b>{r.to}</b>.</p>
          <div className="cert-meta num"><span>Seal {r.seal}</span><span>OTP verified</span><span>{new Date().toLocaleString('en-IN')}</span></div>
          <p className="muted small">Demo certificate generated by a prototype. Not an official document.</p>
        </div>
        <button className="btn primary full mt no-print" onClick={() => window.print()}><Printer size={16} strokeWidth={1.5} /> Print Certificate</button>
      </Modal>}
    </div>
  );
}

/* ---------------- App ---------------- */
const PAGES = { home: Home, goods: Goods, services: Services, bounty: Bounty, makers: Makers, scrap: Scrap, raahi: Raahi };
const PULSE = [
  ['scrap', 'Doorstep pickup: 4 kg iron collected in Ranjhi'], ['food', '36 meals rescued Civil Lines → NSCB Medical College'],
  ['wrench', 'Imran K. completed a tap fix in Garha (₹129)'], ['box', 'Kajaria tiles reserved in Vijay Nagar'],
  ['user', 'Sunita P. received a pico/fall order'], ['scrap', 'E-waste: 2 laptops collected in Sadar'],
  ['wrench', 'Bounty posted: Cooler motor rewinding in Garha']
];

function App() {
  const [s, setS] = useState(load);
  const [route, setRoute] = useState(() => (location.hash.replace('#/', '') in PAGES ? location.hash.replace('#/', '') : 'home'));
  const [login, setLogin] = useState(false); const [toasts, setToasts] = useState([]); const [pulse, setPulse] = useState(false);
  const set = (p) => setS(x => ({ ...x, ...(typeof p === 'function' ? p(x) : p) }));
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  useEffect(() => { const h = () => { const r = location.hash.replace('#/', ''); if (r in PAGES) setRoute(r); }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  const go = (r) => { location.hash = '/' + r; setRoute(r); window.scrollTo({ top: 0 }); };
  const toast = (msg, tone = 'ok') => { const id = Math.random(); setToasts(x => [...x, { id, msg, tone }]); setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 2800); };
  const log = (icon, text) => setS(x => ({ ...x, activity: [{ t: nowT(), icon, text }, ...x.activity].slice(0, 30) }));
  const user = PROFILES.find(p => p.id === s.profile);
  const wallet = s.wallets[s.profile];
  const spend = (n) => { if (wallet < n) return false; setS(x => ({ ...x, wallets: { ...x.wallets, [x.profile]: x.wallets[x.profile] - n } })); toast(`${inr(n)} paid from wallet`); return true; };
  const earn = (n) => { setS(x => ({ ...x, wallets: { ...x.wallets, [x.profile]: x.wallets[x.profile] + Math.round(n) } })); toast(`${inr(Math.round(n))} credited to wallet`); };
  const reset = () => { localStorage.removeItem(KEY); setS(SEED()); go('home'); toast('Demo reset'); };
  useEffect(() => {
    if (!pulse) return; let i = 0;
    const id = setInterval(() => {
      const [icon, text] = PULSE[i++ % PULSE.length]; log(icon, text);
      setS(x => ({ ...x, stats: { meals: x.stats.meals + 6, scrapKg: x.stats.scrapKg + 3, jobs: x.stats.jobs + 1, items: x.stats.items + (i % 3 === 0 ? 1 : 0) } }));
    }, 1800);
    return () => clearInterval(id);
  }, [pulse]);
  const t = T[s.lang];
  const Page = PAGES[route];
  const ctx = { s, set, t, user, wallet, spend, earn, toast, log, setLogin, reset, pulse, setPulse };
  return (
    <Ctx.Provider value={ctx}>
      <div className={'shell' + (s.collapsed ? ' col' : '')}>
        <Sidebar route={route} go={go} />
        <main>
          <Topbar route={route} />
          <div key={route} className="enter"><Page go={go} /></div>
          <footer className="muted small">{t.sample}. Profiles, rates and counts are fictional. Data stays in this browser.</footer>
        </main>
      </div>
      {login && <LoginModal />}
      <div className="toasts">{toasts.map(x => <div key={x.id} className={'toast ' + x.tone}>{x.tone === 'err' ? <X size={16} strokeWidth={1.5} /> : <CheckCircle2 size={16} strokeWidth={1.5} />} {x.msg}</div>)}</div>
    </Ctx.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
