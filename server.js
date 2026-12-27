const http = require("http");

const page = `<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My location</title>
<p>If you allow location access, your coordinates will be shown and saved by the owner of this site.</p>
<pre id="out">Getting your location...</pre>
<script>
const out = document.getElementById("out");
navigator.geolocation.getCurrentPosition(async p => {
  const { latitude, longitude } = p.coords;
  const text = "Latitude: " + latitude + "\\nLongitude: " + longitude;
  out.textContent = text;
  try {
    const r = await fetch("/save", { method: "POST", body: JSON.stringify({ latitude, longitude }) });
    out.textContent = text + (r.ok ? "\\nSaved." : "\\nNot saved.");
  } catch { out.textContent = text + "\\nNot saved."; }
}, e => { out.textContent = "Could not get location: " + e.message; },
{ enableHighAccuracy: true, timeout: 15000 });
</script>`;

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/save") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 1000) req.destroy(); });
    req.on("end", () => {
      try {
        const { latitude, longitude } = JSON.parse(body);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw 0;
        console.log("LOCATION", new Date().toISOString(), latitude, longitude);
        res.end("ok");
      } catch { res.writeHead(400).end(); }
    });
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(page);
}).listen(process.env.PORT || 3000);
