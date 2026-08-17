const sampleArticleText = `पिंपळे सौदागर (Pclive7.com):- पिंपळे सौदागर येथील ट्रायोज ते झूलेलाल टॉवर सोसायटी परिसरातील नागरिकांना भेडसावणाऱ्या मुख्य रस्ता आणि वाहतूक समस्यांवर तोडगा काढण्यासाठी नुकतीच महत्त्वपूर्ण बैठक पार पडला. या बैठकीत स्थानिक नागरिकांसोबत थेट संवाद साधत नगरसेवक शत्रुघ्न (बापू) काटे, नगरसेविका कुंदाताई भिसे आणि नगरसेविका अनिताताई काटे यांनी रस्त्याच्या कामाला गती देण्याबाबत सकारात्मक भूमिका मांडली. या बैठकीस स्थानिक नागरिक, सोसायटीचे पदाधिकारी, प्रतिनिधी आणि परिसरातील रहिवासी मोठ्या संख्येने उपस्थित होते.`;

function extractEntitiesLocally(headline, textContent) {
  const fullText = (headline + '\n' + textContent);

  // Category Detection Rules
  let category = 'पिंपरी-चिंचवड';
  if (/गुन्हे|चोरी|खून|अटके|गुन्हा|पोलिस|पोलीस|एफआयआर/i.test(fullText)) {
    category = 'गुन्हेगारी';
  } else if (/आमदार|खासदार|भाजपा|भाजपा|काँग्रेस|शिवसेना|राष्ट्रवादी|राजकीय|निवडणूक|महायुती/i.test(fullText)) {
    category = 'राजकारण';
  } else if (/महापालिका|नगरसेवक|आयुक्त|रस्ता|पाणी|कचरा|विकास|प्रशासन|उपक्रम/i.test(fullText)) {
    category = 'प्रशासन / विकास';
  } else if (/खेळ|सामना|क्रीडा|स्पर्धा|विजेते/i.test(fullText)) {
    category = 'क्रीडा';
  } else if (/स्नेहमेळावा|पुस्तक|प्रकाशन|संस्कृती|उत्सव|सोहळा|जयंती/i.test(fullText)) {
    category = 'संस्कृती / सामाजिक';
  }

  // Common People Names Detection
  const knownPeople = [
    'शत्रुघ्न काटे', 'कुंदाताई भिसे', 'अनिताताई काटे', 'तुकाराम मुंढे',
    'राजाभाऊ दुर्गे', 'महेश लांडगे', 'रोहित पवार', 'रवि लांडगे', 'यशवंतभाऊ भोसले',
    'अमोल येलमर', 'अजय संभाजी पाताडे', 'राजू मिसाळ', 'सुलभाताई उबाळे', 'सुजाताताई पालांडे'
  ];

  const peopleFound = knownPeople.filter(p => fullText.includes(p));

  // Locations Detection
  const knownPlaces = [
    'पिंपळे सौदागर', 'पिंपरी', 'चिंचवड', 'मोशी', 'देहू', 'संत तुकाराम नगर', 'निगडी', 'प्राधिकरण', 'भोसरी', 'आकुर्डी'
  ];
  const placesFound = knownPlaces.filter(pl => fullText.includes(pl));

  // Organizations Detection
  const knownOrgs = [
    'पिंपरी-चिंचवड महापालिका', 'दिशा सोशल फाऊंडेशन', 'गुन्हे शाखा युनिट १', 'PMRDA', 'अन्न व औषध प्रशासन'
  ];
  const orgsFound = knownOrgs.filter(o => fullText.includes(o));

  // Political Parties Detection
  const knownParties = [
    'भाजपा', 'भारतीय जनता पक्ष', 'राष्ट्रवादी काँग्रेस', 'शिवसेना', 'काँग्रेस'
  ];
  const partiesFound = knownParties.filter(pt => fullText.includes(pt));

  return {
    category,
    people: Array.from(new Set(peopleFound)),
    places: Array.from(new Set(placesFound)),
    organizations: Array.from(new Set(orgsFound)),
    political_parties: Array.from(new Set(partiesFound))
  };
}

console.log("Local Extraction Result:", JSON.stringify(extractEntitiesLocally("पिंपळे सौदागर रस्त्याबाबत बैठक", sampleArticleText), null, 2));
