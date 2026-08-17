const db = require('../server/db');

async function clearArticlesNow() {
    console.log('Clearing all article data...');
    await db.clearAllArticles();
    console.log('✅ ALL ARTICLES AND JOBS CLEARED FROM DB AND IN-MEMORY STORE!');
    process.exit(0);
}

clearArticlesNow();
