const puppeteer = require('puppeteer');

async function inspectHome() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('https://shabnamnewsonline.in/', { waitUntil: 'domcontentloaded' });

  const dump = await page.evaluate(() => {
    const allArticles = Array.from(document.querySelectorAll('article, .td_module_wrap, .tdb_module_loop, .td-module-container, div[class*="td_module"]')).map(el => ({
      tagName: el.tagName,
      className: el.className,
      id: el.id,
      heading: (el.querySelector('.entry-title, .td-module-title, a') || {}).textContent || '',
      link: (el.querySelector('a') || {}).href || ''
    }));

    return {
      totalFound: allArticles.length,
      sample: allArticles.slice(0, 20)
    };
  });

  console.log('Shabnam Homepage Cards:\n', JSON.stringify(dump, null, 2));

  // Also check page 2
  await page.goto('https://shabnamnewsonline.in/page/2/', { waitUntil: 'domcontentloaded' });
  const dumpPage2 = await page.evaluate(() => {
    const allArticles = Array.from(document.querySelectorAll('article, .td_module_wrap, .tdb_module_loop, .td-module-container, div[class*="td_module"]')).map(el => ({
      tagName: el.tagName,
      className: el.className,
      id: el.id,
      heading: (el.querySelector('.entry-title, .td-module-title, a') || {}).textContent || '',
      link: (el.querySelector('a') || {}).href || ''
    }));

    return {
      totalFound: allArticles.length,
      sample: allArticles.slice(0, 20)
    };
  });

  console.log('Shabnam Page 2 Cards:\n', JSON.stringify(dumpPage2, null, 2));

  await browser.close();
}

inspectHome();
