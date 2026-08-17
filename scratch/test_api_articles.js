async function testGetArticles() {
    const res = await fetch('http://localhost:5000/api/articles?limit=5');
    const data = await res.json();
    console.log('Status:', res.status);
    console.log('Total returned:', data.articles ? data.articles.length : 0);
    if (data.articles && data.articles.length > 0) {
        console.log('Sample Article 1:');
        console.log('  Headline:', data.articles[0].headline);
        console.log('  Site:', data.articles[0].site_id);
        console.log('  People:', data.articles[0].people);
        console.log('  Places:', data.articles[0].places);
    }
}

testGetArticles();
