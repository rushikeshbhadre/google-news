const fetch = globalThis.fetch || require('node-fetch');

async function checkDetails() {
  const res = await fetch('http://localhost:5000/api/articles?siteId=shabnamnews');
  const data = await res.json();
  console.log('Count:', data.count);
  data.articles.forEach((a, i) => {
    console.log(`\n--- ${i+1}. ${a.headline} ---`);
    console.log('Text Length:', (a.text_content || '').length);
    console.log('Text Preview:', (a.text_content || '').slice(0, 150));
  });
}

checkDetails();
