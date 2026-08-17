async function triggerScrape() {
    const res = await fetch('http://localhost:5000/api/scrape/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId: 'pcnews', totalPages: 1, batchSize: 5 })
    });
    const data = await res.json();
    console.log('Result:', data);
}

triggerScrape();
