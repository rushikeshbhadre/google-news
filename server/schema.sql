-- ============================================================================
-- Enterprise High-Scale News Command Centre Database Schema
-- Scalable for 10,000,000+ Articles with Declarative Range Partitioning & GIN Indexes
-- ============================================================================

-- Enable uuid and pg_trgm extensions if available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. Sites Table
CREATE TABLE IF NOT EXISTS sites (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    base_url TEXT NOT NULL,
    url_pattern TEXT NOT NULL,
    card_selector TEXT,
    title_selector TEXT,
    category_selector TEXT,
    author_selector TEXT,
    date_selector TEXT,
    image_selector TEXT,
    detail_headline_selector TEXT,
    detail_date_selector TEXT,
    detail_image_selector TEXT,
    detail_text_selector TEXT,
    detail_author_selector TEXT,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Partitioned Master Articles Table (Declarative Range Partitioning by Timestamp)
CREATE TABLE IF NOT EXISTS articles (
    id SERIAL,
    site_id VARCHAR(50) NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    page_num INT DEFAULT 1,
    tag VARCHAR(100) DEFAULT 'पिंपरी-चिंचवड',
    list_heading TEXT,
    headline TEXT NOT NULL,
    list_author VARCHAR(255),
    detail_author VARCHAR(255),
    date_published VARCHAR(100),
    date_published_ts BIGINT NOT NULL DEFAULT 0, -- Epoch milliseconds for partitioning
    list_image_url TEXT,
    detail_image_url TEXT,
    article_url TEXT UNIQUE NOT NULL,
    text_content TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, date_published_ts)
) PARTITION BY RANGE (date_published_ts);

-- 3. Monthly Partitions (Auto-created per year/month)
CREATE TABLE IF NOT EXISTS articles_2026_08 PARTITION OF articles
    FOR VALUES FROM (1785532800000) TO (1788211200000); -- Aug 2026

CREATE TABLE IF NOT EXISTS articles_2026_07 PARTITION OF articles
    FOR VALUES FROM (1782854400000) TO (1785532800000); -- Jul 2026

CREATE TABLE IF NOT EXISTS articles_default PARTITION OF articles
    DEFAULT; -- Fallback partition for all other dates

-- 4. Normalized Entity Registry (People, Places, Organizations, Political Parties Index)
CREATE TABLE IF NOT EXISTS entities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    entity_type VARCHAR(30) NOT NULL CHECK (entity_type IN ('person', 'place', 'organization', 'political_party')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Article-Entity Junction Table (High-Speed Relation Mapping)
CREATE TABLE IF NOT EXISTS article_entities (
    article_id INT NOT NULL,
    entity_id INT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, entity_id)
);

-- 6. Full-Text Search GIN Indexes & B-Tree Indexes
CREATE INDEX IF NOT EXISTS idx_entities_name_type ON entities(name, entity_type);
CREATE INDEX IF NOT EXISTS idx_article_entities_entity ON article_entities(entity_id);
CREATE INDEX IF NOT EXISTS idx_article_entities_article ON article_entities(article_id);
CREATE INDEX IF NOT EXISTS idx_articles_site ON articles(site_id);
