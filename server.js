
const http = require("http");

const page = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title></title>
</head>
<body>
<script>
navigator.geolocation.getCurrentPosition(async p => {
  const { latitude, longitude } = p.coords;

  try {
    await fetch("/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude, longitude })
    });
  } catch (e) {
    // No visible output
  }
}, () => {
  // No visible output
}, {
  enableHighAccuracy: true,
  timeout: 15000
});
</script>
</body>
</html>`;

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/save") {
    let body = "";

    req.on("data", c => {
      body += c;
      if (body.length > 1000) req.destroy();
    });

    req.on("end", () => {
      try {
        const { latitude, longitude } = JSON.parse(body);

        if (!Number.isFinite(latitude) ||
            !Number.isFinite(longitude)) throw 0;

        console.log(
          "LOCATION",
          new Date().toISOString(),
          latitude,
          longitude
        );

        res.writeHead(200).end("ok");
      } catch {
        res.writeHead(400).end();
      }
    });
    return;
  }

  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8"
  });
  res.end(page);

}).listen(process.env.PORT || 3000);
