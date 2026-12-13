/* =====================================================================
   نماذج المسار داخل المنظومة
   مبنية على نماذج المؤسسة المعتمدة (منهجية بناء الشراكات، المواءمة الاستراتيجية،
   خطاب طلب موافقة المعالي، مراجعة الخطابات) مع نموذج التقييم المبدئي ونموذج تقييم الشراكة.
   كل نموذج مرتبط بخطوته في المسار، ويُطبع أو يُنزّل Word بتنسيق موحد.
   ===================================================================== */
const SECTOR_FORM = ['قطاع حكومي', 'قطاع شبه حكومي', 'قطاع خاص', 'قطاع غير ربحي', 'قطاع التعليم'];
const SECTOR_TO_FORM = { 'حكومي': 'قطاع حكومي', 'شبه حكومي': 'قطاع شبه حكومي', 'خاص': 'قطاع خاص', 'غير ربحي': 'قطاع غير ربحي', 'تعليمي': 'قطاع التعليم' };
const OK_NO = [['ok', 'مناسب'], ['no', 'غير مناسب']];
const sar = (n) => (n || n === 0 ? `${nf(Math.round(+n))} ⃁` : '—');
const goalCode = (g) => (String(g).match(/^([A-Z]{1,3}\d?)\s*[:：]/) || [])[1] || g;
const goalCodes = () => L('goals').map((g) => ({ k: goalCode(g), t: g }));

/* — بيانات مساعدة من السجل — */
const trimP = (t) => String(t || '').trim().replace(/[.،؛:\s]+$/u, '');
function fRecInfo(kind, rec) {
  const isP = kind === 'partnership';
  const pr = isP ? partnerById(rec.partnerId) : null;
  const prop = isP && rec.proposalId ? D.proposals.find((x) => x.id === rec.proposalId) : kind === 'proposal' ? rec : null;
  const sector = isP ? (pr && pr.sector) : rec.partnerSector;
  return {
    name: isP ? partnerName(rec) : rec.partnerName || '',
    sector: SECTOR_TO_FORM[sector] || '',
    owner: isP ? wfReqDept(rec) || D.settings.org.dept : rec.department,
    depts: isP ? (rec.departments || []) : [rec.department].filter(Boolean),
    purpose: trimP(isP ? (firstItem(rec.expectedImpact) || firstItem(rec.cooperationAreas)) : (prop && (firstItem(prop.targets) || prop.strategicGoal)) || ''),
    added: trimP(isP ? firstItem(rec.expectedImpact) : (prop && prop.addedValue) || ''),
    coop: (isP ? richItems(rec.cooperationAreas).map((x) => (x.title ? x.title + ': ' : '') + x.text) : richItems((prop || {}).targets).map((x) => x.text)).map(trimP),
    cls: isP ? rec.classification : '',
    domain: isP ? (pr && pr.domain) || '' : (rec.profile || {}).domain || '',
  };
}

/* — تعريف النماذج — */
const FORMS = {
  methodology: {
    no: 'MTH', title: 'نموذج منهجية بناء الشراكات', step: 'method', ic: 'layers',
    sections: (R) => [
      { t: 'معلومات أساسية', fields: [
        { k: 'partner', l: 'اسم الجهة الشريكة', type: 'text', def: R.name, req: true },
        { k: 'sector', l: 'نوع الجهة (القطاع)', type: 'chips', list: 'formSectors', opts: L('formSectors'), def: R.sector, req: true },
      ] },
      { t: 'منهجية بناء الشراكة', note: 'تُستكمل البنود الثمانية لكل شراكة جديدة قبل التقييم المبدئي.', fields: [
        { k: 'm1', n: 1, l: 'تحديد احتياجات المؤسسة', type: 'textarea', req: true, hint: 'الاحتياجات البحثية والاستشارية والفنية لمشروعات المؤسسة، والمجالات التي يمكن الاستفادة فيها من خبرات الجهة.' },
        { k: 'm2', n: 2, l: 'دراسة إمكانات الجهة ومدى مواءمتها', type: 'textarea', req: true, hint: 'إمكانات الجهة وخدماتها، ومدى مواءمتها مع احتياجات المؤسسة وأهدافها الاستراتيجية.' },
        { k: 'm3', n: 3, l: 'مراجعة الخبرات والإمكانات العلمية والفنية', type: 'textarea', hint: 'المراكز والكفاءات المتخصصة لدى الجهة، والتحقق من ملاءمتها لمبادرات المؤسسة ومشروعاتها.' },
        { k: 'm4', n: 4, l: 'تقييم القيمة المضافة المتوقعة', type: 'textarea', req: true, hint: 'الحلول المتوقعة، والدراسات، ورفع كفاءة التنفيذ، وقياس الأثر، ونقل المعرفة وبناء القدرات.' },
        { k: 'm5', n: 5, l: 'الاجتماعات التنسيقية', type: 'textarea', hint: 'الاجتماعات مع ممثلي الجهة لمناقشة مجالات التعاون ذات الأولوية واستعراض احتياجات المؤسسة.' },
        { k: 'm6', n: 6, l: 'تحديد مجالات التعاون والأدوار والمسؤوليات', type: 'textarea', req: true, hint: 'مجالات التعاون، ومسؤوليات الطرفين، وآليات الاستفادة، وإطار المبادرات والمخرجات المستهدفة.' },
        { k: 'm7', n: 7, l: 'إعداد مذكرة التفاهم واستكمال الموافقات', type: 'textarea', hint: 'إعداد المذكرة ومراجعتها من الإدارات المعنية والإدارة القانونية، واستكمال الموافقات وفق الإجراءات المعتمدة.' },
        { k: 'm8', n: 8, l: 'آلية التفعيل بعد الاعتماد', type: 'textarea', hint: 'المشروعات ذات الأولوية، وخطط العمل والاتفاقيات التنفيذية، والمتطلبات المالية والفنية، وآليات قياس الأثر.' },
      ] },
    ],
  },
  initialEval: {
    no: 'IEV', title: 'نموذج التقييم المبدئي للشريك', step: 'eval', ic: 'check',
    sections: (R, rec) => [
      { t: 'بيانات الجهة وتصنيفها', fields: [
        { k: 'partner', l: 'اسم الجهة', type: 'text', def: R.name, req: true },
        { k: 'sector', l: 'نوع الجهة (القطاع)', type: 'chips', list: 'formSectors', opts: L('formSectors'), def: R.sector, req: true },
        { k: 'domain', l: 'مجال عمل الجهة', type: 'chips', list: 'domains', opts: L('domains'), def: R.domain, req: true, hint: 'بيئة، مياه، سياحة، طاقة… تُدار القائمة من «القوائم».' },
        { k: 'ptype', l: 'تصنيف الشراكة', type: 'chips', list: 'partnerTypes', opts: L('partnerTypes'), req: true, def: (rec.profile || {}).ptype || rec.ptype || '' },
        { k: 'origin', l: 'كيف بدأت العلاقة', type: 'chips', list: 'originTypes', opts: L('originTypes'), req: true, def: (rec.profile || {}).origin || rec.origin || '' },
        { k: 'originBy', l: 'من بدأ العلاقة أو فتح الباب', type: 'text', hint: 'الاسم والصفة، مثل: عضو مجلس الأمناء، الرئيس التنفيذي، الإدارة الطالبة.', def: (rec.profile || {}).originBy || rec.originBy || '' },
      ] },
      { t: 'معايير التقييم المبدئي', note: `لكل معيار وزن، والدرجة مجموع أوزان المعايير «المناسبة». أقل من ${ievCfg().th[0]}% «${IEV_RES[2]}»، ومن ${ievCfg().th[0]}% إلى ${ievCfg().th[1]}% «${IEV_RES[1]}»، وأكثر من ${ievCfg().th[1]}% «${IEV_RES[0]}». تُعدَّل المعايير والأوزان من الإعدادات.`, fields: [{ k: 'crit', type: 'checklist', opts: OK_NO, items: ievCfg().crit.map((c) => c.t), weights: ievCfg().crit.map((c) => +c.w || 0), req: true }] },
      { t: 'القيمة والأثر المتوقعان', fields: [
        { k: 'valueTypes', l: 'نوع القيمة المتوقعة', type: 'multi', list: 'valueTypes', opts: L('valueTypes') },
        { k: 'valueSar', l: 'القيمة المالية التقديرية (⃁)', type: 'number', hint: 'اختياري — تقدير أولي لقيمة ما تقدمه الجهة.' },
        { k: 'impact', l: 'الأثر المتوقع', type: 'textarea', def: R.added },
      ] },
      { t: 'التوصية', fields: [
        { k: 'rec', l: 'نتيجة التقييم', type: 'chips', opts: IEV_RES, req: true, auto: 'iev' },
        { k: 'recNote', l: 'المبررات أو الشروط', type: 'textarea' },
        { k: 'by', l: 'اسم المقيِّم', type: 'select', opts: partnersAccNames(), def: partnersAccDefault(), req: true },
        { k: 'date', l: 'تاريخ التقييم', type: 'date', def: isoDate(today()), req: true },
      ] },
    ],
    out: (rec, d, kind) => {
      const pf = { ptype: d.ptype, origin: d.origin, originBy: d.originBy, domain: d.domain, valueTypes: d.valueTypes, valueSar: d.valueSar };
      if (kind === 'proposal') rec.profile = { ...(rec.profile || {}), ...pf };
      else { Object.assign(rec, { ptype: d.ptype, origin: d.origin, originBy: d.originBy }); const pr = partnerById(rec.partnerId); if (pr && d.domain) { pr.domain = d.domain; Repo.save('partners', pr); } }
    },
    score: (d) => { const sc = ievScore(d); return sc === null ? '' : `${sc}% — ${d.rec || ievResult(sc)}`; },
  },
  alignment: {
    no: 'ALN', title: 'نموذج مواءمة مذكرات التفاهم مع الأهداف الاستراتيجية للمؤسسة', short: 'نموذج المواءمة الاستراتيجية', step: 'strategy', ic: 'chart',
    sections: (R, rec) => [
      { t: 'معلومات أساسية', fields: [
        { k: 'partner', l: 'اسم الجهة الشريكة', type: 'text', def: R.name, req: true },
        { k: 'sector', l: 'نوع الجهة (القطاع)', type: 'chips', list: 'formSectors', opts: L('formSectors'), def: R.sector, req: true },
        { k: 'owner', l: 'الإدارة المالكة', type: 'select', opts: L('departments'), def: R.owner, req: true },
        { k: 'depts', l: 'الإدارات المشاركة', type: 'multi', opts: L('departments'), def: R.depts },
        { k: 'purpose', l: 'الغرض العام من المذكرة', type: 'textarea', def: R.purpose, req: true },
      ] },
      { t: 'المواءمة مع الأهداف الاستراتيجية', legend: true, fields: [{ k: 'clauses', type: 'clauses', def: R.coop, req: true }] },
      { t: 'الهدف أو المبادرة الأساسية', note: 'تُحدِّد الإدارة العامة للاستراتيجية هدفًا أو مبادرة واحدة تتبعها الشراكة، وتعلّم عناصر قائمة التحقق المتحققة. تُعدّ الشراكة تابعة إذا حققت 75% على الأقل، ويُعتمد هذا الربط في المنظومة بإتمام النموذج.', fields: [{ k: 'strat', type: 'stratcheck', req: true, def: () => { try { const a = rec && stratAssessOf(rec); return a ? { target: a.target, checks: a.checks.slice() } : null; } catch (_) { return null; } } }] },
      { t: 'رأي الإدارة الاستراتيجية', fields: [
        { k: 'result', l: 'نتيجة المواءمة', type: 'chips', opts: ['متوائمة', 'متوائمة بملاحظات', 'غير متوائمة'], req: true },
        { k: 'notes', l: 'ملاحظات', type: 'textarea' },
        { k: 'by', l: 'اسم المراجِع', type: 'text', def: Session.userName(), req: true },
        { k: 'date', l: 'التاريخ', type: 'date', def: isoDate(today()), req: true },
      ] },
    ],
    out: (rec, d) => { rec.goalsLinked = [...new Set((d.clauses || []).flatMap((c) => c.goals || []))].filter((g) => g !== 'N/A'); if (d.strat && d.strat.target) { rec.stratAssess = { target: d.strat.target, checks: (d.strat.checks || []).slice(), src: 'strategy', by: d.by || Session.userName(), at: nowISO() }; delete rec._sgSug; } },
    score: (d) => { const c = d.clauses || []; const g = new Set(c.flatMap((x) => x.goals || []).filter((x) => x !== 'N/A')); return c.length ? `${c.length} بنود مرتبطة بـ${plural(g.size, 'هدف واحد', 'هدفان', 'أهداف', 'هدفًا')}` : ''; },
  },
  letter: {
    no: 'LTR', title: 'خطاب طلب موافقة المعالي', step: 'legal', ic: 'mail', letter: true,
    sections: (R) => {
      const L_ = D.settings.letter || {};
      R = { ...R, purpose: String(R.purpose || '').replace(/[\s.،:]+$/, ''), added: String(R.added || '').replace(/[\s.،:]+$/, '') };
      const body = `نحيط معاليكم علمًا بأن ${D.settings.org.name} تعمل حاليًا على التنسيق مع ${R.name}، وذلك لإبرام ${R.cls || 'مذكرة تفاهم'} تهدف إلى ${R.purpose || 'تعزيز التعاون في المجالات ذات الاهتمام المشترك'}${R.coop.length ? `، وتشمل مجالات التعاون: ${R.coop.slice(0, 4).map((x) => trimP(x.split(':')[0]).replace(/[\s.،:]+$/, '')).join('، ')}` : ''}.${R.added && R.added !== R.purpose ? ` وتكمن القيمة المضافة لهذه الشراكة في ${R.added}.` : ''} ومن شأن هذه الشراكة أن تسهم في تعزيز القدرات الفنية والمؤسسية للمؤسسة، ورفع جودة مخرجاتها، وتعظيم الأثر المستدام لمبادراتها، بما يدعم تحقيق مستهدفاتها الاستراتيجية ومستهدفات رؤية المملكة 2030. (مرفق نسخة المذكرة).`;
      return [
        { t: 'المخاطَب', fields: [
          { k: 'to1', l: 'المخاطَب', type: 'text', def: L_.to1 || 'معالي نائب وزير البيئة والمياه والزراعة', req: true },
          { k: 'to2', l: 'الصفة', type: 'text', def: L_.to2 || `رئيس مجلس أمناء ${D.settings.org.name}`, req: true },
          { k: 'subject', l: 'موضوع الخطاب', type: 'text', def: `طلب موافقة معالي رئيس مجلس الأمناء على إبرام ${R.cls || 'مذكرة تفاهم'} مع ${R.name}`, req: true },
        ] },
        { t: 'نص الخطاب', note: 'يُولَّد النص من بيانات الشراكة، ويمكن تعديله قبل الإرسال للمراجعة القانونية.', fields: [
          { k: 'body', l: 'المتن', type: 'textarea', rows: 9, def: body, req: true },
          { k: 'closing', l: 'الختام', type: 'textarea', rows: 3, def: 'ونظرًا لأهمية هذه الشراكة وما تحققه من تكامل بين الجهات ذات العلاقة.\nآمل من معاليكم التلطف بالاطلاع والمباركة، أو التوجيه بما ترونه من سديد الرأي.' },
          { k: 'atts', l: 'مرفقات الخطاب', type: 'text', def: `نسخة من ${R.cls || 'مذكرة التفاهم'}` },
        ] },
        { t: 'التوقيع', fields: [
          { k: 'signTitle', l: 'صفة الموقِّع', type: 'text', def: L_.signTitle || `الرئيس التنفيذي لـ${D.settings.org.name}`, req: true },
          { k: 'signName', l: 'اسم الموقِّع', type: 'text', def: L_.signName || 'م. محمد بن عبدالعزيز باجري', req: true },
          { k: 'date', l: 'تاريخ الخطاب', type: 'date', def: isoDate(today()), req: true },
        ] },
      ];
    },
  },
  letterReview: {
    no: 'GPD', title: 'نموذج مراجعة الخطابات', step: 'legal', ic: 'file',
    sections: (R, rec) => {
      const lt = ((rec.forms || {}).letter || {}).data || {};
      return [
        { t: 'بيانات الطلب', fields: [
          { k: 'reqDept', l: 'الإدارة الطالبة', type: 'text', def: D.settings.org.dept, req: true },
          { k: 'subject', l: 'موضوع الخطاب', type: 'text', def: lt.subject || '', req: true },
          { k: 'atts', l: 'مرفقات الخطاب', type: 'text', def: lt.atts || 'نسخة من مذكرة التفاهم' },
          { k: 'reqDate', l: 'تاريخ الطلب', type: 'date', def: lt.date || isoDate(today()), req: true },
          { k: 'recvTime', l: 'وقت الاستلام', type: 'text', def: '' },
          { k: 'prevNo', l: 'رقم النموذج السابق — إن وجد', type: 'text', def: 'لا يوجد' },
        ] },
        { t: 'أولًا: قائمة المراجعة الأولية', fields: [
          { k: 'r1by', l: 'اسم المراجع الأولي', type: 'text', def: Session.userName(), req: true },
          { k: 'r1date', l: 'تاريخ المراجعة الأولية', type: 'date', def: isoDate(today()), req: true },
          { k: 'r1', type: 'checklist', opts: OK_NO, items: ['وضوح موضوع الخطاب', 'صحة الجهة المخاطبة', 'سلامة الصياغة اللغوية', 'استكمال المرفقات والوثائق', 'صحة الأسماء والتواريخ والأرقام', 'التأكد من الهوية البصرية للمؤسسة', 'تنسيق الخطاب'], req: true },
          { k: 'r1rec', l: 'التوصية الأولية', type: 'chips', opts: ['استكمال المراجعة', 'إعادة للتعديل'], req: true },
        ] },
        { t: 'ثانيًا: المراجعة', fields: [
          { k: 'r2by', l: 'اسم المراجع', type: 'text', req: true },
          { k: 'r2date', l: 'تاريخ المراجعة', type: 'date', def: isoDate(today()), req: true },
          { k: 'r2', type: 'checklist', opts: OK_NO, items: ['الجانب التنظيمي', 'سلامة الصياغة'], req: true },
          { k: 'r2rec', l: 'التوصية', type: 'chips', opts: ['مناسب', 'مناسب بعد التعديلات', 'غير مناسب'], req: true },
        ] },
        { t: 'ثالثًا: اعتماد المراجعة', fields: [
          { k: 'apBy', l: 'اسم معتمد المراجعة', type: 'text', req: true },
          { k: 'apDate', l: 'تاريخ اعتماد المراجعة', type: 'date', def: isoDate(today()), req: true },
          { k: 'apSign', l: 'توقيع معتمد المراجعة', type: 'sign' },
        ] },
      ];
    },
    score: (d) => d.r2rec || '',
  },
  partnershipEval: {
    no: 'EVL', title: 'نموذج تقييم الشراكة', ic: 'star', periodic: true,
    sections: () => [
      { t: 'بيانات التقييم', fields: [
        { k: 'period', l: 'فترة التقييم', type: 'text', def: `${['الربع الأول', 'الربع الثاني', 'الربع الثالث', 'الربع الرابع'][Math.floor(today().getMonth() / 3)]} ${today().getFullYear()}`, req: true },
        { k: 'by', l: 'المقيِّم', type: 'select', opts: partnersAccNames(), def: partnersAccDefault(), req: true },
        { k: 'date', l: 'تاريخ التقييم', type: 'date', def: isoDate(today()), req: true },
      ] },
      { t: 'معايير تقييم الشراكة', note: 'كل معيار من 1 (ضعيف) إلى 5 (ممتاز)، والدرجة النهائية موزونة.', fields: [{ k: 'scores', type: 'scores', items: EVAL_CRIT, req: true }] },
      { t: 'القيمة والأثر المتحققان', fields: [
        { k: 'valueTypes', l: 'القيمة المتحققة', type: 'multi', list: 'valueTypes', opts: L('valueTypes') },
        { k: 'valueSar', l: 'القيمة المالية المتحققة (⃁)', type: 'number' },
        { k: 'impactLevel', l: 'مستوى الأثر', type: 'chips', opts: ['مرتفع', 'متوسط', 'منخفض', 'لم يظهر بعد'], req: true },
        { k: 'impact', l: 'وصف الأثر', type: 'textarea' },
      ] },
      { t: 'التوصية', fields: [
        { k: 'rec', l: 'التوصية', type: 'chips', opts: ['تجديد وتوسيع', 'الاستمرار', 'إعادة هيكلة', 'عدم التجديد'], req: true },
        { k: 'recNote', l: 'ملاحظات', type: 'textarea' },
      ] },
    ],
    score: (d) => { const s = evalScore(d); return s === null ? '' : `${s}% — ${evalGrade(s)}`; },
  },
};
/* التقييم المبدئي: المعايير وأوزانها وحدود النتيجة (تُعدَّل من «الإعدادات ← إعدادات النماذج») */
const IEV_RES = ['الجهة مناسبة', 'مناسبة بشروط', 'الجهة غير مناسبة'];
const IEV_DEF = { crit: [['سمعة الجهة ومصداقيتها', 15], ['مواءمة نشاط الجهة مع رسالة المؤسسة وأهدافها الاستراتيجية', 20], ['قدرات الجهة الفنية والبشرية', 15], ['الملاءة والاستقرار المالي للجهة', 15], ['القيمة المضافة المتوقعة للمؤسسة', 15], ['خلو التعاون من تعارض المصالح والمخاطر القانونية', 10], ['عدم تكرار الشراكة مع جهة مماثلة قائمة', 10]].map(([t, w]) => ({ t, w })), th: [50, 70] };
function ievCfg() { const c = (D.settings && D.settings.ievCfg) || {}; return { crit: (c.crit && c.crit.length ? c.crit : IEV_DEF.crit), th: c.th && c.th.length === 2 ? c.th : IEV_DEF.th }; }
/* الدرجة = مجموع أوزان المعايير المناسبة ÷ مجموع الأوزان × 100؛ لا درجة قبل تقييم كل المعايير */
function ievScore(d, cfg) {
  const C = (cfg || ievCfg()).crit, v = (d && d.crit) || {};
  if (!C.length || C.some((_, i) => !(v[i] && v[i].v))) return null;
  const tot = C.reduce((t, c) => t + (+c.w || 0), 0) || 1;
  return Math.round(C.reduce((t, c, i) => t + (v[i].v === 'ok' ? (+c.w || 0) : 0), 0) / tot * 100);
}
function ievResult(sc, cfg) { if (sc === null || sc === undefined) return ''; const th = (cfg || ievCfg()).th; return sc < th[0] ? IEV_RES[2] : sc <= th[1] ? IEV_RES[1] : IEV_RES[0]; }
/* حسابات إدارة الشراكات (للمقيِّم) */
const partnersAccNames = () => wfAccounts().filter((a) => ['admin', 'team'].includes(a.role)).map((a) => a.t);
const partnersAccDefault = () => { const r = Session.role(); return r === 'team' ? Session.member() : r === 'admin' && !isSysAdmin() ? partnersAccNames()[0] : ''; };
/* إضافة خيار إلى قائمة: مباشرة لحسابات إدارة الشراكات، وبطلب اعتماد لغيرها */
const canListDirect = () => ['admin', 'team'].includes(Session.role());
async function requestListValue(list, v, from) {
  v = String(v || '').trim(); if (!v) return false;
  if (L(list).some((x) => normAr(x) === normAr(v))) { toast('الخيار موجود بالفعل.', 'err'); return false; }
  if (canListDirect()) { await addListValue(list, v, from); return 'added'; }
  D.settings.listReqs = D.settings.listReqs || [];
  if (D.settings.listReqs.some((r) => r.list === list && normAr(r.v) === normAr(v))) { toast('الخيار مقترح بالفعل وبانتظار الاعتماد.'); return false; }
  D.settings.listReqs.push({ id: uid('lr'), list, v, from, by: Session.userName(), dept: Session.dept(), at: nowISO() });
  await Repo.saveSettings();
  await Repo.log('list.request', 'settings', 'lists', LIST_TITLES[list] || list, `«${v}» — مقترح من ${Session.userName()}`);
  await notify([{ grp: 'partnerships' }], { t: `طلب إضافة خيار: «${v}»`, b: `${LIST_TITLES[list] || list} — من ${Session.userName()}`, href: '#/tasks', ic: 'plus' });
  return 'requested';
}
async function decideListReq(id, ok) {
  const L_ = D.settings.listReqs || [], r = L_.find((x) => x.id === id); if (!r) return;
  D.settings.listReqs = L_.filter((x) => x.id !== id);
  if (ok) await addListValue(r.list, r.v, `اعتماد طلب ${r.by}`);
  await Repo.saveSettings();
  await Repo.log('list.decision', 'settings', 'lists', LIST_TITLES[r.list] || r.list, `«${r.v}» — ${ok ? 'اعتُمد' : 'رُفض'}`);
  if (r.dept) await notify([{ dept: r.dept }], { t: ok ? `اعتُمد الخيار «${r.v}»` : `لم يُعتمد الخيار «${r.v}»`, b: LIST_TITLES[r.list] || r.list, href: '#/', ic: ok ? 'check' : 'x' });
}
const EVAL_CRIT = [
  { k: 'align', l: 'المواءمة الاستراتيجية', d: 'ارتباط الشراكة بأهداف المؤسسة', w: 20 },
  { k: 'outputs', l: 'تحقيق المخرجات المستهدفة', d: 'ما نُفّذ مقارنة بالمخرجات في المذكرة', w: 20 },
  { k: 'impact', l: 'الأثر المتحقق', d: 'أثر بيئي ومجتمعي قابل للقياس', w: 20 },
  { k: 'commit', l: 'التزام الشريك وجودة التواصل', d: 'سرعة الاستجابة والوفاء بالالتزامات', w: 15 },
  { k: 'value', l: 'القيمة المضافة مقابل التكلفة', d: 'العائد المالي والعيني والمعرفي', w: 15 },
  { k: 'sustain', l: 'الاستدامة وفرص التوسع', d: 'قابلية الاستمرار والتوسع', w: 10 },
];
function evalScore(d) { const s = d && d.scores; if (!s) return null; const it = EVAL_CRIT.filter((c) => s[c.k] && s[c.k].v); if (it.length < EVAL_CRIT.length) return null; return Math.round(EVAL_CRIT.reduce((t, c) => t + (+s[c.k].v / 5) * c.w, 0)); }
function evalGrade(s) { return s >= 85 ? 'ممتاز' : s >= 75 ? 'جيد جدًا' : s >= 65 ? 'جيد' : 'يحتاج تحسين'; }
const evalTone = (s) => (s >= 85 ? 'ok' : s >= 65 ? 'gold' : 'danger');
function lastEval(p) { const e = (p.evals || []).filter((x) => x.status === 'done').sort((a, b) => ((a.data.date || a.at) < (b.data.date || b.at) ? 1 : -1))[0]; return e ? { ...e, score: evalScore(e.data) } : null; }

/* — الحالة والترقيم — */
const formOf = (rec, key) => (rec.forms || {})[key] || null;
const formDone = (rec, key) => { const f = formOf(rec, key); return !!(f && f.status === 'done'); };
function formNumber(key) {
  D.settings.counters = D.settings.counters || {};
  const c = D.settings.counters.forms = D.settings.counters.forms || {};
  const y = today().getFullYear(); const k = `${key}:${y}`;
  c[k] = (c[k] || 0) + 1;
  return `${FORMS[key].no}-${y}-${String(c[k]).padStart(3, '0')}`;
}

/* — حقل التحرير — */
function fFieldHTML(f, v, ro) {
  const id = 'ff_' + f.k;
  const dis = ro ? 'disabled' : '';
  const lab = f.l ? `<label for="${id}">${f.n ? `<em class="ff-n">${f.n}</em>` : ''}${esc(f.l)}${f.req ? ' <span class="ff-req">*</span>' : ''}</label>` : '';
  const hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : '';
  switch (f.type) {
    case 'textarea': return `<div class="field ff full" data-fk="${f.k}">${lab}<textarea class="in" id="${id}" rows="${f.rows || 3}" ${dis} placeholder="${esc(f.hint || '')}">${esc(v || '')}</textarea></div>`;
    case 'number': return `<div class="field ff" data-fk="${f.k}">${lab}<input class="in num" id="${id}" type="number" min="0" step="1000" value="${esc(v ?? '')}" ${dis}>${hint}</div>`;
    case 'date': return `<div class="field ff" data-fk="${f.k}">${lab}<input class="in" id="${id}" type="date" value="${esc(v || '')}" ${dis}></div>`;
    case 'sign': return `<div class="field ff" data-fk="${f.k}">${lab}<div class="ff-sign">${icon('check')}<span>يُعتمد إلكترونيًا باسم الحساب عند إتمام النموذج</span></div></div>`;
    case 'select': { const opts = [...new Set([...(f.opts || []), v].filter(Boolean))]; return `<div class="field ff" data-fk="${f.k}">${lab}<select class="in" id="${id}" ${dis}><option value="">اختر</option>${opts.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${hint}</div>`; }
    case 'chips': case 'multi': {
      const vals = f.type === 'multi' ? (v || []) : [v];
      return `<div class="field ff ${f.opts.length > 4 ? 'full' : ''}" data-fk="${f.k}">${lab}<div class="ff-chips" role="${f.type === 'multi' ? 'group' : 'radiogroup'}">${f.opts.map((o) => `<button type="button" class="ff-chip ${vals.includes(o) ? 'on' : ''}" data-chip="${esc(o)}" ${dis} aria-pressed="${vals.includes(o)}">${f.type === 'multi' ? icon('check') : ''}${esc(o)}</button>`).join('')}</div>${hint}${f.list && !ro ? `<button type="button" class="ff-chip add" data-chipadd="${f.list}" title="${canListDirect() ? 'يُضاف إلى القائمة مباشرة' : 'يُرسل لإدارة الشراكات للاعتماد'}">${icon('plus')} إضافة خيار</button>` : ''}${f.auto === 'iev' ? `<div class="ff-auto" data-auto="${f.k}"></div>` : ''}</div>`;
    }
    case 'checklist': return `<div class="field ff full" data-fk="${f.k}"><table class="ff-tbl"><thead><tr><th>م</th><th>عنصر المراجعة</th>${f.weights ? '<th>الوزن</th>' : ''}${f.opts.map(([, l]) => `<th>${l}</th>`).join('')}<th>الملاحظات</th></tr></thead><tbody>
      ${f.items.map((it, i) => { const c = (v || {})[i] || {}; return `<tr data-row="${i}"><td class="c">${i + 1}</td><td>${esc(it)}</td>${f.weights ? `<td class="c"><span class="ff-w">${f.weights[i]}%</span></td>` : ''}${f.opts.map(([k]) => `<td class="c"><button type="button" class="ff-tick ${c.v === k ? 'on ' + k : ''}" data-tick="${k}" ${dis} aria-label="${esc(it)}">${c.v === k ? icon(k === 'ok' || k === 'yes' ? 'check' : k === 'part' ? 'alert' : 'x') : ''}</button></td>`).join('')}<td><input class="in sm" data-note value="${esc(c.n || '')}" ${dis}></td></tr>`; }).join('')}</tbody></table>${f.weights ? '<div class="ff-iev" id="ffIev"></div>' : ''}</div>`;
    case 'scores': return `<div class="field ff full" data-fk="${f.k}"><table class="ff-tbl ff-sc"><thead><tr><th>المعيار</th><th>الوزن</th><th>التقييم</th><th>ملاحظات</th></tr></thead><tbody>
      ${f.items.map((c) => { const x = (v || {})[c.k] || {}; return `<tr data-row="${c.k}"><td><b>${esc(c.l)}</b><small>${esc(c.d)}</small></td><td class="c">${c.w}%</td><td class="c"><div class="ff-stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="ff-st ${+x.v >= n ? 'on' : ''}" data-score="${n}" ${dis} aria-label="${n}">${n}</button>`).join('')}</div></td><td><input class="in sm" data-note value="${esc(x.n || '')}" ${dis}></td></tr>`; }).join('')}</tbody></table><div class="ff-total" id="ffTotal"></div></div>`;
    case 'stratcheck': {
      const a = v && v.target && stratTarget(v.target) ? v : { target: stratGoals()[0].k, checks: [] };
      return `<div class="field ff full sgf" data-fk="${f.k}"><label class="sgf-l"><span>الهدف أو المبادرة</span><select class="in" data-sgfsel ${dis}>${stratGoals().map((g) => `<optgroup label="${esc(g.k)} — ${esc(g.t.slice(0, 70))}"><option value="${g.k}" ${a.target === g.k ? 'selected' : ''}>${esc(g.k)} · الهدف كاملًا</option>${g.inits.map((i) => `<option value="${i.c}" ${a.target === i.c ? 'selected' : ''}>${esc(i.c.split('.')[1])} · ${esc(i.t)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="sgf-b">${stratFormBody(a.target, a.checks, dis)}</div></div>`;
    }
    case 'clauses': {
      const G = [...goalCodes(), { k: 'N/A', t: 'لا ينطبق: البند لا يرتبط بهدف استراتيجي' }];
      const rows = (v && v.length ? v : [{ text: '', goals: [] }]);
      return `<div class="field ff full" data-fk="${f.k}"><table class="ff-tbl ff-cl"><thead><tr><th>البند</th><th>الهدف الاستراتيجي المرتبط</th><th>ملاحظات</th>${ro ? '' : '<th></th>'}</tr></thead><tbody>
        ${rows.map((r, i) => `<tr data-row="${i}"><td><textarea class="in sm" data-cltext rows="3" ${dis}>${esc(typeof r === 'string' ? r : r.text || '')}</textarea></td><td><div class="ff-goals">${G.map((g) => `<button type="button" class="ff-chip sm ${(r.goals || []).includes(g.k) ? 'on' : ''}" data-goal="${esc(g.k)}" title="${esc(g.t)}" ${dis}>${esc(g.k)}</button>`).join('')}</div></td><td><input class="in sm" data-note value="${esc(r.note || '')}" ${dis}></td>${ro ? '' : `<td class="c"><button type="button" class="icon-btn" data-clrm aria-label="حذف البند">${icon('trash')}</button></td>`}</tr>`).join('')}
      </tbody></table>${ro ? '' : `<button type="button" class="btn sm" data-cladd>${icon('plus')} إضافة بند</button>`}</div>`;
    }
    default: return `<div class="field ff" data-fk="${f.k}">${lab}<input class="in" id="${id}" value="${esc(v || '')}" ${dis}>${hint}</div>`;
  }
}
function stratFormBody(target, checks, dis = '') {
  const items = stratItems(target), n = items.filter((_, i) => checks[i]).length, pct = items.length ? n / items.length : 0, ok = pct >= STRAT_PASS;
  return `<div class="sg-pop-st ${ok ? 'ok' : 'no'}"><span class="sg-pop-bar"><i style="width:${Math.round(pct * 100)}%"></i><em style="inset-inline-start:${STRAT_PASS * 100}%"></em></span><b>${n}/${items.length}</b><span>${ok ? 'تُحتسب تابعة' : 'دون الحد (75%)'}</span></div>
    <ul class="sg-ck">${items.map((it, i) => `<li><button type="button" class="${checks[i] ? 'on' : ''}" data-sgfck="${i}" ${dis} aria-pressed="${!!checks[i]}"><i>${icon('check')}</i><span>${esc(it.t)}</span></button></li>`).join('')}</ul>`;
}
function fReadField(box, f) {
  const w = box.querySelector(`[data-fk="${f.k}"]`); if (!w) return undefined;
  switch (f.type) {
    case 'chips': { const b = w.querySelector('.ff-chip.on'); return b ? b.dataset.chip : ''; }
    case 'multi': return $$('.ff-chip.on', w).map((b) => b.dataset.chip);
    case 'checklist': { const o = {}; $$('tr[data-row]', w).forEach((tr) => { const t = tr.querySelector('.ff-tick.on'); o[tr.dataset.row] = { v: t ? t.dataset.tick : '', n: tr.querySelector('[data-note]').value.trim() }; }); return o; }
    case 'scores': { const o = {}; $$('tr[data-row]', w).forEach((tr) => { const on = $$('.ff-st.on', tr).length; o[tr.dataset.row] = { v: on || '', n: tr.querySelector('[data-note]').value.trim() }; }); return o; }
    case 'stratcheck': { const sel = w.querySelector('[data-sgfsel]'); return { target: sel ? sel.value : '', checks: $$('[data-sgfck]', w).map((b) => b.classList.contains('on')) }; }
    case 'clauses': return $$('tr[data-row]', w).map((tr) => ({ text: tr.querySelector('[data-cltext]').value.trim(), goals: $$('.ff-chip.on', tr).map((b) => b.dataset.goal), note: tr.querySelector('[data-note]').value.trim() })).filter((r) => r.text);
    case 'sign': return '';
    case 'select': { const i = w.querySelector('select'); return i ? i.value : ''; }
    default: { const i = w.querySelector('input,textarea'); return i ? i.value.trim() : ''; }
  }
}
function fMissing(f, v) {
  if (!f.req) return false;
  if (f.type === 'checklist') return f.items.some((_, i) => !(v[i] && v[i].v));
  if (f.type === 'scores') return f.items.some((c) => !(v[c.k] && v[c.k].v));
  if (f.type === 'clauses') return !v.length || v.some((r) => !r.goals.length);
  if (f.type === 'stratcheck') return !v || !v.target;
  if (f.type === 'multi') return !v.length;
  return !v;
}

/* — نافذة تعبئة النموذج — */
function openForm(kind, rec, key, { onDone, ro = false, evalIdx = null } = {}) {
  if (ro) return formPreview(kind, rec, key, evalIdx);
  const F = FORMS[key];
  const R = fRecInfo(kind, rec);
  const store = F.periodic ? (evalIdx !== null ? (rec.evals || [])[evalIdx] : null) : formOf(rec, key);
  const data = (store && store.data) || {};
  const secs = F.sections(R, rec);
  const val = (f) => (data[f.k] !== undefined ? data[f.k] : typeof f.def === 'function' ? f.def() : f.def);
  const done = store && store.status === 'done';
  const m = Modal.open({
    title: F.title, size: 'xl', cls: 'ff-modal',
    body: `<div class="ff-head"><span>${icon(F.ic)}</span><div><b>${esc(R.name)}</b><small>${store && store.no ? `رقم النموذج: ${esc(store.no)} · ` : ''}${F.step ? `الخطوة ${wfStep(F.step).n}: ${esc(wfStep(F.step).t)}` : 'تقييم دوري للشراكة'}</small></div>${done ? `<span class="chip ok">${icon('check')} مكتمل ${store.at ? fmtDT(store.at) : ''}</span>` : store ? '<span class="chip gold">مسودة</span>' : ''}</div>
      ${secs.map((s) => `<section class="ff-sec"><h4>${esc(s.t)}</h4>${s.note ? `<p class="ff-note">${esc(s.note)}</p>` : ''}${s.legend ? `<div class="ff-legend">${goalCodes().map((g) => `<div><b>${esc(g.k)}</b><span>${esc(g.t.replace(/^[A-Z]{1,3}\d?\s*[:：]\s*/, ''))}</span></div>`).join('')}</div>` : ''}<div class="ff-grid">${s.fields.map((f) => fFieldHTML(f, val(f), ro)).join('')}</div></section>`).join('')}`,
    foot: ro ? `<button class="btn" data-ffprint type="button">${icon('print')} طباعة أو PDF</button><button class="btn" data-ffword type="button">${icon('download')} Word</button><button class="btn ghost" data-mclose type="button">إغلاق</button>`
      : `<button class="btn primary" data-ffsave="done" type="button">${icon('check')} ${done ? 'حفظ التعديلات' : 'إتمام النموذج'}</button><button class="btn" data-ffsave="draft" type="button">حفظ كمسودة</button>${store ? `<button class="btn ghost" data-ffprint type="button">${icon('print')} معاينة الطباعة</button>` : ''}<button class="btn ghost" data-mclose type="button">إلغاء</button>`,
  });
  const box = m.el;
  box.addEventListener('change', (e) => { const sel = e.target.closest('[data-sgfsel]'); if (!sel) return; const w = sel.closest('.sgf'); $('.sgf-b', w).innerHTML = stratFormBody(sel.value, stratAutoChecks(rec, sel.value)); });
  const total = () => { const t = $('#ffTotal', box); if (!t) return; const d = {}; secs.forEach((s) => s.fields.forEach((f) => { d[f.k] = fReadField(box, f); })); const sc = evalScore(d); t.innerHTML = sc === null ? '<span class="faint">تظهر الدرجة الموزونة بعد تقييم كل المعايير</span>' : `<b class="${evalTone(sc)}">${sc}%</b><span>${evalGrade(sc)}</span>`; };
  total();
  /* التقييم المبدئي: الدرجة من الأوزان، والنتيجة تلقائية ما لم تُحدَّد يدويًا */
  const fCrit = secs.flatMap((x) => x.fields).find((f) => f.type === 'checklist' && f.weights);
  const fRec = secs.flatMap((x) => x.fields).find((f) => f.auto === 'iev');
  box.dataset.recManual = data.recManual ? '1' : '';
  const ievUpd = () => {
    if (!fCrit) return;
    const crit = fReadField(box, fCrit); const sc = ievScore({ crit });
    const okW = fCrit.items.reduce((t, _, i) => t + ((crit[i] || {}).v === 'ok' ? fCrit.weights[i] : 0), 0), totW = fCrit.weights.reduce((a, b) => a + b, 0) || 1;
    const pctNow = Math.round(okW / totW * 100), auto = ievResult(sc);
    const th = ievCfg().th;
    const bar = $('#ffIev', box);
    if (bar) bar.innerHTML = `<div class="ff-iev-bar"><i style="width:${pctNow}%" class="${sc === null ? 'pend' : sc < th[0] ? 'lo' : sc <= th[1] ? 'mid' : 'hi'}"></i><s style="inset-inline-start:${th[0]}%"></s><s style="inset-inline-start:${th[1]}%"></s></div><div class="ff-iev-t"><b>${sc === null ? pctNow + '% حتى الآن' : sc + '%'}</b><span>${sc === null ? 'تظهر النتيجة بعد تقييم كل المعايير' : 'النتيجة التلقائية: ' + esc(auto)}</span></div>`;
    if (!fRec) return;
    const grp = box.querySelector(`[data-fk="${fRec.k}"]`), manual = box.dataset.recManual === '1';
    if (!manual && auto) $$('.ff-chip', grp).forEach((b) => { if (b.dataset.chip) b.classList.toggle('on', b.dataset.chip === auto); });
    const cur = fReadField(box, fRec);
    const a = grp.querySelector('[data-auto]');
    if (a) a.innerHTML = manual ? `<span class="ff-auto-m">${icon('edit')} محددة يدويًا${auto && cur !== auto ? ` (التلقائية: ${esc(auto)})` : ''}</span><button type="button" class="linkbtn" data-recauto>${icon('history')} إعادة للتلقائي</button>` : `<span class="ff-auto-a">${icon('check')} ${auto ? 'تُحدَّد تلقائيًا من النسب' : 'ستُحدَّد تلقائيًا بعد تقييم المعايير'}</span>`;
  };
  ievUpd();
  box.addEventListener('click', (e) => {
    const ra = e.target.closest('[data-recauto]'); if (ra) { box.dataset.recManual = ''; ievUpd(); return; }
    const ca = e.target.closest('[data-chipadd]'); if (ca) {
      const list = ca.dataset.chipadd, grp = ca.closest('[data-fk]'), fx = secs.flatMap((x) => x.fields).find((x) => x.k === grp.dataset.fk);
      inputDlg({ title: 'إضافة خيار جديد', label: fx.l || 'الخيار', hint: canListDirect() ? 'يُضاف إلى القائمة فورًا ويظهر في كل النماذج.' : 'يُرسل إلى إدارة الشراكات للاعتماد، ويظهر في القوائم بعد الموافقة.', ok: canListDirect() ? 'إضافة' : 'إرسال للاعتماد', multiline: false }).then(async (res) => {
        const v = res && typeof res === 'object' ? res.value : res;
        if (!v) return;
        const r = await requestListValue(list, v, `${F.short || F.title}`);
        if (r === 'added') {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'ff-chip'; b.dataset.chip = v.trim(); b.innerHTML = (fx.type === 'multi' ? icon('check') : '') + esc(v.trim());
          ca.before(b); b.click(); toast(`أُضيف «${v.trim()}» إلى القائمة`);
        } else if (r === 'requested') toast('أُرسل الخيار إلى إدارة الشراكات للاعتماد');
      });
      return;
    }
    if (ro && !e.target.closest('[data-ffprint],[data-ffword],[data-mclose]')) return;
    const ch = e.target.closest('.ff-chip'); if (ch && !ch.disabled) {
      const grp = ch.closest('[data-fk]'); const f = secs.flatMap((s) => s.fields).find((x) => x.k === grp.dataset.fk);
      if (f.auto === 'iev' && ch.classList.contains('on')) { box.dataset.recManual = '1'; ievUpd(); return; } // تأكيد النتيجة الحالية يدويًا دون إلغائها
      if (ch.dataset.goal || f.type === 'multi') ch.classList.toggle('on'); else { const was = ch.classList.contains('on'); $$('.ff-chip', grp).forEach((b) => b.classList.remove('on')); if (!was) ch.classList.add('on'); }
      if (f.auto === 'iev') { box.dataset.recManual = '1'; ievUpd(); }
      return;
    }
    const tk = e.target.closest('.ff-tick'); if (tk) { const tr = tk.closest('tr'); const was = tk.classList.contains('on'); $$('.ff-tick', tr).forEach((b) => { b.className = 'ff-tick'; b.innerHTML = ''; }); if (!was) { tk.classList.add('on', tk.dataset.tick); tk.innerHTML = icon(tk.dataset.tick === 'ok' ? 'check' : 'x'); } ievUpd(); return; }
    const st = e.target.closest('.ff-st'); if (st) { const n = +st.dataset.score; $$('.ff-st', st.parentElement).forEach((b) => b.classList.toggle('on', +b.dataset.score <= n)); total(); return; }
    const sgk = e.target.closest('[data-sgfck]'); if (sgk) { sgk.classList.toggle('on'); const w = sgk.closest('.sgf'); const ch = $$('[data-sgfck]', w).map((b) => b.classList.contains('on')); $('.sgf-b', w).innerHTML = stratFormBody($('[data-sgfsel]', w).value, ch); return; }
    if (e.target.closest('[data-cladd]')) { const tb = box.querySelector('.ff-cl tbody'); const tr = tb.querySelector('tr').cloneNode(true); tr.querySelector('textarea').value = ''; tr.querySelector('[data-note]').value = ''; $$('.ff-chip', tr).forEach((b) => b.classList.remove('on')); tb.appendChild(tr); $$('tr', tb).forEach((r, i) => { r.dataset.row = i; }); tr.querySelector('textarea').focus(); return; }
    const rm = e.target.closest('[data-clrm]'); if (rm) { const tb = rm.closest('tbody'); if ($$('tr', tb).length > 1) rm.closest('tr').remove(); return; }
    if (e.target.closest('[data-ffprint]')) return printForm(kind, rec, key, evalIdx);
    if (e.target.closest('[data-ffword]')) return wordForm(kind, rec, key, evalIdx);
    const sv = e.target.closest('[data-ffsave]'); if (sv) save(sv.dataset.ffsave);
  });
  const save = async (mode) => {
    const d = {}; const miss = [];
    secs.forEach((s) => s.fields.forEach((f) => { d[f.k] = fReadField(box, f); if (mode === 'done' && fMissing(f, d[f.k])) miss.push(f.l || s.t); }));
    $$('.ff.invalid', box).forEach((x) => x.classList.remove('invalid'));
    if (miss.length) { secs.forEach((s) => s.fields.forEach((f) => { if (fMissing(f, d[f.k])) { const w = box.querySelector(`[data-fk="${f.k}"]`); w && w.classList.add('invalid'); } })); toast(`أكمل الحقول المطلوبة: ${miss.slice(0, 3).join('، ')}${miss.length > 3 ? '…' : ''}`, 'err'); const first = box.querySelector('.ff.invalid'); first && first.scrollIntoView({ block: 'center' }); return; }
    if (fCrit) { d.ievScore = ievScore(d); d.recManual = box.dataset.recManual === '1'; d.ievW = fCrit.weights; }
    const rec0 = { data: d, status: mode, at: nowISO(), by: Session.userName(), byDept: Session.role() === 'dept' ? Session.dept() : D.settings.org.dept };
    let target;
    if (F.periodic) {
      rec.evals = rec.evals || [];
      if (evalIdx !== null && rec.evals[evalIdx]) { target = Object.assign(rec.evals[evalIdx], rec0); }
      else { target = { ...rec0, id: uid('ev'), no: formNumber(key) }; rec.evals.push(target); }
    } else {
      rec.forms = rec.forms || {};
      target = rec.forms[key] = { ...(rec.forms[key] || {}), ...rec0 };
      if (!target.no) target.no = formNumber(key);
    }
    if (mode === 'done' && F.out) F.out(rec, d, kind);
    await Repo.saveSettings();
    await Repo.save(kind === 'proposal' ? 'proposals' : 'partnerships', rec);
    await Repo.log('form.' + mode, kind, rec.id, kind === 'proposal' ? rec.ref : rec.code, `${F.short || F.title} (${target.no})${mode === 'done' ? ' — مكتمل' : ' — مسودة'}${F.score && F.score(d) ? ': ' + F.score(d) : ''}`);
    toast(mode === 'done' ? ((F.doneMsg && F.doneMsg(rec, d)) || `اكتمل ${F.short || F.title}`) : 'حُفظت المسودة');
    m.close(); onDone && onDone();
  };
}

/* — المستند المنسق للطباعة وWord — */
/* — بطاقة تقييم الشراكة: مستند مصمم للعرض والطباعة (صفحة A4 واحدة) — */
function evalDocHTML(rec, evalIdx) {
  const st = (rec.evals || [])[evalIdx] || {}; const d = st.data || {};
  const R = fRecInfo('partnership', rec), pr = partnerById(rec.partnerId) || {};
  const sc = evalScore(d), grade = sc === null ? 'غير مكتمل' : evalGrade(sc);
  const tone = sc === null ? 'na' : sc >= 85 ? 'ex' : sc >= 75 ? 'vg' : sc >= 65 ? 'gd' : 'lo';
  const logo = (ASSET_IMG['murooj-logo'] || {}).src;
  const v = d.scores || {};
  const C = 2 * Math.PI * 52, dash = sc === null ? 0 : (sc / 100) * C;
  // التقييمات السابقة لنفس الشراكة لإظهار الاتجاه
  const hist = (rec.evals || []).map((e, i) => ({ i, s: evalScore(e.data || {}), p: (e.data || {}).period || '', dt: (e.data || {}).date || e.at || '' })).filter((x) => x.s !== null).sort((a, b) => (a.dt < b.dt ? -1 : 1));
  const prev = hist.filter((x) => x.dt < (d.date || st.at || '')).pop();
  const delta = prev && sc !== null ? sc - prev.s : null;
  const dots = (n) => [1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('');
  const crit = EVAL_CRIT.map((c) => {
    const n = +((v[c.k] || {}).v || 0), got = n ? (n / 5) * c.w : 0;
    return `<tr><td class="ev-cn"><b>${esc(c.l)}</b><small>${esc(c.d)}</small></td>
      <td class="ev-w"><span>${c.w}%</span></td>
      <td class="ev-r"><span class="ev-dots">${dots(n)}</span><em>${n || '—'}<small>/5</small></em></td>
      <td class="ev-c"><span class="ev-bar"><i style="width:${(got / c.w) * 100}%"></i></span><b>${got ? (Math.round(got * 10) / 10) : 0}</b> <small>من ${c.w}</small></td>
      <td class="ev-nt">${esc((v[c.k] || {}).note || '')}</td></tr>`;
  }).join('');
  const scale = (opts, cur, cls) => `<div class="ev-scale ${cls || ''}">${opts.map((o, i) => `<span class="${o === cur ? 'on' : ''}" style="--i:${i}">${o === cur ? '<i></i>' : ''}${esc(o)}</span>`).join('')}</div>`;
  const recIc = { 'تجديد وتوسيع': 'chart', 'الاستمرار': 'check', 'إعادة هيكلة': 'history', 'عدم التجديد': 'x' };
  const term = rec.startDate && rec.endDate ? `${fmtDate(rec.startDate)} — ${fmtDate(rec.endDate)}` : '';
  return `<article class="fdoc evdoc ev-${tone}" dir="rtl">
    <header class="ev-top"><div class="ev-brand">${logo ? `<img src="${logo}" alt="">` : ''}<div><b>${esc(D.settings.org.name)}</b><span>${esc(D.settings.org.dept)}</span></div></div>
      <div class="ev-meta"><div><span>رقم النموذج</span><b dir="ltr">${esc(st.no || '—')}</b></div><div><span>تاريخ الإصدار</span><b>${st.at ? fmtDate(st.at.slice(0, 10)) + 'م' : '—'}</b></div></div></header>
    <section class="ev-hero">
      <div class="ev-id"><span class="ev-eye">نموذج تقييم الشراكة · ${esc(d.period || '')}</span>
        <div class="ev-pn"><span class="ev-logo">${logoOrMono(pr, R.name)}</span><div><h1>${esc(R.name)}</h1><p>${[rec.code, pr.sector, term].filter(Boolean).map(esc).join(' · ')}</p></div></div>
        <dl class="ev-facts"><div><dt>المقيِّم</dt><dd>${esc(d.by || '—')}</dd></div><div><dt>تاريخ التقييم</dt><dd>${d.date ? fmtDate(d.date) + 'م' : '—'}</dd></div><div><dt>الحالة</dt><dd>${st.status === 'done' ? 'مكتمل ومعتمد' : 'مسودة'}</dd></div></dl></div>
      <div class="ev-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="t"/><circle cx="60" cy="60" r="52" class="v" stroke-dasharray="${dash.toFixed(1)} ${C.toFixed(1)}"/></svg>
        <div class="ev-rv"><b>${sc === null ? '—' : sc}<small>%</small></b><span>${esc(grade)}</span></div>
        ${delta !== null ? `<div class="ev-delta ${delta >= 0 ? 'up' : 'dn'}">${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)} عن ${esc(prev.p || 'التقييم السابق')}</div>` : ''}</div>
    </section>
    <section class="ev-kpis">
      <div><span>القيمة المالية المتحققة</span><b>${d.valueSar ? sar(d.valueSar) : '—'}</b></div>
      <div><span>القيمة المتحققة</span><b>${(d.valueTypes || []).length ? d.valueTypes.map(esc).join('، ') : '—'}</b></div>
      <div><span>مستوى الأثر</span><b>${esc(d.impactLevel || '—')}</b></div>
      <div class="rec"><span>التوصية</span><b>${d.rec ? icon(recIc[d.rec] || 'flag') : ''}${esc(d.rec || '—')}</b></div>
    </section>
    <section class="ev-sec"><h3><em>01</em>معايير التقييم<small>كل معيار من 1 إلى 5، والدرجة موزونة من 100</small></h3>
      <table class="ev-tbl"><thead><tr><th>المعيار</th><th>الوزن</th><th>التقييم</th><th>المساهمة في الدرجة</th><th>ملاحظات</th></tr></thead><tbody>${crit}</tbody>
        <tfoot><tr><td>الدرجة الموزونة</td><td>100%</td><td></td><td><span class="ev-bar tot"><i style="width:${sc || 0}%"></i></span><b>${sc === null ? "—" : sc}</b> <small>من 100</small></td><td><span class="ev-grade">${esc(grade)}</span></td></tr></tfoot></table>
      <div class="ev-key"><span><i class="ex"></i>ممتاز 85+</span><span><i class="vg"></i>جيد جدًا 75–84</span><span><i class="gd"></i>جيد 65–74</span><span><i class="lo"></i>يحتاج تحسين أقل من 65</span></div>
    </section>
    <div class="ev-two">
      <section class="ev-sec"><h3><em>02</em>القيمة والأثر المتحققان</h3>
        <div class="ev-lbl">مستوى الأثر</div>${scale(['مرتفع', 'متوسط', 'منخفض', 'لم يظهر بعد'], d.impactLevel, 'imp')}
        <div class="ev-lbl">وصف الأثر</div><blockquote class="ev-q">${esc(d.impact || 'لم يُوصف الأثر.').replace(/\n/g, '<br>')}</blockquote></section>
      <section class="ev-sec"><h3><em>03</em>التوصية</h3>
        <div class="ev-recs">${['تجديد وتوسيع', 'الاستمرار', 'إعادة هيكلة', 'عدم التجديد'].map((o) => `<span class="${o === d.rec ? 'on' : ''}">${icon(recIc[o])}${esc(o)}</span>`).join('')}</div>
        <div class="ev-lbl">ملاحظات التوصية</div><blockquote class="ev-q">${esc(d.recNote || 'لا توجد ملاحظات.').replace(/\n/g, '<br>')}</blockquote>
        ${hist.length > 1 ? `<div class="ev-lbl">تطور التقييم</div><div class="ev-hist">${hist.map((h) => `<span class="${h.i === evalIdx ? 'on' : ''}"><i style="height:${Math.max(8, h.s)}%"></i><b>${h.s}</b><small>${esc(h.p)}</small></span>`).join('')}</div>` : ''}</section>
    </div>
    <section class="ev-sigs"><div><span>أعدّه</span><b>${esc(st.by || '')}</b><small>${esc(st.byDept || '')}</small></div><div><span>الاعتماد</span><b>${st.status === 'done' ? 'معتمد إلكترونيًا في المنظومة' : 'مسودة — لم يُعتمد'}</b><small>${st.at ? fmtDT(st.at) : ''}</small></div><div><span>التوقيع</span><b class="ln"></b></div></section>
    <footer class="fd-foot">${esc(D.settings.org.name)} · ${esc(D.settings.org.platform)} · نموذج تقييم الشراكة ${esc(st.no || '')}</footer></article>`;
}
function formDocHTML(kind, rec, key, evalIdx = null, forWord = false) {
  if (key === 'partnershipEval' && kind === 'partnership' && !forWord && evalIdx !== null) return evalDocHTML(rec, evalIdx);
  if ((!forWord || key === 'mou') && typeof FORM_DOCS !== 'undefined' && FORM_DOCS[key]) return FORM_DOCS[key](kind, rec);
  const F = FORMS[key]; const R = fRecInfo(kind, rec);
  const st = F.periodic ? (rec.evals || [])[evalIdx] : formOf(rec, key);
  const d = (st && st.data) || {};
  const logo = (ASSET_IMG['murooj-logo'] || {}).src;
  const val = (f) => d[f.k];
  const cell = (f) => {
    const v = val(f);
    if (f.type === 'multi') return (v || []).map(esc).join('، ') || '—';
    if (f.type === 'number') return v ? sar(v) : '—';
    if (f.type === 'date') return v ? fmtDate(v) + 'م' : '—';
    if (f.type === 'sign') return st && st.status === 'done' ? `معتمد إلكترونيًا — ${esc(st.by)} — ${fmtDT(st.at)}` : '';
    if (f.type === 'chips' && f.opts.length <= 6 && !forWord) return f.opts.map((o) => `<span class="fd-opt ${o === v ? 'on' : ''}">${o === v ? '☑' : '☐'} ${esc(o)}</span>`).join('');
    if (f.type === 'chips') return esc(v || '—');
    return esc(v || '—').replace(/\n/g, '<br>');
  };
  const secs = F.sections(R, rec);
  const head = `<div class="fd-head"><div class="fd-brand">${logo ? `<img src="${logo}" alt="">` : ''}<div><b>${esc(D.settings.org.name)}</b><span>${esc(D.settings.org.dept)}</span></div></div><div class="fd-meta"><div><span>رقم النموذج</span><b>${esc((st && st.no) || '—')}</b></div><div><span>التاريخ</span><b>${st && st.at ? fmtDate(st.at.slice(0, 10)) + 'م' : '—'}</b></div></div></div>`;
  if (F.letter) {
    /* خطاب رسمي لمعالي نائب الوزير: ترويسة المؤسسة فقط — بلا اسم الإدارة ولا رقم النموذج ولا تذييل المنصة */
    const lhead = `<div class="fl-head">${logo ? `<img src="${logo}" alt="${esc(D.settings.org.name)}">` : `<b>${esc(D.settings.org.name)}</b>`}</div>`;
    return `<article class="fdoc fletter fl-official" dir="rtl">${lhead}
      <div class="fl-to"><b>${esc(d.to1 || '')}</b><b>${esc(d.to2 || '')}</b><span>سلمه الله</span></div>
      <p class="fl-salam">السلام عليكم ورحمة الله وبركاته،</p>
      <p class="fl-sub"><b>الموضوع:</b> ${esc(d.subject || '')}</p>
      <div class="fl-body">${esc(d.body || '').replace(/\n/g, '<br>')}</div>
      <div class="fl-body">${esc(d.closing || '').replace(/\n/g, '<br>')}</div>
      <p class="fl-thanks">وتقبلوا معاليكم خالص تحياتي،</p>
      <div class="fl-sign"><b>${esc(d.signTitle || '')}</b><b>${esc(d.signName || '')}</b></div>
      ${d.atts ? `<p class="fl-atts"><b>المرفقات:</b> ${esc(d.atts)}</p>` : ''}</article>`;
  }
  const body = secs.map((s) => {
    const simple = s.fields.filter((f) => !['checklist', 'scores', 'clauses'].includes(f.type) && !(f.type === 'textarea' && f.n));
    const numbered = s.fields.filter((f) => f.type === 'textarea' && f.n);
    let h = `<section class="fd-sec"><h3>${esc(s.t)}</h3>`;
    if (simple.length) h += `<table class="fd-kv">${simple.map((f) => `<tr><th>${esc(f.l)}</th><td>${cell(f)}</td></tr>`).join('')}</table>`;
    if (numbered.length) h += `<table class="fd-tbl"><thead><tr><th class="c">م</th><th>البند</th><th>الوصف</th></tr></thead><tbody>${numbered.map((f) => `<tr><td class="c">${f.n}</td><td class="lb">${esc(f.l)}</td><td>${esc(val(f) || '—').replace(/\n/g, '<br>')}</td></tr>`).join('')}</tbody></table>`;
    s.fields.filter((f) => f.type === 'checklist').forEach((f) => { const v = val(f) || {}; h += `<table class="fd-tbl"><thead><tr><th class="c">م</th><th>عنصر المراجعة</th>${f.opts.map(([, l]) => `<th class="c">${l}</th>`).join('')}<th>الملاحظات</th></tr></thead><tbody>${f.items.map((it, i) => `<tr><td class="c">${i + 1}</td><td>${esc(it)}</td>${f.opts.map(([k]) => `<td class="c tick">${(v[i] || {}).v === k ? '✓' : ''}</td>`).join('')}<td>${esc((v[i] || {}).n || '')}</td></tr>`).join('')}</tbody></table>`; });
    s.fields.filter((f) => f.type === 'scores').forEach((f) => { const v = val(f) || {}; const sc = evalScore(d); h += `<table class="fd-tbl"><thead><tr><th>المعيار</th><th class="c">الوزن</th><th class="c">التقييم (من 5)</th><th>ملاحظات</th></tr></thead><tbody>${f.items.map((c) => `<tr><td class="lb">${esc(c.l)}</td><td class="c">${c.w}%</td><td class="c"><b>${(v[c.k] || {}).v || '—'}</b></td><td>${esc((v[c.k] || {}).n || '')}</td></tr>`).join('')}<tr class="tot"><td>الدرجة الموزونة</td><td></td><td class="c"><b>${sc === null ? '—' : sc + '%'}</b></td><td>${sc === null ? '' : evalGrade(sc)}</td></tr></tbody></table>`; });
    s.fields.filter((f) => f.type === 'stratcheck').forEach((f) => { const v = val(f) || {}; const T = v.target && stratTarget(v.target); if (!T) return; const items = stratItems(v.target), ch = v.checks || [], n = items.filter((_, i) => ch[i]).length; h += `<table class="fd-tbl"><thead><tr><th>${T.kind}</th><th colspan="2">${esc(T.goal.k)} — ${esc(T.label)}</th></tr></thead><tbody>${items.map((it, i) => `<tr><td class="c">${i + 1}</td><td>${esc(it.t)}</td><td class="c"><b>${ch[i] ? '✓ متحقق' : '—'}</b></td></tr>`).join('')}<tr><td></td><td class="lb">النتيجة</td><td class="c"><b>${n}/${items.length} — ${n / (items.length || 1) >= STRAT_PASS ? 'تُحتسب تابعة' : 'دون الحد (75%)'}</b></td></tr></tbody></table>`; });
    s.fields.filter((f) => f.type === 'clauses').forEach((f) => { const v = val(f) || []; h += `<table class="fd-tbl"><thead><tr><th>البند</th><th class="c">الهدف الاستراتيجي المرتبط</th><th>ملاحظات</th></tr></thead><tbody>${v.map((r) => `<tr><td>${esc(r.text).replace(/\n/g, '<br>')}</td><td class="c"><b>${(r.goals || []).map(esc).join('، ')}</b></td><td>${esc(r.note || '')}</td></tr>`).join('')}</tbody></table>`; });
    if (s.legend) h += `<div class="fd-legend">${goalCodes().map((g) => `<p><b>${esc(g.k)}:</b> ${esc(g.t.replace(/^[A-Z]{1,3}\d?\s*[:：]\s*/, ''))}</p>`).join('')}</div>`;
    return h + '</section>';
  }).join('');
  return `<article class="fdoc" dir="rtl">${head}<h1 class="fd-title">${esc(F.title)}</h1>${body}
    <div class="fd-sigs"><div><span>أعدّه</span><b>${esc((st && st.by) || '')}</b><small>${esc((st && st.byDept) || '')}</small></div><div><span>الحالة</span><b>${st && st.status === 'done' ? 'مكتمل ومعتمد في المنظومة' : 'مسودة'}</b><small>${st && st.at ? fmtDT(st.at) : ''}</small></div></div>
    <footer class="fd-foot">${esc(D.settings.org.name)} · ${esc(D.settings.org.platform)} · ${esc(F.title)}${st && st.auto ? ' · أُنشئ من بيانات السجل لمرحلة مكتملة' : ''}</footer></article>`;
}
/* عرض النموذج المكتمل بنفس تصميم المستند المطبوع، مع الطباعة وWord */
function formPreview(kind, rec, key, evalIdx = null, onEdit = null) {
  const F = FORMS[key];
  const m = Modal.open({ title: F.title, size: 'lg', cls: 'fdoc-modal',
    body: `<div class="fdoc-prev">${formDocHTML(kind, rec, key, evalIdx)}</div>`,
    foot: `<button class="btn primary" data-ffprint type="button">${icon('print')} طباعة أو PDF</button><button class="btn" data-ffword type="button">${icon('download')} Word</button>${onEdit ? `<button class="btn" data-ffedit type="button">${icon('edit')} تعديل</button>` : ''}<button class="btn ghost" data-mclose type="button">إغلاق</button>` });
  hydrateFiles(m.el);
  m.el.addEventListener('click', (e) => {
    if (e.target.closest('[data-ffprint]')) return printForm(kind, rec, key, evalIdx);
    if (e.target.closest('[data-ffword]')) return wordForm(kind, rec, key, evalIdx);
    if (e.target.closest('[data-ffedit]') && onEdit) { m.close(); return onEdit(); }
  });
  return m;
}
function printForm(kind, rec, key, evalIdx = null) {
  let host = $('#formPrint'); if (host) host.remove();
  host = document.createElement('div'); host.id = 'formPrint'; host.innerHTML = formDocHTML(kind, rec, key, evalIdx);
  document.body.appendChild(host);
  hydrateFiles(host);
  document.documentElement.classList.add('printing-form');
  const prev = document.title; document.title = `${FORMS[key].title} — ${fRecInfo(kind, rec).name}`;
  const done = () => { document.documentElement.classList.remove('printing-form'); host.remove(); document.title = prev; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 350);
}
function wordForm(kind, rec, key, evalIdx = null) {
  if (typeof wordFromDocHTML === 'function') {
    return wordFromDocHTML(formDocHTML(kind, rec, key, evalIdx), FORMS[key].title, `${FORMS[key].short || FORMS[key].title} — ${fRecInfo(kind, rec).name || 'نموذج'}.doc`).catch((e) => { console.warn(e); wordFormLegacy(kind, rec, key, evalIdx); });
  }
  return wordFormLegacy(kind, rec, key, evalIdx);
}
function wordFormLegacy(kind, rec, key, evalIdx = null) {
  if (key !== 'mou' && !FORMS[key].letter && typeof wordDocHTML === 'function') {
    const html = wordDocWrap(FORMS[key].title, wordDocHTML(kind, rec, key, evalIdx));
    download(`${FORMS[key].short || FORMS[key].title} — ${fRecInfo(kind, rec).name || 'نموذج'}.doc`, new Blob(['\ufeff' + html], { type: 'application/msword' }));
    return toast('نُزّل النموذج بصيغة Word');
  }
  const css = `body{font-family:'Sakkal Majalla','Traditional Arabic',Arial;direction:rtl;font-size:14pt;color:#14201B}h1{font-size:18pt;color:#0F4433;text-align:center}h3{font-size:14pt;color:#0F4433;border-bottom:2px solid #A47C32;padding-bottom:4px;margin-top:18pt}table{border-collapse:collapse;width:100%;margin:6pt 0}th,td{border:1px solid #BFB6A2;padding:5pt 7pt;vertical-align:top;text-align:right}th{background:#F1EDE2}td.c,th.c{text-align:center}.fd-head{border-bottom:3px solid #0F4433;padding-bottom:6pt}.fd-head img{height:54px}.fd-meta span{color:#5C6861}.fd-opt{margin-left:10pt}.fl-to b{display:block}.fl-body{line-height:1.9;text-align:justify;margin:10pt 0}.fl-sign{text-align:left;margin-top:24pt}.fl-sign b{display:block}.fd-foot{color:#8C958E;font-size:9pt;border-top:1px solid #D7CFBC;margin-top:18pt;padding-top:4pt}.tot td{background:#E8EFEA;font-weight:bold}`;
  const mouCss = key === 'mou' ? `.ev-top{border-bottom:3px solid #0F4433;padding-bottom:6pt}.ev-top img{height:46pt}.ev-meta,.mou-pp,.mou-facts,.mou-lg{display:none}.mou-eye{display:block;text-align:center;font-size:20pt;font-weight:bold;color:#0F4433;margin:14pt 0 4pt}.mou-basm,.mou-end{text-align:center;font-weight:bold}.mou-art h3 em{font-style:normal;margin-left:6pt}.mou-ct th{background:#F1EDE2}.mou-sigs div{display:inline-block;width:48%;vertical-align:top;text-align:center}.mou-sigs span,.mou-sigs b,.mou-sigs small,.mou-sigs strong,.mou-sigs i{display:block}.mou-blank{color:#888}` : '';
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(FORMS[key].title)}</title><style>${css}${mouCss}</style></head><body dir="rtl">${formDocHTML(kind, rec, key, evalIdx, true)}</body></html>`;
  download(`${FORMS[key].short || FORMS[key].title} — ${fRecInfo(kind, rec).name}.doc`, new Blob(['﻿' + html], { type: 'application/msword' }));
  toast('نُزّل النموذج بصيغة Word');
}

/* =====================================================================
   بطاقة الشراكة: التصنيف، ومن بدأ العلاقة، والقيمة، والأثر، والوضع المالي
   ===================================================================== */
const FIN_FIELDS = [
  { k: 'model', l: 'النموذج المالي للشراكة', type: 'chips', opts: () => L('financeModels') },
  { k: 'partnerSar', l: 'مساهمة الشريك المالية (⃁)', type: 'number' },
  { k: 'murojSar', l: 'مساهمة المؤسسة المالية (⃁)', type: 'number' },
  { k: 'inkindSar', l: 'القيمة العينية والمعرفية التقديرية (⃁)', type: 'number' },
  { k: 'spentSar', l: 'المصروف حتى الآن (⃁)', type: 'number' },
  { k: 'status', l: 'الوضع المالي', type: 'chips', opts: () => L('financeStatus') },
  { k: 'notes', l: 'ملاحظات مالية', type: 'textarea' },
];
function pProfile(p) {
  const pr = partnerById(p.partnerId) || {};
  const f = p.finance || {};
  const total = (+f.partnerSar || 0) + (+f.murojSar || 0) + (+f.inkindSar || 0);
  return { ptype: p.ptype || '', domain: pr.domain || '', origin: p.origin || '', originBy: p.originBy || '', valueTypes: p.valueTypes || [], impactLevel: p.impactLevel || '', fin: f, total, ev: lastEval(p) };
}
function profileSectionHTML(p) {
  const P = pProfile(p), f = P.fin, edit = can('edit.partnership');
  const ev = P.ev; const evs = (p.evals || []).filter((e) => e.status === 'done');
  const kv = (l, v, cls = '') => `<div class="${cls}"><dt>${esc(l)}</dt><dd>${v || '<span class="faint">لم يُحدَّد</span>'}</dd></div>`;
  const money = (x) => (x === 0 || x === '0' ? '0 ⃁' : x ? sar(x) : '');
  const fin = can('view.internal') || wfInvolved(p);
  const ring = (s) => { const r = 26, C = 2 * Math.PI * r; return `<svg viewBox="0 0 64 64" class="pf-ring ${evalTone(s)}" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="bg"/><circle cx="32" cy="32" r="${r}" class="v" stroke-dasharray="${(s / 100 * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle">${s}</text></svg>`; };
  /* بطاقة: الحقول المعبأة تُعرض، والفارغة تُجمع في سطر واحد مع زر إضافة (بدل صفوف «لم يُحدَّد») */
  const card = (ic, t, items, { extra = '', lead = '' } = {}) => {
    const has = items.filter((x) => x.v), miss = items.filter((x) => !x.v);
    const pct = items.length ? Math.round(has.length / items.length * 100) : 0;
    return `<div class="pf-card ${has.length ? '' : 'is-empty'}"><div class="pf-ch"><span class="pf-ic">${icon(ic)}</span><h4>${t}</h4>${items.length ? `<span class="pf-cnt ${pct === 100 ? 'ok' : ''}" title="الحقول المعبأة">${has.length}/${items.length}</span>` : ''}</div>
      ${lead}
      ${has.length ? `<dl class="pf-kv2">${has.map((x) => `<div class="${x.full ? 'full' : ''}"><dt>${esc(x.l)}</dt><dd>${x.v}</dd></div>`).join('')}</dl>` : ''}
      ${miss.length ? `<div class="pf-miss">${has.length ? '<span>لم يُحدَّد بعد:</span>' : '<span>لم تُعبَّأ بعد:</span>'}${miss.map((x) => `<em>${esc(x.l)}</em>`).join('')}${edit ? `<button type="button" class="pf-add" data-pfedit>${icon('plus')} إضافة</button>` : ''}</div>` : ''}
      ${extra}</div>`;
  };
  const filled = [P.ptype, P.domain, P.origin, P.originBy, (P.valueTypes || []).length, P.total, P.impactLevel || (ev && ev.data.impactLevel), ev && ev.score !== null, ...(fin ? [f.model, f.status, f.partnerSar, f.murojSar, f.inkindSar, f.spentSar] : [])];
  const fp = Math.round(filled.filter(Boolean).length / filled.length * 100);
  const impactTxt = (ev && ev.data.impact) || firstItem(p.expectedImpact);
  const commit = (+f.partnerSar || 0) + (+f.murojSar || 0);
  return `<section class="dsec pf-sec" id="profile"><h2>التصنيف والقيمة والتقييم <span class="pf-prog" title="اكتمال بيانات هذا القسم"><i style="width:${fp}%"></i></span><span class="pf-progl">${fp}%</span>${edit ? `<button class="btn sm" type="button" data-pfedit>${icon('edit')} تعديل</button>` : ''}</h2>
    <div class="pf-grid">
      ${card('layers', 'التصنيف', [
        { l: 'تصنيف الشراكة', v: P.ptype ? `<span class="chip ${P.ptype.includes('استراتيجي') ? 'ok' : 'gold'}">${esc(P.ptype)}</span>` : '' },
        { l: 'مجال عمل الجهة', v: esc(P.domain) }, { l: 'بداية العلاقة', v: esc(P.origin) }, { l: 'من فتح الباب', v: esc(P.originBy) }])}
      <div class="pf-card ${ev && ev.score !== null ? '' : 'is-empty'}"><div class="pf-ch"><span class="pf-ic">${icon('star')}</span><h4>تقييم الشراكة</h4>${evs.length ? `<span class="pf-cnt">${plural(evs.length, 'تقييم واحد', 'تقييمان', 'تقييمات', 'تقييمًا')}</span>` : ''}</div>
        ${ev && ev.score !== null ? `<div class="pf-ev">${ring(ev.score)}<div><b>${evalGrade(ev.score)}</b><span>${esc(ev.data.period || '')} — ${esc(ev.data.rec || '')}</span><small>${esc(ev.no)} · ${esc(ev.by)}</small></div></div>
          ${evs.length > 1 ? `<div class="pf-hist">${evs.map((e) => { const s = evalScore(e.data); return `<button type="button" data-evview="${(p.evals || []).indexOf(e)}" title="${esc(e.data.period)}"><i style="height:${s}%" class="${evalTone(s)}"></i><span>${s}</span></button>`; }).join('')}</div>` : ''}
          <div class="pf-acts"><button class="btn sm ghost" type="button" data-evview="${(p.evals || []).indexOf(evs.find((e) => e.id === ev.id))}">${icon('file')} عرض النموذج</button>${edit ? `<button class="btn sm" type="button" data-evnew>${icon('plus')} تقييم جديد</button>` : ''}</div>`
        : `<div class="pf-evempty"><svg viewBox="0 0 64 64" class="pf-ring mute" aria-hidden="true"><circle cx="32" cy="32" r="26" class="bg"/><text x="32" y="37" text-anchor="middle">—</text></svg><div><b>لم تُقيَّم بعد</b><span>يُقيَّم أداء الشراكة دوريًا بـ${plural(EVAL_CRIT.length, 'معيار واحد', 'معيارين', 'معايير', 'معيارًا')} موزونة، وتظهر النتيجة هنا مع تطورها.</span></div></div>
          <div class="pf-crit">${EVAL_CRIT.map((c) => `<em>${esc(c.l || c.t || c.k)}</em>`).join('')}</div>
          ${edit ? `<button class="btn sm primary" type="button" data-evnew>${icon('star')} تعبئة نموذج تقييم الشراكة</button>` : ''}`}</div>
      ${card('award', 'القيمة والأثر', [
        { l: 'نوع القيمة', v: (P.valueTypes || []).map((v) => `<span class="chip plain">${esc(v)}</span>`).join(' ') },
        { l: 'القيمة الإجمالية التقديرية', v: P.total ? `<b class="num pf-big">${sar(P.total)}</b>` : '' },
        { l: 'مستوى الأثر', v: P.impactLevel ? `<span class="chip ${P.impactLevel === 'مرتفع' ? 'ok' : P.impactLevel === 'متوسط' ? 'gold' : ''}">${esc(P.impactLevel)}</span>` : (ev ? esc(ev.data.impactLevel) : '') }],
        { lead: impactTxt ? `<blockquote class="pf-quote"><small>${ev && ev.data.impact ? 'الأثر المتحقق' : 'الأثر المتوقع'}</small>${esc(impactTxt)}</blockquote>` : '' })}
      ${fin ? card('chart', 'الوضع المالي', [
        { l: 'النموذج المالي', v: esc(f.model) },
        { l: 'الوضع', v: f.status ? `<span class="chip ${f.status === 'متأخر' ? 'danger' : f.status === 'مكتمل' ? 'ok' : ''}">${esc(f.status)}</span>` : '' },
        { l: 'مساهمة الشريك', v: money(f.partnerSar) }, { l: 'مساهمة المؤسسة', v: money(f.murojSar) },
        { l: 'القيمة العينية والمعرفية', v: money(f.inkindSar) }, { l: 'المصروف حتى الآن', v: money(f.spentSar) }],
        { extra: commit ? `<div class="pf-spendw"><div class="pf-spend"><i style="width:${Math.min(100, Math.round((+f.spentSar || 0) / commit * 100))}%"></i></div><small class="faint">صُرف ${Math.min(100, Math.round((+f.spentSar || 0) / commit * 100))}% من الالتزامات المالية</small></div>` : '' }) : ''}
    </div></section>`;
}
function profileDialog(p, onDone) {
  const P = pProfile(p);
  const fields = [
    { k: 'ptype', l: 'تصنيف الشراكة', type: 'chips', opts: L('partnerTypes') },
    { k: 'domain', l: 'مجال عمل الجهة', type: 'chips', opts: L('domains') },
    { k: 'origin', l: 'كيف بدأت العلاقة', type: 'chips', opts: L('originTypes') },
    { k: 'originBy', l: 'من بدأ العلاقة أو فتح الباب', type: 'text' },
    { k: 'valueTypes', l: 'نوع القيمة', type: 'multi', opts: L('valueTypes') },
    { k: 'impactLevel', l: 'مستوى الأثر', type: 'chips', opts: ['مرتفع', 'متوسط', 'منخفض', 'لم يظهر بعد'] },
  ];
  const ff = FIN_FIELDS.map((f) => ({ ...f, opts: typeof f.opts === 'function' ? f.opts() : f.opts }));
  const vals = { ...P, ...(p.finance || {}) };
  const m = Modal.open({
    title: 'التصنيف والقيمة والوضع المالي', size: 'lg', cls: 'ff-modal',
    body: `<section class="ff-sec"><h4>التصنيف ومن بدأ العلاقة</h4><div class="ff-grid">${fields.map((f) => fFieldHTML(f, vals[f.k])).join('')}</div></section>
      <section class="ff-sec"><h4>الوضع المالي للشراكة</h4><div class="ff-grid">${ff.map((f) => fFieldHTML(f, vals[f.k])).join('')}</div></section>`,
    foot: `<button class="btn primary" data-ok type="button">${icon('check')} حفظ</button><button class="btn ghost" data-mclose type="button">إلغاء</button>`,
  });
  m.el.addEventListener('click', async (e) => {
    const ch = e.target.closest('.ff-chip'); if (ch) { const grp = ch.closest('[data-fk]'); const f = [...fields, ...ff].find((x) => x.k === grp.dataset.fk); if (f.type === 'multi') ch.classList.toggle('on'); else { const was = ch.classList.contains('on'); $$('.ff-chip', grp).forEach((b) => b.classList.remove('on')); if (!was) ch.classList.add('on'); } return; }
    if (!e.target.closest('[data-ok]')) return;
    const r = (f) => fReadField(m.el, f);
    Object.assign(p, { ptype: r(fields[0]), origin: r(fields[2]), originBy: r(fields[3]), valueTypes: r(fields[4]), impactLevel: r(fields[5]) });
    p.finance = Object.fromEntries(ff.map((f) => [f.k, f.type === 'number' ? (r(f) === '' ? '' : +r(f)) : r(f)]));
    const pr = partnerById(p.partnerId); if (pr) { pr.domain = r(fields[1]); await Repo.save('partners', pr); }
    await Repo.save('partnerships', p);
    await Repo.log('partnership.update', 'partnership', p.id, p.code, 'تحديث التصنيف والقيمة والوضع المالي');
    toast('حُفظ'); m.close(); onDone && onDone();
  });
}
function bindProfile(el, p) {
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-pfedit]')) { e.stopPropagation(); return profileDialog(p, () => route()); }
    if (e.target.closest('[data-evnew]')) { e.stopPropagation(); return openForm('partnership', p, 'partnershipEval', { onDone: () => route() }); }
    const v = e.target.closest('[data-evview]'); if (v) { e.stopPropagation(); const ix = +v.dataset.evview; return formPreview('partnership', p, 'partnershipEval', ix, can('edit.partnership') ? () => openForm('partnership', p, 'partnershipEval', { evalIdx: ix, onDone: () => route() }) : null); }
  }, true);
}
