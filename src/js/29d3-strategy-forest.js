/* =====================================================================
   غابة الأثر — العرض التفاعلي للارتباط الاستراتيجي
   كل هدف شجرة، وكل مبادرة غصن، وكل شراكة ثمرة بشعار الجهة، والفجوة بذرة تنتظر شريكًا.
   كل ما يظهر محسوب من stratSummary لحظة الفتح؛ لا أرقام مكتوبة هنا.
   ===================================================================== */
const FR_COL = { SO1: '#E0B75E', SO2: '#63C08E', SO3: '#4FB3BF', SO4: '#93A6E6', EO: '#C79ADB' };
const frCol = (k) => FR_COL[k] || '#63C08E';
const frRnd = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const frYear = (p) => (p.stage === 'signed' && signedOn(p) ? +String(signedOn(p)).slice(0, 4) : 0);
const frCount = (n) => plural(n, 'شراكة واحدة', 'شراكتان', 'شراكات', 'شراكة');
const frBig = (n) => { const t = frCount(n); return /^\d/.test(t) ? t.replace(/^[\d,]+/, (d) => `<b>${d}</b>`) : `<b>${t}</b>`; };

/* توزيع أغصان الشجرة: دوائر تتنافر حتى لا تتداخل، ثم تُحسب حدود الشجرة */
function frTree(g, gi) {
  const cl = g.inits.map((i, x) => ({ id: `${gi}-${x}`, t: i.t, c: i.c, ps: i.ps, gap: !i.ps.length }));
  if (g.noInit.length) cl.push({ id: `${gi}-w`, t: 'تخدم الهدف كاملًا', c: '', ps: g.noInit, whole: true });
  /* الأقدم توقيعًا في قلب الغصن، فينمو من الداخل إلى الخارج عبر السنوات */
  cl.forEach((c) => { c.ps = [...c.ps].sort((a, b) => (frYear(a) || 9999) - (frYear(b) || 9999)); });
  const n = cl.length, trunk = 185 + Math.min(85, g.ps.length * 1.3);
  cl.forEach((c, i) => {
    c.r = c.ps.length ? 17 * Math.sqrt(c.ps.length) + 16 : 24; c.b = Math.max(c.r, 60) + 11;
    const a = Math.PI * (n === 1 ? .5 : .06 + .88 * i / (n - 1)); c.x = Math.cos(a) * 190; c.y = -trunk - 70 - Math.sin(a) * 170;
  });
  const cy = -trunk - 130;
  for (let k = 0; k < 420; k++) {
    cl.forEach((c) => { c.x *= .985; c.y += (cy - c.y) * .012; });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const p = cl[i], q = cl[j]; let dx = q.x - p.x, dy = q.y - p.y; const d = Math.hypot(dx, dy) || 1, o = p.b + q.b - d;
      if (o > 0) { dx /= d; dy /= d; const w = q.b / (p.b + q.b); p.x -= dx * o * w; p.y -= dy * o * w; q.x += dx * o * (1 - w); q.y += dy * o * (1 - w); }
    }
    cl.forEach((c) => { c.y = Math.min(c.y, -trunk - c.r * .75); });
  }
  const x0 = Math.min(-105, ...cl.map((c) => c.x - c.b)), x1 = Math.max(105, ...cl.map((c) => c.x + c.b)), top = Math.min(...cl.map((c) => c.y - c.r)) - 26;
  return { g, gi, cl, trunk, x0, x1, top };
}
function frLayout(S) {
  const T = S.goals.map(frTree); let x = 40;
  [...T].reverse().forEach((t) => { t.x = x - t.x0; x += t.x1 - t.x0 + 26; }); /* الهدف الأول يمينًا */
  const W = x + 14, up = Math.max(260, ...T.map((t) => -t.top)), G = up + 10, H = G + 100;
  T.forEach((t) => { t.y = G + Math.sin(t.x / 210) * 9; });
  return { T, W, H, G };
}

function frWorldSVG(L) {
  const leaf = 'M0 0C5 -7 5 -15 0 -22C-5 -15 -5 -7 0 0Z', out = [];
  const ground = []; for (let x = -2400; x <= L.W + 2400; x += 40) ground.push(`${x} ${(L.G + Math.sin(x / 210) * 9).toFixed(1)}`);
  out.push(`<path d="M${ground.join('L')}V${L.H + 2400}H-2400Z" fill="url(#frG)"/><path d="M${ground.join('L')}" fill="none" stroke="#E6C786" stroke-opacity=".5" stroke-width="1.6"/>`);
  L.T.forEach((t) => {
    const R = frRnd(t.gi * 977 + 13), col = frCol(t.g.k), w = 9 + Math.min(13, t.g.ps.length * .2), fy = -t.trunk * .62;
    const grass = Array.from({ length: 16 }, () => { const gx = (R() - .5) * 170, h = 7 + R() * 13; return `<path d="M${gx.toFixed(1)} 3q${((R() - .5) * 7).toFixed(1)} ${(-h * .6).toFixed(1)} ${((R() - .5) * 11).toFixed(1)} ${(-h).toFixed(1)}" stroke="#7FB894" stroke-opacity=".5" stroke-width="1.5" fill="none"/>`; }).join('');
    const br = t.cl.map((c, i) => {
      const ey = c.y + c.r * .2, bw = c.ps.length ? 3 + Math.sqrt(c.ps.length) * 1.5 : 2.4, sy = fy * (.8 + .25 * ((i * 7) % 5) / 5);
      return `<path class="fr-br" data-c="${c.id}" pathLength="1" style="--i:${i}" d="M0 ${sy.toFixed(1)}C${(c.x * .12).toFixed(1)} ${(sy - 60).toFixed(1)} ${(c.x * .85).toFixed(1)} ${(ey + Math.max(30, c.r * .9)).toFixed(1)} ${c.x.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="url(#frT)" stroke-width="${bw.toFixed(1)}" stroke-linecap="round"/>`;
    }).join('');
    const fol = t.cl.map((c, i) => {
      if (c.gap) return '';
      const puffs = Math.max(6, Math.round(c.r / 9)), P = Array.from({ length: puffs }, (_, k) => { const a = k / puffs * 6.283 + R() * .3, q = c.r * .72; return `<circle cx="${(Math.cos(a) * q).toFixed(1)}" cy="${(Math.sin(a) * q).toFixed(1)}" r="${(c.r * (.38 + R() * .14)).toFixed(1)}"/>`; }).join('');
      const lv = Math.round(c.r / 3.2), V = Array.from({ length: lv }, (_, k) => { const a = k / lv * 6.283 + R() * .2, q = c.r * (.92 + R() * .16), s = .55 + R() * .5; return `<path d="${leaf}" transform="translate(${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}) rotate(${(a * 57.3 + 90 + (R() - .5) * 50).toFixed(0)}) scale(${s.toFixed(2)})" opacity="${(.45 + R() * .5).toFixed(2)}"/>`; }).join('');
      return `<g transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})"><g class="fr-fo" data-c="${c.id}" style="--i:${i}"><g fill="${col}" fill-opacity=".2">${P}</g><circle r="${(c.r * .95).toFixed(1)}" fill="${col}" fill-opacity=".2"/><g fill="${col}">${V}</g></g></g>`;
    }).join('');
    out.push(`<g class="fr-tr" data-g="${t.gi}" transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})" style="--t:${t.gi}"><ellipse cy="6" rx="${(70 + w * 3).toFixed(0)}" ry="9" fill="#04120F" opacity=".45"/>${br}<path class="fr-tk" d="M${-w} 6Q${-w * .45} ${(fy * .5).toFixed(1)} ${-w * .42} ${(fy * 1.08).toFixed(1)}L${w * .42} ${(fy * 1.08).toFixed(1)}Q${w * .45} ${(fy * .5).toFixed(1)} ${w} 6Q0 1 ${-w} 6Z" fill="url(#frT)"/>${fol}${grass}</g>`);
  });
  return `<svg class="fr-svg" width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true"><defs>
    <linearGradient id="frG" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${L.G}" y2="${L.H + 60}"><stop stop-color="#1B5743"/><stop offset="1" stop-color="#071C17"/></linearGradient>
    <linearGradient id="frT" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="-420"><stop stop-color="#7C6136"/><stop offset=".5" stop-color="#BFA069"/><stop offset="1" stop-color="#EAD6A6"/></linearGradient></defs>${out.join('')}<g class="fr-arcs"></g></svg>`;
}

function stratForestHTML(S) {
  const L = frLayout(S), pct = S.total ? S.linked.length / S.total : 0;
  const years = [...new Set(S.linked.map(frYear).filter((y) => y && y <= today().getFullYear()))].sort();
  const secs = [...new Set(S.linked.map(pSector).filter(Boolean))].map((s) => [s, S.linked.filter((p) => pSector(p) === s).length]).sort((a, b) => b[1] - a[1]);
  const fruits = L.T.map((t) => t.cl.map((c) => {
    const X = t.x + c.x, Y = t.y + c.y;
    const lab = `<button type="button" class="fr-lb ${c.gap ? 'gap' : ''}" data-c="${c.id}" data-g="${t.gi}" tabindex="-1" style="left:${X.toFixed(1)}px;top:${(Y + c.r * (c.gap ? 1.1 : .97)).toFixed(1)}px"><span>${esc(c.t)}</span><b>${c.ps.length || 'فجوة'}</b></button>`;
    if (c.gap) return `<button type="button" class="fr-seed" data-c="${c.id}" data-g="${t.gi}" tabindex="-1" aria-label="${esc(`فجوة: ${c.t}`)}" style="left:${X.toFixed(1)}px;top:${Y.toFixed(1)}px"><i></i></button>${lab}`;
    return c.ps.map((p, i) => {
      const r = c.ps.length === 1 ? 0 : 17 * Math.sqrt(i + .5), a = i * 2.39996;
      return `<button type="button" class="fr-f" data-p="${esc(p.id)}" data-c="${c.id}" data-g="${t.gi}" tabindex="-1" aria-label="${esc(partnerName(p))}" style="left:${(X + Math.cos(a) * r).toFixed(1)}px;top:${(Y + Math.sin(a) * r).toFixed(1)}px;--c:${frCol(t.g.k)};--d:${(900 + t.gi * 130 + i * 22)}ms">${plateHTML(partnerById(p.partnerId), 28)}</button>`;
    }).join('') + lab;
  }).join('')).join('');
  const signs = L.T.map((t) => `<button type="button" class="fr-sg" data-goal="${t.gi}" style="left:${t.x.toFixed(1)}px;top:${(t.y + 16).toFixed(1)}px;width:${(t.x1 - t.x0 - 10).toFixed(0)}px;--c:${frCol(t.g.k)}" aria-label="${esc(`${t.g.t}: ${frCount(t.g.ps.length)}`)}"><span><em>${esc(t.g.k)}</em><b data-gn="${t.gi}">${t.g.ps.length}</b></span><small>${esc(t.g.t)}</small></button>`).join('');
  const fly = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;top:${20 + (i * 53) % 66}%;--d:${(i * 7) % 11}s;--s:${7 + (i * 5) % 8}s"></i>`).join('');
  return `<section class="fr ${matchMedia('(prefers-reduced-motion:reduce)').matches ? 'still' : ''}" id="stratForest" aria-label="غابة الأثر: عرض تفاعلي للارتباط الاستراتيجي">
    <div class="fr-st">
      <div class="fr-sky"><span class="fr-glow"></span><svg class="fr-hl" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 230Q200 120 420 210T860 170T1270 200T1600 130V400H0Z" fill="#17513F" opacity=".5"/><path d="M0 290Q260 190 560 270T1080 240T1600 250V400H0Z" fill="#0F4032" opacity=".85"/></svg><div class="fr-fly">${fly}</div></div>
      <div class="fr-w" style="width:${L.W}px;height:${L.H}px">${frWorldSVG(L)}${fruits}${signs}</div>
      <header class="fr-hd"><span class="sgv-eye">غابة الأثر</span><h2 data-frh></h2><p data-frs></p></header>
      <div class="fr-sun">${sgRing(pct, 104, 7)}<div><b>${Math.round(pct * 100)}%</b><span>تغطية المحفظة</span></div></div>
      <div class="fr-tip" role="status"></div>
      <div class="fr-bar">
        ${years.length > 1 ? `<div class="fr-yr"><button type="button" class="fr-ib" data-frplay title="شاهد الغابة تنمو سنة بسنة" aria-label="تشغيل النمو">${icon('play')}</button><div class="fr-ys" role="group" aria-label="النمو عبر السنوات">${years.map((y) => `<button type="button" data-fry="${y}">${y}</button>`).join('')}<button type="button" data-fry="0">الكل</button></div></div>` : ''}
        <div class="fr-sc" role="group" aria-label="القطاع">${secs.map(([s, n]) => `<button type="button" data-frsec="${esc(s)}">${esc(s)} <em>${n}</em></button>`).join('')}</div>
        <div class="fr-q">${icon('search')}<input type="search" placeholder="أين تثمر جهة معيّنة؟" aria-label="ابحث عن جهة" autocomplete="off"><div class="fr-ql"></div></div>
        <button type="button" class="fr-ib tx" data-frtour>${icon('play')} <span>جولة</span></button>
        <button type="button" class="fr-ib" data-frfull title="ملء الشاشة" aria-label="ملء الشاشة">${icon('expand')}</button>
      </div>
    </div>
    <aside class="fr-pn" aria-live="polite"></aside>
  </section>
  ${S.pending.length && !App.share ? `<div class="fr-pend">${icon('alert')} ${S.pending.length} ارتباطًا مقترحًا آليًا بانتظار الاعتماد — <a href="#" data-sgv="rv">مراجعة الربط</a></div>` : ''}`;
}

function stratForestMount(el, S, fresh) {
  const fr = $('#stratForest', el); if (!fr) return;
  const L = frLayout(S), stage = $('.fr-st', fr), world = $('.fr-w', fr), pn = $('.fr-pn', fr), tip = $('.fr-tip', fr), arcs = $('.fr-arcs', fr);
  const st = App.strat.fr = App.strat.fr || { goal: null, init: null, pick: null, year: 0, sec: '' };
  if (!(st.goal in L.T)) st.goal = st.init = null;
  if (st.pick && !S.linked.some((p) => p.id === st.pick)) st.pick = null;
  const C = new Map(L.T.flatMap((t) => t.cl.map((c) => [c.id, { ...c, tree: t }])));
  if (st.init && !C.has(st.init)) st.init = null;
  const fruits = $$('.fr-f', fr), byId = new Map(S.linked.map((p) => [p.id, p]));
  let pan = 0, play = 0, tour = 0; const narrow = () => stage.clientWidth < 760;
  const inYear = (p) => !st.year || (frYear(p) && frYear(p) <= st.year), inSec = (p) => !st.sec || pSector(p) === st.sec, vis = (p) => inYear(p) && inSec(p);

  const cam = () => {
    const w = stage.clientWidth, h = stage.clientHeight, bar = $('.fr-bar', fr).offsetHeight + (narrow() ? 8 : 20), side = !narrow() && (st.goal !== null || st.pick) ? 372 : 0; let s, tx, ty;
    if (st.goal !== null && !st.pick) {
      const t = L.T[st.goal], bw = t.x1 - t.x0 + 30, bh = 40 - t.top, top = narrow() ? 20 : 34;
      s = Math.min(1.9, (w - side - 30) / bw, (h - top - bar - 16) / bh);
      tx = side + (w - side) / 2 - (t.x + (t.x0 + t.x1) / 2) * s; ty = h - bar - 16 - (t.y + 40) * s;
    } else {
      const fit = Math.min((w - side) / L.W, (h - bar - 112) / L.H); s = narrow() ? Math.max(fit, Math.min(.5, (h - bar - 140) / L.H)) : fit;
      const free = w - side - L.W * s, big = L.T.reduce((a, t) => (t.g.ps.length > a.g.ps.length ? t : a), L.T[0]);
      if (free >= 0) tx = side + free / 2; else { tx = (w - side) / 2 - big.x * s + pan; const c = Math.min(0, Math.max(free, tx)); pan += c - tx; tx = c; }
      ty = h - bar - L.H * s;
    }
    world.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
    world.style.setProperty('--inv', (1 / s).toFixed(3));
    $('.fr-hl', fr).style.transform = st.goal !== null ? `scale(1.18) translateX(${((st.goal - 2) * 2.2).toFixed(1)}%)` : '';
  };

  const row = (p, sub) => `<a class="fr-r" href="#/partnerships/${esc(p.id)}">${plateHTML(partnerById(p.partnerId), 36)}<span><b>${esc(partnerName(p))}</b><small>${esc(sub)}</small></span></a>`;
  const src = (p) => (pStrat(p).src === 'auto' && !App.share ? 'مقترح آلي' : pSector(p) || '');
  const back = (a, t) => `<button type="button" class="fr-bk" ${a}>${icon('arrowR')} ${t}</button>`;
  const panel = () => {
    let h = '';
    if (st.pick) {
      const p = byId.get(st.pick), on = [...C.values()].filter((c) => c.ps.some((x) => x.id === p.id));
      h = `${back('data-frunpick', st.goal !== null ? 'العودة إلى الشجرة' : 'الغابة كاملة')}<div class="fr-ph">${plateHTML(partnerById(p.partnerId), 56)}<h3>${esc(partnerName(p))}</h3><p>${esc([pSector(p), `تثمر في ${plural(on.length, 'غصن واحد', 'غصنين', 'أغصان', 'غصنًا')}`].filter(Boolean).join(' · '))}</p></div>
        <div class="fr-ls">${on.map((c) => `<button type="button" class="fr-i" data-goto="${c.id}" style="--c:${frCol(c.tree.g.k)}"><em>${esc(c.tree.g.k)}</em><span>${esc(c.whole ? c.tree.g.t : c.t)}</span></button>`).join('')}</div><a class="fr-go" href="#/partnerships/${esc(p.id)}">فتح صفحة الشراكة</a>`;
    } else if (st.init) {
      const c = C.get(st.init), ps = c.ps.filter(vis);
      h = `${back('data-frgoal', 'كل أغصان الشجرة')}<div class="fr-ph" style="--c:${frCol(c.tree.g.k)}"><em>${esc(c.c || c.tree.g.k)}</em><h3>${esc(c.t)}</h3><p>${c.gap ? 'بذرة تنتظر شريكًا: لا توجد شراكة تخدم هذه المبادرة' : frCount(ps.length)}</p></div>
        ${c.gap ? (App.share ? '' : '<a class="fr-go" href="#" data-sgv="gaps">استعراض الفجوات</a>') : `<div class="fr-ls">${ps.map((p) => row(p, src(p))).join('') || '<p class="fr-no">لا شراكات ضمن هذا الاختيار.</p>'}</div>`}`;
    } else if (st.goal !== null) {
      const t = L.T[st.goal], ps = t.g.ps.filter(vis), real = t.cl.filter((c) => !c.whole), on = real.filter((c) => c.ps.some(vis)).length, mx = Math.max(1, ...t.cl.map((c) => c.ps.filter(vis).length));
      h = `${back('data-frall', 'الغابة كاملة')}<div class="fr-ph" style="--c:${frCol(t.g.k)}"><em>${esc(t.g.k)}</em><h3>${esc(t.g.t)}</h3><p>${frBig(ps.length)} · ${on} من ${real.length} مبادرات</p></div>
        <div class="fr-ls">${t.cl.map((c) => { const n = c.ps.filter(vis).length; return `<button type="button" class="fr-i ${c.gap ? 'gap' : ''}" data-ini="${c.id}" style="--c:${frCol(t.g.k)}"><span>${esc(c.t)}</span><b>${c.gap ? 'فجوة' : n}</b><i style="--w:${(n / mx * 100).toFixed(0)}%"></i></button>`; }).join('')}</div>
        <div class="fr-nx"><button type="button" data-frstep="-1">الهدف السابق</button><button type="button" data-frstep="1">الهدف التالي</button></div>`;
    }
    pn.innerHTML = h; fr.classList.toggle('open', !!h); if (h) hydrateFiles(pn);
  };
  const thread = () => {
    arcs.innerHTML = ''; if (!st.pick && !st.hov) return;
    const pts = fruits.filter((f) => f.dataset.p === (st.pick || st.hov) && !f.classList.contains('off')).map((f) => [parseFloat(f.style.left), parseFloat(f.style.top)]).sort((a, b) => a[0] - b[0]);
    arcs.innerHTML = pts.slice(1).map((b, i) => { const a = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return `<path pathLength="1" d="M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - Math.min(150, d * .35)} ${b[0]} ${b[1]}"/>`; }).join('');
  };
  const paint = () => {
    const act = st.pick || st.hov;
    fr.classList.toggle('focus', st.goal !== null && !st.pick); fr.classList.toggle('picking', !!act); fr.classList.toggle('sel', !!st.init && !st.pick);
    fruits.forEach((f) => { const p = byId.get(f.dataset.p); f.classList.toggle('off', !inYear(p)); f.classList.toggle('dim', !inSec(p)); f.classList.toggle('on', f.dataset.p === act); });
    C.forEach((c) => {
      const yr = c.ps.filter(inYear).length, n = c.ps.filter(vis).length;
      $$(`[data-c="${c.id}"]`, fr).forEach((x) => { x.classList.toggle('cur', c.id === st.init); if (x.classList.contains('fr-fo')) x.style.setProperty('--k', c.ps.length ? Math.sqrt(yr / c.ps.length).toFixed(3) : 0); });
      const b = $(`.fr-lb[data-c="${c.id}"] b`, fr); if (b && !c.gap) b.textContent = n;
    });
    $$('[data-g]', world).forEach((x) => x.classList.toggle('away', st.goal !== null && !st.pick && +x.dataset.g !== st.goal));
    $$('.fr-sg', world).forEach((x) => x.classList.toggle('away', st.goal !== null && !st.pick));
    L.T.forEach((t) => { $(`[data-gn="${t.gi}"]`, fr).textContent = t.g.ps.filter(vis).length; });
    const V = S.linked.filter(vis), gi = S.goals.filter((g) => g.ps.some(vis)).length, ii = S.goals.flatMap((g) => g.inits).filter((i) => i.ps.some(vis)).length, sec = st.sec ? ` · القطاع: ${esc(st.sec)}` : '';
    $('[data-frh]', fr).innerHTML = st.year ? `${frBig(V.length)} موقّعة حتى ${st.year}` : st.sec ? `${frBig(V.length)} تخدم أهداف المؤسسة` : `<b>${S.linked.length}</b> من ${S.total} شراكة تخدم أهداف المؤسسة`;
    const gaps = S.initsAll - S.initsOn;
    $('[data-frs]', fr).innerHTML = `${gi} من ${S.goals.length} أهداف · ${ii} من ${S.initsAll} مبادرة${!st.year && !st.sec ? (gaps ? ` · ${plural(gaps, 'بذرة واحدة تنتظر', 'بذرتان تنتظران', 'بذور تنتظر', 'بذرة تنتظر')} شريكًا` : ' · كل المبادرات مثمرة') : sec}`;
    $$('[data-fry]', fr).forEach((b) => { b.classList.toggle('on', +b.dataset.fry === st.year); b.setAttribute('aria-pressed', +b.dataset.fry === st.year); });
    $$('[data-frsec]', fr).forEach((b) => { b.classList.toggle('on', b.dataset.frsec === st.sec); b.setAttribute('aria-pressed', b.dataset.frsec === st.sec); });
    thread();
  };
  const all = () => { panel(); paint(); cam(); };
  const goal = (g, i = null) => { st.goal = g; st.init = i; st.pick = st.hov = null; hideTip(); all(); };
  const stopPlay = () => { clearInterval(play); play = 0; const b = $('[data-frplay]', fr); if (b) b.classList.remove('on'); };
  const stopTour = () => { clearInterval(tour); tour = 0; const b = $('[data-frtour]', fr); b.classList.remove('on'); $('span', b).textContent = 'جولة'; };
  const hideTip = () => tip.classList.remove('on');
  const showTip = (t, x) => { tip.innerHTML = x; const a = t.getBoundingClientRect(), s = stage.getBoundingClientRect(); tip.style.left = Math.max(130, Math.min(s.width - 130, a.left + a.width / 2 - s.left)) + 'px'; tip.style.top = Math.max(70, a.top - s.top - 10) + 'px'; tip.classList.add('on'); };

  let drag = null, moved = false;
  fr.addEventListener('click', (e) => {
    if (moved) { moved = false; e.stopPropagation(); return; }
    const q = (s) => e.target.closest(s); let b;
    if (!q('[data-frtour]')) stopTour();
    if (q('[data-frplay]')) {
      if (play) return stopPlay();
      const ys = $$('[data-fry]', fr).map((x) => +x.dataset.fry); let k = 0; fr.classList.remove('grow'); st.goal = st.init = st.pick = null; st.year = ys[0]; all(); q('[data-frplay]').classList.add('on');
      play = setInterval(() => { if (!fr.isConnected) return clearInterval(play); st.year = ys[++k]; paint(); if (k >= ys.length - 1) stopPlay(); }, 1500); return;
    }
    if ((b = q('[data-fry]'))) { stopPlay(); st.year = +b.dataset.fry; return all(); }
    if ((b = q('[data-frsec]'))) { st.sec = st.sec === b.dataset.frsec ? '' : b.dataset.frsec; return all(); }
    if (q('[data-frtour]')) {
      if (tour) return stopTour();
      stopPlay(); let k = 0; goal(0); b = q('[data-frtour]'); b.classList.add('on'); $('span', b).textContent = 'إيقاف';
      tour = setInterval(() => { if (!fr.isConnected) return clearInterval(tour); if (++k >= L.T.length) { stopTour(); return goal(null); } goal(k); }, 5500); return;
    }
    if (q('[data-frfull]')) { if (document.fullscreenElement) document.exitFullscreen(); else if (fr.requestFullscreen) fr.requestFullscreen().catch(() => {}); return; }
    if (q('[data-frall]')) return goal(null);
    if (q('[data-frgoal]')) return goal(st.goal);
    if (q('[data-frunpick]')) { st.pick = st.hov = null; return all(); }
    if ((b = q('[data-frstep]'))) return goal((st.goal + +b.dataset.frstep + L.T.length) % L.T.length);
    if ((b = q('[data-ini],[data-goto]'))) { const id = b.dataset.ini || b.dataset.goto; return goal(C.get(id).tree.gi, id); }
    if ((b = q('[data-frp]'))) { st.year = 0; st.sec = ''; st.pick = b.dataset.frp; $('.fr-q input', fr).value = ''; $('.fr-ql', fr).innerHTML = ''; return all(); }
    if ((b = q('.fr-f'))) { st.pick = b.dataset.p; hideTip(); return all(); }
    if ((b = q('.fr-lb,.fr-seed'))) return goal(+b.dataset.g, b.dataset.c);
    if ((b = q('[data-goal]'))) return goal(+b.dataset.goal);
    if ((b = q('.fr-tr'))) return goal(+b.dataset.g);
    if (q('.fr-w,.fr-sky') && (st.goal !== null || st.pick)) goal(null);
  });
  fr.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const f = e.target.closest('.fr-f'), sd = e.target.closest('.fr-seed');
    if (f && !st.pick) { const p = byId.get(f.dataset.p), k = fruits.filter((x) => x.dataset.p === p.id).length; showTip(f, `<b>${esc(partnerName(p))}</b><small>${esc(C.get(f.dataset.c).t)}${k > 1 ? ` · تثمر في ${plural(k, '', 'غصنين', 'أغصان', 'غصنًا')}` : ''}</small>`); if (st.hov !== p.id) { st.hov = p.id; paint(); } }
    else if (sd) showTip(sd, `<b>${esc(C.get(sd.dataset.c).t)}</b><small>بذرة تنتظر شريكًا</small>`);
    else { hideTip(); if (st.hov) { st.hov = null; paint(); } }
  });
  fr.addEventListener('pointerleave', () => { hideTip(); if (st.hov) { st.hov = null; paint(); } });
  stage.addEventListener('pointerdown', (e) => { moved = false; if (st.goal === null && narrow() && !e.target.closest('.fr-bar')) drag = { x: e.clientX, pan }; });
  stage.addEventListener('pointermove', (e) => {
    if (drag) { const d = e.clientX - drag.x; if (Math.abs(d) > 6) { moved = true; world.classList.add('drag'); pan = drag.pan + d; cam(); } return; }
    if (e.pointerType !== 'touch') { const r = stage.getBoundingClientRect(); stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => stage.addEventListener(n, () => { drag = null; world.classList.remove('drag'); }));
  $('.fr-q input', fr).addEventListener('input', (e) => {
    const n = normAr(e.target.value.trim()), hit = n ? S.linked.filter((p) => normAr(partnerName(p)).includes(n)).slice(0, 6) : [];
    $('.fr-ql', fr).innerHTML = hit.map((p) => `<button type="button" data-frp="${esc(p.id)}">${esc(partnerName(p))}</button>`).join('') || (n ? '<p>لا توجد جهة بهذا الاسم.</p>' : '');
  });
  fr.addEventListener('keydown', (e) => {
    if (e.target.matches('input')) { if (e.key === 'Enter') { const b = $('[data-frp]', fr); if (b) b.click(); } return; }
    if (e.key === 'Escape' && !document.fullscreenElement && (st.goal !== null || st.pick)) { stopTour(); goal(null); const b = $('.fr-sg', fr); if (b) b.focus({ preventScroll: true }); }
  });
  st.hov = null; world.classList.add('drag'); all(); void world.offsetWidth; world.classList.remove('drag');
  if (fresh && !fr.classList.contains('still')) { fr.classList.add('grow'); setTimeout(() => fr.classList.remove('grow'), 4200); }
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(() => { if (!fr.isConnected) return ro.disconnect(); cam(); }); ro.observe(stage); }
}
