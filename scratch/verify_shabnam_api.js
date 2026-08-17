const fetch = globalThis.fetch || require('node-fetch');

async function verifyShabnamApi() {
  const res = await fetch('http://localhost:5000/api/articles?siteId=shabnamnews');
  const data = await res.json();
  console.log('Shabnam API Count:', data.count);
  if (data.articles) {
    data.articles.forEach((a, i) => {
      console.log(`${i+1}. [${a.site_id}] ${a.headline}`);
    });
  }
}

verifyShabnamApi();
