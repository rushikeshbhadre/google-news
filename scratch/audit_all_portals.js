const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const articles = store.articles || [];

const portalMap = {};
articles.forEach(art => {
  const site = art.site_id || 'unknown';
  if (!portalMap[site]) portalMap[site] = [];
  portalMap[site].push(art);
});

console.log(`=================================================================`);
console.log(`🚀 COMPREHENSIVE MULTI-PORTAL SCRAPING & CLEANLINESS AUDIT REPORT`);
console.log(`=================================================================\n`);

Object.keys(portalMap).forEach(siteId => {
  const siteArticles = portalMap[siteId];
  console.log(`📌 PORTAL: [${siteId.toUpperCase()}] (${siteArticles.length} Articles in DB)`);
  console.log(`-----------------------------------------------------------------`);

  let cleanCount = 0;
  let authorDetectedCount = 0;

  siteArticles.forEach((art, idx) => {
    const text = art.text_content || '';
    const hasCrossLink = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|संबंधित\s*बातमी)/i.test(text);
    if (!hasCrossLink) cleanCount++;
    if (art.detail_author && art.detail_author.trim().length > 0) authorDetectedCount++;

    if (idx < 3) {
      console.log(`   [#${idx + 1}] ID ${art.id}: "${art.headline.substring(0, 50)}..."`);
      console.log(`       Author: "${art.detail_author || '(None)'}"`);
      console.log(`       Date: "${art.date_published || '(None)'}"`);
      console.log(`       Snippet: "${text.substring(0, 80).replace(/\n/g, ' ')}..."`);
      console.log(`       Entities: People (${(art.people || []).length}), Places (${(art.places || []).length}), Orgs (${(art.organizations || []).length}), Parties (${(art.political_parties || []).length})`);
    }
  });

  const cleanlinessRate = ((cleanCount / siteArticles.length) * 100).toFixed(1);
  console.log(`   --> Cleanliness Score: ${cleanlinessRate}% (${cleanCount}/${siteArticles.length} articles free of cross-link noise)`);
  console.log(`   --> Author Detection Rate: ${authorDetectedCount}/${siteArticles.length} articles\n`);
});
