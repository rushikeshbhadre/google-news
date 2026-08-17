const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

async function listModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    console.log("Status:", res.status);
    if (data.models) {
      console.log("Available Models:", data.models.map(m => m.name));
    } else {
      console.log("Response:", JSON.stringify(data, null, 2));
    }
  } catch (e) {
    console.log("Exception:", e.message);
  }
}

listModels();
