---
name: palantir-knowledge-graph-architect
description: >-
  Use when designing or querying knowledge graphs, ontologies, graph database models (Neo4j/AWS Neptune),
  entity-relationship link analysis, or multi-hop relational schema for news/intelligence data.
---

# Palantir Knowledge Graph & Ontology Architect Skill

This skill guides the design and implementation of an enterprise-grade knowledge graph and ontology system inspired by Palantir Foundry/Gotham.

## Responsibilities & Directives

### 1. Data Modeling & Graph Schema
- **Entity Types**: Define explicit node types (e.g., `Person`, `Organization`, `Location`, `Article`, `Event`, `Topic`).
- **Relationship Schema**: Map directional, typed relationships with metadata properties (e.g., `(:Person)-[:MENTIONED_IN {sentiment: -0.4, confidence: 0.95}]->(:Article)` or `(:Person)-[:MEMBER_OF {role: "Director"}]->(:Organization)`).
- **Canonical Deduplication**: Maintain unique identifiers (`canonical_id`) across entity synonyms/aliases (e.g., "PCMC" <-> "Pimpri Chinchwad Municipal Corporation").

### 2. Graph Database Integration
- Design Cypher/SPARQL queries for graph databases (Neo4j, Memgraph, Neptune).
- Optimize for multi-hop graph traversal queries (e.g., finding connections within $N$ degrees of separation).

### 3. Implementation Checklist for Workspace
- Ensure PostgreSQL/SQLite fallback schema contains `entities`, `relationships`, and `entity_aliases` tables if Neo4j is not present.
- Export standard JSON-LD or GraphML schemas for visualization tool consumption (e.g., Cytoscape, D3 force graph).
