---
name: enterprise-platform-architect
description: >-
  Use when refactoring codebase structure, converting monolithic scripts into microservices, implementing design patterns,
  enforcing API contracts, or setting up CI/CD & queuing infrastructure.
---

# Enterprise Platform & Systems Architect Skill

This skill guides structural refactoring, microservices separation, queue infrastructure, and code quality standards across the application.

## Responsibilities & Directives

### 1. Code Base & Architecture Refactoring
- **Modularity**: Refactor root scripts into modular, OOP or service-oriented layers (`/services`, `/controllers`, `/models`, `/queues`).
- **Standardized Interfaces**: Ensure all scrapers implement a unified `BaseScraper` contract with proper input validation and typed return structures.

### 2. Scalability & Operational Integrity
- **Task Scheduling & Queues**: Replace synchronous loop scripts with asynchronous queue workers (BullMQ / Redis).
- **Structured Logging & Diagnostics**: Implement standardized JSON loggers (Pino/Winston) with request IDs, trace contexts, and health check endpoints.
- **Testing & Verification**: Enforce unit tests for parsing modules and integration tests for API endpoints.
