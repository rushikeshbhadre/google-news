const puppeteer = require('puppeteer');

async function testPudhariApi() {
    console.log('🚀 Checking Quintype/Pudhari API requests and detail page structure...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    
    const apiRequests = [];
    page.on('request', req => {
        if (req.url().includes('/api/') || req.url().includes('collection') || req.url().includes('stories')) {
            apiRequests.push(req.url());
        }
    });

    await page.goto('https://pudhari.news/pimpri-chinchwad', { waitUntil: 'networkidle2', timeout: 30000 });

    console.log('Captured API Requests:', apiRequests);

    // Test a detail page
    const detailUrl = 'https://pudhari.news/pimpri-chinchwad/dr-d-y-patil-condolence-meeting-pimpri-sb97';
    console.log('Navigating to detail URL:', detailUrl);
    await page.goto(detailUrl, { waitUntil: 'domcontentloaded' });

    const detailData = await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        const time = document.querySelector('time') || document.querySelector('[data-testid="story-published-at"]');
        const img = document.querySelector('meta[property="og:image"]') || document.querySelector('img[src*="gumlet"]');
        const text = document.querySelector('.story-content, [data-testid="story-element-text"], article');
        return {
            headline: h1 ? h1.textContent.trim() : null,
            date: time ? time.textContent.trim() : null,
            image: img ? (img.content || img.src) : null,
            textSnippet: text ? text.textContent.trim().slice(0, 300) : null
        };
    });

    console.log('Detail Data Extracted:', JSON.stringify(detailData, null, 2));

    await browser.close();
}

testPudhariApi();
