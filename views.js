/* ================= views ================= */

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

    <section class="kpis" id="kpis">
      ${kpiSkeleton('المتدربون المسجّلون','users')}
      ${kpiSkeleton('إجمالي المحصّل','wallet')}
      ${kpiSkeleton('المتبقي على المتدربين','clock')}
      ${kpiSkeleton('سجلات محتاجة مراجعة','target')}
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-h"><h3>المتدربون حسب المحافظة</h3><span class="sub" id="govSub">أعلى 10 محافظات</span></div>
        <div class="card-b" id="govChart"><div class="sk" style="height:200px"></div></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>حالة السداد</h3><span class="sub">من إجمالي السجل</span></div>
        <div class="card-b" id="payChart"><div class="sk" style="height:150px"></div></div>
      </div>
    </section>

    <section class="grid-2b">
      <div class="card">
        <div class="card-h"><h3>التسجيلات حسب السنة</h3><span class="sub">من تاريخ التسجيل</span></div>
        <div class="card-b" id="yearChart"><div class="sk" style="height:170px"></div></div>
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
    </section>`;

  $('#heroStudents').onclick=()=>setRoute('students');
  $('#heroCourses').onclick=()=>setRoute('courses');

  try{
    const { data, error } = await sb.rpc('mj_dashboard');
    if(error) throw error;
    S.dash=data; paintHome(data);
  }catch(e){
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

function paintHome(d){
  const rate = (d.paid+d.remaining)>0 ? Math.round(d.paid/(d.paid+d.remaining)*1000)/10 : 0;
  const kpis=[
    {label:'المتدربون المسجّلون', icon:'users', val:d.trainees, fmt:v=>nf(Math.round(v)), foot:`${nf(d.with_pay)} متدرب لهم سداد مسجّل`, sub:''},
    {label:'إجمالي المحصّل', icon:'wallet', val:d.paid, fmt:v=>compact(v)+' ج.م', foot:'من الأقساط والدفعات', cls:''},
    {label:'المتبقي على المتدربين', icon:'clock', val:d.remaining, fmt:v=>compact(v)+' ج.م', foot:`نسبة التحصيل ${rate}%`, cls:'gold'},
    {label:'سجلات محتاجة مراجعة', icon:'target', val:d.review, fmt:v=>nf(Math.round(v)), foot:`${nf(d.govs)} محافظة · ${nf(d.batches)} دفعة`, cls:'blue'}
  ];
  $('#kpis').innerHTML = kpis.map((k,i)=>`
    <div class="kpi" style="animation:rise .5s ${i*70}ms both">
      <div class="kpi-top"><span class="kpi-ico ${k.cls||''}">${ico(k.icon)}</span>${k.label}</div>
      <div class="kpi-val" id="kv${i}">—</div>
      <div class="kpi-foot">${esc(k.foot)}</div>
    </div>`).join('');
  kpis.forEach((k,i)=>countUp($('#kv'+i), k.val, {fmt:k.fmt}));

  countUp($('#orbTrainees'), d.trainees, {fmt:v=>nf(Math.round(v))});
  countUp($('#orbBatches'), d.batches, {fmt:v=>nf(Math.round(v))});
  countUp($('#orbGovs'), d.govs, {fmt:v=>nf(Math.round(v))});
  countUp($('#orbRate'), rate, {fmt:v=>v.toFixed(1)+'%'});

  $('#govChart').innerHTML = barChart(d.by_gov||[]);
  $('#govSub').textContent = `أعلى ${(d.by_gov||[]).length} محافظات من ${nf(d.govs)}`;
  $('#yearChart').innerHTML = areaChart(d.by_year||[]);
  $('#batchChart').innerHTML = barChart((d.by_batch||[]).slice(0,8), true);

  const fully = d.fully||0, partial = d.partial||0, none = d.none||0;
  $('#payChart').innerHTML = donutChart([
    {k:'مسدد بالكامل', n:fully, c:'#16c79a'},
    {k:'سداد جزئي', n:partial, c:'#e2b866'},
    {k:'لم يسدد', n:none, c:'#ff6b6b'}
  ]);

  $('#recentRows').innerHTML = (d.recent||[]).map(r=>`
    <div class="row-i" data-name="${esc(r.full_name)}">
      <div class="av-sm">${esc(initials(r.full_name))}</div>
      <div class="meta"><b>${esc(r.full_name)}</b><span>${esc(r.governorate_clean||'—')} · ${esc(r.code||'بدون كود')}</span></div>
      <div class="end"><b>${money(r.total_paid)}</b><span>${dt(r.reg_date||r.created_at)}</span></div>
    </div>`).join('') || '<div class="empty"><p>لا يوجد سجلات بعد</p></div>';

  $('#topRows').innerHTML = (d.top_paid||[]).map(r=>`
    <div class="row-i">
      <div class="av-sm" style="background:linear-gradient(140deg,rgba(226,184,102,.3),rgba(120,90,30,.5));color:#ffe6b8">${esc(initials(r.full_name))}</div>
      <div class="meta"><b>${esc(r.full_name)}</b><span>${esc(r.governorate_clean||'—')}</span></div>
      <div class="end"><b style="color:var(--gold)">${money(r.total_paid)}</b><span>ج.م</span></div>
    </div>`).join('') || '<div class="empty"><p>—</p></div>';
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
        <thead><tr><th>المتدرب</th><th>المحافظة</th><th>الدفعة</th><th>المدفوع</th><th>المتبقي</th><th>الحالة</th><th>التسجيل</th></tr></thead>
        <tbody id="stBody">${'<tr>'+'<td colspan="7"><div class="sk" style="height:22px"></div></td>'.repeat(1)+'</tr>'.repeat(1)}</tbody>
      </table></div>
      <div class="pager"><span id="stRange">—</span><div class="pg" id="stPager"></div></div>
    </section>`;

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
  body.innerHTML = Array.from({length:8}).map(()=>`<tr><td colspan="7"><div class="sk" style="height:24px"></div></td></tr>`).join('');
  const from=st.page*st.size, to=from+st.size-1;
  const { data:res, error } = await sb.rpc('mj_students',{p_q:st.q||null,p_gov:st.gov||null,p_batch:st.batch||null,p_status:st.status||null,p_limit:st.size,p_offset:from});
  if(error){ body.innerHTML=`<tr><td colspan="7"><div class="empty"><b>خطأ في التحميل</b><p>${esc(error.message)}</p></div></td></tr>`; return; }
  const rows=(res&&res.rows)||[]; const total=(res&&res.total)||0; const pages=Math.max(1,Math.ceil(total/st.size));
  body.innerHTML = rows.length? rows.map(r=>{
    const paid=Number(r.total_paid||0), rem=Number(r.remaining_amount||0);
    const state = rem<=0 && paid>0 ? ['ok','مسدد'] : (paid>0?['warn','جزئي']:(rem>0?['bad','لم يسدد']:['','—']));
    return `<tr data-id="${r.id}">
      <td><div class="cell-name"><div class="av-sm">${esc(initials(r.full_name))}</div>
        <div><b>${esc(r.full_name)}</b><span>${esc(r.code||'—')} · ${esc(r.phone||'')}</span></div></div></td>
      <td>${esc(r.governorate_clean||'—')}</td>
      <td><span class="chip">${esc(r.batch||'—')}</span></td>
      <td class="money">${money(paid)}</td>
      <td class="money ${rem>0?'':'mut'}">${money(rem)}</td>
      <td><span class="chip ${state[0]}">${state[1]}</span>${r.needs_review?' <span class="chip bad">مراجعة</span>':''}</td>
      <td style="color:var(--dim)">${dt(r.reg_date)}</td>
    </tr>`; }).join('')
    : `<tr><td colspan="7"><div class="empty"><div class="ico">${ico('search')}</div><b>مفيش نتائج مطابقة</b><p>جرّب اسم أقصر أو شيل الفلاتر.</p></div></td></tr>`;
  $$('#stBody tr[data-id]').forEach(tr=>tr.onclick=()=>openStudent(tr.dataset.id));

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
        <p>هيكل المركز الحقيقي: ${esc('كل دفعة مربوطة بكلية ومحافظة')}. أضف كورس ويظهر فورًا في التسجيل والحضور.</p>
      </div>
      <div class="hero-actions" style="margin:0">
        <button class="btn primary" id="addCourse">${ico('plus')} كورس جديد</button>
      </div>
    </section>
    <section class="card">
      <div class="card-h"><h3>الكورسات</h3><span class="sub" id="crsSub">—</span></div>
      <div class="card-b" id="crsList"><div class="courses">${'<div class="sk" style="height:150px"></div>'.repeat(3)}</div></div>
    </section>
    <section class="card">
      <div class="card-h"><h3>الدفعات التدريبية</h3><span class="sub">مربوطة بسجل المتدربين</span></div>
      <div class="card-b"><div class="courses" id="cohortGrid">${'<div class="sk" style="height:110px"></div>'.repeat(3)}</div></div>
    </section>`;

  $('#addCourse').onclick=()=>openCourseForm();

  const { data:cat } = await sb.rpc('mj_catalog');
  const courses=(cat&&cat.courses)||[], cohorts=(cat&&cat.cohorts)||[], faculties=(cat&&cat.faculties)||[];
  $('#crsSub').textContent = `${nf((courses||[]).length)} كورس · ${nf((cohorts||[]).length)} دفعة · ${nf((faculties||[]).length)} كلية`;
  $('#crsList').innerHTML = (courses&&courses.length) ? `<div class="courses">${courses.map(c=>`
      <div class="course">
        <h4>${esc(c.name)}</h4>
        <div style="color:var(--muted);font-size:12.5px;min-height:34px">${esc((c.description||'').slice(0,90)||'بدون وصف')}</div>
        <div class="cmeta"><div><b>${nf(c.total_sessions||0)}</b>جلسة</div><div><b>${money(c.fee)}</b>ج.م</div></div>
        <div class="cfoot"><span class="chip ${c.active?'ok':'bad'}">${c.active?'مفتوح':'مغلق'}</span>
          <span style="font-size:11.5px;color:var(--dim)">${c.start_date?dt(c.start_date):'بدون موعد'}</span></div>
      </div>`).join('')}</div>`
    : `<div class="empty"><div class="ico">${ico('book')}</div><b>مفيش كورسات مسجّلة لسه</b>
        <p>أضف أول كورس (اسم، عدد جلسات، مصروفات) وهيبقى جاهز للتسجيل والحضور والشهادة.</p>
        <button class="btn primary" onclick="openCourseForm()">${ico('plus')} أضف كورس</button></div>`;

  $('#cohortGrid').innerHTML = (cohorts||[]).map(c=>`
    <div class="course" style="padding:16px">
      <h4 style="font-size:14.5px">${esc(c.name)}</h4>
      <div class="cmeta"><div><b>${nf(c.n||0)}</b>متدرب</div><div><b>${esc((c.start_year||'')+'-'+(c.end_year||''))}</b>الفترة</div></div>
      <div class="cfoot"><span class="chip ${c.active?'ok':''}">${c.active?'نشطة':'مغلقة'}</span></div>
    </div>`).join('') || '<div class="empty"><p>لا دفعات</p></div>';
}

function openCourseForm(){
  const dr=$('#drawer'); $('#drawerWrap').hidden=false;
  dr.innerHTML=`<div class="dr-head"><button class="x" id="drClose">${ico('x')}</button>
      <div class="dr-id"><div class="dr-av">${ico('book')}</div><div><h3>كورس جديد</h3><span>هيظهر فورًا في الكورسات والتسجيل</span></div></div></div>
    <div class="dr-body">
      <label class="field"><span>اسم الكورس</span><input id="cName" placeholder="مثال: أساسيات التمريض"></label>
      <label class="field"><span>عدد الجلسات</span><input id="cSess" type="number" min="1" value="12" dir="ltr"></label>
      <label class="field"><span>المصروفات (ج.م)</span><input id="cFee" type="number" min="0" step="50" value="1500" dir="ltr"></label>
      <label class="field"><span>وصف مختصر</span><input id="cDesc" placeholder="اختياري"></label>
      <button class="btn-primary" id="cSave"><span>حفظ الكورس</span></button>
    </div>`;
  $('#drClose').onclick=closeDrawer;
  $('#cSave').onclick=async()=>{
    const name=$('#cName').value.trim(); if(!name) return toast('اكتب اسم الكورس',true);
    const btn=$('#cSave'); btn.classList.add('busy');
    const { error } = await sb.rpc('mj_add_course',{p_name:name,p_sessions:Number($('#cSess').value)||null,p_fee:Number($('#cFee').value)||null,p_desc:$('#cDesc').value.trim()||null});
    btn.classList.remove('busy');
    if(error) return toast(error.message,true);
    closeDrawer(); toast('اتضاف الكورس'); renderCourses($('#view'));
  };
}

/* ---------- coming soon ---------- */
function renderSoon(view,item){
  const roadmap = {
    crm:['Leads والمتابعة','مراحل البيع','حملات وواتساب'],
    instructors:['ملفات المدربين','توزيع المجموعات','المستحقات'],
    attendance:['حضور بالجلسة','الامتحانات','التقييمات'],
    finance:['الإيرادات والمصروفات','الأقساط والتحصيل','تقارير مالية'],
    certificates:['إصدار الشهادة','التحقق بالكود','الطباعة'],
    reports:['تقارير جاهزة','مؤشرات الأداء','تصدير'],
    site:['صفحة البرامج','حجز أونلاين','ربط بالـCRM'],
    portal:['دخول الطالب','كورساته ودرجاته','الشهادة'],
    settings:['بيانات المركز','المستخدمون والصلاحيات','الفروع']
  }[item.id]||['قيد التخطيط'];
  view.innerHTML = `<section class="card"><div class="soon">
    <div class="ring">${ico(item.icon||'layers')}</div>
    <h2>${esc(S.lang==='ar'?item.ar:item.en)}</h2>
    <p>الوحدة دي جوه خطة النظام ومربوطة بنفس قاعدة البيانات — بنبنيها على مراحل بعد ما وحدات الطلاب والكورسات والمالية تثبت.</p>
    <div class="steps">${roadmap.map(s=>`<span>${esc(s)}</span>`).join('')}</div>
    <button class="btn" onclick="setRoute('students')">${ico('users')} شوف سجل المتدربين الشغال</button>
  </div></section>`;
}
