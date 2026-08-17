const puppeteer = require('puppeteer');

async function testPrabhatDetail() {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        const detailUrl = 'https://www.dainikprabhat.com/pune-nashik-highway-relief-from-traffic-congestion-in-sight-land-acquisition-marking-for-the-nashik-phata-khed-elevated-corridor-has-begun/';
        console.log('Testing Detail Page:', detailUrl);
        await page.goto(detailUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const detailDump = await page.evaluate(() => {
            const h1 = document.querySelector('h1');
            const time = document.querySelector('time, .date, span');
            const img = document.querySelector('meta[property="og:image"], img[src*="oraclecloud"]');
            const paragraphs = Array.from(document.querySelectorAll('article p, main p, div p'))
                .map(p => p.textContent.trim()).filter(p => p.length > 20);

            return {
                headline: h1 ? h1.textContent.trim() : '',
                imgUrl: img ? (img.getAttribute('content') || img.getAttribute('src')) : '',
                paragraphCount: paragraphs.length,
                sampleText: paragraphs.slice(0, 3).join('\n\n')
            };
        });

        console.log('Detail Dump:', JSON.stringify(detailDump, null, 2));

    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        await browser.close();
    }
}

testPrabhatDetail();
