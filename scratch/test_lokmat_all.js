const puppeteer = require('puppeteer');

async function testLokmatAll() {
    console.log('🚀 Testing Lokmat multi-page scraping...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    for (let pageNum = 1; pageNum <= 5; pageNum++) {
        const url = pageNum === 1 
            ? 'https://www.lokmat.com/pimpri-chinchwad/' 
            : `https://www.lokmat.com/pimpri-chinchwad/page/${pageNum}/`;
        
        console.log(`[Page ${pageNum}/5] Loading: ${url}`);
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const pageArticles = await page.evaluate(() => {
            const links = Array.from(document.querySelectorAll('a[href*="/pimpri-chinchwad/"]'));
            const items = [];
            const seen = new Set();
            links.forEach(a => {
                const href = a.href;
                const text = a.textContent.trim();
                if (href && !href.endsWith('/pimpri-chinchwad/') && !href.includes('#') && text.length > 15 && !seen.has(href)) {
                    seen.add(href);
                    const img = a.querySelector('img') || a.parentElement?.querySelector('img') || a.parentElement?.parentElement?.querySelector('img');
                    const imgSrc = img ? (img.getAttribute('data-src') || img.getAttribute('data-original') || img.src) : '';
                    items.push({
                        title: text,
                        url: href,
                        img: imgSrc
                    });
                }
            });
            return items;
        });

        console.log(`  ✅ Discovered ${pageArticles.length} articles on Page ${pageNum}`);
        if (pageArticles.length > 0) {
            console.log(`     Sample: "${pageArticles[0].title.slice(0, 40)}..." -> ${pageArticles[0].url}`);
        }
    }

    await browser.close();
}

testLokmatAll();
