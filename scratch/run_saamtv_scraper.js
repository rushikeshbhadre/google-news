const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

async function scrapeSaamTVDirect() {
    console.log('🚀 Running Dedicated Saam TV (साम टीव्ही) API Scraper (5 Pages / 50 Articles)...');
    
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

    // Ensure saamtv exists in store.sites
    let siteObj = store.sites.find(s => s.id === 'saamtv');
    if (!siteObj) {
        siteObj = {
            id: 'saamtv',
            name: 'Saam TV',
            base_url: 'https://saamtv.esakal.com/topic/pimpri-chinchwad',
            url_pattern: 'https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset={offset}',
            card_selector: 'a[href*="/pimpri-chinchwad/"]',
            title_selector: 'h2, h3, h1',
            category_selector: '',
            author_selector: '',
            date_selector: 'time',
            image_selector: 'img',
            detail_headline_selector: 'h1',
            detail_date_selector: 'time',
            detail_image_selector: 'img[src*="assettype"]',
            detail_text_selector: 'article',
            detail_author_selector: '',
            status: 'active'
        };
        store.sites.push(siteObj);
    }

    const newArticles = [];

    for (let pageNum = 1; pageNum <= 5; pageNum++) {
        const offset = (pageNum - 1) * 10;
        const apiUrl = `https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset=${offset}`;
        console.log(`[Page ${pageNum}/5] Fetching API: offset=${offset}`);

        try {
            const res = await fetch(apiUrl);
            if (!res.ok) continue;
            const data = await res.json();
            const stories = data.stories || [];

            console.log(`  ✅ Page ${pageNum} returned ${stories.length} stories.`);

            for (const story of stories) {
                const slug = story.slug;
                const articleUrl = `https://saamtv.esakal.com/${slug}`;
                
                // Check if already present
                if (store.articles.some(a => a.article_url === articleUrl)) {
                    continue;
                }

                // Fetch detail
                const detailUrl = `https://saamtv.esakal.com/api/v1/stories-by-slug?slug=${encodeURIComponent(slug)}`;
                try {
                    const dRes = await fetch(detailUrl);
                    const dData = await dRes.json();
                    const dStory = dData.story || story;

                    let fullText = '';
                    (dStory.cards || []).forEach(c => {
                        (c['story-elements'] || []).forEach(el => {
                            if (el.type === 'text' && el.text) {
                                fullText += el.text.replace(/<[^>]+>/g, '').trim() + '\n\n';
                            }
                        });
                    });

                    // Format human readable timestamp
                    let readableDate = '';
                    const pubTimestamp = dStory['published-at'];
                    if (pubTimestamp) {
                        const dateObj = new Date(pubTimestamp);
                        if (!isNaN(dateObj.getTime())) {
                            readableDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) + ' ' + dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
                        }
                    }

                    if (!readableDate) {
                        readableDate = 'Aug 15, 2026 00:00 IST';
                    }

                    const heroImgKey = dStory['hero-image-s3-key'] || story['hero-image-s3-key'];
                    const heroImg = heroImgKey ? `https://images.assettype.com/${heroImgKey}` : '';

                    newArticles.push({
                        id: store.articles.length + newArticles.length + 1,
                        site_id: 'saamtv',
                        page_num: pageNum,
                        tag: 'पिंपरी-चिंचवड',
                        list_heading: story.headline,
                        headline: dStory.headline || story.headline,
                        list_author: dStory['author-name'] || 'साम टीव्ही डिजिटल',
                        detail_author: dStory['author-name'] || 'साम टीव्ही डिजिटल',
                        date_published: readableDate,
                        list_image_url: heroImg,
                        detail_image_url: heroImg,
                        article_url: articleUrl,
                        text_content: fullText.trim(),
                        people: [],
                        places: ['पिंपरी', 'चिंचवड'],
                        created_at: new Date().toISOString()
                    });

                    console.log(`   ✔️ Scraped: ${story.headline.slice(0, 45)}...`);
                } catch (err) {
                    console.error('Detail fetch error:', err.message);
                }
            }
        } catch (e) {
            console.error(`Page ${pageNum} error:`, e.message);
        }
    }

    if (newArticles.length > 0) {
        store.articles.push(...newArticles);
        fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
        console.log(`✨ Save Complete! Added ${newArticles.length} new Saam TV articles. Total in DB: ${store.articles.length}`);
    } else {
        console.log('⚡ All Saam TV articles already in DB!');
    }
}

scrapeSaamTVDirect();
