const puppeteer = require('puppeteer');

async function testStopFilterTrigger() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/adani-group-name-why-is-adanis-name-on-the-government-water-tank-youth-begins-indefinite-hunger-strike-in-mankivali/';
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));

  const log = await page.evaluate(() => {
    const textContainer = document.querySelector('.prose, [class*="prose"], article, main');
    const clone = textContainer.cloneNode(true);

    const paragraphNodes = Array.from(clone.querySelectorAll('p, div, blockquote, h2, h3, h4'));
    const traces = [];

    let stopFilter = false;
    paragraphNodes.forEach((p, idx) => {
      const hasChildBlock = p.querySelector('p, div');
      let txt = p.textContent.trim();
      let triggered = false;

      if (/related\s*articles/i.test(txt) || /ताज्या\s*बातम्या/i.test(txt) || /आणखी\s*संबंधित\s*बातम्या/i.test(txt) || /Copyright/i.test(txt) || /you\s*tube/i.test(txt)) {
        triggered = true;
      }

      traces.push({
        idx,
        tag: p.tagName,
        class: p.className,
        hasChildBlock: !!hasChildBlock,
        stopFilterStateBefore: stopFilter,
        triggeredStopFilter: triggered,
        txtSnippet: txt.slice(0, 60)
      });

      if (triggered) stopFilter = true;
    });

    return traces;
  });

  console.log('Traces:\n', JSON.stringify(log, null, 2));
  await browser.close();
}

testStopFilterTrigger();
