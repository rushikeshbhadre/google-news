async function testEsakalAPI() {
    console.log('🚀 Testing Esakal Quintype API & DOM...');
    
    // Try Quintype topic API
    const topicUrl = 'https://www.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset=0';
    console.log('Fetching:', topicUrl);
    try {
        const res = await fetch(topicUrl);
        if (res.ok) {
            const data = await res.json();
            console.log('✅ Esakal Topic API Success!');
            console.log('Stories count:', (data.stories || []).length);
            if (data.stories && data.stories.length > 0) {
                const sample = data.stories[0];
                console.log('Sample Story:', {
                    headline: sample.headline,
                    slug: sample.slug,
                    publishedAt: sample['published-at'],
                    heroImg: sample['hero-image-s3-key']
                });
            }
        } else {
            console.log('Topic API returned status:', res.status);
        }
    } catch (e) {
        console.error('Topic API Error:', e.message);
    }

    // Try section API
    const sectionUrl = 'https://www.esakal.com/api/v1/stories?section-slug=pimpri-chinchwad&limit=10&offset=0';
    console.log('Fetching:', sectionUrl);
    try {
        const res = await fetch(sectionUrl);
        if (res.ok) {
            const data = await res.json();
            console.log('✅ Esakal Section API Success!');
            console.log('Stories count:', (data.stories || []).length);
        } else {
            console.log('Section API status:', res.status);
        }
    } catch (e) {
        console.error('Section API Error:', e.message);
    }
}

testEsakalAPI();
