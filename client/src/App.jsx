import React, { useState, useEffect, useRef } from 'react';
import {
  Globe, Database, Play, Download, Search, PlusCircle,
  Layers, FileText, CheckCircle, Terminal, ExternalLink, Eye, X, RefreshCw,
  ChevronLeft, ChevronRight, Image as ImageIcon, MapPin, User, Tag, Filter,
  Quote, Calendar, UserCheck, Trash2, Building2, Landmark, LayoutGrid, Table, Clock
} from 'lucide-react';
import './index.css';

const API_BASE = 'http://localhost:5000/api';

const PORTAL_LOGOS = {
  shabnamnews: 'https://shabnamnewsonline.in/wp-content/uploads/2025/03/SHABNAM-NEWS-103.png',
  pcnews: 'https://pcnews.in/public/tenant/tenantd4ea65df-00a9-461a-9af0-221e6e281f4a/2026/Feb/9cmJBrcsxr9BYblhSV08cENnEQyKm3M848f9KieM.png',
  newspcmc: 'https://newspcmc.com/wp-content/uploads/2021/10/logo11.png',
  pclive7: 'https://pclive7.com/wp-content/uploads/2017/07/pc-logo1.png',
  pudhari: 'https://gumlet.assettype.com/pudharinews/2024-06/c76fa5b0-2bf2-42d3-a1d2-982c7c096043/Pudhari_Logo_PNG.png',
  lokmat: 'https://d3pc1xvrcw35tl.cloudfront.net/assets/images/lokmat-logo-white-v0.2.png',
  esakal: 'https://images.assettype.com/esakal-pb/2023-10/875ff967-349c-48de-ae2f-d15a8500e352/SakalHeader.png',
  saamtv: 'https://images.assettype.com/saamtv/2024-02/e032895d-5981-4417-b6d7-ef8ba31c9d66/Saamtv_logo.png',
  prabhat: 'https://www.dainikprabhat.com/images/logo-prabhat.png'
};

const getImageUrl = (url, siteId) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  let base = 'https://pcnews.in';
  if (siteId === 'shabnamnews') base = 'https://shabnamnewsonline.in';
  if (siteId === 'newspcmc') base = 'https://newspcmc.com';
  if (siteId === 'pclive7') base = 'https://pclive7.com';
  if (siteId === 'pudhari') base = 'https://pudhari.news';
  if (siteId === 'lokmat') base = 'https://www.lokmat.com';
  if (siteId === 'esakal') base = 'https://www.esakal.com';
  if (siteId === 'saamtv') base = 'https://saamtv.esakal.com';
  return base + (url.startsWith('/') ? '' : '/') + url;
};

/**
 * In-text 4-Tier Entity Highlighting Engine for Article Reader Modal
 */
function highlightEntitiesInText(text, article) {
  if (!text || typeof text !== 'string') return text;
  if (!article) return text;

  const parseList = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch (e) { return val.split(',').map(s => s.trim()); }
    }
    return [];
  };

  const people = parseList(article.people).filter(Boolean);
  const places = parseList(article.places).filter(Boolean);
  const orgs = parseList(article.organizations).filter(Boolean);
  const parties = parseList(article.political_parties).filter(Boolean);

  const entities = [];
  people.forEach(p => { if (p && String(p).trim().length >= 2) entities.push({ term: String(p).trim(), type: 'person' }); });
  places.forEach(p => { if (p && String(p).trim().length >= 2) entities.push({ term: String(p).trim(), type: 'place' }); });
  orgs.forEach(o => { if (o && String(o).trim().length >= 2) entities.push({ term: String(o).trim(), type: 'org' }); });
  parties.forEach(p => { if (p && String(p).trim().length >= 2) entities.push({ term: String(p).trim(), type: 'party' }); });

  if (entities.length === 0) return text;

  // Sort longest entity term first to avoid partial substring collisions
  entities.sort((a, b) => b.term.length - a.term.length);

  const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Build flexible regex patterns allowing Marathi vowel variations (ि vs ी, ु vs ू)
  const entityPatterns = entities.map(e => escapeRegExp(e.term).replace(/[िी]/g, '[िी]').replace(/[ुू]/g, '[ुू]'));
  const pattern = new RegExp(`(${entityPatterns.join('|')})`, 'gi');

  const getType = (partText) => {
    const pLower = partText.toLowerCase();
    for (const e of entities) {
      if (e.term.toLowerCase() === pLower) return e.type;
      const normE = e.term.toLowerCase().replace(/[िी]/g, 'ि').replace(/[ुू]/g, 'ु');
      const normP = pLower.replace(/[िी]/g, 'ि').replace(/[ुू]/g, 'ु');
      if (normE === normP) return e.type;
    }
    return null;
  };

  const parts = text.split(pattern);

  return parts.map((part, i) => {
    const type = getType(part);

    if (type === 'person') {
      return (
        <span key={i} className="inline-tag person-inline-tag" title="People (व्यक्ती)">
          <User className="inline-tag-icon" />
          <span className="inline-tag-text">{part}</span>
        </span>
      );
    } else if (type === 'place') {
      return (
        <span key={i} className="inline-tag place-inline-tag" title="Places (ठिकाण)">
          <MapPin className="inline-tag-icon" />
          <span className="inline-tag-text">{part}</span>
        </span>
      );
    } else if (type === 'org') {
      return (
        <span key={i} className="inline-tag org-inline-tag" title="Organizations (संस्था/संघटना)">
          <Building2 className="inline-tag-icon" />
          <span className="inline-tag-text">{part}</span>
        </span>
      );
    } else if (type === 'party') {
      return (
        <span key={i} className="inline-tag party-inline-tag" title="Political Parties (राजकीय पक्ष)">
          <Landmark className="inline-tag-icon" />
          <span className="inline-tag-text">{part}</span>
        </span>
      );
    }

    return part;
  });
}

/**
 * Article Reading Beautification & Quote Parser
 */
function renderBeautifiedArticleBody(textContent, article = {}) {
  if (!textContent) return <p className="article-paragraph">No text content available.</p>;

  const cleanContent = textContent
    .replace(/By\s+(?:ऑनलाइन\s+लोकमत|[^\n|]+)\s*\|\s*Updated:\s*[A-Za-z]+\s+\d+,\s+\d{4}\s+\d+:\d+\s+IST(?:\d{4}-\d{2}-\d{2}T[^\s]+)*/gi, '')
    .replace(/By\s+[\u0900-\u097F\s\w]+\|/gi, '')
    .replace(/Updated:\s*[A-Za-z]+\s+\d+,\s+\d{4}\s+\d+:\d+\s+IST/gi, '')
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+\d{1,2}:\d{2}/g, '')
    .replace(/Web Title\s*:[^\n]+/gi, '')
    .replace(/Web Summary\s*:[^\n]+/gi, '')
    .replace(/Click here to add Lokmat as your preferred news source on Google\.?/gi, '')
    .replace(/Previous ArticleNext Article[\s\S]*$/gi, '')
    .replace(/Get Latest Marathi News[\s\S]*$/gi, '')
    .replace(/टॅग्स\s*:[\s\S]*$/gi, '')
    .replace(/Tags\s*:[\s\S]*$/gi, '')
    .replace(/लोकल ते ग्लोबल बातम्यांसाठी डाऊनलोड करा[\s\S]*$/gi, '')
    .replace(/&#39;Pudhari&#39; is excited to announce[\s\S]*$/gi, '')
    .replace(/'Pudhari' is excited to announce[\s\S]*$/gi, '')
    .replace(/Stay updated with the latest news at your fingertips[\s\S]*$/gi, '')
    .replace(/Android and iOS Download now and stay updated[\s\S]*$/gi, '')
    .replace(/and stay updated, anytime, anywhere\./gi, '')
    .replace(/सकाळ(?:\&#43;|\+)\s*चे सदस्य व्हा[\s\S]*$/gi, '')
    .replace(/शॉपिंगसाठी\s*(?:\&#39;|')सकाळ प्राईम डील्स(?:\&#39;|')[\s\S]*$/gi, '')
    .replace(/related\s*articles[\s\S]*$/gi, '')
    .replace(/ताज्या\s*बातम्या[\s\S]*$/gi, '')
    .replace(/you\s*tube[\s\S]*$/gi, '')
    .replace(/Read latest Marathi news,\s*Watch Live Streaming on Esakal[\s\S]*$/gi, '')
    .replace(/Get Latest\s*Marathi News[\s\S]*$/gi, '')
    .replace(/Get Latest[\s\S]*hyperlocal news[\s\S]*$/gi, '')
    .replace(/Breaking news from India,\s*Pune,\s*Mumbai[\s\S]*$/gi, '')
    .replace(/Download the Esakal Marathi news Channel app[\s\S]*$/gi, '')
    .replace(/And Live taja batmya on Esakal Mobile App[\s\S]*$/gi, '')
    .trim();

  // Split into raw line blocks
  let rawLines = cleanContent.split(/\n+/).map(l => l.trim()).filter(Boolean);

  // Fallback: If text in DB is 1 single block without newlines, split on sentence ends (. / । / ? / !)
  // Exclude Marathi and English honorifics/abbreviations ending with '.' (e.g. मा. डॉ. श्री. स्व. दि. ता. Mr. Dr.)
  if (rawLines.length <= 1 && cleanContent.length > 200) {
    const honorificsPattern = '(?:मा|डॉ|श्री|सौ|स्व|दि|ता|कु|ॲड|एड|प्रा|कै|इ|मॅडम|इंजि|अॅड|श्रीमती|श्रीमान|Mr|Mrs|Ms|Dr|Prof|Shri|Smt|St|No|Vol|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec|vs|etc)';
    const smartSentenceRegex = new RegExp(`(?<=(?<!${honorificsPattern})\\.|\\।|\\?|\\!)\\s+`, 'g');
    rawLines = cleanContent.split(smartSentenceRegex).map(l => l.trim()).filter(Boolean);
  }

  // Pre-process: Merge orphaned list counter lines (e.g. "२.", "३.") with their following content line
  const mergedLines = [];
  for (let i = 0; i < rawLines.length; i++) {
    const current = rawLines[i];
    const isCounterOnly = /^[०-९0-9]+[\.\)]\s*$/.test(current);

    if (isCounterOnly && i + 1 < rawLines.length) {
      mergedLines.push(`${current} ${rawLines[i + 1]}`);
      i++; // Skip merged next line
    } else {
      mergedLines.push(current);
    }
  }

  const elements = [];
  const peopleList = Array.isArray(article.people) ? article.people : [];

  let stopRender = false;
  mergedLines.forEach((trimmed, idx) => {
    if (stopRender) return;
    if (/related\s+articles/i.test(trimmed) || /ताज्या\s+बातम्या/i.test(trimmed) || /you\s*tube/i.test(trimmed)) {
      stopRender = true;
      return;
    }
    // Check if line is a numbered list item (e.g. "२. कुरुळी फाटा...", "1. मौजे चिखली...")
    const numListMatch = trimmed.match(/^([०-९0-9]+[\.\)])\s*(.+)$/);

    // Strict Quote Card criteria: Must start and end with quotes OR be an explicit statement attribution
    const startsAndEndsWithQuotes = /^["“'`].+["”'`]$/.test(trimmed) && trimmed.length < 350;
    const hasAttributionQuote = (trimmed.includes('म्हणाले') || trimmed.includes('सांगितले') || trimmed.includes('आरोप करत')) && /^["“'‘].+/.test(trimmed) && trimmed.length < 250;
    const isBlockQuoteTag = trimmed.startsWith('blockquote:');

    const isQuote = (startsAndEndsWithQuotes || hasAttributionQuote || isBlockQuoteTag) && !trimmed.startsWith('Pimpri Chinchwad News:');

    // Check if paragraph is a section header line
    const isSubheader = !isQuote && !numListMatch && trimmed.length <= 110 && !trimmed.endsWith('.') && !trimmed.endsWith('।') && (trimmed.includes('!') || trimmed.includes(':') || trimmed.includes(';') || trimmed.includes('–') || trimmed.includes('-') || idx === 0);

    if (numListMatch) {
      elements.push(
        <div key={idx} className="article-list-item">
          <span className="list-item-badge">{numListMatch[1]}</span>
          <div className="list-item-content">
            {highlightEntitiesInText(numListMatch[2], article)}
          </div>
        </div>
      );
    } else if (isQuote) {
      let speaker = peopleList.length > 0 ? peopleList[0] : '';
      peopleList.forEach(person => {
        if (trimmed.includes(person)) speaker = person;
      });

      elements.push(
        <div key={idx} className="article-quote-box">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <Quote className="w-5 h-5 text-emerald-600 flex-shrink-0" style={{ marginTop: '2px' }} />
            <div style={{ flex: 1 }}>
              <div className="quote-content">
                "{highlightEntitiesInText(trimmed.replace(/^["“']|["”']$/g, ''), article)}"
              </div>
              {speaker && (
                <div className="quote-author">
                  — {speaker} (अधिकृत विधान / Quote)
                </div>
              )}
            </div>
          </div>
        </div>
      );
    } else if (isSubheader) {
      elements.push(
        <h4 key={idx} className="article-subheader">
          {highlightEntitiesInText(trimmed, article)}
        </h4>
      );
    } else {
      elements.push(
        <p key={idx} className="article-paragraph">
          {highlightEntitiesInText(trimmed, article)}
        </p>
      );
    }
  });

  return elements;
}

/**
 * Screenshot Mockup-Matched News Card Component
 */
function CustomNewsCard({ art, idx, PORTAL_LOGOS, setSelectedArticle, setActiveTagFilter, setCurrentPage }) {
  const [showAllEntities, setShowAllEntities] = useState(false);

  const parseList = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch (e) { return val.split(',').map(s => s.trim()); }
    }
    return [];
  };

  const places = parseList(art.places).filter(Boolean);
  const people = parseList(art.people).filter(Boolean);
  const orgs = parseList(art.organizations).filter(Boolean);
  const parties = parseList(art.political_parties).filter(Boolean);
  const writer = art.detail_author || art.list_author;

  const allEntities = [
    ...places.map(p => ({ type: 'place', label: p, icon: MapPin, className: 'place-pill' })),
    ...orgs.map(o => ({ type: 'organization', label: o, icon: Building2, className: 'org-pill' })),
    ...people.map(p => ({ type: 'person', label: p, icon: User, className: 'person-pill' })),
    ...parties.map(p => ({ type: 'party', label: p, icon: Landmark, className: 'party-pill' }))
  ];

  const visibleEntities = showAllEntities ? allEntities : allEntities.slice(0, 8);

  return (
    <div className="custom-news-card">
      {/* Top Header Row: Timestamp (Left) & Portal Badge (Right - annotated as Portal in mockup) */}
      <div className="card-top-bar">
        <div className="card-timestamp">
          <Clock className="w-5 h-5 text-slate-400" />
          <span>{art.date_published || 'AUG 16, 2026'}</span>
        </div>

        <div className="card-portal-badge">
          {PORTAL_LOGOS[art.site_id] ? (
            <img
              src={PORTAL_LOGOS[art.site_id]}
              alt={art.site_id}
              style={art.site_id === 'lokmat' ? { backgroundColor: '#dc2626', padding: '2px 6px', borderRadius: '4px', height: '22px', objectFit: 'contain' } : { height: '22px', objectFit: 'contain' }}
            />
          ) : (
            <span className="site-pill">{art.site_id}</span>
          )}
        </div>
      </div>

      {/* Headline Title */}
      <h3 className="custom-card-title" onClick={() => setSelectedArticle(art)}>
        {art.headline || art.list_heading}
      </h3>

      {/* Writer Tag */}
      {writer && (
        <div className="custom-card-writer">
          <UserCheck className="w-5 h-5 inline mr-1" />
          <span>लेखक: <strong>{writer}</strong></span>
        </div>
      )}

      {/* Excerpt Summary */}
      <p className="custom-card-excerpt">
        {art.text_content ? art.text_content.substring(0, 180) + '...' : 'No text preview available.'}
      </p>

      {/* Action Row: View Reader / Open Link (Annotated in user mockup) */}
      <div className="card-actions-row">
        <button
          className="card-action-btn view-btn"
          onClick={() => setSelectedArticle(art)}
        >
          <Eye className="w-5 h-5" /> View
        </button>
        <a
          href={art.article_url}
          target="_blank"
          rel="noreferrer"
          className="card-action-btn open-link-btn"
        >
          Open in new <ExternalLink className="w-5 h-5" />
        </a>
      </div>

      {/* Extracted Entities Section */}
      <div className="custom-card-entities-container">
        <div className="entities-header">
          <span>ENTITIES EXTRACTED ({allEntities.length})</span>
        </div>

        {allEntities.length === 0 ? (
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic', padding: '4px 0' }}>
            No entities detected
          </div>
        ) : (
          <div className="entities-pills-wrap">
            {visibleEntities.map((ent, eIdx) => {
              const IconComp = ent.icon;
              return (
                <span
                  key={eIdx}
                  className={`tag-pill ${ent.className}`}
                  title={`Click to filter by ${ent.type}`}
                  onClick={() => { setActiveTagFilter({ type: ent.type, value: ent.label }); setCurrentPage(1); }}
                >
                  <IconComp className="w-5 h-5" /> {ent.label}
                </span>
              );
            })}
          </div>
        )}

        {/* Show All Entities Expander Button */}
        {allEntities.length > 8 && (
          <button
            className="entities-toggle-btn"
            onClick={() => setShowAllEntities(!showAllEntities)}
          >
            {showAllEntities ? (
              <>Show Less ∧</>
            ) : (
              <>Show All {allEntities.length} Entities ∨</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [sites, setSites] = useState([]);
  const [articles, setArticles] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedSite, setSelectedSite] = useState('');
  const [totalPages, setTotalPages] = useState(10);
  const [batchSize, setBatchSize] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [logs, setLogs] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showAddSiteModal, setShowAddSiteModal] = useState(false);
  const [activeTagFilter, setActiveTagFilter] = useState(null); // { type: 'category'|'place'|'person', value: '...' }
  const [isApiLoading, setIsApiLoading] = useState(false);
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('माहिती लोड होत आहे...');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Helper to extract Day & Month for Card Circle Badge matching screenshot
  const formatDateBadge = (dateStr) => {
    if (!dateStr) return { day: '16', month: 'AUG' };
    const match = dateStr.match(/([A-Za-z]+)\s+(\d{1,2})|(\d{1,2})\s+([A-Za-z]+)/);
    if (match) {
      const month = (match[1] || match[4] || 'AUG').substring(0, 3).toUpperCase();
      const day = match[2] || match[3] || '16';
      return { day, month };
    }
    return { day: '16', month: 'AUG' };
  };

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // New site form state
  const [newSite, setNewSite] = useState({
    name: '',
    base_url: '',
    url_pattern: '',
    card_selector: '',
    title_selector: '',
    category_selector: '',
    author_selector: '',
    date_selector: '',
    image_selector: '',
    detail_headline_selector: '',
    detail_date_selector: '',
    detail_image_selector: '',
    detail_text_selector: '',
    detail_author_selector: ''
  });

  const terminalEndRef = useRef(null);

  // Fetch initial data
  const fetchSites = async () => {
    try {
      const res = await fetch(`${API_BASE}/sites`);
      const data = await res.json();
      if (data.success) setSites(data.sites);
    } catch (e) {
      console.error('Error fetching sites:', e);
    }
  };

  const fetchArticles = async (msg = 'बातम्या अपडेट होत आहेत...', siteOverride = null) => {
    setIsApiLoading(true);
    setIsTableLoading(true);
    setLoadingMessage(msg);
    try {
      const targetSite = siteOverride !== null ? siteOverride : selectedSite;
      const url = targetSite
        ? `${API_BASE}/articles?siteId=${targetSite}&search=${encodeURIComponent(searchQuery)}`
        : `${API_BASE}/articles?search=${encodeURIComponent(searchQuery)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setArticles(data.articles);
        setCurrentPage(1); // reset to page 1 on new data/search
      }
    } catch (e) {
      console.error('Error fetching articles:', e);
    } finally {
      setTimeout(() => {
        setIsApiLoading(false);
        setIsTableLoading(false);
      }, 400);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      const data = await res.json();
      if (data.success) {
        setJobs(data.jobs);
        setDbConnected(data.dbConnected);
      }
    } catch (e) {
      console.error('Error fetching jobs:', e);
    }
  };

  useEffect(() => {
    fetchSites();
    fetchArticles();
    fetchJobs();

    // Setup SSE log stream
    const eventSource = new EventSource(`${API_BASE}/logs/stream`);
    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.log) {
          setLogs(prev => [...prev.slice(-200), payload.log]);
          if (payload.log.includes('Scraping Completed') || (payload.log.includes('All') && payload.log.includes('already present'))) {
            fetchArticles();
            fetchJobs();
            setIsScraping(false);
          }
        }
      } catch (e) {
        console.error('SSE parse error:', e);
      }
    };

    return () => eventSource.close();
  }, [selectedSite, searchQuery]);

  useEffect(() => {
    fetchArticles();
  }, [selectedSite, searchQuery]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Handle Scrape Start
  const handleStartScrape = async () => {
    setIsScraping(true);
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] 🚀 Initiating multi-page scrape request...`]);
    try {
      const res = await fetch(`${API_BASE}/scrape/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId: selectedSite || null,
          totalPages: parseInt(totalPages, 10),
          batchSize: parseInt(batchSize, 10)
        })
      });
      const data = await res.json();
      if (!data.success) {
        setLogs(prev => [...prev, `❌ Error launching scrape: ${data.error}`]);
        setIsScraping(false);
      }
    } catch (e) {
      setLogs(prev => [...prev, `❌ Error launching scrape: ${e.message}`]);
      setIsScraping(false);
    }
  };

  // Handle Add Custom Site
  const handleAddSiteSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/sites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSite)
      });
      const data = await res.json();
      if (data.success) {
        setShowAddSiteModal(false);
        fetchSites();
        setNewSite({
          name: '', base_url: '', url_pattern: '', card_selector: '',
          title_selector: '', category_selector: '', author_selector: '',
          date_selector: '', image_selector: '', detail_headline_selector: '',
          detail_date_selector: '', detail_image_selector: '', detail_text_selector: '',
          detail_author_selector: ''
        });
      }
    } catch (err) {
      alert('Error adding site: ' + err.message);
    }
  };

  // Handle Excel Export
  const handleExportExcel = () => {
    const exportUrl = selectedSite
      ? `${API_BASE}/export/excel?siteId=${selectedSite}`
      : `${API_BASE}/export/excel`;
    window.open(exportUrl, '_blank');
  };

  // Helper to parse dates like "August 14, 2026", "14 Aug 2026", "2026-08-14" into timestamp
  const parsePublishDate = (dateStr) => {
    if (!dateStr) return 0;
    const cleaned = dateStr.replace(/[^a-zA-Z0-9,\s\/-]/g, '').trim();
    const ts = Date.parse(cleaned);
    if (!isNaN(ts)) return ts;
    return 0;
  };

  // Dynamic Filtering by Tag Filter (Category, Place, Person, Organization, Party)
  const filteredArticles = articles.filter(art => {
    if (activeTagFilter) {
      const val = activeTagFilter.value.toLowerCase();
      const field = activeTagFilter.type;
      if (field === 'place') {
        const places = Array.isArray(art.places) ? art.places : [];
        return places.some(p => typeof p === 'string' && p.toLowerCase().includes(val));
      } else if (field === 'person') {
        const people = Array.isArray(art.people) ? art.people : [];
        return people.some(p => typeof p === 'string' && p.toLowerCase().includes(val));
      } else if (field === 'organization') {
        const orgs = Array.isArray(art.organizations) ? art.organizations : [];
        return orgs.some(o => typeof o === 'string' && o.toLowerCase().includes(val));
      } else if (field === 'party') {
        const parties = Array.isArray(art.political_parties) ? art.political_parties : [];
        return parties.some(p => typeof p === 'string' && p.toLowerCase().includes(val));
      }
    }
    return true;
  }).sort((a, b) => {
    const dateA = parsePublishDate(a.date_published);
    const dateB = parsePublishDate(b.date_published);
    if (dateA !== dateB) {
      return dateB - dateA; // Day-wise descending: 14 Aug first, then 13, 12, etc.
    }
    const timeA = a.created_at ? new Date(a.created_at).getTime() : (a.id || 0);
    const timeB = b.created_at ? new Date(b.created_at).getTime() : (b.id || 0);
    return timeB - timeA;
  });

  // Handle Clear All Data
  const handleClearAllArticles = async () => {
    if (window.confirm('तुम्हाला खरोखर सर्व डेटा डिलीट करायचा आहे का? (Are you sure you want to clear all articles data?)')) {
      try {
        const res = await fetch(`${API_BASE}/articles/clear`, { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          fetchArticles('सर्व डेटा यशस्वीरित्या डिलीट झाला.', '');
          fetchJobs();
        }
      } catch (e) {
        alert('Error clearing data: ' + e.message);
      }
    }
  };

  // Handle Clear Portal Data (For selected portal)
  const handleClearPortalArticles = async (siteIdToClear) => {
    const targetSiteId = siteIdToClear || selectedSite;
    if (!targetSiteId) {
      alert('कृपया आधी एक न्यूज पोर्टल निवडा. (Please select a news portal first.)');
      return;
    }
    const targetSiteObj = sites.find(s => s.id === targetSiteId);
    const siteName = targetSiteObj ? targetSiteObj.name : targetSiteId;

    if (window.confirm(`तुम्हाला खरोखर "${siteName}" चा सर्व डेटा डिलीट करायचा आहे का? (Are you sure you want to clear articles data for ${siteName}?)`)) {
      try {
        const res = await fetch(`${API_BASE}/articles/clear`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId: targetSiteId })
        });
        const data = await res.json();
        if (data.success) {
          fetchArticles(`"${siteName}" चा डेटा डिलीट झाला.`, targetSiteId);
          fetchJobs();
        }
      } catch (e) {
        alert('Error clearing portal data: ' + e.message);
      }
    }
  };

  // Pagination Math
  const totalPagesCount = Math.max(1, Math.ceil(filteredArticles.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredArticles.length);
  const paginatedArticles = filteredArticles.slice(startIndex, endIndex);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="top-header">
        <div className="brand-title">
          <Globe className="w-5 h-5" />
          <span>NEWS SCRAPING COMMAND CENTRE</span>
        </div>
        <div className="header-actions">
          <div className="badge-db">
            <Database className="w-3.5 h-3.5" />
            <span>{dbConnected ? 'PostgreSQL Active' : 'Local JSON DB Active'}</span>
            <span className="status-dot"></span>
          </div>
          {selectedSite && (
            <button
              className="btn-secondary"
              style={{ backgroundColor: '#ea580c', color: '#ffffff', borderColor: '#c2410c' }}
              onClick={() => handleClearPortalArticles(selectedSite)}
              title={`Clear all data for ${sites.find(s => s.id === selectedSite)?.name || selectedSite}`}
            >
              <Trash2 className="w-4 h-4" /> Clear {sites.find(s => s.id === selectedSite)?.name || 'Portal'} Data
            </button>
          )}
          <button className="btn-secondary" style={{ backgroundColor: '#ef4444', color: '#ffffff', borderColor: '#dc2626' }} onClick={handleClearAllArticles}>
            <Trash2 className="w-4 h-4" /> Clear All Data
          </button>
          <button className="btn-secondary" onClick={handleExportExcel}>
            <Download className="w-4 h-4" /> Export Excel (.xlsx)
          </button>
          <button className="btn-primary" onClick={() => setShowAddSiteModal(true)}>
            <PlusCircle className="w-4 h-4" /> Add News Site
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="main-layout">
        {/* Sidebar Controls */}
        <aside className="sidebar">
          <div>
            <div className="sidebar-title">CONFIGURED PORTALS</div>
            <div className="site-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div
                className={`site-item-card ${selectedSite === '' ? 'active' : ''}`}
                onClick={() => {
                  setSelectedSite('');
                  setActiveTagFilter(null);
                  fetchArticles('सर्व पोर्टल्सच्या बातम्या लोड होत आहेत...', '');
                }}
              >
                <div>
                  <div className="site-name">All Configured Sites</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{sites.length} Active Portals</div>
                </div>
                <span className="site-status-badge">ALL</span>
              </div>

              {sites.map(site => (
                <div
                  key={site.id}
                  className={`site-item-card ${selectedSite === site.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedSite(site.id);
                    setActiveTagFilter(null);
                    fetchArticles(`"${site.name}" न्यूज पोर्टलच्या बातम्या लोड होत आहेत...`, site.id);
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {PORTAL_LOGOS[site.id] ? (
                      <img
                        src={PORTAL_LOGOS[site.id]}
                        alt={site.name}
                        className="portal-logo-sidebar"
                        style={site.id === 'lokmat' ? { backgroundColor: '#dc2626', padding: '3px 8px', borderRadius: '4px', height: '24px', objectFit: 'contain' } : {}}
                      />
                    ) : (
                      <div className="site-name">{site.name}</div>
                    )}
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>
                      {site.base_url}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className="sidebar-trash-btn"
                      title={`Clear ${site.name} articles`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearPortalArticles(site.id);
                      }}
                      style={{
                        padding: '4px',
                        borderRadius: '4px',
                        border: 'none',
                        background: 'transparent',
                        color: '#ef4444',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        opacity: selectedSite === site.id ? 1 : 0.7
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="site-status-badge">ACTIVE</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="content-area">
          {/* KPI Row */}
          <div className="kpi-row">
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Total Scraped Articles</div>
                <div className="kpi-value">{articles.length}</div>
              </div>
              <div className="kpi-icon"><FileText className="w-5 h-5" /></div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Active News Portals</div>
                <div className="kpi-value">{sites.length}</div>
              </div>
              <div className="kpi-icon"><Globe className="w-5 h-5" /></div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Total Scraping Jobs</div>
                <div className="kpi-value">{jobs.length}</div>
              </div>
              <div className="kpi-icon"><Layers className="w-5 h-5" /></div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Storage Backend</div>
                <div className="kpi-value" style={{ fontSize: '1.1rem' }}>{dbConnected ? 'PostgreSQL' : 'JSON File'}</div>
              </div>
              <div className="kpi-icon"><Database className="w-5 h-5" /></div>
            </div>
          </div>

          {/* Control Panel Card */}
          <div className="panel-card">
            <div className="panel-header">
              <div className="panel-title">
                <Play className="w-4 h-4 text-emerald-600" />
                <span>Scraper Allocation & Controls</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-secondary" onClick={() => { fetchArticles(); fetchJobs(); }}>
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
                <button
                  className="btn-primary"
                  disabled={isScraping}
                  onClick={handleStartScrape}
                >
                  <Play className="w-4 h-4" /> {isScraping ? 'Scraping Active...' : 'Launch Scraper'}
                </button>
              </div>
            </div>

            <div className="controls-grid">
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Target Website Portal</label>
                  {selectedSite && (
                    <button
                      type="button"
                      style={{
                        padding: '2px 8px',
                        fontSize: '0.72rem',
                        borderRadius: '4px',
                        backgroundColor: '#fff7ed',
                        color: '#c2410c',
                        border: '1px solid #ffedd5',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                      onClick={() => handleClearPortalArticles(selectedSite)}
                      title={`Clear ${sites.find(s => s.id === selectedSite)?.name || selectedSite} articles`}
                    >
                      <Trash2 className="w-3 h-3 text-orange-600" /> Clear Portal Data
                    </button>
                  )}
                </div>
                <select className="form-select" value={selectedSite} onChange={e => setSelectedSite(e.target.value)}>
                  <option value="">All Configured News Portals</option>
                  {sites.map(s => <option key={s.id} value={s.id}>{s.name} ({s.base_url})</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Total Pages (Pagination)</label>
                <input
                  type="number" min="1" max="50" className="form-input"
                  value={totalPages} onChange={e => setTotalPages(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Parallel Workers (Batch)</label>
                <input
                  type="number" min="1" max="10" className="form-input"
                  value={batchSize} onChange={e => setBatchSize(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Search Filter</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text" className="form-input" placeholder="Search headline, text..."
                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  />
                  <Search className="w-4 h-4" style={{ position: 'absolute', right: 10, top: 10, color: '#94a3b8' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Real-Time Terminal Log */}
          <div className="panel-card">
            <div className="panel-header" style={{ border: 'none', paddingBottom: 0 }}>
              <div className="panel-title">
                <Terminal className="w-4 h-4" />
                <span>Live Scraping Terminal Console Log</span>
              </div>
            </div>
            <div className="terminal-box">
              {logs.length === 0 ? (
                <div className="terminal-line" style={{ color: '#64748b' }}>Terminal ready. Click "Launch Scraper" to start processing...</div>
              ) : (
                logs.map((log, index) => <div key={index} className="terminal-line">{log}</div>)
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>

          {/* Articles Data Grid / Table Card */}
          <div className="panel-card" style={{ flex: 1 }}>
            <div className="panel-header">
              <div className="panel-title">
                <FileText className="w-4 h-4 text-teal-600" />
                <span>Scraped News Articles ({filteredArticles.length}) - Sorted Latest First</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* View Mode Toggle Controls */}
                <div className="view-toggle-container">
                  <button
                    className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Cards Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>Cards View</span>
                  </button>
                  <button
                    className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                    onClick={() => setViewMode('table')}
                    title="Table View"
                  >
                    <Table className="w-4 h-4" />
                    <span>Table View</span>
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  <span>Per Page:</span>
                  <select
                    className="form-select"
                    style={{ width: 'auto', padding: '4px 8px' }}
                    value={pageSize}
                    onChange={e => { setPageSize(parseInt(e.target.value, 10)); setCurrentPage(1); }}
                  >
                    <option value={12}>12</option>
                    <option value={24}>24</option>
                    <option value={48}>48</option>
                    <option value={96}>96</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Tag Filter Indicator Banner */}
            {activeTagFilter && (
              <div className="active-filter-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Filter className="w-4 h-4 text-blue-600" />
                  <span>
                    Active Tag Filter: <strong>{activeTagFilter.type.toUpperCase()}</strong> = "<strong>{activeTagFilter.value}</strong>"
                    ({filteredArticles.length} matching articles)
                  </span>
                </div>
                <button
                  className="btn-secondary" style={{ padding: '3px 10px', fontSize: '0.78rem' }}
                  onClick={() => setActiveTagFilter(null)}
                >
                  <X className="w-3.5 h-3.5" /> Clear Filter
                </button>
              </div>
            )}

            {/* View Switching Logic: Cards View vs Table View */}
            {viewMode === 'grid' ? (
              /* Screenshot-Matched Cards Grid View */
              <div className="articles-cards-grid">
                {isTableLoading && (
                  <div className="table-loader-overlay">
                    <div className="table-spinner-ring"></div>
                    <div className="table-loader-text">{loadingMessage}</div>
                  </div>
                )}
                {paginatedArticles.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No articles found. Click "Launch Scraper" above to fetch news articles!
                  </div>
                ) : (
                  paginatedArticles.map((art, idx) => (
                    <CustomNewsCard
                      key={art.id || idx}
                      art={art}
                      idx={idx}
                      PORTAL_LOGOS={PORTAL_LOGOS}
                      setSelectedArticle={setSelectedArticle}
                      setActiveTagFilter={setActiveTagFilter}
                      setCurrentPage={setCurrentPage}
                    />
                  ))
                )}
              </div>
            ) : (
              /* Table View */
              <div className="table-container">
                {isTableLoading && (
                  <div className="table-loader-overlay">
                    <div className="table-spinner-ring"></div>
                    <div className="table-loader-text">{loadingMessage}</div>
                  </div>
                )}
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Image</th>
                      <th>Portal</th>
                      <th>Writer (लेखक)</th>
                      <th>Places (ठिकाण)</th>
                      <th>People (व्यक्ती)</th>
                      <th>Organizations (संस्था/संघटना)</th>
                      <th>Political Parties (राजकीय पक्ष)</th>
                      <th>Headline</th>
                      <th>Date Published</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedArticles.length === 0 ? (
                      <tr>
                        <td colSpan="11" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                          No articles found. Click "Launch Scraper" above to fetch news articles!
                        </td>
                      </tr>
                    ) : (
                      paginatedArticles.map((art, idx) => {
                        const imgUrl = getImageUrl(art.detail_image_url || art.list_image_url, art.site_id);
                        return (
                          <tr key={art.id || idx}>
                            <td>{startIndex + idx + 1}</td>
                            <td>
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt="Thumb" className="table-thumb"
                                  onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                                />
                              ) : (
                                <div className="table-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                                  <ImageIcon className="w-4 h-4" />
                                </div>
                              )}
                            </td>
                            <td>
                              {PORTAL_LOGOS[art.site_id] ? (
                                <img
                                  src={PORTAL_LOGOS[art.site_id]}
                                  alt={art.site_id}
                                  className="portal-logo-icon"
                                  style={art.site_id === 'lokmat' ? { backgroundColor: '#dc2626', padding: '2px 6px', borderRadius: '4px', height: '22px', objectFit: 'contain' } : {}}
                                />
                              ) : (
                                <span className="site-pill">{art.site_id}</span>
                              )}
                            </td>

                            {/* Writer / Author Tag */}
                            <td>
                              {art.detail_author || art.list_author ? (
                                <span className="tag-pill" style={{ backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }}>
                                  <UserCheck className="w-3 h-3" /> {art.detail_author || art.list_author}
                                </span>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>-</span>
                              )}
                            </td>

                            {/* Places Tags (Clickable) */}
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {(() => {
                                  let rawPlaces = art.places;
                                  if (typeof rawPlaces === 'string') {
                                    try { rawPlaces = JSON.parse(rawPlaces); } catch (e) { rawPlaces = rawPlaces.split(',').map(s => s.trim()); }
                                  }
                                  if (Array.isArray(rawPlaces) && rawPlaces.length > 0) {
                                    return rawPlaces.filter(Boolean).map((place, pIdx) => (
                                      <span
                                        key={pIdx} className="tag-pill place-pill"
                                        title="Click to filter by Place"
                                        onClick={() => { setActiveTagFilter({ type: 'place', value: place }); setCurrentPage(1); }}
                                      >
                                        <MapPin className="w-3 h-3" /> {place}
                                      </span>
                                    ));
                                  }
                                  return <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>-</span>;
                                })()}
                              </div>
                            </td>

                            {/* People Tags (Clickable) */}
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {(() => {
                                  let rawPeople = art.people;
                                  if (typeof rawPeople === 'string') {
                                    try { rawPeople = JSON.parse(rawPeople); } catch (e) { rawPeople = rawPeople.split(',').map(s => s.trim()); }
                                  }
                                  if (Array.isArray(rawPeople) && rawPeople.length > 0) {
                                    return rawPeople.filter(Boolean).map((person, peIdx) => (
                                      <span
                                        key={peIdx} className="tag-pill person-pill"
                                        title="Click to filter by Person"
                                        onClick={() => { setActiveTagFilter({ type: 'person', value: person }); setCurrentPage(1); }}
                                      >
                                        <User className="w-3 h-3" /> {person}
                                      </span>
                                    ));
                                  }
                                  return <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>-</span>;
                                })()}
                              </div>
                            </td>

                            {/* Organizations Tags (Clickable) */}
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {(() => {
                                  let rawOrgs = art.organizations;
                                  if (typeof rawOrgs === 'string') {
                                    try { rawOrgs = JSON.parse(rawOrgs); } catch (e) { rawOrgs = rawOrgs.split(',').map(s => s.trim()); }
                                  }
                                  if (Array.isArray(rawOrgs) && rawOrgs.length > 0) {
                                    return rawOrgs.filter(Boolean).map((org, oIdx) => (
                                      <span
                                        key={oIdx} className="tag-pill org-pill"
                                        title="Click to filter by Organization"
                                        onClick={() => { setActiveTagFilter({ type: 'organization', value: org }); setCurrentPage(1); }}
                                      >
                                        <Building2 className="w-3 h-3" /> {org}
                                      </span>
                                    ));
                                  }
                                  return <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>-</span>;
                                })()}
                              </div>
                            </td>

                            {/* Political Parties Tags (Clickable) */}
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {(() => {
                                  let rawParties = art.political_parties;
                                  if (typeof rawParties === 'string') {
                                    try { rawParties = JSON.parse(rawParties); } catch (e) { rawParties = rawParties.split(',').map(s => s.trim()); }
                                  }
                                  if (Array.isArray(rawParties) && rawParties.length > 0) {
                                    return rawParties.filter(Boolean).map((party, paIdx) => (
                                      <span
                                        key={paIdx} className="tag-pill party-pill"
                                        title="Click to filter by Political Party"
                                        onClick={() => { setActiveTagFilter({ type: 'party', value: party }); setCurrentPage(1); }}
                                      >
                                        <Landmark className="w-3 h-3" /> {party}
                                      </span>
                                    ));
                                  }
                                  return <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>-</span>;
                                })()}
                              </div>
                            </td>

                            <td style={{ fontWeight: 600, maxWidth: '280px' }}>{art.headline || art.list_heading}</td>
                            <td>{art.date_published || 'N/A'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  className="btn-secondary" style={{ padding: '3px 8px', fontSize: '0.75rem' }}
                                  onClick={() => setSelectedArticle(art)}
                                >
                                  <Eye className="w-3.5 h-3.5" /> View
                                </button>
                                <a
                                  href={art.article_url} target="_blank" rel="noreferrer"
                                  className="btn-secondary" style={{ padding: '3px 8px', fontSize: '0.75rem', textDecoration: 'none' }}
                                >
                                  <ExternalLink className="w-3.5 h-3.5" /> Link
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls Footer */}
            {filteredArticles.length > 0 && (
              <div className="pagination-bar">
                <div>
                  Showing {filteredArticles.length === 0 ? 0 : startIndex + 1} to {endIndex} of {filteredArticles.length} articles
                </div>
                <div className="pagination-controls">
                  <button
                    className="page-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>

                  {Array.from({ length: Math.min(5, totalPagesCount) }, (_, i) => {
                    let pageNum = i + 1;
                    if (totalPagesCount > 5 && currentPage > 3) {
                      pageNum = currentPage - 3 + i + (currentPage >= totalPagesCount - 1 ? totalPagesCount - currentPage - 1 : 0);
                    }
                    if (pageNum <= 0 || pageNum > totalPagesCount) return null;
                    return (
                      <button
                        key={pageNum}
                        className={`page-btn ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    className="page-btn"
                    disabled={currentPage === totalPagesCount}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPagesCount))}
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Article Detail Preview Modal (Beautified Reader Layout) */}
      {selectedArticle && (
        <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {PORTAL_LOGOS[selectedArticle.site_id] ? (
                  <img
                    src={PORTAL_LOGOS[selectedArticle.site_id]}
                    alt="Logo"
                    style={selectedArticle.site_id === 'lokmat' ? { backgroundColor: '#dc2626', padding: '3px 8px', borderRadius: '4px', height: '24px', objectFit: 'contain' } : { height: '24px', filter: 'brightness(0) invert(1)' }}
                  />
                ) : (
                  <span className="site-pill">{selectedArticle.site_id}</span>
                )}
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>News Reader Mode</h3>
              </div>
              <X className="w-5 h-5 cursor-pointer" onClick={() => setSelectedArticle(null)} />
            </div>

            <div className="modal-body">
              {/* Headline Title */}
              <h2 className="article-headline-title">{selectedArticle.headline || selectedArticle.list_heading}</h2>

              {/* Subheader Meta Information */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.8rem', color: '#64748b', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> {selectedArticle.date_published || 'N/A'}
                </span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Globe className="w-3.5 h-3.5 text-slate-500" /> Portal: <strong>{selectedArticle.site_id}</strong>
                </span>
              </div>

              {/* Display Extracted Tags Bar */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '4px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                <span className="tag-pill category-pill">
                  <Tag className="w-3 h-3" /> Category: {selectedArticle.tag || 'General'}
                </span>
                {selectedArticle.places && (Array.isArray(selectedArticle.places) ? selectedArticle.places : []).map((p, i) => (
                  <span key={i} className="tag-pill place-pill">
                    <MapPin className="w-3 h-3" /> {p}
                  </span>
                ))}
                {selectedArticle.people && (Array.isArray(selectedArticle.people) ? selectedArticle.people : []).map((p, i) => (
                  <span key={i} className="tag-pill person-pill">
                    <User className="w-3 h-3" /> {p}
                  </span>
                ))}
                {selectedArticle.organizations && (Array.isArray(selectedArticle.organizations) ? selectedArticle.organizations : []).map((o, i) => (
                  <span key={i} className="tag-pill org-pill">
                    <Building2 className="w-3 h-3" /> {o}
                  </span>
                ))}
                {selectedArticle.political_parties && (Array.isArray(selectedArticle.political_parties) ? selectedArticle.political_parties : []).map((p, i) => (
                  <span key={i} className="tag-pill party-pill">
                    <Landmark className="w-3 h-3" /> {p}
                  </span>
                ))}
              </div>

              {/* Article Featured Image */}
              {(selectedArticle.detail_image_url || selectedArticle.list_image_url) && (
                <img
                  src={getImageUrl(selectedArticle.detail_image_url || selectedArticle.list_image_url, selectedArticle.site_id)}
                  alt="News" className="modal-image"
                />
              )}

              {/* Beautified Article Text Body with 4-Tier Entity Highlights */}
              <div className="article-body-text" style={{ marginTop: '8px' }}>
                {renderBeautifiedArticleBody(selectedArticle.text_content, selectedArticle)}
              </div>
            </div>

            <div className="modal-footer">
              <a
                href={selectedArticle.article_url} target="_blank" rel="noreferrer"
                className="btn-secondary" style={{ marginRight: 'auto', textDecoration: 'none' }}
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Original Web Link
              </a>
              <button className="btn-primary" onClick={() => setSelectedArticle(null)}>Done Reading</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Site Modal */}
      {showAddSiteModal && (
        <div className="modal-overlay" onClick={() => setShowAddSiteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Configure New Website Portal</h3>
              <X className="w-5 h-5 cursor-pointer" onClick={() => setShowAddSiteModal(false)} />
            </div>
            <form onSubmit={handleAddSiteSubmit}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">Portal Name</label>
                    <input className="form-input" required placeholder="e.g. Times of India" value={newSite.name} onChange={e => setNewSite({ ...newSite, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Base Category URL</label>
                    <input className="form-input" required placeholder="https://example.com/news" value={newSite.base_url} onChange={e => setNewSite({ ...newSite, base_url: e.target.value })} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">URL Pattern ({'{page}'} placeholder)</label>
                  <input className="form-input" required placeholder="https://example.com/news?page={page}" value={newSite.url_pattern} onChange={e => setNewSite({ ...newSite, url_pattern: e.target.value })} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">Article Card Selector</label>
                    <input className="form-input" required placeholder=".post-item, .article-card" value={newSite.card_selector} onChange={e => setNewSite({ ...newSite, card_selector: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Title Link Selector</label>
                    <input className="form-input" required placeholder="h2 a, .title a" value={newSite.title_selector} onChange={e => setNewSite({ ...newSite, title_selector: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">Detail Headline Selector</label>
                    <input className="form-input" placeholder="h1.post-title" value={newSite.detail_headline_selector} onChange={e => setNewSite({ ...newSite, detail_headline_selector: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Detail Text Body Selector</label>
                    <input className="form-input" placeholder=".article-body, .post-content" value={newSite.detail_text_selector} onChange={e => setNewSite({ ...newSite, detail_text_selector: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowAddSiteModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ marginLeft: '10px' }}>Save Portal Configuration</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Smooth Animated Splash Loader Overlay */}
      {isApiLoading && (
        <div className="splash-overlay">
          <div className="splash-card">
            <div className="splash-spinner-ring"></div>
            <div className="splash-title">प्रक्रिया सुरू आहे...</div>
            <div className="splash-subtitle">{loadingMessage}</div>
            <div className="splash-progress-bar">
              <div className="splash-progress-fill"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
