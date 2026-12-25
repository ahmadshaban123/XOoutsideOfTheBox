// חיפוש חכם: מילים דומות, עברית / ערבית / אנגלית, שגיאות כתיב, ומקלדת בשפה הלא נכונה.
// תמיד מחזיר תוצאות: אם אין התאמה מדויקת, מוצגים המוצרים הקרובים ביותר.
function createSearch(products, categories, synonyms) {
  const FINAL = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
  const norm = s => String(s ?? "").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f\u0591-\u05c7\u064b-\u0655\u0640]/g, "")
    .replace(/['’׳"״`]/g, "").replace(/[ךםןףץ]/g, c => FINAL[c])
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const words = s => norm(s).split(" ").filter(Boolean);
  // גזע: מוריד סיומות רבים וסמיכות
  const stem = w => {
    if (w === "رياضيات") return w; // מתמטיקה, לא ספורט
    if (/^[א-ת]/.test(w) && w.length > 4) return w.replace(/(ימ|יות|ות|ית)$/, "").replace(/[הת]$/, "");
    if (/^[א-ת]/.test(w) && w.length > 3) return w.replace(/[הת]$/, "");
    if (/^[a-z]/.test(w) && w.length > 3) return w.replace(/(es|s)$/, "");
    if (/^[\u0600-\u06ff]/.test(w) && w.length > 4) return w.replace(/^ال/, "").replace(/(ات|ين|ون|ه)$/, "");
    return w;
  };
  const SCRIPT = { he: /[א-ת]/, ar: /[\u0600-\u06ff]/, en: /[a-z]/i };
  const SKIP = new Set(words("אני רוצה מחפש מחפשת צריך צריכה משהו של עם על את או לי יש לכם כמה עולה מתנה מתנות לילד לילדה ילד ילדה ילדים בן בת גיל לבן לבת צעצוע צעצועים משחק משחקים דגם דגמים for the a an and with of in to i my want need looking me gift present boy girl son daughter year years old kid kids toy toys game games لعبة العاب اريد هدية ولد بنت العاب ابحث عن مع على في من اطفال للاطفال طفل عمر سنوات هديه"));
  const catName = Object.fromEntries(categories.map(c => [c.id, [c.name, c.en, c.ar].join(" ")]));

  const docs = products.map(p => ({
    p, f: [[words(p.name), 10], [words(p.keywords), 8], [words(p.model), 6], [words(catName[p.cat]), 3], [words([p.desc, p.desc_en, p.desc_ar].join(" ")), 2], [words(p.en), 10], [words(p.ar), 10]],
    soft: words(p.topic), ref: norm(p.ref)
  }));
  for (const d of docs) d.stems = d.f.map(([w]) => w.map(stem));
  const groups = synonyms.map(g => ({ show: g, terms: [...new Set(g.map(t => words(t).join(" ")))].filter(Boolean).map(t => t.split(" ")) }));
  const vocab = new Set(docs.flatMap(d => [...d.f[0][0], ...d.f[1][0], ...d.f[2][0], ...d.f[3][0], ...d.f[5][0], ...d.f[6][0]]));
  for (const g of groups) for (const t of g.terms) if (t.length === 1) vocab.add(t[0]);
  const vocabList = [...vocab].filter(w => w.length > 2), vocabStems = new Set(vocabList.map(stem));
  const known = w => vocab.has(w) || SKIP.has(w) || /\d/.test(w) || vocabStems.has(stem(w)) || (w.length > 1 && vocabList.some(v => v.startsWith(w)));

  // מרחק עריכה, כולל החלפת סדר אותיות
  const dist = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return 9;
    let p2, p1 = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        low = Math.min(low, c[j]);
      }
      if (low > max) return 9;
      p2 = p1; p1 = c;
    }
    return p1[b.length];
  };
  const nearest = w => {
    if (w.length < 3) return null;
    const max = w.length < 6 ? 1 : 2; let best = null, bd = max + .9;
    for (const v of vocabList) { const d = dist(w, v, max) + (v[0] === w[0] ? 0 : .5); if (d < bd) { bd = d; best = v; } }
    return best;
  };
  const EN = "qwertyuiopasdfghjkl;zxcvbnm,./'", HE = "/'קראטוןםפשדגכעיחלךףזסבהנמצתץ.,";
  const swap = q => {
    const a = [...q.toLowerCase()].map(c => { const i = EN.indexOf(c); return i < 0 ? c : HE[i]; }).join("");
    const b = [...q].map(c => { const i = HE.indexOf(c); return i < 0 ? c : EN[i]; }).join("");
    return [/[a-z]/i.test(q) ? a : "", /[א-ת]/.test(q) ? b : ""].filter(Boolean);
  };
  const strip = w => /^[הלבומשכ][א-ת]{3,}$/.test(w) ? w.slice(1) : (w.match(/^(?:لل|بال|وال|ال|ل|ب|و)([\u0600-\u06ff]{3,})$/) || [])[1] || null;

  // מפרק את החיפוש ליחידות. לכל יחידה: המילה עצמה והמילים הדומות לה
  function parse(ws) {
    const units = [], fixed = [], used = new Set();
    for (let i = 0; i < ws.length;) {
      let hit = null, len = 1;
      for (let n = Math.min(4, ws.length - i); n > 0 && !hit; n--) {
        const part = ws.slice(i, i + n), alt = n === 1 ? [part, strip(ws[i]) && [strip(ws[i])]].filter(Boolean) : [part];
        const gs = groups.filter(g => g.terms.some(t => alt.some(a => a.length === t.length && a.every((w, k) => w === t[k] || (w.length > 3 && stem(w) === stem(t[k]))))));
        if (gs.length) { hit = gs; len = n; }
      }
      const w = ws[i];
      if (hit) { units.push({ own: ws.slice(i, i + len), alt: hit.flatMap(g => g.terms), groups: hit }); hit.forEach(g => used.add(g)); }
      else if (known(w)) units.push({ own: [w], alt: [] });
      else if (strip(w) && known(strip(w))) { ws.splice(i, 1, strip(w)); continue; }
      else {
        const fix = nearest(w);
        if (fix && fix !== w) { ws.splice(i, 1, fix); fixed.push([w, fix]); continue; }
        units.push({ own: [w], alt: [], unknown: true });
      }
      i += len;
    }
    return { units, fixed, used: [...used] };
  }
  const wordHit = (q, w, sq, sw) => q === w ? 1 : q.length > 2 && sq === sw ? .9 : q.length > 1 && w.startsWith(q) ? .75 : 0;
  function phrase(d, term) { // כל מילות הביטוי באותו שדה
    let best = 0;
    d.f.forEach(([ws, weight], k) => {
      let sum = 0;
      for (const q of term) {
        const sq = stem(q); let m = 0;
        ws.forEach((w, j) => { m = Math.max(m, wordHit(q, w, sq, d.stems[k][j]) * (j === 0 ? 1.1 : 1)); });
        if (!m) return; sum += m;
      }
      best = Math.max(best, weight * sum / term.length);
    });
    return best;
  }
  const unitScore = (d, u) => {
    let s = phrase(d, u.own) * 1.6;
    for (const t of u.alt) if (!(t.length === 1 && t[0].length < 3 && /[א-תa-z]/.test(t[0]) && t[0] !== "xo" && t[0] !== "rc")) s = Math.max(s, exact(d, t));
    return s;
  };
  // למילה דומה דורשים התאמה מלאה או לפי גזע, לא רק תחילת מילה
  function exact(d, t) {
    let best = 0;
    d.f.forEach(([ws, weight], k) => { if (weight > 5 && t.every(q => ws.includes(q) || (q.length > 3 && d.stems[k].includes(stem(q))))) best = Math.max(best, weight); });
    return best;
  }
  const grams = w => { const g = new Set(), s = " " + w + " "; for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g; };

  function run(raw) {
    const ws = words(raw), all = parse([...ws]);
    const must = all.units.filter(u => !(u.own.length === 1 && (SKIP.has(u.own[0]) || /^\d{1,2}$/.test(u.own[0]))));
    const nice = all.units.filter(u => !must.includes(u));
    const need = must.length ? must : [];
    const scored = docs.map(d => {
      let s = 0, n = 0, strong = true;
      for (const u of need) { const x = unitScore(d, u); if (x) { n++; s += x; if (x < 5.5) strong = false; } }
      for (const u of nice) s += unitScore(d, u) * .1;
      return { d, s, n, strong };
    });
    return { all, need, scored };
  }
  const order = (a, b) => (b.s - a.s) || (!!b.d.p.featured - !!a.d.p.featured);

  return {
    norm,
    // {items, kind: "all" | "exact" | "partial" | "near", fixed, similar}
    find(raw, lang = "he") {
      if (!norm(raw)) return { items: products, kind: "all", fixed: "", similar: [] };
      const byRef = docs.filter(d => d.ref && d.ref === norm(raw)); if (byRef.length) return { items: byRef.map(d => d.p), kind: "exact", fixed: "", similar: [] };
      let r = run(raw), fixed = "";
      if (r.need.some(u => u.unknown) || r.all.fixed.length) for (const alt of swap(raw)) {
        const w = words(alt); if (w.length && w.every(x => known(x) || SKIP.has(x))) { r = run(alt); fixed = alt; break; }
      }
      if (!fixed && r.all.fixed.length) { fixed = norm(raw).split(" ").map(w => (r.all.fixed.find(f => f[0] === w) || [0, w])[1]).join(" "); fixed = pretty(fixed); }
      const seen = words(raw), similar = [];
      for (const t of r.all.used.flatMap(g => g.show)) {
        const w = words(t); if (!SCRIPT[lang].test(t) || w.every(x => seen.some(q => q === x || stem(q) === stem(x) || (x.length > 3 && dist(q, x, 1) < 2)))) continue;
        similar.push(t); seen.push(...w); if (similar.length > 6) break;
      }
      if (!r.need.length) return { items: [...products].sort((a, b) => !!b.featured - !!a.featured), kind: "all", fixed, similar };
      let hit = r.scored.filter(x => x.n === r.need.length).sort(order);
      // כשיש התאמות לפי שם או דגם, לא מציגים מוצרים שהתאימו רק לפי המחלקה
      if (hit.filter(x => x.strong).length > 7) hit = hit.filter(x => x.strong);
      if (hit.length) return { items: hit.map(x => x.d.p), kind: "exact", fixed, similar };
      hit = r.scored.filter(x => x.n).sort((a, b) => b.n - a.n || order(a, b));
      if (hit.length) return { items: hit.map(x => x.d.p), kind: "partial", fixed, similar };
      const q = grams(norm(raw));
      const near = docs.map(d => {
        let m = 0;
        for (const w of [...d.f[0][0], ...d.f[2][0], ...d.f[5][0], ...d.f[6][0], ...d.soft]) { const g = grams(w); let c = 0; for (const x of g) if (q.has(x)) c++; m = Math.max(m, 2 * c / (g.size + q.size)); }
        return { d, s: m >= .6 ? m + 1 : d.p.featured ? .9 : m };
      }).sort(order).slice(0, 24);
      return { items: near.map(x => x.d.p), kind: "near", fixed: "", similar: [] };
    },
    // הצעות בזמן ההקלדה
    suggest(raw, lang = "he") {
      const n = words(raw).join(" "); if (!n) return { terms: [], cats: [] };
      const terms = [];
      for (const g of groups) { const t = g.show.find(t => words(t).join(" ").startsWith(n)); if (t) terms.push(SCRIPT[lang].test(t) ? t : g.show.find(x => SCRIPT[lang].test(x)) || t); if (terms.length > 3) break; }
      return { terms, cats: categories.filter(c => words(catName[c.id]).some(w => w.startsWith(n))).slice(0, 2) };
    },
    // מוצרים דומים למוצר נתון
    like(p, n = 6) {
      const mine = docs.find(d => d.p === p), st = new Set(mine.stems[0].filter(w => w.length > 2 && !SKIP.has(w)));
      const br = new Set(mine.stems[2].filter(w => w.length > 2)), gs = groups.filter(g => g.terms.some(t => exact(mine, t) >= 6));
      return docs.filter(d => d.p !== p).map(d => {
        let s = d.p.cat === p.cat ? 2 : 0;
        d.stems[0].forEach((w, i) => { if (st.has(w)) s += i === 0 ? 5 : 3; }); d.stems[2].forEach(w => { if (br.has(w)) s += 1.5; });
        for (const g of gs) if (g.terms.some(t => exact(d, t) >= 6)) s += 2.5;
        return { p: d.p, s };
      }).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.p);
    }
  };
  // מחזיר אותיות סופיות לתצוגה
  function pretty(s) { const B = { כ: "ך", מ: "ם", נ: "ן", פ: "ף", צ: "ץ" }; return s.replace(/([כמנפצ])(?= |$)/g, c => B[c]); }
}
if (typeof module !== "undefined") module.exports = createSearch;
