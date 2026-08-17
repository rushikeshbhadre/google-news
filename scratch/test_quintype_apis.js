async function testQuintypeApis() {
    console.log('Testing Quintype APIs for Esakal and Saam TV...');

    const sites = [
        { name: 'Esakal', url: 'https://www.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=5&offset=0', base: 'https://www.esakal.com/' },
        { name: 'Saam TV', url: 'https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=5&offset=0', base: 'https://saamtv.esakal.com/' }
    ];

    for (const site of sites) {
        console.log(`\n--- ${site.name} ---`);
        try {
            const res = await fetch(site.url);
            const data = await res.json();
            const stories = data.stories || [];
            console.log(`Found ${stories.length} stories`);
            if (stories.length > 0) {
                const s = stories[0];
                console.log('Sample Story:');
                console.log('  Headline:', s.headline);
                console.log('  Slug:', s.slug);
                console.log('  Url:', site.base + s.slug);
                console.log('  Published:', s['published-at']);
            }
        } catch (e) {
            console.error(`Error fetching ${site.name}:`, e.message);
        }
    }
}

testQuintypeApis();
