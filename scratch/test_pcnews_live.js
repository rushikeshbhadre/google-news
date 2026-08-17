const puppeteer = require('puppeteer');

async function testPcNewsLive() {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
        const page = await browser.newPage();
        await page.goto('https://pcnews.in/category/pcmc', { waitUntil: 'domcontentloaded', timeout: 30000 });

        const htmlDump = await page.evaluate(() => {
            const firstCard = document.querySelector('.post--item');
            if (!firstCard) return 'No .post--item found!';

            const allLinks = Array.from(firstCard.querySelectorAll('a')).map(a => ({
                text: a.textContent.trim(),
                href: a.getAttribute('href'),
                className: a.className
            }));

            const allHeadings = Array.from(firstCard.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(h => ({
                text: h.textContent.trim(),
                tagName: h.tagName,
                className: h.className,
                innerHtml: h.innerHTML
            }));

            return {
                cardHtml: firstCard.outerHTML.slice(0, 1000),
                allLinks,
                allHeadings
            };
        });

        console.log('DOM Dump:', JSON.stringify(htmlDump, null, 2));

    } catch (e) {
        console.error('Error testing pcnews:', e.message);
    } finally {
        await browser.close();
    }
}

testPcNewsLive();
