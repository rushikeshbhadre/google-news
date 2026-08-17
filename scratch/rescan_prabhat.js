const db = require('../server/db');

async function rescanPrabhat() {
  console.log('🚀 Clear and Rescan Dainik Prabhat Articles...');
  await db.clearArticlesBySite('prabhat');

  const siteConfig = (await db.getSites()).find(s => s.id === 'prabhat');
  console.log('Using Prabhat Site Config:', siteConfig);

  const BaseScraper = require('../server/scrapers/baseScraper');
  const scraper = new BaseScraper();
  const browser = await scraper.createBrowser();

  try {
    const catArticles = await scraper.collectCategoryArticles(browser, siteConfig, 1, (msg) => console.log('[LOG]', msg));
    console.log(`\nDiscovered ${catArticles.length} Prabhat Category Articles.`);

    if (catArticles.length > 0) {
      const detailed = await scraper.scrapeDetailsBatch(browser, catArticles, siteConfig, (msg) => console.log('[LOG]', msg));
      await db.saveArticles(detailed);
      console.log(`\nSaved ${detailed.length} Prabhat articles to DB.`);
    }
  } catch (err) {
    console.error('Error during Prabhat rescan:', err);
  } finally {
    await browser.close();
  }

  const articlesInDb = await db.getArticles({ siteId: 'prabhat' });
  console.log(`\nVerified Articles in DB for Dainik Prabhat: ${articlesInDb.length}`);
  articlesInDb.slice(0, 5).forEach((art, i) => {
    console.log(`\n--- Prabhat Article ${i + 1} ---`);
    console.log(`Headline: ${art.headline}`);
    console.log(`URL: ${art.url}`);
    console.log(`Text Length: ${art.text_content ? art.text_content.length : 0}`);
    console.log(`Entities Extracted (${art.people ? art.people.length : 0}):`, art.people);
    console.log(`Text Preview:\n${art.text_content ? art.text_content.slice(0, 250) : ''}`);
  });
}

rescanPrabhat();
