const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const pcArticles = store.articles.filter(a => a.site_id === 'pcnews');
console.log(`Found ${pcArticles.length} PC News articles.`);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_ENDPOINTS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
];

async function extract4TierEntities(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 4000).trim();
    if (!fullText) return { people: [], places: [], organizations: [], political_parties: [] };

    const prompt = `तुम्ही एक अत्यंत अचूक मराठी बातमी विश्लेषक आहात. खाली दिलेल्या बातमीमधून बातमीमध्ये उल्लेख आलेल्या सर्व माहितीचे ४ घटकांमध्ये अचूक वर्गीकरण करा:

१. **व्यक्तींची मूळ नावे (People Base Names)**:
   - बातमीतील सर्व व्यक्तींची मूळ नावे शोधा.
   - प्रत्यय (-ने, -ंनी, -यांनी, -ंच्या, -ंना, -ंचा, -ंची, -ंचे, -म्हणाले, -सांगितले, -सोबत) संपूर्णपणे काढून मूळ नाव लिहा (उदा: "शरद पवारांनी" -> "शरद पवार", "अजित पवारांना" -> "अजित पवार").
   - कोणतीही पदवी/शीर्षक (उदा: आमदार, खासदार, महापौर, आयुक्त, मंत्री, डॉ., श्री., सौ., माजी) काढून टाका.

२. **ठिकाणांची नावे (Locations/Places)**:
   - सर्व ठिकाणे, गावे, शहरे, परिसर, रस्ते, महामार्ग, उड्डाणपूल, जिल्हे किंवा राज्ये शोधा.

३. **संस्था / संघटना (Organizations)**:
   - शासकीय संस्था, महापालिका, प्राधिकरणे, पोलीस दल, न्यायालये, विद्यापीठे, संघटना, ट्रस्ट, मंडळे किंवा कंपन्या.

४. **राजकीय पक्ष / गट (Political Parties)**:
   - सर्व राजकीय पक्ष किंवा गट.

उत्तर फक्त अचूक आणि वैध JSON फॉरमॅटमध्ये द्या:
{"people": ["मूळ नाव १"], "places": ["ठिकाण १"], "organizations": ["संस्था १"], "political_parties": ["राजकीय पक्ष १"]}`;

    for (const baseUrl of GEMINI_ENDPOINTS) {
        try {
            const url = `${baseUrl}?key=${GEMINI_API_KEY}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
                return {
                    people: Array.isArray(parsed.people) ? Array.from(new Set(parsed.people.map(p => String(p).trim()).filter(p => p.length >= 3))) : [],
                    places: Array.isArray(parsed.places) ? Array.from(new Set(parsed.places.map(p => String(p).trim()).filter(p => p.length >= 2))) : [],
                    organizations: Array.isArray(parsed.organizations) ? Array.from(new Set(parsed.organizations.map(o => String(o).trim()).filter(o => o.length >= 2))) : [],
                    political_parties: Array.isArray(parsed.political_parties) ? Array.from(new Set(parsed.political_parties.map(p => String(p).trim()).filter(p => p.length >= 2))) : []
                };
            } else {
                console.error(`Status ${res.status}:`, JSON.stringify(data).slice(0, 150));
            }
        } catch (e) {
            console.error(`Fetch exception for ${baseUrl}:`, e.message);
        }
    }
    return { people: [], places: [], organizations: [], political_parties: [] };
}

async function fixAllPcNewsArticles() {
    console.log("⚡ Starting full entity extraction for all PC News articles...");
    for (let i = 0; i < store.articles.length; i++) {
        const art = store.articles[i];
        if (art.site_id === 'pcnews') {
            console.log(`[${i + 1}/${store.articles.length}] PC News ID ${art.id}: "${art.headline.slice(0, 40)}..."`);
            const result = await extract4TierEntities(art.headline, art.text_content);
            art.people = result.people;
            art.places = result.places;
            art.organizations = result.organizations;
            art.political_parties = result.political_parties;
            art.entities = {
                category: art.category || art.tag || 'पिंपरी-चिंचवड',
                people: result.people,
                places: result.places,
                organizations: result.organizations,
                political_parties: result.political_parties
            };
            console.log(`   -> People (${art.people.length}): [${art.people.join(', ')}]`);
            console.log(`   -> Places (${art.places.length}): [${art.places.join(', ')}]`);
        }
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log("✅ Successfully updated local_db_store.json with pcnews extracted entities!");
}

fixAllPcNewsArticles();
