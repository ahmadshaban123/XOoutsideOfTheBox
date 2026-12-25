// שמירה ישירה למאגר GitHub, לאתר שמתארח ב־GitHub Pages.
// הקוד האישי (token) נשמר רק בדפדפן של המנהל ונשלח רק ל־api.github.com. לא כותבים אותו באף קובץ.
const REPO = { owner: "ahmadshaban123", name: "XOoutsideOfTheBox", branch: "main" };
const gh = {
  token: "",
  async call(path, opt = {}) {
    let r;
    try {
      r = await fetch(`https://api.github.com/repos/${REPO.owner}/${REPO.name}${path}`, { method: opt.method || "GET", cache: "no-store", headers: { Accept: opt.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json", Authorization: "Bearer " + this.token, "X-GitHub-Api-Version": "2022-11-28" }, body: opt.body && JSON.stringify(opt.body) });
    } catch { throw new Error("אין חיבור ל־GitHub. בדקו את האינטרנט ונסו שוב."); }
    if (r.ok) return opt.raw ? r.text() : r.json();
    const e = new Error({ 401: "הקוד לא נכון או שפג תוקפו.", 403: "לקוד אין הרשאת כתיבה למאגר. צריך Contents: Read and write.", 404: "הקוד לא מאפשר גישה למאגר הזה.", 409: "האתר עודכן ממקום אחר. רעננו את העמוד ונסו שוב.", 422: "האתר עודכן ממקום אחר. רעננו את העמוד ונסו שוב." }[r.status] || `GitHub החזיר שגיאה ${r.status}. נסו שוב.`);
    e.code = r.status; throw e;
  },
  parse(js) { return JSON.parse(js.slice(js.indexOf("const DATA = ") + 13).trim().replace(/;$/, "")); },
  async load() { return this.parse(await this.call(`/contents/js/data.js?ref=${REPO.branch}`, { raw: true })); },
  async login(token) {
    this.token = token.trim();
    if (!/^[\w-]{20,255}$/.test(this.token)) throw new Error("זה לא נראה כמו קוד של GitHub. הוא מתחיל ב־github_pat_");
    const r = await this.call("");
    if (!r.permissions?.push) throw new Error("לקוד אין הרשאת כתיבה למאגר. צריך Contents: Read and write.");
    return this.load();
  },
  // commit אחד לכל שמירה: הנתונים וכל התמונות החדשות יחד
  async save(data, rev, serialize) {
    const ref = `/git/ref/heads/${REPO.branch}`, head = (await this.call(ref)).object.sha;
    const now = this.parse(await this.call(`/contents/js/data.js?ref=${head}`, { raw: true }));
    if (now.rev !== rev) { const e = new Error("האתר עודכן ממקום אחר. רעננו את העמוד ונסו שוב."); e.code = 409; throw e; }
    const D = structuredClone(data), tree = [], shown = {}; D.rev = rev + 1;
    for (const p of D.products) if (p.img?.startsWith("data:")) {
      const n = `u${p.id}-${Date.now().toString(36)}.${/^data:image\/png/.test(p.img) ? "png" : "webp"}`;
      const blob = await this.call("/git/blobs", { method: "POST", body: { content: p.img.split(",")[1], encoding: "base64" } });
      tree.push({ path: "images/products/" + n, mode: "100644", type: "blob", sha: blob.sha }); shown[n] = p.img; p.img = n;
    }
    tree.push({ path: "js/data.js", mode: "100644", type: "blob", content: serialize(D) });
    const base = (await this.call("/git/commits/" + head)).tree.sha;
    const t = await this.call("/git/trees", { method: "POST", body: { base_tree: base, tree } });
    const c = await this.call("/git/commits", { method: "POST", body: { message: "עדכון החנות מאזור הניהול", tree: t.sha, parents: [head] } });
    await this.call(`/git/refs/heads/${REPO.branch}`, { method: "PATCH", body: { sha: c.sha, force: false } });
    Object.assign(LOCALIMG, shown);
    return D;
  }
};
