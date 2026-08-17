const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../server/local_db_store.json');
if (fs.existsSync(dbPath)) {
  const store = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const initialCount = (store.articles || []).length;
  store.articles = (store.articles || []).filter(a => a.site_id !== 'saamtv');
  fs.writeFileSync(dbPath, JSON.stringify(store, null, 2));
  console.log(`Cleared ${initialCount - store.articles.length} SaamTV articles. Remaining: ${store.articles.length}`);
} else {
  console.log('File not found:', dbPath);
}
