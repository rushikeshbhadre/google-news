const https = require('https');

https.get('https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=20&offset=0', res => {
  let body = '';
  res.on('data', c => body += c);
  res.on('end', async () => {
    const data = JSON.parse(body);
    const stories = data.stories || [];

    for (let i = 0; i < stories.length; i++) {
      const s = stories[i];
      await new Promise(resolve => {
        https.get(`https://saamtv.esakal.com/api/v1/stories-by-slug?slug=${encodeURIComponent(s.slug)}`, res2 => {
          let b2 = '';
          res2.on('data', chunk => b2 += chunk);
          res2.on('end', () => {
            try {
              const d2 = JSON.parse(b2);
              const story = d2.story || {};
              let fieldReporterAuthor = '';

              (story.cards || []).forEach(c => {
                (c['story-elements'] || []).forEach(el => {
                  if (el.type === 'text' && el.text) {
                    const match = el.text.match(/<(?:p|div|span|strong)[^>]*>\s*<strong>\s*([^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर))\s*<\/strong>\s*<\/(?:p|div|span|strong)>/i)
                               || el.text.match(/<strong>\s*([^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर))\s*<\/strong>/i);
                    if (match && !fieldReporterAuthor) {
                      fieldReporterAuthor = match[1].replace(/<[^>]+>/g, '').trim();
                    }
                  }
                });
              });

              console.log(`[${i+1}] Headline: ${story.headline ? story.headline.substring(0, 40) : 'N/A'}`);
              console.log(`    API Author: ${story['author-name']}`);
              console.log(`    Field Reporter: ${fieldReporterAuthor || '(NONE - USING API AUTHOR)'}\n`);
            } catch(e) {
              console.log(`[${i+1}] Error: ${e.message}`);
            }
            resolve();
          });
        });
      });
    }
  });
});
