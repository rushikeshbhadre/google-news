const db = require('../server/db');

async function rescanLokmat() {
  console.log('🚀 Triggering Live Lokmat Scrape...');
  try {
    const job = await db.scrapeSiteByConfig('lokmat', 1, 5);
    console.log('\n✅ Lokmat Scrape Job Completed:', job);

    const articles = await db.getArticles({ siteId: 'lokmat' });
    console.log(`\nVerified Articles Saved in DB for Lokmat: ${articles.length}`);
    articles.slice(0, 5).forEach((art, i) => {
      console.log(`\n--- Article ${i + 1} ---`);
      console.log(`Headline: ${art.headline}`);
      console.log(`URL: ${art.url}`);
      console.log(`Image: ${art.image_url}`);
      console.log(`Text Length: ${art.text_content ? art.text_content.length : 0}`);
      console.log(`Entities Extracted (${art.people ? art.people.length : 0}):`, art.people);
      console.log(`Text Preview: ${art.text_content ? art.text_content.slice(0, 200) : ''}`);
    });
  } catch (err) {
    console.error('Error during Lokmat rescan:', err);
  }
}

rescanLokmat();
