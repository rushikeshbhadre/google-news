const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const scalableDbEngine = require('./scalable_db_engine');

const config = {
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'googlenews_db',
    password: process.env.PGPASSWORD || 'postgres',
    port: parseInt(process.env.PGPORT || '5432', 10),
};

const pool = new Pool(config);

let isPgConnected = false;

// Local file-backed storage fallback if PostgreSQL server isn't actively running
const storageFile = path.join(__dirname, 'local_db_store.json');

function loadLocalStore() {
    if (fs.existsSync(storageFile)) {
        try {
            const data = JSON.parse(fs.readFileSync(storageFile, 'utf8'));
            if (data && Array.isArray(data.articles)) {
                scalableDbEngine.bulkIndex(data.articles);
            }
            return data;
        } catch (e) {
            console.error('Error loading local db store:', e);
        }
    }
    return {
        sites: [
            {
                id: 'pcnews',
                name: 'PC News',
                base_url: 'https://pcnews.in/category/pcmc',
                url_pattern: 'https://pcnews.in/category/pcmc?page={page}',
                card_selector: '.post--item',
                title_selector: '.post--title a',
                category_selector: '.post--category',
                author_selector: '.post--meta a[href*="/author/"]',
                date_selector: '.post--meta a[href*="/date/"]',
                image_selector: '.post--img img',
                detail_headline_selector: 'h1.post-title',
                detail_date_selector: '.post--meta a[href*="/date/"]',
                detail_image_selector: '.feature-img--wrap img',
                detail_text_selector: '.post-single',
                detail_author_selector: '.post-author--info h4, .post--meta a[href*="/author/"]',
                status: 'active'
            },
            {
                id: 'shabnamnews',
                name: 'Shabnam News',
                base_url: 'https://shabnamnewsonline.in/',
                url_pattern: 'https://shabnamnewsonline.in/?paged={page}',
                card_selector: '.td_module_wrap, .td-module-container, div[class*="td_module_flex"]',
                title_selector: '.entry-title a, .td-module-title a, p.entry-title a, h3.entry-title a',
                category_selector: '.td-post-category, .entry-category',
                author_selector: '.td-post-author-name a, .td-post-author-name',
                date_selector: '.td-post-date time, time.entry-date, .td-module-date',
                image_selector: '.entry-thumb, img',
                detail_headline_selector: 'h1.tdb-title-text, h1.entry-title, h1.post-title, h1',
                detail_date_selector: '.td-post-date time, time.entry-date, .td-module-date',
                detail_image_selector: 'meta[property="og:image"], .td-modal-image, .td-post-featured-image img, .entry-thumb img',
                detail_text_selector: '.td-post-content, .tdb_single_content .tdb-block-inner, article',
                detail_author_selector: '.td-post-author-name a, .td-post-author-name, .tdb-author-name',
                status: 'active'
            },
            {
                id: 'newspcmc',
                name: 'News PCMC',
                base_url: 'https://newspcmc.com/?cat=5',
                url_pattern: 'https://newspcmc.com/?cat=5&paged={page}',
                card_selector: '.blog-post, article, .post',
                title_selector: 'h2 a, h3 a, .entry-title a',
                category_selector: '.category a, .cat-links a',
                author_selector: '.author a, .entry-author a',
                date_selector: 'time, .entry-date, .post-date',
                image_selector: 'img',
                detail_headline_selector: 'h1.entry-title, h1',
                detail_date_selector: 'time, .entry-date',
                detail_image_selector: 'meta[property="og:image"], .post-single img, .entry-content img, article img',
                detail_text_selector: '.entry-content, .post-content, article',
                detail_author_selector: '.author a, .entry-author a',
                status: 'active'
            },
            {
                id: 'pclive7',
                name: 'PCLIVE7',
                base_url: 'https://pclive7.com/?cat=83',
                url_pattern: 'https://pclive7.com/?cat=83&paged={page}',
                card_selector: '.blog-post, article, .post',
                title_selector: 'h2 a, h3 a, .entry-title a',
                category_selector: '.category a, .cat-links a',
                author_selector: '.author a, .entry-author a',
                date_selector: 'time, .entry-date, .post-date',
                image_selector: 'img',
                detail_headline_selector: 'h1.entry-title, h1',
                detail_date_selector: 'time, .entry-date',
                detail_image_selector: 'meta[property="og:image"], .post-single img, .entry-content img, article img',
                detail_text_selector: '.entry-content, .post-content, article',
                detail_author_selector: '.author a, .entry-author a',
                status: 'active'
            },
            {
                id: 'pudhari',
                name: 'Pudhari News',
                base_url: 'https://pudhari.news/pimpri-chinchwad',
                url_pattern: 'https://pudhari.news/pimpri-chinchwad?page={page}',
                card_selector: 'a[href*="/pimpri-chinchwad/"]',
                title_selector: 'h2, h3, h1',
                category_selector: '',
                author_selector: '',
                date_selector: 'time',
                image_selector: 'img',
                detail_headline_selector: 'h1',
                detail_date_selector: 'time',
                detail_image_selector: 'img[src*="gumlet"], meta[property="og:image"]',
                detail_text_selector: 'article',
                detail_author_selector: '',
                status: 'active'
            },
            {
                id: 'esakal',
                name: 'Esakal',
                base_url: 'https://www.esakal.com/topic/pimpri-chinchwad',
                url_pattern: 'https://www.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset={offset}',
                card_selector: 'a[href*="/pimpri-chinchwad/"]',
                title_selector: 'h2, h3, h1',
                category_selector: '',
                author_selector: '',
                date_selector: 'time',
                image_selector: 'img',
                detail_headline_selector: 'h1',
                detail_date_selector: 'time',
                detail_image_selector: 'img[src*="assettype"]',
                detail_text_selector: 'article',
                detail_author_selector: '',
                status: 'active'
            },
            {
                id: 'saamtv',
                name: 'Saam TV',
                base_url: 'https://saamtv.esakal.com/topic/pimpri-chinchwad',
                url_pattern: 'https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset={offset}',
                card_selector: 'a[href*="/pimpri-chinchwad/"]',
                title_selector: 'h2, h3, h1',
                category_selector: '',
                author_selector: '',
                date_selector: 'time',
                image_selector: 'img',
                detail_headline_selector: 'h1',
                detail_date_selector: 'time',
                detail_image_selector: 'img[src*="assettype"]',
                detail_text_selector: 'article',
                detail_author_selector: '',
                status: 'active'
            },
            {
                id: 'prabhat',
                name: 'Dainik Prabhat',
                base_url: 'https://www.dainikprabhat.com/category/%E0%A4%AA%E0%A4%BF%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%80-%E0%A4%9A%E0%A4%BF%E0%A4%82%E0%A4%9A%E0%A4%B5%E0%A4%A1',
                url_pattern: 'https://www.dainikprabhat.com/category/%E0%A4%AA%E0%A4%BF%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%80-%E0%A4%9A%E0%A4%BF%E0%A4%82%E0%A4%9A%E0%A4%B5%E0%A4%A1',
                card_selector: 'article',
                title_selector: 'a[href] h3, a[href]',
                category_selector: '',
                author_selector: '',
                date_selector: 'time',
                image_selector: 'img',
                detail_headline_selector: 'h1',
                detail_date_selector: 'time',
                detail_image_selector: 'meta[property="og:image"], img[src*="oraclecloud"]',
                detail_text_selector: '.prose, [class*="prose"], main',
                detail_author_selector: 'a[href*="/author/"]',
                status: 'active'
            }
        ],
        scrape_jobs: [],
        articles: []
    };
}

let localStore = loadLocalStore();

// Ensure newspcmc, pclive7, pudhari, lokmat, esakal & saamtv exist in loaded localStore.sites
if (!localStore.sites.some(s => s.id === 'esakal')) {
    localStore.sites.push({
        id: 'esakal',
        name: 'Esakal',
        base_url: 'https://www.esakal.com/topic/pimpri-chinchwad',
        url_pattern: 'https://www.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset={offset}',
        card_selector: 'a[href*="/pimpri-chinchwad/"]',
        title_selector: 'h2, h3, h1',
        category_selector: '',
        author_selector: '',
        date_selector: 'time',
        image_selector: 'img',
        detail_headline_selector: 'h1',
        detail_date_selector: 'time',
        detail_image_selector: 'img[src*="assettype"]',
        detail_text_selector: 'article',
        detail_author_selector: '',
        status: 'active'
    });
}

if (!localStore.sites.some(s => s.id === 'saamtv')) {
    localStore.sites.push({
        id: 'saamtv',
        name: 'Saam TV',
        base_url: 'https://saamtv.esakal.com/topic/pimpri-chinchwad',
        url_pattern: 'https://saamtv.esakal.com/api/v1/stories?topic=pimpri-chinchwad&limit=10&offset={offset}',
        card_selector: 'a[href*="/pimpri-chinchwad/"]',
        title_selector: 'h2, h3, h1',
        category_selector: '',
        author_selector: '',
        date_selector: 'time',
        image_selector: 'img',
        detail_headline_selector: 'h1',
        detail_date_selector: 'time',
        detail_image_selector: 'img[src*="assettype"]',
        detail_text_selector: 'article',
        detail_author_selector: '',
        status: 'active'
    });
}

if (!localStore.sites.some(s => s.id === 'lokmat')) {
    localStore.sites.push({
        id: 'lokmat',
        name: 'Lokmat',
        base_url: 'https://www.lokmat.com/pimpri-chinchwad/',
        url_pattern: 'https://www.lokmat.com/pimpri-chinchwad/page/{page}/',
        card_selector: 'figure, .news-card, article, [class*="news"], div.col-md-4, li.item, .list-news li',
        title_selector: 'h1, h2, h3, figcaption, a[href*="-a-"], a[href*="/pimpri-chinchwad/"], a[href*="/pune/"]',
        category_selector: '.category, .cat',
        author_selector: '.author, .byline',
        date_selector: 'time, .date, .time',
        image_selector: 'img',
        detail_headline_selector: 'h1',
        detail_date_selector: 'meta[property="article:published_time"], time, .date, .time',
        detail_image_selector: 'meta[property="og:image"], article img, .art-img img, figure img',
        detail_text_selector: 'article, .article-content, .art-text, main p, div[class*="content"]',
        detail_author_selector: '.author, .byline, a[href*="/author/"]',
        status: 'active'
    });
}

if (!localStore.sites.some(s => s.id === 'prabhat')) {
    localStore.sites.push({
        id: 'prabhat',
        name: 'Dainik Prabhat',
        base_url: 'https://www.dainikprabhat.com/category/%E0%A4%AA%E0%A4%BF%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%80-%E0%A4%9A%E0%A4%BF%E0%A4%82%E0%A4%9A%E0%A4%B5%E0%A4%A1',
        url_pattern: 'https://www.dainikprabhat.com/category/%E0%A4%AA%E0%A4%BF%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%80-%E0%A4%9A%E0%A4%BF%E0%A4%82%E0%A4%9A%E0%A4%B5%E0%A4%A1',
        card_selector: 'article',
        title_selector: 'a[href] h3, a[href]',
        category_selector: '',
        author_selector: '',
        date_selector: 'time',
        image_selector: 'img',
        detail_headline_selector: 'h1',
        detail_date_selector: 'time',
        detail_image_selector: 'meta[property="og:image"], img[src*="oraclecloud"]',
        detail_text_selector: '.prose, [class*="prose"], main',
        detail_author_selector: '',
        status: 'active'
    });
}

// Ensure prabhat site in localStore is updated with container selector
const prabhatSite = localStore.sites.find(s => s.id === 'prabhat');
if (prabhatSite) {
    prabhatSite.detail_text_selector = '.prose, [class*="prose"], main';
}

function saveLocalStore() {
    try {
        fs.writeFileSync(storageFile, JSON.stringify(localStore, null, 2), 'utf8');
    } catch (e) {
        console.error('Error saving local store:', e);
    }
}

function normalizeImageUrl(url, siteId) {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    
    let base = 'https://pcnews.in';
    if (siteId === 'shabnamnews') {
        base = 'https://shabnamnewsonline.in';
    } else if (siteId === 'newspcmc') {
        base = 'https://newspcmc.com';
    } else if (siteId === 'pclive7') {
        base = 'https://pclive7.com';
    } else if (siteId === 'pudhari') {
        base = 'https://pudhari.news';
    } else if (siteId === 'lokmat') {
        base = 'https://www.lokmat.com';
    } else if (siteId === 'esakal') {
        base = 'https://www.esakal.com';
    } else if (siteId === 'saamtv') {
        base = 'https://saamtv.esakal.com';
    }
    
    return base + (url.startsWith('/') ? '' : '/') + url;
}

// 100% Gemini AI Integration for High-Recall & Precision Entity Extraction (NotebookLM-Grade)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_ENDPOINTS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
];

const entityCache = new Map();

function extractEntitiesLocally(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || ''));

    let category = 'पिंपरी-चिंचवड';
    if (/गुन्हे|चोरी|खून|अटके|गुन्हा|पोलिस|पोलीस|एफआयआर|दुचाकी|मुसक्या/i.test(fullText)) {
        category = 'गुन्हेगारी';
    } else if (/आमदार|खासदार|भाजपा|काँग्रेस|शिवसेना|राष्ट्रवादी|राजकीय|निवडणूक|महायुती|महापौर|मुख्य प्रवक्ते|इशारा/i.test(fullText)) {
        category = 'राजकारण';
    } else if (/महापालिका|नगरसेवक|आयुक्त|रस्ता|पाणी|कचरा|विकास|प्रशासन|उपक्रम|बैठक|ध्वजारोहण|पोर्टल|प्रणाली/i.test(fullText)) {
        category = 'प्रशासन / विकास';
    } else if (/खेळ|सामना|क्रीडा|स्पर्धा|विजेते/i.test(fullText)) {
        category = 'क्रीडा';
    } else if (/स्नेहमेळावा|पुस्तक|प्रकाशन|संस्कृती|उत्सव|सोहळा|जयंती|स्वातंत्र्यदिन|तिरंगा|रॅली|मुलाखत/i.test(fullText)) {
        category = 'संस्कृती / सामाजिक';
    }

    const peopleSet = new Set();
    const knownPeople = [
        'शत्रुघ्न काटे', 'कुंदाताई भिसे', 'अनिताताई काटे', 'तुकाराम मुंढे',
        'राजाभाऊ दुर्गे', 'महेश लांडगे', 'रोहित पवार', 'रवि लांडगे', 'यशवंतभाऊ भोसले',
        'अमोल येलमर', 'अजय संभाजी पाताडे', 'राजू मिसाळ', 'सुलभाताई उबाळे', 'सुजाताताई पालांडे',
        'अमृता फडणवीस', 'देवेंद्र फडणवीस', 'अजित पवार', 'शरद पवार', 'गोपीनाथ मुंडे', 'उदय सामंत'
    ];
    knownPeople.forEach(p => { if (fullText.includes(p)) peopleSet.add(p); });

    // Dynamic Marathi Regex NER for Title/Honorific Prefix & Speech Action Suffix
    const titleRegex = /(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|मुख्यमंत्री|उपमंत्री|अध्यक्ष|उपाध्यक्ष|महापौर|उपमहापौर|आयुक्त|नगरसेवक|नगरसेविका|पोलीस अधिकारी|उपनिरीक्षक|सरपंच|संचालक|सचिव|पत्रकार)\s+([\u0900-\u097F\s]+?)(?=\s+(?:यांनी|यांना|यांच्या|यांचा|यांची|यांचे|यांच्याकडे|म्हणाले|सांगितले|उपस्थित|माहिती|उपक्रम|यांसोबत|व|आणि|,|\.|\n|$))/g;
    let m;
    while ((m = titleRegex.exec(fullText)) !== null) {
        let name = m[1].trim().replace(/^(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|अध्यक्ष|उपाध्यक्ष|नगरसेवक|नगरसेविका)\s+/g, '').trim();
        if (name.length >= 3 && name.length <= 35 && !name.includes('महापालिका') && !name.includes('शासकीय') && !name.includes('पोलीस')) {
            peopleSet.add(name);
        }
    }

    const actionRegex = /([\u0900-\u097F]{2,15}(?:\s+[\u0900-\u097F]{2,15}){1,3})\s+(?:यांनी|यांना|यांच्या|यांचा|यांची|यांचे|म्हणाले|सांगितले|स्पष्ट केले)/g;
    while ((m = actionRegex.exec(fullText)) !== null) {
        let name = m[1].trim().replace(/^(?:श्री\.?|सौ\.?|डॉ\.?|माजी|आमदार|खासदार|नेते|लोकनेते|मंत्री|अध्यक्ष|उपाध्यक्ष|नगरसेवक|नगरसेविका|आयुक्त)\s+/g, '').trim();
        if (name.length >= 3 && name.length <= 35 && !name.includes('महापालिका') && !name.includes('सोसायटी') && !name.includes('नगर')) {
            peopleSet.add(name);
        }
    }

    const knownPlaces = [
        'पिंपळे सौदागर', 'पिंपरी', 'चिंचवड', 'मोशी', 'देहू', 'संत तुकाराम नगर', 'निगडी', 'प्राधिकरण', 'भोसरी', 'आकुर्डी', 'पुणे', 'थेरगाव', 'वाकड', 'सांगवी', 'चाकण', 'खेड', 'मुंबई', 'महाराष्ट्र'
    ];
    const places = knownPlaces.filter(pl => fullText.includes(pl));

    const knownOrgs = [
        'पिंपरी-चिंचवड महापालिका', 'दिशा सोशल फाऊंडेशन', 'गुन्हे शाखा युनिट १', 'PMRDA', 'अन्न व औषध प्रशासन', 'पोलीस', 'महापालिका'
    ];
    const organizations = knownOrgs.filter(o => fullText.includes(o));

    const knownParties = [
        'भाजपा', 'भारतीय जनता पक्ष', 'राष्ट्रवादी काँग्रेस', 'शिवसेना', 'काँग्रेस'
    ];
    const political_parties = knownParties.filter(pt => fullText.includes(pt));

    return {
        category,
        people: Array.from(peopleSet),
        places: Array.from(new Set(places)),
        organizations: Array.from(new Set(organizations)),
        political_parties: Array.from(new Set(political_parties))
    };
}

async function extractEntitiesWithGemini(headline, textContent) {
    const fullText = ((headline || '') + '\n' + (textContent || '')).slice(0, 4000).trim();
    if (!fullText) return extractEntitiesLocally(headline, textContent);

    if (entityCache.has(fullText)) {
        return entityCache.get(fullText);
    }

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

    for (const url of GEMINI_ENDPOINTS) {
        try {
            const res = await fetch(`${url}?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt + '\n\nमजकूर:\n' + fullText }] }],
                    generationConfig: { 
                        responseMimeType: 'application/json',
                        temperature: 0.1 
                    }
                })
            });

            const data = await res.json();
            let rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
            
            if (res.status === 200 && rawJson) {
                rawJson = rawJson.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
                const parsed = JSON.parse(rawJson);
                
                const category = typeof parsed.category === 'string' && parsed.category.trim() ? parsed.category.trim() : 'पिंपरी-चिंचवड';

                const people = Array.isArray(parsed.people)
                    ? parsed.people.map(p => typeof p === 'string' ? p.trim() : '').filter(p => p.length >= 3)
                    : [];
                    
                const places = Array.isArray(parsed.places)
                    ? parsed.places.map(pl => typeof pl === 'string' ? pl.trim() : '').filter(pl => pl.length >= 2)
                    : [];

                const organizations = Array.isArray(parsed.organizations)
                    ? parsed.organizations.map(o => typeof o === 'string' ? o.trim() : '').filter(o => o.length >= 2)
                    : [];

                const political_parties = Array.isArray(parsed.political_parties)
                    ? parsed.political_parties.map(p => typeof p === 'string' ? p.trim() : '').filter(p => p.length >= 2)
                    : [];

                const result = {
                    category,
                    people: Array.from(new Set(people)),
                    places: Array.from(new Set(places)),
                    organizations: Array.from(new Set(organizations)),
                    political_parties: Array.from(new Set(political_parties))
                };
                entityCache.set(fullText, result);
                return result;
            }
        } catch (e) {
            console.error(`Gemini Entity Extraction Error (${url}):`, e.message);
        }
    }

    // High-Precision Local Devanagari Extractor Fallback
    const localResult = extractEntitiesLocally(headline, textContent);
    entityCache.set(fullText, localResult);
    return localResult;
}

// Test PG connection and initialize schema
async function initDb() {
    try {
        const client = await pool.connect();
        isPgConnected = true;
        console.log('✅ PostgreSQL Database connected successfully!');

        const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        await client.query(schemaSql);
        client.release();
        console.log('✅ PostgreSQL Schema initialized.');
    } catch (err) {
        isPgConnected = false;
        console.warn('⚠️  PostgreSQL connection failed/unavailable. Operating with hybrid Local JSON Store mode.');
    }
}

initDb();

module.exports = {
    pool,
    isPgConnected: () => isPgConnected,
    
    // API Abstraction layer
    async getSites() {
        if (isPgConnected) {
            const res = await pool.query('SELECT * FROM sites ORDER BY name ASC');
            return res.rows;
        }
        return localStore.sites;
    },

    async addSite(site) {
        if (isPgConnected) {
            const query = `
                INSERT INTO sites (id, name, base_url, url_pattern, card_selector, title_selector, category_selector, author_selector, date_selector, image_selector, detail_headline_selector, detail_date_selector, detail_image_selector, detail_text_selector, detail_author_selector, status)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
                RETURNING *;
            `;
            const values = [
                site.id, site.name, site.base_url, site.url_pattern,
                site.card_selector, site.title_selector, site.category_selector || '',
                site.author_selector || '', site.date_selector || '', site.image_selector || '',
                site.detail_headline_selector || '', site.detail_date_selector || '',
                site.detail_image_selector || '', site.detail_text_selector || '',
                site.detail_author_selector || '', 'active'
            ];
            const res = await pool.query(query, values);
            return res.rows[0];
        } else {
            localStore.sites.push({ ...site, status: 'active', created_at: new Date() });
            saveLocalStore();
            return site;
        }
    },

    async createJob(siteId, totalPages) {
        if (isPgConnected) {
            const res = await pool.query(
                'INSERT INTO scrape_jobs (site_id, total_pages, status) VALUES ($1, $2, $3) RETURNING *',
                [siteId, totalPages, 'running']
            );
            return res.rows[0];
        } else {
            const newJob = {
                id: localStore.scrape_jobs.length + 1,
                site_id: siteId,
                total_pages: totalPages,
                articles_found: 0,
                articles_scraped: 0,
                status: 'running',
                duration_seconds: 0,
                started_at: new Date()
            };
            localStore.scrape_jobs.push(newJob);
            saveLocalStore();
            return newJob;
        }
    },

    async updateJob(jobId, updates) {
        if (isPgConnected) {
            const fields = [];
            const values = [];
            let idx = 1;
            for (const [key, val] of Object.entries(updates)) {
                fields.push(`${key} = $${idx}`);
                values.push(val);
                idx++;
            }
            values.push(jobId);
            const query = `UPDATE scrape_jobs SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`;
            const res = await pool.query(query, values);
            return res.rows[0];
        } else {
            const job = localStore.scrape_jobs.find(j => j.id === jobId);
            if (job) {
                Object.assign(job, updates);
                saveLocalStore();
            }
            return job;
        }
    },

    async saveArticles(articlesList) {
        if (isPgConnected) {
            const saved = [];
            for (const art of articlesList) {
                const normListImg = normalizeImageUrl(art.list_image || art.list_image_url, art.site_id);
                const normDetailImg = normalizeImageUrl(art.detail_image_url, art.site_id);
                const entities = await extractEntitiesWithGemini(art.headline || art.list_heading, art.text || art.text_content);

                const query = `
                    INSERT INTO articles (job_id, site_id, page_num, tag, list_heading, headline, list_author, detail_author, date_published, list_image_url, detail_image_url, article_url, text_content, people, places)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                    ON CONFLICT (article_url) DO UPDATE SET
                        headline = EXCLUDED.headline,
                        detail_image_url = EXCLUDED.detail_image_url,
                        text_content = EXCLUDED.text_content,
                        people = EXCLUDED.people,
                        places = EXCLUDED.places
                    RETURNING *;
                `;
                const values = [
                    art.job_id || null, art.site_id, art.page_num, art.tag || '',
                    art.list_heading || '', art.headline || '', art.list_author || '',
                    art.detail_author || '', art.date_published || '', normListImg,
                    normDetailImg, art.url, art.text || art.text_content || '',
                    entities.people, entities.places
                ];
                try {
                    const res = await pool.query(query, values);
                    saved.push(res.rows[0]);
                } catch (e) {
                    console.error('Error saving article:', e.message);
                }
            }
            return saved;
        } else {
            const savedList = [];
            for (const art of articlesList) {
                const targetUrl = art.url || art.article_url;
                const existingIdx = localStore.articles.findIndex(a => a.article_url === targetUrl);
                const normListImg = normalizeImageUrl(art.list_image || art.list_image_url, art.site_id);
                const normDetailImg = normalizeImageUrl(art.detail_image_url, art.site_id);
                
                let entities = {
                    people: art.people || [],
                    places: art.places || [],
                    organizations: art.organizations || [],
                    political_parties: art.political_parties || []
                };
                if (!entities.people.length && !entities.places.length && !entities.organizations.length && !entities.political_parties.length) {
                    entities = await extractEntitiesWithGemini(art.headline || art.list_heading, art.text || art.text_content);
                }

                const artObj = {
                    id: existingIdx >= 0 ? localStore.articles[existingIdx].id : localStore.articles.length + 1,
                    job_id: art.job_id || null,
                    site_id: art.site_id,
                    page_num: art.page_num,
                    tag: art.tag || entities.category || 'पिंपरी-चिंचवड',
                    list_heading: art.list_heading || '',
                    headline: art.headline || '',
                    list_author: art.list_author || '',
                    detail_author: art.detail_author || '',
                    date_published: art.date_published || '',
                    list_image_url: normListImg,
                    detail_image_url: normDetailImg,
                    article_url: targetUrl,
                    text: art.text || art.text_content || '',
                    text_content: art.text || art.text_content || '',
                    author: art.detail_author || art.list_author || '',
                    category: entities.category || art.tag || 'पिंपरी-चिंचवड',
                    people: entities.people || [],
                    places: entities.places || [],
                    organizations: entities.organizations || [],
                    political_parties: entities.political_parties || [],
                    entities: entities,
                    created_at: existingIdx >= 0 && localStore.articles[existingIdx].created_at ? localStore.articles[existingIdx].created_at : new Date()
                };

                if (existingIdx >= 0) {
                    localStore.articles[existingIdx] = artObj;
                } else {
                    localStore.articles.push(artObj);
                }

                // Index into Scalable DB Engine in real time so queryArticles returns newly saved articles immediately
                scalableDbEngine.indexArticle(artObj);
                savedList.push(artObj);
            }
            saveLocalStore();
            return savedList;
        }
    },

    async getArticles(filter = {}) {
        if (!isPgConnected) {
            // High-Performance Inverted Index & Scalable Partition Engine
            const res = scalableDbEngine.queryArticles({
                siteId: filter.siteId || null,
                search: filter.search || '',
                person: filter.person || null,
                place: filter.place || null,
                page: 1,
                limit: 1000000 // Return all matching for API pagination
            });
            return res.articles.map(a => ({
                ...a,
                url: a.url || a.article_url,
                image_url: a.detail_image_url || a.list_image_url || a.image_url,
                list_image_url: normalizeImageUrl(a.list_image_url, a.site_id),
                detail_image_url: normalizeImageUrl(a.detail_image_url, a.site_id)
            }));
        }

        function parsePublishDate(dateStr) {
            if (!dateStr) return 0;
            const cleaned = dateStr.replace(/[^a-zA-Z0-9,\s\/-]/g, '').trim();
            const ts = Date.parse(cleaned);
            if (!isNaN(ts)) return ts;
            return 0;
        }

        list = [...list].sort((a, b) => {
            const dateA = parsePublishDate(a.date_published);
            const dateB = parsePublishDate(b.date_published);
            if (dateA !== dateB) {
                return dateB - dateA; // Primary: Date Published Descending (e.g. 14 Aug first, then 13 Aug, 12 Aug)
            }
            const timeA = a.created_at ? new Date(a.created_at).getTime() : (a.id || 0);
            const timeB = b.created_at ? new Date(b.created_at).getTime() : (b.id || 0);
            return timeB - timeA;
        });

        const enrichedList = await Promise.all(list.map(async (a) => {
            let people = a.people;
            let places = a.places;
            if (!people || !places || people.length === 0) {
                const entities = await extractEntitiesWithGemini(a.headline, a.text_content);
                people = entities.people;
                places = entities.places;
            }
            return {
                ...a,
                list_image_url: normalizeImageUrl(a.list_image_url, a.site_id),
                detail_image_url: normalizeImageUrl(a.detail_image_url, a.site_id),
                places: places || [],
                people: people || []
            };
        }));

        let finalList = enrichedList;

        if (filter.siteId) {
            finalList = finalList.filter(a => a.site_id === filter.siteId);
        }
        if (filter.search) {
            const q = filter.search.toLowerCase();
            finalList = finalList.filter(a => 
                (a.headline && a.headline.toLowerCase().includes(q)) || 
                (a.text_content && a.text_content.toLowerCase().includes(q)) ||
                (a.tag && a.tag.toLowerCase().includes(q))
            );
        }
        return finalList;
    },

    async getJobs() {
        if (isPgConnected) {
            const res = await pool.query('SELECT * FROM scrape_jobs ORDER BY id DESC');
            return res.rows;
        }
        return localStore.scrape_jobs;
    },

    async clearArticlesBySite(siteId) {
        if (isPgConnected) {
            try {
                if (siteId) {
                    await pool.query('DELETE FROM article_entities WHERE article_id IN (SELECT id FROM articles WHERE site_id = $1)', [siteId]);
                    await pool.query('DELETE FROM articles WHERE site_id = $1', [siteId]);
                    await pool.query('DELETE FROM scrape_jobs WHERE site_id = $1', [siteId]);
                } else {
                    await pool.query('DELETE FROM article_entities');
                    await pool.query('DELETE FROM articles');
                    await pool.query('DELETE FROM scrape_jobs');
                }
            } catch (e) {
                console.error('PostgreSQL Clear Error:', e.message);
            }
        }
        if (siteId) {
            localStore.articles = localStore.articles.filter(a => a.site_id !== siteId);
            localStore.scrape_jobs = localStore.scrape_jobs.filter(j => j.site_id !== siteId);
        } else {
            localStore.articles = [];
            localStore.scrape_jobs = [];
        }
        saveLocalStore();
        scalableDbEngine.bulkIndex(localStore.articles);
        return true;
    },

    async clearAllArticles(siteId) {
        return this.clearArticlesBySite(siteId);
    }
};
