const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const pclive7Articles = (store.articles || []).filter(a => a.site_id === 'pclive7');

console.log("==================================================================");
console.log(`🎯 PCLIVE7 (pclive7.com) WORLD-CLASS SCRAPING AUDIT REPORT`);
console.log(`Total Scraped Articles in DB: ${pclive7Articles.length}`);
console.log("==================================================================\n");

pclive7Articles.slice(0, 5).forEach((art, idx) => {
  console.log(`------------------------------------------------------------------`);
  console.log(`📌 ARTICLE #${idx + 1} (ID: ${art.id})`);
  console.log(`------------------------------------------------------------------`);
  console.log(`Headline          : ${art.headline}`);
  console.log(`Author/Writer     : ${art.detail_author}`);
  console.log(`Date Published    : ${art.date_published}`);
  console.log(`Category / Tag    : ${art.tag}`);
  console.log(`Article URL       : ${art.article_url}`);
  console.log(`Image URL         : ${art.detail_image_url || art.list_image_url}`);
  console.log(`People            : ${JSON.stringify(art.people)}`);
  console.log(`Places            : ${JSON.stringify(art.places)}`);
  console.log(`Organizations     : ${JSON.stringify(art.organizations)}`);
  console.log(`Political Parties : ${JSON.stringify(art.political_parties)}`);
  console.log(`\n📖 Body Text Content (First 350 Chars):\n"${art.text_content.substring(0, 350).replace(/\n+/g, '\n')}"`);
  console.log(`------------------------------------------------------------------\n`);
});
