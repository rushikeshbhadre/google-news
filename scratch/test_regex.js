const text = "<p><strong>संजय गडदे, मुंबई प्रतिनिधी</strong></p><p><strong>Mumbai hydroponic cannabis farm discovered inside home :</strong> यूट्यूबवरील व्हिडिओ पाहून...";

const match1 = text.match(/<(?:p|div|span|strong)[^>]*>\s*<strong>\s*([\u0900-\u097F\s\w,–-]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर))\s*<\/strong>\s*<\/(?:p|div|span|strong)>/i);
console.log('Match 1:', match1 ? match1[1] : null);

const match2 = text.match(/<strong>\s*([^<]+?(?:प्रतिनिधी|ब्युरो|रिपोर्टर|बातमीदार|विशेष संवाद|वार्ताहर))\s*<\/strong>/i);
console.log('Match 2:', match2 ? match2[1] : null);
