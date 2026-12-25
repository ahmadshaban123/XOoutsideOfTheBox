// משותף לאתר ולאזור הניהול
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
// טיוטה: שינויים שנשמרו רק בדפדפן הזה, כשאין שרת שיכול לשמור
const DRAFT = store.get("xo-draft", null);
const STATE = DRAFT && DRAFT.base === DATA.rev ? DRAFT.data : structuredClone(DATA);
const IS_DRAFT = STATE !== DATA && !!DRAFT && DRAFT.base === DATA.rev;

const label = p => typeof nameOf === "function" ? nameOf(p) : p.name;
const LOCALIMG = {}; // תמונות שהועלו עכשיו ועוד לא עלו לאתר
const imgSrc = p => p.img ? LOCALIMG[p.img] || (p.img.startsWith("data:") ? p.img : "images/products/" + p.img) : `images/products/${p.id}.webp`;
const pic = (p, cls = "") => {
  if (typeof SPRITES !== "undefined" && !p.img && p.id <= 661) {
    const i = p.id - 1, k = i % 36;
    return `<span class="pic ${cls}"><span class="sp" role="img" aria-label="${esc(label(p))}" style="background-image:url(images/sheet-${Math.floor(i / 36)}.webp);background-position:${(k % 6) * 20}% ${Math.floor(k / 6) * 20}%"></span></span>`;
  }
  return `<span class="pic ${cls}"><img src="${esc(imgSrc(p))}" alt="${esc(label(p))}" loading="lazy" decoding="async"></span>`;
};
const num = v => { const n = parseFloat(String(v ?? "").replace(/[^\d.]/g, "")); return n > 0 ? n : 0; };
const nis = n => "₪" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
