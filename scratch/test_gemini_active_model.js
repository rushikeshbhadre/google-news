const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '../server/local_db_store.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

const pclive7Articles = (store.articles || []).filter(a => a.site_id === 'pclive7');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const ACTIVE_ENDPOINTS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent'
];

async function extractEntities(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 4000).trim();
    if (!fullText) return { category: 'इतर', people: [], places: [], organizations: [], political_parties: [] };

    const prompt = `तुम्ही एक अत्यंत अचूक मराठी बातमी विश्लेषक (NotebookLM Enterprise Intelligence Engine) आहात. खाली दिलेल्या बातमीमधून बातमीमध्ये उल्लेख आलेल्या सर्व माहितीचे ५ घटकांमध्ये अचूक वर्गीकरण करा:

१. **बातमीची वर्गवारी (Category)**:
   - बातमीचा मुख्य विषय निवडा (उदा: "राजकारण", "गुन्हेगारी", "प्रशासन / विकास", "क्रीडा", "संस्कृती / सामाजिक", "आरोग्य / शिक्षण", "मनोरंजन", "इतर").

२. **व्यक्तींची मूळ नावे (People Base Names)**:
   - बातमीतील सर्व व्यक्तींची मूळ नावे शोधा.
   - प्रत्यय (-ने, -ंनी, -यांनी, -ंच्या, -ंना, -ंचा, -ंची, -ंचे, -म्हणाले, -सांगितले, -सोबत) संपूर्णपणे काढून मूळ नाव लिहा.
   - कोणतीही पदवी/शीर्षक (उदा: आमदार, खासदार, महापौर, आयुक्त, मंत्री, डॉ., श्री., सौ., माजी) काढून टाका.

३. **ठिकाणांची नावे (Locations/Places)**:
   - सर्व ठिकाणे, गावे, शहरे, परिसर, रस्ते, महामार्ग, उड्डाणपूल, जिल्हे किंवा राज्ये शोधा.

४. **संस्था / संघटना (Organizations)**:
   - शासकीय संस्था, महापालिका, प्राधिकरणे, पोलीस दल, न्यायालये, विद्यापीठे, संघटना, ट्रस्ट, मंडळे किंवा कंपन्या (उदा: पिंपरी-चिंचवड महापालिका, PMRDA, सावित्रीबाई फुले पुणे विद्यापीठ, महाराष्ट्र रिक्षा पंचायत, अदानी ग्रुप, FDA, हायकोर्ट).

५. **राजकीय पक्ष / गट (Political Parties)**:
   - सर्व राजकीय पक्ष किंवा गट (उदा: भारतीय जनता पक्ष (भाजपा), राष्ट्रवादी काँग्रेस पक्ष, शिवसेना (शिंदे गट), शिवसेना (ठाकरे गट), काँग्रेस, मविआ, महायुती).

उत्तर फक्त अचूक आणि वैध JSON फॉरमॅटमध्ये द्या (कोणताही इतर शब्द किंवा Markdown नको):
{"category": "राजकारण", "people": ["मूळ नाव १"], "places": ["ठिकाण १"], "organizations": ["संस्था १"], "political_parties": ["राजकीय पक्ष १"]}`;

    for (const url of ACTIVE_ENDPOINTS) {
        try {
            const res = await fetch(`${url}?key=${GEMINI_API_KEY}`, {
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
                return JSON.parse(rawJson);
            } else {
                console.error(`Gemini Error on ${url}: status=${res.status}`, JSON.stringify(data).slice(0, 150));
            }
        } catch (e) {
            console.error(`Fetch Exception: ${e.message}`);
        }
    }
    return { category: 'इतर', people: [], places: [], organizations: [], political_parties: [] };
}

async function run() {
  console.log("==================================================================");
  console.log("⚡ NOTEBOOKLM / GEMINI 2.5/3.6 ACTIVE MODEL TEST FOR PCLIVE7");
  console.log("==================================================================\n");

  for (let i = 0; i < Math.min(5, pclive7Articles.length); i++) {
    const art = pclive7Articles[i];
    console.log(`[PCLIVE7 Article #${i + 1}] ID: ${art.id}`);
    console.log(`Headline: "${art.headline}"`);
    
    const res = await extractEntities(art.headline, art.text_content);
    console.log("✨ Extracted NotebookLM AI Entities:", JSON.stringify(res, null, 2));
    console.log("------------------------------------------------------------------\n");
  }
}

run();
