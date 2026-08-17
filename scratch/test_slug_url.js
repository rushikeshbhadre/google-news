const https = require('https');

const slug = 'mumbai-pune/high-tech-cannabis-farm-found-inside-bedroom-after-accused-learns-hydroponic-cultivation-from-youtube-in-mumbai-borivali-nck90';

// Test encoded vs unencoded
const url1 = `https://saamtv.esakal.com/api/v1/stories-by-slug?slug=${encodeURIComponent(slug)}`;
const url2 = `https://saamtv.esakal.com/api/v1/stories-by-slug?slug=${slug}`;

console.log('Testing URL 1 (encoded):', url1);
https.get(url1, res => {
  console.log('URL 1 Status:', res.statusCode);
  let body = '';
  res.on('data', c => body += c);
  res.on('end', () => {
    try {
      const data = JSON.parse(body);
      console.log('URL 1 Has Story:', !!data.story);
    } catch(e) {
      console.log('URL 1 Parse Error:', e.message);
    }

    console.log('\nTesting URL 2 (unencoded):', url2);
    https.get(url2, res2 => {
      console.log('URL 2 Status:', res2.statusCode);
      let body2 = '';
      res2.on('data', c => body2 += c);
      res2.on('end', () => {
        try {
          const data2 = JSON.parse(body2);
          console.log('URL 2 Has Story:', !!data2.story);
        } catch(e) {
          console.log('URL 2 Parse Error:', e.message);
        }
      });
    });
  });
});
