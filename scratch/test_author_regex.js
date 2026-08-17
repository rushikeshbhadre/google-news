const html1 = '<p><strong>संजय गडदे, मुंबई प्रतिनिधी</strong></p><p><strong>Mumbai hydroponic...';
const html2 = '<p><strong>अक्षय शिंदे, साम टीव्ही</strong></p><p><strong>Pune news...';
const html3 = '<p><strong>अक्षय शिंदे, साम टिव्ही</strong></p><p><strong>Pune news...';

const authorRegex = /<(?:p|div|span|strong)[^>]*>\s*<strong>\s*([^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर|साम\s*टीव्ही|साम\s*टिव्ही|साम\s*न्यूज|साम))\s*<\/strong>\s*<\/(?:p|div|span|strong)>/i;

[html1, html2, html3].forEach((html, i) => {
  const m = html.match(authorRegex);
  console.log(`Match ${i+1}:`, m ? m[1] : null);
});
