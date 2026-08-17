const fs = require('fs');
const path = require('path');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_ENDPOINTS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
];

const storePath = path.join(__dirname, 'server', 'local_db_store.json');

/**
 * 100% Pure Gemini AI Entity Extraction for Marathi News Articles
 */
async function extractEntitiesWithGemini(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 3500).trim();
    if (!fullText) return { people: [], places: [] };

    const prompt = `तुम्ही एक अत्यंत अचूक मराठी बातमी विश्लेषक आहात. खाली दिलेल्या बातमीमधून बातमीमध्ये उल्लेख आलेल्या सर्व व्यक्तींची खरी मूळ नावे (People Base Names) आणि सर्व ठिकाणांची मूळ नावे (Locations/Places) शोधा.

नियम (Rules):
1. **व्यक्तींची मूळ नावे (People Base Form)**:
   - बातमीतील उल्लेख असलेल्या सर्व व्यक्तींची मूळ नावे शोधा.
   - विभक्ती प्रत्यय (उदा: -ने, -ंनी, -यांनी, -ंच्या, -ंना, -ंचा, -ंची, -ंचे, -म्हणाले, -सांगितले, -सोबत) संपूर्णपणे काढून फक्त मूळ नाव लिहा (उदा: "पंडित नेहरूंनी" -> "पंडित नेहरू", "देवेंद्र फडणवीसांनी" -> "देवेंद्र फडणवीस", "रवी लांडग्यांनी" -> "रवी लांडगे", "अजित पवारांना" -> "अजित पवार").
   - कोणतीही पदवी, दर्जा किंवा शीर्षक (उदा: आमदार, खासदार, महापौर, आयुक्त, मंत्री, मुख्यमंत्री, उपनिरीक्षक, डॉ., श्री., सौ., माजी) काढून टाका.
   - शक्य असल्यास पूर्ण नाव (पहिले नाव + आडनाव) लिहा.

2. **ठिकाणांची नावे (Locations/Places)**:
   - बातमीतील उल्लेख आलेली सर्व ठिकाणे, गावे, शहरे, परिसर, जिल्हे, राज्ये किंवा देश (उदा: पिंपरी, चिंचवड, थेरगाव, वाकड, भोसरी, निगडी, पुणे, मुंबई, नागपूर, महाराष्ट्र) शोधा.
   - ठिकाणांचे प्रत्यय काढून मूळ नावामध्ये लिहा (उदा: "पुण्यात" -> "पुणे", "थेरगाव येथे" -> "थेरगाव", "मुंबईत" -> "मुंबई").

3. उत्तर फक्त अचूक आणि वैध JSON फॉरमॅटमध्ये द्या (कोणताही इतर शब्द किंवा Markdown नको):
{"people": ["मूळ नाव १", "मूळ नाव २"], "places": ["ठिकाण १", "ठिकाण २"]}`;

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
                    generationConfig: { 
                        responseMimeType: 'application/json',
                        temperature: 0.1 
                    }
                })
            });

            const data = await res.json();
            let rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
            
            if (res.status === 200 && rawJson) {
                rawJson = rawJson.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
                const parsed = JSON.parse(rawJson);
                
                const people = Array.isArray(parsed.people)
                    ? parsed.people
                        .map(p => typeof p === 'string' ? p.trim() : '')
                        .filter(p => p.length >= 3)
                    : [];
                    
                const places = Array.isArray(parsed.places)
                    ? parsed.places
                        .map(pl => typeof pl === 'string' ? pl.trim() : '')
                        .filter(pl => pl.length >= 2)
                    : [];

                return {
                    people: Array.from(new Set(people)),
                    places: Array.from(new Set(places))
                };
            }
        } catch (e) {
            console.error(`Gemini Entity Extraction Error (${url}):`, e.message);
        }
    }

    return { people: [], places: [] };
}

async function runDeepScanAll() {
    if (!fs.existsSync(storePath)) {
        console.error('local_db_store.json file not found!');
        return;
    }

    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    console.log(`🤖 100% GEMINI AI DEEP RESCANNING ALL ${store.articles.length} articles...`);

    let updatedCount = 0;

    for (let i = 0; i < store.articles.length; i++) {
        const art = store.articles[i];
        console.log(`[${i + 1}/${store.articles.length}] Gemini scanning: "${(art.headline || art.list_heading || '').slice(0, 40)}..."`);
        
        const entities = await extractEntitiesWithGemini(art.headline || art.list_heading, art.text_content);
        art.people = entities.people;
        art.places = entities.places;
        updatedCount++;

        console.log(`   -> People (${art.people.length}): [${art.people.join(', ')}]`);
        console.log(`   -> Places (${art.places.length}): [${art.places.join(', ')}]`);
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`✅ GEMINI AI SCAN COMPLETE! Updated ${updatedCount} articles in local_db_store.json.`);
}

runDeepScanAll();
