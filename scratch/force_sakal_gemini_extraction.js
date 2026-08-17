const fs = require('fs');
const path = require('path');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

function normalizeMarathiName(name) {
    if (!name) return '';
    let cleaned = name.trim();
    cleaned = cleaned.replace(/^(?:आमदार|खासदार|महापौर|आयुक्त|माजी|श्री\.|सौ\.|डॉ\.|मंत्री|उपमुख्यमंत्री|मुख्यमंत्री|सरपंच|अध्यक्ष|ज्येष्ठ\s+नेते|नेते)\s+/, '');
    cleaned = cleaned.replace(/\s+(?:ने|ंनी|यांनी|यांच्या|यांना|यांचा|यांची|यांचे|यांच्याकडे|यांच्यासोबत|यांच्यावर|यांच्याविरोधात|म्हणाले|सांगितले|हस्ते|यांसारख्या|यांच्याकडून|यांच्यासह|यांचाही)$/g, '');
    cleaned = cleaned.replace(/(?:ने|ंनी|यांनी|यांच्या|यांना|यांचा|यांची|यांचे)$/g, '');
    return cleaned.trim();
}

async function extractSakalEntities(headline, textContent) {
    const fullText = (headline + '\n' + textContent).slice(0, 3500);

    const prompt = `खालील मराठी बातमीमधून उल्लेख असलेल्या सर्व माणसांची/व्यक्तींची नावे (People) आणि ठिकाणे (Places) शोधा.

महत्त्वाचा नियम:
व्यक्तीचे मूळ नावच लिहा. कोणत्याही विभक्ती प्रत्ययाशिवाय (Suffix) किंवा नामाच्या बदलेल्या रूपाशिवाय नाव लिहा.
उदा: "पंडित नेहरूंनी" ऐवजी "पंडित नेहरू", "लोकमान्य टिळकांनी" ऐवजी "लोकमान्य टिळक", "रोहित पवारांनी" ऐवजी "रोहित पवार", "फडणवीसांची" ऐवजी "देवेंद्र फडणवीस", "अजिंक्यचे" ऐवजी "अजिंक्य राहणे".

फक्त शुद्ध JSON फॉरमॅटमध्येच उत्तर द्या:
{"people": ["मूळ नाव १", "मूळ नाव २"], "places": ["ठिकाण १", "ठिकाण २"]}

बातमी:
${fullText}`;

    try {
        const res = await fetch(GEMINI_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-goog-api-key': GEMINI_API_KEY
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: 'application/json' }
            })
        });

        const data = await res.json();
        const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawJson) {
            const parsed = JSON.parse(rawJson);
            let people = Array.isArray(parsed.people) ? parsed.people : [];
            let places = Array.isArray(parsed.places) ? parsed.places : [];

            people = people.map(p => normalizeMarathiName(p)).filter(p => p && p.length >= 3);
            places = places.map(p => p.trim()).filter(p => p && p.length >= 2);

            return {
                people: Array.from(new Set(people)),
                places: Array.from(new Set(places))
            };
        }
    } catch (e) {
        console.error('Gemini error:', e.message);
    }
    return { people: [], places: ['पिंपरी', 'चिंचवड'] };
}

async function runForceSakal() {
    console.log('🚀 Running dedicated Gemini entity extraction for all Sakal articles...');
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

    const sakalArticles = store.articles.filter(a => a.site_id === 'esakal');
    console.log(`Processing ${sakalArticles.length} Sakal articles...`);

    for (let i = 0; i < sakalArticles.length; i++) {
        const art = sakalArticles[i];
        console.log(`[${i + 1}/${sakalArticles.length}] Gemini scanning: "${art.headline.slice(0, 40)}..."`);
        const result = await extractSakalEntities(art.headline, art.text_content);
        art.people = result.people;
        art.places = result.places;

        console.log(`   -> People (${art.people.length}): [${art.people.join(', ')}]`);
        console.log(`   -> Places (${art.places.length}): [${art.places.join(', ')}]`);
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log('✨ Dedicated Sakal Gemini scan complete!');
}

runForceSakal();
