const puppeteer = require('puppeteer');

async function testLokmatWait() {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  console.log("Navigating to Lokmat with networkidle2...");
  await page.goto('https://www.lokmat.com/pimpri-chinchwad/', { waitUntil: 'networkidle2', timeout: 30000 });

  const cards = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll('a[href*="/pimpri-chinchwad/"]'));
    return anchors.map(a => {
      let href = a.getAttribute('href') || '';
      let heading = a.getAttribute('title') || a.textContent.trim();
      if (href && !href.startsWith('http')) {
        href = window.location.origin + (href.startsWith('/') ? '' : '/') + href;
      }
      return { href, heading };
    }).filter(item => item.href && item.heading && item.heading.length > 15 && !item.href.endsWith('/pimpri-chinchwad/'));
  });

  console.log(`Found ${cards.length} articles!`);
  if (cards.length > 0) {
    console.log("Sample article:", cards[0]);
  }

  await browser.close();
}

testLokmatWait();
