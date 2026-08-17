async function runPudhariScrapeTest() {
    console.log('🚀 Running Pudhari Quintype API Scraper Test (Pages 1 to 5)...');
    
    const totalPages = 5;
    const articlesMap = new Map();

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const offset = (pageNum - 1) * 10;
        const apiUrl = `https://pudhari.news/api/v1/stories?section-slug=pimpri-chinchwad&limit=10&offset=${offset}`;
        console.log(`[Page ${pageNum}/5] Fetching API: ${apiUrl}`);

        try {
            const res = await fetch(apiUrl);
            const data = await res.json();
            const stories = data.stories || [];

            stories.forEach(story => {
                const articleUrl = 'https://pudhari.news/' + story.slug;
                const pubDate = story['published-at'] 
                    ? new Date(story['published-at']).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
                    : '';
                const heroImg = story['hero-image-s3-key'] ? `https://gumlet.assettype.com/${story['hero-image-s3-key']}` : '';

                articlesMap.set(articleUrl, {
                    pageNum,
                    listHeading: story.headline,
                    tag: 'पिंपरी-चिंचवड',
                    listAuthor: story['author-name'] || 'पुढारी वृत्तसेवा',
                    listDate: pubDate,
                    listImage: heroImg,
                    url: articleUrl,
                    slug: story.slug
                });
            });

            console.log(`  ✅ Page ${pageNum}: Discovered ${stories.length} stories.`);
        } catch (e) {
            console.error(`  ❌ Page ${pageNum} error:`, e.message);
        }
    }

    const collectedArticles = Array.from(articlesMap.values());
    console.log(`🎉 Total Discovered Stories: ${collectedArticles.length}`);

    // Detail scraping test for top 3
    console.log('Testing detail fetch for first 3 stories...');
    for (let i = 0; i < 3; i++) {
        const art = collectedArticles[i];
        const detailUrl = `https://pudhari.news/api/v1/stories-by-slug?slug=${encodeURIComponent(art.slug)}`;
        const res = await fetch(detailUrl);
        const data = await res.json();
        const story = data.story || {};
        
        let fullText = '';
        (story.cards || []).forEach(c => {
            (c['story-elements'] || []).forEach(el => {
                if (el.type === 'text' && el.text) {
                    fullText += el.text.replace(/<[^>]+>/g, '').trim() + '\n\n';
                }
            });
        });

        console.log(`Detail #${i+1}: "${story.headline}" | Text Length: ${fullText.length} chars | Date: ${art.listDate}`);
    }
}

runPudhariScrapeTest();
