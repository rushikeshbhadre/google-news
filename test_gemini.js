const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const modelsToTry = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
];

const newsText = 'पिंपरी-चिंचवड महानगरपालिकेचे महापौर मा. श्री. रवी लांडगे मुख्य पाहुणे होते. तसेच आमदार शंकरराव जगताप, आमदार अण्णा बनसोडे, आमदार महेश लांडगे, आमदार उमा खापरे उपस्थित होते. आयुक्त डॉ. विजय सूर्यवंशी म्हणाले. उपनिरीक्षक अमोल लहू कांबळे यांनी थेरगाव व वाकड येथे तपास केला.';

async function testGemini() {
    const prompt = `तुम्ही एक अत्यंत अचूक मराठी बातमी विश्लेषक आहात. खाली दिलेल्या बातमीमधून बातमीमध्ये उल्लेख आलेल्या सर्व व्यक्तींची खरी मूळ नावे (People Base Names) आणि सर्व ठिकाणांची मूळ नावे (Locations/Places) शोधा.

नियम (Rules):
1. **व्यक्तींची मूळ नावे (People Base Form)**:
   - बातमीतील उल्लेख असलेल्या सर्व व्यक्तींची मूळ नावे शोधा.
   - विभक्ती प्रत्यय (उदा: -ने, -ंनी, -यांनी, -ंच्या, -ंना, -ंचा, -ंची, -ंचे, -म्हणाले, -सांगितले, -सोबत) संपूर्णपणे काढून मूळ नाव लिहा.
   - पदवी किंवा शीर्षक (उदा: आमदार, खासदार, महापौर, आयुक्त, मंत्री, डॉ., श्री.) काढून टाका.

2. **ठिकाणांची नावे (Locations/Places)**:
   - बातमीतील उल्लेख आलेली सर्व ठिकाणे शोधा.

3. उत्तर फक्त अचूक आणि वैध JSON फॉरमॅटमध्ये द्या:
{"people": ["मूळ नाव १"], "places": ["ठिकाण १"]}`;

    for (const url of modelsToTry) {
        console.log(`Trying URL: ${url}`);
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt + '\n\nमजकूर:\n' + newsText }] }],
                    generationConfig: { 
                        responseMimeType: 'application/json',
                        temperature: 0.1 
                    }
                })
            });

            const data = await res.json();
            if (res.status === 200 && data.candidates?.[0]?.content?.parts?.[0]?.text) {
                console.log('✅ SUCCESS with model:', url);
                console.log('Output:', JSON.stringify(JSON.parse(data.candidates[0].content.parts[0].text), null, 2));
                break;
            } else {
                console.log(`Status ${res.status}:`, data.error?.message || data.error?.status);
            }
        } catch (e) {
            console.error('Error:', e.message);
        }
    }
}

testGemini();
