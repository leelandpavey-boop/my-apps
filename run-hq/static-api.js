// Web copy (GitHub Pages) only: answers the pages' /api/... requests from the JSON snapshots in data/,
// built on the Mac by tools/publish/build.mjs. Saves (piano ticks, medley order, race-day labels) stay on this device.
(() => {
  window.HQ_STATIC = true;
  const realFetch = window.fetch.bind(window);
  const base = new URL("./", document.currentScript.src);
  const files = new Map();
  const load = (name) => {
    if (!files.has(name)) files.set(name, realFetch(new URL(`data/${name}.json`, base), { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null)).catch(() => null));
    return files.get(name);
  };
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  const cutoff = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const clampDays = (v, def, lo, hi) => Math.min(Math.max(parseInt(v) || def, lo), hi);
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const readOnly = () => reply({ error: "This web copy is read-only. Add or change this on your Mac's dashboard; it shows here after the next upload." }, 403);

  async function answer(u, method, init) {
    const q = u.searchParams;
    switch (u.pathname.split("/api/")[1]) {
      case "history": return reply(await load("history"));
      case "runs": {
        const days = clampDays(q.get("days"), 84, 7, 730), from = cutoff(days);
        const h = await load("history");
        return reply({ days, runs: (h?.runs ?? []).filter((r) => r.start.slice(0, 10) >= from) });
      }
      case "whoop": {
        const w = await load("whoop");
        if (!w?.connected) return reply(w ?? { connected: false, days: [] });
        const from = cutoff(clampDays(q.get("days"), 365, 7, 730));
        return reply({ ...w, days: w.days.filter((d) => d.date >= from) });
      }
      case "hrcompare": {
        const days = clampDays(q.get("days"), 90, 14, 365);
        const pick = days <= 90 ? 90 : days <= 182 ? 182 : 365;
        return reply((await load(`hrcompare-${pick}`)) ?? { connected: false });
      }
      case "splits": case "dynamics": {
        const all = (await load(u.pathname.endsWith("splits") ? "splits" : "dynamics")) ?? {};
        const ids = (q.get("ids") || "").split(",").filter(Boolean);
        return reply({ runs: ids.map((id) => all[id] ?? { id, error: "Not in the web copy" }) });
      }
      case "run-deep": {
        const all = (await load("run-deep")) ?? {};
        const id = q.get("id") ?? "";
        return reply(all[id] ?? { id, splits: null, splitsError: "Not in the web copy", pwhr: null });
      }
      case "pwhr": return reply((await load("pwhr")) ?? { runs: [] });
      case "hr-builds": { const b = await load("hr-builds"); return b ? reply(b) : reply({ error: "Not in the web copy yet" }, 404); }
      case "race-review": return reply((await load("race-review")) ?? { races: [] });
      case "plan": return reply(await load("plan"));
      case "strength": return reply((await load("strength")) ?? { activities: [] });
      case "body": return method === "GET" ? reply(await load("body")) : readOnly();
      case "piano-progress": {
        if (method === "GET") return reply(store.get("piano-progress") ?? (await load("piano-progress")) ?? { items: {}, log: [] });
        const saved = { ...JSON.parse(init?.body || "{}"), updated: new Date().toISOString() };
        store.set("piano-progress", saved);
        return reply(saved);
      }
      case "racer-labels": {
        const clean = {};
        for (const [k, v] of Object.entries(JSON.parse(init?.body || "{}"))) {
          const label = String(v ?? "").trim().toUpperCase().slice(0, 16);
          if (/^\d{1,2}$/.test(k) && label) clean[k] = label;
        }
        store.set("racer-labels", clean);
        return reply(clean);
      }
    }
    return reply({ error: "Not in the web copy" }, 404);
  }

  window.fetch = (input, init) => {
    const u = new URL(typeof input === "string" ? input : input.url, location.href);
    if (u.origin !== location.origin || !u.pathname.includes("/api/")) return realFetch(input, init);
    const method = (init?.method ?? (typeof input === "string" ? "GET" : input.method) ?? "GET").toUpperCase();
    return answer(u, method, init);
  };

  // a small tag saying how fresh the data is, which also leads back to the My apps home page
  load("meta").then((m) => {
    if (!m?.built) return;
    const show = () => {
      const t = new Date(m.built);
      const mins = Math.round((Date.now() - t) / 60000);
      const ago = mins < 60 ? `${mins} min ago` : mins < 48 * 60 ? `${Math.round(mins / 60)} h ago` : t.toLocaleDateString(undefined, { day: "numeric", month: "short" });
      const tag = document.createElement("a");
      tag.href = "../"; // the My apps home page
      tag.className = "hq-webcopy";
      tag.textContent = `← My apps · data from ${ago}`;
      tag.title = `Uploaded from the Mac at ${t.toLocaleString()}`;
      tag.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9999;font:600 11px/1.2 system-ui,sans-serif;letter-spacing:.02em;padding:4px 8px;border-radius:6px;background:rgba(14,27,51,.85);color:#fff;text-decoration:none;opacity:.85";
      document.body.append(tag);
    };
    document.body ? show() : addEventListener("DOMContentLoaded", show);
  });
})();
