const puppeteer = require('puppeteer');

async function inspectPclive7DOM() {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  console.log("Navigating to https://pclive7.com/?p=105954 ...");
  await page.goto('https://pclive7.com/?p=105954', { waitUntil: 'domcontentloaded', timeout: 30000 });

  const domInfo = await page.evaluate(() => {
    const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
    const pubTime = document.querySelector('meta[property="article:published_time"]')?.getAttribute('content');
    const authorMeta = document.querySelector('meta[name="author"]')?.getAttribute('content');

    const entryContent = document.querySelector('.entry-content, .post-content, article');
    let shareElements = [];
    if (entryContent) {
      shareElements = Array.from(entryContent.querySelectorAll('*')).filter(el => {
        return (el.textContent || '').includes('Share') || (el.textContent || '').includes('शेअर');
      }).map(el => ({
        tag: el.tagName,
        className: el.className,
        text: el.textContent.trim().substring(0, 50)
      }));
    }

    const strongs = Array.from(document.querySelectorAll('strong, p strong, div strong')).map(s => ({
      text: s.textContent.trim(),
      length: s.textContent.trim().length
    })).filter(s => s.text.includes('प्रतिनिधी') || s.text.includes('Pclive7.com') || s.text.includes('ब्युरो'));

    return {
      ogTitle,
      pubTime,
      authorMeta,
      shareElements: shareElements.slice(0, 10),
      strongs: strongs.slice(0, 10)
    };
  });

  console.log("DOM Inspection Info:", JSON.stringify(domInfo, null, 2));

  await browser.close();
}

inspectPclive7DOM();
