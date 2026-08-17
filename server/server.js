const express = require('express');
const cors = require('cors');
const path = require('path');
const ExcelJS = require('exceljs');
const db = require('./db');
const BaseScraper = require('./scrapers/baseScraper');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Log clients connected via Server-Sent Events (SSE)
const sseClients = new Set();
let activeProcessStatus = 'Idle - Server Ready (No active background tasks)';

function broadcastLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    const logData = `[${timestamp}] ${message}`;
    console.log(logData);

    for (const client of sseClients) {
        client.res.write(`data: ${JSON.stringify({ log: logData })}\n\n`);
    }
}

// SSE Live Log Stream Endpoint
app.get('/api/logs/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientObj = { id: Date.now(), res };
    sseClients.add(clientObj);

    res.write(`data: ${JSON.stringify({ log: `[${new Date().toLocaleTimeString()}] ⚡ Active Process: ${activeProcessStatus}` })}\n\n`);

    req.on('close', () => {
        sseClients.delete(clientObj);
    });
});

// Server Process Status Endpoint
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        activeProcess: activeProcessStatus,
        connectedClients: sseClients.size,
        timestamp: new Date().toISOString()
    });
});

// 1. Get all configured sites
app.get('/api/sites', async (req, res) => {
    try {
        const sites = await db.getSites();
        res.json({ success: true, sites });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 2. Add new custom website configuration
app.post('/api/sites', async (req, res) => {
    try {
        const { id, name, base_url, url_pattern, card_selector, title_selector, category_selector, author_selector, date_selector, image_selector, detail_headline_selector, detail_date_selector, detail_image_selector, detail_text_selector, detail_author_selector } = req.body;

        if (!name || !base_url || !url_pattern || !card_selector || !title_selector) {
            return res.status(400).json({ success: false, error: 'Name, Base URL, URL pattern, Card selector, and Title selector are required.' });
        }

        const siteId = id || name.toLowerCase().replace(/[^a-z0-9]/g, '');
        const newSite = await db.addSite({
            id: siteId, name, base_url, url_pattern,
            card_selector, title_selector, category_selector,
            author_selector, date_selector, image_selector,
            detail_headline_selector, detail_date_selector,
            detail_image_selector, detail_text_selector, detail_author_selector
        });

        broadcastLog(`✨ New Website Portal Configured: "${name}" (${siteId})`);
        res.json({ success: true, site: newSite });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 3. Trigger Scrape Job for a specific site or all sites
app.post('/api/scrape/start', async (req, res) => {
    const { siteId, totalPages = 10, batchSize = 5 } = req.body;

    try {
        const sites = await db.getSites();
        const targetSites = siteId ? sites.filter(s => s.id === siteId) : sites;

        if (targetSites.length === 0) {
            return res.status(404).json({ success: false, error: 'Target site not found.' });
        }

        res.json({ success: true, message: `Scraping launched for ${targetSites.length} site(s).` });

        // Execute background scraping job asynchronously
        (async () => {
            for (const siteConfig of targetSites) {
                const startTime = Date.now();
                activeProcessStatus = `Scraping "${siteConfig.name}" (${totalPages} Pages)`;
                broadcastLog(`🚀 Triggering Scraping Job for "${siteConfig.name}" (${totalPages} Pages)...`);

                const job = await db.createJob(siteConfig.id, totalPages);
                const scraper = new BaseScraper({ batchSize, navigationTimeout: 60000 });

                let browser;
                try {
                    browser = await scraper.createBrowser();

                    // Stage 1: Collect URLs
                    activeProcessStatus = `[${siteConfig.name}] Stage 1: Discovering articles across ${totalPages} pages...`;
                    const collectedArticles = await scraper.collectCategoryArticles(
                        browser, siteConfig, totalPages, (msg) => broadcastLog(`[${siteConfig.name}] ${msg}`)
                    );

                    await db.updateJob(job.id, { articles_found: collectedArticles.length });
                    broadcastLog(`[${siteConfig.name}] 🎉 ${collectedArticles.length} articles discovered across ${totalPages} pages.`);

                    let scrapedDetails = [];
                    if (collectedArticles.length > 0) {
                        activeProcessStatus = `[${siteConfig.name}] Stage 2: Batch scraping ${collectedArticles.length} articles...`;
                        broadcastLog(`[${siteConfig.name}] 🔍 Live Scraping ${collectedArticles.length} article pages...`);
                        scrapedDetails = await scraper.scrapeDetailsBatch(
                            browser, collectedArticles, siteConfig, (msg) => broadcastLog(`[${siteConfig.name}] ${msg}`)
                        );

                        // Stage 3: Save & Update in DB / Local Store with Gemini AI Entities
                        activeProcessStatus = `[${siteConfig.name}] Stage 3: Processing NotebookLM / Gemini AI Entities & DB Save...`;
                        const detailsWithJob = scrapedDetails.map(d => ({ ...d, job_id: job.id }));
                        await db.saveArticles(detailsWithJob);
                    } else {
                        broadcastLog(`[${siteConfig.name}] ⚠️ No articles found on category page.`);
                    }

                    const totalInDb = (await db.getArticles({ siteId: siteConfig.id })).length;
                    const durationSeconds = ((Date.now() - startTime) / 1000).toFixed(2);
                    await db.updateJob(job.id, {
                        articles_scraped: scrapedDetails.length,
                        status: 'completed',
                        duration_seconds: durationSeconds,
                        completed_at: new Date()
                    });

                    broadcastLog(`✨ [${siteConfig.name}] Scraping Completed! Scraped & Updated ${scrapedDetails.length} live articles (Total in DB: ${totalInDb}) in ${durationSeconds}s.`);
                } catch (err) {
                    broadcastLog(`❌ [${siteConfig.name}] Error during scrape: ${err.message}`);
                    await db.updateJob(job.id, { status: 'failed' });
                } finally {
                    activeProcessStatus = 'Idle - Server Ready (No active background tasks)';
                    if (browser) {
                        try {
                            await browser.close();
                        } catch (e) {
                            // Windows profile lock cleanup error ignored safely
                        }
                    }
                }
            }
            activeProcessStatus = 'Idle - Server Ready (No active background tasks)';
        })();

    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 4. Get Scraped Articles (with Search & Site filter)
app.get('/api/articles', async (req, res) => {
    try {
        const { siteId, search } = req.query;
        const articles = await db.getArticles({ siteId, search });
        res.json({ success: true, count: articles.length, articles });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 5. Get Scrape Jobs History & Stats
app.get('/api/jobs', async (req, res) => {
    try {
        const jobs = await db.getJobs();
        const dbConnected = db.isPgConnected();
        res.json({ success: true, dbConnected, jobs });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 6. Export Articles to Excel File Download
app.get('/api/export/excel', async (req, res) => {
    try {
        const { siteId } = req.query;
        const articles = await db.getArticles({ siteId });

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Scraped Articles');

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 8 },
            { header: 'Website', key: 'site_id', width: 15 },
            { header: 'Page No', key: 'page_num', width: 10 },
            { header: 'Category Tag', key: 'tag', width: 18 },
            { header: 'People (व्यक्ती)', key: 'people_str', width: 30 },
            { header: 'Locations (ठिकाण)', key: 'places_str', width: 30 },
            { header: 'Organizations (संस्था/संघटना)', key: 'orgs_str', width: 30 },
            { header: 'Political Parties (राजकीय पक्ष)', key: 'parties_str', width: 30 },
            { header: 'Detail Headline', key: 'headline', width: 35 },
            { header: 'Date Published', key: 'date_published', width: 20 },
            { header: 'Article Link', key: 'article_url', width: 45 },
            { header: 'Text Content', key: 'text_content', width: 60 }
        ];

        const headerRow = worksheet.getRow(1);
        headerRow.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1C3B4A' } };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 28;

        articles.forEach(art => {
            const rowData = {
                ...art,
                people_str: Array.isArray(art.people) ? art.people.join(', ') : '',
                places_str: Array.isArray(art.places) ? art.places.join(', ') : '',
                orgs_str: Array.isArray(art.organizations) ? art.organizations.join(', ') : '',
                parties_str: Array.isArray(art.political_parties) ? art.political_parties.join(', ') : ''
            };
            const row = worksheet.addRow(rowData);
            row.alignment = { vertical: 'top', wrapText: true };
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=news_scraped_articles_${Date.now()}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

app.post('/api/articles/clear', async (req, res) => {
    try {
        const siteId = req.body?.siteId || req.query?.siteId || null;
        await db.clearArticlesBySite(siteId);
        const sites = await db.getSites();
        const siteObj = siteId ? sites.find(s => s.id === siteId) : null;
        const msgName = siteObj ? siteObj.name : (siteId || 'All');
        broadcastLog(`🧹 Articles and audit history for "${msgName}" cleared from database.`);
        res.json({ success: true, message: `Articles data for ${msgName} cleared successfully.` });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

app.delete('/api/articles', async (req, res) => {
    try {
        const siteId = req.query?.siteId || req.body?.siteId || null;
        await db.clearArticlesBySite(siteId);
        const sites = await db.getSites();
        const siteObj = siteId ? sites.find(s => s.id === siteId) : null;
        const msgName = siteObj ? siteObj.name : (siteId || 'All');
        broadcastLog(`🧹 Articles and audit history for "${msgName}" cleared from database.`);
        res.json({ success: true, message: `Articles data for ${msgName} cleared successfully.` });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

app.listen(PORT, () => {
    console.log(`🌐 Backend Server running on http://localhost:${PORT}`);
});
