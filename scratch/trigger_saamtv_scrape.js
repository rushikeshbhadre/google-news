const http = require('http');

const data = JSON.stringify({
  siteId: 'saamtv',
  totalPages: 2,
  batchSize: 5
});

const req = http.request('http://localhost:5000/api/scrape/start', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log('SaamTV Scrape Trigger Response:', body));
});

req.write(data);
req.end();
