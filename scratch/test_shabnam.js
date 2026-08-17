const http = require('http');

function triggerSite(siteId) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ site_ids: [siteId], total_pages: 1 });
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/scrape/start',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(body));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function run() {
  console.log("Triggering Shabnam News scrape...");
  const res = await triggerSite('shabnamnews');
  console.log("Response:", res);
}

run();
