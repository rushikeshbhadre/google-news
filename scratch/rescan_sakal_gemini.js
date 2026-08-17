const fs = require('fs');
const path = require('path');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

const knownPlacesList = [
    'पिंपरी', 'चिंचवड', 'भोसरी', 'निगडी', 'थेरगाव', 'वाकड', 'आळंदी', 'दिघी', 
    'पिंपळे गुरव', 'पिंपळे निलख', 'रावेत', 'मावळ', 'सोमाटणे', 'तळेगाव', 'देहूरोड', 
    'दापोडी', 'काळेवाडी', 'चाकण', 'पुणे', 'सिंधुदुर्ग', 'इंद्रायणी नगर', 'अकुर्डी', 
    'सांगवी', 'मोशी', 'पुनावळे', 'कुरुळी', 'किवळे', 'ताथवडे', 'मारुंजी', 'देहू', 
    'मराठवाडा', 'नाशिक', 'अहमदनगर', 'ठाणे', 'मुंबई', 'महाराष्ट्र', 'कासारवाडी',
    'चिखली', 'कुदळवाडी', 'घरकुल', 'केळगाव'
];

function fallbackPlaces(text) {
    if (!text) return [];
    const found = new Set();
    knownPlacesList.forEach(place => {
        if (text.includes(place)) found.add(place);
    });
    return Array.from(found);
}

function normalizeMarathiName(name) {
    if (!name) return '';
    let cleaned = name.trim();
    cleaned = cleaned.replace(/^(?:आमदार|खासदार|महापौर|आयुक्त|माजी|श्री\.|सौ\.|डॉ\.|मंत्री|उपमुख्यमंत्री|मुख्यमंत्री|सरपंच|अध्यक्ष)\s+/, '');
    cleaned = cleaned.replace(/\s+(?:ने|ंनी|यांनी|यांच्या|यांना|यांचा|यांची|यांचे|यांच्याकडे|यांच्यासोबत|यांच्यावर|यांच्याविरोधात|म्हणाले|सांगितले|हस्ते|यांसारख्या|यांच्याकडून|यांच्यासह|यांचाही)$/g, '');
    cleaned = cleaned.replace(/(?:ने|ंनी|यांनी|यांच्या|यांना|यांचा|यांची|यांचे)$/g, '');
    return cleaned.trim();
}

async function extractCleanEntitiesWithGemini(headline, textContent) {
    const fullText = (headline + '\n' + textContent).slice(0, 3500);
    if (!fullText.trim()) return { people: [], places: [] };

    const prompt = `या बातमीमधून उल्लेख असलेल्या सर्व प्रमुख माणसांची/व्यक्तींची खरी पूर्ण मूल नावे (People Base Form) आणि सर्व ठिकाणे (Places) शोधा.

कडक नियम:
१. व्यक्तीचे मूळ नावच वापरा. कोणत्याही विभक्ती प्रत्ययाशिवाय (Suffix) किंवा नामाच्या बदलेल्या रूपाशिवाय लिहा.
उदा: "पंडित नेहरूंनी" ऐवजी "पंडित नेहरू", "रोहित पवारांनी" ऐवजी "रोहित पवार", "शरद पवार यांची" ऐवजी "शरद पवार", "रवी लांडगे यांचा" ऐवजी "रवी लांडगे", "फडणवीसांची" ऐवजी "देवेंद्र फडणवीस".
२. पद किंवा पदवी (उदा. आमदार, खासदार, मुख्यमंत्री, डॉ, श्री) काढून मूळ नावच लिहा.
३. जर माणसाचे नाव नसेल तर रिकामी लिस्ट द्या [].

फक्त खालील JSON फॉरमॅटमध्येच उत्तर द्या:
{"people": ["मूळ नाव १", "मूळ नाव २"], "places": ["ठिकाण १", "ठिकाण २"]}

बातमीचा मजकूर:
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

            // Normalize people names
            people = people
                .map(p => normalizeMarathiName(p))
                .filter(p => p && p.length >= 3 && !['बातमी', 'मजकूर', 'प्रतिनिधी', 'उपस्थित'].includes(p));

            // Deduplicate
            people = Array.from(new Set(people)).slice(0, 6);

            const fallbackP = fallbackPlaces(fullText);
            const combinedPlaces = Array.from(new Set([...places, ...fallbackP])).slice(0, 6);

            return { people, places: combinedPlaces };
        }
    } catch (e) {
        console.error('Gemini API Error:', e.message);
    }

    return { people: [], places: fallbackPlaces(fullText) };
}

async function rescanSakalArticles() {
    console.log('🔎 Rescanning all Sakal (esakal) articles with Gemini AI for canonical name normalization...');
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

    const sakalArticles = store.articles.filter(a => a.site_id === 'esakal');
    console.log(`Found ${sakalArticles.length} Sakal articles.`);

    for (let i = 0; i < sakalArticles.length; i++) {
        const art = sakalArticles[i];
        console.log(`[${i + 1}/${sakalArticles.length}] Rescanning Sakal: "${art.headline.slice(0, 45)}..."`);

        const result = await extractCleanEntitiesWithGemini(art.headline, art.text_content);
        art.people = result.people;
        art.places = result.places;

        console.log(`   -> Clean People (${art.people.length}): [${art.people.join(', ')}]`);
        console.log(`   -> Clean Places (${art.places.length}): [${art.places.join(', ')}]`);
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log('✨ Rescan Complete! Saved all updated Sakal articles in DB.');
}

rescanSakalArticles();
