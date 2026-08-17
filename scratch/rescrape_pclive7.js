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
  console.log("==================================================");
  console.log("🚀 Rescraping 5 Articles from PCLIVE7 (pclive7)...");
  console.log("==================================================");

  const triggerRes = await httpPost('/api/scrape/start', { siteId: 'pclive7', totalPages: 1 });
  console.log("Trigger Response:", triggerRes);

  console.log("\nWaiting 35 seconds for live scraping & Gemini entity extraction...");
  await sleep(35000);

  const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  const pclive7Articles = (store.articles || []).filter(a => a.site_id === 'pclive7');

  console.log(`\n==================================================`);
  console.log(`📊 PCLIVE7 SCRAPE AUDIT REPORT (${pclive7Articles.length} Articles Scraped)`);
  console.log(`==================================================\n`);

  pclive7Articles.slice(0, 5).forEach((art, idx) => {
    const text = art.text_content || '';
    const hasShareText = /^(?:Share|शेअर)\s*:?/im.test(text) || text.includes('Share') || text.includes('शेअर');
    const hasAdminAuthor = (art.detail_author || '').toLowerCase().includes('admin');
    const hasCrossLink = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|संबंधित\s*बातमी)/i.test(text);

    console.log(`[Article #${idx + 1}] ID: ${art.id}`);
    console.log(`   Headline: "${art.headline}"`);
    console.log(`   Author: "${art.detail_author || '(None)'}" ${!hasAdminAuthor ? '✅ (Clean)' : '❌ (Contains Admin)'}`);
    console.log(`   Published Date: "${art.date_published || '(None)'}"`);
    console.log(`   Article URL: ${art.article_url}`);
    console.log(`   Image URL: ${art.detail_image_url || art.list_image_url}`);
    console.log(`   Text Snippet (first 150 chars): "${text.substring(0, 150).replace(/\n/g, ' ')}..."`);
    console.log(`   Zero Share Noise: ${!hasShareText ? 'YES ✅' : 'NO ❌'}`);
    console.log(`   Zero Cross-Link Noise: ${!hasCrossLink ? 'YES ✅' : 'NO ❌'}`);
    console.log(`   Entities Extracted: People (${(art.people || []).length}), Places (${(art.places || []).length}), Orgs (${(art.organizations || []).length}), Parties (${(art.political_parties || []).length})\n`);
  });
}

run();
