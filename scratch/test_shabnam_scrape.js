const puppeteer = require('puppeteer');
const BaseScraper = require('../server/scrapers/baseScraper');

async function testShabnam() {
  const siteConfig = {
    id: 'shabnamnews',
    name: 'Shabnam News',
    base_url: 'https://shabnamnewsonline.in/',
    url_pattern: 'https://shabnamnewsonline.in/page/{page_num}/',
    card_selector: '.tdb_module_loop',
    title_selector: '.entry-title a, .td-module-title a, p.entry-title a, h3.entry-title a',
    category_selector: '.td-post-category, .entry-category',
    author_selector: '.td-post-author-name, .entry-author',
    date_selector: '.td-module-date, time',
    image_selector: '.entry-thumb, img',
    detail_headline_selector: 'h1.entry-title, h1.tdb-title-text, h1',
    detail_date_selector: 'time, .td-module-date',
    detail_image_selector: '.entry-thumb, .td-modal-image, img',
    detail_text_selector: '.tdb_single_content .tdb-block-inner, .td-post-content, article',
    detail_author_selector: '.td-post-author-name, .tdb-author-name'
  };

  const scraper = new BaseScraper();
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const list = await scraper.collectCategoryArticles(browser, siteConfig, 1, console.log);
    console.log(`Discovered ${list.length} articles from page 1:`, list);

    if (list.length > 0) {
      const details = await scraper.scrapeDetailsBatch(browser, list.slice(0, 2), siteConfig, console.log);
      console.log('Scraped Details:', details);
    }
  } catch (err) {
    console.error('Scrape Test Error:', err);
  } finally {
    await browser.close();
  }
}

testShabnam();
