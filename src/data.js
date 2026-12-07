/* Mahakaushal 1.0 — data models, seed datasets and a local data service.
   Every record carries source + reliability. Nothing here is verified live data:
   reliability is 'Sample' (made-up for the demo) or 'Illustrative' (plausible shape, not measured).
   The service is written against a simple collection API so it can be swapped for Supabase/Postgres. */

export const RELIABILITY = {
  Sample: 'Made up for this demo. Not measured.',
  Illustrative: 'Plausible pattern for explanation. Positions and values are approximate.',
  Submitted: 'Sent by a contributor. Not yet reviewed.',
  Reviewed: 'Checked by an admin in this demo. Still not field-verified.'
};

export const WARDS = [
  { id: 'civil-lines', name: 'Civil Lines', ll: [23.1636, 79.9420] },
  { id: 'sadar', name: 'Sadar', ll: [23.1560, 79.9330] },
  { id: 'ranjhi', name: 'Ranjhi', ll: [23.1350, 80.0050] },
  { id: 'garha', name: 'Garha', ll: [23.1510, 79.9020] },
  { id: 'vijay-nagar', name: 'Vijay Nagar', ll: [23.1840, 79.9050] },
  { id: 'khamaria', name: 'O.F. Khamaria', ll: [23.2010, 80.0150] },
  { id: 'adhartal', name: 'Adhartal', ll: [23.1950, 79.9430] },
  { id: 'gwarighat', name: 'Gwarighat', ll: [23.1320, 79.9150] },
  { id: 'bhedaghat', name: 'Bhedaghat', ll: [23.1330, 79.8020] },
  { id: 'dumna', name: 'Dumna Road', ll: [23.1780, 80.0270] }
];
export const wardName = (id) => WARDS.find(w => w.id === id)?.name || id;

export const DATASETS = [
  { id: 'ds-waste', name: 'Ward waste generation estimates', category: 'Waste', source: 'Mahakaushal demo team', updated: '2026-12-01', reliability: 'Sample', desc: 'Tonnes per day by material and ward, used to size circular opportunities.' },
  { id: 'ds-sites', name: 'Collection and processing points', category: 'Infrastructure', source: 'Mahakaushal demo team', updated: '2026-11-28', reliability: 'Illustrative', desc: 'Kinds of facilities a ward needs. Map positions are placed near ward centres, not at real addresses.' },
  { id: 'ds-biz', name: 'Circular and local business directory', category: 'Business', source: 'Mahakaushal demo team', updated: '2026-11-30', reliability: 'Sample', desc: 'Example enterprise types. Names are placeholders, not real firms.' },
  { id: 'ds-skills', name: 'Skills and workforce snapshot', category: 'Skills', source: 'Mahakaushal demo team', updated: '2026-11-25', reliability: 'Sample', desc: 'Available workers and demand by trade and ward.' },
  { id: 'ds-opps', name: 'Opportunity register', category: 'Opportunity', source: 'Mahakaushal demo team', updated: '2026-12-02', reliability: 'Sample', desc: 'Problems paired with resource-based solutions.' },
  { id: 'ds-exchange', name: 'Resource exchange listings', category: 'Exchange', source: 'Demo users', updated: '2026-12-03', reliability: 'Sample', desc: 'Offers and requests for reusable material.' }
];

/* ---- Materials (sample, tonnes per day across the city) ---- */
export const MATERIALS = [
  { id: 'organic', name: 'Wet / organic', tpd: 210, collected: 0.72, processed: 0.38, reused: 0.30, value: 'Compost, biogas', color: '#173F35' },
  { id: 'paper', name: 'Paper and cardboard', tpd: 48, collected: 0.81, processed: 0.66, reused: 0.62, value: 'Pulp, packaging', color: '#4F6F5F' },
  { id: 'plastic', name: 'Plastics', tpd: 42, collected: 0.64, processed: 0.31, reused: 0.24, value: 'Granules, pavers', color: '#B8754B' },
  { id: 'metal', name: 'Metals', tpd: 14, collected: 0.93, processed: 0.88, reused: 0.85, value: 'Re-melt', color: '#747A75' },
  { id: 'cd', name: 'Construction debris', tpd: 95, collected: 0.45, processed: 0.12, reused: 0.10, value: 'Aggregate, blocks', color: '#A8B8A5' },
  { id: 'marble', name: 'Marble slurry and offcuts', tpd: 22, collected: 0.35, processed: 0.10, reused: 0.08, value: 'Tiles, filler, crafts', color: '#D9CBB5' },
  { id: 'textile', name: 'Textile offcuts', tpd: 9, collected: 0.40, processed: 0.22, reused: 0.20, value: 'Rugs, bags, fill', color: '#8C5A3C' },
  { id: 'ewaste', name: 'E-waste', tpd: 3, collected: 0.30, processed: 0.20, reused: 0.15, value: 'Parts, metals', color: '#202522' }
];

const W = (ward, m) => ({ ward, ...m });
export const WARD_WASTE = [
  W('civil-lines', { organic: 26, paper: 8, plastic: 6, cd: 9 }), W('sadar', { organic: 24, paper: 7, plastic: 6, cd: 8 }),
  W('ranjhi', { organic: 22, paper: 4, plastic: 5, cd: 12 }), W('garha', { organic: 25, paper: 5, plastic: 5, cd: 11 }),
  W('vijay-nagar', { organic: 27, paper: 7, plastic: 6, cd: 14 }), W('khamaria', { organic: 18, paper: 3, plastic: 3, cd: 7 }),
  W('adhartal', { organic: 23, paper: 5, plastic: 4, cd: 16 }), W('gwarighat', { organic: 17, paper: 3, plastic: 3, cd: 5 }),
  W('bhedaghat', { organic: 9, paper: 1, plastic: 2, cd: 3 }), W('dumna', { organic: 19, paper: 5, plastic: 3, cd: 10 })
];
export const TREND = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m, i) => ({ m, collected: 58 + i * 2 + (i % 2), reused: 31 + i * 2.4 }));

/* ---- Records: one collection, typed. Coordinates are jittered around ward centres (illustrative). ---- */
let n = 0;
const jit = (ward) => { const w = WARDS.find(x => x.id === ward).ll; n++; return [+(w[0] + Math.sin(n * 1.7) * 0.006).toFixed(4), +(w[1] + Math.cos(n * 2.3) * 0.006).toFixed(4)]; };
const rec = (o) => ({ updated: '2026-11-30', reliability: 'Sample', tags: [], related: [], ...o, ll: o.ll || jit(o.ward) });

export const SEED_RECORDS = [
  // facilities (illustrative)
  rec({ id: 'f1', type: 'facility', dataset: 'ds-sites', name: 'Ward dry-waste collection centre', category: 'Collection', ward: 'ranjhi', desc: 'Sorting shed for paper, plastic and metal from door-to-door collection.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['paper', 'plastic', 'metal'] }),
  rec({ id: 'f2', type: 'facility', dataset: 'ds-sites', name: 'Community compost pit cluster', category: 'Processing', ward: 'gwarighat', desc: 'Aerobic pits for temple flowers and market waste near the ghats.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['organic'], related: ['o4'] }),
  rec({ id: 'f3', type: 'facility', dataset: 'ds-sites', name: 'E-waste drop box', category: 'Collection', ward: 'vijay-nagar', desc: 'Locked box at a market for phones, chargers and small appliances.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['ewaste'], related: ['o3'] }),
  rec({ id: 'f4', type: 'facility', dataset: 'ds-sites', name: 'C&D debris holding yard', category: 'Processing', ward: 'adhartal', desc: 'Where debris could be crushed into aggregate instead of dumped.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['cd'], related: ['o6'] }),
  rec({ id: 'f5', type: 'facility', dataset: 'ds-sites', name: 'Marble offcut collection point', category: 'Collection', ward: 'bhedaghat', desc: 'Collects offcuts and slurry from carving workshops.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['marble'], related: ['o1'] }),
  rec({ id: 'f6', type: 'facility', dataset: 'ds-sites', name: 'Night food handover point', category: 'Redistribution', ward: 'civil-lines', desc: 'Where banquet surplus is sealed and handed to shelter volunteers.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['organic', 'food'], related: ['o2'] }),
  rec({ id: 'f7', type: 'facility', dataset: 'ds-sites', name: 'Hostel kitchen biogas unit', category: 'Processing', ward: 'dumna', desc: 'Small digester fed by hostel kitchen waste.', source: 'Illustrative layout', reliability: 'Illustrative', tags: ['organic'], related: ['o9'] }),
  // businesses (placeholder names)
  rec({ id: 'b1', type: 'business', dataset: 'ds-biz', name: 'Ranjhi scrap aggregator (placeholder)', category: 'Recycling', ward: 'ranjhi', desc: 'Buys sorted scrap from kabadiwalas and sells in bulk to recyclers.', source: 'Sample directory', tags: ['metal', 'paper'], workers: 8 }),
  rec({ id: 'b2', type: 'business', dataset: 'ds-biz', name: 'Garha plastic granule unit (placeholder)', category: 'Recycling', ward: 'garha', desc: 'Washes and granulates rigid plastic.', source: 'Sample directory', tags: ['plastic'], workers: 14 }),
  rec({ id: 'b3', type: 'business', dataset: 'ds-biz', name: 'Sadar appliance repair workshop (placeholder)', category: 'Repair', ward: 'sadar', desc: 'Fans, mixers, coolers. Takes apprentices.', source: 'Sample directory', tags: ['repair', 'ewaste'], workers: 5 }),
  rec({ id: 'b4', type: 'business', dataset: 'ds-biz', name: 'Vijay Nagar tailoring collective (placeholder)', category: 'Textile', ward: 'vijay-nagar', desc: 'Home-based tailors sharing orders and offcuts.', source: 'Sample directory', tags: ['textile'], workers: 22 }),
  rec({ id: 'b5', type: 'business', dataset: 'ds-biz', name: 'Bhedaghat stone artisans group (placeholder)', category: 'Craft', ward: 'bhedaghat', desc: 'Carves marble souvenirs; generates offcuts and slurry.', source: 'Sample directory', tags: ['marble', 'craft'], workers: 30 }),
  rec({ id: 'b6', type: 'business', dataset: 'ds-biz', name: 'Civil Lines banquet caterer (placeholder)', category: 'Food', ward: 'civil-lines', desc: 'Wedding-season surplus of 30 to 80 plates per event.', source: 'Sample directory', tags: ['food'], workers: 40 }),
  rec({ id: 'b7', type: 'business', dataset: 'ds-biz', name: 'Adhartal block-making yard (placeholder)', category: 'Construction', ward: 'adhartal', desc: 'Makes cement blocks; could use crushed debris.', source: 'Sample directory', tags: ['cd'], workers: 12 }),
  rec({ id: 'b8', type: 'business', dataset: 'ds-biz', name: 'Khamaria e-bike service bay (placeholder)', category: 'Repair', ward: 'khamaria', desc: 'Two-wheeler and e-bike servicing.', source: 'Sample directory', tags: ['repair'], workers: 4 }),
  // skills
  ...[['Electrician', 'sadar', 46, 'High'], ['Plumber', 'garha', 38, 'Medium'], ['Tailor', 'vijay-nagar', 120, 'Medium'], ['Stone carver', 'bhedaghat', 85, 'Low'], ['Waste sorter', 'ranjhi', 64, 'High'], ['Appliance repair', 'khamaria', 22, 'High'], ['Mason', 'adhartal', 90, 'Medium'], ['Cook / caterer', 'civil-lines', 75, 'Seasonal'], ['Composting', 'gwarighat', 12, 'High'], ['E-bike technician', 'dumna', 9, 'High']]
    .map(([s, w, c, d], i) => rec({ id: 's' + (i + 1), type: 'skill', dataset: 'ds-skills', name: s, category: 'Skill', ward: w, workers: c, demand: d, desc: `${c} people with this skill in ${wardName(w)} (sample count). Demand: ${d.toLowerCase()}.`, source: 'Sample snapshot', tags: [s.toLowerCase()] }))
];

export const SEED_OPPS = [
  { id: 'o1', title: 'Marble offcuts and slurry into tiles and craft filler', ward: 'bhedaghat', category: 'Recycling', resource: 'Marble slurry and offcuts', status: 'Needs data',
    problem: 'In this sample scenario, carving workshops leave offcuts and slurry that are dumped near work areas.', solution: 'Collect offcuts at one point; press small tiles and sell slurry as filler to block-makers.',
    investment: null, beneficiaries: 'Stone artisans, block-makers', skills: ['Stone carver', 'Mason'], support: ['ds-waste: marble 22 t/day (sample)', 'ds-biz: artisan group with 30 workers (placeholder)'], sources: ['ds-waste', 'ds-biz'], missing: ['Actual slurry volume per workshop', 'Buyer demand for filler'] },
  { id: 'o2', title: 'Wedding-season food surplus to shelters', ward: 'civil-lines', category: 'Service', resource: 'Cooked food surplus', status: 'Pilot-ready (sample)',
    problem: 'Banquets end late and surplus food has a short safe window.', solution: 'Seal batches at a night handover point and route them to shelters with an OTP handover; what cannot be eaten goes to compost.',
    investment: 'Insulated crates and one coordinator phone (estimate not costed)', beneficiaries: 'Shelters, caterers', skills: ['Cook / caterer'], support: ['ds-biz: caterer surplus 30 to 80 plates/event (sample)'], sources: ['ds-biz', 'ds-sites'], missing: ['Shelter capacity by night'] },
  { id: 'o3', title: 'Ward e-waste drop boxes with repair triage', ward: 'vijay-nagar', category: 'Recycling', resource: 'E-waste', status: 'Exploring',
    problem: 'Small electronics end up in mixed waste.', solution: 'Drop boxes at markets; a repair workshop triages what can be fixed before the rest goes to an authorised recycler.',
    investment: null, beneficiaries: 'Repair technicians, households', skills: ['Appliance repair'], support: ['ds-waste: e-waste 3 t/day, 30% collected (sample)'], sources: ['ds-waste', 'ds-sites'], missing: ['Nearest authorised recycler'] },
  { id: 'o4', title: 'Temple flower composting at the ghats', ward: 'gwarighat', category: 'Enterprise', resource: 'Wet / organic', status: 'Exploring',
    problem: 'Flowers and offerings collect at the ghats every day.', solution: 'Separate flowers at source; compost them or dry them for incense making by a women’s group.',
    investment: null, beneficiaries: 'Self-help groups, ghat cleaners', skills: ['Composting'], support: ['ds-skills: 12 people with composting skill (sample)'], sources: ['ds-skills', 'ds-sites'], missing: ['Daily flower volume'] },
  { id: 'o5', title: 'Textile offcuts into bags and rugs', ward: 'vijay-nagar', category: 'Enterprise', resource: 'Textile offcuts', status: 'Exploring',
    problem: 'Tailors throw away offcuts too small to reuse individually.', solution: 'Pool offcuts across the collective and stitch bags, rugs and cushion fill for local shops.',
    investment: null, beneficiaries: 'Home-based tailors', skills: ['Tailor'], support: ['ds-biz: tailoring collective, 22 members (placeholder)'], sources: ['ds-biz', 'ds-skills'], missing: ['Retail buyers'] },
  { id: 'o6', title: 'Construction debris to recycled aggregate', ward: 'adhartal', category: 'Recycling', resource: 'Construction debris', status: 'Needs data',
    problem: 'Debris is dumped on open plots and drains.', solution: 'Hold debris in one yard, crush it and supply block-makers.',
    investment: null, beneficiaries: 'Masons, block-makers', skills: ['Mason'], support: ['ds-waste: C&D 95 t/day, 12% processed (sample)'], sources: ['ds-waste', 'ds-biz'], missing: ['Crusher cost', 'Quality norms for blocks'] },
  { id: 'o7', title: 'E-bike servicing training pathway', ward: 'dumna', category: 'Skill pathway', resource: 'Skill', status: 'Exploring',
    problem: 'Few local mechanics can service electric two-wheelers.', solution: 'Short apprenticeships in existing service bays.',
    investment: null, beneficiaries: 'Young mechanics', skills: ['E-bike technician', 'Electrician'], support: ['ds-skills: 9 e-bike technicians, high demand (sample)'], sources: ['ds-skills'], missing: ['Training partner'] },
  { id: 'o8', title: 'Plastic film aggregation for recyclers', ward: 'garha', category: 'Market link', resource: 'Plastics', status: 'Needs data',
    problem: 'Thin films are low value, so kabadiwalas skip them.', solution: 'Bale film at the ward centre so a recycler can collect full loads.',
    investment: null, beneficiaries: 'Waste sorters', skills: ['Waste sorter'], support: ['ds-waste: plastics 42 t/day, 31% processed (sample)'], sources: ['ds-waste', 'ds-biz'], missing: ['Baler availability'] },
  { id: 'o9', title: 'Hostel kitchen waste to biogas', ward: 'dumna', category: 'Enterprise', resource: 'Wet / organic', status: 'Exploring',
    problem: 'Hostel kitchens generate steady wet waste.', solution: 'A small digester produces cooking gas for the same kitchen.',
    investment: null, beneficiaries: 'Hostels, kitchen staff', skills: ['Composting'], support: ['ds-waste: Dumna Road organic 19 t/day (sample)'], sources: ['ds-waste'], missing: ['Kitchen waste per hostel'] },
  { id: 'o10', title: 'Neighbourhood repair cafe', ward: 'khamaria', category: 'Service', resource: 'Skill', status: 'Pilot-ready (sample)',
    problem: 'Appliances are replaced instead of repaired.', solution: 'A monthly repair day where technicians fix items at fixed rates.',
    investment: 'Tools already owned by workshops (assumption)', beneficiaries: 'Households, technicians', skills: ['Appliance repair', 'Electrician'], support: ['ds-skills: 22 repair workers, high demand (sample)'], sources: ['ds-skills', 'ds-biz'], missing: ['Venue'] }
];

export const SEED_EXCHANGE = [
  { id: 'x1', kind: 'Offer', title: '14 unused floor tiles', ward: 'vijay-nagar', qty: '14 pcs', price: 600, by: 'Demo user', status: 'Open' },
  { id: 'x2', kind: 'Offer', title: '65% finished teakwood desk', ward: 'ranjhi', qty: '1', price: 850, by: 'Demo user', status: 'Open' },
  { id: 'x3', kind: 'Request', title: 'Cotton offcuts for rug weaving', ward: 'vijay-nagar', qty: '20 kg', price: 0, by: 'Tailoring collective (placeholder)', status: 'Open' },
  { id: 'x4', kind: 'Offer', title: 'Marble offcuts, mixed sizes', ward: 'bhedaghat', qty: '200 kg', price: 0, by: 'Artisans group (placeholder)', status: 'Open' },
  { id: 'x5', kind: 'Request', title: 'Crushed debris for block trial', ward: 'adhartal', qty: '2 t', price: 0, by: 'Block yard (placeholder)', status: 'Open' }
];

export const SEED_SUBMISSIONS = [
  { id: 'sub1', category: 'Waste management', title: 'Overflowing bin near vegetable market', ward: 'garha', detail: 'Bin fills by 10 am daily.', source: 'Own observation', by: 'Sunita Patel', status: 'Pending', at: '2026-12-05' },
  { id: 'sub2', category: 'Skill availability', title: '6 trained tailors looking for bulk orders', ward: 'ranjhi', detail: 'Can do school uniforms.', source: 'Self-reported', by: 'Sunita Patel', status: 'Pending', at: '2026-12-04' },
  { id: 'sub3', category: 'Business details', title: 'Cycle repair shop takes apprentices', ward: 'sadar', detail: 'Two seats open.', source: 'Phone call', by: 'Aarav Tiwari', status: 'Approved', at: '2026-12-01' }
];

export const USERS = [
  { id: 'u1', email: 'aarav@demo.in', name: 'Aarav Tiwari', role: 'Registered User', ward: 'ranjhi' },
  { id: 'u2', email: 'sunita@demo.in', name: 'Sunita Patel', role: 'Data Contributor', ward: 'vijay-nagar' },
  { id: 'u3', email: 'admin@demo.in', name: 'Demo Admin', role: 'Administrator', ward: 'civil-lines' }
];
export const DEMO_PASSWORD = 'demo1234';

/* ---------------- local data service ---------------- */
const KEY = 'mk1.db.v1';
export const seedDB = () => ({
  records: SEED_RECORDS, opps: SEED_OPPS, exchange: SEED_EXCHANGE, submissions: SEED_SUBMISSIONS,
  users: USERS, categories: ['Recycling', 'Repair', 'Textile', 'Craft', 'Food', 'Construction', 'Collection', 'Processing', 'Redistribution', 'Skill'],
  changes: [{ at: '2026-12-02 10:12', who: 'Demo Admin', what: 'Imported Opportunity register (10 rows)' }],
  user: null, saved: { opps: [], datasets: [] }, projects: [{ id: 'p1', name: 'Ranjhi dry-waste pilot', note: 'Check sorter availability first.', items: ['o8'] }],
  reports: []
});
export const loadDB = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s ? { ...seedDB(), ...s } : seedDB(); } catch { return seedDB(); } };
export const saveDB = (db) => localStorage.setItem(KEY, JSON.stringify(db));
export const resetDB = () => { localStorage.removeItem(KEY); return seedDB(); };

/* validation shared by forms, CSV import and the admin editor */
export const SCHEMA = { name: 'text', category: 'text', ward: 'ward', desc: 'text', source: 'text' };
export function validate(r) {
  const e = {};
  if (!r.name || r.name.trim().length < 3) e.name = 'Name needs at least 3 characters';
  if (!r.category) e.category = 'Pick a category';
  if (!WARDS.some(w => w.id === r.ward || w.name.toLowerCase() === String(r.ward).toLowerCase())) e.ward = 'Unknown ward';
  if (!r.source) e.source = 'Say where this information comes from';
  return e;
}
export function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/); const head = lines.shift().split(',').map(h => h.trim().toLowerCase());
  const rows = lines.map((l, i) => { const v = l.split(','); const o = {}; head.forEach((h, j) => o[h] = (v[j] || '').trim()); const w = WARDS.find(x => x.name.toLowerCase() === (o.ward || '').toLowerCase()); if (w) o.ward = w.id; return { row: i + 2, rec: o, errors: validate(o) }; });
  return rows;
}
