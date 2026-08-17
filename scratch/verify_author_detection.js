const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const saamArticles = (store.articles || []).filter(a => a.site_id === 'saamtv');

console.log(`=== SAAM TV AUTHOR & TEXT CLEANLINESS VERIFICATION ===`);
console.log(`Found ${saamArticles.length} Saam TV articles in store.\n`);

saamArticles.forEach((art, idx) => {
  console.log(`[${idx + 1}] Article ID: ${art.id}`);
  console.log(`    Headline: ${art.headline}`);
  console.log(`    Detail Author: "${art.detail_author}"`);
  const first100 = (art.text_content || '').substring(0, 100).replace(/\n/g, ' ');
  console.log(`    Text Start: "${first100}"`);
  const authorTagInText = /अक्षय शिंदे|संजय गडदे|साम टीव्ही|साम टिव्ही|प्रतिनिधी/.test(first100);
  console.log(`    Signature Tag Cleaned From Body: ${!authorTagInText ? 'YES ✅' : 'NO ❌'}\n`);
});
