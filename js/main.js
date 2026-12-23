const nav = document.querySelector("nav"), btn = document.querySelector(".menu-btn");
btn.addEventListener("click", () => btn.setAttribute("aria-expanded", nav.classList.toggle("open")));

document.querySelectorAll("[data-cfg]").forEach(el => {
  const key = el.dataset.cfg, value = STORE[key];
  if (!value) { if (el.tagName === "A") el.textContent = ""; return; }
  if (key === "phone") { el.href = "tel:" + value; el.textContent = "📞 " + value; }
  else if (key === "email") { el.href = "mailto:" + value; el.textContent = "✉️ " + value; }
  else if (key === "area") el.textContent = "📍 " + value;
  else { el.href = value; el.target = "_blank"; el.rel = "noopener"; }
});

const waUrl = text => "https://wa.me/" + STORE.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
if (STORE.whatsapp) document.querySelectorAll(".wa").forEach(a => {
  a.href = waUrl(a.dataset.text); a.target = "_blank"; a.rel = "noopener";
});

const map = document.getElementById("map");
if (map) map.src = "https://maps.google.com/maps?output=embed&q=" + encodeURIComponent(STORE.mapQuery);

const cat = new URLSearchParams(location.search).get("cat");
const order = document.querySelector("textarea[name=order]");
if (cat && order) order.value = "אשמח להזמין ממחלקת " + cat + ": ";

document.querySelectorAll("form.send").forEach(form => form.addEventListener("submit", e => {
  e.preventDefault();
  const d = new FormData(form);
  const text = "הזמנה חדשה מהאתר\nשם: " + d.get("name") + "\nאימייל: " + d.get("email") +
    "\nטלפון: " + d.get("phone") + "\nהזמנה: " + d.get("order");
  form.querySelector(".msg").textContent = "וואטסאפ נפתח, לחצו שם על שליחה כדי להשלים את ההזמנה.";
  window.open(waUrl(text), "_blank", "noopener");
}));
