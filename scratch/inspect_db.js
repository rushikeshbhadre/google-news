const fs = require('fs');
const path = require('path');

let Pool;
try {
    Pool = require('../server/node_modules/pg').Pool;
} catch (e) {
    // pg not installed locally
}

const config = {
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'googlenews_db',
    password: process.env.PGPASSWORD || 'postgres',
    port: parseInt(process.env.PGPORT || '5432', 10),
};

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

async function inspectDb() {
    console.log('====================================================');
    console.log('📊 DATABASE STATUS & TABLES INSPECTION');
    console.log('====================================================\n');

    // 1. Check PostgreSQL Connection & Tables
    let pgConnected = false;
    if (Pool) {
        try {
            const pool = new Pool(config);
            const res = await pool.query(`
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                ORDER BY table_name;
            `);
            pgConnected = true;
            console.log('🟢 PostgreSQL Connection: CONNECTED');
            console.log('   Database Name:', config.database);
            console.log('   Tables Found in PostgreSQL:');
            for (const row of res.rows) {
                const countRes = await pool.query(`SELECT COUNT(*) FROM "${row.table_name}"`);
                console.log(`   - ${row.table_name}: ${countRes.rows[0].count} records`);
            }
            await pool.end();
        } catch (e) {
            console.log('🔴 PostgreSQL Connection: OFFLINE / UNAVAILABLE (' + e.message + ')');
        }
    } else {
        console.log('🔴 PostgreSQL Driver (pg module): Not connected / using hybrid local JSON mode');
    }

    console.log('\n----------------------------------------------------');

    // 2. Check Hybrid Local Store (JSON Storage Engine)
    if (fs.existsSync(storePath)) {
        console.log('🟢 Hybrid Local DB Store Engine (local_db_store.json): ACTIVE');
        const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

        console.log('\n  📁 Table / Collection: "sites" (' + (store.sites ? store.sites.length : 0) + ' records)');
        if (store.sites && store.sites.length > 0) {
            console.log('     Columns: [id, name, base_url, url_pattern, status]');
            store.sites.forEach(s => console.log(`     • ${s.id.padEnd(12)} | ${s.name.padEnd(18)} | ${s.base_url}`));
        }

        console.log('\n  📁 Table / Collection: "articles" (' + (store.articles ? store.articles.length : 0) + ' records)');
        if (store.articles && store.articles.length > 0) {
            console.log('     Columns: [id, job_id, site_id, page_num, tag, list_heading, headline, list_author, detail_author, date_published, article_url, text_content, people, places, created_at]');
            console.log('     Sample Latest Scraped Article:');
            const latest = store.articles[store.articles.length - 1];
            console.log('     ' + JSON.stringify({
                id: latest.id,
                site_id: latest.site_id,
                headline: (latest.headline || '').slice(0, 60) + '...',
                date_published: latest.date_published,
                people: latest.people,
                places: latest.places
            }, null, 2).split('\n').join('\n     '));
        }

        console.log('\n  📁 Table / Collection: "scrape_jobs" (' + (store.scrape_jobs ? store.scrape_jobs.length : 0) + ' records)');
        if (store.scrape_jobs && store.scrape_jobs.length > 0) {
            console.log('     Columns: [id, site_id, total_pages, articles_found, articles_scraped, status, duration_seconds, started_at, completed_at]');
            const sampleJob = store.scrape_jobs[store.scrape_jobs.length - 1];
            console.log('     Latest Scrape Job: ' + JSON.stringify(sampleJob, null, 2).split('\n').join('\n     '));
        }
    } else {
        console.log('🔴 Local DB Store: file not found at ' + storePath);
    }
}

inspectDb();
