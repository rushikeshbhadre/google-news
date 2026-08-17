const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const saamArticles = (store.articles || []).filter(a => a.site_id === 'saamtv');

console.log(`Found ${saamArticles.length} Saam TV articles.`);

let noiseFoundCount = 0;

saamArticles.forEach((art, idx) => {
  const text = art.text_content || '';
  const hasNoise = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|हेसुद्धा\s*वाचा|हे\s*सुद्धा\s*वाचा|हे\s*वाचलंत\s*का|संबंधित\s*बातमी)/i.test(text);
  
  if (hasNoise) {
    noiseFoundCount++;
    console.log(`[NOISE DETECTED] Article #${art.id}: ${art.headline}`);
  } else {
    console.log(`[CLEAN ✅] Article #${art.id}: ${art.headline.substring(0, 50)}...`);
  }
});

console.log(`\n--- SANITIZATION VERIFICATION SUMMARY ---`);
console.log(`Total Saam TV Articles Scraped: ${saamArticles.length}`);
console.log(`Articles with residual noise: ${noiseFoundCount}`);
console.log(`Cleanliness Score: ${(((saamArticles.length - noiseFoundCount) / saamArticles.length) * 100).toFixed(1)}%`);
