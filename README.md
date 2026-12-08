# 奖学金志 · ScholarScroll

A minimalist, modern Chinese-style (*Xin Zhongshi* / 新中式) scholarship tracker and automated scraper for universities in **Mainland China, Hong Kong, and Taiwan**.

ScholarScroll focuses strictly on **data discovery, scraping, structured LLM extraction, enrichment (location & campus photos), and a clean tracking dashboard**.

---

## Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS (`Noto Serif SC` + `Inter`)
- **Database:** Prisma ORM + SQLite (`file:./dev.db`, swappable to PostgreSQL)
- **Scraping Engine:** Playwright (headless Chromium) + `pdf-parse`
- **Structured Extraction:** `@google/genai` (`gemini-2.5-flash` JSON schema mode)
- **Enrichment:** Wikipedia REST & Wikimedia Commons APIs

---

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   npx playwright install chromium
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   DATABASE_URL="file:./dev.db"
   LLM_API_KEY="your-gemini-api-key"
   ```

3. **Initialize the SQLite database & seed starter universities:**
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## API Endpoints
- `GET /api/universities` — List universities and scholarships with optional filters (`region`, `status`, `type`, `degreeLevel`, `q`)
- `POST /api/universities` — Add a new university URL to track and trigger scraping
- `GET /api/universities/[id]` — Fetch university details and scholarships
- `POST /api/scrape/university/[id]` — Re-scrape a single university
- `POST /api/scrape/all` — Queue sequential rate-limited scraping across all universities
- `GET /api/scrape/status` — Poll live batch scraping progress
