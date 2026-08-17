const BaseScraper = require('../server/scrapers/baseScraper');

async function testLokmatBaseScraper() {
  const scraper = new BaseScraper();
  const browser = await scraper.createBrowser();

  const lokmatConfig = {
    id: 'lokmat',
    name: 'Lokmat',
    base_url: 'https://www.lokmat.com/pimpri-chinchwad/',
    url_pattern: 'https://www.lokmat.com/pimpri-chinchwad/page/{page}/',
    card_selector: 'figure, .news-card, article, [class*="news"], div.col-md-4, li.item, .list-news li',
    title_selector: 'h1, h2, h3, figcaption, a[href*="/pimpri-chinchwad/"], a[href*="/pune/"], a[href*="-a-"]',
    category_selector: '',
    author_selector: '',
    date_selector: 'time, .date, .time',
    image_selector: 'img',
    detail_headline_selector: 'h1',
    detail_date_selector: 'meta[property="article:published_time"], time, .date',
    detail_image_selector: 'meta[property="og:image"], article img, .art-img img',
    detail_text_selector: 'article, .article-content, .art-text, main p, div[class*="content"]',
    detail_author_selector: '',
    status: 'active'
  };

  try {
    console.log('Testing Lokmat collectCategoryArticles...');
    const catArticles = await scraper.collectCategoryArticles(browser, lokmatConfig, 1, (msg) => console.log('[LOG]', msg));

    console.log('\nDiscovered Category Articles Count:', catArticles.length);
    if (catArticles.length > 0) {
      console.log('Sample Category Article:', catArticles[0]);
      console.log('\nTesting scrapeDetailsBatch for first 3 articles...');
      const detailedArticles = await scraper.scrapeDetailsBatch(browser, catArticles.slice(0, 3), lokmatConfig, (msg) => console.log('[LOG]', msg));
      console.log('\nDetailed Articles Result:', detailedArticles);
    }
  } catch (err) {
    console.error('Error in Lokmat scraper test:', err);
  } finally {
    await browser.close();
  }
}

testLokmatBaseScraper();
