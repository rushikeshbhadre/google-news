const puppeteer = require('puppeteer');

async function testPrabhat() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  // Load a Dainik Prabhat article URL
  const testUrl = 'https://www.dainikprabhat.com/adani-group-name-why-adanis-name-on-government-tank-indefinite-fast-of-young-man-started-in-mankivali/';
  console.log('Navigating to Dainik Prabhat article:', testUrl);
  await page.goto(testUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));

  const info = await page.evaluate(() => {
    const h1 = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : '';

    // Test detail_text_selector options
    const sel1 = document.querySelector('article p, main p'); // Current selector in db.js!
    const sel2 = document.querySelector('article, .entry-content, .post-content, main'); // Correct container selector!

    const paragraphs1 = sel1 ? Array.from(sel1.querySelectorAll('p')).map(p => p.textContent.trim()) : [];
    const paragraphs2 = sel2 ? Array.from(sel2.querySelectorAll('p')).map(p => p.textContent.trim()).filter(Boolean) : [];

    return {
      h1,
      sel1TagName: sel1 ? sel1.tagName : 'NULL',
      sel1TextContentLength: sel1 ? sel1.textContent.trim().length : 0,
      paragraphsCountWithSel1: paragraphs1.length,
      sel2TagName: sel2 ? sel2.tagName : 'NULL',
      paragraphsCountWithSel2: paragraphs2.length,
      paragraphsSnippetWithSel2: paragraphs2.slice(0, 4).join('\n\n')
    };
  });

  console.log('Prabhat Article Inspection:\n', JSON.stringify(info, null, 2));
  await browser.close();
}

testPrabhat();
