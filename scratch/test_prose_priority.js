const puppeteer = require('puppeteer');

async function testProsePriority() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/adani-group-name-why-is-adanis-name-on-the-government-water-tank-youth-begins-indefinite-hunger-strike-in-mankivali/';
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));

  const debug = await page.evaluate(() => {
    // If site has dedicated .prose container (like Dainik Prabhat), target it directly!
    const textContainer = document.querySelector('.prose, [class*="prose"]') || document.querySelector('article.space-y-4, main');
    if (!textContainer) return { error: 'No container' };

    const clone = textContainer.cloneNode(true);
    clone.querySelectorAll('style, script, iframe, .share-buttons, footer, header, nav, button, svg, time, a[href*="/tag/"], a[href*="/author/"], img').forEach(el => el.remove());

    const blocks = [];
    const paragraphNodes = Array.from(clone.querySelectorAll('p, div[dir="auto"], blockquote, h2, h3, h4'));

    // Fallback: if no p tags inside container, look for child divs
    const targetNodes = paragraphNodes.length > 0 ? paragraphNodes : Array.from(clone.querySelectorAll('div'));

    let stopFilter = false;
    targetNodes.forEach(p => {
      if (stopFilter) return;
      const hasChildBlock = p.querySelector('p, div[dir="auto"]');
      if (!hasChildBlock) {
        let txt = p.textContent.trim();
        if (/related\s*articles/i.test(txt) || /ताज्या\s*बातम्या/i.test(txt) || /आणखी\s*संबंधित\s*बातम्या/i.test(txt) || /Copyright/i.test(txt)) {
          stopFilter = true;
          return;
        }
        if (txt && txt.length > 5 && !blocks.includes(txt)) {
          blocks.push(txt);
        }
      }
    });

    return {
      containerClass: textContainer.className,
      blocksCount: blocks.length,
      fullTextLength: blocks.join('\n\n').length,
      fullText: blocks.join('\n\n')
    };
  });

  console.log('Prose Priority Test Result:\n', JSON.stringify(debug, null, 2));
  await browser.close();
}

testProsePriority();
