// Vercel serverless function: /api/visit
// Counts new vs returning visitors. Each visitor is remembered by a one-way hash of their IP
// (the real IP is never stored), saved in an Upstash Redis database.
//
// Setup (Vercel → your project → Storage → Create / Connect → Upstash Redis, free plan).
// Connecting it adds these environment variables automatically:
//   KV_REST_API_URL + KV_REST_API_TOKEN   (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
// Optional:
//   VISITOR_SALT   any random text; makes the stored hashes impossible to reverse. Set it once and never change it.

const crypto = require("crypto");

const RETURN_GAP_MS = 30 * 60 * 1000;          // a "return" needs 30+ minutes since the last visit
const VISITOR_TTL_S = 400 * 24 * 60 * 60;      // forget visitors after ~13 months of no visits

const DB_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const DB_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(commands) {
  const r = await fetch(`${DB_URL.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${DB_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`Database error ${r.status}`);
  const out = await r.json();
  return out.map(x => x.result);
}

function clientIp(req) {
  const h = req.headers || {};
  const fwd = String(h["x-forwarded-for"] || "").split(",")[0].trim();
  return fwd || String(h["x-real-ip"] || "") || (req.socket && req.socket.remoteAddress) || "unknown";
}

function visitorId(ip) {
  const salt = process.env.VISITOR_SALT || "accora-default-salt";
  return crypto.createHash("sha256").update(salt + "|" + ip).digest("hex").slice(0, 32);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!DB_URL || !DB_TOKEN) return res.status(200).json({ configured: false });

  try {
    // Just reading the numbers (GET) doesn't count a visit
    if (req.method !== "POST") {
      const [n, r] = await redis([["GET", "stats:new"], ["GET", "stats:returning"]]);
      return res.status(200).json({ configured: true, newUsers: +n || 0, returningUsers: +r || 0 });
    }

    const key = "visitor:" + visitorId(clientIp(req));
    const now = Date.now();
    const [last] = await redis([["GET", key]]);
    let status;
    const cmds = [];
    if (last == null) {
      status = "new";
      cmds.push(["INCR", "stats:new"]);
    } else if (now - Number(last) >= RETURN_GAP_MS) {
      status = "returning";
      cmds.push(["INCR", "stats:returning"]);
    } else {
      status = "recent";           // came back within 30 min: don't count again
    }
    if (status !== "recent") cmds.push(["SET", key, String(now), "EX", String(VISITOR_TTL_S)]);
    cmds.push(["GET", "stats:new"], ["GET", "stats:returning"]);
    const out = await redis(cmds);
    const [n, r] = out.slice(-2);
    res.status(200).json({ configured: true, you: status, newUsers: +n || 0, returningUsers: +r || 0 });
  } catch (e) {
    res.status(200).json({ configured: false, error: "unavailable" });
  }
};
