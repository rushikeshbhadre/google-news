const puppeteer = require('puppeteer');

async function testUrls() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  const urlsToTest = [
    'https://shabnamnewsonline.in/',
    'https://shabnamnewsonline.in/page/2/',
    'https://shabnamnewsonline.in/?paged=2',
    'https://shabnamnewsonline.in/category/maharashtra/',
    'https://shabnamnewsonline.in/category/maharashtra/page/2/'
  ];

  for (const url of urlsToTest) {
    try {
      const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      const status = res.status();
      const count = await page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('.td_module_wrap, .td-module-container, div[class*="td_module_flex"]'));
        return cards.length;
      });
      console.log(`${url} [HTTP ${status}] => Cards found: ${count}`);
    } catch (e) {
      console.log(`${url} Error: ${e.message}`);
    }
  }

  await browser.close();
}

testUrls();
