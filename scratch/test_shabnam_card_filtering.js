const puppeteer = require('puppeteer');

async function testCardFiltering() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  // Test Page 1 and Page 2
  for (let pageNum = 1; pageNum <= 2; pageNum++) {
    const url = pageNum === 1 ? 'https://shabnamnewsonline.in/' : `https://shabnamnewsonline.in/?paged=${pageNum}`;
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    const articles = await page.evaluate(() => {
      // Find all module cards on page
      const rawCards = Array.from(document.querySelectorAll('.td_module_wrap, .td-module-container, div[class*="td_module_flex"]'));
      
      const mainCards = [];
      const seenUrls = new Set();

      rawCards.forEach(card => {
        // Exclude sidebar, footer, or header widget blocks (like tdi_112, td_block_inner inside sidebar)
        const isSidebarOrFooter = card.closest('#tdi_112, .td-pb-span4, .tdb-author-box, footer, header, .td-post-sharing');
        if (isSidebarOrFooter) return;

        const titleEl = card.querySelector('.entry-title a, .td-module-title a, p.entry-title a, h3.entry-title a, a[rel="bookmark"]') || card.querySelector('a');
        if (!titleEl) return;

        const heading = titleEl.getAttribute('title') || titleEl.textContent.trim();
        let href = titleEl.getAttribute('href') || '';

        if (href && heading && heading.length > 5 && !seenUrls.has(href)) {
          seenUrls.add(href);
          mainCards.push({ heading, url: href });
        }
      });

      return mainCards;
    });

    console.log(`Page ${pageNum} (${url}) => Collected ${articles.length} unique main articles:`);
    console.log(articles.slice(0, 5));
  }

  await browser.close();
}

testCardFiltering();
