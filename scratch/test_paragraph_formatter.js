const textSample = `या सर्व कामांची विहित मुदत १२ महिने असून, सद्यस्थितीत सर्व कामे प्रगतीत आहेत.

पीएमआरडीए ने हाती घेतलेले प्रमुख सात रस्ते १.

मौजे चिखली ते मोई (प्रजिमा १७) रस्त्याची सुधारणा – १.६५० किमी.

२.

कुरुळी फाटा ते निघोझे (प्रजिमा ७७) रस्त्याची सुधारणा – २.५०० किमी.

३.

पुणे - नाशिक रस्ता - आळंदी फाटा ( चाकण ) ते आळंदी रस्ता (प्रजिमा ७७) सुधारणा – ४.००० किमी.

४.

पुणे - नाशिक रस्ता - आळंदी फाटा ( चाकण ) ते आळंदी रस्ता (प्रजिमा ७७) विकसित करणे – ३.१०० किमी.

५.

चऱ्होली खुर्द ते आळंदी - मरकळ डीपी रस्त्याची सुधारणा – २.००० किमी.`;

function processText(raw) {
  // Step 1: Split into raw lines
  const rawLines = raw.split(/\n+/).map(l => l.trim()).filter(Boolean);
  
  // Step 2: Merge orphaned counter lines (e.g., "२.") with following line
  const mergedLines = [];
  for (let i = 0; i < rawLines.length; i++) {
    const current = rawLines[i];
    const isCounterOnly = /^[०-९0-9]+[\.\)]\s*$/.test(current);
    
    if (isCounterOnly && i + 1 < rawLines.length) {
      mergedLines.push(`${current} ${rawLines[i + 1]}`);
      i++; // skip next line since it was merged
    } else {
      mergedLines.push(current);
    }
  }

  return mergedLines;
}

console.log("=== MERGED PARAGRAPHS & LIST ITEMS ===");
console.log(processText(textSample));
