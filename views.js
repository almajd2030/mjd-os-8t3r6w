/* ================= views ================= */


/* bottom of every screen: back + home */
function endNav(){
  const parts=[];
  if(S.hist.length) parts.push(`<button class="btn" onclick="goBack()">${ico('back')} رجوع</button>`);
  if(S.route!=='home') parts.push(`<button class="btn primary" onclick="setRoute('home')">${ico('home')} الرئيسية</button>`);
  return parts.length?`<div class="endnav">${parts.join('')}</div>`:'';
}

/* ---------- HOME ---------- */
async function renderHome(view){
  view.innerHTML = `
    <section class="hero">
      <div class="hero-txt">
        <span class="hero-eyebrow">${ico('spark')} نظام إدارة مركز المجد · يعمل الآن</span>
        <h2>كل المركز في شاشة واحدة.<br><em>وأرقامه حقيقية.</em></h2>
        <p>سجل المتدربين والدفعات والتحصيل مربوطين ببعض — أي تعديل بيظهر هنا في نفس اللحظة.</p>
        <div class="hero-actions">
          <button class="btn primary" id="heroStudents">${ico('users')} افتح سجل المتدربين</button>
          <button class="btn" id="heroCourses">${ico('book')} الكورسات والدفعات</button>
        </div>
      </div>
      <div class="hero-orbs">
        <div class="orb"><b id="orbTrainees">—</b><span>متدرب في السجل</span></div>
        <div class="orb gold"><b id="orbBatches">—</b><span>دفعة تدريب</span></div>
        <div class="orb"><b id="orbGovs">—</b><span>محافظة</span></div>
        <div class="orb"><b id="orbRate">—</b><span>نسبة التحصيل</span></div>
      </div>
    </section>

    <section class="today" id="todayStrip">
      ${todaySkeleton('المستحقات المتأخرة')}
      ${todaySkeleton('تسجيلات جديدة · ٣٠ يوم')}
      ${todaySkeleton('محتاجين متابعة')}
    </section>

    <section class="kpis" id="kpis">
      ${kpiSkeleton('المتدربون المسجّلون','users')}
      ${kpiSkeleton('المحصّل من المستحق','wallet')}
      ${kpiSkeleton('المتبقي على المتدربين','clock')}
      ${kpiSkeleton('نسبة التحصيل','target')}
    </section>

    <section class="card">
      <div class="card-h">
        <h3>خط زمني — التسجيل سنة بسنة</h3>
        <span class="sub">الأخضر محصّل · الذهبي متبقي · دوس على أي سنة تفتح متدربيها</span>
      </div>
      <div class="card-b" id="yearChart"><div class="sk" style="height:230px"></div></div>
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-h"><h3>المتدربون حسب المحافظة</h3><span class="sub" id="govSub">أعلى 10 محافظات</span></div>
        <div class="card-b" id="govChart"><div class="sk" style="height:200px"></div></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>بيانات ناقصة</h3><span class="sub">دوس على أي بند تفتح قايمته</span></div>
        <div class="card-b" id="gapBox"><div class="sk" style="height:200px"></div></div>
      </div>
    </section>

    <section class="grid-2b">
      <div class="card">
        <div class="card-h"><h3>حالة السداد</h3><span class="sub">من إجمالي السجل</span></div>
        <div class="card-b" id="payChart"><div class="sk" style="height:150px"></div></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>أحدث المتدربين</h3><span class="sub" id="recentSub">آخر ما دخل السجل</span></div>
        <div class="rows" id="recentRows">${'<div class="row-i"><div class="sk" style="width:100%;height:38px"></div></div>'.repeat(5)}</div>
      </div>
    </section>

    <section class="grid-2b">
      <div class="card">
        <div class="card-h"><h3>أعلى المتدربين سدادًا</h3><span class="sub">أرقام من السجل</span></div>
        <div class="rows" id="topRows"><div class="sk" style="height:120px;margin:16px"></div></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>الدفعات التدريبية</h3><span class="sub">عدد المتدربين في كل دفعة</span></div>
        <div class="card-b" id="batchChart"><div class="sk" style="height:200px"></div></div>
      </div>
    </section>
    ${endNav()}`;

  $('#heroStudents').onclick=()=>setRoute('students');
  $('#heroCourses').onclick=()=>setRoute('courses');

  const cached = readDash();
  if(cached){ S.dash=cached; try{ paintHome(cached); }catch(e){} }
  try{
    const { data, error } = await sb.rpc('mj_dashboard');
    if(error) throw error;
    S.dash=data; saveDash(data); paintHome(data);
  }catch(e){
    if(cached) return;
    $('#kpis').innerHTML = `<div class="card" style="grid-column:1/-1"><div class="empty">
      <div class="ico">${ico('x')}</div><b>مش قادر أجيب الأرقام</b><p>${esc(e.message||'خطأ في الاتصال')}</p>
      <button class="btn" onclick="setRoute('home')">${ico('refresh')} حاول تاني</button></div></div>`;
  }
}

function kpiSkeleton(label,icon){
  return `<div class="kpi"><div class="kpi-top"><span class="kpi-ico">${ico(icon)}</span>${label}</div>
    <div class="sk" style="height:32px;width:65%;margin-top:12px"></div>
    <div class="sk" style="height:10px;width:45%;margin-top:10px"></div></div>`;
}
function todaySkeleton(label){
  return `<div class="t-tile sk-tile"><span class="t-lbl">${label}</span>
    <div class="sk" style="height:26px;width:60%;margin-top:10px"></div></div>`;
}

function paintHome(d){
  const paid=Number(d.paid||0), rem=Number(d.remaining||0), due=Number(d.due||0)||1;
  const rate = Math.round(paid/due*1000)/10;
  const today = d.today||{}, gaps = d.gaps||{};

  /* today layer */
  const lastReg = today.last_reg ? dt(today.last_reg) : '—';
  $('#todayStrip').innerHTML = `
    <button class="t-tile" data-k="owing">
      <span class="t-lbl">${ico('clock')} مستحقات متأخرة</span>
      <b class="t-num">${nf(today.owing_n||0)}</b>
      <span class="t-sub">${money(today.owing_amt||0)} ج.م لسه على المتدربين</span>
      <span class="t-go">افتح القايمة ${ico('arrow')}</span>
    </button>
    <button class="t-tile" data-k="new30">
      <span class="t-lbl">${ico('calendar')} تسجيلات جديدة · ٣٠ يوم</span>
      <b class="t-num">${nf(today.new30||0)}</b>
      <span class="t-sub">آخر تسجيل في السجل: ${esc(lastReg)}</span>
      <span class="t-go">شوف أحدث التسجيلات ${ico('arrow')}</span>
    </button>
    <button class="t-tile gold" data-k="nophone">
      <span class="t-lbl">${ico('phone')} محتاجين متابعة</span>
      <b class="t-num">${nf(today.nophone_n||0)}</b>
      <span class="t-sub">عليهم متبقي ومفيش رقم تليفون</span>
      <span class="t-go">افتح القايمة ${ico('arrow')}</span>
    </button>`;
  $$('#todayStrip .t-tile').forEach(b=>b.onclick=()=>openList(b.dataset.k));

  /* kpis */
  $('#kpis').innerHTML = `
    <div class="kpi" style="animation:rise .5s 0ms both">
      <div class="kpi-top"><span class="kpi-ico">${ico('users')}</span>المتدربون المسجّلون</div>
      <div class="kpi-val" id="kv0">—</div>
      <div class="kpi-foot">${nf(d.with_pay)} متدرب لهم سداد مسجّل · ${nf(d.batches)} دفعة</div>
    </div>
    <div class="kpi" style="animation:rise .5s 70ms both">
      <div class="kpi-top"><span class="kpi-ico">${ico('wallet')}</span>المحصّل من المستحق</div>
      <div class="kpi-val" id="kv1">—</div>
      <div class="kpi-foot">من أصل ${compact(due)} ج.م مستحق على السجل</div>
      <div class="bar-track" style="height:7px;margin-top:10px"><div class="bar-fill" style="width:${Math.max(2,rate)}%"></div></div>
    </div>
    <div class="kpi" style="animation:rise .5s 140ms both">
      <div class="kpi-top"><span class="kpi-ico gold">${ico('clock')}</span>المتبقي على المتدربين</div>
      <div class="kpi-val" id="kv2">—</div>
      <div class="kpi-foot">على ${nf(today.owing_n||0)} متدرب لسه بيسددوا</div>
    </div>
    <div class="kpi" style="animation:rise .5s 210ms both">
      <div class="kpi-top"><span class="kpi-ico blue">${ico('target')}</span>نسبة التحصيل</div>
      <div class="kpi-val" id="kv3">—</div>
      <div class="kpi-foot">${nf(d.fully)} مسدد · ${nf(d.partial)} جزئي · ${nf(d.none)} لم يسدد</div>
    </div>`;
  countUp($('#kv0'), d.trainees, {fmt:v=>nf(Math.round(v))});
  countUp($('#kv1'), paid, {fmt:v=>compact(v)+' ج.م'});
  countUp($('#kv2'), rem, {fmt:v=>compact(v)+' ج.م'});
  countUp($('#kv3'), rate, {fmt:v=>v.toFixed(1)+'%'});

  countUp($('#orbTrainees'), d.trainees, {fmt:v=>nf(Math.round(v))});
  countUp($('#orbBatches'), d.batches, {fmt:v=>nf(Math.round(v))});
  countUp($('#orbGovs'), d.govs, {fmt:v=>nf(Math.round(v))});
  countUp($('#orbRate'), rate, {fmt:v=>v.toFixed(1)+'%'});

  /* timeline */
  $('#yearChart').innerHTML = yearTimeline(d.by_year||[]);
  $$('#yearChart .tl-row').forEach(r=>r.onclick=()=>{
    const y=r.dataset.y;
    S.students={q:'',gov:'',batch:y,status:'',page:0,size:25};
    setRoute('students');
  });

  /* governorates (unknown excluded, shown in the gaps card) */
  const govs=(d.by_gov||[]).slice(0,10);
  $('#govChart').innerHTML = barChart(govs);
  $('#govSub').textContent = `أعلى ${govs.length} من ${nf(d.govs)} محافظة`;

  /* data gaps */
  $('#gapBox').innerHTML = `
    <div class="gaps">
      ${gapItem('nogov', gaps.no_gov, 'محافظة غير محددة', 'اتفتح وحدد المحافظة من القايمة')}
      ${gapItem('nodate', gaps.no_date, 'بدون تاريخ تسجيل', 'اتفتح وحدد التاريخ من التعديل')}
      ${gapItem('nobatch', gaps.no_batch, 'بدون دفعة', 'اتفتح واربطه بدفعة')}
      ${gapItem('nophone', gaps.no_phone, 'بدون رقم تليفون', 'مفيش وسيلة تواصل معاهم')}
    </div>
    <div class="gap-note">${ico('spark')} «غير محدد» مش محافظة — متشال من رسم المحافظات واتحط هنا لوحده.</div>`;
  $$('#gapBox .gap-i').forEach(b=>b.onclick=()=>openList(b.dataset.k));

  /* payment donut */
  $('#payChart').innerHTML = donutChart([
    {k:'مسدد بالكامل', n:d.fully||0, c:'#16c79a'},
    {k:'سداد جزئي', n:d.partial||0, c:'#e2b866'},
    {k:'لم يسدد', n:d.none||0, c:'#ff6b6b'}
  ]);

  $('#recentRows').innerHTML = (d.recent||[]).map(r=>`
    <div class="row-i" data-id="${r.id}">
      <div class="av-sm">${esc(initials(r.full_name))}</div>
      <div class="meta"><b>${esc(r.full_name)}</b><span>${esc(r.governorate_clean||'—')} · ${esc(r.batch||'بدون دفعة')}</span></div>
      <div class="end"><b>${money(r.total_paid)}</b><span>${dt(r.reg_date||r.created_at)}</span></div>
    </div>`).join('') || '<div class="empty"><p>لا يوجد سجلات بعد</p></div>';
  $$('#recentRows .row-i[data-id]').forEach(n=>n.onclick=()=>openStudent(n.dataset.id));

  $('#topRows').innerHTML = (d.top_paid||[]).map(r=>`
    <div class="row-i" data-id="${r.id}">
      <div class="av-sm" style="background:linear-gradient(140deg,rgba(226,184,102,.3),rgba(120,90,30,.5));color:#ffe6b8">${esc(initials(r.full_name))}</div>
      <div class="meta"><b>${esc(r.full_name)}</b><span>${esc(r.governorate_clean||'—')}</span></div>
      <div class="end"><b style="color:var(--gold)">${money(r.total_paid)}</b><span>ج.م</span></div>
    </div>`).join('') || '<div class="empty"><p>—</p></div>';
  $$('#topRows .row-i[data-id]').forEach(n=>n.onclick=()=>openStudent(n.dataset.id));

  $('#batchChart').innerHTML = barChart((d.by_batch||[]).slice(0,8), true);
}

function gapItem(kind, n, label, hint){
  return `<button class="gap-i" data-k="${kind}">
    <b>${nf(n||0)}</b>
    <span class="g-l">${esc(label)}</span>
    <span class="g-h">${esc(hint)}</span>
    <i class="g-arrow">${ico('arrow')}</i>
  </button>`;
}

/* year-by-year timeline: green = collected, gold = still owed */
function yearTimeline(rows){
  if(!rows.length) return '<div class="empty"><p>لا توجد بيانات</p></div>';
  const max=Math.max(...rows.map(r=>Number(r.paid||0)+Number(r.remaining||0)),1);
  const maxN=Math.max(...rows.map(r=>Number(r.n||0)),1);
  return `<div class="tl">${rows.map((r,i)=>{
    const paid=Number(r.paid||0), rem=Number(r.remaining||0), tot=paid+rem;
    const w=Math.max(2,(tot/max)*100), pw=tot?Math.max(0,(paid/tot)*100):0;
    const y=r.k, lab=`${y}/${String((Number(y)+1)).slice(2)}`;
    return `<div class="tl-row" data-y="${esc(y)}" title="${esc(lab)} · ${nf(r.n)} متدرب">
      <span class="tl-y">${esc(lab)}</span>
      <span class="tl-bar">
        <i class="tl-paid" style="width:${(w*pw/100).toFixed(1)}%;animation-delay:${i*45}ms"></i>
        <i class="tl-rem" style="width:${(w-w*pw/100).toFixed(1)}%;animation-delay:${i*45+90}ms"></i>
      </span>
      <span class="tl-n">${nf(r.n)}</span>
      <span class="tl-m">${compact(paid)}</span>
    </div>`;}).join('')}
    <div class="tl-foot"><span>${nf(rows.reduce((a,r)=>a+Number(r.n||0),0))} متدرب بدفعة مسجّلة</span>
      <span>أقصى سنة: ${esc(rows[rows.length-1].k)}/${String(Number(rows[rows.length-1].k)+1).slice(2)}</span></div>
  </div>`;
}

/* ---------- STUDENTS ---------- */
function renderStudents(view){
  const st = S.students = S.students.q!==undefined ? S.students : { q:'', gov:'', batch:'', status:'', page:0, size:25 };
  const d = S.dash||{};
  view.innerHTML = `
    <section class="card" style="overflow:hidden">
      <div class="card-h" style="gap:14px;flex-wrap:wrap">
        <h3>سجل المتدربين</h3>
        <span class="chip" id="stCount">—</span>
        <div class="toolbar" style="margin-inline-start:auto">
          <label class="inp">${ico('search')}<input id="stQ" placeholder="اسم · كود · رقم تليفون" value="${esc(st.q||'')}"></label>
          <label class="inp"><select id="stGov"><option value="">كل المحافظات</option>${(d.by_gov||[]).map(g=>`<option ${st.gov===g.g?'selected':''}>${esc(g.g)}</option>`).join('')}</select></label>
          <label class="inp"><select id="stBatch"><option value="">كل الدفعات</option>${(d.by_batch||[]).map(b=>`<option ${st.batch===b.k?'selected':''}>${esc(b.k)}</option>`).join('')}</select></label>
        </div>
      </div>
      <div class="card-h" style="border-bottom:1px solid var(--line);padding-top:0;padding-bottom:14px">
        <div class="seg" id="stStatus">
          <button data-s="" class="${!st.status?'on':''}">الكل</button>
          <button data-s="paid" class="${st.status==='paid'?'on':''}">مسدد</button>
          <button data-s="partial" class="${st.status==='partial'?'on':''}">جزئي</button>
          <button data-s="none" class="${st.status==='none'?'on':''}">لم يسدد</button>
        </div>
        <span class="sub" style="margin-inline-start:auto" id="stPageInfo">—</span>
      </div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>المتدرب</th><th>المحافظة</th><th>الدفعة</th><th>المدفوع</th><th>المتبقي</th><th>الحالة</th><th>التسجيل</th><th class="th-act">إجراءات</th></tr></thead>
        <tbody id="stBody">${'<tr><td colspan="8"><div class="sk" style="height:24px"></div></td></tr>'.repeat(6)}</tbody>
      </table></div>
      <div class="pager"><span id="stRange">—</span><div class="pg" id="stPager"></div></div>
    </section>
    ${endNav()}`;

  const reload=(resetPage)=>{ if(resetPage) S.students.page=0; loadStudents(); };
  let tmr=null;
  $('#stQ').oninput=e=>{ clearTimeout(tmr); S.students.q=e.target.value.trim(); tmr=setTimeout(()=>reload(true),300); };
  $('#stGov').onchange=e=>{ S.students.gov=e.target.value; reload(true); };
  $('#stBatch').onchange=e=>{ S.students.batch=e.target.value; reload(true); };
  $$('#stStatus button').forEach(b=>b.onclick=()=>{ S.students.status=b.dataset.s; $$('#stStatus button').forEach(x=>x.classList.toggle('on',x===b)); reload(true); });
  loadStudents();
}

async function loadStudents(){
  const st=S.students, body=$('#stBody'); if(!body) return;
  body.innerHTML = Array.from({length:6}).map(()=>`<tr><td colspan="8"><div class="sk" style="height:24px"></div></td></tr>`).join('');
  const from=st.page*st.size, to=from+st.size-1;
  const { data:res, error } = await sb.rpc('mj_students',{p_q:st.q||null,p_gov:st.gov||null,p_batch:st.batch||null,p_status:st.status||null,p_limit:st.size,p_offset:from});
  if(error){ body.innerHTML=`<tr><td colspan="8"><div class="empty"><b>خطأ في التحميل</b><p>${esc(error.message)}</p></div></td></tr>`; return; }
  const rows=(res&&res.rows)||[]; const total=(res&&res.total)||0; const pages=Math.max(1,Math.ceil(total/st.size));
  body.innerHTML = rows.length? rows.map(r=>{
    const paid=Number(r.total_paid||0), rem=Number(r.remaining_amount||0);
    const state = rem<=0 && paid>0 ? ['ok','مسدد'] : (paid>0?['warn','جزئي']:(rem>0?['bad','لم يسدد']:['','—']));
    return `<tr data-id="${r.id}">
      <td><div class="cell-name"><div class="av-sm">${esc(initials(r.full_name))}</div>
        <div><b>${esc(r.full_name)}</b><span dir="ltr">${esc(r.code||'—')} · ${esc(r.phone||'')}</span></div></div></td>
      <td>${esc(r.governorate_clean||'—')}</td>
      <td><span class="chip">${esc(r.batch||'—')}</span></td>
      <td class="money">${money(paid)}</td>
      <td class="money ${rem>0?'':'mut'}">${money(rem)}</td>
      <td><span class="chip ${state[0]}">${state[1]}</span>${r.needs_review?' <span class="chip bad">مراجعة</span>':''}</td>
      <td class="c-reg" style="color:var(--dim)">${dt(r.reg_date)}</td>
      <td class="c-act"><div class="ract">
        <button class="ra" data-edit="${r.id}" title="تعديل">${ico('edit')}</button>
        <button class="ra danger" data-del="${r.id}" title="حذف">${ico('trash')}</button>
      </div></td>
    </tr>`; }).join('')
    : `<tr><td colspan="8"><div class="empty"><div class="ico">${ico('search')}</div><b>مفيش نتائج مطابقة</b><p>جرّب اسم أقصر أو شيل الفلاتر.</p></div></td></tr>`;
  $$('#stBody tr[data-id]').forEach(tr=>tr.onclick=(e)=>{
    if(e.target.closest('.ract')) return;
    openStudent(tr.dataset.id);
  });
  $$('#stBody [data-edit]').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); editStudent(b.dataset.edit); });
  $$('#stBody [data-del]').forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); askDelete(b.dataset.del); });

  $('#stCount').textContent = nf(total)+' متدرب';
  $('#stRange').textContent = total? `${nf(from+1)}–${nf(Math.min(to+1,total))} من ${nf(total)}` : 'لا نتائج';
  $('#stPageInfo').textContent = `صفحة ${st.page+1} من ${pages}`;
  const pg=$('#stPager'); const btn=(l,p,dis,on)=>`<button ${dis?'disabled':''} class="${on?'on':''}" data-p="${p}">${l}</button>`;
  let html = btn('‹', st.page-1, st.page===0, false);
  const start=Math.max(0,Math.min(st.page-2, pages-5)), end=Math.min(pages, start+5);
  for(let p=start;p<end;p++) html+=btn(p+1,p,false,p===st.page);
  html += btn('›', st.page+1, st.page>=pages-1, false);
  pg.innerHTML=html;
  $$('button[data-p]',pg).forEach(b=>b.onclick=()=>{ S.students.page=Number(b.dataset.p); loadStudents(); });
}

/* ---------- COURSES & GROUPS ---------- */
async function renderCourses(view){
  view.innerHTML = `
    <section class="hero" style="padding:22px 24px">
      <div class="hero-txt">
        <span class="hero-eyebrow">${ico('book')} البرامج التدريبية</span>
        <h2 style="font-size:25px;margin:10px 0 4px">الكورسات، الدفعات، والكليات</h2>
        <p>هيكل المركز الحقيقي: كل دفعة مربوطة بكلية ومحافظة. أضف كورس ويظهر فورًا في التسجيل والحضور.</p>
      </div>
      <div class="hero-actions" style="margin:0">
        <button class="btn primary" id="addCourse">${ico('plus')} كورس جديد</button>
      </div>
    </section>
    <section class="card">
      <div class="card-h" style="gap:12px;flex-wrap:wrap">
        <h3>الكورسات</h3><span class="sub" id="crsSub">—</span>
        <div class="toolbar" style="margin-inline-start:auto">
          <label class="inp">${ico('search')}<input id="crsQ" placeholder="ابحث باسم الكورس…"></label>
        </div>
      </div>
      <div class="card-b" id="crsList"><div class="courses">${'<div class="sk" style="height:150px"></div>'.repeat(3)}</div></div>
    </section>
    <section class="card">
      <div class="card-h" style="gap:12px;flex-wrap:wrap">
        <h3>الدفعات الدراسية</h3><span class="sub">عدد المتدربين في كل دفعة — من السجل</span>
        <div class="toolbar" style="margin-inline-start:auto">
          <label class="inp">${ico('search')}<input id="batQ" placeholder="ابحث باسم الدفعة…"></label>
        </div>
      </div>
      <div class="card-b"><div class="courses" id="cohortGrid">${'<div class="sk" style="height:110px"></div>'.repeat(3)}</div></div>
    </section>
    ${endNav()}`;

  $('#addCourse').onclick=()=>openCourseForm();

  const { data:cat } = await sb.rpc('mj_catalog');
  const courses=(cat&&cat.courses)||[], cohorts=(cat&&cat.cohorts)||[], faculties=(cat&&cat.faculties)||[];
  $('#crsSub').textContent = `${nf((courses||[]).length)} كورس · ${nf((cohorts||[]).length)} دفعة · ${nf((faculties||[]).length)} كلية`;

  const drawCourses=(q)=>{
    const list=(courses||[]).filter(c=>!q || String(c.name||'').toLowerCase().includes(q.toLowerCase()));
    $('#crsList').innerHTML = list.length ? `<div class="courses">${list.map(c=>`
      <div class="course">
        <h4>${esc(c.name)}</h4>
        <div style="color:var(--muted);font-size:12.5px;min-height:34px">${esc((c.description||'').slice(0,90)||'بدون وصف')}</div>
        <div class="cmeta"><div><b>${nf(c.total_sessions||0)}</b>جلسة</div><div><b>${money(c.fee)}</b>ج.م</div></div>
        <div class="cfoot"><span class="chip ${c.active?'ok':'bad'}">${c.active?'مفتوح':'مغلق'}</span>
          <span style="font-size:11.5px;color:var(--dim)">${c.start_date?dt(c.start_date):'بدون موعد'}</span></div>
      </div>`).join('')}</div>`
      : (courses&&courses.length)
        ? `<div class="empty"><div class="ico">${ico('search')}</div><b>مفيش كورس بالاسم ده</b><p>جرّب كلمة أقصر.</p></div>`
        : `<div class="empty"><div class="ico">${ico('book')}</div><b>مفيش كورسات مسجّلة لسه</b>
            <p>أضف أول كورس (اسم، عدد جلسات، مصروفات) وهيبقى جاهز للتسجيل والحضور والشهادة.</p>
            <button class="btn primary" onclick="openCourseForm()">${ico('plus')} أضف كورس</button></div>`;
  };
  drawCourses('');

  const batches=(S.dash&&S.dash.by_batch)||[];
  const drawBatches=(q)=>{
    const list=batches.filter(b=>!q || String(b.k||'').toLowerCase().includes(q.toLowerCase()));
    $('#cohortGrid').innerHTML = list.length ? list.map(b=>`
      <div class="course" style="padding:16px;cursor:pointer" data-batch="${esc(b.k)}">
        <h4 style="font-size:14.5px">دفعة ${esc(b.k)}</h4>
        <div class="cmeta"><div><b>${nf(b.n)}</b>متدرب</div><div><b>${Math.round((b.n/((S.dash&&S.dash.trainees)||1))*100)}%</b>من السجل</div></div>
        <div class="cfoot"><span class="chip ok">نشطة</span><span style="font-size:11.5px;color:var(--dim)">افتح المتدربين ${ico('arrow')}</span></div>
      </div>`).join('')
      : (cohorts||[]).map(c=>`
      <div class="course" style="padding:16px">
        <h4 style="font-size:14.5px">${esc(c.name)}</h4>
        <div class="cmeta"><div><b>${nf(c.n||0)}</b>متدرب</div><div><b>${esc((c.start_year||'')+'-'+(c.end_year||''))}</b>الفترة</div></div>
        <div class="cfoot"><span class="chip ${c.active?'ok':''}">${c.active?'نشطة':'مغلقة'}</span></div>
      </div>`).join('') || '<div class="empty"><p>لا دفعات</p></div>';
    $$('#cohortGrid [data-batch]').forEach(n=>n.onclick=()=>{
      S.students={q:'',gov:'',batch:n.dataset.batch,status:'',page:0,size:25};
      setRoute('students');
    });
  };
  drawBatches('');

  let t1=null,t2=null;
  $('#crsQ').oninput=e=>{ clearTimeout(t1); const v=e.target.value.trim(); t1=setTimeout(()=>drawCourses(v),200); };
  $('#batQ').oninput=e=>{ clearTimeout(t2); const v=e.target.value.trim(); t2=setTimeout(()=>drawBatches(v),200); };
}
