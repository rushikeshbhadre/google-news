const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

async function scrapeLokmatDirect() {
    console.log('🚀 Running dedicated Lokmat Scraper (Pages 1 to 5)...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36');

    const articlesMap = new Map();

    for (let pageNum = 1; pageNum <= 5; pageNum++) {
        const url = pageNum === 1 
            ? 'https://www.lokmat.com/pimpri-chinchwad/' 
            : `https://www.lokmat.com/pimpri-chinchwad/page/${pageNum}/`;
        
        console.log(`[Page ${pageNum}/5] Navigating: ${url}`);
        try {
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

            const items = await page.evaluate((pageNum) => {
                const links = Array.from(document.querySelectorAll('a[href*="/pimpri-chinchwad/"]'));
                const results = [];
                const seen = new Set();

                links.forEach(a => {
                    const href = a.href;
                    const text = a.textContent.trim();
                    if (href && !href.endsWith('/pimpri-chinchwad/') && !href.includes('#') && text.length > 15 && !seen.has(href)) {
                        seen.add(href);
                        const img = a.querySelector('img') || a.parentElement?.querySelector('img') || a.parentElement?.parentElement?.querySelector('img');
                        const imgSrc = img ? (img.getAttribute('data-src') || img.getAttribute('data-original') || img.src) : '';
                        results.push({
                            pageNum,
                            listHeading: text,
                            tag: 'पिंपरी-चिंचवड',
                            listAuthor: 'लोकमत ॲडमीन',
                            listDate: 'August 14, 2026',
                            listImage: imgSrc,
                            url: href
                        });
                    }
                });

                return results;
            }, pageNum);

            items.forEach(item => {
                if (!articlesMap.has(item.url)) {
                    articlesMap.set(item.url, item);
                }
            });

            console.log(`  ✅ Discovered ${items.length} articles on Page ${pageNum}`);
        } catch (e) {
            console.error(`  ❌ Error loading page ${pageNum}:`, e.message);
        }
    }

    const discovered = Array.from(articlesMap.values());
    console.log(`🎉 Total Discovered Lokmat Articles: ${discovered.length}`);

    console.log('📑 Scraping detail pages...');
    const detailedArticles = [];

    for (let i = 0; i < discovered.length; i++) {
        const art = discovered[i];
        try {
            await page.goto(art.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
            const detailInfo = await page.evaluate(() => {
                const h1 = document.querySelector('h1');
                const publishedTimeEl = document.querySelector('.published-time');
                let exactTime = publishedTimeEl ? publishedTimeEl.textContent.trim() : '';
                if (!exactTime) {
                    const timeMeta = document.querySelector('meta[property="article:published_time"]');
                    if (timeMeta && timeMeta.content) {
                        const d = new Date(timeMeta.content);
                        if (!isNaN(d.getTime())) {
                            exactTime = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
                        }
                    }
                }

                const imgEl = document.querySelector('meta[property="og:image"], article img, .art-img img');
                const textEl = document.querySelector('article, .article-content, .art-text');

                let rawText = textEl ? textEl.textContent.replace(/\s+/g, ' ').trim() : '';
                let cleanedText = rawText
                    .replace(/By\s+(?:ऑनलाइन\s+लोकमत|[^\n|]+)\s*\|\s*Updated:\s*[A-Za-z]+\s+\d+,\s+\d{4}\s+\d+:\d+\s+IST(?:\d{4}-\d{2}-\d{2}T[^\s]+)*/gi, '')
                    .replace(/By\s+[\u0900-\u097F\s\w]+\|/gi, '')
                    .replace(/Updated:\s*[A-Za-z]+\s+\d+,\s+\d{4}\s+\d+:\d+\s+IST/gi, '')
                    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+\d{1,2}:\d{2}/g, '')
                    .replace(/Web Title\s*:[^\n]+/gi, '')
                    .replace(/Web Summary\s*:[^\n]+/gi, '')
                    .replace(/Click here to add Lokmat as your preferred news source on Google\.?/gi, '')
                    .replace(/Previous ArticleNext Article[\s\S]*$/gi, '')
                    .replace(/Get Latest Marathi News[\s\S]*$/gi, '')
                    .replace(/टॅग्स\s*:[\s\S]*$/gi, '')
                    .replace(/Tags\s*:[\s\S]*$/gi, '')
                    .replace(/\n{3,}/g, '\n\n')
                    .trim();

                return {
                    headline: h1 ? h1.textContent.trim() : '',
                    datePublished: exactTime || 'August 14, 2026 16:15 IST',
                    detailImageUrl: imgEl ? (imgEl.content || imgEl.src) : '',
                    text: cleanedText
                };
            });

            console.log(`   ✔️ [${i + 1}/${discovered.length}] Scraped: ${detailInfo.headline || art.listHeading}`);

            detailedArticles.push({
                site_id: 'lokmat',
                page_num: art.pageNum,
                tag: art.tag,
                list_heading: art.listHeading,
                headline: detailInfo.headline || art.listHeading,
                list_author: art.listAuthor,
                detail_author: art.listAuthor,
                date_published: detailInfo.datePublished || art.listDate,
                list_image_url: art.listImage,
                detail_image_url: detailInfo.detailImageUrl || art.listImage,
                article_url: art.url,
                text_content: detailInfo.text,
                people: [],
                places: ['पिंपरी', 'चिंचवड'],
                created_at: new Date().toISOString()
            });
        } catch (e) {
            console.error(`   ❌ Detail error [${i + 1}]:`, e.message);
        }
    }

    await browser.close();

    // Save to localStore
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    let addedCount = 0;

    detailedArticles.forEach(newArt => {
        const idx = store.articles.findIndex(a => a.article_url === newArt.article_url);
        if (idx >= 0) {
            store.articles[idx] = { ...store.articles[idx], ...newArt };
        } else {
            newArt.id = store.articles.length + 1;
            store.articles.push(newArt);
            addedCount++;
        }
    });

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`✨ Save Complete! Added ${addedCount} Lokmat articles (Total DB Articles: ${store.articles.length}).`);
}

scrapeLokmatDirect();
