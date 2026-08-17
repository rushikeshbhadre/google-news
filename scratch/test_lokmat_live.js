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
  console.log("Triggering target Lokmat scrape with siteId: 'lokmat'...");
  const res = await httpPost('/api/scrape/start', { siteId: 'lokmat', totalPages: 1 });
  console.log("Response:", res);

  console.log("Waiting 30 seconds for Lokmat scraping...");
  await sleep(30000);

  const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  const articles = (store.articles || []).filter(a => a.site_id === 'lokmat');

  console.log(`\n=== LOKMAT TARGET SCRAPE VERIFICATION ===`);
  console.log(`Total Scraped Lokmat Articles: ${articles.length}`);

  articles.forEach((art, idx) => {
    const text = art.text_content || '';
    const hasCrossLink = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|संबंधित\s*बातमी)/i.test(text);

    console.log(`\n[Article #${idx + 1}] ID: ${art.id}`);
    console.log(`   Headline: ${art.headline}`);
    console.log(`   Author: "${art.detail_author || '(None)'}"`);
    console.log(`   Date: "${art.date_published || '(None)'}"`);
    console.log(`   Text Snippet: "${text.substring(0, 110).replace(/\n/g, ' ')}..."`);
    console.log(`   Cross-link Noise Free: ${!hasCrossLink ? 'YES ✅' : 'NO ❌'}`);
    console.log(`   Entities: People (${(art.people || []).length}), Places (${(art.places || []).length}), Orgs (${(art.organizations || []).length}), Parties (${(art.political_parties || []).length})`);
  });
}

run();
