const puppeteer = require('puppeteer');

async function inspectLokmatCards() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  await page.goto('https://www.lokmat.com/pimpri-chinchwad/', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 3000));

  const cardDetails = await page.evaluate(() => {
    // Find all links that point to an article (Lokmat articles contain '-a-a' or '-a' before html/slash)
    const links = Array.from(document.querySelectorAll('a')).filter(a => {
      const href = a.getAttribute('href') || '';
      return href.includes('/pimpri-chinchwad/') || href.includes('-a-a') || href.includes('-a');
    });

    const cardStructures = links.map(a => {
      let card = a.parentElement;
      while (card && !card.classList.contains('news-card') && !card.tagName.match(/ARTICLE|FIGURE|LI/) && !card.className.includes('col') && card.parentElement && card.parentElement !== document.body) {
        card = card.parentElement;
      }
      const titleEl = card ? card.querySelector('h1, h2, h3, h4, .title, a') : a;
      const imgEl = card ? card.querySelector('img') : null;
      const timeEl = card ? card.querySelector('time, .date, .time, [class*="date"]') : null;

      return {
        cardTag: card ? card.tagName : '',
        cardClass: card ? card.className : '',
        linkHref: a.getAttribute('href'),
        linkText: a.textContent.trim(),
        titleText: titleEl ? titleEl.textContent.trim() : '',
        imgSrc: imgEl ? (imgEl.getAttribute('src') || imgEl.getAttribute('data-src') || imgEl.getAttribute('data-lazy-src') || '') : '',
        timeText: timeEl ? timeEl.textContent.trim() : ''
      };
    }).filter(c => c.linkHref && c.linkText && c.linkText.length > 10);

    return cardStructures;
  });

  console.log('Discovered Lokmat Cards:', JSON.stringify(cardDetails.slice(0, 15), null, 2));
  await browser.close();
}

inspectLokmatCards();
