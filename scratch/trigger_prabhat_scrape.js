fetch('http://localhost:5000/api/scrape/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ siteId: 'prabhat', totalPages: 2 })
})
.then(res => res.json())
.then(data => console.log('Scrape Trigger Response:', data))
.catch(err => console.error('Scrape Trigger Error:', err));
