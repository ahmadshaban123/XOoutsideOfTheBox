{
let S = structuredClone(STATE), rev = DATA.rev, dirty = false, server = false, token = "", page = 40, engine;
const toastT = $("toast"); let tt;
const toast = m => { toastT.textContent = m; toastT.hidden = false; clearTimeout(tt); tt = setTimeout(() => toastT.hidden = true, 4500); };
const touch = () => { dirty = true; $("savebar").hidden = false; };
const byId = id => S.products.find(p => p.id === +id);
const catName = id => S.categories.find(c => c.id === id)?.name || "ללא מחלקה";

async function api(a, body) {
  const form = body instanceof FormData;
  const r = await fetch("api.php?a=" + a, { method: body === undefined ? "GET" : "POST", headers: { "X-XO": "1", "X-Token": token, ...(form ? {} : { "Content-Type": "application/json" }) }, body: body === undefined ? undefined : form ? body : JSON.stringify(body) });
  const j = JSON.parse(await r.text());
  if (!r.ok) { const e = new Error(j.error || "הפעולה נכשלה"); e.code = r.status; throw e; }
  return j;
}

// כניסה
let setup = false;
(async () => {
  let s = null;
  try { s = await api("status"); } catch {}
  if (!s?.server) return typeof SPRITES === "undefined" && !/[?&]draft\b/.test(location.search) ? hub() : local();
  server = true; setup = s.setup;
  if (s.in) { token = s.token; return enter(); }
  if (setup) { $("gTitle").textContent = "הגדרה ראשונה"; $("gText").textContent = "הקלידו את קוד ההתקנה מהקובץ README ובחרו סיסמה, 10 תווים לפחות."; $("codeL").hidden = false; $("gBtn").textContent = "יצירת סיסמה"; $("pass").autocomplete = "new-password"; }
})();
// כניסה עם קוד אישי של GitHub
let onHub = false;
const keep = { get() { try { return sessionStorage.getItem("xo-gh") || localStorage.getItem("xo-gh") || ""; } catch { return ""; } }, set(t, stay) { try { sessionStorage.setItem("xo-gh", t); stay ? localStorage.setItem("xo-gh", t) : localStorage.removeItem("xo-gh"); } catch {} }, clear() { try { sessionStorage.removeItem("xo-gh"); localStorage.removeItem("xo-gh"); } catch {} } };
async function hub() {
  onHub = true; $("pwbox").hidden = true; $("passL").firstChild.data = "קוד אישי מ־GitHub"; $("pass").autocomplete = "off"; $("stayL").hidden = false; $("ghHelp").hidden = false;
  $("gText").textContent = "הדביקו את הקוד שיצרתם ב־GitHub. הוא נשמר רק במכשיר הזה.";
  const t = keep.get(); if (t) try { await hubIn(t); } catch (x) { if (x.code === 401) keep.clear(); $("gErr").textContent = x.message; }
}
async function hubIn(t) { const d = await gh.login(t); server = true; rev = d.rev; HUBDATA = d; enter(); }
let HUBDATA = null;
$("login").onsubmit = async e => {
  e.preventDefault(); $("gErr").textContent = "";
  if (onHub) {
    const b = $("gBtn"); b.disabled = true;
    try { const t = $("pass").value; if (HUBDATA) await gh.login(t), $("gate").hidden = true; else await hubIn(t); keep.set(t.trim(), $("stay").checked); $("pass").value = ""; }
    catch (x) { $("gErr").textContent = x.message; }
    b.disabled = false; return;
  }
  try { const r = await api(setup ? "setup" : "login", { password: $("pass").value, code: $("code").value }); token = r.token; $("pass").value = ""; enter(); }
  catch (x) { $("gErr").textContent = x.message; }
};
function local() {
  $("mode").hidden = false; $("logout").hidden = true; $("pwbox").hidden = true; $("save").textContent = "שמירת טיוטה";
  $("mode").innerHTML = typeof SPRITES !== "undefined" ? "זו תצוגה לניסיון. אפשר לערוך הכול, והשינויים נשמרים רק בדפדפן הזה." :
    `לא נמצא כאן שרת PHP, ולכן השינויים נשמרים כטיוטה בדפדפן הזה בלבד. כדי לפרסם: <button class="lk" id="zip">הורדת קובצי העדכון</button> והעלאה שלהם לתיקיית האתר באחסון.`;
  if ($("zip")) $("zip").onclick = exportZip;
  enter();
}
function enter() {
  $("gate").hidden = true; $("app").hidden = false;
  if (server) store.del("xo-draft"), S = structuredClone(HUBDATA || DATA);
  drawAll();
}
$("logout").onclick = async () => { if (dirty && !await ask("לצאת בלי לשמור את השינויים?")) return; if (onHub) keep.clear(); else try { await api("logout", {}); } catch {} dirty = false; location.reload(); };
addEventListener("beforeunload", e => { if (dirty) e.preventDefault(); });

// חלון שאלה
const ed = $("ed");
function ask(text, input) {
  return new Promise(res => {
    ed.innerHTML = `<form method="dialog"><h2 class="full">${esc(text)}</h2>${input ? `<label class="full">${esc(input)}<input id="askIn" inputmode="decimal" dir="ltr"></label>` : ""}<div class="full eacts"><button class="btn" value="ok">אישור</button><button class="lk" value="">ביטול</button></div></form>`;
    ed.onclose = () => { ed.onclose = null; res(ed.returnValue === "ok" ? (input ? $("askIn").value : true) : null); };
    ed.returnValue = ""; ed.showModal();
  });
}

// לשוניות
document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-tab]").forEach(x => x.setAttribute("aria-selected", x === b));
  document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab);
});
const reindex = () => { engine = createSearch(S.products, S.categories, S.synonyms); };
function drawAll() {
  reindex();
  $("acat").innerHTML = `<option value="">כל המחלקות</option>` + S.categories.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
  drawRows(); drawCats(); drawShop(); $("syn").value = S.synonyms.map(g => g.join(", ")).join("\n");
}

// מוצרים
function drawStats() {
  const n = f => S.products.filter(f).length;
  $("stats").innerHTML = [[S.products.length, "מוצרים"], [n(p => num(p.price)), "עם מחיר"], [n(p => !num(p.price)), "בלי מחיר"], [n(p => p.out), "אזלו"]].map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join("");
}
function current() {
  const q = $("aq").value.trim(), c = $("acat").value, f = $("aflag").value;
  const base = q ? engine.find(q).items : [...S.products].sort((a, b) => b.id - a.id > 0 && a.id <= 661 && b.id <= 661 ? a.id - b.id : b.id - a.id);
  return base.filter(p => (!c || p.cat === c) && (!f || (f === "noprice" ? !num(p.price) : f === "sale" ? num(p.price) && num(p.old) > num(p.price) : p[f])));
}
function drawRows() {
  drawStats(); const l = current();
  $("rows").innerHTML = l.slice(0, page).map(p => `<div class="r ${p.hidden ? "off" : ""}" data-id="${p.id}">${pic(p)}<div class="t"><b>${esc(p.name)}</b><small>${esc(catName(p.cat))}${p.hidden ? ", מוסתר" : ""}${p.featured ? ", בחירת החנות" : ""}</small></div>
<label class="p1">מחיר ₪<input data-f="price" inputmode="decimal" dir="ltr" value="${esc(p.price || "")}"></label><label>לפני מבצע ₪<input data-f="old" inputmode="decimal" dir="ltr" value="${esc(p.old || "")}"></label>
<label class="ck"><input type="checkbox" data-f="stock" ${p.out ? "" : "checked"}>במלאי</label><button class="lk" data-edit>עריכה</button></div>`).join("") || `<p class="hint">אין מוצרים כאלה.</p>`;
  $("amore").hidden = l.length <= page;
}
const set = (p, k, v) => { if (v === "" || v === false || v == null) delete p[k]; else p[k] = v; };
const cash = v => { const n = num(v); return n ? String(Math.round(n * 100) / 100) : ""; };
$("rows").onchange = e => {
  const p = byId(e.target.closest("[data-id]").dataset.id), f = e.target.dataset.f;
  if (f === "stock") set(p, "out", !e.target.checked); else { set(p, f, cash(e.target.value)); e.target.value = p[f] || ""; }
  touch(); drawStats();
};
$("rows").oninput = touch;
$("rows").onkeydown = e => { if (e.key === "Enter" && e.target.dataset.f === "price") { const a = [...document.querySelectorAll('[data-f="price"]')]; a[a.indexOf(e.target) + 1]?.focus(); } };
$("rows").onclick = e => { if (e.target.closest("[data-edit]")) edit(byId(e.target.closest("[data-id]").dataset.id)); };
for (const i of ["aq", "acat", "aflag"]) $(i).oninput = () => { page = 40; drawRows(); };
$("amore").onclick = () => { page += 40; drawRows(); };
$("add").onclick = () => edit(null);

// עורך מוצר
async function shrink(file) {
  let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { throw new Error("לא הצלחנו לפתוח את התמונה. נסו JPG או PNG."); }
  const s = Math.min(1, 1000 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
const ytId = v => (String(v).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || String(v).trim().match(/^([\w-]{11})$/) || [])[1] || "";
function edit(orig) {
  const p = orig ? { ...orig } : { id: Math.max(1000, ...S.products.map(x => x.id)) + 1, name: "", cat: $("acat").value || S.categories[0].id, isNew: true };
  const F = (k, l, x = "") => `<label class="${x.includes("full") ? "full" : ""}">${l}<input data-k="${k}" ${x.replace("full", "")} value="${esc(p[k] || "")}"></label>`;
  const C = (k, l, on) => `<label class="ck"><input type="checkbox" data-c="${k}" ${on ? "checked" : ""}>${l}</label>`;
  ed.innerHTML = `<form id="ef"><h2 class="full">${orig ? "עריכת מוצר" : "מוצר חדש"}</h2>
<div class="full up" id="up"><div id="prev">${orig ? pic(p) : `<p class="hint">עוד אין תמונה</p>`}</div><div><label class="btn line">בחירת תמונה<input type="file" id="file" accept="image/*" hidden></label><p class="hint">אפשר לצלם בטלפון, או לגרור תמונה לכאן.</p></div></div>
${F("name", "שם המוצר בעברית", "full required")}${F("ar", "שם בערבית", 'dir="rtl" lang="ar"')}${F("en", "שם באנגלית", 'dir="ltr" lang="en"')}<p class="hint full" style="margin:0">בלי תרגום, השם בעברית יוצג גם בשפות האחרות.</p>
<label>מחלקה<select data-k="cat">${S.categories.map(c => `<option value="${esc(c.id)}" ${c.id === p.cat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
${F("model", "יצרן ודגם")}${F("price", "מחיר ₪", 'inputmode="decimal" dir="ltr"')}${F("old", "מחיר לפני מבצע ₪", 'inputmode="decimal" dir="ltr"')}
<label class="full">תיאור בעברית<textarea data-k="desc" rows="3">${esc(p.desc || "")}</textarea></label><label>תיאור בערבית<textarea data-k="desc_ar" rows="3" lang="ar">${esc(p.desc_ar || "")}</textarea></label><label>תיאור באנגלית<textarea data-k="desc_en" rows="3" dir="ltr" lang="en">${esc(p.desc_en || "")}</textarea></label>
${F("keywords", "מילות חיפוש נוספות, עם פסיקים", "full")}
<label class="full">קישור לסרטון ביוטיוב<input id="yt" dir="ltr" value="${p.video ? "https://youtu.be/" + esc(p.video) : ""}"></label>
<div class="full checks">${C("exact", "הסרטון מראה בדיוק את המוצר הזה", p.exact)}${C("stock", "במלאי", !p.out)}${C("featured", "בחירת החנות", p.featured)}${C("isNew", "תווית חדש", p.isNew)}${C("hidden", "מוסתר מהלקוחות", p.hidden)}</div>
<p class="err full" id="eErr" role="alert"></p>
<div class="full eacts"><button class="btn">${orig ? "עדכון" : "הוספה"}</button><button type="button" class="lk" id="eNo">ביטול</button>${orig ? `<button type="button" class="lk del" id="eDel">מחיקת המוצר</button>` : ""}</div></form>`;
  let busy = null;
  const take = f => {
    if (!f) return; $("eErr").textContent = "";
    busy = (async () => {
      const c = await shrink(f);
      if (server && !onHub) {
        const b = await new Promise(r => c.toBlob(r, "image/webp", .84)), fd = new FormData(); fd.append("image", b, "p"); p.img = (await api("upload", fd)).img;
      } else p.img = c.toDataURL("image/webp", .72);
      $("prev").innerHTML = pic(p);
    })().catch(x => { $("eErr").textContent = x.message; }).finally(() => busy = null);
  };
  $("file").onchange = e => take(e.target.files[0]);
  const up = $("up");
  up.ondragover = e => { e.preventDefault(); up.classList.add("over"); }; up.ondragleave = () => up.classList.remove("over");
  up.ondrop = e => { e.preventDefault(); up.classList.remove("over"); take(e.dataTransfer.files[0]); };
  $("eNo").onclick = () => ed.close();
  if (orig) $("eDel").onclick = async () => { ed.close(); if (await ask(`למחוק את "${orig.name}"?`)) { S.products.splice(S.products.indexOf(orig), 1); touch(); reindex(); drawRows(); } };
  $("ef").onsubmit = async e => {
    e.preventDefault(); if (busy) await busy;
    const err = m => { $("eErr").textContent = m; };
    ed.querySelectorAll("[data-k]").forEach(i => set(p, i.dataset.k, i.value.trim()));
    for (const k of ["price", "old"]) set(p, k, cash(p[k]));
    if (!p.name) return err("צריך לכתוב שם למוצר.");
    if (p.old && num(p.old) <= num(p.price)) return err("המחיר לפני המבצע צריך להיות גבוה מהמחיר הנוכחי.");
    const y = $("yt").value.trim(), v = ytId(y); if (y && !v) return err("הקישור לסרטון לא נראה כמו קישור ליוטיוב.");
    if (v !== (p.video || "")) delete p.topic; set(p, "video", v);
    ed.querySelectorAll("[data-c]").forEach(i => i.dataset.c === "stock" ? set(p, "out", !i.checked) : set(p, i.dataset.c, i.checked));
    if (!p.video) delete p.exact;
    if (!orig && !p.img) return err("צריך לבחור תמונה למוצר.");
    if (orig) S.products[S.products.indexOf(orig)] = p; else S.products.unshift(p);
    ed.close(); touch(); reindex(); drawRows(); toast(orig ? "המוצר עודכן. לא לשכוח לשמור." : "המוצר נוסף. לא לשכוח לשמור.");
  };
  ed.showModal();
}

// מחירים מרוכזים
function download(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
$("csvOut").onclick = () => download("prices.csv", new Blob(["\ufeff" + [["מזהה", "שם", "דגם", "מחלקה", "מחיר", "לפני מבצע"], ...S.products.map(p => [p.id, p.name, p.model, catName(p.cat), p.price, p.old])].map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
function parseCsv(t) {
  t = t.replace(/^\ufeff/, ""); const first = t.split("\n")[0], d = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = [[""]]; let q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i], r = rows[rows.length - 1];
    if (q) { if (c === '"' && t[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else if (c === '"') q = false; else r[r.length - 1] += c; }
    else if (c === '"') q = true; else if (c === d) r.push(""); else if (c === "\n") rows.push([""]); else if (c !== "\r") r[r.length - 1] += c;
  }
  return rows;
}
$("csvIn").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  let text = await f.text(); if (text.includes("\ufffd")) text = new TextDecoder("windows-1255").decode(await f.arrayBuffer());
  const [head, ...rows] = parseCsv(text), col = n => head.findIndex(h => h.trim() === n), a = col("מזהה"), b = col("מחיר"), c = col("לפני מבצע");
  if (a < 0 || b < 0) return toast("בקובץ חסרות העמודות מזהה ומחיר. הורידו את הרשימה מכאן, מלאו אותה והעלו חזרה.");
  let n = 0;
  for (const r of rows) { const p = byId(r[a]); if (!p) continue; const was = (p.price || "") + "|" + (p.old || ""); set(p, "price", cash(r[b])); if (c >= 0) set(p, "old", cash(r[c])); if (was !== (p.price || "") + "|" + (p.old || "")) n++; }
  if (n) touch(); drawRows(); toast(n ? `${n} מחירים השתנו. לא לשכוח לשמור.` : "לא היו מחירים חדשים בקובץ.");
};
$("pct").onclick = async () => {
  const l = current().filter(p => num(p.price)); if (!l.length) return toast("אין ברשימה המסוננת מוצרים עם מחיר.");
  const v = parseFloat(await ask(`שינוי מחיר ל־${l.length} המוצרים שמוצגים עכשיו`, "אחוזים. 10 מעלה ב־10%, ‎-10 מוריד ב־10%")); if (!v || v <= -100) return;
  l.forEach(p => p.price = String(Math.max(1, Math.round(num(p.price) * (1 + v / 100))))); touch(); drawRows(); toast(`${l.length} מחירים עודכנו.`);
};

// מחלקות
function drawCats() {
  $("clist").innerHTML = S.categories.map((c, i) => `<div class="crow" data-i="${i}"><div class="c3"><input data-l="name" value="${esc(c.name)}" aria-label="שם בעברית" placeholder="עברית"><input data-l="ar" value="${esc(c.ar || "")}" aria-label="שם בערבית" placeholder="ערבית" lang="ar"><input data-l="en" value="${esc(c.en || "")}" aria-label="שם באנגלית" placeholder="אנגלית" dir="ltr" lang="en"></div><small>${S.products.filter(p => p.cat === c.id).length} מוצרים</small><button class="lk" data-m="-1" ${i ? "" : "disabled"}>למעלה</button><button class="lk" data-m="1" ${i < S.categories.length - 1 ? "" : "disabled"}>למטה</button><button class="lk del" data-del>מחיקה</button></div>`).join("");
}
const catsChanged = () => { touch(); drawAll(); };
$("clist").onchange = e => { const c = S.categories[e.target.closest("[data-i]").dataset.i]; const l = e.target.dataset.l, v = e.target.value.trim(); if (l !== "name") set(c, l, v); else if (v) c.name = v; catsChanged(); };
$("clist").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const i = +b.closest("[data-i]").dataset.i, L = S.categories;
  if (b.dataset.m) { [L[i], L[i + +b.dataset.m]] = [L[i + +b.dataset.m], L[i]]; return catsChanged(); }
  if (S.products.some(p => p.cat === L[i].id)) return toast("יש מוצרים במחלקה הזאת. קודם מעבירים אותם למחלקה אחרת.");
  if (L.length > 1) { L.splice(i, 1); catsChanged(); }
};
$("cadd").onclick = () => { S.categories.push({ id: "c" + Date.now().toString(36), name: "מחלקה חדשה", cover: 0 }); catsChanged(); $("clist").lastElementChild.querySelector("input").select(); };

// מילים דומות
$("syn").oninput = () => { S.synonyms = $("syn").value.split("\n").map(l => l.split(",").map(w => w.trim()).filter(Boolean)).filter(g => g.length > 1); touch(); };
$("syn").onchange = () => { reindex(); test(); };
const test = () => { const q = $("test").value.trim(); if (!q) return $("testOut").textContent = ""; const r = engine.find(q); $("testOut").textContent = `${r.kind === "near" ? "אין התאמה, יוצגו מוצרים מומלצים" : r.items.length + " מוצרים"}${r.fixed ? ` (תוקן ל"${r.fixed}")` : ""}: ` + r.items.slice(0, 12).map(p => p.name).join(" | "); };
$("test").oninput = test;

// פרטי החנות
const three = (k, l, w) => [[k, l + " בעברית", w], [k + "_ar", l + " בערבית", w], [k + "_en", l + " באנגלית", w]];
const FIELDS = [...three("heroTitle", "כותרת ראשית", 1), ...three("heroText", "טקסט מתחת לכותרת", 2), ...three("announce", "פס הודעה בראש האתר", 1), ...three("hours", "שעות פתיחה", 1), ...three("area", "כתובת", 1), ["phone", "טלפון"], ["whatsapp", "מספר וואטסאפ, למשל 972501234567"], ["email", "אימייל"], ["mapQuery", "מה להציג במפה"], ["instagram", "קישור לאינסטגרם"], ["facebook", "קישור לפייסבוק"]];
function drawShop() {
  $("sform").innerHTML = FIELDS.map(([k, l, w]) => `<label class="${w ? "full" : ""}">${l}${w === 2 ? `<textarea data-s="${k}" rows="2" dir="${k.endsWith("_en") ? "ltr" : "rtl"}">${esc(S.store[k])}</textarea>` : `<input data-s="${k}" dir="${/_en$|phone|whatsapp|email|insta|face/.test(k) ? "ltr" : "rtl"}" value="${esc(S.store[k])}">`}</label>`).join("");
}
$("sform").oninput = e => { S.store[e.target.dataset.s] = e.target.value; touch(); };
$("pw").onsubmit = async e => { e.preventDefault(); try { const r = await api("password", { old: $("pwOld").value, password: $("pwNew").value }); token = r.token; e.target.reset(); toast("הסיסמה הוחלפה."); } catch (x) { toast(x.message); } };

// שמירה
const base = () => structuredClone(HUBDATA || (server ? DATA : STATE)); let saved = null;
$("undo").onclick = async () => { if (!await ask("לבטל את כל השינויים מאז השמירה האחרונה?")) return; S = saved ? structuredClone(saved) : base(); dirty = false; $("savebar").hidden = true; drawAll(); };
$("save").onclick = async () => {
  const b = $("save"); b.disabled = true;
  try {
    if (onHub && server) { S = await gh.save(S, rev, serialize); rev = S.rev; reindex(); drawRows(); toast("נשמר. האתר מתעדכן תוך דקה או שתיים."); }
    else if (server) { rev = (await api("save", { rev, data: S })).rev; toast("נשמר. האתר מעודכן."); }
    else if (store.set("xo-draft", { base: DATA.rev, data: S })) toast("הטיוטה נשמרה בדפדפן הזה."); else throw new Error("אין מקום לעוד תמונות בטיוטה. הורידו את קובצי העדכון והעלו אותם לאתר.");
    saved = structuredClone(S); dirty = false; $("savebar").hidden = true;
  } catch (x) { toast(x.message); if (x.code === 401 && onHub) { keep.clear(); $("gate").hidden = false; $("gErr").textContent = "הקוד כבר לא תקף. הדביקו קוד חדש, השינויים נשארו כאן."; } else if (x.code === 401) { $("gate").hidden = false; $("gErr").textContent = "ההתחברות פגה. התחברו שוב, השינויים נשארו כאן."; const f = $("login").onsubmit; $("login").onsubmit = async e => { e.preventDefault(); try { token = (await api("login", { password: $("pass").value })).token; $("pass").value = ""; $("gate").hidden = true; $("login").onsubmit = f; toast("אפשר לשמור עכשיו."); } catch (y) { $("gErr").textContent = y.message; } }; } }
  b.disabled = false;
};

const serialize = D => {
  const line = v => JSON.stringify(v).replace(/</g, "\\u003c"), many = ["categories", "more", "synonyms", "products"];
  return "// נתוני האתר. עורכים דרך admin.html, לא ידנית.\nconst DATA = {\n" + ["rev", "store", "categories", "more", "board", "synonyms", "products"].map(k => `"${k}": ` + (many.includes(k) ? "[\n" + D[k].map(line).join(",\n") + "\n]" : line(D[k]))).join(",\n") + "\n};\n";
};

// ייצוא לאחסון בלי PHP: קובץ zip עם js/data.js והתמונות החדשות
async function exportZip() {
  const D = structuredClone(S), files = []; D.rev = DATA.rev + 1;
  for (const p of D.products) if (p.img?.startsWith("data:")) { const n = `u${p.id}-${Date.now().toString(36)}.webp`; files.push(["images/products/" + n, new Uint8Array(await (await fetch(p.img)).arrayBuffer())]); p.img = n; }
  const js = serialize(D);
  files.unshift(["js/data.js", new TextEncoder().encode(js)]);
  const T = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const out = [], dir = []; let at = 0;
  for (const [name, b] of files) {
    let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; c = ~c >>> 0;
    const n = new TextEncoder().encode(name), h = new DataView(new ArrayBuffer(26)); [[0, 20], [2, 0x800], [4, 0], [6, 0], [8, 0x5a21]].forEach(([o, v]) => h.setUint16(o, v, true)); h.setUint32(10, c, true); h.setUint32(14, b.length, true); h.setUint32(18, b.length, true); h.setUint16(22, n.length, true);
    const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); new Uint8Array(e.buffer).set(new Uint8Array(h.buffer), 6); e.setUint32(42, at, true);
    out.push(new Uint8Array([80, 75, 3, 4]), h, n, b); dir.push(e, n); at += 30 + n.length + b.length;
  }
  const len = dir.reduce((s, x) => s + x.byteLength, 0), z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, len, true); z.setUint32(16, at, true);
  download("xo-update.zip", new Blob([...out, ...dir, z], { type: "application/zip" }));
}
}
