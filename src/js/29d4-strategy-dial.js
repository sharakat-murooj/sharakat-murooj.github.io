/* =====================================================================
   بوصلة الاستراتيجية — العرض الرسمي للارتباط الاستراتيجي (الأساسي)
   الحلقة الداخلية: الأهداف. القطاعات: المبادرات. كل نقطة: شراكة واحدة. الإطار المدرّج: نسبة التغطية.
   الهدف المختار يدور إلى المؤشر ويُفتح موجزه بجانبه. كل الأرقام من stratSummary.
   ===================================================================== */
const stratLook = () => { try { return localStorage.getItem('shk_strat_look') === 'forest' ? 'forest' : 'dial'; } catch (e) { return 'dial'; } };
const sdVars = (k) => `--cl:${sgCol(k)};--cd:${frCol(k)}`;
const sdXY = (r, a) => { const t = (a - 90) * Math.PI / 180; return [(Math.cos(t) * r).toFixed(1), (Math.sin(t) * r).toFixed(1)]; };
const sdArc = (r0, r1, a, b) => { const f = b - a > 180 ? 1 : 0; return `M${sdXY(r1, a)}A${r1} ${r1} 0 ${f} 1 ${sdXY(r1, b)}L${sdXY(r0, b)}A${r0} ${r0} 0 ${f} 0 ${sdXY(r0, a)}Z`; };
const SD_R = { hub: 92, g0: 104, g1: 140, i0: 147, i1: 322, lab: 340, bez: 366 };

function sdLayout(S) {
  const G = S.goals.map((g, gi) => ({ g, gi, w: [...g.inits.map((i, x) => ({ id: `${gi}-${x}`, t: i.t, c: i.c, n: x + 1, ps: i.ps, gap: !i.ps.length })), ...(g.noInit.length ? [{ id: `${gi}-w`, t: 'تخدم الهدف كاملًا', c: '', n: '★', ps: g.noInit, whole: true }] : [])] }));
  const wt = (w) => 1 + Math.sqrt(w.ps.length) * .38, all = G.flatMap((x) => x.w), gapA = 3, k = (360 - gapA * G.length) / Math.max(1, all.reduce((s, w) => s + wt(w), 0));
  let a = gapA / 2;
  G.forEach((x) => { x.a = a; x.w.forEach((w) => { w.gi = x.gi; w.a = a; a += wt(w) * k; w.b = a; }); if (!x.w.length) a += .1; x.b = a; x.mid = (x.a + x.b) / 2; a += gapA; });
  /* خطوة واحدة لكل القطاعات حتى تبقى الكثافة قابلة للمقارنة */
  const cells = (w, p) => { const out = [], n = w.ps.length; for (let r = SD_R.i0 + p * .8; r <= SD_R.i1 - p * .5 && out.length < n; r += p) { const span = (w.b - w.a) * Math.PI / 180 * r - 8, m = Math.min(Math.max(1, Math.floor(span / p)), n - out.length), st = p / r * 57.2958, mid = (w.a + w.b) / 2; for (let i = 0; i < m; i++) out.push([r, mid + (i - (m - 1) / 2) * st]); } return out; };
  let p = 19; while (p > 6 && all.some((w) => cells(w, p).length < w.ps.length)) p -= .5;
  all.forEach((w) => { w.ps = [...w.ps].sort((x, y) => (frYear(x) || 9999) - (frYear(y) || 9999)); w.cells = cells(w, p); });
  return { G, all, dot: p * .39 };
}

const stratSwitchHTML = () => `<div class="sdl-look"><h2>${stratLook() === 'forest' ? 'العرض المرئي' : 'العرض الرسمي'}</h2><div class="seg" role="group" aria-label="أسلوب العرض">${[['dial', 'map', 'بوصلة الاستراتيجية'], ['forest', 'leaf', 'غابة الأثر']].map(([k, ic, t]) => `<button type="button" data-sglook="${k}" class="${stratLook() === k ? 'on' : ''}" aria-pressed="${stratLook() === k}">${icon(ic)} ${t}</button>`).join('')}</div></div>`;

function stratDialHTML(S) {
  const L = sdLayout(S), pct = S.total ? S.linked.length / S.total : 0;
  const years = [...new Set(S.linked.map(frYear).filter((y) => y && y <= today().getFullYear()))].sort();
  const secs = [...new Set(S.linked.map(pSector).filter(Boolean))].sort((a, b) => S.linked.filter((p) => pSector(p) === b).length - S.linked.filter((p) => pSector(p) === a).length);
  const ticks = Array.from({ length: 100 }, (_, i) => { const big = i % 25 === 0; return `<path class="${i < Math.round(pct * 100) ? 'on' : ''}" d="M${sdXY(SD_R.bez, i * 3.6)}L${sdXY(SD_R.bez + (big ? 13 : 8), i * 3.6)}"/>`; }).join('');
  const at = (r, a, x) => { const [cx, cy] = sdXY(r, a); return `<g transform="translate(${cx} ${cy})"><g class="sdl-up">${x}</g></g>`; };
  const goals = L.G.map((x) => `<g class="sdl-go sdl-cv" data-g="${x.gi}" style="${sdVars(x.g.k)}">
      <path class="sdl-ga" data-goal="${x.gi}" d="${sdArc(SD_R.g0, SD_R.g1, x.a, x.b)}"/>${at(122, x.mid, `<text class="sdl-gt" y="5">${esc(x.g.k)}</text>`)}
      ${x.w.map((w) => `<path class="sdl-w ${w.gap ? 'gap' : ''}" data-w="${w.id}" d="${sdArc(SD_R.i0, SD_R.i1, w.a + .45, w.b - .45)}"/>${w.cells.map(([r, a], i) => { const [cx, cy] = sdXY(r, a), p = w.ps[i]; return `<circle class="sdl-c" data-p="${esc(p.id)}" data-w="${w.id}" cx="${cx}" cy="${cy}" r="${L.dot.toFixed(1)}" style="--d:${Math.round(r * 3 - 350)}ms"/>`; }).join('')}${at(SD_R.lab, (w.a + w.b) / 2, `<text class="sdl-wl ${w.gap ? 'gap' : ''}" y="4.5" data-wn="${w.id}">${w.gap ? '—' : w.ps.length}</text>`)}`).join('')}</g>`).join('');
  return `<section class="sdl ${matchMedia('(prefers-reduced-motion:reduce)').matches ? 'still' : ''}" id="stratDial" aria-label="بوصلة الاستراتيجية: عرض تفاعلي للارتباط الاستراتيجي">
    <header class="sdl-h"><div><h2 data-sdh></h2><p data-sds></p></div>
      <div class="sdl-q">${icon('search')}<input type="search" placeholder="موقع جهة في الاستراتيجية" aria-label="ابحث عن جهة" autocomplete="off"><div class="sdl-ql"></div></div></header>
    <div class="sdl-b"><div class="sdl-d"><svg viewBox="-392 -392 784 784" role="group" aria-label="${esc(S.goals.map((g) => `${g.k}: ${g.ps.length}`).join('، '))}">
        <circle class="sdl-bz" r="${SD_R.bez + 19}"/><g class="sdl-tk">${ticks}</g>
        <g class="sdl-rot">${goals}<g class="sdl-rt"></g></g>
        <g class="sdl-nd"><path d="M0 ${-(SD_R.i1 + 36)}l-9 -17h18z"/></g>
        <g class="sdl-hub" data-sdall><circle r="${SD_R.hub}"/><circle class="in" r="${SD_R.hub - 7}"/><text class="n" y="6" data-hn></text><text class="t" y="34" data-ht></text></g></svg><div class="sdl-tip" role="status"></div></div>
      <aside class="sdl-p" aria-live="polite"></aside></div>
    <footer class="sdl-f">${years.length > 1 ? `<div class="sdl-fg"><span>موقّعة حتى</span><div class="seg">${years.map((y) => `<button type="button" data-sdy="${y}">${y}</button>`).join('')}<button type="button" data-sdy="0">الكل</button></div></div>` : ''}
      ${secs.length > 1 ? `<div class="sdl-fg"><span>القطاع</span><div class="seg"><button type="button" data-sdsec="">الكل</button>${secs.map((s) => `<button type="button" data-sdsec="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
      <div class="sdl-fa"><button type="button" class="btn sm" data-sdtour>${icon('play')} <span>عرض الأهداف تباعًا</span></button><button type="button" class="btn sm" data-sdfull>${icon('expand')} ملء الشاشة</button></div></footer>
  </section>`;
}
const stratPendHTML = (S) => (S.pending.length && !App.share ? `<div class="fr-pend">${icon('alert')} ${S.pending.length} ارتباطًا مقترحًا آليًا بانتظار الاعتماد — <a href="#" data-sgv="rv">مراجعة الربط</a></div>` : '');

function stratDialMount(el, S, fresh) {
  const sd = $('#stratDial', el); if (!sd) return;
  const L = sdLayout(S), box = $('.sdl-d', sd), pn = $('.sdl-p', sd), tip = $('.sdl-tip', sd), rt = $('.sdl-rt', sd), W = new Map(L.all.map((w) => [w.id, w])), byId = new Map(S.linked.map((p) => [p.id, p])), dots = $$('.sdl-c', sd);
  const st = App.strat.sd = App.strat.sd || { goal: null, w: null, pick: null, year: 0, sec: '', rot: 0 };
  if (st.goal !== null && !L.G[st.goal]) st.goal = null; if (st.w && !W.has(st.w)) st.w = null; if (st.pick && !byId.has(st.pick)) st.pick = null;
  let hov = null, tour = 0;
  const vis = (p) => (!st.year || (frYear(p) && frYear(p) <= st.year)) && (!st.sec || pSector(p) === st.sec), cnt = (ps) => ps.filter(vis).length;
  const share = (n, d) => `${d ? Math.round(n / d * 100) : 0}%`;
  const back = (a, t) => `<button type="button" class="sdl-bk" ${a}>${icon('arrowR')} ${t}</button>`;
  const gapNote = () => { const n = S.initsAll - S.initsOn; return n ? `<p class="sdl-nt">${icon('info')}<span>${plural(n, 'مبادرة واحدة', 'مبادرتان', 'مبادرات', 'مبادرة')} بلا شراكات، وتظهر في القرص بإطار متقطع.${App.share ? '' : ' <a href="#" data-sgv="gaps">استعراض الفجوات</a>'}</span></p>` : ''; };
  const panel = () => {
    let h;
    if (st.pick) {
      const p = byId.get(st.pick), on = L.all.filter((w) => w.ps.some((x) => x.id === p.id));
      h = `${back('data-sdunpick', st.goal !== null ? 'العودة إلى الهدف' : 'نظرة عامة')}<div class="sdl-ph pr">${plateHTML(partnerById(p.partnerId), 56)}<div><h3>${esc(partnerName(p))}</h3><p>${esc(pSector(p))}</p></div></div><h4>موقعها في الاستراتيجية</h4>
        <div class="sdl-ls">${on.map((w) => `<button type="button" class="sdl-r ini sdl-cv" data-sdw="${w.id}" style="${sdVars(L.G[w.gi].g.k)}"><em>${esc(L.G[w.gi].g.k)}</em><span>${esc(w.whole ? L.G[w.gi].g.t : w.t)}</span></button>`).join('')}</div><a class="btn primary" href="#/partnerships/${esc(p.id)}">فتح صفحة الشراكة</a>`;
    } else if (st.w) {
      const w = W.get(st.w), g = L.G[w.gi].g, ps = w.ps.filter(vis);
      h = `${back('data-sdgoal', 'مبادرات الهدف')}<div class="sdl-ph sdl-cv" style="${sdVars(g.k)}"><em>${esc(w.c || g.k)}</em><h3>${esc(w.t)}</h3><p>${w.gap ? 'لا توجد شراكة تخدم هذه المبادرة حاليًا' : frCount(ps.length)}</p></div>
        <div class="sdl-ls">${ps.map((p) => `<a class="sdl-pr" href="#/partnerships/${esc(p.id)}">${plateHTML(partnerById(p.partnerId), 36)}<span><b>${esc(partnerName(p))}</b><small>${esc(pSector(p))}</small></span></a>`).join('') || (w.gap ? '' : '<p class="muted small">لا شراكات ضمن هذا الاختيار.</p>')}</div>${w.gap && !App.share ? '<a class="btn" href="#" data-sgv="gaps">استعراض الفجوات</a>' : ''}`;
    } else if (st.goal !== null) {
      const x = L.G[st.goal], real = x.w.filter((w) => !w.whole), n = cnt(x.g.ps), mx = Math.max(1, ...x.w.map((w) => cnt(w.ps)));
      h = `${back('data-sdall', 'نظرة عامة')}<div class="sdl-ph sdl-cv" style="${sdVars(x.g.k)}"><em>${esc(x.g.k)}</em><h3>${esc(x.g.t)}</h3></div>
        <dl class="sdl-k"><div><dt>الشراكات</dt><dd>${n}</dd></div><div><dt>المبادرات المغطاة</dt><dd>${real.filter((w) => cnt(w.ps)).length}<small> / ${real.length}</small></dd></div></dl>
        <div class="sdl-ls">${x.w.map((w) => `<button type="button" class="sdl-r ini sdl-cv ${w.gap ? 'gap' : ''}" data-sdw="${w.id}" style="${sdVars(x.g.k)};--w:${(cnt(w.ps) / mx * 100).toFixed(0)}%"><span>${esc(w.t)}</span><b>${w.gap ? 'فجوة' : cnt(w.ps)}</b><i></i></button>`).join('')}</div>
        <div class="sdl-nx"><button type="button" class="btn sm" data-sdstep="-1">الهدف السابق</button><button type="button" class="btn sm" data-sdstep="1">الهدف التالي</button></div>`;
    } else {
      const V = S.linked.filter(vis), mx = Math.max(1, ...S.goals.map((g) => cnt(g.ps)));
      h = `<h4>الأهداف الاستراتيجية</h4><div class="sdl-ls">${L.G.map((x) => { const real = x.w.filter((w) => !w.whole), n = cnt(x.g.ps); return `<button type="button" class="sdl-r sdl-cv" data-goal="${x.gi}" style="${sdVars(x.g.k)};--w:${(n / mx * 100).toFixed(0)}%"><em>${esc(x.g.k)}</em><span>${esc(x.g.t)}<small>${real.filter((w) => cnt(w.ps)).length} من ${real.length} مبادرات</small></span><b data-gn="${x.gi}">${n}</b><i></i></button>`; }).join('')}</div>
        ${V.length ? '<p class="sdl-nt sub"><span>قد تخدم الشراكة الواحدة أكثر من هدف، لذلك لا يساوي مجموع الأهداف عدد الشراكات.</span></p>' : ''}${gapNote()}`;
    }
    pn.innerHTML = h; hydrateFiles(pn);
  };
  const route_ = () => {
    const id = st.pick || hov; rt.innerHTML = ''; if (!id) return;
    const pts = dots.filter((d) => d.dataset.p === id).map((d) => [d.getAttribute('cx'), d.getAttribute('cy')]);
    rt.innerHTML = pts.slice(1).map((b, i) => `<path pathLength="1" d="M${pts[i]}Q${(+pts[i][0] + +b[0]) * .12} ${(+pts[i][1] + +b[1]) * .12} ${b}"/>`).join('');
  };
  const turn = () => {
    const low = getComputedStyle($('.sdl-b', sd)).gridTemplateColumns.split(' ').length < 2, tgt = low ? 180 : 270;
    if (st.goal !== null) { let d = (tgt - L.G[st.goal].mid - st.rot) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; st.rot += d; } else st.rot = Math.round(st.rot / 360) * 360;
    sd.style.setProperty('--rot', st.rot.toFixed(2) + 'deg'); sd.style.setProperty('--nd', tgt + 'deg');
  };
  const paint = () => {
    const id = st.pick || hov;
    sd.classList.toggle('goal', st.goal !== null && !st.pick); sd.classList.toggle('pick', !!id); sd.classList.toggle('one', !!st.w && !st.pick);
    $$('.sdl-go', sd).forEach((g) => g.classList.toggle('cur', +g.dataset.g === st.goal));
    dots.forEach((d) => { const p = byId.get(d.dataset.p); d.classList.toggle('off', !vis(p)); d.classList.toggle('on', d.dataset.p === id); });
    $$('[data-w]', sd).forEach((x) => x.classList.toggle('cur', x.dataset.w === st.w));
    $$('[data-wn]', sd).forEach((t) => { const w = W.get(t.dataset.wn); if (!w.gap) t.textContent = cnt(w.ps); });
    const V = S.linked.filter(vis).length, f = st.year || st.sec, gi = S.goals.filter((g) => cnt(g.ps)).length, ii = S.goals.flatMap((g) => g.inits).filter((i) => cnt(i.ps)).length;
    $('[data-hn]', sd).textContent = f ? V : share(S.linked.length, S.total); $('[data-ht]', sd).textContent = f ? 'ضمن الاختيار' : 'تغطية المحفظة';
    $('[data-sdh]', sd).innerHTML = f ? `${frBig(V)}${st.year ? ` موقّعة حتى ${st.year}` : ''}${st.sec ? ` · القطاع: ${esc(st.sec)}` : ''}` : `<b>${S.linked.length}</b> من ${S.total} شراكة تخدم أهداف المؤسسة`;
    $('[data-sds]', sd).textContent = `${gi} من ${S.goals.length} أهداف · ${ii} من ${S.initsAll} مبادرة`;
    $$('[data-sdy]', sd).forEach((b) => { const on = +b.dataset.sdy === st.year; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-sdsec]', sd).forEach((b) => { const on = b.dataset.sdsec === st.sec; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    route_();
  };
  const all = () => { panel(); paint(); turn(); };
  const go = (g, w = null) => { st.goal = g; st.w = w; st.pick = hov = null; tip.classList.remove('on'); all(); };
  const stop = () => { clearInterval(tour); tour = 0; $('[data-sdtour] span', sd).textContent = 'عرض الأهداف تباعًا'; };
  const tipOn = (t, h) => { tip.innerHTML = h; const a = t.getBoundingClientRect(), b = box.getBoundingClientRect(); tip.style.left = Math.max(120, Math.min(b.width - 120, a.left + a.width / 2 - b.left)) + 'px'; tip.style.top = Math.max(56, a.top - b.top - 8) + 'px'; tip.classList.add('on'); };
  sd.addEventListener('click', (e) => {
    const q = (s) => e.target.closest(s); let b;
    if (q('[data-sdtour]')) { if (tour) return stop(); let k = 0; go(0); $('[data-sdtour] span', sd).textContent = 'إيقاف العرض'; tour = setInterval(() => { if (!sd.isConnected) return clearInterval(tour); if (++k >= L.G.length) { stop(); return go(null); } go(k); }, 5500); return; }
    if (tour) stop();
    if (q('[data-sdfull]')) { if (document.fullscreenElement) document.exitFullscreen(); else if (sd.requestFullscreen) sd.requestFullscreen().catch(() => {}); return; }
    if ((b = q('[data-sdy]'))) { st.year = +b.dataset.sdy; return all(); }
    if ((b = q('[data-sdsec]'))) { st.sec = b.dataset.sdsec; return all(); }
    if (q('[data-sdall]')) return go(null);
    if (q('[data-sdgoal]')) return go(st.goal);
    if (q('[data-sdunpick]')) { st.pick = hov = null; return all(); }
    if ((b = q('[data-sdstep]'))) return go((st.goal + +b.dataset.sdstep + L.G.length) % L.G.length);
    if ((b = q('[data-sdp]'))) { st.year = 0; st.sec = ''; st.pick = b.dataset.sdp; $('.sdl-q input', sd).value = ''; $('.sdl-ql', sd).innerHTML = ''; return all(); }
    if ((b = q('.sdl-c'))) { st.pick = b.dataset.p; tip.classList.remove('on'); return all(); }
    if ((b = q('[data-sdw]'))) return go(W.get(b.dataset.sdw).gi, b.dataset.sdw);
    if ((b = q('.sdl-w'))) return go(W.get(b.dataset.w).gi, b.dataset.w);
    if ((b = q('[data-goal]'))) return go(+b.dataset.goal);
  });
  sd.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const c = e.target.closest('.sdl-c'), w = e.target.closest('.sdl-w'), g = e.target.closest('.sdl-ga'); let id = null;
    if (c) { const p = byId.get(c.dataset.p); if (!st.pick) id = p.id; tipOn(c, `<b>${esc(partnerName(p))}</b><small>${esc(W.get(c.dataset.w).t)}</small>`); }
    else if (w) { const x = W.get(w.dataset.w); tipOn(w, `<b>${esc(x.t)}</b><small>${x.gap ? 'فجوة: لا توجد شراكة' : frCount(cnt(x.ps))}</small>`); }
    else if (g) { const x = L.G[g.dataset.goal]; tipOn(g, `<b>${esc(x.g.t)}</b><small>${frCount(cnt(x.g.ps))}</small>`); }
    else tip.classList.remove('on');
    if (id !== hov) { hov = id; paint(); }
  });
  sd.addEventListener('pointerleave', () => { tip.classList.remove('on'); if (hov) { hov = null; paint(); } });
  $('.sdl-q input', sd).addEventListener('input', (e) => { const n = normAr(e.target.value.trim()), hit = n ? S.linked.filter((p) => normAr(partnerName(p)).includes(n)).slice(0, 6) : []; $('.sdl-ql', sd).innerHTML = hit.map((p) => `<button type="button" data-sdp="${esc(p.id)}">${esc(partnerName(p))}</button>`).join('') || (n ? '<p>لا توجد جهة بهذا الاسم.</p>' : ''); });
  sd.addEventListener('keydown', (e) => {
    if (e.target.matches('input')) { if (e.key === 'Enter') { const b = $('[data-sdp]', sd); if (b) b.click(); } return; }
    if (e.key === 'Escape' && !document.fullscreenElement && (st.goal !== null || st.pick)) { if (tour) stop(); go(null); const b = $('.sdl-p [data-goal]', sd); if (b) b.focus({ preventScroll: true }); }
  });
  all();
  if (fresh && !sd.classList.contains('still')) { sd.classList.add('in'); setTimeout(() => sd.classList.remove('in'), 1900); }
  if (typeof ResizeObserver === 'function') { let lw = 0; const ro = new ResizeObserver(() => { if (!sd.isConnected) return ro.disconnect(); if (sd.clientWidth !== lw) { lw = sd.clientWidth; turn(); } }); ro.observe(sd); }
}
