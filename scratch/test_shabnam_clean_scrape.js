const BaseScraper = require('../server/scrapers/baseScraper');
const db = require('../server/db');

async function testShabnamScrape() {
    const sites = await db.getSites();
    const site = sites.find(s => s.id === 'shabnamnews');
    console.log("Testing Shabnam News Scraper with site config:");
    console.log("Card selector:", site.card_selector);
    console.log("Title selector:", site.title_selector);

    const scraper = new BaseScraper();
    const articles = await scraper.scrapeSite(site, 1, console.log);
    
    console.log(`\n✅ Scraped ${articles.length} clean articles for Shabnam News:`);
    articles.forEach((art, idx) => {
        console.log(`[${idx + 1}] Title: "${art.headline}" | URL: ${art.article_url || art.url}`);
    });
}

testShabnamScrape();
