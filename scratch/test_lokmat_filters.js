const BaseScraper = require('../server/scrapers/baseScraper');

async function testLokmatFilters() {
  const scraper = new BaseScraper();
  const browser = await scraper.createBrowser();

  const lokmatConfig = {
    id: 'lokmat',
    name: 'Lokmat',
    base_url: 'https://www.lokmat.com/pimpri-chinchwad/',
    url_pattern: 'https://www.lokmat.com/pimpri-chinchwad/page/{page}/',
    card_selector: 'figure, .news-card, article, [class*="news"], div.col-md-4, li.item, .list-news li',
    title_selector: 'h1, h2, h3, figcaption, a[href*="-a-"], a[href*="/pimpri-chinchwad/"], a[href*="/pune/"]',
    category_selector: '.category, .cat',
    author_selector: '.author, .byline',
    date_selector: 'time, .date, .time',
    image_selector: 'img',
    detail_headline_selector: 'h1',
    detail_date_selector: 'meta[property="article:published_time"], time, .date, .time',
    detail_image_selector: 'meta[property="og:image"], article img, .art-img img, figure img',
    detail_text_selector: 'article, .article-content, .art-text, main p, div[class*="content"]',
    detail_author_selector: '.author, .byline, a[href*="/author/"]',
    status: 'active'
  };

  try {
    const page = await browser.newPage();
    await page.setUserAgent(scraper.userAgent);
    await page.goto(lokmatConfig.base_url, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 2000));

    const rawCards = await page.evaluate((selectors) => {
      const cards = Array.from(document.querySelectorAll('figure, article, .news-card, [class*="col"], li.item'));
      return cards.map(card => {
        const isNoise = card.closest('footer, header, nav, .sidebar, .comments');
        if (isNoise) return null;

        const titleEl = card.querySelector('h1, h2, h3, h4, figcaption, a[href*="-a"]') || card.querySelector('a');
        if (!titleEl) return null;

        const heading = titleEl.getAttribute('title') || titleEl.textContent.trim();
        const a = card.tagName === 'A' ? card : (card.querySelector('a[href*="-a"]') || card.querySelector('a'));
        let href = a ? a.getAttribute('href') : '';
        if (!href) return null;

        if (!href.startsWith('http')) {
          href = 'https://www.lokmat.com' + (href.startsWith('/') ? '' : '/') + href;
        }

        // Filter out non-article URLs (e.g. section pages, tag pages)
        const isArticleUrl = href.includes('-a-a') || href.includes('-a') || /\/pimpri-chinchwad\/[a-z0-9-]+-a\d+/i.test(href) || /\/pune\/[a-z0-9-]+-a\d+/i.test(href);
        if (!isArticleUrl) return null;

        const imgEl = card.querySelector('img');
        let listImage = imgEl ? (imgEl.getAttribute('data-src') || imgEl.getAttribute('src') || '') : '';
        if (listImage && !listImage.startsWith('http')) {
          listImage = 'https://www.lokmat.com' + (listImage.startsWith('/') ? '' : '/') + listImage;
        }

        return {
          heading,
          url: href,
          listImage
        };
      }).filter(item => item && item.url && item.heading && item.heading.length > 8);
    }, lokmatConfig);

    await page.close();

    console.log('Filtered Lokmat Articles Discovered Count:', rawCards.length);
    console.log('Sample Articles List:\n', JSON.stringify(rawCards.slice(0, 5), null, 2));

    if (rawCards.length > 0) {
      console.log('\nScraping details for first 3 articles...');
      const detailed = await scraper.scrapeDetailsBatch(browser, rawCards.slice(0, 3), lokmatConfig, (msg) => console.log('[LOG]', msg));

      console.log('\n--- DETAILED SCRAPED RESULTS ---');
      detailed.forEach((art, idx) => {
        console.log(`\n[${idx + 1}] ${art.headline}`);
        console.log(`URL: ${art.url}`);
        console.log(`Image: ${art.detail_image_url}`);
        console.log(`Date: ${art.date_published}`);
        console.log(`Text Length: ${art.text ? art.text.length : 0}`);
        console.log(`Text Snippet: ${art.text ? art.text.slice(0, 200) : ''}`);
      });
    }

  } catch (err) {
    console.error('Error in Lokmat test:', err);
  } finally {
    await browser.close();
  }
}

testLokmatFilters();
