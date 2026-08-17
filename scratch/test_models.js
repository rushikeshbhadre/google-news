const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const modelsToTest = [
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-exp'
];

async function checkModel(model) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Hello, answer 'OK'" }] }] })
    });
    const data = await res.json();
    console.log(`Model ${model}: status=${res.status}`, res.status === 200 ? "SUCCESS ✅" : JSON.stringify(data));
  } catch (e) {
    console.log(`Model ${model}: Exception ${e.message}`);
  }
}

async function testAll() {
  for (const m of modelsToTest) {
    await checkModel(m);
  }
}

testAll();
