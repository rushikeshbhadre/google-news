const puppeteer = require('puppeteer');

async function inspectPrabhatArticle() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/waste-management-municipal-corporations-haphazard-administration-continues-even-after-the-moshi-incident-city-faces-a-garbage-crisis-due-to-a-dispute-between-two-departments/';
  console.log('Navigating to Dainik Prabhat article:', testUrl);

  await page.goto(testUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 4000));

  const pageStructure = await page.evaluate(() => {
    const h1 = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : '';

    // Dump all candidate text containers on Dainik Prabhat
    const containers = Array.from(document.querySelectorAll('.entry-content, .td-post-content, article, main, [class*="content"], [class*="post"]')).map(el => ({
      tagName: el.tagName,
      className: el.className,
      id: el.id,
      paragraphCount: el.querySelectorAll('p').length,
      textSnippet: el.textContent.trim().slice(0, 150)
    }));

    // Find all paragraph tags on the entire page
    const allP = Array.from(document.querySelectorAll('p')).map(p => ({
      parentTag: p.parentElement ? p.parentElement.tagName : '',
      parentClass: p.parentElement ? p.parentElement.className : '',
      text: p.textContent.trim().slice(0, 100)
    })).filter(p => p.text.length > 20);

    return {
      h1,
      containersCount: containers.length,
      containers,
      allPCount: allP.length,
      allP
    };
  });

  console.log('Page Structure:\n', JSON.stringify(pageStructure, null, 2));
  await browser.close();
}

inspectPrabhatArticle();
