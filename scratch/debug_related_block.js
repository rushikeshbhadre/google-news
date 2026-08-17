const puppeteer = require('puppeteer');

async function debugRelatedBlock() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.goto('https://shabnamnewsonline.in/?p=25043', { waitUntil: 'domcontentloaded' });

  const dump = await page.evaluate(() => {
    const textContainer = document.querySelector('.tdb_single_content .tdb-block-inner, .td-post-content, article');
    if (!textContainer) return { found: false };

    // Find all children inside textContainer that contain 'RELATED ARTICLES' or 'ताज्या बातम्या' or flex blocks
    const children = Array.from(textContainer.children).map(c => ({
      tagName: c.tagName,
      className: c.className,
      id: c.id,
      textSnippet: c.textContent.trim().slice(0, 100)
    }));

    // Find all elements containing 'RELATED ARTICLES' or 'ताज्या बातम्या'
    const relatedElements = Array.from(textContainer.querySelectorAll('*')).filter(el => {
      const txt = el.textContent.trim();
      return (txt.includes('RELATED ARTICLES') || txt.includes('Related Articles') || txt.includes('ताज्या बातम्या')) && el.children.length === 0;
    }).map(el => ({
      tagName: el.tagName,
      className: el.className,
      text: el.textContent.trim(),
      parentClass: el.parentElement ? el.parentElement.className : '',
      grandParentClass: el.parentElement && el.parentElement.parentElement ? el.parentElement.parentElement.className : '',
      ancestorBlockClass: el.closest('.td_block_wrap') ? el.closest('.td_block_wrap').className : ''
    }));

    return {
      children,
      relatedElements
    };
  });

  console.log('Related Block DOM Dump:\n', JSON.stringify(dump, null, 2));
  await browser.close();
}

debugRelatedBlock();
