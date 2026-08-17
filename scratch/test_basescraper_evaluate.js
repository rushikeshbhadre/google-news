const puppeteer = require('puppeteer');

async function testEvaluate() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/adani-group-name-why-is-adanis-name-on-the-government-water-tank-youth-begins-indefinite-hunger-strike-in-mankivali/';
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));

  const debug = await page.evaluate((selectors) => {
    const textContainer = selectors.detail_text_selector ? document.querySelector(selectors.detail_text_selector) : document.querySelector('.entry-content, .post-content, article');
    if (!textContainer) return { error: 'No container' };

    const clone = textContainer.cloneNode(true);
    // Purge elements
    clone.querySelectorAll('style, script, iframe, .share-buttons, .sd-content, .jp-relatedposts, .sharedaddy, .heateor_sss_sharing_container, .heateor_sss_sharing_title, div[class*="heateor_sss"], .tag-cloud, .tags-links, .post-tags, a[rel="tag"], footer, header, .author.vcard, .post-meta, nav, .comments-area, ins, .adsbygoogle, div[class*="ad"], div[id*="ad"], a[href*="/tag/"], .text-muted-foreground, button, svg, time, a[href*="/author/"], a[data-test-id="also-read"], a[aria-label="also-read"], .arr--also-read-element, [class*="also-read"], [class*="alsoread"], [class*="story-element-card"], .arr--element-container, .td-a-rec, .sb_youtube, .td-post-sharing, .tdb_single_related_posts, .td_block_related_posts, .td-related-row, .td-post-related-articles, .tdb-author-box, .tdb_single_tags, .td-post-source-tags, .td-post-next-prev, .td_block_template_14, .td_with_ajax_pagination, .td_flex_block, .td_flex_block_4, .td_flex_block_1, .td-block-title-wrap, .related-posts, .follow-content, .google-box, div[class*="follow-content"]').forEach(el => el.remove());

    const blocks = [];
    const paragraphNodes = Array.from(clone.querySelectorAll('p, div, blockquote, h2, h3, h4'));

    let stopFilter = false;
    paragraphNodes.forEach(p => {
      if (stopFilter) return;
      const hasChildBlock = p.querySelector('p, div');
      if (!hasChildBlock) {
        let txt = p.textContent.trim();
        if (/related\s*articles/i.test(txt) || /ताज्या\s*बातम्या/i.test(txt) || /आणखी\s*संबंधित\s*बातम्या/i.test(txt) || /Copyright/i.test(txt)) {
          stopFilter = true;
          return;
        }
        if (txt && txt.length > 5 && !blocks.includes(txt)) {
          blocks.push(txt);
        }
      }
    });

    return {
      textContainerTag: textContainer.tagName,
      textContainerClass: textContainer.className,
      blocksCount: blocks.length,
      blocks
    };
  }, { detail_text_selector: '.prose, [class*="prose"], main' });

  console.log('Evaluate Output:\n', JSON.stringify(debug, null, 2));
  await browser.close();
}

testEvaluate();
