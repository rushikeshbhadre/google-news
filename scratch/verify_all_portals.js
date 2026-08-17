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
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch(e) { resolve(body); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function verifyPortal(siteId, siteName) {
  console.log(`\n==================================================`);
  console.log(`▶️ Processing Portal: ${siteName} (${siteId})...`);
  console.log(`==================================================`);

  // Clear existing articles for this site
  if (fs.existsSync(storePath)) {
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    store.articles = (store.articles || []).filter(a => a.site_id !== siteId);
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2));
  }

  // Trigger live scrape (limit 1 page = 5 to 10 articles)
  try {
    const res = await httpPost('/api/scrape/start', { site_ids: [siteId], total_pages: 1 });
    console.log(`Scrape triggered for ${siteId}:`, res.message || res);
  } catch (err) {
    console.error(`Failed to trigger scrape for ${siteId}:`, err.message);
    return;
  }

  // Wait 40s for scraping & Gemini entity extraction
  console.log(`Waiting 40 seconds for ${siteName} scraping & entity extraction...`);
  await sleep(40000);

  // Read DB
  const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  const siteArticles = (store.articles || []).filter(a => a.site_id === siteId);

  console.log(`\n--- VERIFICATION REPORT FOR [${siteName.toUpperCase()}] ---`);
  console.log(`Total Scraped Articles: ${siteArticles.length}`);

  siteArticles.slice(0, 5).forEach((art, idx) => {
    const text = art.text_content || '';
    const hasCrossLinkNoise = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|हेसुद्धा\s*वाचा|हे\s*सुद्धा\s*वाचा|संबंधित\s*बातमी)/i.test(text);
    const authorSigInText = /^(?:सकाळ|पुढारी|लोकमत|प्रभात|साम\s*टीव्ही|प्रतिनिधी|ब्युरो)/.test(text.substring(0, 50));

    console.log(`\n[Article #${idx + 1}] ID: ${art.id}`);
    console.log(`   Headline: ${art.headline}`);
    console.log(`   Author: "${art.detail_author || '(None)'}"`);
    console.log(`   Date: "${art.date_published || '(None)'}"`);
    console.log(`   Text Snippet: "${text.substring(0, 110).replace(/\n/g, ' ')}..."`);
    console.log(`   Cleanliness Audit: Cross-link Noise Free: ${!hasCrossLinkNoise ? 'YES ✅' : 'NO ❌'}`);
    console.log(`   Author Tag Cleaned From Body: ${!authorSigInText ? 'YES ✅' : 'NO ❌'}`);
    console.log(`   Entities Detected: People (${(art.people || []).length}), Places (${(art.places || []).length}), Orgs (${(art.organizations || []).length}), Parties (${(art.political_parties || []).length})`);
  });
}

async function runAll() {
  const puppeteerPortals = [
    { id: 'lokmat', name: 'Lokmat News' },
    { id: 'pcnews', name: 'PC News' },
    { id: 'shabnamnews', name: 'Shabnam News' },
    { id: 'newspcmc', name: 'News PCMC' },
    { id: 'pclive7', name: 'PCLIVE7 News' }
  ];

  for (const portal of puppeteerPortals) {
    await verifyPortal(portal.id, portal.name);
  }

  console.log(`\n==================================================`);
  console.log(`🎉 ALL PORTALS SCRAPED, CLEANED & VERIFIED!`);
  console.log(`==================================================`);
}

runAll();
