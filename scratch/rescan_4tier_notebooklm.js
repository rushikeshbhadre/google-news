const fs = require('fs');
const path = require('path');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_ENDPOINTS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'
];

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

async function extract4TierEntities(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 4000).trim();
    if (!fullText) return { people: [], places: [], organizations: [], political_parties: [] };

    const prompt = `तुम्ही एक अत्यंत अचूक मराठी बातमी विश्लेषक (NotebookLM Enterprise Intelligence Engine) आहात. खाली दिलेल्या बातमीमधून बातमीमध्ये उल्लेख आलेल्या सर्व माहितीचे ४ घटकांमध्ये अचूक वर्गीकरण करा:

१. **व्यक्तींची मूळ नावे (People Base Names)**:
   - बातमीतील सर्व व्यक्तींची मूळ नावे शोधा.
   - प्रत्यय (-ने, -ंनी, -यांनी, -ंच्या, -ंना, -ंचा, -ंची, -ंचे, -म्हणाले, -सांगितले, -सोबत) संपूर्णपणे काढून मूळ नाव लिहा.
   - कोणतीही पदवी/शीर्षक (उदा: आमदार, खासदार, महापौर, आयुक्त, मंत्री, डॉ., श्री., सौ., माजी) काढून टाका.

२. **ठिकाणांची नावे (Locations/Places)**:
   - सर्व ठिकाणे, गावे, शहरे, परिसर, रस्ते, महामार्ग, उड्डाणपूल, जिल्हे किंवा राज्ये शोधा.

३. **संस्था / संघटना (Organizations)**:
   - शासकीय संस्था, महापालिका, प्राधिकरणे, पोलीस दल, न्यायालये, विद्यापीठे, संघटना, ट्रस्ट, मंडळे किंवा कंपन्या (उदा: पिंपरी-चिंचवड महापालिका, PMRDA, सावित्रीबाई फुले पुणे विद्यापीठ, महाराष्ट्र रिक्षा पंचायत, अदानी ग्रुप, FDA, हायकोर्ट).

४. **राजकीय पक्ष / गट (Political Parties)**:
   - सर्व राजकीय पक्ष किंवा गट (उदा: भारतीय जनता पक्ष (भाजपा), राष्ट्रवादी काँग्रेस पक्ष, शिवसेना (शिंदे गट), शिवसेना (ठाकरे गट), काँग्रेस, मविआ, महायुती).

उत्तर फक्त अचूक आणि वैध JSON फॉरमॅटमध्ये द्या (कोणताही इतर शब्द किंवा Markdown नको):
{"people": ["मूळ नाव १"], "places": ["ठिकाण १"], "organizations": ["संस्था १"], "political_parties": ["राजकीय पक्ष १"]}`;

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
                return {
                    people: Array.isArray(parsed.people) ? Array.from(new Set(parsed.people.map(p => String(p).trim()).filter(p => p.length >= 3))) : [],
                    places: Array.isArray(parsed.places) ? Array.from(new Set(parsed.places.map(p => String(p).trim()).filter(p => p.length >= 2))) : [],
                    organizations: Array.isArray(parsed.organizations) ? Array.from(new Set(parsed.organizations.map(o => String(o).trim()).filter(o => o.length >= 2))) : [],
                    political_parties: Array.isArray(parsed.political_parties) ? Array.from(new Set(parsed.political_parties.map(p => String(p).trim()).filter(p => p.length >= 2))) : []
                };
            }
        } catch (e) {
            // fallback quietly
        }
    }
    return { people: [], places: [], organizations: [], political_parties: [] };
}

async function rescanAll4Tiers() {
    if (!fs.existsSync(storePath)) return;
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    console.log(`🚀 Starting NotebookLM 4-Tier Entity Extraction for ${store.articles.length} stored articles...`);

    for (let i = 0; i < store.articles.length; i++) {
        const art = store.articles[i];
        const title = art.headline || art.list_heading || '';
        console.log(`[${i + 1}/${store.articles.length}] NotebookLM Extraction: "${title.slice(0, 45)}..."`);

        const entities = await extract4TierEntities(title, art.text_content);
        art.people = entities.people;
        art.places = entities.places;
        art.organizations = entities.organizations;
        art.political_parties = entities.political_parties;

        console.log(`   -> 👤 People (${art.people.length}): [${art.people.join(', ')}]`);
        console.log(`   -> 📍 Places (${art.places.length}): [${art.places.join(', ')}]`);
        console.log(`   -> 🏢 Orgs (${art.organizations.length}): [${art.organizations.join(', ')}]`);
        console.log(`   -> 🏛️ Parties (${art.political_parties.length}): [${art.political_parties.join(', ')}]`);
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`🎉 COMPLETED! All ${store.articles.length} articles updated with 4-Tier Entities.`);
}

rescanAll4Tiers();
