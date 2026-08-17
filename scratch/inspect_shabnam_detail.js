const puppeteer = require('puppeteer');

async function inspectShabnamDetail() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('https://shabnamnewsonline.in/?p=25034', { waitUntil: 'domcontentloaded' });

  const dump = await page.evaluate(() => {
    const postContent = document.querySelector('.td-post-content');
    const tdbContent = document.querySelector('.tdb_single_content');
    const article = document.querySelector('article');

    // Find all blocks/divs inside article body that contain related articles or noise
    const allDivs = Array.from(document.querySelectorAll('div, section, blockquote')).map(el => ({
      tagName: el.tagName,
      id: el.id,
      className: el.className,
      textSnippet: el.textContent.trim().slice(0, 100)
    })).filter(d => d.className.includes('related') || d.className.includes('tdb_') || d.className.includes('block') || d.id.includes('tdi_'));

    return {
      hasTdPostContent: !!postContent,
      tdPostContentText: postContent ? postContent.textContent.slice(0, 300) : '',
      hasTdbContent: !!tdbContent,
      tdbContentText: tdbContent ? tdbContent.textContent.slice(0, 300) : '',
      articleText: article ? article.textContent.slice(0, 300) : '',
      matchingNoiseElements: allDivs
    };
  });

  console.log("Shabnam Detail DOM Dump:\n", JSON.stringify(dump, null, 2));
  await browser.close();
}

inspectShabnamDetail();
