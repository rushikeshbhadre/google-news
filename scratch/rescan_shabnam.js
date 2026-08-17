const puppeteer = require('puppeteer');
const BaseScraper = require('../server/scrapers/baseScraper');
const db = require('../server/db');

async function rescanShabnam() {
  console.log('🚀 Triggering Shabnam News Scrape & DB Save...');
  const sites = await db.getSites();
  const shabnamConfig = sites.find(s => s.id === 'shabnamnews');

  const scraper = new BaseScraper();
  const browser = await puppeteer.launch({ headless: 'new' });

  try {
    const job = await db.createJob({
      site_id: 'shabnamnews',
      site_name: 'Shabnam News',
      status: 'in_progress',
      total_pages: 1,
      batch_size: 5
    });

    const collectedArticles = await scraper.collectCategoryArticles(browser, shabnamConfig, 1, console.log);
    console.log(`Discovered ${collectedArticles.length} Shabnam articles.`);

    if (collectedArticles.length > 0) {
      const scrapedDetails = await scraper.scrapeDetailsBatch(browser, collectedArticles, shabnamConfig, console.log);
      const detailsWithJob = scrapedDetails.map(d => ({ ...d, job_id: job.id }));
      await db.saveArticles(detailsWithJob);
      console.log(`Successfully saved ${scrapedDetails.length} Shabnam articles to DB!`);
    }
  } catch (err) {
    console.error('Error during Shabnam scrape:', err);
  } finally {
    await browser.close();
  }
}

rescanShabnam();
