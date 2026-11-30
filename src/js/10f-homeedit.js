/* =====================================================================
   تخصيص الرئيسية لكل مستخدم: ترتيب الأقسام وإخفاؤها، مع حفظ واستعادة الافتراضي بضغطة.
   - يُحفظ في هذا الجهاز لكل حساب ولكل شكل (القائمة الجانبية / العلوية) على حدة.
   - الواجهة الافتتاحية والاختصارات وخاتمة الصفحة ثابتة في مكانها.
   ===================================================================== */
const HE_FIXED = new Set(['bo-hero', 'bo-quick', 'bo-close', 'hero']);
const heKey = () => { let a = ''; try { a = currentAccountId() || ''; } catch (_) { /* */ } return `shk_home_layout:${a || 'local'}:${design()}`; };
const heLoad = () => { try { return JSON.parse(localStorage.getItem(heKey()) || 'null'); } catch (_) { return null; } };
const heSave = (v) => { try { v ? localStorage.setItem(heKey(), JSON.stringify(v)) : localStorage.removeItem(heKey()); } catch (_) { /* */ } };
/* مفتاح ثابت لكل قسم: عنوانه أو اسمه، وإلا أول صنف له */
function heSecKey(s) {
  const c = (s.className || '').split(/\s+/)[0];
  if (HE_FIXED.has(c)) return c;
  return (s.getAttribute('aria-label') || (s.querySelector('h2') || {}).textContent || c || '').trim().replace(/\s+/g, ' ').slice(0, 40);
}
const heName = (s) => { const t = (s.querySelector('h2') || {}).textContent || s.getAttribute('aria-label') || ''; return t.trim().replace(/^\d+\s*/, '') || 'قسم'; };
function heSections(box) { return [...box.children].filter((x) => x.tagName === 'SECTION' && !HE_FIXED.has(heSecKey(x))); }

function homeLayout(el) {
  const box = el.querySelector('.bo-home, .home'); if (!box || App.share) return;
  const secs = heSections(box); if (!secs.length) return;
  secs.forEach((s) => { s.dataset.hk = heSecKey(s); });
  /* تطبيق الترتيب والإخفاء المحفوظين */
  const L0 = heLoad();
  if (L0) {
    const anchor = secs[secs.length - 1].nextElementSibling;
    const byKey = new Map(secs.map((s) => [s.dataset.hk, s]));
    const ordered = [...(L0.order || []).map((k) => byKey.get(k)).filter(Boolean), ...secs.filter((s) => !(L0.order || []).includes(s.dataset.hk))];
    ordered.forEach((s) => box.insertBefore(s, anchor));
    secs.forEach((s) => s.classList.toggle('he-hidden', (L0.hidden || []).includes(s.dataset.hk)));
  }
  /* زر التعديل الصغير أعلى الرئيسية */
  const bar = document.createElement('div'); bar.className = 'he-bar no-print';
  bar.innerHTML = `<button type="button" class="he-ic" data-he="edit" title="تخصيص أقسام الرئيسية" aria-label="تخصيص أقسام الرئيسية">${icon('edit')}</button><button type="button" class="he-ic ok he-done" data-he="save" title="حفظ والخروج من التعديل" aria-label="حفظ والخروج من التعديل">${icon('check')}</button>`;
  /* شريط الحفظ يطفو أسفل الشاشة أثناء التعديل */
  const fl = document.createElement('div'); fl.className = 'he-float no-print';
  fl.innerHTML = `<span class="he-fl-t">ترتيب الرئيسية</span><button type="button" class="he-ic ok" data-he="save" title="حفظ الترتيب" aria-label="حفظ">${icon('check')}</button><button type="button" class="he-ic" data-he="cancel" title="إلغاء التعديل" aria-label="إلغاء">${icon('x')}</button><button type="button" class="he-ic" data-he="reset" title="استعادة الوضع الافتراضي" aria-label="استعادة الوضع الافتراضي">${icon('history')}</button>`;
  box.appendChild(fl);
  const tools = box.querySelector('.hero-tools'); /* النسخة الجانبية: بجوار أدوات الواجهة الموجودة */
  if (tools) { bar.classList.add('in-tools'); tools.prepend(bar); } else box.prepend(bar);
  const ctrl = (s) => `<div class="he-ctl no-print"><b>${esc(heName(s))}</b><button type="button" class="he-ic" data-hm="-1" title="لأعلى">${icon('chevD')}</button><button type="button" class="he-ic" data-hm="1" title="لأسفل">${icon('chevD')}</button><button type="button" class="he-ic" data-hv title="إخفاء أو إظهار">${icon('eye')}</button></div>`;
  const enter = () => { box.classList.add('he-on'); heSections(box).forEach((s) => { if (!s.querySelector(':scope > .he-ctl')) s.insertAdjacentHTML('afterbegin', ctrl(s)); }); };
  const leave = () => { box.classList.remove('he-on'); box.querySelectorAll('.he-ctl').forEach((c) => c.remove()); };
  const onBar = (e) => {
    const b = e.target.closest('[data-he]'); if (!b) return;
    const a = b.dataset.he;
    if (a === 'edit') return enter();
    if (a === 'save') { const cur = heSections(box); heSave({ order: cur.map((s) => s.dataset.hk), hidden: cur.filter((s) => s.classList.contains('he-hidden')).map((s) => s.dataset.hk) }); leave(); toast('حُفظ ترتيب الرئيسية'); return; }
    if (a === 'cancel') { leave(); route(); return; }
    if (a === 'reset') { heSave(null); leave(); route(); toast('استُعيد الوضع الافتراضي للرئيسية'); }
  };
  bar.addEventListener('click', onBar); fl.addEventListener('click', onBar);
  box.addEventListener('click', (e) => {
    if (!box.classList.contains('he-on')) return;
    const m = e.target.closest('[data-hm]'), v = e.target.closest('[data-hv]');
    if (!m && !v) return;
    e.preventDefault(); e.stopPropagation();
    const s = (m || v).closest('section'); const list = heSections(box); const i = list.indexOf(s);
    if (v) { s.classList.toggle('he-hidden'); return; }
    const d = +m.dataset.hm, j = i + d; if (j < 0 || j >= list.length) return;
    if (d < 0) box.insertBefore(s, list[j]); else box.insertBefore(s, list[j].nextElementSibling);
    s.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, true);
}
