const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
const pcArticles = store.articles.filter(a => a.site_id === 'pcnews');

function extractMarathiPeopleLocally(headline, textContent) {
    const fullText = (headline + '\n' + textContent);
    const people = new Set();

    // 1. Common Marathi Honorifics & Titles followed by full names:
    // e.g. "श्री. अजय पाताडे", "आमदार महेश लांडगे", "डॉ. परवेझ ग्रँड", "नेते शरद पवार", "माजी नगरसेवक रवी लांडगे"
    const titleRegex = /(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|मुख्यमंत्री|उपमंत्री|अध्यक्ष|उपाध्यक्ष|महापौर|उपमहापौर|आयुक्त|नगरसेवक|नगरसेविका|पोलीस अधिकारी|उपनिरीक्षक|सरपंच|संचालक|सचिव|पत्रकार)\s+([\u0900-\u097F\s]+?)(?=\s+(?:यांनी|यांना|यांच्या|यांचा|यांची|यांचे|यांच्याकडे|म्हणाले|सांगितले|उपस्थित|माहिती|उपक्रम|यांसोबत|व|आणि|,|\.|\n|$))/g;

    let match;
    while ((match = titleRegex.exec(fullText)) !== null) {
        let name = match[1].trim();
        name = name.replace(/^(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|अध्यक्ष|उपाध्यक्ष|नगरसेवक|नगरसेविका)\s+/g, '').trim();
        if (name.length >= 3 && name.length <= 40 && !name.includes('महापालिका') && !name.includes('शासकीय') && !name.includes('पोलीस')) {
            people.add(name);
        }
    }

    // 2. Marathi Names before speech/action verbs:
    // e.g. "अजय संभाजी पाताडे यांनी", "शरद पवार म्हणाले", "विजय सूर्यवंशी यांनी सांगितल्याप्रमाणे"
    const actionRegex = /([\u0900-\u097F]{2,15}(?:\s+[\u0900-\u097F]{2,15}){1,3})\s+(?:यांनी|यांना|यांच्या|यांचा|यांची|यांचे|म्हणाले|सांगितले|स्पष्ट केले)/g;
    while ((match = actionRegex.exec(fullText)) !== null) {
        let name = match[1].trim();
        name = name.replace(/^(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|अध्यक्ष|उपाध्यक्ष|नगरसेवक|नगरसेविका|आयुक्त)\s+/g, '').trim();
        if (name.length >= 3 && name.length <= 40 && !name.includes('महापालिका') && !name.includes('सोसायटी') && !name.includes('नगर')) {
            people.add(name);
        }
    }

    return Array.from(people);
}

console.log("=== Testing Local Marathi Regex NER on PC News Articles ===");
pcArticles.forEach((art, idx) => {
    const extracted = extractMarathiPeopleLocally(art.headline, art.text_content);
    console.log(`[${idx + 1}] ID ${art.id}: ${art.headline.substring(0, 40)}...`);
    console.log(`    Local People Extracted (${extracted.length}): [${extracted.join(', ')}]`);
});
