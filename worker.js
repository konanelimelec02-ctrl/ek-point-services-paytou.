const ANDROID_URL = "https://play.google.com/store/apps/details?id=paytou.net&hl=fr";
const IOS_URL = "https://apps.apple.com/ci/app/paytou-by-e-sphere/id6743941820";
const AGENCY_CODE = "179905";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
function deviceFromUA(ua = "") {
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "other";
}
function safeText(v, max) {
  return String(v ?? "").trim().replace(/[<>]/g, "").slice(0, max);
}
async function requireAdmin(request, env) {
  const supplied = request.headers.get("x-admin-password") || "";
  const expected = env.ADMIN_PASSWORD || "";
  if (!expected || supplied.length !== expected.length) return false;
  const a = new TextEncoder().encode(supplied);
  const b = new TextEncoder().encode(expected);
  const digestA = await crypto.subtle.digest("SHA-256", a);
  const digestB = await crypto.subtle.digest("SHA-256", b);
  const aa = new Uint8Array(digestA), bb = new Uint8Array(digestB);
  let diff = 0;
  for (let i = 0; i < aa.length; i++) diff |= aa[i] ^ bb[i];
  return diff === 0;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/register" && request.method === "POST") {
      try {
        const body = await request.json();
        const lastName = safeText(body.lastName, 80);
        const firstNames = safeText(body.firstNames, 120);
        const phone = safeText(body.phone, 24);
        const consent = body.consent === true;
        if (!lastName || !firstNames || !phone || !consent) {
          return json({ ok: false, error: "Veuillez remplir tous les champs et accepter l'information de confidentialité." }, 400);
        }
        if (!/^[+0-9\s().-]{8,24}$/.test(phone)) {
          return json({ ok: false, error: "Numéro de téléphone invalide." }, 400);
        }
        const device = deviceFromUA(request.headers.get("user-agent") || "");
        await env.DB.prepare(
          "INSERT INTO registrations (last_name, first_names, phone, agency_code, device_type, consent) VALUES (?, ?, ?, ?, ?, 1)"
        ).bind(lastName, firstNames, phone, AGENCY_CODE, device).run();
        return json({ ok: true, redirect: device === "ios" ? IOS_URL : ANDROID_URL, device });
      } catch (e) {
        return json({ ok: false, error: "Impossible d'enregistrer pour le moment. Réessayez." }, 500);
      }
    }
    if (url.pathname === "/api/admin/list" && request.method === "GET") {
      if (!(await requireAdmin(request, env))) return json({ error: "Accès refusé." }, 401);
      const result = await env.DB.prepare(
        "SELECT id, last_name, first_names, phone, agency_code, device_type, created_at FROM registrations ORDER BY id DESC LIMIT 1000"
      ).all();
      return json({ rows: result.results || [] });
    }
    if (url.pathname === "/api/admin/export" && request.method === "GET") {
      if (!(await requireAdmin(request, env))) return json({ error: "Accès refusé." }, 401);
      const result = await env.DB.prepare(
        "SELECT id, last_name, first_names, phone, agency_code, device_type, created_at FROM registrations ORDER BY id DESC"
      ).all();
      const cols = ["id","last_name","first_names","phone","agency_code","device_type","created_at"];
      const esc = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
      const csv = [cols.join(","), ...(result.results || []).map(r => cols.map(c => esc(r[c])).join(","))].join("\r\n");
      return new Response("\uFEFF" + csv, {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": 'attachment; filename="inscriptions-ek-point-services.csv"',
          "cache-control": "no-store"
        }
      });
    }
    if (url.pathname === "/health") return json({ ok: true, service: "EK POINT SERVICES — PAYTOU" });
    return env.ASSETS.fetch(request);
  }
};
