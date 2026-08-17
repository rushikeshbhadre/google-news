const puppeteer = require('puppeteer');

/**
 * 4-Tier Zero-Noise Article Text Cleaning Engine
 * Completely purges Devanagari/Marathi interjected recommendation links, cross-links, and app/promo footers
 */
function cleanArticleBodyText(fullText) {
    if (!fullText) return '';

    const lines = fullText.split('\n');

    // Exhaustive Marathi cross-link & interjection noise lexicon (Starts of lines)
    const noisePrefixRegex = /^(?:<ctrl42>|<ctrl42>call|<ctrl42>call:|<ctrl42>call:default_api)?\s*(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|हेसुद्धा\s*वाचा|हे\s*सुद्धा\s*वाचा|हेदेखील\s*पाहा|हे\s*देखील\s*पहा|हेदेखील\s*पहा|हे\s*ही\s*पाहा|हेही\s*पाहा|हेही\s*पहा|हे\s*वाचलंत\s*का|हे\s*वाचले\s*का|हे\s*वाचलत\s*का|संबंधित\s*बातमी|संबंधित\s*बातम्या|संबंधित\s*लेख|महत्त्वाच्या\s*बातम्या|ताज्या\s*बातम्या|आणखी\s*वाचा|अजून\s*वाचा|पुढील\s*बातमी|वाचा\s*:|नक्की\s*वाचा\s*:|हे\s*ही\s*नक्की\s*वाचा|हेही\s*नक्की\s*वाचा)/i;

    // Direct check for lines containing any Devanagari cross-link trigger followed by colon/headline
    const crossLinkCheckRegex = /(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|हेसुद्धा\s*वाचा|हे\s*सुद्धा\s*वाचा|हेदेखील\s*पाहा|हे\s*देखील\s*पहा|हेही\s*पाहा|हेही\s*पहा|हे\s*वाचलंत\s*का|संबंधित\s*बातमी|संबंधित\s*बातम्या)\s*:/i;

    // Inline Devanagari cross-link replacement triggers
    const noiseInlineRegex = /(?:<ctrl42>|<ctrl42>call|<ctrl42>call:|<ctrl42>call:default_api)?\s*(?:हेही\s*वाचा|हे\s*ही\s*वाचा|हेदेखील\s*वाचा|हे\s*देखील\s*वाचा|हेसुद्धा\s*वाचा|हे\s*सुद्धा\s*वाचा|हेदेखील\s*पाहा|हे\s*देखील\s*पहा|हे\s*ही\s*पाहा|हेही\s*पाहा|हेही\s*पहा|हे\s*वाचलंत\s*का|हे\s*वाचले\s*का|हे\s*वाचलत\s*का|संबंधित\s*बातमी|संबंधित\s*बातम्या|संबंधित\s*लेख|हे\s*ही\s*नक्की\s*वाचा|हेही\s*नक्की\s*वाचा)\s*:?[^\n]+/gi;

    const filteredLines = [];

    for (let rawLine of lines) {
        let line = rawLine.trim();
        if (!line) continue;

        const authorLineRegex = /^[\u0900-\u097F\s\w,–-]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष\s*संवाद|वार्ताहर|साम\s*टीव्ही|साम\s*टिव्ही|साम\s*न्यूज|साम)\s*$/i;
        const shabnamReporterRegex = /^[\u0900-\u097F\s\w|–-]*शबनम\s*न्यूज[\u0900-\u097F\s\w|–-]*$/i;

        // Skip line completely if it starts with or contains any Marathi cross-link recommendation trigger or author signature
        if (noisePrefixRegex.test(line) || crossLinkCheckRegex.test(line) || authorLineRegex.test(line) || shabnamReporterRegex.test(line) || line.includes('शबनम न्यूज | प्रतिनिधी') || line.includes('शबनम न्यूज')) {
            continue;
        }

        // Purge inline triggers and any appended interjected headline text
        line = line.replace(noiseInlineRegex, '').replace(/^(?:Share|शेअर)\s*:?\s*/gi, '').trim();

        // Footer / App / Promotional boilerplate removal
        if (
            line.includes('लोकल ते ग्लोबल बातम्यांसाठी डाऊनलोड करा') ||
            (line.includes('Pudhari') && line.includes('excited to announce')) ||
            line.includes('Stay updated with the latest news at your fingertips') ||
            line.includes('Android and iOS Download now') ||
            (line.includes('सकाळ') && line.includes('सदस्य व्हा')) ||
            line.includes('सकाळ प्राईम डील्स') ||
            line.includes('Read latest Marathi news') ||
            line.includes('Watch Live Streaming on Esakal') ||
            line.includes('Download the Esakal Marathi news Channel app') ||
            line.includes('And Live taja batmya on Esakal Mobile App') ||
            line.includes('Breaking news from India, Pune, Mumbai') ||
            line.includes('Get Latest') ||
            line.includes('hyperlocal news from all cities of Maharashtra') ||
            line.includes('Maharashtra News and Live Marathi News Headlines') ||
            line.includes('व्हॉट्सॲप चॅनेल') ||
            line.includes('व्हॉट्सॲप चॅनल') ||
            line.includes('टेलिग्राम चॅनेल') ||
            line.includes('फेसबुक पेज')
        ) {
            continue;
        }

        if (line) {
            filteredLines.push(line);
        }
    }

    let cleaned = filteredLines.join('\n\n');

    cleaned = cleaned
        .replace(/लोकल ते ग्लोबल बातम्यांसाठी डाऊनलोड करा[\s\S]*$/gi, '')
        .replace(/&#39;Pudhari&#39; is excited to announce[\s\S]*$/gi, '')
        .replace(/'Pudhari' is excited to announce[\s\S]*$/gi, '')
        .replace(/Stay updated with the latest news at your fingertips[\s\S]*$/gi, '')
        .replace(/Android and iOS Download now and stay updated[\s\S]*$/gi, '')
        .replace(/and stay updated, anytime, anywhere\./gi, '')
        .replace(/सकाळ(?:\&#43;|\+)\s*चे सदस्य व्हा[\s\S]*$/gi, '')
        .replace(/शॉपिंगसाठी\s*(?:\&#39;|')सकाळ प्राईम डील्स(?:\&#39;|')[\s\S]*$/gi, '')
        .replace(/Read latest Marathi news,\s*Watch Live Streaming on Esakal[\s\S]*$/gi, '')
        .replace(/Get Latest\s*Marathi News[\s\S]*$/gi, '')
        .replace(/Get Latest[\s\S]*hyperlocal news[\s\S]*$/gi, '')
        .replace(/Breaking news from India,\s*Pune,\s*Mumbai[\s\S]*$/gi, '')
        .replace(/Download the Esakal Marathi news Channel app[\s\S]*$/gi, '')
        .replace(/And Live taja batmya on Esakal Mobile App[\s\S]*$/gi, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    return cleaned;
}

/**
 * Universal Puppeteer Base Engine for Scraping News Sites
 */
class BaseScraper {
    constructor(options = {}) {
        this.batchSize = options.batchSize || 5;
        this.navigationTimeout = options.navigationTimeout || 60000;
        this.userAgent = options.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36';
    }

    async createBrowser() {
        return await puppeteer.launch({
            headless: "new",
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--disable-gpu'
            ]
        });
    }

    /**
     * Executes multi-page traversal using site config
     */
    async collectCategoryArticles(browser, siteConfig, totalPages, logCallback) {
        const isQuintype = siteConfig.id === 'pudhari' || siteConfig.id === 'esakal' || siteConfig.id === 'saamtv' || (siteConfig.url_pattern && siteConfig.url_pattern.includes('/api/v1/stories'));
        
        if (isQuintype) {
            logCallback(`🚀 [${siteConfig.name}] Fetching ${totalPages} pages using Quintype API...`);
            const articlesMap = new Map();

            let baseHost = 'https://pudhari.news/';
            let apiSection = 'section-slug=pimpri-chinchwad';

            if (siteConfig.id === 'esakal') {
                baseHost = 'https://www.esakal.com/';
                apiSection = 'topic=pimpri-chinchwad';
            } else if (siteConfig.id === 'saamtv') {
                baseHost = 'https://saamtv.esakal.com/';
                apiSection = 'topic=pimpri-chinchwad';
            }

            for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
                const offset = (pageNum - 1) * 10;
                const apiUrl = `${baseHost}api/v1/stories?${apiSection}&limit=10&offset=${offset}`;
                logCallback(`[पेज ${pageNum}/${totalPages}] Quintype API: ${apiUrl}`);

                try {
                    const res = await fetch(apiUrl);
                    const data = await res.json();
                    const stories = data.stories || [];

                    let added = 0;
                    stories.forEach(story => {
                        const articleUrl = baseHost + story.slug;
                        const pubDate = story['published-at'] 
                            ? new Date(story['published-at']).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
                            : '';
                        const heroImgKey = story['hero-image-s3-key'];
                        const heroImg = heroImgKey ? `https://gumlet.assettype.com/${heroImgKey}` : '';

                        if (!articlesMap.has(articleUrl)) {
                            articlesMap.set(articleUrl, {
                                pageNum,
                                listHeading: story.headline,
                                tag: 'पिंपरी-चिंचवड',
                                listAuthor: story['author-name'] || `${siteConfig.name} वृत्तसेवा`,
                                listDate: pubDate,
                                listImage: heroImg,
                                url: articleUrl,
                                slug: story.slug
                            });
                            added++;
                        }
                    });

                    logCallback(`  ✅ पेज ${pageNum} वरून ${added} नवीन बातम्या गोळा झाल्या.`);
                } catch (err) {
                    logCallback(`  ❌ पेज ${pageNum} उघडताना त्रुटी: ${err.message}`);
                }
            }

            return Array.from(articlesMap.values());
        }

        if (siteConfig.id === 'prabhat') {
            logCallback(`🚀 [Dainik Prabhat] Infinite Scrolling enabled. Loading ${totalPages} page(s) of content...`);
            const page = await browser.newPage();
            await page.setUserAgent(this.userAgent);
            const categoryUrl = siteConfig.base_url;
            logCallback(`Navigating to Dainik Prabhat: ${categoryUrl}`);
            await page.goto(categoryUrl, { waitUntil: 'domcontentloaded', timeout: this.navigationTimeout });

            const scrollTimes = Math.max(1, totalPages - 1);
            for (let s = 1; s <= scrollTimes; s++) {
                logCallback(`Scrolling down to trigger page ${s + 1} content...`);
                await page.evaluate(async () => {
                    await new Promise((resolve) => {
                        let totalHeight = 0;
                        const distance = 400;
                        const timer = setInterval(() => {
                            const scrollHeight = document.body.scrollHeight;
                            window.scrollBy(0, distance);
                            totalHeight += distance;
                            if (totalHeight >= scrollHeight || totalHeight >= 4000) {
                                clearInterval(timer);
                                resolve();
                            }
                        }, 200);
                    });
                });
                await new Promise(r => setTimeout(r, 2500));
            }

            const itemsData = await page.evaluate((selectors) => {
                const cards = Array.from(document.querySelectorAll(selectors.card_selector));
                return cards.map(card => {
                    const titleEl = card.querySelector('a[href] h3, a[href] h2, a[href] h1, a[href]');
                    const heading = titleEl ? titleEl.textContent.trim() : '';
                    const linkEl = card.querySelector('a[href]');
                    let href = linkEl ? linkEl.getAttribute('href') : '';
                    if (href && !href.startsWith('http')) {
                        href = 'https://www.dainikprabhat.com' + (href.startsWith('/') ? '' : '/') + href;
                    }
                    const imgEl = card.querySelector('img');
                    const listImage = imgEl ? (imgEl.getAttribute('src') || imgEl.getAttribute('data-src')) : '';

                    return {
                        pageNum: 1,
                        listHeading: heading,
                        tag: 'पिंपरी-चिंचवड',
                        listAuthor: 'दैनिक प्रभात वृत्तसेवा',
                        listDate: '',
                        listImage,
                        url: href
                    };
                }).filter(item => item.url && item.listHeading && item.url.includes('dainikprabhat.com/'));
            }, siteConfig);

            const articlesMap = new Map();
            itemsData.forEach(item => {
                if (!articlesMap.has(item.url)) {
                    articlesMap.set(item.url, item);
                }
            });

            await page.close();
            logCallback(`  ✅ Dainik Prabhat स्क्रोलिंग करून एकूण ${articlesMap.size} बातम्या गोळा झाल्या.`);
            return Array.from(articlesMap.values());
        }

        const page = await browser.newPage();
        await page.setUserAgent(this.userAgent);
        const articlesMap = new Map();

        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
            let url = siteConfig.url_pattern.replace('{page_num}', pageNum).replace('{page}', pageNum);
            if (pageNum === 1 && siteConfig.base_url) {
                url = siteConfig.base_url;
            }
            try {
                const waitUntil = 'domcontentloaded';
                await page.goto(url, { waitUntil, timeout: this.navigationTimeout });
                if (siteConfig.id === 'lokmat') {
                    await new Promise(r => setTimeout(r, 2500));
                }

                const itemsData = await page.evaluate((selectors, pageNum) => {
                    const cards = Array.from(document.querySelectorAll(selectors.card_selector));
                    return cards.map(card => {
                        const isNoise = card.closest('footer, header, nav, .tdb-author-box, .td-post-sharing, .tdb_single_related_posts');
                        if (isNoise) return null;

                        let href = '';
                        let heading = '';

                        if (card.tagName === 'A') {
                            href = card.getAttribute('href') || '';
                            heading = card.getAttribute('title') || card.textContent.trim();
                        } else {
                            const titleEl = card.querySelector(selectors.title_selector) || card.querySelector('a');
                            heading = titleEl ? (titleEl.getAttribute('title') || titleEl.textContent.trim()) : '';
                            const a = card.querySelector('a[href*="-a"]') || card.querySelector('a');
                            href = a ? a.getAttribute('href') : '';
                        }

                        if (heading) {
                            heading = heading.replace(/\s*-\s*Marathi News\s*\|.*$/gi, '').replace(/\s*\|.*$/gi, '').trim();
                        }

                        if (href && !href.startsWith('http')) {
                            const origin = window.location.origin;
                            href = origin + (href.startsWith('/') ? '' : '/') + href;
                        }

                        // Filter out non-article URLs for Lokmat (e.g. section links /page/2/ or topic pages)
                        if (selectors.id === 'lokmat') {
                            const isArticleUrl = href.includes('-a-a') || href.includes('-a') || /\/pimpri-chinchwad\/[a-z0-9-]+-a\d+/i.test(href) || /\/pune\/[a-z0-9-]+-a\d+/i.test(href);
                            if (!isArticleUrl) return null;
                        }

                        const catEl = selectors.category_selector ? card.querySelector(selectors.category_selector) : null;
                        const tag = catEl ? catEl.textContent.trim() : '';

                        const authorEl = selectors.author_selector ? card.querySelector(selectors.author_selector) : null;
                        const listAuthor = authorEl ? authorEl.textContent.replace(/[-–\s]+$/, '').trim() : '';

                        const dateEl = selectors.date_selector ? card.querySelector(selectors.date_selector) : null;
                        const listDate = dateEl ? dateEl.textContent.trim() : '';

                        const imgEl = selectors.image_selector ? card.querySelector(selectors.image_selector) : null;
                        let listImage = '';
                        if (imgEl) {
                            listImage = imgEl.getAttribute('data-img-url') || imgEl.getAttribute('data-src') || imgEl.getAttribute('src') || '';
                            if (listImage && !listImage.startsWith('http')) {
                                const origin = window.location.origin;
                                listImage = origin + (listImage.startsWith('/') ? '' : '/') + listImage;
                            }
                        }

                        return {
                            pageNum,
                            listHeading: heading,
                            tag,
                            listAuthor,
                            listDate,
                            listImage,
                            url: href
                        };
                    }).filter(item => item && item.url && item.listHeading && item.listHeading.length > 5);
                }, siteConfig, pageNum);

                let added = 0;
                itemsData.forEach(item => {
                    if (!articlesMap.has(item.url)) {
                        articlesMap.set(item.url, item);
                        added++;
                    }
                });

                logCallback(`  ✅ पेज ${pageNum} वरून ${added} नवीन बातम्या गोळा झाल्या.`);
            } catch (err) {
                logCallback(`  ❌ पेज ${pageNum} उघडताना त्रुटी: ${err.message}`);
            }
        }

        await page.close();
        return Array.from(articlesMap.values());
    }

    /**
     * Executes parallel batch scraping for article details
     */
    async scrapeDetailsBatch(browser, articles, siteConfig, logCallback) {
        logCallback(`📑 प्रत्येक बातमीच्या पानावर जाऊन सविस्तर माहिती स्क्रॅप करत आहे (Batch Size: ${this.batchSize})...`);
        const results = [];

        const isQuintype = siteConfig.id === 'pudhari' || siteConfig.id === 'esakal' || siteConfig.id === 'saamtv' || (siteConfig.url_pattern && siteConfig.url_pattern.includes('/api/v1/stories'));

        if (isQuintype) {
            let baseHost = 'https://pudhari.news/';
            if (siteConfig.id === 'esakal') baseHost = 'https://www.esakal.com/';
            else if (siteConfig.id === 'saamtv') baseHost = 'https://saamtv.esakal.com/';

            for (let i = 0; i < articles.length; i += this.batchSize) {
                const batch = articles.slice(i, i + this.batchSize);
                logCallback(`➡️ [${i + 1} ते ${Math.min(i + this.batchSize, articles.length)} / ${articles.length}] ${siteConfig.name} API Batch स्क्रॅप होत आहे...`);

                const batchPromises = batch.map(async (art, idx) => {
                    const currentNo = i + idx + 1;
                    try {
                        const detailUrl = `${baseHost}api/v1/stories-by-slug?slug=${encodeURIComponent(art.slug)}`;
                        const res = await fetch(detailUrl);
                        const data = await res.json();
                        const story = data.story || {};
                        let apiAuthor = story['author-name'] || (story.authors && story.authors[0] ? story.authors[0].name : '') || art.listAuthor || '';
                        let fieldReporterAuthor = '';

                        let fullText = '';
                        const storyCards = story.cards || [];
                        
                        storyCards.forEach((c) => {
                            (c['story-elements'] || []).forEach(el => {
                                // Skip Quintype also-read elements (type or subtype)
                                if (el.type === 'also-read' || el.subtype === 'also-read' || el['story-element-type'] === 'also-read') {
                                    return;
                                }

                                if (el.type === 'text' && el.text) {
                                    // Skip HTML blocks containing also-read card markup or embedded story links
                                    if (el.text.includes('also-read') || el.text.includes('also-read-m_headline') || el.text.includes('data-test-id="also-read"') || el.text.includes('arr--also-read-element') || el.text.includes('alsoread') || el.text.includes('story-element-card')) {
                                        return;
                                    }

                                    // Extract field reporter signature tag (e.g. <p><strong>अक्षय शिंदे, साम टीव्ही</strong></p> or <p><strong>संजय गडदे, मुंबई प्रतिनिधी</strong></p>)
                                    const authorHtmlMatch = el.text.match(/<(?:p|div|span|strong)[^>]*>\s*<strong>\s*([^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष\s*संवाद|वार्ताहर|साम\s*टीव्ही|साम\s*टिव्ही|साम\s*न्यूज|साम))\s*<\/strong>\s*<\/(?:p|div|span|strong)>/i)
                                       || el.text.match(/<strong>\s*([^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष\s*संवाद|वार्ताहर|साम\s*टीव्ही|साम\s*टिव्ही|साम\s*न्यूज|साम))\s*<\/strong>/i);

                                    let rawElementHtml = el.text;
                                    if (authorHtmlMatch) {
                                        if (!fieldReporterAuthor) {
                                            fieldReporterAuthor = authorHtmlMatch[1].replace(/<[^>]+>/g, '').trim();
                                        }
                                        // Remove author signature HTML tag block from body text
                                        rawElementHtml = rawElementHtml
                                            .replace(/<(?:p|div|span|strong)[^>]*>\s*<strong>\s*[^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष\s*संवाद|वार्ताहर|साम\s*टीव्ही|साम\s*टिव्ही|साम\s*न्यूज|साम)\s*<\/strong>\s*<\/(?:p|div|span|strong)>/gi, '')
                                            .replace(/<strong>\s*[^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष\s*संवाद|वार्ताहर|साम\s*टीव्ही|साम\s*टिव्ही|साम\s*न्यूज|साम)\s*<\/strong>/gi, '');
                                    }

                                    let plainText = rawElementHtml.replace(/<[^>]+>/g, '').trim();

                                    if (plainText) {
                                        fullText += plainText + '\n\n';
                                    }
                                }
                            });
                        });

                        const finalAuthor = fieldReporterAuthor || apiAuthor;

                        let cleanedText = cleanArticleBodyText(fullText);

                        const pubDate = story['published-at'] 
                            ? new Date(story['published-at']).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
                            : art.listDate;

                        const heroImgKey = story['hero-image-s3-key'];
                        const heroImg = heroImgKey ? `https://gumlet.assettype.com/${heroImgKey}` : art.listImage;

                        logCallback(`   ✔️ [${currentNo}/${articles.length}] Scraped: ${story.headline || art.listHeading}`);

                        return {
                            ...art,
                            site_id: siteConfig.id,
                            headline: story.headline || art.listHeading,
                            detail_author: finalAuthor,
                            date_published: pubDate,
                            detail_image_url: heroImg,
                            text: cleanedText
                        };
                    } catch (e) {
                        logCallback(`   ❌ एरर [${currentNo}] (${art.url}): ${e.message}`);
                        return null;
                    }
                });

                const batchRes = await Promise.all(batchPromises);
                batchRes.forEach(r => { if (r) results.push(r); });
            }

            return results;
        }

        const currentBatchSize = (siteConfig.id === 'shabnamnews' || siteConfig.id === 'lokmat') ? 3 : this.batchSize;
        for (let i = 0; i < articles.length; i += currentBatchSize) {
            const batch = articles.slice(i, i + currentBatchSize);
            logCallback(`➡️ [${i + 1} ते ${Math.min(i + currentBatchSize, articles.length)} / ${articles.length}] Batch स्क्रॅप होत आहे...`);

            const batchPromises = batch.map(async (art, idx) => {
                const currentNo = i + idx + 1;
                const tab = await browser.newPage();
                await tab.setUserAgent(this.userAgent);

                try {
                    await tab.goto(art.url, { waitUntil: 'domcontentloaded', timeout: this.navigationTimeout });

                    const detailData = await tab.evaluate((selectors) => {
                        // 1. HEADLINE EXTRACTION (DOM H1 FIRST TO PRESERVE FULL UNTRUNCATED TITLE)
                        let headline = '';
                        const headlineEl = (selectors && selectors.detail_headline_selector) ? document.querySelector(selectors.detail_headline_selector) : document.querySelector('h1.post-title.entry-title, h1[itemprop="headline"], h1.post-title, h1.entry-title, h1');
                        if (headlineEl && headlineEl.textContent) {
                            headline = headlineEl.textContent.trim();
                        }
                        if (!headline) {
                            const metaTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || document.querySelector('meta[name="twitter:title"]')?.getAttribute('content');
                            if (metaTitle && metaTitle.trim().length > 10) {
                                headline = metaTitle.split('|')[0].split('-')[0].trim();
                            }
                        }

                        // 2. METADATA-FIRST PUBLISHED DATE & TIME EXTRACTION (EXACT DATE, HOUR, MINUTE, SECOND)
                        let datePublished = '';
                        const metaTime = document.querySelector('meta[property="article:published_time"]')?.getAttribute('content')
                                      || document.querySelector('meta[name="publish-date"]')?.getAttribute('content')
                                      || document.querySelector('meta[property="og:updated_time"]')?.getAttribute('content')
                                      || document.querySelector('time[datetime]')?.getAttribute('datetime');
                        if (metaTime) {
                            try {
                                const d = new Date(metaTime);
                                if (!isNaN(d.getTime())) {
                                    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                                    const day = String(d.getDate()).padStart(2, '0');
                                    const month = months[d.getMonth()];
                                    const year = d.getFullYear();
                                    const hours = String(d.getHours()).padStart(2, '0');
                                    const mins = String(d.getMinutes()).padStart(2, '0');
                                    const secs = String(d.getSeconds()).padStart(2, '0');
                                    datePublished = `${day} ${month} ${year}, ${hours}:${mins}:${secs}`;
                                } else {
                                    datePublished = metaTime;
                                }
                            } catch (e) {
                                datePublished = metaTime;
                            }
                        }
                        if (!datePublished) {
                            const dateEl = (selectors && selectors.detail_date_selector) ? document.querySelector(selectors.detail_date_selector) : document.querySelector('time, .entry-date, .published-time, .post-date');
                            if (dateEl) datePublished = dateEl.content || dateEl.getAttribute('datetime') || dateEl.textContent.trim();
                        }

                        // 3. METADATA-FIRST AUTHOR EXTRACTION
                        let detailAuthor = '';
                        const metaAuthor = document.querySelector('meta[name="author"]')?.getAttribute('content') || document.querySelector('meta[property="article:author"]')?.getAttribute('content');
                        if (metaAuthor && !metaAuthor.toLowerCase().includes('admin')) {
                            detailAuthor = metaAuthor.trim();
                        }
                        if (!detailAuthor) {
                            const vcardEl = document.querySelector('.author.vcard [itemprop="name"], .author.vcard, span.author, .entry-author, a[href*="/author/"]');
                            if (vcardEl && vcardEl.textContent) {
                                const txt = vcardEl.textContent.replace(/^Posted\s*By\s*:?/i, '').replace(/^By\s*/i, '').trim();
                                if (txt && !txt.toLowerCase().includes('admin')) {
                                    detailAuthor = txt;
                                }
                            }
                        }

                        // Fallback: Check body text for field reporter signatures
                        const strongElements = Array.from(document.querySelectorAll('p strong, div strong, span.author-name, .story-element-text p strong, figcaption, strong'));
                        for (const el of strongElements) {
                            const strText = el.textContent ? el.textContent.trim() : '';
                            if (strText && strText.length < 80 && (strText.includes('प्रतिनिधी') || strText.includes('ब्युरो') || strText.includes('रिपोर्टर') || strText.includes('बातमीदार') || strText.includes('विशेष संवाद') || strText.includes('वार्ताहर') || strText.includes('Pclive7.com') || strText.includes('Pclive7'))) {
                                if (!detailAuthor || detailAuthor.toLowerCase().includes('admin')) {
                                    detailAuthor = strText.replace(/:-?\s*$/, '').trim();
                                }
                                break;
                            }
                        }

                        if (!detailAuthor && selectors.detail_author_selector) {
                            const authorEl = document.querySelector(selectors.detail_author_selector);
                            if (authorEl) detailAuthor = authorEl.textContent.replace(/^By\s*/i, '').replace(/[-–\s]+$/, '').trim();
                        }

                        if (!detailAuthor || detailAuthor.toLowerCase().includes('admin')) {
                            if (window.location.host.includes('pclive7')) {
                                detailAuthor = 'PCLIVE7 वृत्तसेवा';
                            }
                        }

                        // 4. MAIN BODY TEXT & NOISE PURGING
                        const metaImg = document.querySelector('meta[property="og:image"]');
                        const imgEl = selectors.detail_image_selector ? document.querySelector(selectors.detail_image_selector) : null;
                        let detailImageUrl = metaImg ? metaImg.getAttribute('content') : '';
                        if (!detailImageUrl && imgEl) {
                            detailImageUrl = imgEl.getAttribute('src') || imgEl.getAttribute('data-src') || '';
                        }
                        if (detailImageUrl && !detailImageUrl.startsWith('http')) {
                            const origin = window.location.origin;
                            detailImageUrl = origin + (detailImageUrl.startsWith('/') ? '' : '/') + detailImageUrl;
                        }

                        let textContainer = selectors.detail_text_selector ? document.querySelector(selectors.detail_text_selector) : document.querySelector('.prose, [class*="prose"], .entry-content, .post-content, article');
                        if (textContainer && textContainer.querySelector('.prose, [class*="prose"]')) {
                            textContainer = textContainer.querySelector('.prose, [class*="prose"]');
                        }
                        let text = '';
                        if (textContainer) {
                            const clone = textContainer.cloneNode(true);

                            // Remove non-article noise: scripts, styles, share buttons, tags, ads, comment boxes, related widgets & flex blocks
                            clone.querySelectorAll('style, script, iframe, .share-buttons, .sd-content, .jp-relatedposts, .sharedaddy, .heateor_sss_sharing_container, .heateor_sss_sharing_title, div[class*="heateor_sss"], .tag-cloud, .tags-links, .post-tags, a[rel="tag"], footer, header, .author.vcard, .post-meta, nav, .comments-area, ins, .adsbygoogle, div[class*="ad"], div[id*="ad"], a[href*="/tag/"], button, svg, time, a[href*="/author/"], a[data-test-id="also-read"], a[aria-label="also-read"], .arr--also-read-element, [class*="also-read"], [class*="alsoread"], [class*="story-element-card"], .arr--element-container, .td-a-rec, .sb_youtube, .td-post-sharing, .tdb_single_related_posts, .td_block_related_posts, .td-related-row, .td-post-related-articles, .tdb-author-box, .tdb_single_tags, .td-post-source-tags, .td-post-next-prev, .td_block_template_14, .td_with_ajax_pagination, .td_flex_block, .td_flex_block_4, .td_flex_block_1, .td-block-title-wrap, .related-posts, .follow-content, .google-box, div[class*="follow-content"]').forEach(el => el.remove());

                            // Remove ad images inside article body
                            clone.querySelectorAll('img').forEach(img => {
                                const src = img.getAttribute('src') || '';
                                const alt = img.getAttribute('alt') || '';
                                if (src.includes('banner') || src.includes('ad') || src.includes('wp-content/uploads/ads') || alt.toLowerCase().includes('ad')) {
                                    img.remove();
                                }
                            });

                            if (detailAuthor) {
                                clone.querySelectorAll('p, div, span, strong').forEach(el => {
                                    if (el.textContent && el.textContent.trim() === detailAuthor) el.remove();
                                });
                            }

                            // Extract leaf paragraph & div nodes to prevent text duplication
                            const blocks = [];
                            const paragraphNodes = Array.from(clone.querySelectorAll('p, div, blockquote, h2, h3, h4'));

                            let stopFilter = false;
                            paragraphNodes.forEach(p => {
                                if (stopFilter) return;
                                const hasChildBlock = p.querySelector('p, div');
                                if (!hasChildBlock) {
                                    let txt = p.textContent.trim();
                                    if (/related\s*articles/i.test(txt) || /ताज्या\s*बातम्या/i.test(txt) || /आणखी\s*संबंधित\s*बातम्या/i.test(txt) || /Copyright/i.test(txt) || /you\s*tube/i.test(txt)) {
                                        stopFilter = true;
                                        return;
                                    }
                                    txt = txt.replace(/^(?:Share|शेअर)\s*:?\s*/gi, '').trim();
                                    if (txt && txt.length > 5 && !blocks.includes(txt)) {
                                        blocks.push(txt);
                                    }
                                }
                            });

                            if (blocks.length > 0) {
                                text = blocks.join('\n\n');
                            } else {
                                text = (clone.innerText || clone.textContent || '').split(/\n+/).map(s => s.trim()).filter(Boolean).join('\n\n');
                            }

                            if (window.location.host.includes('dainikprabhat.com')) {
                                text = text
                                    .replace(/By\s+[^\n|]+\s*Updated On:\s*[A-Za-z]+\s+\d+,\s+\d{4}\s+\d+:\d+\s+[ap]m/gi, '')
                                    .replace(/Updated On:\s*[A-Za-z]+\s+\d+,\s+\d{4}\s+\d+:\d+\s+[ap]m/gi, '')
                                    .replace(/By[A-Za-z0-9._%+-]+@?[A-Za-z0-9.-]*/gi, '')
                                    .replace(/टॅग्स\s*:[\s\S]*$/gi, '')
                                    .replace(/Tags\s*:[\s\S]*$/gi, '')
                                    .replace(/#[\w\u0900-\u097F\s\w-]+/g, '')
                                    .replace(/\n{3,}/g, '\n\n')
                                    .trim();
                            } else if (window.location.host.includes('lokmat.com')) {
                                text = text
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
                            } else if (window.location.host.includes('saamtv') || window.location.host.includes('esakal')) {
                                text = text
                                    .replace(/सकाळ(?:\&#43;|\+)\s*चे सदस्य व्हा[\s\S]*$/gi, '')
                                    .replace(/शॉपिंगसाठी\s*(?:\&#39;|')सकाळ प्राईम डील्स(?:\&#39;|')[\s\S]*$/gi, '')
                                    .replace(/Read latest Marathi news,\s*Watch Live Streaming on Esakal[\s\S]*$/gi, '')
                                    .replace(/Breaking news from India,\s*Pune,\s*Mumbai[\s\S]*$/gi, '')
                                    .replace(/Download the Esakal Marathi news Channel app[\s\S]*$/gi, '')
                                    .replace(/And Live taja batmya on Esakal Mobile App[\s\S]*$/gi, '')
                                    .replace(/हे ही वाचा\s*:?[^\n]+/gi, '')
                                    .replace(/हे देखील वाचा\s*:?[^\n]+/gi, '')
                                    .replace(/संबंधित बातमी\s*:?[^\n]+/gi, '')
                                    .trim();
                            } else if (text) {
                                const cutoffRegex = /(Related Articles|संबंधित बातम्या|हेही वाचा|RELATED ARTICLES|ALSO READ)/i;
                                const match = text.match(cutoffRegex);
                                if (match) {
                                    text = text.substring(0, match.index).trim();
                                }
                            }
                        }

                        return {
                            headline,
                            datePublished,
                            detailImageUrl,
                            text,
                            detailAuthor
                        };
                    }, siteConfig);

                    logCallback(`   ✔️ [${currentNo}/${articles.length}] Scraped: ${detailData.headline || art.listHeading}`);

                    return {
                        ...art,
                        site_id: siteConfig.id,
                        headline: detailData.headline || art.listHeading,
                        detail_author: detailData.detailAuthor || art.listAuthor,
                        date_published: detailData.datePublished || art.listDate,
                        detail_image_url: detailData.detailImageUrl || art.listImage,
                        text: cleanArticleBodyText(detailData.text)
                    };
                } catch (e) {
                    logCallback(`   ❌ एरर [${currentNo}] (${art.url}): ${e.message}`);
                    return null;
                } finally {
                    await tab.close();
                }
            });

            const batchRes = await Promise.all(batchPromises);
            batchRes.forEach(r => { if (r) results.push(r); });
        }

        return results;
    }
}

module.exports = BaseScraper;
