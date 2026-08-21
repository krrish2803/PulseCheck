# 🏗️ PulseWatch Architecture

This document provides a high-level overview of the data flow and system architecture for PulseWatch.

## System Flow Diagram

The following diagram illustrates the complete end-to-end pipeline, from the moment a user requests intelligence to the moment the AI generates strategic insights.

```mermaid
sequenceDiagram
    participant User as PulseWatch UI (Next.js)
    participant API as Next.js API (/trigger-scrape)
    participant BD as Bright Data (Scraper Studio)
    participant Target as Target Website (/target-demo)
    participant LLM as NVIDIA NIM (Llama 3.1)

    User->>API: 1. Click "Run Live Scraper"
    API->>BD: 2. Trigger Collector ID (API Key)
    BD->>Target: 3. Fetch HTML & Execute Selectors
    Target-->>BD: 4. Return DOM
    BD-->>API: 5. Return Structured JSON Payload

    alt Structural Failure (Redesign)
        API->>API: Detects missing keys (e.g., 'tier', 'price')
        API-->>User: ❌ Returns 200 OK with `isBroken: true` (Red State)
    else Successful Scrape
        API->>LLM: 6. Pipe raw JSON to LLM Prompt
        LLM-->>API: 7. Return Strategic Insights (JSON)
        API-->>User: 8. Return Aggregated Data (Green State)
    end
```

## The Self-Healing Loop
Traditional scrapers break permanently when a target changes its DOM. PulseWatch utilizes Bright Data's self-healing CLI to bridge this gap.

```mermaid
graph TD
    A[Target Redesigns Website] --> B[Scraper Selectors Fail]
    B --> C[PulseWatch Backend Detects Empty/Malformed Data]
    C --> D[Dashboard Displays 'Needs Heal' Alert]
    D --> E[Developer Runs: bdata scraper heal]
    E --> F[Bright Data AI Rewrites Selectors in the Cloud]
    F --> G[Collector ID Remains Unchanged]
    G --> H[PulseWatch Pipeline Restored (Zero Code Changes)]
```

## Tech Stack Overview
1. **Presentation Layer:** Next.js 14 App Router, styled with Tailwind CSS, animated with GSAP (ScrollTrigger), and visualized using Recharts.
2. **Serverless Backend:** Next.js Edge/Node API Routes handling JWT authentication, webhook dispatching, and secure 3rd-party API orchestration.
3. **Extraction Engine:** Bright Data proxies and Scraper Studio infrastructure handling the raw HTML parsing and JSON formatting.
4. **Intelligence Engine:** NVIDIA NIM APIs powering the LLM synthesis and RAG (Retrieval-Augmented Generation) chatbot features.
