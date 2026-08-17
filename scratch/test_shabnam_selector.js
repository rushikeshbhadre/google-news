const puppeteer = require('puppeteer');

async function testShabnamHTML() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('https://shabnamnewsonline.in/?cat=1', { waitUntil: 'domcontentloaded' });
  
  const html = await page.evaluate(() => {
    const card = document.querySelector('.tdb_module_loop');
    return card ? card.outerHTML : 'Not found';
  });

  console.log("Card outerHTML:\n", html);
  await browser.close();
}

testShabnamHTML();
