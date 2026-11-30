// Ride2Go relay: forwards Queue-Times public API with CORS enabled.
// /api/qt?park=61  -> https://queue-times.com/parks/61/queue_times.json
// /api/qt          -> https://queue-times.com/parks.json
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  const park = String(req.query.park || "");
  if (park && !/^\d{1,5}$/.test(park)) return res.status(400).json({ error: "bad park id" });
  const url = park
    ? `https://queue-times.com/parks/${park}/queue_times.json`
    : "https://queue-times.com/parks.json";
  try {
    const r = await fetch(url, { headers: { "User-Agent": "Ride2Go relay" } });
    const body = await r.text();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=180");
    return res.status(r.status).send(body);
  } catch (e) {
    return res.status(502).json({ error: "upstream failed" });
  }
}
