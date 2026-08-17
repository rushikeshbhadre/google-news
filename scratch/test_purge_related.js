const puppeteer = require('puppeteer');

async function testTargetedPurge() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('https://shabnamnewsonline.in/?p=25043', { waitUntil: 'domcontentloaded' });

  const dump = await page.evaluate(() => {
    const textContainer = document.querySelector('.tdb_single_content .tdb-block-inner, .td-post-content, article');
    if (!textContainer) return { found: false };

    const clone = textContainer.cloneNode(true);

    // Remove targeted noise including TagDiv related flex blocks
    clone.querySelectorAll('style, script, iframe, .share-buttons, .sd-content, .jp-relatedposts, .sharedaddy, .tag-cloud, footer, header, nav, .comments-area, ins, .adsbygoogle, .td-a-rec, .sb_youtube, .td-post-sharing, .tdb_single_related_posts, .td_block_related_posts, .td-related-row, .td-post-related-articles, .tdb-author-box, .tdb_single_tags, .td-post-source-tags, .td-post-next-prev, .td_block_template_14, .td_with_ajax_pagination, .td_flex_block, .td_flex_block_4, .td_flex_block_1, .td-block-title-wrap, .related-posts').forEach(el => el.remove());

    const blocks = [];
    const paragraphNodes = Array.from(clone.querySelectorAll('p, div[dir="auto"], blockquote, h2, h3, h4'));

    let stopFilter = false;
    paragraphNodes.forEach(p => {
      if (stopFilter) return;
      const hasChildBlock = p.querySelector('p, div[dir="auto"]');
      if (!hasChildBlock) {
        let txt = p.textContent.trim();
        if (/related\s+articles/i.test(txt) || /ताज्या\s+बातम्या/i.test(txt) || /you\s*tube/i.test(txt)) {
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
      blocksText: blocks.join('\n\n')
    };
  });

  console.log('Targeted Purge Result:\n', JSON.stringify(dump, null, 2));
  await browser.close();
}

testTargetedPurge();
