const https = require('https');

https.get('https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset=10', res => {
  let body = '';
  res.on('data', c => body += c);
  res.on('end', () => {
    const data = JSON.parse(body);
    (data.stories || []).forEach(s => {
      console.log('SLUG:', s.slug);
      console.log('AUTHOR NAME:', s['author-name']);
    });
  });
});
