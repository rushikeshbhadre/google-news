const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '..', 'server', 'local_db_store.json');

function cleanMarathiPersonBaseName(name) {
    if (!name) return '';
    let s = name.trim();

    // Titles removal
    s = s.replace(/^(?:आमदार|खासदार|महापौर|आयुक्त|माजी|श्री\.|सौ\.|डॉ\.|मंत्री|उपमुख्यमंत्री|मुख्यमंत्री|सरपंच|अध्यक्ष|ज्येष्ठ\s+नेते|नेते|पोलीस inspector|पोलीस|कमिशनर)\s+/, '');
    
    // Grammatical Suffixes removal
    s = s.replace(/\s+(?:ने|ंनी|यांनी|यांच्या|यांना|यांचा|यांची|यांचे|यांच्याकडे|यांच्यासोबत|यांच्यावर|यांच्याविरोधात|म्हणाले|सांगितले|हस्ते|यांसारख्या|यांच्याकडून|यांच्यासह|यांचाही|यांशी)$/g, '');
    
    // Inflectional Marathi stem conversions
    s = s.replace(/रूंनी$/g, 'रू');
    s = s.replace(/रांनी$/g, 'र');
    s = s.replace(/सांनी$/g, 'स');
    s = s.replace(/वांनी$/g, 'व');
    s = s.replace(/गांनी$/g, 'ग');
    s = s.replace(/तांनी$/g, 'त');
    s = s.replace(/डांनी$/g, 'ड');
    s = s.replace(/बांनी$/g, 'ब');
    s = s.replace(/पांनी$/g, 'प');
    s = s.replace(/मांनी$/g, 'म');
    s = s.replace(/नांनी$/g, 'न');
    s = s.replace(/करांनी$/g, 'कर');
    s = s.replace(/करांची$/g, 'कर');
    s = s.replace(/करांचा$/g, 'कर');
    s = s.replace(/करांचे$/g, 'कर');
    s = s.replace(/करांना$/g, 'कर');
    s = s.replace(/(?:ने|ंनी|यांनी|यांच्या|यांना|यांचा|यांची|यांचे)$/g, '');

    return s.trim();
}

function processStoreNames() {
    console.log('🧹 Cleaning and Normalizing Person Names across DB...');
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));

    let totalCleaned = 0;
    store.articles.forEach(art => {
        if (art.people && art.people.length > 0) {
            const cleanedList = Array.from(new Set(
                art.people
                    .map(p => cleanMarathiPersonBaseName(p))
                    .filter(p => p && p.length >= 3 && !['बातमी', 'मजकूर', 'प्रतिनिधी', 'उपस्थित', 'सहभागी', 'कार्यकर्ते'].includes(p))
            ));
            art.people = cleanedList;
            totalCleaned++;
        }
    });

    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
    console.log(`✨ Success! Cleaned canonical names for ${totalCleaned} articles.`);
}

processStoreNames();
