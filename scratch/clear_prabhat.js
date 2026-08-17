const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

if (fs.existsSync(storePath)) {
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    const beforeCount = store.articles.length;
    store.articles = store.articles.filter(a => a.site_id !== 'prabhat');
    const afterCount = store.articles.length;
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`Cleared ${beforeCount - afterCount} Prabhat articles. Total remaining: ${afterCount}`);
}
