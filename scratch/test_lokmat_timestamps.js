const puppeteer = require('puppeteer');

async function testLokmatTimestamps() {
    console.log('🚀 Inspecting Lokmat Detail Page Timestamp elements...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    const urls = [
        'https://www.lokmat.com/pimpri-chinchwad/pimpari-chinchwad-news-jijau-flyover-in-bhosari-a-headache-for-citizens-a-a1008/',
        'https://www.lokmat.com/pimpri-chinchwad/crime-news-a-breach-of-trust-husband-embezzles-rs-79500-while-ignoring-wife-a-a1008/'
    ];

    for (const url of urls) {
        console.log('\nTesting URL:', url);
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const timeData = await page.evaluate(() => {
            const timeEl = document.querySelector('.publish-date, .time, .date, time, meta[property="article:published_time"]');
            const metaTime = document.querySelector('meta[property="article:published_time"]');
            const metaUpdated = document.querySelector('meta[property="article:modified_time"]');
            
            // Find all text containing "Updated:" or "Published:" or "IST" or "August" or "२०२६"
            const bodyText = document.body.innerText;
            const updatedMatch = bodyText.match(/(?:Updated|Published|प्रकाशित|अपडेट):\s*([^\n\r]+)/i);

            // Check meta tags
            return {
                metaPublished: metaTime ? metaTime.content : null,
                metaModified: metaUpdated ? metaUpdated.content : null,
                timeElText: timeEl ? (timeEl.content || timeEl.textContent.trim()) : null,
                updatedMatch: updatedMatch ? updatedMatch[0] : null,
                allTimeClasses: Array.from(document.querySelectorAll('[class*="date"], [class*="time"]')).map(el => ({ class: el.className, text: el.textContent.trim() }))
            };
        });

        console.log('Extracted Timestamp Data:', JSON.stringify(timeData, null, 2));
    }

    await browser.close();
}

testLokmatTimestamps();
