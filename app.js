/* ================= Al-Magd Center OS — core (open access) ================= */
'use strict';
const CFG = { url:'https://lqsfohecdodmfmahfbjj.supabase.co', key:'sb_publishable_g9eveZb7xJU1dzShUi8Nmw_rpcmbiyH' };
const sb = supabase.createClient(CFG.url, CFG.key, { auth:{ persistSession:false, autoRefreshToken:false } });

const S = { lang:'ar', route:'home', dash:null, students:{ q:'', gov:'', batch:'', status:'', page:0, size:25 } };

const $  = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = n => (n===null||n===undefined||n==='')?'—':Number(n).toLocaleString('en-US');
const money = n => nf(Math.round(Number(n||0)));
const compact = n => { n=Number(n||0); if(n>=1e9) return (n/1e9).toFixed(2)+'B'; if(n>=1e6) return (n/1e6).toFixed(2)+'M'; if(n>=1e3) return (n/1e3).toFixed(1)+'K'; return nf(n); };
const initials = name => { const p=String(name||'؟').trim().split(/\s+/); return (p[0]||'')[0]+((p[1]||'')[0]||''); };
const dt = v => v ? new Date(v).toLocaleDateString(S.lang==='ar'?'ar-EG':'en-GB',{year:'numeric',month:'short',day:'numeric'}) : '—';
const el = (html)=>{ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };

const ICONS = {
  home:'<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  users:'<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.9"/><path d="M16 3.1a4 4 0 010 7.8"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
  layers:'<path d="M12 2l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
  cap:'<path d="M22 9L12 4 2 9l10 5 10-5z"/><path d="M6 11.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5"/>',
  check:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>',
  wallet:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M16 15h2"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="M8.2 13.9L7 22l5-3 5 3-1.2-8.1"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 010 18a15 15 0 010-18z"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2V21a2 2 0 11-4 0v-.1A1.7 1.7 0 004 19.4a2 2 0 11-2.8-2.8l.1-.1A1.7 1.7 0 003 13.6H3a2 2 0 110-4h.1A1.7 1.7 0 004.6 7a2 2 0 112.8-2.8l.1.1A1.7 1.7 0 0010 3V3a2 2 0 114 0v.1a1.7 1.7 0 002.9 1.2l.1-.1A2 2 0 1120.4 7l-.1.1A1.7 1.7 0 0021 10h.1a2 2 0 110 4H21a1.7 1.7 0 00-1.6 1z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  refresh:'<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/>',
  x:'<path d="M18 6L6 18M6 6l12 12"/>',
  arrow:'<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  building:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M9 16h6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone:'<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>'
};
const ico = (k,cls='')=>`<svg viewBox="0 0 24 24" class="${cls}">${ICONS[k]||''}</svg>`;

const DICT = {
  ar:{ home:'الرئيسية', students:'الطلاب', courses:'الكورسات والمجموعات', crm:'العملاء والمبيعات', instructors:'المدربون',
    attendance:'الحضور والامتحانات', finance:'المالية', certificates:'الشهادات', portal:'بوابة الطالب', site:'الموقع والحجز',
    reports:'التقارير', settings:'الإعدادات', overview:'نظرة عامة على المركز', soon:'قريبًا',
    studentsCrumb:'سجل المتدربين الكامل', coursesCrumb:'البرامج والدفعات' },
  en:{ home:'Home', students:'Students', courses:'Courses & Groups', crm:'CRM & Sales', instructors:'Instructors',
    attendance:'Attendance & Exams', finance:'Finance', certificates:'Certificates', portal:'Student Portal', site:'Website & Booking',
    reports:'Reports', settings:'Settings', overview:'Center overview', soon:'Soon',
    studentsCrumb:'Full trainee registry', coursesCrumb:'Programs and cohorts' }
};
const t = k => (DICT[S.lang]||DICT.ar)[k] || k;

function toast(msg, err=false){
  const box=$('#toasts'); if(!box) return;
  const n=el(`<div class="toast ${err?'err':''}">${ico(err?'x':'check')}<span>${esc(msg)}</span></div>`);
  box.appendChild(n);
  setTimeout(()=>{ n.style.transition='.3s'; n.style.opacity='0'; n.style.transform='translateY(10px)'; setTimeout(()=>n.remove(),320); }, 3800);
}

const NAV = [
  { g:'الرئيسية', gEn:'Main', items:[ {id:'home', ar:'الرئيسية', en:'Home', icon:'home', built:true} ] },
  { g:'التشغيل', gEn:'Operations', items:[
    {id:'crm', ar:'العملاء والمبيعات', en:'CRM & Sales', icon:'target'},
    {id:'students', ar:'الطلاب', en:'Students', icon:'users', built:true},
    {id:'courses', ar:'الكورسات والمجموعات', en:'Courses & Groups', icon:'book', built:true},
    {id:'instructors', ar:'المدربون', en:'Instructors', icon:'cap'},
    {id:'attendance', ar:'الحضور والامتحانات', en:'Attendance & Exams', icon:'check'} ]},
  { g:'المالية والنتائج', gEn:'Money & outcomes', items:[
    {id:'finance', ar:'المالية', en:'Finance', icon:'wallet'},
    {id:'certificates', ar:'الشهادات', en:'Certificates', icon:'award'},
    {id:'reports', ar:'التقارير', en:'Reports', icon:'chart'} ]},
  { g:'الواجهات', gEn:'Front ends', items:[
    {id:'site', ar:'الموقع والحجز', en:'Website & Booking', icon:'globe'},
    {id:'portal', ar:'بوابة الطالب', en:'Student Portal', icon:'layers'},
    {id:'settings', ar:'الإعدادات', en:'Settings', icon:'settings'} ]}
];

function renderNav(){
  const nav=$('#nav'); if(!nav) return;
  nav.innerHTML = NAV.map(gr=>`
    <div class="nav-group">${esc(S.lang==='ar'?gr.g:gr.gEn)}</div>
    ${gr.items.map(it=>`<button class="nav-item ${S.route===it.id?'active':''}" data-route="${it.id}">
      ${ico(it.icon)}<span>${esc(S.lang==='ar'?it.ar:it.en)}</span>${it.built?'':'<i class="ni-badge">'+t('soon')+'</i>'}
    </button>`).join('')}`).join('');
  $$('.nav-item',nav).forEach(b=>b.onclick=()=>{ setRoute(b.dataset.route); $('#sidebar').classList.remove('open'); });
}

function setRoute(id){
  S.route=id; renderNav();
  const item = NAV.flatMap(g=>g.items).find(i=>i.id===id) || {ar:'الرئيسية',en:'Home'};
  $('#pageTitle').textContent = S.lang==='ar'?item.ar:item.en;
  const crumbs={home:t('overview'), students:t('studentsCrumb'), courses:t('coursesCrumb')};
  $('#pageCrumb').textContent = crumbs[id] || (S.lang==='ar'?'وحدة تحت التنفيذ':'Module in progress');
  const view=$('#view');
  view.innerHTML=''; view.style.animation='none'; void view.offsetWidth; view.style.animation='';
  if(id==='home') renderHome(view);
  else if(id==='students') renderStudents(view);
  else if(id==='courses') renderCourses(view);
  else renderSoon(view,item);
  window.scrollTo({top:0,behavior:'smooth'});
}

function countUp(node, to, opts={}){
  const dur=opts.dur||1100, start=performance.now(), from=0;
  const fmt=opts.fmt||(v=>nf(Math.round(v)));
  function step(now){
    const p=Math.min(1,(now-start)/dur), e=1-Math.pow(1-p,3);
    node.textContent = fmt(from+(to-from)*e);
    if(p<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function barChart(rows, gold){
  const max=Math.max(...rows.map(r=>r.n),1);
  return `<div class="bars ${gold?'gold':''}">${rows.map((r,i)=>`
    <div class="bar-row"><span class="lbl">${esc(r.g||r.k||'—')}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${Math.max(3,(r.n/max)*100)}%;animation-delay:${i*55}ms"></span></span>
      <span class="val">${nf(r.n)}</span></div>`).join('')}</div>`;
}

function areaChart(points){
  if(!points.length) return '<div class="empty">لا توجد بيانات</div>';
  const W=560,H=170,pad=26;
  const max=Math.max(...points.map(p=>p.n),1), min=0;
  const x=i=> pad + i*((W-pad*2)/Math.max(1,points.length-1));
  const y=v=> H-pad - ((v-min)/(max-min||1))*(H-pad*2);
  const line=points.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(p.n).toFixed(1)}`).join(' ');
  const area=`${line} L${x(points.length-1)},${H-pad} L${x(0)},${H-pad} Z`;
  return `<div class="spark-wrap"><svg class="area-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16c79a" stop-opacity=".55"/><stop offset="1" stop-color="#16c79a" stop-opacity="0"/></linearGradient></defs>
    <path class="area-fill" d="${area}"/><path class="area-line" d="${line}"/>
    ${points.map((p,i)=>`<circle class="area-dot" cx="${x(i)}" cy="${y(p.n)}" r="3.4"/>
      <text class="area-lbl" x="${x(i)}" y="${H-6}" text-anchor="middle">${esc(p.k)}</text>`).join('')}
  </svg></div>`;
}

function donutChart(parts){
  const total=parts.reduce((a,b)=>a+b.n,0)||1;
  const R=52, C=2*Math.PI*R; let off=0;
  const rings=parts.map(p=>{
    const len=(p.n/total)*C, seg=`<circle cx="66" cy="66" r="${R}" stroke="${p.c}" stroke-dasharray="${len-3} ${C-len+3}" stroke-dashoffset="${-off}"/>`;
    off+=len; return seg;
  }).join('');
  return `<div class="donut-wrap"><svg class="donut" viewBox="0 0 132 132"><circle class="dg" cx="66" cy="66" r="${R}"/>${rings}</svg>
    <div class="legend">${parts.map(p=>`<div><i style="background:${p.c}"></i>${esc(p.k)}<b>${nf(p.n)}</b></div>`).join('')}</div></div>`;
}

/* ---------- boot ---------- */
async function init(){
  const boot=$('#boot');
  $('#app').hidden=false;
  $('#userName').textContent='محمود سليم';
  $('#userRole').textContent='مالك المركز';
  $('#userAv').textContent='م';
  renderNav(); setRoute('home');
  startClock(); wireShell();
  setTimeout(()=>{ boot.classList.add('gone'); setTimeout(()=>boot.remove(),700); }, 700);
}

function wireShell(){
  $('#collapseBtn')?.addEventListener('click',()=>$('#app').classList.toggle('collapsed'));
  $('#burger')?.addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
  $('#refreshBtn')?.addEventListener('click',()=>{ setRoute(S.route); toast('تم تحديث البيانات'); });
  $('#langBtn')?.addEventListener('click',()=>{
    S.lang = S.lang==='ar'?'en':'ar';
    document.documentElement.lang=S.lang; document.documentElement.dir = S.lang==='ar'?'rtl':'ltr';
    $('#langBtn span').textContent = S.lang==='ar'?'EN':'AR';
    renderNav(); setRoute(S.route);
  });
  $('#searchBox')?.addEventListener('click', openPalette);
  $('#paletteBg')?.addEventListener('click', closePalette);
  document.addEventListener('keydown', e=>{
    if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); openPalette(); }
    if(e.key==='Escape'){ closePalette(); closeDrawer(); }
  });
  $('#drawerBg')?.addEventListener('click', closeDrawer);
}

function startClock(){
  const tick=()=>{ const d=new Date(); const n=$('#clock'); if(n) n.textContent=d.toLocaleTimeString(S.lang==='ar'?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit'}); };
  tick(); setInterval(tick,20000);
}

/* ---------- palette ---------- */
let palTimer=null;
function openPalette(){ $('#paletteWrap').hidden=false; const i=$('#palInput'); i.value=''; i.focus(); $('#palResults').innerHTML='<div class="pal-empty">اكتب حرفين على الأقل للبحث في سجل المتدربين…</div>'; }
function closePalette(){ $('#paletteWrap').hidden=true; }
function wirePalette(){
  const inp=$('#palInput'); if(!inp) return;
  inp.oninput=()=>{ clearTimeout(palTimer); const q=inp.value.trim(); if(q.length<2){ $('#palResults').innerHTML='<div class="pal-empty">اكتب حرفين على الأقل…</div>'; return; }
    $('#palResults').innerHTML='<div class="pal-empty">بيدور…</div>';
    palTimer=setTimeout(()=>palSearch(q),260); };
}
async function palSearch(q){
  const { data, error } = await sb.rpc('mj_students',{p_q:q,p_limit:7,p_offset:0});
  const box=$('#palResults'); if(!box) return;
  const rows=(data&&data.rows)||[];
  if(error || !rows.length){ box.innerHTML='<div class="pal-empty">مفيش نتائج مطابقة</div>'; return; }
  box.innerHTML = rows.map(r=>`<div class="pal-item" data-id="${r.id}">
      <span class="pi-ico">${ico('users')}</span>
      <span>${esc(r.full_name)}</span>
      <span class="pi-end">${esc(r.governorate_clean||'—')} · ${esc(r.code||'')}</span>
    </div>`).join('');
  $$('.pal-item',box).forEach(n=>n.onclick=()=>{ closePalette(); openStudent(n.dataset.id); });
}

/* ---------- student drawer ---------- */
function closeDrawer(){ const w=$('#drawerWrap'); if(w) w.hidden=true; }
async function openStudent(id){
  const wrap=$('#drawerWrap'), dr=$('#drawer');
  wrap.hidden=false;
  dr.innerHTML = `<div class="dr-head"><div class="dr-id"><div class="dr-av sk" style="width:52px;height:52px"></div>
    <div><div class="sk" style="width:150px;height:16px"></div><div class="sk" style="width:90px;height:11px;margin-top:8px"></div></div></div></div>
    <div class="dr-body">${'<div class="sk" style="height:70px"></div>'.repeat(4)}</div>`;
  const { data:r } = await sb.rpc('mj_student',{p_id:id});
  if(!r){ dr.innerHTML='<div class="empty"><b>مش لاقي السجل</b></div>'; return; }
  const nm = r.full_name || r.full_name_clean || r.name_search || 'بدون اسم';
  const insts=[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>({ n:i, amt:r['inst_'+i], d:r['inst_'+i+'_date'] })).filter(x=>x.amt||x.d);
  const paid=Number(r.total_paid||0), rem=Number(r.remaining_amount||0), due=paid+rem;
  const pct = due>0 ? Math.min(100,Math.round(paid/due*100)) : 0;
  dr.innerHTML = `
    <div class="dr-head">
      <button class="x" id="drClose">${ico('x')}</button>
      <div class="dr-id"><div class="dr-av">${esc(initials(nm))}</div>
        <div><h3>${esc(nm)}</h3><span>${esc(r.code||'بدون كود')} · ${esc(r.governorate_clean||r.governorate||'—')}</span></div></div>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <span class="chip ${rem<=0?'ok':(paid>0?'warn':'bad')}">${rem<=0?'مسدد بالكامل':(paid>0?'سداد جزئي':'لم يسدد')}</span>
        <span class="chip gold">${esc(r.batch||'بدون دفعة')}</span>
        ${r.needs_review?'<span class="chip bad">مراجعة مطلوبة</span>':''}
      </div>
      <div style="margin-top:14px">
        <div class="bar-track" style="height:8px"><div class="bar-fill" style="width:${pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--dim);margin-top:6px">
          <span>مدفوع <b class="num" style="color:var(--em)">${money(paid)}</b></span>
          <span>متبقي <b class="num" style="color:${rem>0?'var(--amber)':'var(--dim)'}">${money(rem)}</b></span></div>
      </div>
    </div>
    <div class="dr-body">
      <div class="dr-sec"><h5>بيانات المتدرب</h5>
        <div class="kv">
          <div><span>رقم التليفون</span><b dir="ltr">${esc(r.phone||'—')}</b></div>
          <div><span>الرقم القومي</span><b dir="ltr">${esc(r.national_id||'—')}</b></div>
          <div><span>المؤهل</span><b>${esc(r.qualification||'—')}</b></div>
          <div><span>المحافظة</span><b>${esc(r.governorate_clean||r.governorate||'—')}</b></div>
          <div><span>المدينة / القرية</span><b>${esc(r.city||r.village||'—')}</b></div>
          <div><span>تاريخ التسجيل</span><b>${dt(r.reg_date||r.created_at)}</b></div>
          <div><span>البريد</span><b dir="ltr">${esc(r.email||'—')}</b></div>
          <div><span>الحالة الاجتماعية</span><b>${esc(r.marital_status||'—')}</b></div>
        </div>
      </div>
      <div class="dr-sec"><h5>الأقساط المسجّلة (${insts.length})</h5>
        ${insts.length?`<div class="insts">${insts.map(x=>`<div class="inst"><i></i><span>قسط ${x.n}</span><b>${money(x.amt)} · ${dt(x.d)}</b></div>`).join('')}</div>`
          :`<div class="empty" style="padding:20px"><p>مفيش أقساط مسجّلة لسه على السجل ده.</p></div>`}
      </div>
      ${r.notes?`<div class="dr-sec"><h5>ملاحظات</h5><div class="kv"><div style="grid-column:1/-1"><b>${esc(r.notes)}</b></div></div></div>`:''}
    </div>`;
  $('#drClose').onclick=closeDrawer;
}

document.addEventListener('DOMContentLoaded',()=>{ wirePalette(); init(); });
