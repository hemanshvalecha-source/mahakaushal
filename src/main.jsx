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
const LOCALITIES = ['All Jabalpur', 'O.F. Khamaria', 'Ranjhi', 'Civil Lines', 'Garha', 'Vijay Nagar', 'Sadar'];
const WARDS = [...LOCALITIES.slice(1), 'Bhedaghat'];

const ITEMS = [
  { id: 'i1', title: '65% Finished Teakwood Study Desk', loc: 'Ranjhi', price: 850, pct: 65, art: 'desk', seller: 'Vikas S.' },
  { id: 'i2', title: '14 Unused Kajaria Floor Tiles', loc: 'Vijay Nagar', price: 600, pct: 90, art: 'tiles', seller: 'Meena K.' },
  { id: 'i3', title: 'Unassembled IIITDM Robotics Kit', loc: 'Dumna Road', price: 950, pct: 20, art: 'robot', seller: 'Student Club' },
  { id: 'i4', title: 'Unfinished Bhedaghat Marble Lamp Base', loc: 'Garha', price: 450, pct: 55, art: 'lamp', seller: 'Ramesh N.' },
  { id: 'i5', title: 'Half-Built Sheesham Bookshelf', loc: 'O.F. Khamaria', price: 700, pct: 70, art: 'desk', seller: 'Suresh Y.' },
  { id: 'i6', title: '3 Unused Havells Ceiling Fan Kits', loc: 'Sadar', price: 1100, pct: 85, art: 'robot', seller: 'Ali Traders' }
];
const TECHS = [
  { id: 't1', name: 'Rajesh Vishwakarma', trade: 'Electrician', loc: 'Sadar', trust: 99, jobs: 142, phone: '+91 98XXX 41021', rates: [['Visit', 99], ['Fan Repair', 149], ['Switchboard', 199]], live: true },
  { id: 't2', name: 'Imran Khan', trade: 'Plumber', loc: 'Garha', trust: 96, jobs: 88, phone: '+91 97XXX 22310', rates: [['Visit', 99], ['Tap Fix', 129], ['Pipe Leak', 249]], live: true },
  { id: 't3', name: 'Deepak Sahu', trade: 'AC Tech', loc: 'Civil Lines', trust: 95, jobs: 210, phone: '+91 99XXX 77012', rates: [['Visit', 149], ['Gas Refill', 1499], ['Service', 499]], live: false },
  { id: 't4', name: 'Mohan Rajak', trade: 'Carpenter', loc: 'Ranjhi', trust: 97, jobs: 64, phone: '+91 96XXX 10984', rates: [['Visit', 99], ['Hinge Fix', 149], ['Polish /sqft', 35]], live: true },
  { id: 't5', name: 'Salim Ansari', trade: 'Bike Mechanic', loc: 'Vijay Nagar', trust: 94, jobs: 301, phone: '+91 95XXX 66120', rates: [['Puncture', 60], ['General Service', 349], ['Chain Set', 599]], live: true },
  { id: 't7', name: 'Vinod Kushwaha', trade: 'Plumber', loc: 'O.F. Khamaria', trust: 97, jobs: 121, phone: '+91 93XXX 55210', rates: [['Visit', 99], ['Tap Fix', 119], ['Tank Clean', 399]], live: true },
  { id: 't8', name: 'Ravi Thakur', trade: 'Electrician', loc: 'O.F. Khamaria', trust: 96, jobs: 98, phone: '+91 92XXX 44871', rates: [['Visit', 99], ['Fan Repair', 139], ['Inverter Check', 249]], live: true },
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

const mrp = (p) => Math.round(p / 0.4 / 10) * 10;
const drishti = (title = '', pct = 50) => {
  const t = title.toLowerCase();
  const [cat, base] = /desk|table|shelf|almirah|chair|bed|wood/.test(t) ? ['Furniture', 2400] : /tile|marble|stone|granite/.test(t) ? ['Building material', 1500]
    : /kit|robot|arduino|laptop|fan|electr/.test(t) ? ['Electronics kit', 2400] : /lamp|craft|art/.test(t) ? ['Craft / decor', 1200] : ['General goods', 1800];
  const m = Math.round(base * (0.6 + pct / 100) / 10) * 10;
  return { cat, mrp: m, price: Math.round(m * 0.4 / 10) * 10 };
};
const PHOTO = (f, w = 1400) => `https://commons.wikimedia.org/wiki/Special:FilePath/${f}?width=${w}`;
const PHOTOS = {
  hero: { f: 'Bhedaghat_Marble_Rocks.jpg', cap: 'Marble Rocks, Bhedaghat. About 20 km from Civil Lines.', by: 'Sandyadav080, CC BY-SA 3.0' },
  white: { f: 'White_Marble_Rocks_at_Bhedaghat.jpg', cap: 'The same marble the Bhedaghat artisans carve.', by: 'Sandyadav080, CC BY-SA 3.0' },
  city: { f: 'Bhedaghat_Jabalpur_Madhya_Pradesh.jpg', cap: 'Bhedaghat, Jabalpur.', by: 'Channabasava123, CC BY-SA 4.0' }
};
function Photo({ k, className, fallback = 'lamp', caption = true }) {
  const [bad, setBad] = useState(false); const p = PHOTOS[k];
  return (
    <figure className={'photo ' + (className || '')}>
      {bad ? <Art kind={fallback} /> : <img src={PHOTO(p.f)} alt={p.cap} loading="lazy" onError={() => setBad(true)} />}
      {caption && <figcaption>{p.cap} Photo: {p.by}, via <a href={'https://commons.wikimedia.org/wiki/File:' + p.f} target="_blank" rel="noreferrer">Wikimedia Commons</a></figcaption>}
    </figure>
  );
}
const Mark = ({ children }) => <span className="mark">{children}<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden><path d="M2 8 C 40 3, 90 10, 130 5 S 190 6, 198 4" /></svg></span>;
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
  stats: { meals: 142, scrapKg: 340, jobs: 612, items: 148, saved: 48200 },
  chat: [], mem: { viewed: [], reserved: [], scrap: null },
  rescue: null
});
const KEY = 'mahakaushal.state.v2';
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
const WsHeader = ({ icon: I, title, sub, tone, note, children }) => (
  <div className="ws-h">
    <div className="ws-t"><div><span className={'ws-kick ' + tone}><I size={15} strokeWidth={1.5} /> {note}</span><h1>{title}</h1><p className="muted">{sub}</p></div></div>
    <div className="ws-a">{children}</div>
  </div>
);

/* ---------------- Product SVG illustrations (multi-layer, no external images) ---------------- */
const GRID = (id, c) => (
  <defs>
    <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke={c} strokeWidth=".4" opacity=".35" /></pattern>
    <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor={c} stopOpacity=".12" /></linearGradient>
  </defs>
);
function Art({ kind, small }) {
  const pal = { desk: '#B45309', tiles: '#475569', robot: '#2563EB', lamp: '#64748B', custom: '#EA580C', crate: '#0D9488',
    Electrician: '#EA580C', Plumber: '#2563EB', 'AC Tech': '#0891B2', Carpenter: '#B45309', 'Bike Mechanic': '#475569',
    Tailoring: '#DB2777', Achaar: '#CA8A04', Torans: '#EA580C', 'Stone Art': '#64748B' };
  const c = pal[kind] || '#EA580C'; const id = 'a' + String(kind).replace(/\W/g, '');
  const S = { stroke: c, strokeWidth: 2, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' };
  const body = {
    desk: <g {...S}><path d="M40 50l60-16 60 16-60 16z" fill="#FDE68A" /><path d="M40 50v8l60 16 60-16v-8" /><path d="M48 60v34M100 74v34M152 60v34" /><path d="M112 70l32-8v22l-32 8z" strokeDasharray="4 3" fill="#FEF3C7" /><path d="M20 104h40M20 100v8M60 100v8" strokeWidth="1" /><text x="22" y="97" fontSize="7" fill={c} stroke="none">1200 mm</text></g>,
    tiles: <g>{[0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => <rect key={i + '' + j} x={38 + i * 25 + j * 6} y={28 + j * 25} width="22" height="22" rx="2" fill={(i + j) % 2 ? '#E2E8F0' : '#F8FAFC'} stroke={c} strokeWidth="1.5" />))}<path d="M40 104h130" stroke={c} strokeWidth="1" strokeDasharray="3 3" /></g>,
    robot: <g {...S}><rect x="55" y="28" width="90" height="62" rx="6" fill="#DBEAFE" /><rect x="70" y="40" width="30" height="20" rx="2" fill="#1E3A8A" stroke="none" /><path d="M70 75h60M110 40v20M120 40v20M130 40v20M85 60v15M100 60h30" strokeWidth="1.5" />{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={62 + i * 15} cy="34" r="2" fill={c} stroke="none" />)}<circle cx="138" cy="82" r="4" fill="#F97316" stroke="none" /><path d="M40 100h120" strokeWidth="1" /></g>,
    lamp: <g {...S}><ellipse cx="100" cy="98" rx="40" ry="8" fill="#F1F5F9" /><path d="M76 98l8-46h32l8 46" fill="#fff" /><path d="M84 52c4 10 28 10 32 0" /><path d="M86 70c8 6 20 6 28 0M82 84c10 6 26 6 36 0" strokeWidth="1" strokeDasharray="2 3" /><path d="M100 52V22" strokeDasharray="4 4" /><circle cx="100" cy="20" r="3" /></g>,
    crate: <g {...S}><path d="M50 50l50-18 50 18-50 18z" fill="#CCFBF1" /><path d="M50 50v40l50 18 50-18V50M100 68v40" fill="#F0FDFA" /><rect x="88" y="78" width="24" height="12" rx="2" fill="#0D9488" stroke="none" /><text x="91" y="87" fontSize="7" fill="#fff" stroke="none">SEAL</text><path d="M62 62v26M138 62v26" strokeWidth="1" /></g>,
    custom: <g {...S}><rect x="65" y="30" width="70" height="60" rx="8" fill="#FFF7ED" /><path d="M85 60h30M100 45v30" /></g>,
    Electrician: <g {...S}><rect x="70" y="26" width="60" height="70" rx="8" fill="#FFF7ED" /><path d="M104 38l-14 24h16l-12 24" strokeWidth="3" /><circle cx="78" cy="34" r="2" fill={c} /><circle cx="122" cy="34" r="2" fill={c} /></g>,
    Plumber: <g {...S}><path d="M40 50h60a14 14 0 0 1 14 14v30" strokeWidth="8" stroke="#BFDBFE" /><path d="M40 50h60a14 14 0 0 1 14 14v30" /><rect x="104" y="92" width="20" height="8" rx="2" fill="#DBEAFE" /><path d="M114 104q-4 8 0 10q4-2 0-10" fill="#93C5FD" /><circle cx="70" cy="50" r="8" fill="#fff" /></g>,
    'AC Tech': <g {...S}><rect x="45" y="34" width="110" height="36" rx="6" fill="#ECFEFF" /><path d="M55 60h90M60 82q10 6 0 14M100 82q10 6 0 14M140 82q10 6 0 14" /><circle cx="140" cy="45" r="2" fill="#10B981" stroke="none" /></g>,
    Carpenter: <g {...S}><path d="M40 90l70-50 12 12-70 50z" fill="#FEF3C7" /><path d="M120 30l20 20-8 8-20-20z" fill="#fff" /><path d="M60 80l4 4M72 72l4 4M84 64l4 4" strokeWidth="1" /><path d="M40 104h120" strokeWidth="1" strokeDasharray="3 3" /></g>,
    'Bike Mechanic': <g {...S}><circle cx="65" cy="80" r="20" fill="#F1F5F9" /><circle cx="135" cy="80" r="20" fill="#F1F5F9" /><path d="M65 80l25-30h30l15 30M90 50l20 30h-45" /><circle cx="65" cy="80" r="3" fill={c} /><circle cx="135" cy="80" r="3" fill={c} /></g>,
    Tailoring: <g {...S}><path d="M60 30l20-6 20 10 20-10 20 6 10 26-16 6v44H66V62l-16-6z" fill="#FCE7F3" /><path d="M100 34v72" strokeDasharray="3 3" /><path d="M140 96l20-20" /><circle cx="162" cy="74" r="3" /></g>,
    Achaar: <g {...S}><rect x="70" y="40" width="60" height="62" rx="12" fill="#FEF9C3" /><rect x="74" y="28" width="52" height="14" rx="4" fill="#fff" /><rect x="82" y="60" width="36" height="22" rx="3" fill="#fff" /><path d="M88 71h24" /><circle cx="84" cy="94" r="3" fill="#F97316" stroke="none" /><circle cx="114" cy="92" r="3" fill="#16A34A" stroke="none" /></g>,
    Torans: <g {...S}><path d="M30 36h140" strokeWidth="3" />{[0, 1, 2, 3, 4, 5, 6].map(i => <g key={i}><path d={`M${40 + i * 20} 36v${14 + (i % 2) * 10}`} /><path d={`M${34 + i * 20} ${50 + (i % 2) * 10}l6 14 6-14z`} fill={i % 2 ? '#FDBA74' : '#86EFAC'} /></g>)}</g>,
    'Stone Art': <g {...S}><path d="M70 100h60l-6-14H76z" fill="#F1F5F9" /><path d="M84 86c-6-22 4-46 16-56 12 10 22 34 16 56z" fill="#fff" /><path d="M92 60c5 4 11 4 16 0M95 72c3 2 7 2 10 0" strokeWidth="1" /><circle cx="100" cy="46" r="4" /></g>
  }[kind] || null;
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio={small ? 'xMidYMid meet' : 'xMidYMid slice'} className={'art' + (small ? ' sm' : '')} aria-hidden>
      {GRID(id, c)}
      <rect width="200" height="120" fill="#FBF8F3" /><path d="M0 104h200" stroke="#E7DFD3" strokeWidth="1" />
      {body}
    </svg>
  );
}

/* Drishti AI scan: 1.5 s laser sweep over an uploaded photo, then an estimate */
function DrishtiScan({ img, onDone }) {
  const [done, setDone] = useState(false);
  useEffect(() => { setDone(false); const t = setTimeout(() => { setDone(true); onDone?.(); }, 1500); return () => clearTimeout(t); }, [img]);
  return (
    <div className="scan-wrap">
      <img src={img} alt="Uploaded preview" />
      {!done && <><div className="laser" /><div className="scan-tag"><Sparkles size={13} strokeWidth={1.5} /> Drishti AI scanning…</div></>}
      {done && <div className="scan-tag ok"><CheckCircle2 size={13} strokeWidth={1.5} /> Scan complete</div>}
    </div>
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
        <div className="brand-t"><b>Mahakaushal.io</b><span className="os-pill">Jabalpur, M.P.</span></div>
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

function Topbar({ route, go }) {
  const { s, set, t, user, wallet, setLogin, reset } = useApp();
  const cur = NAV.find(n => n.id === route);
  const [q, setQ] = useState(''); const [open, setOpen] = useState(false);
  const idx = useMemo(() => [
    ...s.items.map(i => ({ ws: 'goods', label: i.title, sub: `${i.loc} • ${inr(i.price)}` })),
    ...TECHS.map(x => ({ ws: 'services', label: x.name, sub: `${x.trade} • ${x.loc}` })),
    ...s.bounties.map(b => ({ ws: 'bounty', label: b.title, sub: `Bounty • Max ${inr(b.max)}` })),
    ...MAKERS.map(m => ({ ws: 'makers', label: m.item, sub: `${m.name} • ${inr(m.price)}` })),
    ...SCRAP.map(x => ({ ws: 'scrap', label: x.name, sub: `${inr(x.rate)} / ${x.unit}` })),
    ...PRESETS.map(p => ({ ws: 'raahi', label: p.name, sub: `${p.qty} plates • ${p.host}` })),
    ...NAV.map(n => ({ ws: n.id, label: T.en[n.k], sub: 'Workspace' }))
  ], [s.items, s.bounties]);
  const res = q.trim() ? idx.filter(r => (r.label + ' ' + r.sub).toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  return (
    <header className="top">
      <div className="crumb"><span className="muted">Mahakaushal</span><span className="muted">/</span><b>{t[cur.k]}</b></div>
      <div className="search">
        <Search size={15} strokeWidth={1.5} className="muted" />
        <input value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder="Search goods, workers, makers, scrap…" />
        {open && res.length > 0 && <div className="search-r">
          {res.map((r, i) => { const n = NAV.find(x => x.id === r.ws); const I = n.icon; return (
            <button key={i} onMouseDown={() => { go(r.ws); setQ(''); }}><I size={15} strokeWidth={1.5} /><span className="grow"><b>{r.label}</b><span className="muted small"> {r.sub}</span></span><span className="muted small">{t[n.k]}</span></button>); })}
        </div>}
        {open && q.trim() && !res.length && <div className="search-r"><p className="muted small" style={{ padding: 12 }}>No matches for "{q}"</p></div>}
      </div>
      <div className="top-r">
        <div className="ward"><MapPin size={14} strokeWidth={1.5} /><select value={s.locality} onChange={e => set({ locality: e.target.value })} aria-label="Jabalpur ward">{LOCALITIES.map(l => <option key={l}>{l}</option>)}</select></div>
        <button className="btn ghost sm" onClick={() => set({ lang: s.lang === 'en' ? 'hi' : 'en' })}><Languages size={15} strokeWidth={1.5} /> {s.lang === 'en' ? 'EN' : 'हिंदी'}</button>
        <span className="escrow num" title="Escrow wallet"><ShieldCheck size={14} strokeWidth={1.5} /> Escrow {inr(wallet)}</span>
        <button className="icon-btn" onClick={reset} title={t.reset} aria-label={t.reset}><RotateCcw size={16} strokeWidth={1.5} /></button>
        <button className="btn dark sm" onClick={() => setLogin(true)}><UserRound size={15} strokeWidth={1.5} /> Switch Role <Pill tone="teal">{user.trust}%</Pill></button>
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
          <p className="muted small mt">These four are made-up people for the demo.</p>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Screen 0: Home ---------------- */
const HERO = {
  aarav: { h: [<>Jabalpur ka saaman, </>, 'Jabalpur mein', <> hi kaam aaye.</>], p: 'Half-built furniture, a mistri with a fair rate card, raddi that actually pays. Everything here stays inside the city, between neighbours.', cta: [['goods', 'See what\'s on sale nearby'], ['scrap', 'Sell your raddi'], ['services', 'Call a mistri']] },
  rajesh: { h: [<>Rajesh ji, </>, 'three jobs', <> are waiting near Sadar.</>], p: 'Quote your own price. Whatever you quote is what you get, there is no app commission in between.', cta: [['bounty', 'See the repair jobs'], ['services', 'My rate card']] },
  sunita: { h: [<>Your silai, </>, 'your price', <>, your customers.</>], p: 'Vijay Nagar already knows your pico-fall. Now Ranjhi and Garha can order it too, and you keep every rupee.', cta: [['makers', 'Open my shop'], ['goods', 'Sell leftover cloth']] },
  royal: { h: [<>Tonight\'s extra dal makhani </>, 'can still feed', <> someone.</>], p: 'Seal the batch, pick a shelter, hand over with an OTP. You get a certificate, a shelter gets dinner.', cta: [['raahi', 'Start a food pickup'], ['scrap', 'Sell event scrap']] }
};
const LEADER = [
  { w: 'O.F. Khamaria', score: 92, kg: 1240, meals: 410 }, { w: 'Civil Lines', score: 88, kg: 980, meals: 620 },
  { w: 'Ranjhi', score: 85, kg: 1105, meals: 280 }, { w: 'Vijay Nagar', score: 81, kg: 860, meals: 245 },
  { w: 'Garha', score: 77, kg: 790, meals: 310 }, { w: 'Sadar', score: 72, kg: 640, meals: 190 }
];
function Home({ go }) {
  const { s, set, t, user } = useApp();
  const H = HERO[user.id];
  const kpis = [
    ['Saved by citizens', inr(s.stats.saved), Wallet, 'org'], ['Worker commission', '0%', BadgePercent, 'teal'],
    ['Waste diverted', s.stats.scrapKg.toLocaleString('en-IN') + ' kg', Recycle, 'teal'], ['Meals rescued', s.stats.meals.toLocaleString('en-IN'), Soup, 'blue']
  ];
  const cards = [
    { id: 'goods', icon: PackageOpen, n: s.items.length, unit: 'listings', d: 'Half-made furniture, leftover tiles, kits nobody assembled. Usually 60% cheaper than new.', tone: 'org', art: 'desk', cls: 'big' },
    { id: 'services', icon: Wrench, n: TECHS.filter(x => x.live).length, unit: 'available now', d: 'Electricians, plumbers, AC wale bhaiya. Rate card first, then the visit.', tone: 'blue', art: 'Electrician', cls: 'tall' },
    { id: 'bounty', icon: Hammer, n: s.bounties.filter(b => b.status === 'open').length, unit: 'waiting for a fix', d: 'Broken mixer? Post a photo, get fixed quotes by evening.', tone: 'org' },
    { id: 'makers', icon: Scissors, n: MAKERS.length, unit: 'home makers', d: 'Sunita didi ki silai, 24 ghante mein. And Kamla ben\'s aam ka achaar.', tone: 'teal' },
    { id: 'scrap', icon: Recycle, n: s.stats.scrapKg, unit: 'kg kept off the dump', d: 'Mandi rates, weighed at your door, plus 10% extra.', tone: 'teal' },
    { id: 'raahi', icon: Soup, n: s.stats.meals, unit: 'meals rescued', d: 'Leftover wedding food to shelters at night. What can\'t be eaten goes to the gaushala or Bio-CNG.', tone: 'blue', art: 'crate', cls: 'wide' }
  ];
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-txt">
          <span className="hand">{user.loc === 'Sadar Bazaar' ? 'Sadar' : user.loc} se, {user.name.split(' ')[0]} ke liye</span>
          <h1>{H.h[0]}<Mark>{H.h[1]}</Mark>{H.h[2]}</h1>
          <p>{H.p}</p>
          <div className="cta">{H.cta.map(([id, l], i) => <button key={id} className={'btn ' + (i ? 'ghost' : 'primary')} onClick={() => go(id)}>{l} {!i && <ArrowRight size={16} strokeWidth={1.5} />}</button>)}</div>
        </div>
        <Photo k="hero" className="hero-photo" />
      </section>
      <div className="ledger">
        {kpis.map(([k, v]) => <div key={k}><b className="num">{v}</b><span>{k}</span></div>)}
        <span className="hand ledger-note">sample numbers, for the demo</span>
      </div>
      <div className="how card">
        <b className="serif">How this works, in four lines</b>
        <ol><li><span>1</span>You're Aarav from Ranjhi. "Switch Role" lets you be a mistri, a tailor or a caterer instead.</li><li><span>2</span>Pick your ward up top, then any of the six sections.</li><li><span>3</span>Every deal ends with a 4-digit OTP, so nobody pays before the handover.</li><li><span>4</span>Stuck? Ask Sahayak, bottom right. It remembers you.</li></ol>
      </div>
      <div className="bento">
        {cards.map((c, i) => {
          const I = c.icon; const k = NAV.find(n => n.id === c.id);
          return (
            <button key={c.id} className={'bento-c card hov ' + (c.cls || '')} style={{ animationDelay: i * .06 + 's' }} onClick={() => go(c.id)}>
              {c.art && <div className="b-art"><Art kind={c.art} /></div>}
              <span className={'ws-kick ' + c.tone}><I size={15} strokeWidth={1.5} /> {String(k.n).padStart(2, '0')}</span>
              <h3>{t[k.k]}</h3>
              <p className="muted small">{c.d}</p>
              <div className="b-foot"><span><b className="num">{c.n.toLocaleString('en-IN')}</b> <span className="muted small">{c.unit}</span></span><span className="open">{t.open} <ArrowRight size={14} strokeWidth={1.5} /></span></div>
            </button>
          );
        })}
      </div>
      <div className="split">
        <div className="card">
          <div className="card-h"><h3 className="serif">Which ward wastes the least?</h3><span className="hand">sample scores</span></div>
          {LEADER.map((l, i) => (
            <button key={l.w} className={'lead' + (s.locality === l.w ? ' on' : '')} onClick={() => set({ locality: l.w })}>
              <span className="rank num">{String(i + 1).padStart(2, '0')}</span>
              <span className="grow"><b>{l.w}</b><span className="bar"><i style={{ width: l.score + '%', animationDelay: i * .08 + 's' }} /></span></span>
              <span className="num small muted">{l.kg} kg • {l.meals} meals</span>
              <b className="num score">{l.score}</b>
            </button>
          ))}
        </div>
        <div className="card">
          <div className="card-h"><h3><span className="dot" /> {t.stream}</h3><span className="muted small">{s.locality}</span></div>
          <ul className="stream">
            {s.activity.slice(0, 8).map((a, i) => <li key={a.t + a.text + i} className="fade-in"><span className="num muted">{a.t}</span><span>{a.text}</span></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 1. Unfinished Goods ---------------- */
function Goods() {
  const { s, set, wallet, spend, toast, log, user } = useApp();
  const { showPass, remember } = useApp();
  const [drawer, setDrawer] = useState(false); const [buy, setBuy] = useState(null); const [pay, setPay] = useState('wallet'); const [est, setEst] = useState(null);
  const [f, setF] = useState({ title: '', pct: 50, price: '', loc: 'Ranjhi', img: '' });
  const list = s.items.filter(i => s.locality === 'All Jabalpur' || i.loc.startsWith(s.locality));
  const onImg = (e) => { const file = e.target.files?.[0]; if (!file) return; setEst(null); const r = new FileReader(); r.onload = () => setF(x => ({ ...x, img: r.result })); r.readAsDataURL(file); };
  const estimate = () => setEst(drishti(f.title, f.pct));
  const add = () => {
    if (!f.title || !f.price) return toast('Add a title and price', 'err');
    const it = { id: 'u' + Date.now(), title: f.title, loc: f.loc, price: +f.price, pct: f.pct, art: 'custom', img: f.img, seller: user.name };
    set({ items: [it, ...s.items] }); setDrawer(false); setEst(null); setF({ title: '', pct: 50, price: '', loc: 'Ranjhi', img: '' });
    toast('Listing published'); log('box', `New listing: ${it.title} — ${it.loc} (${inr(it.price)})`);
  };
  const confirm = () => {
    if (pay === 'wallet' && !spend(buy.price)) return toast('Not enough wallet credits. Choose Cash.', 'err');
    const code = otp(); remember('reserved', buy.title);
    showPass({ title: 'Pickup Pass', code, label: 'Pickup OTP', sub: `${buy.title} • ${buy.loc}`, rows: [['Item', buy.title], ['Seller', buy.seller], ['Paid via', pay === 'wallet' ? 'Escrow Wallet (released at OTP handover)' : 'Cash on pickup'], ['Amount', inr(buy.price)], ['You saved', inr(mrp(buy.price) - buy.price)]], note: 'Share this OTP with the seller only at handover. Escrow releases the payment after the OTP matches.' });
    set({ items: s.items.map(i => i.id === buy.id ? { ...i, reserved: code } : i), stats: { ...s.stats, items: s.stats.items + 1, saved: s.stats.saved + mrp(buy.price) - buy.price } });
    log('box', `${buy.title} reserved with Pickup OTP in ${buy.loc}`); setBuy(null);
  };
  return (
    <div className="page">
      <WsHeader icon={PackageOpen} tone="org" title="Adhoora saaman, poora kaam" note="Unfinished Goods" sub="That desk your carpenter never finished, the extra tiles from last year's renovation. Someone two lanes away needs exactly that.">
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
              <div className="between"><span><b className="price num">{inr(i.price)}</b> <s className="muted small num">{inr(mrp(i.price))}</s></span><span className="hand small-hand">60% off</span></div>
              <span className="muted small">by {i.seller}</span>
              {i.reserved ? <div className="reserved"><CheckCircle2 size={16} strokeWidth={1.5} /> Reserved • OTP <b className="num">{i.reserved}</b></div>
                : <button className="btn primary full" onClick={() => { setBuy(i); remember('viewed', i.title); }}>Buy / Reserve with Pickup OTP</button>}
            </div>
          </div>
        ))}
        {!list.length && <div className="empty card">No listings in {s.locality} yet. Be the first to list one.</div>}
      </div>
      {drawer && <Drawer title="List Unfinished Item" onClose={() => setDrawer(false)}>
        <label>Item title</label><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="e.g. Half-built bookshelf" />
        <label>Photo</label>
        {f.img ? <DrishtiScan img={f.img} onDone={estimate} /> : <label className="upload"><Upload size={20} strokeWidth={1.5} /><span>Upload image</span><input type="file" accept="image/*" hidden onChange={onImg} /></label>}
        {f.img && <label className="link-btn">Change photo<input type="file" accept="image/*" hidden onChange={onImg} /></label>}
        {!f.img && <button className="btn ghost sm mt" onClick={estimate}><Sparkles size={14} strokeWidth={1.5} /> Run Drishti AI estimate without photo</button>}
        {est && <div className="est"><div className="between"><b><Sparkles size={14} strokeWidth={1.5} /> Drishti AI estimate</b><span className="muted small">{est.cat}</span></div>
          <div className="between small"><span>Est. new price</span><span className="num">{inr(est.mrp)}</span></div><div className="between small"><span>Suggested local price (60% off, {f.pct}% done)</span><b className="num">{inr(est.price)}</b></div>
          <button className="btn ghost sm" onClick={() => setF(x => ({ ...x, price: String(est.price) }))}>Apply suggested price</button><span className="muted small">Rule-based demo estimate from title and completion.</span></div>}
        <label>Completion: <b className="num">{f.pct}%</b></label><input type="range" min="10" max="90" step="5" value={f.pct} onChange={e => { setF({ ...f, pct: +e.target.value }); if (est) setEst(drishti(f.title, +e.target.value)); }} />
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
    </div>
  );
}

/* ---------------- 2. Direct Services ---------------- */
function Services() {
  const { s, toast, log, set } = useApp();
  const { showPass, remember } = useApp();
  const [trade, setTrade] = useState('All'); const [call, setCall] = useState(null);
  const trades = ['All', 'Electrician', 'Plumber', 'AC Tech', 'Carpenter', 'Bike Mechanic'];
  const list = TECHS.filter(x => (trade === 'All' || x.trade === trade) && (s.locality === 'All Jabalpur' || x.loc === s.locality));
  const doBook = (x) => { const code = otp(); remember('reserved', `${x.trade} visit by ${x.name}`); showPass({ title: 'Arrival OTP', code, label: 'Give this to the technician on arrival', sub: `${x.name} • ${x.trade} • ${x.loc}`, rows: [...x.rates.map(([k, v]) => [k, inr(v)]), ['Platform commission', '₹0'], ['Phone', x.phone]], note: 'Pay the technician directly after the job. Rates are fixed; no extra charges without your OK.' }); set({ stats: { ...s.stats, jobs: s.stats.jobs + 1 } }); log('wrench', `${x.name} booked (${x.trade}) in ${x.loc}`); toast('Arrival OTP generated'); };
  return (
    <div className="page">
      <WsHeader icon={Wrench} tone="blue" title="Mistri ji, seedha aapke ghar" note="Direct Services" sub="Rates written up front, the way a good shop board does it. You pay the person who does the work, nobody takes a cut.">
        <span className="hand">0% commission, promise</span>
      </WsHeader>
      <div className="filters">
        <Filter size={16} strokeWidth={1.5} className="muted" />
        {trades.map(x => <button key={x} className={'chip' + (trade === x ? ' on' : '')} onClick={() => setTrade(x)}>{x}</button>)}
        <span className="muted small">Locality: {s.locality}</span>
      </div>
      <div className="grid g3">
        {list.map(x => (
          <div key={x.id} className="card hov tech">
            <Art kind={x.trade} small />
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
    </div>
  );
}

/* ---------------- 3. Kaarigar Bounty ---------------- */
function Bounty() {
  const { s, set, toast, log } = useApp();
  const [post, setPost] = useState(false); const [view, setView] = useState(null); const [f, setF] = useState({ title: '', desc: '', max: '', img: '', loc: 'Ranjhi' });
  const onImg = (e) => { const file = e.target.files?.[0]; if (!file) return; const r = new FileReader(); r.onload = () => setF(x => ({ ...x, img: r.result, scanned: false })); r.readAsDataURL(file); };
  const add = () => {
    if (!f.title || !f.max) return toast('Add a title and budget', 'err');
    const max = +f.max;
    const { scanned, ...rest } = f; const b = { id: 'b' + Date.now(), ...rest, max, status: 'open', quotes: [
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
      <WsHeader icon={Hammer} tone="org" title="Phenko mat, theek karwao" note="Kaarigar Bounty" sub="Click a photo of what broke, say what you can spend. Local kaarigars reply with a fixed price, you pick one.">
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
        <label>Photo of the broken item</label>{f.img ? <><DrishtiScan img={f.img} onDone={() => setF(x => ({ ...x, scanned: true }))} />{f.scanned && <div className="est small"><b><Sparkles size={14} strokeWidth={1.5} /> Drishti AI</b> Photo attached. Suggested budget for this kind of repair: <b className="num">{inr(150)}–{inr(400)}</b> (rule-based demo range).</div>}</>
          : <label className="upload"><Upload size={20} strokeWidth={1.5} /><span>Upload image</span><input type="file" accept="image/*" hidden onChange={onImg} /></label>}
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
  const { showPass, remember } = useApp();
  const [cat, setCat] = useState('Tailoring'); const [order, setOrder] = useState(null);
  const list = MAKERS.filter(m => m.cat === cat);
  const place = () => {
    if (!spend(order.price)) return toast('Not enough wallet credits', 'err');
    remember('reserved', `${order.item} from ${order.name}`); showPass({ title: 'Order Confirmed', code: otp(), label: 'Delivery OTP', sub: `${order.item} • ${order.name}`, rows: [['Maker', `${order.name}, ${order.loc}`], ['Ready in', order.tat], ['Paid from wallet', inr(order.price)], ['Platform fee', '₹0']], note: '100% of the payment goes to the maker.' }); log('user', `Direct order: ${order.item} from ${order.name}`); setOrder(null);
  };
  return (
    <div className="page">
      <WsHeader icon={Scissors} tone="teal" title="Ghar ka hunar" note="Home Makers" sub="Silai, achaar, torans and Bhedaghat stone work, made in Jabalpur homes. The maker sets the price and keeps all of it.">
        <span className="hand">every maker mohalla-verified</span>
      </WsHeader>
      <div className="tabs">{MAKER_CATS.map(([k, l]) => <button key={k} className={'tab' + (cat === k ? ' on' : '')} onClick={() => setCat(k)}>{l}</button>)}</div>
      {cat === 'Stone Art' && <Photo k="white" className="banner-photo" />}
      <div className="grid g3">
        {list.map(m => (
          <div key={m.id} className="card hov">
            <Art kind={m.cat} small />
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
    </div>
  );
}

/* ---------------- 5. Scrap-to-Credit ---------------- */
function Scrap() {
  const { s, set, earn, log, toast } = useApp();
  const { showPass, remember } = useApp();
  const [q, setQ] = useState({ news: 0, iron: 0, copper: 0, ewaste: 0 }); const [done, setDone] = useState(null);
  useEffect(() => { const parts = SCRAP.filter(x => q[x.id]).map(x => `${q[x.id]} ${x.unit} ${x.name}`); if (parts.length) remember('scrap', { what: parts.join(', '), total: Math.round(SCRAP.reduce((a, x) => a + x.rate * q[x.id], 0) * 1.1) }); }, [q]);
  const base = SCRAP.reduce((a, x) => a + x.rate * q[x.id], 0); const bonus = Math.round(base * 0.1); const total = base + bonus;
  const step = (id, d, unit) => setQ(v => ({ ...v, [id]: Math.max(0, +(v[id] + d * (unit === 'kg' && id === 'copper' ? 0.5 : 1)).toFixed(1)) }));
  const book = () => {
    if (!total) return toast('Add some weight first', 'err');
    const code = otp(); earn(total); const kg = q.news + q.iron + q.copper;
    set({ stats: { ...s.stats, scrapKg: Math.round(s.stats.scrapKg + kg) } });
    setDone({ code, total }); showPass({ title: 'Doorstep Pickup Booked', code, label: 'Doorstep Collector OTP', sub: `${inr(Math.round(total))} added to wallet`, rows: [...SCRAP.filter(x => q[x.id]).map(x => [`${x.name} (${q[x.id]} ${x.unit})`, inr(Math.round(x.rate * q[x.id]))]), ['+10% wallet bonus', inr(bonus)], ['Credited', inr(Math.round(total))]], note: 'Give this OTP to the collector after weighing.' }); setQ({ news: 0, iron: 0, copper: 0, ewaste: 0 }); log('scrap', `Doorstep scrap pickup booked: ${inr(total)} credited`);
  };
  return (
    <div className="page">
      <WsHeader icon={Recycle} tone="teal" title="Raddi ka sahi daam" note="Scrap-to-Credit" sub="No more guessing what the kabadiwala's scale says. Today's rates are below, and the money lands in your wallet with 10% extra.">
        <span className="hand">+10% if you take it as wallet credit</span>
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
      <WsHeader icon={Soup} tone="blue" title="Shaadi ka khana, kisi ka dinner" note="RaahiBhoj Corridor" sub="After the baraat leaves, the food is still good for a few hours. We get it from Civil Lines lawns to shelters before it isn't.">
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
            <div className="row"><div style={{ width: 120 }}><Art kind="crate" small /></div><p><b>{r.name}</b> <span className="muted">• {r.qty} plates • {r.host}</span></p></div>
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

/* ---------------- Mahakaushal Sahayak (rule-based assistant with localStorage memory) ---------------- */
const WS_LABEL = { goods: 'Unfinished Goods', services: 'Direct Services', bounty: 'Kaarigar Bounty', makers: 'Home Makers', scrap: 'Scrap-to-Credit', raahi: 'RaahiBhoj Corridor', home: 'Home Overview' };
const go$ = (ws) => ({ label: 'Open ' + WS_LABEL[ws], a: { type: 'go', ws } });
function brain(text, { s, user, wallet }) {
  const q = text.toLowerCase().trim();
  const ward = s.locality === 'All Jabalpur' ? user.loc : s.locality;
  const ctxLine = `Since you're in ${ward} with ${inr(wallet)} in your wallet`;
  const inWard = (loc) => s.locality === 'All Jabalpur' || loc === s.locality || loc.startsWith(s.locality);
  if (/best\s*-?\s*friend|bestfriend|bestie/.test(q)) return { text: 'Her best friend is Hemansh Valecha. A friendship that also helped shape Mahakaushal.io.' };
  if (/founder|creator|co-?founder|who (built|made|created|founded|developed|designed|owns)|kisne bana|banaya kisne|made this|built this|created this/.test(q))
    return { text: 'Mahakaushal.io was founded and created by Soumya Manya Tiwari. She started it so that Jabalpur\'s half-finished goods, skills and leftover food stay useful inside the city instead of going to waste.' };
  const wardHit = WARDS.find(w => q.includes(w.toLowerCase()) || (w === 'O.F. Khamaria' && /khamaria|of khamaria/.test(q)));
  if (wardHit && /set|switch|change|filter|show|move|ward|in /.test(q) && !/technician|electric|plumb|buy|deal/.test(q) && LOCALITIES.includes(wardHit))
    return { text: `Done. Ward filter set to ${wardHit}. Workspaces now show listings and workers from ${wardHit} first.`, act: { type: 'ward', w: wardHit }, chips: [go$('services'), go$('goods')] };
  const scrapRe = /(\d+(?:\.\d+)?)\s*(?:kg|kilo|units?|pcs|nos)?\s*(?:of\s+)?(newspaper|paper|akhbar|iron|loha|copper|tamba|laptops?|e-?waste)/g;
  const parts = [...q.matchAll(scrapRe)];
  if (parts.length) {
    const map = { newspaper: 'news', paper: 'news', akhbar: 'news', iron: 'iron', loha: 'iron', copper: 'copper', tamba: 'copper', laptop: 'ewaste', laptops: 'ewaste', ewaste: 'ewaste', 'e-waste': 'ewaste' };
    let base = 0; const lines = parts.map(m => { const r = SCRAP.find(x => x.id === map[m[2]]); const v = r.rate * +m[1]; base += v; return `${m[1]} ${r.unit} ${r.name} × ${inr(r.rate)} = ${inr(Math.round(v))}`; });
    const bonus = Math.round(base * 0.1);
    return { text: `${lines.join('\n')}\n+10% wallet bonus: ${inr(bonus)}\nYou would receive ${inr(Math.round(base + bonus))}, taking your wallet to ${inr(Math.round(wallet + base + bonus))}.`, chips: [go$('scrap')] };
  }
  if (/remember|what did i|my history|recent|reserved|viewed|last time|yaad/.test(q)) {
    const m = s.mem; const out = [];
    if (m.reserved?.length) out.push('Reserved / booked: ' + m.reserved.join('; '));
    if (m.viewed?.length) out.push('Recently viewed: ' + m.viewed.join('; '));
    if (m.scrap) out.push(`Last scrap calculation: ${m.scrap.what} (about ${inr(m.scrap.total)} with bonus)`);
    return { text: out.length ? `Here is what I remember, ${user.name.split(' ')[0]}:\n${out.join('\n')}` : `Nothing saved yet. Reserve an item, book a worker or try the scrap calculator, and I will remember it across tabs and reloads.`, chips: [go$('goods'), go$('scrap')] };
  }
  if (/wallet|balance|credit|paisa|paise|kitna/.test(q)) return { text: `${user.name}, your Mahakaushal Escrow Wallet has ${inr(wallet)}. Selling scrap adds a +10% bonus; wallet purchases are released to sellers only after OTP handover.`, chips: [go$('scrap'), go$('goods')] };
  const trade = [['electric', 'Electrician'], ['bijli', 'Electrician'], ['plumb', 'Plumber'], ['nal', 'Plumber'], [' ac', 'AC Tech'], ['ac ', 'AC Tech'], ['carpent', 'Carpenter'], ['furniture repair', 'Carpenter'], ['bike', 'Bike Mechanic'], ['mechanic', 'Bike Mechanic']].find(([k]) => (' ' + q + ' ').includes(k));
  if (trade || /technician|worker|repair man|mistri|kaarigar near/.test(q)) {
    const tr = trade?.[1]; const pool = TECHS.filter(x => !tr || x.trade === tr); const local = pool.filter(x => inWard(x.loc));
    const best = (local.length ? local : pool).sort((a, b) => (b.live - a.live) || (b.trust - a.trust))[0];
    return { text: `${ctxLine}, my pick is ${best.name} (${best.trade}, ${best.loc}). Trust ${best.trust}%, ${best.jobs} jobs, ${best.live ? 'available now' : 'busy right now'}. Rates: ${best.rates.map(([k, v]) => `${k} ${inr(v)}`).join(', ')}. 0% commission.${local.length ? '' : ` No ${tr || 'worker'} listed in ${s.locality} yet, so this is the nearest best match.`}`, chips: [go$('services')] };
  }
  if (/buy|deal|cheap|sasta|goods|unfinished|furniture|desk|tile|kit/.test(q)) {
    const list = s.items.filter(i => !i.reserved && inWard(i.loc)).sort((a, b) => a.price - b.price); const pick = list[0] || s.items.filter(i => !i.reserved).sort((a, b) => a.price - b.price)[0];
    if (!pick) return { text: 'Every listing is reserved right now. List something of your own in Unfinished Goods.', chips: [go$('goods')] };
    return { text: `${ctxLine}, the best deal is "${pick.title}" in ${pick.loc} at ${inr(pick.price)} (new price about ${inr(mrp(pick.price))}). ${wallet >= pick.price ? 'You can pay it fully from your wallet.' : `You are ${inr(pick.price - wallet)} short in wallet, so choose Cash on Pickup.`}`, chips: [go$('goods')] };
  }
  if (/scrap|kabad|raddi|rate|e-?waste/.test(q)) return { text: `Today's sample mandi rates: ${SCRAP.map(x => `${x.name} ${inr(x.rate)}/${x.unit}`).join(', ')}. Plus a 10% bonus when paid into your wallet. Try asking "5 kg newspaper and 2 kg iron".${s.mem.scrap ? ` Last time you calculated ${s.mem.scrap.what}.` : ''}`, chips: [go$('scrap')] };
  if (/food|meal|khana|rescue|raahi|shelter|catering|wedding/.test(q)) return { text: 'RaahiBhoj Corridor: pick a catering preset, set tonight\'s temperature, choose a shelter (NSCB Medical College, Jabalpur Junction or Ranjhi Shelter) and verify the handover with the shelter OTP. Under 30 minutes of safe window, the batch reroutes to Gaushala / JMC Bio-CNG automatically.', chips: [go$('raahi')] };
  if (/bounty|broken|fix|repair|kharab/.test(q)) return { text: 'Post a photo of the broken item with your max budget in Kaarigar Bounty. Local kaarigars send fixed bids and you accept one in a click.', chips: [go$('bounty')] };
  if (/tailor|stitch|silai|achaar|pickle|papad|toran|stone|maker|craft/.test(q)) return { text: 'Home Makers has tailors, achaar and papad makers, toran artists and Bhedaghat stone artisans. Zero commission, the maker sets the price.', chips: [go$('makers')] };
  if (/^(hi|hello|hey|namaste|namaskar|hii+)\b/.test(q)) {
    const last = s.mem.viewed?.[0] || s.mem.reserved?.[0];
    return { text: `Namaste ${user.name.split(' ')[0]}. ${ctxLine}, I can find a technician, the best local deal, or calculate a scrap payout.${last ? ` Last time you looked at "${last}".` : ''}`, chips: [go$('services'), go$('goods'), go$('scrap')] };
  }
  if (/help|what can you|kya kar|guide|how/.test(q)) return { text: 'I can guide you across all 6 workspaces, recommend workers and deals in your ward, calculate scrap payouts, change your ward filter, and remember what you did. Tap a workspace:', chips: ['goods', 'services', 'bounty', 'makers', 'scrap', 'raahi'].map(go$) };
  return { text: `I did not catch that. ${ctxLine}, try: "best electrician near me", "cheapest deal", "3 kg copper", "set ward to Garha" or "who founded Mahakaushal.io?"`, chips: [go$('services'), go$('scrap')] };
}
const SUGGEST = ['Who founded Mahakaushal.io?', 'Best electrician near me', 'Cheapest deal in my ward', '5 kg newspaper and 2 kg iron', 'What do you remember about me?', 'Set ward to O.F. Khamaria'];
function Sahayak() {
  const app = useApp(); const { s, set, go, user } = app;
  const [open, setOpen] = useState(false); const [msg, setMsg] = useState(''); const [typing, setTyping] = useState(false); const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [s.chat.length, typing, open]);
  const run = (a) => { if (a.type === 'go') { go(a.ws); } if (a.type === 'ward') set({ locality: a.w }); };
  const send = (text) => {
    const t = (text ?? msg).trim(); if (!t) return; setMsg('');
    set(x => ({ chat: [...x.chat, { me: true, text: t }].slice(-40) })); setTyping(true);
    setTimeout(() => { const r = brain(t, app); setTyping(false); if (r.act) run(r.act); set(x => ({ chat: [...x.chat, { text: r.text, chips: r.chips }].slice(-40) })); }, 550);
  };
  return <>
    {!open && <button className="fab" onClick={() => setOpen(true)}><span className="fab-ic"><Sparkles size={18} strokeWidth={1.5} /></span><span><b>Ask Sahayak</b><span className="small"><span className="dot" /> Online</span></span></button>}
    {open && <div className="bot">
      <div className="bot-h">
        <div className="row"><span className="fab-ic"><Sparkles size={16} strokeWidth={1.5} /></span><div><b>Mahakaushal Sahayak</b><div className="small muted">{user.name} • {s.locality === 'All Jabalpur' ? user.loc : s.locality}</div></div></div>
        <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18} strokeWidth={1.5} /></button>
      </div>
      <div className="mem-bar"><span><Zap size={12} strokeWidth={1.5} /> Memory Active</span><button onClick={() => set({ chat: [], mem: { viewed: [], reserved: [], scrap: null } })}>Clear Chat</button></div>
      <div className="bot-b">
        {!s.chat.length && <div className="bot-empty"><p className="muted small">Ask about workers, deals, scrap payouts or the platform. I remember this chat across tabs and reloads.</p>{SUGGEST.map(x => <button key={x} className="chip" onClick={() => send(x)}>{x}</button>)}</div>}
        {s.chat.map((m, i) => <div key={i} className={'bubble' + (m.me ? ' me' : '')}>
          <div>{m.text.split('\n').map((l, j) => <p key={j}>{l}</p>)}</div>
          {m.chips && <div className="bot-chips">{m.chips.map((c, j) => <button key={j} className="chip" onClick={() => run(c.a)}>{c.label} <ArrowRight size={12} strokeWidth={1.5} /></button>)}</div>}
        </div>)}
        {typing && <div className="bubble typing"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      <form className="bot-in" onSubmit={e => { e.preventDefault(); send(); }}>
        <input value={msg} onChange={e => setMsg(e.target.value)} placeholder="Ask Sahayak…" aria-label="Message Sahayak" />
        <button className="btn primary sm" type="submit" aria-label="Send"><ArrowRight size={16} strokeWidth={1.5} /></button>
      </form>
    </div>}
  </>;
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
  const [login, setLogin] = useState(false); const [toasts, setToasts] = useState([]); const [pulse, setPulse] = useState(false); const [pass, showPass] = useState(null);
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
  const remember = (k, v) => setS(x => ({ ...x, mem: { ...x.mem, [k]: k === 'scrap' ? v : [v, ...(x.mem[k] || []).filter(y => y !== v)].slice(0, 5) } }));
  const reset = () => { localStorage.removeItem(KEY); setS(SEED()); go('home'); toast('Demo reset'); };
  useEffect(() => {
    if (!pulse) return; let i = 0;
    const id = setInterval(() => {
      const [icon, text] = PULSE[i++ % PULSE.length]; log(icon, text);
      setS(x => ({ ...x, stats: { ...x.stats, meals: x.stats.meals + 6, scrapKg: x.stats.scrapKg + 3, jobs: x.stats.jobs + 1, items: x.stats.items + (i % 3 === 0 ? 1 : 0), saved: x.stats.saved + 120 } }));
    }, 1800);
    return () => clearInterval(id);
  }, [pulse]);
  const t = T[s.lang];
  const Page = PAGES[route];
  const ctx = { s, set, t, user, wallet, spend, earn, toast, log, setLogin, reset, pulse, setPulse, showPass, remember, go };
  return (
    <Ctx.Provider value={ctx}>
      <div className={'shell' + (s.collapsed ? ' col' : '')}>
        <Sidebar route={route} go={go} />
        <main>
          <Topbar route={route} go={go} />
          <div key={route} className="enter"><Page go={go} /></div>
          <footer className="muted small">Made in Jabalpur, for Jabalpur. Names, rates and numbers here are sample data for the demo, and everything you do stays in this browser.</footer>
        </main>
      </div>
      {login && <LoginModal />}
      {pass && <Drawer title={pass.title} onClose={() => showPass(null)}>
        <OtpPass code={pass.code} label={pass.label} sub={pass.sub} />
        <div className="receipt">{(pass.rows || []).map(([k, v]) => <div key={k} className="between"><span className="muted">{k}</span><span className="num">{v}</span></div>)}</div>
        {pass.note && <p className="muted small">{pass.note}</p>}
        <div className="between small muted"><span>Issued {new Date().toLocaleString('en-IN')}</span><span>Mahakaushal.io</span></div>
        <button className="btn primary full" onClick={() => showPass(null)}>Done</button>
      </Drawer>}
      <Sahayak />
      <div className="toasts">{toasts.map(x => <div key={x.id} className={'toast ' + x.tone}>{x.tone === 'err' ? <X size={16} strokeWidth={1.5} /> : <CheckCircle2 size={16} strokeWidth={1.5} />} {x.msg}</div>)}</div>
    </Ctx.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
