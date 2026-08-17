const puppeteer = require('puppeteer');

async function testLokmatSelectors() {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  await page.goto('https://www.lokmat.com/pimpri-chinchwad/', { waitUntil: 'networkidle2' });

  const articles = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll('a[href*="/pimpri-chinchwad/"]'));
    return anchors.map(a => {
      const parent = a.closest('figure, article, .list-item, div') || a;
      const title = a.title || a.textContent.trim();
      const img = parent.querySelector('img');
      return {
        title,
        url: a.href,
        image: img ? (img.src || img.getAttribute('data-src')) : ''
      };
    }).filter(art => art.url && art.title && art.title.length > 15 && !art.url.endsWith('/pimpri-chinchwad/'));
  });

  console.log(`Discovered ${articles.length} Lokmat articles:`);
  console.log(articles.slice(0, 5));

  await browser.close();
}

testLokmatSelectors();
