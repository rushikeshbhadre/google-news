const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');

setTimeout(() => {
  const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  const articles = (store.articles || []).filter(a => a.site_id === 'shabnamnews');

  console.log(`=== SHABNAM NEWS (shabnamnews) AUDIT REPORT ===`);
  console.log(`Total Scraped Shabnam News Articles: ${articles.length}\n`);

  articles.slice(0, 5).forEach((art, idx) => {
    const text = art.text_content || '';
    const hasCrossLink = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|संबंधित\s*बातमी)/i.test(text);

    console.log(`[${idx + 1}] Article ID: ${art.id}`);
    console.log(`    Headline: ${art.headline}`);
    console.log(`    Author: "${art.detail_author || '(None)'}"`);
    console.log(`    Date: "${art.date_published || '(None)'}"`);
    console.log(`    First 100 chars of text: "${text.substring(0, 100).replace(/\n/g, ' ')}..."`);
    console.log(`    Cross-link Noise Free: ${!hasCrossLink ? 'YES ✅' : 'NO ❌'}`);
    console.log(`    Entities: People (${(art.people || []).length}), Places (${(art.places || []).length}), Orgs (${(art.organizations || []).length}), Parties (${(art.political_parties || []).length})\n`);
  });
}, 30000);
