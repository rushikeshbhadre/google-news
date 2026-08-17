const https = require('https');

const url = 'https://saamtv.esakal.com/api/v1/stories-by-slug?slug=high-tech-cannabis-farm-found-inside-bedroom-after-accused-learns-hydroponic-cultivation-from-youtube-in-mumbai-borivali-nck90';

https.get(url, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    const data = JSON.parse(body);
    const story = data.story || {};
    let apiAuthor = story['author-name'] || '';
    let fieldReporterAuthor = '';

    let fullText = '';
    const storyCards = story.cards || [];
    
    storyCards.forEach((c) => {
        (c['story-elements'] || []).forEach(el => {
            if (el.type === 'also-read' || el.subtype === 'also-read' || el['story-element-type'] === 'also-read') {
                return;
            }

            if (el.type === 'text' && el.text) {
                if (el.text.includes('also-read') || el.text.includes('also-read-m_headline') || el.text.includes('data-test-id="also-read"') || el.text.includes('arr--also-read-element') || el.text.includes('alsoread') || el.text.includes('story-element-card')) {
                    return;
                }

                const authorHtmlMatch = el.text.match(/<(?:p|div|span|strong)[^>]*>\s*<strong>\s*([\u0900-\u097F\s\w,–-]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर))\s*<\/strong>\s*<\/(?:p|div|span|strong)>/i)
                   || el.text.match(/<strong>\s*([\u0900-\u097F\s\w,–-]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर))\s*<\/strong>/i);

                let rawElementHtml = el.text;
                if (authorHtmlMatch) {
                    if (!fieldReporterAuthor) {
                        fieldReporterAuthor = authorHtmlMatch[1].replace(/<[^>]+>/g, '').trim();
                    }
                    rawElementHtml = rawElementHtml
                        .replace(/<(?:p|div|span|strong)[^>]*>\s*<strong>\s*[\u0900-\u097F\s\w,–-]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर)\s*<\/strong>\s*<\/(?:p|div|span|strong)>/gi, '')
                        .replace(/<strong>\s*[\u0900-\u097F\s\w,–-]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर)\s*<\/strong>/gi, '');
                }

                let plainText = rawElementHtml.replace(/<[^>]+>/g, '').trim();

                if (plainText) {
                    fullText += plainText + '\n\n';
                }
            }
        });
    });

    const finalAuthor = fieldReporterAuthor || apiAuthor;
    console.log('--- TEST RESULTS ---');
    console.log('fieldReporterAuthor:', fieldReporterAuthor);
    console.log('finalAuthor:', finalAuthor);
    console.log('fullText preview:', fullText.substring(0, 300));
  });
});
