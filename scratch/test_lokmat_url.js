const puppeteer = require('puppeteer');

async function testLokmat() {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  const testUrls = [
    'https://www.lokmat.com/topics/pimpri-chinchwad/',
    'https://www.lokmat.com/pimpri-chinchwad/'
  ];

  for (const url of testUrls) {
    console.log(`Testing Lokmat URL: ${url}`);
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      const cards = await page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('a[href*="/pimpri-chinchwad/"], .news-card, article, .cr-story-card, .story-card'));
        return els.map(el => {
          const a = el.tagName === 'A' ? el : el.querySelector('a');
          return {
            title: a ? a.textContent.trim() : '',
            url: a ? a.href : ''
          };
        }).filter(item => item.url && item.title.length > 10);
      });
      console.log(`Found ${cards.length} cards at ${url}`);
      if (cards.length > 0) {
        console.log(`Sample:`, cards[0]);
      }
    } catch (e) {
      console.error(`Error at ${url}:`, e.message);
    }
  }

  await browser.close();
}

testLokmat();
