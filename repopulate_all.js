const fs = require('fs');
const path = require('path');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

const storePath = path.join(__dirname, 'server', 'local_db_store.json');

const knownPlacesList = [
    'पिंपरी', 'चिंचवड', 'भोसरी', 'निगडी', 'थेरगाव', 'वाकड', 'आळंदी', 'दिघी', 
    'पिंपळे गुरव', 'पिंपळे निलख', 'रावेत', 'मावळ', 'सोमाटणे', 'तळेगाव', 'देहूरोड', 
    'दापोडी', 'काळेवाडी', 'चाकण', 'पुणे', 'सिंधुदुर्ग', 'इंद्रायणी नगर', 'अकुर्डी', 
    'सांगवी', 'मोशी', 'पुनावळे', 'कुरुळी', 'किवळे', 'ताथवडे', 'मारुंजी', 'देहू', 
    'मराठवाडा', 'नाशिक', 'अहमदनगर', 'ठाणे', 'मुंबई', 'महाराष्ट्र'
];

function fallbackPlaces(text) {
    if (!text) return [];
    const found = new Set();
    knownPlacesList.forEach(place => {
        if (text.includes(place)) found.add(place);
    });
    return Array.from(found);
}

const knownVipsList = [
    'सुंदर कांबळे', 'रामविलास पासवान', 'रवी लांडगे', 'रवीभाऊ लांडगे', 'विजय सूर्यवंशी', 
    'शंकरराव जगताप', 'अणा बनसोडे', 'महेश लांडगे', 'महेशदादा लांडगे', 'सुनेत्रा पवार', 
    'उमा खापरे', 'अमित गोरेखे', 'शंकर काटे', 'अंबादास जगताप', 'अश्विनी जगताप', 
    'अभिषेक बारणे', 'राजू मिसाळ', 'सुलभाताई उबाळे', 'सुजाताताई पालांडे', 'अजय पाटणे', 
    'अजय संभाजी पाटणे', 'जिष्णु देव वर्मा', 'अंकिता ठाकरे', 'अंकिता पाटील ठाकरे', 
    'प्रदीप ठेंगल', 'कुलदीप जंगम', 'रवींद्र चव्हाण', 'एकनाथ शिंदे', 'देवेंद्र फडणवीस', 
    'अजित पवार', 'नितेश नंदकिशोर गायकवाड', 'चिन्मयी नितेश गायकवाड', 'अमोल लहू कांबळे', 'महादेव काळाराम रोकडे'
];

function fallbackPeople(text) {
    if (!text) return [];
    const found = new Set();
    knownVipsList.forEach(vip => {
        if (text.includes(vip)) found.add(vip);
    });

    const titleRegex = /(?:डॉ\.|मा\.|श्री\.|सौ\.|आमदार|खासदार|महापौर|आयुक्त|उपमुख्यमंत्री|मुख्यमंत्री|मंत्री|अध्यक्ष|उपायुक्त|माजी)\s+(?:श्री\.\s+)?([\u0900-\u097F]{3,15}\s+[\u0900-\u097F]{3,15})/g;
    let match;
    while ((match = titleRegex.exec(text)) !== null) {
        let rawName = match[1].trim();
        if (rawName.length >= 4 && !rawName.includes('म्हणाले') && !rawName.includes('यांनी')) {
            found.add(rawName);
        }
    }
    return Array.from(found).slice(0, 5);
}

async function extractWithGemini(headline, textContent) {
    const fullText = (headline + '\n' + textContent).slice(0, 2500);
    if (!fullText.trim()) return { people: [], places: [] };

    try {
        const prompt = `मजकुरामध्ये नमूद सर्व व्यक्तींची नावे (People) आणि ठिकाणे (Places) शोधा. JSON फॉरमॅट:
{"people": ["नाव1", "नाव2"], "places": ["ठिकाण1", "ठिकाण2"]}

मजकूर:
${fullText}`;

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
            let people = Array.isArray(parsed.people) ? parsed.people.filter(p => p && p.trim().length >= 3) : [];
            let places = Array.isArray(parsed.places) ? parsed.places.filter(p => p && p.trim().length >= 2) : [];
            
            // If Gemini missed people/places, merge with fallback
            if (people.length === 0) people = fallbackPeople(fullText);
            if (places.length === 0) places = fallbackPlaces(fullText);

            return { people: people.slice(0, 6), places: places.slice(0, 6) };
        }
    } catch (e) {
        console.error('Gemini error:', e.message);
    }

    return {
        people: fallbackPeople(fullText),
        places: fallbackPlaces(fullText)
    };
}

async function runRepopulate() {
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    console.log(`🚀 Repopulating Entities for ALL ${store.articles.length} articles...`);

    for (let i = 0; i < store.articles.length; i++) {
        const art = store.articles[i];
        console.log(`[${i + 1}/${store.articles.length}] Processing: "${art.headline.slice(0, 35)}..."`);
        const entities = await extractWithGemini(art.headline, art.text_content);
        art.people = entities.people;
        art.places = entities.places;
        console.log(`   -> People: [${art.people.join(', ')}] | Places: [${art.places.join(', ')}]`);
    }

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log('✅ REPOPULATION COMPLETE! Saved to local_db_store.json.');
}

runRepopulate();
