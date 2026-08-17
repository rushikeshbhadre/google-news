const http = require('http');
const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');

function httpPost(urlPath, bodyObj) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(bodyObj);
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: urlPath,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function run() {
  console.log("Purging old pclive7 articles from local_db_store.json to force fresh scrape...");
  const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  store.articles = (store.articles || []).filter(a => a.site_id !== 'pclive7');
  fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');

  console.log("Triggering live scrape for PCLIVE7 (pclive7)...");
  const triggerRes = await httpPost('/api/scrape/start', { siteId: 'pclive7', totalPages: 1 });
  console.log("Trigger Response:", triggerRes);

  console.log("\nWaiting 30 seconds for live scraping & Gemini entity extraction...");
  await sleep(30000);
}

run();
