const puppeteer = require('puppeteer');

async function debugBaseScraperPrabhat() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const testUrl = 'https://www.dainikprabhat.com/adani-group-name-why-is-adanis-name-on-the-government-water-tank-youth-begins-indefinite-hunger-strike-in-mankivali/';
  await page.goto(testUrl, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2500));

  const result = await page.evaluate(() => {
    const selectors = {
      detail_headline_selector: 'h1',
      detail_date_selector: 'time',
      detail_image_selector: 'meta[property="og:image"]',
      detail_text_selector: 'article.space-y-4, article, main'
    };

    const textContainer = selectors.detail_text_selector ? document.querySelector(selectors.detail_text_selector) : document.querySelector('.entry-content, .post-content, article');
    if (!textContainer) return { error: 'No text container found' };

    const clone = textContainer.cloneNode(true);

    // See what elements are in clone before purging
    const rawParagraphs = Array.from(clone.querySelectorAll('p')).map(p => p.textContent.trim());
    const rawDivs = Array.from(clone.querySelectorAll('div')).map(d => d.textContent.trim());

    // Purge elements
    clone.querySelectorAll('style, script, iframe, .share-buttons, .sd-content, .jp-relatedposts, .sharedaddy, .heateor_sss_sharing_container, .heateor_sss_sharing_title, div[class*="heateor_sss"], .tag-cloud, .tags-links, .post-tags, a[rel="tag"], footer, header, .author.vcard, .post-meta, nav, .comments-area, ins, .adsbygoogle, div[class*="ad"], div[id*="ad"], .flex.items-start.justify-between, .border-b.border-border, .border-t.border-border, .border-t, a[href*="/tag/"], .text-muted-foreground, button, svg, time, a[href*="/author/"], a[data-test-id="also-read"], a[aria-label="also-read"], .arr--also-read-element, [class*="also-read"], [class*="alsoread"], [class*="story-element-card"], .arr--element-container, .td-a-rec, .sb_youtube, .td-post-sharing, .tdb_single_related_posts, .td_block_related_posts, .td-related-row, .td-post-related-articles, .tdb-author-box, .tdb_single_tags, .td-post-source-tags, .td-post-next-prev, .td_block_template_14, .td_with_ajax_pagination, .td_flex_block, .td_flex_block_4, .td_flex_block_1, .td-block-title-wrap, .related-posts, .follow-content, .google-box, div[class*="follow-content"]').forEach(el => el.remove());

    const blocks = [];
    const paragraphNodes = Array.from(clone.querySelectorAll('p, div, blockquote, h2, h3, h4'));

    let stopFilter = false;
    paragraphNodes.forEach(p => {
      if (stopFilter) return;
      const hasChildBlock = p.querySelector('p, div');
      if (!hasChildBlock) {
        let txt = p.textContent.trim();
        if (/related\s*articles/i.test(txt) || /ताज्या\s*बातम्या/i.test(txt) || /आणखी\s*संबंधित\s*बातम्या/i.test(txt) || /Copyright/i.test(txt) || /you\s*tube/i.test(txt)) {
          stopFilter = true;
          return;
        }
        if (txt && txt.length > 10 && !blocks.includes(txt)) {
          blocks.push(txt);
        }
      }
    });

    return {
      textContainerTag: textContainer.tagName,
      textContainerClass: textContainer.className,
      rawParagraphsCount: rawParagraphs.length,
      rawDivsCount: rawDivs.length,
      extractedBlocksCount: blocks.length,
      fullTextLength: blocks.join('\n\n').length,
      blocks
    };
  });

  console.log('Debug Result:\n', JSON.stringify(result, null, 2));
  await browser.close();
}

debugBaseScraperPrabhat();
