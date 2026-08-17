/**
 * 📰 Web Scraper for Shabnam News (https://shabnamnewsonline.in/?cat=1)
 * ---------------------------------------------------------------------
 * Features:
 *  - 10-Page Pagination Traversal (?cat=1&paged=N)
 *  - Parallel Batch Detail Page Scraping (BATCH_SIZE = 5)
 *  - Cleaned text extraction (filtering out inline <style> / <script> tags)
 *  - ExcelJS Report Export with rich styling
 *  - Refactored modular structure
 */

const puppeteer = require('puppeteer');
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

// =============================================================================
// Configuration Parameters
// =============================================================================
const CONFIG = {
    siteName: 'Shabnam News',
    baseUrl: 'https://shabnamnewsonline.in/?cat=1',
    paginationPattern: (page) => `https://shabnamnewsonline.in/?cat=1&paged=${page}`,
    totalPages: 10,
    batchSize: 5,
    outputFile: path.join(__dirname, 'shabnamnews_cat1_10_pages_articles.xlsx'),
    navigationTimeout: 60000,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
};

// =============================================================================
// Helper Functions & Module Logic
// =============================================================================

/**
 * Browser initialization with optimal flags
 */
async function createBrowser() {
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
 * Stage 1: Traverse Category Pages (1 to N) and collect all article URLs
 */
async function scrapeCategoryPages(browser, config) {
    console.log(`\n📑 टप्पा १: १ ते ${config.totalPages} पेजेस फिरून सर्व बातम्यांची माहिती व URLs गोळा करत आहे...`);
    
    const page = await browser.newPage();
    await page.setUserAgent(config.userAgent);

    const articlesMap = new Map();

    for (let pageNum = 1; pageNum <= config.totalPages; pageNum++) {
        const targetUrl = config.paginationPattern(pageNum);
        console.log(`📄 [पेज ${pageNum}/${config.totalPages}] Category Page उघडत आहे: ${targetUrl}`);

        try {
            await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: config.navigationTimeout });

            const pageArticles = await page.evaluate((currentPageNum) => {
                const items = Array.from(document.querySelectorAll('.tdb_module_loop, .td_module_wrap'));

                return items.map(item => {
                    // Heading & Link
                    const titleEl = item.querySelector('.entry-title a, .td-module-title a');
                    const listHeading = titleEl ? titleEl.textContent.trim() : '';
                    let href = titleEl ? titleEl.getAttribute('href') : '';
                    if (href && !href.startsWith('http')) {
                        href = 'https://shabnamnewsonline.in' + (href.startsWith('/') ? '' : '/') + href;
                    }

                    // Category Tag
                    const tagEl = item.querySelector('.td-post-category');
                    const tag = tagEl ? tagEl.textContent.trim() : '';

                    // Author
                    const authorEl = item.querySelector('.td-post-author-name a, .td-post-author-name');
                    let listAuthor = authorEl ? authorEl.textContent.trim() : '';
                    listAuthor = listAuthor.replace(/[-–\s]+$/, '').trim();

                    // Date Published (List)
                    const dateEl = item.querySelector('.td-post-date time, time.entry-date');
                    const listDate = dateEl ? dateEl.textContent.trim() : '';

                    // Image URL
                    const imgEl = item.querySelector('.entry-thumb, img');
                    let listImage = '';
                    if (imgEl) {
                        listImage = imgEl.getAttribute('data-img-url') || imgEl.getAttribute('data-src') || imgEl.getAttribute('src') || '';
                    }

                    return {
                        pageNum: currentPageNum,
                        listHeading,
                        tag,
                        listAuthor,
                        listDate,
                        listImage,
                        url: href
                    };
                }).filter(art => art.url && art.listHeading);
            }, pageNum);

            let added = 0;
            pageArticles.forEach(art => {
                if (!articlesMap.has(art.url)) {
                    articlesMap.set(art.url, art);
                    added++;
                }
            });

            console.log(`   ✅ पेज ${pageNum} वरून ${added} नवीन बातम्यांच्या लिंक्स मिळाल्या.`);
        } catch (error) {
            console.error(`   ❌ पेज ${pageNum} उघडताना त्रुटी:`, error.message);
        }
    }

    await page.close();
    return Array.from(articlesMap.values());
}

/**
 * Stage 2: Scrape Detail Article Pages in Parallel Batches
 */
async function scrapeArticleDetails(browser, articles, config) {
    console.log(`\n📑 टप्पा २: प्रत्येक बातमीच्या लिंकवर नवीन टॅबमध्ये जाऊन सविस्तर माहिती स्क्रॅप करत आहे (Batch Size = ${config.batchSize})...`);

    const scrapedResults = [];

    for (let i = 0; i < articles.length; i += config.batchSize) {
        const batch = articles.slice(i, i + config.batchSize);
        console.log(`➡️  [${i + 1} ते ${Math.min(i + config.batchSize, articles.length)} / ${articles.length}] बातम्यांचा Batch स्क्रॅप होत आहे...`);

        const batchPromises = batch.map(async (article, idx) => {
            const currentNo = i + idx + 1;
            const newTab = await browser.newPage();
            await newTab.setUserAgent(config.userAgent);

            try {
                await newTab.goto(article.url, { waitUntil: 'networkidle2', timeout: config.navigationTimeout });

                const detailData = await newTab.evaluate(() => {
                    // 1. Headline
                    const headlineEl = document.querySelector('h1.tdb-title-text, h1.entry-title, h1.post-title, h1');
                    const headline = headlineEl ? headlineEl.textContent.trim() : '';

                    // 2. Date Published
                    const dateEl = document.querySelector('.td-post-date time, time.entry-date, .td-module-date');
                    const datePublished = dateEl ? dateEl.textContent.trim() : '';

                    // 3. Detail Image URL
                    const metaImg = document.querySelector('meta[property="og:image"]');
                    const imgEl = document.querySelector('.td-modal-image, .td-post-featured-image img, .entry-thumb img');
                    let detailImageUrl = metaImg ? metaImg.getAttribute('content') : '';
                    if (!detailImageUrl && imgEl) {
                        detailImageUrl = imgEl.getAttribute('src') || imgEl.getAttribute('data-src') || '';
                    }

                    // 4. Text of Article (Cleaned of inline CSS/scripts/ads)
                    const textContainer = document.querySelector('.td-post-content, .tdb_single_content .tdb-block-inner, article');
                    let text = '';
                    if (textContainer) {
                        const clone = textContainer.cloneNode(true);
                        clone.querySelectorAll('style, script, iframe, .td-a-rec, .sb_youtube, .td-post-sharing, .tdb_single_related_posts, .td_block_related_posts, .td-related-row, .td-post-related-articles, .tdb-author-box, .tdb_single_tags, .td-post-source-tags, .td-post-next-prev, .td-block-title, h4.block-title, footer, .comments-area, .related-posts, div[class*="related"], div[id*="related"], div[class*="tdb_single_related"]').forEach(el => el.remove());
                        text = clone.textContent.replace(/\s+/g, ' ').trim();
                        if (text) {
                            const cutoffRegex = /(Related Articles|संबंधित बातम्या|हेही वाचा|RELATED ARTICLES|ALSO READ)/i;
                            const match = text.match(cutoffRegex);
                            if (match) {
                                text = text.substring(0, match.index).trim();
                            }
                        }
                    }

                    // 5. Author
                    const authorEl = document.querySelector('.td-post-author-name a, .td-post-author-name, .tdb-author-name');
                    let detailAuthor = authorEl ? authorEl.textContent.trim() : '';
                    detailAuthor = detailAuthor.replace(/[-–\s]+$/, '').trim();

                    return {
                        headline,
                        datePublished,
                        detailImageUrl,
                        text,
                        detailAuthor
                    };
                });

                console.log(`   ✔️  [${currentNo}/${articles.length}] Scraped: ${detailData.headline || article.listHeading}`);

                return {
                    srNo: currentNo,
                    pageNum: article.pageNum,
                    tag: article.tag,
                    listHeading: article.listHeading,
                    headline: detailData.headline || article.listHeading,
                    listAuthor: article.listAuthor,
                    detailAuthor: detailData.detailAuthor || article.listAuthor,
                    datePublished: detailData.datePublished || article.listDate,
                    listImage: article.listImage,
                    detailImageUrl: detailData.detailImageUrl || article.listImage,
                    url: article.url,
                    text: detailData.text
                };
            } catch (err) {
                console.error(`   ❌ एरर [${currentNo}] (${article.url}):`, err.message);
                return null;
            } finally {
                await newTab.close();
            }
        });

        const results = await Promise.all(batchPromises);
        results.forEach(res => {
            if (res) scrapedResults.push(res);
        });
    }

    return scrapedResults;
}

/**
 * Stage 3: Export Scraped Data to Excel Sheet
 */
async function exportToExcel(data, config) {
    console.log('\n📊 Excel File तयार करत आहे...');

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Shabnam News (Cat 1)');

    worksheet.columns = [
        { header: 'अ क्र. (Sr No)', key: 'srNo', width: 10 },
        { header: 'पेज क्र. (Page No)', key: 'pageNum', width: 12 },
        { header: 'टॅग / श्रेणी (Tag)', key: 'tag', width: 18 },
        { header: 'सूची शीर्षक (List Heading)', key: 'listHeading', width: 35 },
        { header: 'मुख्य बातमी शीर्षक (Detail Headline)', key: 'headline', width: 35 },
        { header: 'लेखक (Author - List)', key: 'listAuthor', width: 20 },
        { header: 'लेखक (Author - Detail)', key: 'detailAuthor', width: 20 },
        { header: 'प्रकाशन तारीख (Date Published)', key: 'datePublished', width: 20 },
        { header: 'सूची इमेज URL (List Image URL)', key: 'listImage', width: 45 },
        { header: 'मुख्य बातमी इमेज URL (Detail Image URL)', key: 'detailImageUrl', width: 45 },
        { header: 'बातमीची लिंक (Article Link - Href)', key: 'url', width: 45 },
        { header: 'संपूर्ण मजकूर (Text of Article)', key: 'text', width: 60 }
    ];

    // Header Styling
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
    headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '800000' } // Crimson / Maroon header theme for Shabnam News
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 28;

    // Populate Data Rows
    data.forEach(item => {
        const row = worksheet.addRow(item);
        row.alignment = { vertical: 'top', wrapText: true };
    });

    await workbook.xlsx.writeFile(config.outputFile);
    console.log(`🎉 Excel Sheet यशस्वीपणे तयार झाली आहे: ${config.outputFile}`);
}

// =============================================================================
// Main Execution Entrypoint
// =============================================================================
(async () => {
    console.log(`🚀 ${CONFIG.siteName} Web Scraping सुरु होत आहे...`);
    const startTime = Date.now();

    let browser;
    try {
        browser = await createBrowser();

        // Step 1: Collect Article URLs across 10 pages
        const uniqueArticles = await scrapeCategoryPages(browser, CONFIG);
        console.log(`\n🎉 १० पेजेसवरून एकूण ${uniqueArticles.length} युनिक बातम्यांचे URLs गोळा झाले.`);

        // Step 2: Scrape Detail Data in Parallel Batches
        const finalData = await scrapeArticleDetails(browser, uniqueArticles, CONFIG);

        // Step 3: Write Output Excel Sheet
        await exportToExcel(finalData, CONFIG);

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`\n✨ सर्व कार्य पूर्ण झाले! (एकूण वेळ: ${duration} सेकंद)`);

    } catch (error) {
        console.error('❌ वेब स्क्रॅपिंग करताना त्रुटी घडली:', error);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
})();
