const puppeteer = require('puppeteer');

async function testLokmatCards() {
    console.log('🚀 Testing Lokmat card container selectors...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    
    await page.goto('https://www.lokmat.com/pimpri-chinchwad/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    const cardInfo = await page.evaluate(() => {
        const containers = Array.from(document.querySelectorAll('figure, .news-card, article, .post-block, .list-item, div[class*="news"], div[class*="card"]'));
        return containers.map(c => {
            const a = c.querySelector('a[href*="/pimpri-chinchwad/"]');
            const h = c.querySelector('h1, h2, h3, figcaption, .title') || a;
            const img = c.querySelector('img');
            return {
                containerClass: c.className,
                title: h ? h.textContent.trim() : null,
                url: a ? a.href : null,
                img: img ? (img.getAttribute('data-src') || img.getAttribute('data-original') || img.src) : null
            };
        }).filter(x => x.url && x.title && x.title.length > 10 && !x.url.endsWith('/pimpri-chinchwad/'));
    });

    console.log('Found Container Cards:', cardInfo.length);
    console.log('Sample Container Cards:', JSON.stringify(cardInfo.slice(0, 5), null, 2));

    await browser.close();
}

testLokmatCards();
