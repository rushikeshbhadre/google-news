const fs = require('fs');
const path = require('path');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_ENDPOINTS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
];

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

async function extractEntitiesWithGemini(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 3500).trim();
    if (!fullText) return { people: [], places: [] };

    const prompt = `तुम्ही एक अत्यंत अचूक मराठी बातमी विश्लेषक आहात. खाली दिलेल्या बातमीमधून बातमीमध्ये उल्लेख आलेल्या सर्व व्यक्तींची खरी मूळ नावे (People Base Names) आणि सर्व ठिकाणांची मूळ नावे (Locations/Places) शोधा.

नियम (Rules):
1. **व्यक्तींची मूळ नावे (People Base Form)**:
   - विभक्ती प्रत्यय (-ने, -ंनी, -यांनी, -ंच्या, -ंना, -ंचा, -ंची, -ंचे, -म्हणाले, -सांगितले, -सोबत) संपूर्णपणे काढून फक्त मूळ नाव लिहा (उदा: "पंडित नेहरूंनी" -> "पंडित नेहरू", "देवेंद्र फडणवीसांनी" -> "देवेंद्र फडणवीस", "रवी लांडग्यांनी" -> "रवी लांडगे", "अजित पवारांना" -> "अजित पवार").
   - पदवी किंवा शीर्षक (उदा: आमदार, खासदार, महापौर, आयुक्त, मंत्री, डॉ., श्री., सौ.) काढून टाका.

2. **ठिकाणांची नावे (Locations/Places)**:
   - बातमीतील उल्लेख आलेली सर्व ठिकाणे शोधा.

3. उत्तर फक्त अचूक आणि वैध JSON फॉरमॅटमध्ये द्या:
{"people": ["मूळ नाव १"], "places": ["ठिकाण १"]}`;

    for (const url of GEMINI_ENDPOINTS) {
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt + '\n\nमजकूर:\n' + fullText }] }],
                    generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
                })
            });

            const data = await res.json();
            let rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (res.status === 200 && rawJson) {
                rawJson = rawJson.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
                const parsed = JSON.parse(rawJson);
                const people = Array.isArray(parsed.people)
                    ? parsed.people.map(p => typeof p === 'string' ? p.trim() : '').filter(p => p.length >= 3)
                    : [];
                const places = Array.isArray(parsed.places)
                    ? parsed.places.map(pl => typeof pl === 'string' ? pl.trim() : '').filter(pl => pl.length >= 2)
                    : [];
                return {
                    people: Array.from(new Set(people)),
                    places: Array.from(new Set(places))
                };
            }
        } catch (e) {
            console.error(`Gemini Error (${url}):`, e.message);
        }
    }
    return { people: [], places: [] };
}

function normalizeUrl(url) {
    if (!url) return '';
    try {
        return decodeURIComponent(url).toLowerCase().replace(/\/+$/, '');
    } catch (e) {
        return url.toLowerCase().replace(/\/+$/, '');
    }
}

async function cleanAndRescanStore() {
    if (!fs.existsSync(storePath)) {
        console.error('local_db_store.json not found!');
        return;
    }

    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    console.log(`🧹 Original Articles Count: ${store.articles.length}`);

    // Deduplicate articles by normalized URL & headline
    const uniqueMap = new Map();
    store.articles.forEach(art => {
        const normKey = normalizeUrl(art.article_url || art.url) || (art.headline || art.list_heading || '').trim();
        // Prefer live scraped article (has text_content and valid date)
        if (!uniqueMap.has(normKey)) {
            uniqueMap.set(normKey, art);
        } else {
            const existing = uniqueMap.get(normKey);
            if ((art.text_content && art.text_content.length > (existing.text_content || '').length) ||
                (art.date_published && !existing.date_published)) {
                uniqueMap.set(normKey, art);
            }
        }
    });

    const cleanedArticles = Array.from(uniqueMap.values());
    console.log(`✨ Deduplicated Articles Count: ${cleanedArticles.length}`);

    // Re-index IDs cleanly 1 to N
    cleanedArticles.forEach((art, idx) => {
        art.id = idx + 1;
    });

    // Re-scan entities for all articles with 100% pure Gemini AI
    console.log(`🤖 Re-extracting entities for all ${cleanedArticles.length} articles with Gemini AI...`);
    let count = 0;
    for (let i = 0; i < cleanedArticles.length; i++) {
        const art = cleanedArticles[i];
        const title = art.headline || art.list_heading || '';
        console.log(`[${i + 1}/${cleanedArticles.length}] Scanning: "${title.slice(0, 45)}..."`);

        const entities = await extractEntitiesWithGemini(title, art.text_content);
        art.people = entities.people;
        art.places = entities.places;
        count++;

        console.log(`   -> People (${art.people.length}): [${art.people.join(', ')}]`);
        console.log(`   -> Places (${art.places.length}): [${art.places.join(', ')}]`);
    }

    store.articles = cleanedArticles;
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`🎉 COMPLETED! Cleaned and re-indexed ${count} articles in local_db_store.json.`);
}

cleanAndRescanStore();
