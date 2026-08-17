const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, 'server', 'local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const pcArticles = store.articles.filter(a => a.site_id === 'pcnews');
console.log(`Found ${pcArticles.length} PC News articles to process.`);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=' + GEMINI_API_KEY;

function extractMarathiPeopleLocally(headline, textContent) {
    const fullText = (headline + '\n' + textContent);
    const people = new Set();

    const titleRegex = /(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|मुख्यमंत्री|उपमंत्री|अध्यक्ष|उपाध्यक्ष|महापौर|उपमहापौर|आयुक्त|नगरसेवक|नगरसेविका|पोलीस अधिकारी|उपनिरीक्षक|सरपंच|संचालक|सचिव|पत्रकार)\s+([\u0900-\u097F\s]+?)(?=\s+(?:यांनी|यांना|यांच्या|यांचा|यांची|यांचे|यांच्याकडे|म्हणाले|सांगितले|उपस्थित|माहिती|उपक्रम|यांसोबत|व|आणि|,|\.|\n|$))/g;

    let match;
    while ((match = titleRegex.exec(fullText)) !== null) {
        let name = match[1].trim();
        name = name.replace(/^(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|अध्यक्ष|उपाध्यक्ष|नगरसेवक|नगरसेविका)\s+/g, '').trim();
        if (name.length >= 3 && name.length <= 35 && !name.includes('महापालिका') && !name.includes('शासकीय') && !name.includes('पोलीस')) {
            people.add(name);
        }
    }

    const actionRegex = /([\u0900-\u097F]{2,15}(?:\s+[\u0900-\u097F]{2,15}){1,3})\s+(?:यांनी|यांना|यांच्या|यांचा|यांची|यांचे|म्हणाले|सांगितले|स्पष्ट केले)/g;
    while ((match = actionRegex.exec(fullText)) !== null) {
        let name = match[1].trim();
        name = name.replace(/^(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|अध्यक्ष|उपाध्यक्ष|नगरसेवक|नगरसेविका|आयुक्त)\s+/g, '').trim();
        if (name.length >= 3 && name.length <= 35 && !name.includes('महापालिका') && !name.includes('सोसायटी') && !name.includes('नगर')) {
            people.add(name);
        }
    }

    return Array.from(people);
}

function extractMarathiPlacesLocally(headline, textContent) {
    const fullText = (headline + '\n' + textContent);
    const knownPlaces = [
        'पिंपरी', 'चिंचवड', 'मोशी', 'देहू', 'संत तुकाराम नगर', 'निगडी', 'प्राधिकरण', 'भोसरी', 'आकुर्डी',
        'थेरगाव', 'वाकड', 'सांगवी', 'पिंपळे सौदागर', 'पिंपळे निळख', 'ताथवडे', 'रावेत', 'पुणे', 'मुंबई',
        'चाकण', 'खेड', 'मावळ', 'कसारवाडी', 'दापोडी', 'आळंदी', 'महाराष्ट्र'
    ];
    return knownPlaces.filter(pl => fullText.includes(pl));
}

async function extractWithGemini(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 3500).trim();
    if (!fullText) return null;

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

    try {
        const res = await fetch(GEMINI_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt + '\n\nमजकूर:\n' + fullText }] }],
                generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
            })
        });

        if (res.status === 200) {
            const data = await res.json();
            let rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (rawJson) {
                rawJson = rawJson.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
                const parsed = JSON.parse(rawJson);
                return {
                    people: Array.isArray(parsed.people) ? Array.from(new Set(parsed.people.map(p => String(p).trim()).filter(p => p.length >= 3))) : [],
                    places: Array.isArray(parsed.places) ? Array.from(new Set(parsed.places.map(p => String(p).trim()).filter(p => p.length >= 2))) : [],
                    organizations: Array.isArray(parsed.organizations) ? Array.from(new Set(parsed.organizations.map(o => String(o).trim()).filter(o => o.length >= 2))) : [],
                    political_parties: Array.isArray(parsed.political_parties) ? Array.from(new Set(parsed.political_parties.map(p => String(p).trim()).filter(p => p.length >= 2))) : []
                };
            }
        } else {
            console.warn(`Gemini API HTTP ${res.status}`);
        }
    } catch (e) {
        console.warn('Gemini API fetch error:', e.message);
    }
    return null;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
    let updated = 0;
    for (let i = 0; i < store.articles.length; i++) {
        const art = store.articles[i];
        if (art.site_id === 'pcnews') {
            console.log(`[${updated + 1}/${pcArticles.length}] Extracting PC News Article ID ${art.id}: "${art.headline.slice(0, 40)}..."`);
            let res = await extractWithGemini(art.headline, art.text_content);
            if (!res || (res.people.length === 0 && res.places.length === 0)) {
                console.log(`   ⚠️ Gemini unavailable/empty. Using local Marathi NER fallback...`);
                res = {
                    people: extractMarathiPeopleLocally(art.headline, art.text_content),
                    places: extractMarathiPlacesLocally(art.headline, art.text_content),
                    organizations: [],
                    political_parties: []
                };
            }

            art.people = res.people;
            art.places = res.places;
            art.organizations = res.organizations || [];
            art.political_parties = res.political_parties || [];
            art.entities = {
                category: art.category || art.tag || 'पिंपरी-चिंचवड',
                people: art.people,
                places: art.places,
                organizations: art.organizations,
                political_parties: art.political_parties
            };

            console.log(`   -> 👤 People (${art.people.length}): [${art.people.join(', ')}]`);
            console.log(`   -> 📍 Places (${art.places.length}): [${art.places.join(', ')}]`);
            updated++;
            await sleep(1500); // 1.5s delay to prevent 429 quota rate limits
        }
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`\n🎉 DONE! All ${pcArticles.length} PC News articles updated with accurate people & entities!`);
}

run();
