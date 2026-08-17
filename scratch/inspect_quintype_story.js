const https = require('https');

const url = 'https://saamtv.esakal.com/api/v1/stories-by-slug?slug=high-tech-cannabis-farm-found-inside-bedroom-after-accused-learns-hydroponic-cultivation-from-youtube-in-mumbai-borivali-nck90';

https.get(url, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    const data = JSON.parse(body);
    const story = data.story || {};
    console.log('Story author-name:', story['author-name']);
    console.log('Story authors array:', story.authors);

    (story.cards || []).forEach((c, cIdx) => {
      console.log(`--- Card ${cIdx} (type: ${c.card_type}) ---`);
      (c['story-elements'] || []).forEach((el, eIdx) => {
        console.log(`   El ${eIdx}: type=${el.type}, subtype=${el.subtype}, text=${JSON.stringify(el.text ? el.text.substring(0, 120) : '')}`);
      });
    });
  });
});
