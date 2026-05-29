# Proof-of-Concept Marketplace Engine

A high-performance, stateless backend API built for the marketplace proof-of-concept. This system is designed for quick response times, clean validation boundaries, and race-condition-free social engagement metrics.

Built with **NestJS**, **TypeScript**, **Zod**, and **MongoDB Atlas**.

---

## 🏗️ Architectural Decisions & Trade-offs

This engine was designed and built within a strict 4-5 hour window. To maximize engineering impact while building a stable system, a few deliberate architectural decisions were made:

### 1. Fast Reads via Document Denormalization
Marketplace feeds are read heavy—items are viewed thousands of times for every one profile change.
* **The Strategy:** The seller's profile details (`username`, `name`, and profile `picture`) are embedded directly inside the listing document[cite: 12].
* **The Payoff:** This eliminates expensive database joins (`$lookup`) on standard feed reads, delivering fast, sub-millisecond API responses.

### 2. Lock-Free High-Concurrency Engagement
Viral items can spark hundreds of simultaneous "likes," causing severe data race conditions or database row locks if not handled correctly.
* **The Strategy:** Interaction events are written to an isolated `likes` collection instead of bloating an array inside the product document[cite: 11, 14]. 
* **The Enforcement:** A database-level compound unique index enforces data integrity across `{ listingId, userId }`[cite: 11]. Counters are altered directly at the database engine layer using atomic `$inc` operators, completely removing application-state race risks[cite: 15].

### 3. Practical Time-Box Choices
* **Pagination:** Implemented scalable offset pagination (`skip`/`limit`) inside the aggregation pipelines for rapid feature development[cite: 13, 15]. For production scale, this can easily be adapted into a cursor token model.
* **Lightweight Security:** Used custom stateless JWT authentication guards[cite: 6, 13] to avoid pulling in heavy dependency frameworks while fully proving identity verification workflows.

---

## 📦 Directory Blueprint

```text
src/
├── auth/          # User registration, secure login, and JWT generation[cite: 3, 5]
├── categories/    # Product classification structure & automated DB seeding[cite: 8, 9]
├── listings/      # CRUD endpoints, full-text indices, Zod validators, and atomic metrics[cite: 12, 13, 15, 16]
├── app.module.ts  # Core application dependency aggregation registry[cite: 2]
└── main.ts        # Bootstrapper implementing global pipes and path routing prefixes[cite: 1]


┌────────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER (Mobile/Web)                     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTPS Requests (REST)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        NESTJS BACKEND ENGINE                           │
│                                                                        │
│  ┌───────────────────────┐               ┌──────────────────────────┐  │
│  │     GLOBAL LAYERS     │               │    FUNCTIONAL MODULES    │  │
│  │                       │               │                          │  │
│  │  ┌─────────────────┐  │               │    ┌────────────────┐    │  │
│  │  │ ValidationPipe  │──┼───────────────┼───►│   AuthModule   │    │  │
│  │  │     (Zod)       │  │               │    └────────────────┘    │  │
│  │  └─────────────────┘  │               │    ┌────────────────┐    │  │
│  │  ┌─────────────────┐  │               │    │CategoriesModule│    │  │
│  │  │  JwtAuthGuard   │──┼───────────────┼───►│                │    │  │
│  │  └─────────────────┘  │               │    └────────────────┘    │  │
│  │                       │               │    ┌────────────────┐    │  │
│  │                       │               │    │ ListingsModule │    │  │
│  │                       │               │    │                │
│  │                       │               │    └────────────────┘    │  │
│  └───────────────────────┘               └──────────────────────────┘  │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Mongoose / MongoDB Native Driver
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        DATA PERSISTENCE LAYER                          │
│                                                                        │
│   ┌─────────────────────┐ ┌──────────────────────┐ ┌───────────────┐   │
│   │    users            │ │  listings            │ │  likes        │   │
│   │  - Email (Unique)   │ │  - Denormalized Owner│ │  - Compound   │   │
│   │  - Hashed Passwords │ │  - Full-Text Index   │ │    Unique     │   │
│   │                     │ │  - Atomic Counter    │ │    Index      │   │
│   └─────────────────────┘ └──────────────────────┘ └───────────────┘   │
└────────────────────────────────────────────────────────────────────────┘