const puppeteer = require('puppeteer');

async function testPrabhatFix() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/waste-management-municipal-corporations-haphazard-administration-continues-even-after-the-moshi-incident-city-faces-a-garbage-crisis-due-to-a-dispute-between-two-departments/';
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));

  const extractedText = await page.evaluate(() => {
    // Select main article container (not single p)
    const textContainer = document.querySelector('article.space-y-4, main.space-y-4, article, main');
    if (!textContainer) return '';

    const clone = textContainer.cloneNode(true);
    clone.querySelectorAll('style, script, iframe, .share-buttons, footer, header, nav, button, svg, time, a[href*="/tag/"], a[href*="/author/"], .border-b, .border-t, img').forEach(el => el.remove());

    const blocks = [];
    // Extract both p and child div nodes inside article container
    const nodes = Array.from(clone.querySelectorAll('p, div, blockquote, h2, h3, h4'));

    let stopFilter = false;
    nodes.forEach(el => {
      if (stopFilter) return;
      // Ensure element doesn't contain another paragraph or block container
      const hasChildBlock = el.querySelector('p, div');
      if (!hasChildBlock) {
        let txt = el.textContent.trim();
        if (/Copyright/i.test(txt) || /All Rights Reserved/i.test(txt)) {
          stopFilter = true;
          return;
        }
        if (txt && txt.length > 10 && !blocks.includes(txt)) {
          blocks.push(txt);
        }
      }
    });

    return {
      blocksCount: blocks.length,
      fullTextLength: blocks.join('\n\n').length,
      fullText: blocks.join('\n\n')
    };
  });

  console.log('Fixed Dainik Prabhat Extraction Result:\n', JSON.stringify(extractedText, null, 2));
  await browser.close();
}

testPrabhatFix();
