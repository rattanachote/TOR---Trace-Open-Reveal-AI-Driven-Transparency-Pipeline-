/* Search page prototype: 4 tabs, master–detail, MOCK data only (no API). Live page: tor.js. */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

// ---------- shared formatters (one rule for every tab) ----------
const num = v => Number(v).toLocaleString('th-TH');
const money = v => v == null ? null : v < 1e6 ? `${num(Math.round(v))} บาท` : `${(v / 1e6).toLocaleString('th-TH', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ล้านบาท`;
const pct = v => `${Math.round(v * 100)}%`;
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const beDate = iso => { if (!iso) return null; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MON[m - 1]} ${y + 543}`; };
const DASH = '—';
const NEAR_BUDGET = 0.98; // shortcut: mock threshold; the real rule lives in analytics near_budget, use it when wiring the API
const DBD_AS_OF = '2026-09-14';
const FOOT = 'ความเชื่อมโยงไม่ได้หมายถึงการกระทำผิด';
const MASKED = 'ผู้ค้าบุคคลธรรมดา';

// ---------- mock data (consistent across tabs) ----------
const CO = [
 {id: 'co1', cid: '0102483000265', name: 'ห้างหุ้นส่วนสามัญนิติบุคคล ไทยนคร', dbd: {type: 'ห้างหุ้นส่วนสามัญนิติบุคคล', status: 'ยังดำเนินกิจการอยู่', province: 'กรุงเทพมหานคร', reg: 2483, cap: 500000, biz: 'ขายปลีก'}, n: 6, amount: 148500, top: {name: 'เทศบาลเมืองน่าน', share: 1}},
 {id: 'co2', cid: '0305551004127', name: 'บริษัท ก ก่อสร้าง จำกัด', dbd: {type: 'บริษัทจำกัด', status: 'ยังดำเนินกิจการอยู่', province: 'นครราชสีมา', reg: 2551, cap: 50000000, biz: 'ก่อสร้างถนนและทางหลวง'}, n: 41, amount: 135000000, top: {name: 'สำนักก่อสร้างทาง ก', share: .52}},
 {id: 'co3', cid: '0405560008831', name: 'บริษัท รุ่งเรืองวัสดุภัณฑ์ จำกัด', dbd: null, n: 12, amount: 2860500, top: {name: 'โรงพยาบาลชุมแพ', share: .64}},
 {id: 'co4', cid: '0365549000712', name: 'ห้างหุ้นส่วนจำกัด ชัยภูมิวิศวกรรม', dbd: {type: 'ห้างหุ้นส่วนจำกัด', status: 'ยังดำเนินกิจการอยู่', province: 'ชัยภูมิ', reg: 2549, cap: 5000000, biz: 'ก่อสร้างอาคาร'}, n: 9, amount: 21480000, top: {name: 'โรงเรียนบ้านหนองบัว', share: .23}},
 {id: 'co5', cid: '0107557000394', name: 'บริษัท เอเชีย ไอที โซลูชั่น จำกัด (มหาชน)', dbd: {type: 'บริษัทมหาชนจำกัด', status: 'ยังดำเนินกิจการอยู่', province: 'กรุงเทพมหานคร', reg: 2557, cap: 240000000, biz: 'บริการด้านเทคโนโลยีสารสนเทศ'}, n: 27, amount: 96350000, top: {name: 'กรมการปกครอง', share: .38}},
 {id: 'co6', cid: '0105546102215', name: 'บริษัท สยามเมดิคอล ซัพพลาย จำกัด', dbd: {type: 'บริษัทจำกัด', status: 'ยังดำเนินกิจการอยู่', province: 'กรุงเทพมหานคร', reg: 2546, cap: 10000000, biz: 'ขายส่งเครื่องมือแพทย์'}, n: 58, amount: 44720000, top: {name: 'โรงพยาบาลชุมแพ', share: .23}},
 {id: 'co7', cid: '0525558000163', name: 'บริษัท ลำปางพัฒนาการโยธา จำกัด', dbd: {type: 'บริษัทจำกัด', status: 'ยังดำเนินกิจการอยู่', province: 'ลำปาง', reg: 2558, cap: 2000000, biz: 'ก่อสร้างงานโยธา'}, n: 15, amount: 7930000, top: {name: 'เทศบาลนครลำปาง', share: .58}},
 {id: 'co8', cid: '0333545000287', name: 'ห้างหุ้นส่วนจำกัด ศรีสะเกษค้าวัสดุ', dbd: {type: 'ห้างหุ้นส่วนจำกัด', status: 'เลิก', province: 'ศรีสะเกษ', reg: 2545, cap: 1000000, biz: 'ขายส่งวัสดุก่อสร้าง'}, n: 3, amount: 412000, top: {name: 'องค์การบริหารส่วนตำบล หนองสาหร่าย', share: 1}},
 {id: 'co9', cid: '0305562047718', name: 'บริษัท ก วัสดุก่อสร้าง จำกัด', dbd: {type: 'บริษัทจำกัด', status: 'ยังดำเนินกิจการอยู่', province: 'นครราชสีมา', reg: 2562, cap: 1000000, biz: 'ขายส่งวัสดุก่อสร้าง'}, n: 0, amount: 0, top: null},
];
const EBID = 'ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)';
const PR = [
 {id: 'p1', pid: '68019234517', name: 'จ้างก่อสร้างถนนลาดยางแอสฟัลท์ติกคอนกรีต สายบ้านหนองบัว – บ้านโคกสูง ระยะทาง 4.2 กิโลเมตร', fy: 2568, agency: 'a1', winner: {co: 'co2'}, method: EBID, agreed: 18250000, ref: 18320000, budget: 18400000, bids: [18250000, 18290000, 18350000], sign: '2025-01-30', end: '2025-07-29', status: 'ระหว่างดำเนินการ'},
 {id: 'p2', pid: '68049876120', name: 'ซื้อวัสดุการแพทย์ชนิดใช้ครั้งเดียว จำนวน 24 รายการ', fy: 2568, agency: 'a4', winner: {co: 'co3'}, method: 'เฉพาะเจาะจง', agreed: 486000, ref: 486000, budget: 490000, bids: [486000], sign: '2025-04-21', end: '2025-05-20', status: 'สิ้นสุดสัญญา'},
 {id: 'p3', pid: '69037542615', name: 'จ้างซ่อมรถบรรทุกขยะมูลฝอย หมายเลขทะเบียน 83-9897', fy: 2569, agency: 'a2', winner: {masked: true}, method: 'เฉพาะเจาะจง', agreed: 17869, ref: 17869, budget: 17869, bids: [17869], sign: '2026-03-30', end: '2026-04-06', status: 'ระหว่างดำเนินการ'},
 {id: 'p4', pid: '66059921344', name: 'ก่อสร้างอาคารเรียนแบบ สพฐ. 104/26 ขนาด 4 ห้องเรียน', fy: 2566, agency: 'a6', winner: {co: 'co4'}, method: EBID, agreed: 4950000, ref: 5120000, budget: 5200000, bids: null, sign: '2023-06-12', end: '2024-01-08', status: 'สิ้นสุดสัญญา'},
 {id: 'p5', pid: '67019044582', name: 'ซื้อวัสดุสำนักงาน ประจำปีงบประมาณ 2567', fy: 2567, agency: 'a3', winner: {co: 'co1'}, method: 'เฉพาะเจาะจง', agreed: 24750, ref: 24750, budget: 25000, bids: null, sign: '2023-11-14', end: '2023-11-28', status: 'สิ้นสุดสัญญา'},
 {id: 'p6', pid: '69028815307', name: 'จ้างพัฒนาระบบบริหารจัดการข้อมูลทะเบียนราษฎร ระยะที่ 2', fy: 2569, agency: 'a5', winner: {co: 'co5'}, method: 'คัดเลือก', agreed: 3036000, ref: 3000000, budget: 3100000, bids: [3036000, 3090000], sign: '2026-01-15', end: '2026-09-30', status: 'ระหว่างดำเนินการ'},
 {id: 'p7', pid: '68112045769', name: 'ซื้อเครื่องติดตามสัญญาณชีพผู้ป่วย จำนวน 6 เครื่อง', fy: 2568, agency: 'a4', winner: {co: 'co6'}, method: EBID, agreed: 1284000, ref: 1350000, budget: 1350000, bids: [1284000, 1302000, 1319500, 1347000], sign: '2025-08-05', end: '2025-10-04', status: 'สิ้นสุดสัญญา'},
 {id: 'p8', pid: '69060317728', name: 'ก่อสร้างรางระบายน้ำคอนกรีตเสริมเหล็ก ถนนพหลโยธิน ซอย 7', fy: 2569, agency: 'a10', winner: {co: 'co7'}, method: EBID, agreed: 2415000, ref: 2480000, budget: 2500000, bids: [2415000, 2463000], sign: '2026-05-11', end: '2026-10-08', status: 'ระหว่างดำเนินการ'},
];
const AG = [
 {id: 'a1', name: 'สำนักก่อสร้างทาง ก', parent: 'กรมทางหลวงชนบท', type: 'ราชการส่วนกลาง', prov: 'นครราชสีมา', y: [2565, 2569], n: 48, amount: 412700000, winners: 19, top: {co: 'co2', share: .17}, top5: .61, method: [EBID, .71]},
 {id: 'a2', name: 'องค์การบริหารส่วนตำบล หนองสาหร่าย', parent: 'กรมส่งเสริมการปกครองท้องถิ่น', type: 'อปท.', prov: 'นครราชสีมา', y: [2565, 2569], n: 214, amount: 9860000, winners: 37, top: {masked: true, share: .17}, top5: .48, method: ['เฉพาะเจาะจง', .93]},
 {id: 'a3', name: 'เทศบาลเมืองน่าน', parent: 'กรมส่งเสริมการปกครองท้องถิ่น', type: 'อปท.', prov: 'น่าน', y: [2565, 2569], n: 1284, amount: 86420000, winners: 152, top: {name: 'บริษัท น่านรุ่งโรจน์ก่อสร้าง จำกัด', share: .12}, top5: .34, method: ['เฉพาะเจาะจง', .88]},
 {id: 'a4', name: 'โรงพยาบาลชุมแพ', parent: 'สำนักงานปลัดกระทรวงสาธารณสุข', type: 'ราชการส่วนกลาง', prov: 'ขอนแก่น', y: [2565, 2569], n: 2390, amount: 158340000, winners: 211, top: {co: 'co6', share: .13}, top5: .41, method: ['เฉพาะเจาะจง', .82]},
 {id: 'a5', name: 'กรมการปกครอง', parent: 'กระทรวงมหาดไทย', type: 'ราชการส่วนกลาง', prov: 'กรุงเทพมหานคร', y: [2565, 2569], n: 6120, amount: 3254000000, winners: 1460, top: {name: 'บริษัท ไทยดิจิทัลเซอร์วิส จำกัด', share: .09}, top5: .27, method: [EBID, .64]},
 {id: 'a6', name: 'โรงเรียนบ้านหนองบัว', parent: 'สำนักงานเขตพื้นที่การศึกษาประถมศึกษานครราชสีมา เขต 1', type: 'ราชการส่วนกลาง', prov: 'นครราชสีมา', y: [2565, 2569], n: 37, amount: 6120000, winners: 14, top: {co: 'co4', share: .81}, top5: .93, method: [EBID, .44]},
 {id: 'a7', name: 'โรงเรียนบ้านหนองบัว', parent: 'สำนักงานเขตพื้นที่การศึกษาประถมศึกษาขอนแก่น เขต 3', type: 'ราชการส่วนกลาง', prov: 'ขอนแก่น', y: [2566, 2569], n: 22, amount: 1436000, winners: 9, top: {name: 'ห้างหุ้นส่วนจำกัด ชุมแพบริการ', share: .34}, top5: .82, method: ['เฉพาะเจาะจง', .95]},
 {id: 'a8', name: 'การประปาส่วนภูมิภาคเขต 6', parent: 'กระทรวงมหาดไทย', type: 'รัฐวิสาหกิจ', prov: 'ขอนแก่น', y: [2565, 2569], n: 845, amount: 512600000, winners: 96, top: {name: 'บริษัท อีสานท่อและวาล์ว จำกัด', share: .21}, top5: .55, method: [EBID, .58]},
 {id: 'a9', name: 'ศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอเมืองน่าน', parent: 'กรมส่งเสริมการเรียนรู้', type: null, prov: 'น่าน', y: [2567, 2569], n: 11, amount: 386000, winners: 6, top: {name: 'ห้างหุ้นส่วนจำกัด น่านพาณิชย์', share: .29}, top5: .9, method: ['เฉพาะเจาะจง', 1]},
 {id: 'a10', name: 'เทศบาลนครลำปาง', parent: 'กรมส่งเสริมการปกครองท้องถิ่น', type: 'อปท.', prov: 'ลำปาง', y: [2565, 2569], n: 930, amount: 61250000, winners: 118, top: {co: 'co7', share: .08}, top5: .29, method: ['เฉพาะเจาะจง', .86]},
];
// co-bid counts come from bid data, which exists only for fiscal 2568–2569
const PE = [
 {id: 'A17', cos: ['co2', 'co4', 'co9'], cobid: {cos: 2, times: 5}},
 {id: 'G48', cos: ['co2', 'co7', 'co8', 'co9'], cobid: {cos: 2, times: 1}},
 {id: 'C22', cos: ['co6', 'co5'], cobid: {cos: 2, times: 2}},
 {id: 'D09', cos: ['co7', 'co8'], cobid: {cos: 0, times: 0}},
 {id: 'B04', cos: ['co1'], cobid: {cos: 0, times: 0}},
 {id: 'F15', cos: ['co5'], cobid: {cos: 0, times: 0}},
 {id: 'E31', cos: ['co9'], cobid: {cos: 0, times: 0}},
];
const byId = (list, id) => list.find(x => x.id === id);
const co = id => byId(CO, id), ag = id => byId(AG, id);
const peopleOf = p => p.cos.map(co);
const winning = p => peopleOf(p).filter(c => c.n > 0);

// ---------- tabs ----------
const TABS = {
 companies: {label: 'บริษัท', icon: 'i-company', total: '11,807', tone: 'blue',
  sorts: [['n', 'จำนวนสัญญามากสุด', (a, b) => b.n - a.n], ['amount', 'มูลค่าสูงสุด', (a, b) => b.amount - a.amount], ['name', 'ชื่อ ก–ฮ', (a, b) => a.name.localeCompare(b.name, 'th')]],
  rows: () => CO.filter(c => !S.withContracts || c.n > 0), text: c => c.name + ' ' + c.cid},
 projects: {label: 'โครงการ', icon: 'i-project', total: '24.8 ล้าน', tone: 'orange',
  sorts: [['sign', 'วันลงนามล่าสุด', (a, b) => b.sign.localeCompare(a.sign)], ['agreed', 'ราคาสูงสุด', (a, b) => b.agreed - a.agreed]],
  rows: () => PR, text: p => p.name + ' ' + p.pid + ' ' + ag(p.agency).name},
 agencies: {label: 'หน่วยงาน', icon: 'i-agency', total: '74,661', tone: 'purple',
  sorts: [['amount', 'มูลค่ารวมสูงสุด', (a, b) => b.amount - a.amount], ['n', 'จำนวนสัญญามากสุด', (a, b) => b.n - a.n], ['name', 'ชื่อ ก–ฮ', (a, b) => a.name.localeCompare(b.name, 'th')]],
  rows: () => AG, text: a => a.name + ' ' + a.parent},
 people: {label: 'บุคคล', icon: 'i-person', total: '143,493', tone: 'green',
  sorts: [['cos', 'จำนวนบริษัทมากสุด', (a, b) => b.cos.length - a.cos.length], ['win', 'ได้งานรัฐมากสุด', (a, b) => winning(b).length - winning(a).length]],
  rows: () => PE, text: p => 'กรรมการ #' + p.id},
};
const tone = k => `--tb:var(--m-tile-${TABS[k].tone}-bg);--tc:var(--m-tile-${TABS[k].tone}-ink)`;

const S = {tab: 'companies', q: '', sort: {}, sel: {}, withContracts: true, loading: false, holdLoading: false, sheet: false};
const mobile = () => matchMedia('(max-width:768px)').matches;

function visibleRows(k = S.tab) {
 const T = TABS[k], q = S.q.trim().toLowerCase();
 const sort = T.sorts.find(s => s[0] === (S.sort[k] || T.sorts[0][0]))[2];
 return T.rows().filter(r => !q || T.text(r).toLowerCase().includes(q)).sort(sort);
}

// ---------- list rows (one shell, per-tab content) ----------
function rowHTML(k, r) {
 let title, meta, right;
 if (k === 'companies') { title = r.name; meta = [r.cid]; right = `<b>${num(r.n)}</b><small>สัญญา</small>`; }
 if (k === 'projects') { title = r.name; meta = [ag(r.agency).name, 'ปีงบ ' + r.fy, r.method]; right = `<b>${money(r.agreed)}</b><small class="rv-tag sm-pill">${r.status}</small>`; }
 if (k === 'agencies') { title = r.name; meta = [r.parent, r.prov]; right = `<b>${money(r.amount)}</b><small>${num(r.n)} สัญญา</small>`; }
 if (k === 'people') { title = 'กรรมการ #' + r.id; meta = [`เป็นกรรมการ ${r.cos.length} บริษัท`]; right = `<b>${winning(r).length}</b><small>บริษัทได้งานรัฐ</small>`; }
 const sel = S.sel[k] === r.id;
 return `<button type="button" class="rc sm-row${k === 'projects' ? ' clamp' : ''}${sel ? ' sel' : ''}" role="option" aria-selected="${sel}" data-id="${r.id}">
  <span class="rc-main"><strong class="sm-rt">${esc(title)}</strong><span class="rc-meta">${meta.map(m => `<span>${esc(m)}</span>`).join('')}</span></span>
  <span class="rc-num">${right}</span></button>`;
}

// ---------- panel building blocks (shared by every tab) ----------
const src = s => `<span class="sm-src">${s}</span>`;
const pill = (t, typed) => `<span class="rv-tag${typed ? ' type' : ''}">${typed ? '<i></i>' : ''}${esc(t)}</span>`;
// field: [label, valueHTML|null, note?, tip?]; null value renders "—" and keeps the row
const field = ([label, value, note, tip]) => `<div><dt>${esc(label)}${tip ? `<span class="sm-tip" tabindex="0" role="note" aria-label="${esc(tip)}" data-tip="${esc(tip)}">${icon('i-info')}</span>` : ''}</dt>
 <dd${value == null ? ' class="none"' : ''}>${value == null ? DASH : value}</dd>${note ? `<p class="sm-fnote">${esc(note)}</p>` : ''}</div>`;
const group = (title, sources, fields, note = '') => `<section class="sm-group"><h4 class="sm-gh">${esc(title)}<span>${sources.map(src).join('')}</span></h4>${note}
 <dl class="rv-fields sm-fields">${fields.map(field).join('')}</dl></section>`;
const link = (k, id, text) => `<button type="button" class="sm-link" data-goto="${k}:${id}">${esc(text)}</button>`;
const winnerHTML = w => w.masked ? esc(MASKED) : co(w.co).dbd ? link('companies', w.co, co(w.co).name) : esc(co(w.co).name);
const winnerText = w => w.masked ? MASKED : co(w.co).name;

function shell({k, title, pills, summary, flags = '', body, sources, foot = true, actions}) {
 return `<button type="button" class="sm-back" data-back>${icon('i-left')}ผลการค้นหา</button>
  <h2 class="rv-title" tabindex="-1">${esc(title)}</h2>
  <div class="rv-tags" style="${tone(k)}">${pills.join('')}</div>
  <p class="sm-sum">${summary}</p>${flags}
  ${body}
  <p class="sm-srcs">${sources.map(([s, t]) => `${src(s)}<span>${esc(t)}</span>`).join('')}</p>
  ${foot ? `<p class="sm-foot">${FOOT}</p>` : ''}
  <div class="rv-actions sm-actions">${actions.map(([t, primary], i) => `<button type="button" class="btn${primary ? ' primary' : ''}">${esc(t)}</button>`).join('')}</div>`;
}
const SOURCES = [['DBD', 'ทะเบียน ณ ' + beDate(DBD_AS_OF)], ['e-GP', 'ปีงบ 2565–2569'], ['ระบบคำนวณ', 'คำนวณจากสองแหล่ง']];

// ---------- panels ----------
function companyPanel(c) {
 const d = c.dbd, share = c.top && (c.top.share === 1 ? `ทั้งหมดจาก${c.top.name}` : `${pct(c.top.share)} มาจาก${c.top.name}`);
 const reg = group('ข้อมูลทะเบียน', ['DBD'], [
  ['เลขทะเบียน', d ? c.cid : null], ['ประเภท', d?.type], ['สถานะ', d?.status], ['จังหวัด', d?.province],
  ['ปีจดทะเบียน', d ? String(d.reg) : null], ['ทุนจดทะเบียน', d ? money(d.cap) : null], ['ประเภทธุรกิจ', d?.biz]],
  d ? '' : `<p class="sm-inline">${icon('i-info')}ยังไม่มีข้อมูลทะเบียน DBD</p>`);
 const egp = group('ข้อมูลจัดซื้อจัดจ้าง', ['e-GP', 'ระบบคำนวณ'], [
  ['จำนวนสัญญา', num(c.n)], ['มูลค่าสัญญารวม', c.n ? money(c.amount) : null],
  ['หน่วยงานหลัก', c.top ? esc(c.top.name) : null, c.top ? `${pct(c.top.share)} ของมูลค่าสัญญาของบริษัทนี้` : '']]);
 return shell({k: 'companies', title: c.name,
  pills: d ? [pill(d.type, 1), pill(d.status)] : [pill('ไม่มีข้อมูลทะเบียน')],
  summary: c.n ? `ได้งาน ${num(c.n)} สัญญา รวม ${money(c.amount)} ${share}` : 'ยังไม่พบสัญญาในข้อมูล e-GP',
  body: reg + egp, sources: d ? SOURCES : SOURCES.slice(1), actions: [['เปิดหน้าบริษัท', 1], ['ดูในกราฟความสัมพันธ์']]});
}
function diffText(p) {
 const d = (p.agreed - p.ref) / p.ref;
 return Math.abs(d) < 0.0005 ? 'เท่าราคากลาง' : `${d < 0 ? 'ต่ำกว่า' : 'สูงกว่า'}ราคากลาง ${Math.abs(d * 100).toFixed(1)}%`;
}
function projectPanel(p) {
 const a = ag(p.agency), hasBids = p.fy >= 2568 && p.bids;
 const flags = [p.method === 'เฉพาะเจาะจง' && 'วิธีเฉพาะเจาะจง', p.agreed / p.budget >= NEAR_BUDGET && 'ราคาใกล้วงเงินงบประมาณ', hasBids && p.bids.length === 1 && 'ผู้เสนอราคารายเดียว'].filter(Boolean);
 const verb = p.name.startsWith('ซื้อ') ? 'ซื้อจาก' : 'จ้าง';
 const tip = 'ข้อมูลผู้เสนอราคามีเฉพาะปีงบ 2568–2569';
 const info = group('ข้อมูลโครงการ', ['e-GP'], [
  ['เลขโครงการ', p.pid], ['ปีงบประมาณ', String(p.fy)], ['หน่วยงาน', link('agencies', a.id, a.name)], ['จังหวัดของหน่วยงาน', esc(a.prov)],
  ['ผู้ชนะ', winnerHTML(p.winner), p.winner.masked ? 'ไม่แสดงชื่อและเลขประจำตัวของบุคคลธรรมดา' : !co(p.winner.co).dbd ? 'ยังไม่มีข้อมูลทะเบียน DBD จึงไม่มีลิงก์' : ''],
  ['วิธีจัดหา', esc(p.method)], ['วันลงนาม', beDate(p.sign)], ['วันสิ้นสุดสัญญา', beDate(p.end)]]);
 const price = group('ราคาและการแข่งขัน', ['e-GP', 'ระบบคำนวณ'], [
  ['ราคาที่ตกลง', money(p.agreed)], ['ราคากลาง', money(p.ref), diffText(p)], ['วงเงินงบประมาณ', money(p.budget)],
  ['จำนวนผู้เสนอราคา', hasBids ? `${p.bids.length} ราย` : null, '', hasBids ? '' : tip]]);
 return shell({k: 'projects', title: p.name, pills: [pill(p.status, 1), pill(p.method)],
  summary: `${esc(a.name)} ${verb} ${esc(winnerText(p.winner))} ${money(p.agreed)} ${diffText(p)}${hasBids ? ` จากผู้เสนอราคา ${p.bids.length} ราย` : ''}`,
  flags: flags.length ? `<div class="sm-flags"><span>สิ่งที่น่าสนใจ</span>${flags.map(f => `<em>${f}</em>`).join('')}</div>` : '',
  body: info + price, sources: SOURCES.slice(1), actions: [['เปิดหน้าโครงการ', 1], ['ดูในกราฟความสัมพันธ์']]});
}
function agencyPanel(a) {
 const t = a.top, topName = t.masked ? MASKED : t.co ? co(t.co).name : t.name;
 const topHTML = `${t.co && co(t.co).dbd ? link('companies', t.co, topName) : esc(topName)} · ${pct(t.share)}`;
 const info = group('ข้อมูลหน่วยงาน', ['e-GP', 'ระบบคำนวณ'], [
  ['ประเภทหน่วยงาน', a.type ? esc(a.type) : null], ['สังกัด', esc(a.parent)], ['จังหวัดหลัก', esc(a.prov)], ['ช่วงปีงบที่มีข้อมูล', `${a.y[0]}–${a.y[1]}`]]);
 const deal = group('สรุปสัญญา', ['e-GP', 'ระบบคำนวณ'], [
  ['จำนวนสัญญา', num(a.n)], ['มูลค่ารวม', money(a.amount)], ['จำนวนผู้ได้งาน', `${num(a.winners)} ราย`, 'นับผู้ค้าบุคคลธรรมดาแยกรายตามเลขประจำตัว'],
  ['ผู้ได้งานรายใหญ่สุด', topHTML], ['5 รายแรกรวม', pct(a.top5)], ['วิธีจัดหาหลัก', `${esc(a.method[0])} · ${pct(a.method[1])}`]]);
 return shell({k: 'agencies', title: a.name, pills: a.type ? [pill(a.type, 1)] : [],
  summary: `ปีงบ ${a.y[0]}–${a.y[1]} มี ${num(a.n)} สัญญา รวม ${money(a.amount)} กับผู้ได้งาน ${num(a.winners)} ราย รายใหญ่สุดได้ ${pct(t.share)} ของมูลค่า`,
  body: info + deal, sources: SOURCES.slice(1), actions: [['เปิดหน้าหน่วยงาน', 1], ['ดูในกราฟความสัมพันธ์']]});
}
function personPanel(p) {
 const cs = peopleOf(p), w = winning(p), total = w.reduce((s, c) => s + c.amount, 0);
 const grid = group('สรุปจากทะเบียนและสัญญา', ['DBD', 'e-GP', 'ระบบคำนวณ'], [
  ['จำนวนบริษัทที่เกี่ยวข้อง', `${cs.length} บริษัท`], ['บริษัทที่ได้งานรัฐ', `${w.length} บริษัท`],
  ['มูลค่าสัญญารวมของบริษัทเหล่านั้น', w.length ? money(total) : null],
  ['เคยเสนอราคางานเดียวกัน', `${p.cobid.times} ครั้ง`, 'ข้อมูลการเสนอราคามีเฉพาะปีงบ 2568–2569']]);
 const list = `<h4 class="sm-gh">บริษัทที่เกี่ยวข้อง<span>${src('DBD')}</span></h4><ul class="sm-cos">${cs.map(c => `<li>${link('companies', c.id, c.name)}${pill(c.dbd.status)}<b>${num(c.n)} สัญญา</b></li>`).join('')}</ul>
  <p class="sm-fnote">รายชื่อ ณ วันที่ ${beDate(DBD_AS_OF)} (ทะเบียน DBD)</p>
  <p class="sm-notice">${icon('i-info')}จับคู่จากทะเบียน DBD · ${FOOT}</p>`;
 const sum = p.cobid.times ? `เป็นกรรมการ ${cs.length} บริษัท ซึ่ง ${p.cobid.cos} บริษัทเคยเสนอราคางานเดียวกัน ${p.cobid.times} ครั้ง` : `เป็นกรรมการ ${cs.length} บริษัท ได้งานรัฐ ${w.length} บริษัท`;
 return shell({k: 'people', title: 'กรรมการ #' + p.id, pills: [pill('ข้อมูลไม่ระบุตัวตน', 1)], summary: sum, body: grid + list,
  sources: SOURCES, foot: false, actions: [['ดูในกราฟความสัมพันธ์', 1], ['หาเส้นทาง']]});
}
const PANEL = {companies: [CO, companyPanel], projects: [PR, projectPanel], agencies: [AG, agencyPanel], people: [PE, personPanel]};

const SKELETON = `<div class="sm-skel" aria-label="กำลังโหลดสรุป" role="status"><i class="w60 h28"></i><i class="w30"></i><i class="w90"></i><i class="w70"></i>
 <div class="sm-skel-grid">${'<i></i>'.repeat(8)}</div><i class="w50"></i></div>`;
const PLACEHOLDER = `<div class="sm-empty-side"><strong>เลือกรายการทางซ้าย</strong><p>สรุปของรายการที่เลือกจะแสดงที่นี่</p></div>`;

// ---------- render ----------
function renderTabs() {
 $('#sm-tabs').innerHTML = Object.entries(TABS).map(([k, T]) => {
  const n = S.q ? num(visibleRows(k).length) : T.total;
  return `<button type="button" role="tab" class="rs-tab" data-tab="${k}" aria-selected="${S.tab === k}" style="${tone(k)}">${icon(T.icon)}${T.label} <b>${n}</b></button>`;
 }).join('');
}
function renderList() {
 const T = TABS[S.tab], rows = visibleRows(), cur = S.sort[S.tab] || T.sorts[0][0];
 $('#sm-lh').innerHTML = `${S.tab === 'companies' ? `<button type="button" class="sm-chip" data-wc aria-pressed="${S.withContracts}">${S.withContracts ? icon('i-check') : ''}เฉพาะที่มีสัญญา</button>` : ''}
  <label class="rs-sort">เรียงตาม<select data-sort aria-label="เรียงลำดับ">${T.sorts.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
 $('#sm-rows').innerHTML = rows.length ? rows.map(r => rowHTML(S.tab, r)).join('') : `<div class="rs-nodata"><strong>ไม่พบข้อมูลที่ตรงกับ “${esc(S.q)}”</strong><p>ใน${T.label} ลองตรวจตัวสะกด ใช้คำที่สั้นลง หรือค้นด้วยเลข 13 หลัก</p>
  <div class="rs-nact"><button type="button" class="btn" data-clearq>ล้างคำค้น</button></div></div>`;
}
function renderPanel() {
 const side = $('#sm-side'), rows = visibleRows();
 const [list, build] = PANEL[S.tab], r = byId(list, S.sel[S.tab]);
 side.classList.toggle('open', mobile() && S.sheet && !!r);
 side.innerHTML = !r || !rows.length ? PLACEHOLDER : (S.loading || S.holdLoading) ? `<button type="button" class="sm-back" data-back>${icon('i-left')}ผลการค้นหา</button>${SKELETON}` : build(r);
 side.scrollTop = 0;
}
function render() {
 if (!mobile() && !visibleRows().some(r => r.id === S.sel[S.tab])) S.sel[S.tab] = visibleRows()[0]?.id; // desktop: always show something
 renderTabs(); renderList(); renderPanel();
}

let loadTimer;
function select(k, id, focus) {
 S.tab = k; S.sel[k] = id; S.sheet = true; S.loading = true; render();
 clearTimeout(loadTimer);
 loadTimer = setTimeout(() => { S.loading = false; renderPanel(); if (focus || mobile()) $('#sm-side .rv-title')?.focus(); }, 280); // fake fetch so the skeleton is visible
}

// ---------- events ----------
document.addEventListener('click', ev => {
 const t = ev.target.closest('[data-tab],[data-id],[data-goto],[data-back],[data-wc],[data-clearq]'); if (!t) return;
 if (t.dataset.tab) { S.tab = t.dataset.tab; S.sheet = false; render(); return; }
 if (t.dataset.id) { select(S.tab, t.dataset.id); return; }
 if (t.dataset.goto) { const [k, id] = t.dataset.goto.split(':'); S.q = ''; $('#sm-q').value = ''; if (k === 'companies' && !co(id).n) S.withContracts = false; select(k, id, true); return; }
 if (t.hasAttribute('data-back')) { S.sheet = false; renderPanel(); $(`#sm-rows [data-id="${S.sel[S.tab]}"]`)?.focus(); return; }
 if (t.hasAttribute('data-wc')) { S.withContracts = !S.withContracts; render(); return; }
 if (t.hasAttribute('data-clearq')) { S.q = ''; $('#sm-q').value = ''; render(); }
});
document.addEventListener('change', ev => {
 if (ev.target.matches('[data-sort]')) { S.sort[S.tab] = ev.target.value; renderList(); return; }
 if (ev.target.id === 'sm-state') {
  const v = ev.target.value; S.holdLoading = v === 'loading'; S.q = v === 'empty' ? 'ไม่มีชื่อนี้ในข้อมูล' : ''; $('#sm-q').value = S.q;
  if (v.includes(':')) { const [k, id] = v.split(':'); select(k, id); } else render();
 }
});
$('#sm-search').addEventListener('submit', ev => { ev.preventDefault(); S.q = $('#sm-q').value; S.sheet = false; render(); });
$('#sm-q').addEventListener('input', ev => { S.q = ev.target.value; render(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && S.sheet && mobile()) { S.sheet = false; renderPanel(); } });
matchMedia('(max-width:768px)').addEventListener('change', renderPanel);
render();
