const http = require('node:http');
const port = Number(process.env.PORT || 3000);
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  if (req.url !== '/') {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pipeline Demo</title><style>body{font:16px system-ui,sans-serif;max-width:760px;margin:12vh auto;padding:0 24px;color:#172033;background:#f5f7fb}main{background:white;padding:40px;border-radius:18px;box-shadow:0 12px 40px #17203312}h1{margin-top:0;color:#2457d6}.badge{display:inline-block;background:#e7efff;color:#2457d6;padding:7px 12px;border-radius:99px;font-weight:600}</style></head><body><main><span class="badge">Jenkins + Docker + GitHub</span><h1>Continuous delivery, one commit at a time.</h1><p>This sample application is packaged as a Docker image and built by a Jenkins pipeline.</p><p>Check <code>/health</code> to see whether the service is ready.</p></main></body></html>');
});
server.listen(port, '0.0.0.0', () => console.log(`Web app listening on ${port}`));
