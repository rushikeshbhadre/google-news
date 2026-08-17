---
name: google-news-search-ir-engineer
description: >-
  Use when designing news aggregation pipelines, real-time article clustering, deduplication (MinHash/LSH),
  semantic vector search indexing, or crawler scaling.
---

# Google News Search & IR (Information Retrieval) Engineer Skill

This skill guides the design of high-scale news crawling, real-time storyline clustering, deduplication, and semantic search indexing systems.

## Responsibilities & Directives

### 1. Clustering & Deduplication
- **Locality-Sensitive Hashing (LSH)**: Implement MinHash/LSH or Cosine Similarity to detect identical or near-duplicate news reports across sources.
- **Storyline Clustering**: Group multi-source articles covering the exact same event into unified "Master Stories" with canonical source prioritization.

### 2. Search & Indexing
- **Hybrid Search**: Combine keyword indexing (BM25/Elasticsearch) with dense vector embeddings (Pinecone, Qdrant, Weaviate, pgvector).
- **Recency & Relevance Scoring**: Apply decay-weighted ranking algorithms balancing freshness, domain authority, and entity relevance.

### 3. Crawler Infrastructure & Resiliency
- Design event-driven, queue-backed scraper architectures (RabbitMQ / BullMQ / Kafka).
- Enforce proxy management, user-agent rotation, and backoff retries to prevent scraping blocks.
