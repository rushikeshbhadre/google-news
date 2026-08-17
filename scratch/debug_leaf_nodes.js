const puppeteer = require('puppeteer');

async function debugLeafNodes() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/adani-group-name-why-is-adanis-name-on-the-government-water-tank-youth-begins-indefinite-hunger-strike-in-mankivali/';
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));

  const debugInfo = await page.evaluate(() => {
    const textContainer = document.querySelector('article.space-y-4, article, main');
    const clone = textContainer.cloneNode(true);

    const allP = Array.from(clone.querySelectorAll('p')).map(p => ({
      text: p.textContent.trim(),
      childrenCount: p.children.length,
      hasPOrDiv: !!p.querySelector('p, div')
    }));

    const allDivs = Array.from(clone.querySelectorAll('div')).map(d => ({
      text: d.textContent.trim(),
      childrenCount: d.children.length,
      hasPOrDiv: !!d.querySelector('p, div'),
      className: d.className
    }));

    return {
      allP,
      allDivsCount: allDivs.length,
      allDivsSample: allDivs.slice(0, 10)
    };
  });

  console.log('Leaf Nodes Debug:\n', JSON.stringify(debugInfo, null, 2));
  await browser.close();
}

debugLeafNodes();
