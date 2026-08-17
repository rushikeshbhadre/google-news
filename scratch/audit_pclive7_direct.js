const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const articles = (store.articles || []).filter(a => a.site_id === 'pclive7');

console.log(`==================================================`);
console.log(`📊 PCLIVE7 DIRECT DB AUDIT REPORT (${articles.length} Articles)`);
console.log(`==================================================\n`);

articles.slice(0, 7).forEach((art, idx) => {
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
  console.log(`   Text Snippet (first 180 chars): "${text.substring(0, 180).replace(/\n/g, ' ')}..."`);
  console.log(`   Zero Share Noise: ${!hasShareText ? 'YES ✅' : 'NO ❌'}`);
  console.log(`   Zero Cross-Link Noise: ${!hasCrossLink ? 'YES ✅' : 'NO ❌'}`);
  console.log(`   Entities Extracted: People (${(art.people || []).length}), Places (${(art.places || []).length}), Orgs (${(art.organizations || []).length}), Parties (${(art.political_parties || []).length})\n`);
});
