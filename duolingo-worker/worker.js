// Duolingo day checker for Streak board (Cloudflare Worker).
// Duolingo has no official API and no per-day history. Every 15 minutes this reads your public
// profile, adds up XP per language and records today's date for any
// language whose XP went up since the last look. Chess, Math, Music and other courses are ignored.

const NOT_LANGUAGES = ["chess", "math", "music", ""]; // other Duolingo courses never count

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "no-store" }
  });

export function todayKey(env, now = Date.now()) {
  const off = Number(env.TZ_OFFSET_HOURS || 4); // Dubai is UTC+4
  return new Date(now + off * 3600e3).toISOString().slice(0, 10);
}

export async function snapshot(env, now = Date.now()) {
  const user = String(env.DUO_USER || "").trim();
  if (!user) throw new Error("DUO_USER is not set on the Worker");
  const key = user.toLowerCase();
  const r = await fetch(
    "https://www.duolingo.com/2017-06-30/users?username=" + encodeURIComponent(user),
    { headers: { "user-agent": "Mozilla/5.0 (compatible; StreakBoard/1.0)", accept: "application/json" } }
  );
  if (!r.ok) throw new Error("Duolingo answered " + r.status);
  const data = await r.json();
  const u = data.users && data.users[0];
  if (!u) throw new Error("No Duolingo user named " + user);

  const xp = {};
  for (const c of u.courses || []) {
    const l = String(c.learningLanguage || "").toLowerCase();
    if (NOT_LANGUAGES.includes(l)) continue;
    xp[l] = (xp[l] || 0) + (Number(c.xp) || 0);
  }

  const prev = await env.KV.get("xp:" + key, "json");
  const days = (await env.KV.get("days:" + key, "json")) || {};
  const meta = (await env.KV.get("meta:" + key, "json")) || { since: todayKey(env, now) };
  const t = todayKey(env, now);
  const gained = (await env.KV.get("gain:" + key, "json")) || {};
  if (prev) {
    for (const l of Object.keys(xp)) {
      const d = xp[l] - (prev[l] || 0);
      if (d > 0) {
        days[l] = days[l] || [];
        if (!days[l].includes(t)) days[l].push(t);
        gained[l] = gained[l] || {};
        gained[l][t] = (gained[l][t] || 0) + d;
      }
    }
  }
  for (const l of Object.keys(days)) if (days[l].length > 400) days[l] = days[l].slice(-400);
  meta.at = now;
  await env.KV.put("xp:" + key, JSON.stringify(xp));
  await env.KV.put("days:" + key, JSON.stringify(days));
  await env.KV.put("gain:" + key, JSON.stringify(gained));
  await env.KV.put("meta:" + key, JSON.stringify(meta));
  return { days, xp: gained, since: meta.since };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(snapshot(env).catch(() => {}));
  },
  async fetch(req, env) {
    if (req.method === "OPTIONS") return json({});
    const url = new URL(req.url);
    if (url.pathname !== "/api/days") return json({ ok: true, name: "streak-duolingo" });
    const asked = (url.searchParams.get("user") || "").toLowerCase();
    if (asked && asked !== String(env.DUO_USER || "").toLowerCase()) return json({ error: "This checker only serves one Duolingo account." }, 403);
    const key = String(env.DUO_USER || "").toLowerCase();
    try {
      const meta = await env.KV.get("meta:" + key, "json");
      if (!meta || Date.now() - (meta.at || 0) > 3 * 60e3) {
        const s = await snapshot(env);
        return json(s);
      }
      return json({ days: (await env.KV.get("days:" + key, "json")) || {}, xp: (await env.KV.get("gain:" + key, "json")) || {}, since: meta.since });
    } catch (e) {
      return json({ error: String(e.message || e) }, 502);
    }
  }
};
