{
const STORE = STATE.store, CATEGORIES = STATE.categories;
const PRODUCTS = STATE.products.filter(p => !p.hidden);
const byId = new Map(PRODUCTS.map(p => [p.id, p]));
const engine = createSearch(PRODUCTS, CATEGORIES, STATE.synonyms);
const waUrl = t => "https://wa.me/" + STORE.whatsapp + (t ? "?text=" + encodeURIComponent(t) : "");
const price = p => !num(p.price) ? `<span class="price ask">${t("ask")}</span>` : `<span class="price">${nis(num(p.price))}${num(p.old) > num(p.price) ? ` <s>${nis(num(p.old))}</s>` : ""}</span>`;
const sale = p => num(p.price) && num(p.old) > num(p.price);

// טקסטים קבועים ופרטי החנות, לפי השפה
const place = encodeURIComponent(STORE.mapQuery || STORE.area);
if (typeof SPRITES !== "undefined") $("map").remove();
if (IS_DRAFT) document.body.insertAdjacentHTML("afterbegin", `<p class="draft" data-t="draft"></p>`);
$("langs").innerHTML = Object.entries(LANGS).map(([k, l]) => `<button type="button" data-lang="${k}" lang="${k}">${l.label}</button>`).join("");
function applyText() {
  document.documentElement.lang = LANG; document.documentElement.dir = LANGS[LANG].dir;
  document.querySelector("meta[name=description]").content = t("desc");
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  for (const a of ["placeholder", "aria-label", "title"]) document.querySelectorAll(`[data-t-${a}]`).forEach(el => el.setAttribute(a, t(el.getAttribute("data-t-" + a))));
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  $("heroTitle").textContent = textOf(STORE, "heroTitle"); $("heroText").textContent = textOf(STORE, "heroText");
  $("announce").textContent = textOf(STORE, "announce"); $("announce").hidden = !textOf(STORE, "announce");
  document.querySelectorAll("[data-cfg]").forEach(el => {
    const k = el.dataset.cfg, v = textOf(STORE, k);
    if (!v) { el.textContent = ""; return; }
    if (k === "phone") { el.href = "tel:" + v; el.textContent = v; }
    else if (k === "email") { el.href = "mailto:" + v; el.textContent = v; }
    else if (k === "area" || k === "hours") el.textContent = v;
    else if (/^https?:/.test(v)) { el.href = v; el.target = "_blank"; el.rel = "noopener"; }
  });
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = waUrl(t(a.dataset.wa)); a.target = "_blank"; a.rel = "noopener"; });
  $("maplink").href = "https://www.google.com/maps/search/?api=1&hl=" + LANG + "&query=" + place;
  if ($("map")) $("map").src = `https://maps.google.com/maps?output=embed&hl=${LANG}&q=${place}`;
}

const nav = $("nav"), menu = $("menu");
menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
nav.onclick = () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", false); };

// סרטון הפתיחה
const film = $("film"), fb = $("filmBtn");
const filmState = () => { fb.classList.toggle("paused", film.paused); fb.setAttribute("aria-label", t(film.paused ? "play" : "pause")); };
film.onplay = film.onpause = filmState;
fb.onclick = () => film.paused ? film.play().catch(() => {}) : film.pause();
if (matchMedia("(prefers-reduced-motion:reduce)").matches) { film.autoplay = false; film.pause(); } else film.play().catch(() => {});
// הכתוביות מוצגות מעל הסרטון, כך שסרטון אחד מתאים לכל השפות
const CAPS = [[.35, 2.9, "cap1"], [3.2, 5.9, "cap2"], [6.7, 9.8, "cap3"], [10.4, 13.6, "cap4"]], capEl = $("cap"); let capOn = "";
const caption = () => {
  const c = film.currentTime, k = (CAPS.find(x => c >= x[0] && c < x[1]) || (film.paused && c < .35 ? CAPS[2] : []))[2] || "";
  if (k + LANG === capOn) return; capOn = k + LANG;
  capEl.classList.toggle("on", !!k); if (k) capEl.textContent = t(k);
};
setInterval(caption, 100);

// מחלקות
const count = c => PRODUCTS.filter(p => p.cat === c).length;
const cover = c => byId.get(c.cover) || PRODUCTS.find(p => p.cat === c.id);
const cats = CATEGORIES.filter(c => count(c.id));
function drawDepts() {
  $("tiles").innerHTML = cats.map(c => `<button class="tile" type="button" data-cat="${esc(c.id)}">${pic(cover(c), "cover")}<b>${esc(nameOf(c))}</b><small>${tn("products", count(c.id))}</small></button>`).join("");
  $("also").innerHTML = STATE.more.map(d => `<li><a href="${esc(waUrl(t("askAbout") + " " + nameOf(d)))}" target="_blank" rel="noopener"><img src="images/${esc(d.icon)}" alt="">${esc(nameOf(d))}</a></li>`).join("");
}

// רשימה
const cart = store.get("xo-cart", {});
for (const id in cart) if (!byId.has(+id)) delete cart[id];
const addBtn = p => p.out ? `<span class="gone">${t("out")}</span>` : `<button type="button" class="add ${cart[p.id] ? "in" : ""}" data-add="${p.id}" aria-label="${t(cart[p.id] ? "delL" : "addL")}: ${esc(nameOf(p))}">${t(cart[p.id] ? "inList" : "add")}</button>`;
const card = p => `<article class="card ${p.out ? "out" : ""}"><button type="button" class="see" data-see="${p.id}" aria-label="${t("details")}: ${esc(nameOf(p))}">${pic(p)}${sale(p) ? `<span class="tag">${t("sale")}</span>` : p.isNew ? `<span class="tag new">${t("isNew")}</span>` : ""}${p.video ? `<span class="vid ${p.exact ? "ex" : ""}">${t(p.exact ? "videoOwn" : "video")}</span>` : ""}</button>
<h3>${esc(nameOf(p))}</h3>${modelOf(p) ? `<p class="mod"><bdi>${esc(modelOf(p))}</bdi></p>` : ""}<div class="foot">${price(p)}${addBtn(p)}</div></article>`;

// בחירת החנות
const picks = PRODUCTS.filter(p => p.featured && !p.out);
if (!picks.length) $("picks").remove();
const drawPicks = () => { if ($("rail")) $("rail").innerHTML = picks.map(card).join(""); };

// קטלוג וחיפוש
const PAGE = 24;
let cat = "", shown = PAGE, query = "";
const catBy = Object.fromEntries(CATEGORIES.map(c => [c.id, c])), catOf = id => catBy[id] ? nameOf(catBy[id]) : "";
$("fSaleL").hidden = !PRODUCTS.some(sale); $("fStockL").hidden = !PRODUCTS.some(p => p.out);
const filters = p => (!$("fVideo").checked || p.exact) && (!$("fSale").checked || sale(p)) && (!$("fStock").checked || !p.out);
const link = w => `<button type="button" data-word="${esc(w)}">${esc(w)}</button>`;

function draw() {
  const r = engine.find(query, LANG), pool = r.items.filter(filters);
  let inCat = cat ? pool.filter(p => p.cat === cat) : pool, note = "";
  if (cat && query && !inCat.length && pool.length) { note = tn("otherDept", catOf(cat)); inCat = pool; }
  let list = [...inCat];
  const s = $("sort").value, p1 = p => num(p.price);
  if (s === "name") list.sort((a, b) => nameOf(a).localeCompare(nameOf(b), LANG));
  if (s === "low") list.sort((a, b) => (p1(a) || 1e9) - (p1(b) || 1e9));
  if (s === "high") list.sort((a, b) => p1(b) - p1(a));
  if (s === "new") list.sort((a, b) => b.id - a.id);
  if (!s) list.sort((a, b) => !!a.out - !!b.out);
  $("ctitle").textContent = query ? `${t("results")} "${query}"` : cat ? catOf(cat) : t("catalog");
  const own = query && STATE.more.find(d => engine.norm(query).split(" ").some(w => w.length > 2 && engine.norm([d.name, d.en, d.ar].join(" ")).split(" ").includes(w)));
  $("found").innerHTML = (r.fixed ? `${t("fixed")} <b>${esc(r.fixed)}</b>. ` : "") + esc(note) +
    (!list.length ? t("noFilter") :
    r.kind === "near" ? t("near") :
    r.kind === "partial" ? tn("partial", list.length) :
    tn("products", list.length)) +
    (query && (r.kind === "near" || own) ? ` <a href="${esc(waUrl(t("looking") + ": " + query))}" target="_blank" rel="noopener">${own ? esc(tn("inStore", nameOf(own))) : t("askUs")}</a>` : "");
  $("similar").innerHTML = r.similar.length ? `<b>${t("words")}</b>` + r.similar.map(w => link(w)).join("") : ""; $("similar").hidden = !r.similar.length;
  const n = {}; pool.forEach(p => n[p.cat] = (n[p.cat] || 0) + 1);
  $("chips").innerHTML = [{ id: "", name: t("allDepts") }, ...cats].filter(c => !c.id || n[c.id] || c.id === cat).map(c => `<button type="button" data-cat="${esc(c.id)}" aria-pressed="${c.id === cat}">${esc(nameOf(c))} <small>${c.id ? n[c.id] || 0 : pool.length}</small></button>`).join("");
  $("grid").innerHTML = list.slice(0, shown).map(card).join("");
  $("more").hidden = list.length <= shown;
}
const toCatalog = () => $("catalog").scrollIntoView();
function setCat(c, reset) { if (reset) { query = ""; $("q").value = ""; } cat = c; shown = PAGE; draw(); }
function search(q, go = true) {
  query = q.trim(); cat = ""; shown = PAGE; if (query) $("sort").value = ""; draw(); closeSug();
  if (go) { $("q").value = q; $("q").blur(); toCatalog(); }
}
for (const id of ["sort", "fVideo", "fSale", "fStock"]) $(id).onchange = () => { shown = PAGE; draw(); };
$("more").onclick = () => { shown += PAGE; draw(); };

// הצעות בזמן הקלדה
const sug = $("sug"), qi = $("q"); let at = -1, timer;
const closeSug = () => { sug.hidden = true; at = -1; qi.setAttribute("aria-expanded", false); };
function openSug() {
  const v = qi.value.trim();
  if (!v) {
    sug.innerHTML = `<p>${t("popular")}</p><div class="words2">${POPULAR[LANG].map(link).join("")}</div>`;
  } else {
    const s = engine.suggest(v, LANG), r = engine.find(v, LANG), top = r.items.slice(0, 5);
    sug.innerHTML = (s.terms.length || r.similar.length ? `<div class="words2">${[...new Set([...s.terms, ...r.similar])].slice(0, 5).map(link).join("")}</div>` : "") +
      s.cats.map(c => `<button type="button" class="line1" data-cat="${esc(c.id)}">${t("dept")}: <b>${esc(nameOf(c))}</b></button>`).join("") +
      (r.fixed ? `<p>${t("fixed")} <b>${esc(r.fixed)}</b></p>` : r.kind === "near" ? `<p>${t("maybe")}</p>` : "") +
      top.map(p => `<button type="button" class="line1" data-see="${p.id}">${pic(p)}<span><b>${esc(nameOf(p))}</b><small>${esc(catOf(p.cat))}</small></span></button>`).join("") +
      (r.kind !== "near" ? `<button type="submit" class="all">${tn("allResults", r.items.length)}</button>` : "");
  }
  sug.hidden = false; at = -1; qi.setAttribute("aria-expanded", true);
}
qi.oninput = () => { clearTimeout(timer); timer = setTimeout(openSug, 90); if (!qi.value) { query = ""; draw(); } };
qi.onfocus = openSug;
qi.onkeydown = e => {
  if (e.key === "Escape") return closeSug();
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || sug.hidden) return;
  e.preventDefault(); const b = [...sug.querySelectorAll("button")]; b[0] && b[(at = (at + (e.key === "ArrowDown" ? 1 : -1) + b.length) % b.length)].focus();
};
sug.onkeydown = e => {
  const b = [...sug.querySelectorAll("button")], i = b.indexOf(document.activeElement);
  if (e.key === "Escape") { qi.focus(); closeSug(); }
  if (e.key === "ArrowDown") { e.preventDefault(); b[(i + 1) % b.length].focus(); }
  if (e.key === "ArrowUp") { e.preventDefault(); i ? b[i - 1].focus() : qi.focus(); }
};
$("search").onsubmit = e => { e.preventDefault(); clearTimeout(timer); search(qi.value); };
document.addEventListener("pointerdown", e => { if (!e.target.closest("#search")) closeSug(); });

// חלון מוצר
// בהודעות לחנות מופיע גם השם בעברית, כדי שיהיה קל למצוא את המוצר
const both = p => `${nameOf(p)}${nameOf(p) !== p.name ? ` / ${p.name}` : ""} (${t("item")} ${p.ref || p.id})`;
const dlg = $("dlg"); let openP = null;
function see(p) {
  openP = p;
  const video = /^[\w-]{11}$/.test(p.video || "") ? `<a class="watch" href="https://www.youtube.com/watch?v=${p.video}" target="_blank" rel="noopener"><span>${t("watch")}<small>${p.exact ? t("thisProduct") : t("likeProduct") + (p.topic && LANG === "he" ? ": " + esc(p.topic) : "")}</small></span></a>` :
    /^https?:/.test(p.page || "") ? `<a class="watch pg" href="${esc(p.page)}" target="_blank" rel="noopener"><span>${t("maker")}</span></a>` : "";
  dlg.innerHTML = `<button class="shut" type="button" aria-label="${t("close")}"><i class="x"></i></button><div class="sheet"><div class="big">${pic(p)}</div><div class="info"><h2 id="dname">${esc(nameOf(p))}</h2>${modelOf(p) ? `<p class="mod"><bdi>${esc(modelOf(p))}</bdi></p>` : ""}${textOf(p, "desc") ? `<p class="desc" dir="auto">${esc(textOf(p, "desc"))}</p>` : ""}<p>${esc(catOf(p.cat))}${LANG === "ar" ? "،" : ","} ${t("item")} <bdi>${esc(p.ref || p.id)}</bdi></p>${price(p)}${video}
${p.out ? `<p class="gone">${t("out")}</p>` : `<button type="button" class="btn" data-add="${p.id}">${t(cart[p.id] ? "delL" : "addL")}</button>`}
<a class="btn line" href="${esc(waUrl(`${t("askAbout")}: ${both(p)}`))}" target="_blank" rel="noopener">${t("askWa")}</a></div></div>
<div class="like"><h3>${t("similar")}</h3><div class="mini">${engine.like(p).map(x => `<button type="button" data-see="${x.id}">${pic(x)}<b>${esc(nameOf(x))}</b></button>`).join("")}</div></div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
dlg.onclick = e => { if (e.target === dlg || e.target.closest(".shut")) dlg.close(); };

let atOrder = false;
const float = () => { document.querySelector(".float").hidden = atOrder || !Object.keys(cart).length; };
const seen = new IntersectionObserver(e => { atOrder = e[0].isIntersecting; float(); });
seen.observe($("order"));
const total = () => Object.keys(cart).reduce((s, i) => s + num(byId.get(+i).price) * cart[i], 0);
const open = () => Object.keys(cart).filter(i => !num(byId.get(+i).price)).length;
function drawCart() {
  const ids = Object.keys(cart), n = ids.reduce((s, i) => s + cart[i], 0);
  document.querySelectorAll(".count").forEach(b => b.textContent = n);
  float();
  $("list").innerHTML = ids.map(i => { const p = byId.get(+i); return `<div class="row">${pic(p)}<div><b>${esc(nameOf(p))}</b><small>${num(p.price) ? nis(num(p.price)) : t("ask")}</small></div><div class="qty"><button type="button" data-step="1" data-id="${i}" aria-label="${t("one")}">+</button><span>${cart[i]}</span><button type="button" data-step="-1" data-id="${i}" aria-label="${t("less")}">−</button></div></div>`; }).join("") +
    (total() ? `<p class="sum"><b>${t("total")} ${nis(total())}</b>${open() ? tn("unpriced", open()) : ""}</p>` : "") ||
    `<p>${t("empty")}</p>`;
  store.set("xo-cart", cart);
}
document.addEventListener("click", e => {
  const el = e.target.closest("[data-add],[data-see],[data-cat],[data-step],[data-open-order],[data-word],[data-lang]");
  if (!el) return;
  const d = el.dataset;
  if (d.lang) return setLang(d.lang);
  if (d.add) {
    const id = +d.add;
    cart[id] ? delete cart[id] : cart[id] = 1;
    drawCart();
    document.querySelectorAll(`.add[data-add="${id}"]`).forEach(b => b.outerHTML = addBtn(byId.get(id)));
    if (dlg.open) el.textContent = t(cart[id] ? "delL" : "addL");
  } else if (d.see) { closeSug(); see(byId.get(+d.see)); }
  else if (d.word) search(d.word);
  else if (d.step) {
    const id = d.id; cart[id] += +d.step;
    if (cart[id] < 1) delete cart[id];
    drawCart(); draw();
  } else if ("openOrder" in d) $("order").scrollIntoView();
  else if ("cat" in d) { const out = !el.closest("#chips"); setCat(d.cat, out); closeSug(); if (out) toCatalog(); }
});

const saved = store.get("xo-form", {});
for (const k of ["name", "phone", "note"]) { $(k).value = saved[k] || ""; $(k).oninput = () => { saved[k] = $(k).value; store.set("xo-form", saved); }; }
$("form").onsubmit = e => {
  e.preventDefault();
  const items = Object.keys(cart).map(i => { const p = byId.get(+i); return `• ${both(p)} × ${cart[i]}${num(p.price) ? " = " + nis(num(p.price) * cart[i]) : ""}`; });
  const note = $("note").value.trim();
  if (!items.length && !note) { $("msg").textContent = t("needItem"); return; }
  const a = document.createElement("a");
  a.href = waUrl([t("newOrder"), t("name") + ": " + $("name").value, t("phone") + ": " + $("phone").value, items.length ? "\n" + items.join("\n") : "", total() ? t("total") + ": " + nis(total()) + (open() ? tn("unpriced", open()) : "") : "", note ? "\n" + t("note") + ": " + note : ""].filter(Boolean).join("\n"));
  a.target = "_blank"; a.rel = "noopener"; a.textContent = t("openWa");
  $("msg").replaceChildren(t("ready1"), a, t("ready2"));
  a.click();
};

// איקס עיגול
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let marks, over;
const BOARD = [...STATE.board.filter(i => byId.has(i)), ...PRODUCTS.map(p => p.id)].slice(0, 9);
const cells = () => [...$("board").children];
const line = m => LINES.find(l => l.every(i => marks[i] === m));
function mark(i, m) { marks[i] = m; const c = cells()[i]; c.dataset.m = m; c.insertAdjacentHTML("beforeend", `<i class="${m}"></i>`); }
function end(text, l) { over = true; l?.forEach(i => cells()[i].classList.add("win")); $("say").textContent = text; }
function start() {
  marks = Array(9).fill(""); over = false;
  $("board").innerHTML = BOARD.map((id, i) => `<button type="button" class="cell" data-i="${i}" aria-label="${t("cell")} ${i + 1}">${pic(byId.get(id), "cover")}</button>`).join("");
  $("say").textContent = t("xoStart");
}
$("board").onclick = e => {
  const c = e.target.closest(".cell"); if (!c || over || marks[c.dataset.i]) return;
  mark(+c.dataset.i, "x");
  let l = line("x"); if (l) return end(t("xoWin"), l);
  const free = marks.flatMap((m, i) => m ? [] : i); if (!free.length) return end(t("xoTie"));
  const wins = m => free.find(i => { marks[i] = m; const r = line(m); marks[i] = ""; return r; });
  const pickOne = wins("o") ?? (Math.random() < .75 ? wins("x") : undefined) ?? (marks[4] ? free[Math.floor(Math.random() * free.length)] : 4);
  mark(pickOne, "o"); l = line("o"); if (l) return end(t("xoLose"), l);
  if (marks.every(Boolean)) end(t("xoTie"));
};
$("again").onclick = start;

function setLang(l) {
  LANG = l; try { localStorage.setItem("xo-lang", l); } catch {}
  menu.setAttribute("aria-expanded", false); nav.classList.remove("open");
  drawPage();
}
function drawPage() {
  applyText(); filmState(); caption(); drawDepts(); drawPicks(); start(); drawCart(); draw(); $("msg").textContent = "";
  if (dlg.open) see(openP); if (!sug.hidden) openSug();
}
drawPage();
}
