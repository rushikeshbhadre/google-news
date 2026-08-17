const puppeteer = require('puppeteer');

async function testLokmat() {
  console.log('Launching browser for Lokmat test...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  try {
    console.log('Navigating to https://www.lokmat.com/pimpri-chinchwad/ ...');
    const response = await page.goto('https://www.lokmat.com/pimpri-chinchwad/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    console.log('Response status:', response ? response.status() : 'no response');

    // Wait 3 seconds for dynamic content
    await new Promise(r => setTimeout(r, 3000));

    const pageTitle = await page.title();
    console.log('Page Title:', pageTitle);

    const domInfo = await page.evaluate(() => {
      // Check various potential card containers
      const allLinks = Array.from(document.querySelectorAll('a[href*="/pimpri-chinchwad/"]')).map(a => ({
        href: a.getAttribute('href'),
        text: a.textContent.trim().slice(0, 80),
        parentTag: a.parentElement ? a.parentElement.tagName : '',
        parentClass: a.parentElement ? a.parentElement.className : ''
      }));

      const figures = Array.from(document.querySelectorAll('figure, article, .news-card, .list-news, [class*="card"], [class*="news"], [class*="item"]')).map(el => ({
        tagName: el.tagName,
        className: el.className,
        text: el.textContent.trim().slice(0, 100)
      }));

      // Find all article links on page
      const articleLinks = Array.from(document.querySelectorAll('a')).filter(a => {
        const href = a.getAttribute('href') || '';
        return href.includes('/pimpri-chinchwad/') && href.endsWith('.html') || /\/pimpri-chinchwad\/[a-z0-9-]+-a\d+/i.test(href) || href.includes('-a');
      }).map(a => ({
        href: a.getAttribute('href'),
        title: a.getAttribute('title') || a.textContent.trim()
      }));

      return {
        allLinksCount: allLinks.length,
        sampleLinks: allLinks.slice(0, 10),
        articleLinksCount: articleLinks.length,
        sampleArticleLinks: articleLinks.slice(0, 10),
        figuresCount: figures.length,
        sampleFigures: figures.slice(0, 10)
      };
    });

    console.log('DOM Info:', JSON.stringify(domInfo, null, 2));

    if (domInfo.sampleArticleLinks.length > 0) {
      const sampleUrl = domInfo.sampleArticleLinks[0].href;
      const fullDetailUrl = sampleUrl.startsWith('http') ? sampleUrl : 'https://www.lokmat.com' + sampleUrl;
      console.log('\nTesting Detail Page:', fullDetailUrl);

      const detailPage = await browser.newPage();
      await detailPage.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      await detailPage.goto(fullDetailUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await new Promise(r => setTimeout(r, 3000));

      const detailInfo = await detailPage.evaluate(() => {
        const h1 = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : '';
        const ogImage = document.querySelector('meta[property="og:image"]') ? document.querySelector('meta[property="og:image"]').getAttribute('content') : '';
        const time = document.querySelector('time, .date, .time, [class*="date"], [class*="time"]') ? document.querySelector('time, .date, .time, [class*="date"], [class*="time"]').textContent.trim() : '';
        const author = document.querySelector('[class*="author"], [class*="byline"]') ? document.querySelector('[class*="author"], [class*="byline"]').textContent.trim() : '';

        // Check text containers
        const textContainer = document.querySelector('article, .article-content, .art-text, [class*="content"], [class*="story"]');
        const paragraphs = textContainer ? Array.from(textContainer.querySelectorAll('p')).map(p => p.textContent.trim()).filter(Boolean) : [];

        return {
          h1,
          ogImage,
          time,
          author,
          paragraphsCount: paragraphs.length,
          paragraphsSnippet: paragraphs.slice(0, 3).join('\n\n')
        };
      });

      console.log('Detail Info:', JSON.stringify(detailInfo, null, 2));
      await detailPage.close();
    }

  } catch (err) {
    console.error('Error during Lokmat test:', err);
  } finally {
    await browser.close();
  }
}

testLokmat();
