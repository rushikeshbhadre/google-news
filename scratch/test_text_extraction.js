const puppeteer = require('puppeteer');

async function testCleanTextExtraction() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('https://shabnamnewsonline.in/?p=25034', { waitUntil: 'domcontentloaded' });

  const dump = await page.evaluate(() => {
    const textContainer = document.querySelector('.tdb_single_content .tdb-block-inner, .td-post-content, article');
    if (!textContainer) return { found: false };

    const clone = textContainer.cloneNode(true);

    // Remove noise (without div[id^="tdi_"] or .td_flex_block)
    clone.querySelectorAll('style, script, iframe, .share-buttons, .sd-content, .jp-relatedposts, .sharedaddy, .tag-cloud, footer, header, nav, .comments-area, ins, .adsbygoogle, .td-a-rec, .sb_youtube, .td-post-sharing, .tdb_single_related_posts, .td_block_related_posts, .td-related-row, .td-post-related-articles, .tdb-author-box, .tdb_single_tags, .td-post-source-tags, .td-post-next-prev').forEach(el => el.remove());

    const blocks = [];
    const paragraphNodes = Array.from(clone.querySelectorAll('p, div[dir="auto"], blockquote, h2, h3, h4'));

    let stopFilter = false;
    paragraphNodes.forEach(p => {
      if (stopFilter) return;
      const hasChildBlock = p.querySelector('p, div[dir="auto"]');
      if (!hasChildBlock) {
        let txt = p.textContent.trim();
        if (txt.includes('Related Articles') || txt.includes('ताज्या बातम्या') || txt.includes('You Tube')) {
          stopFilter = true;
          return;
        }
        txt = txt.replace(/^(?:Share|शेअर)\s*:?\s*/gi, '').trim();
        if (txt && txt.length > 5 && !blocks.includes(txt)) {
          blocks.push(txt);
        }
      }
    });

    return {
      found: true,
      blocksCount: blocks.length,
      finalText: blocks.join('\n\n')
    };
  });

  console.log('Clean Extracted Text:\n', JSON.stringify(dump, null, 2));
  await browser.close();
}

testCleanTextExtraction();
