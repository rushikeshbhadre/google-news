async function testSaamTVAPI() {
    console.log('🚀 Testing Saam TV Quintype API...');
    const topicUrl = 'https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset=0';
    console.log('Fetching:', topicUrl);
    
    try {
        const res = await fetch(topicUrl);
        if (res.ok) {
            const data = await res.json();
            console.log('✅ Saam TV API Success!');
            const stories = data.stories || [];
            console.log('Stories count:', stories.length);
            if (stories.length > 0) {
                console.log('Sample Story:', {
                    headline: stories[0].headline,
                    slug: stories[0].slug,
                    pubDate: stories[0]['published-at'],
                    heroImg: stories[0]['hero-image-s3-key']
                });
            }
        } else {
            console.log('Status:', res.status);
        }
    } catch (e) {
        console.error('Error:', e.message);
    }
}

testSaamTVAPI();
