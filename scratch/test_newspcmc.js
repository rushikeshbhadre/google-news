const puppeteer = require('puppeteer');

async function testNewspcmc() {
    console.log('🚀 Inspecting DOM structure of newspcmc.com...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    
    await page.goto('https://newspcmc.com/?cat=5', { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    const cardsInfo = await page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('article, .post, .entry, .td_module_wrap, .archive-post, .news-item'));
        return cards.slice(0, 5).map(c => {
            const headingEl = c.querySelector('h2 a, h3 a, .entry-title a, .post-title a');
            const imgEl = c.querySelector('img');
            const tagEl = c.querySelector('.category, .cat-links, .entry-category');
            const dateEl = c.querySelector('time, .entry-date, .post-date');
            return {
                cardClass: c.className,
                heading: headingEl ? headingEl.textContent.trim() : null,
                url: headingEl ? headingEl.href : null,
                img: imgEl ? (imgEl.src || imgEl.getAttribute('data-src')) : null,
                tag: tagEl ? tagEl.textContent.trim() : null,
                date: dateEl ? dateEl.textContent.trim() : null
            };
        });
    });

    console.log('Detected Cards:', JSON.stringify(cardsInfo, null, 2));

    if (cardsInfo[0] && cardsInfo[0].url) {
        console.log('Testing detail page:', cardsInfo[0].url);
        await page.goto(cardsInfo[0].url, { waitUntil: 'domcontentloaded' });
        const detailInfo = await page.evaluate(() => {
            const h1 = document.querySelector('h1');
            const img = document.querySelector('meta[property="og:image"], .post-single img, .entry-content img, .single-post img');
            const textEl = document.querySelector('.entry-content, .post-content, .td-post-content, article');
            return {
                headline: h1 ? h1.textContent.trim() : null,
                image: img ? (img.content || img.src) : null,
                textSnippet: textEl ? textEl.textContent.trim().slice(0, 200) : null
            };
        });
        console.log('Detail Page Info:', JSON.stringify(detailInfo, null, 2));
    }

    await browser.close();
}

testNewspcmc();
