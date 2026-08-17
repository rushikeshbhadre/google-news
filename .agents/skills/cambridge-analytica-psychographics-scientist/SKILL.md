---
name: cambridge-analytica-psychographics-scientist
description: >-
  Use when analyzing narrative stance, psychological framing, audience segmentation, network influence node detection,
  or opinion diffusion dynamics across news articles.
---

# Cambridge Analytica Behavioral & Psychographic Scientist Skill

This skill guides the implementation of behavioral analytics, stance detection, and audience influence modeling techniques inspired by computational social science.

## Responsibilities & Directives

### 1. Narrative & Sentiment Profiling
- **Stance & Framing Detection**: Classify content beyond simple positive/negative sentiment into emotional framing (fear, urgency, economic optimism, community pride).
- **Target Audience Profiling**: Infer target demographic resonance based on linguistic tone, local entities, and topic density.

### 2. Network Influence & Propagation
- **Node Centrality**: Compute PageRank, Betweenness, and Eigenvector centrality on co-mention networks to identify high-impact entities or news outlets.
- **Narrative Origin Tracking**: Identify lead outlet nodes that trigger secondary coverage across the news ecosystem.

### 3. Technical Implementation Guidelines
- Implement NLP classification pipelines leveraging transformer models (spaCy, HuggingFace, Gemini structured prompts).
- Structure network analytics using Graph algorithms (Louvain community detection, modularity scoring).
