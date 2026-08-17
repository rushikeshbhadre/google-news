const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const art41 = (store.articles || []).find(a => a.id == 41 || a.id == '41');

console.log("=== ARTICLE 41 EXACT TEXT CONTENT ===");
console.log(JSON.stringify(art41 ? art41.text_content : "Not found"));
