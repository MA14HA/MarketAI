# MarketAI — AI Marketing Intelligence & Content Engine

> An AI-powered marketing workspace where teams can plan campaigns, generate content across formats, analyse audience sentiment, and repurpose assets — all from one tool.

![MarketAI Dashboard](./screenshots/dashboard.png)

---

## 🚀 Project Overview

MarketAI is a full-stack AI marketing platform built with **FastAPI + React**, powered by **Google Gemini**. It understands your brand's tone, audience, and campaign goals — and uses that context to generate platform-native marketing content across every major format.

This is **not** a generic content generator. Every output is shaped by your brand profile, campaign objective, and target audience.

---

## 🧩 Modules

| Module | Description |
|--------|-------------|
| **Brand & Campaign Setup** | Define brand tone, audience, guardrails, and campaign goals. AI validates tone/platform fit. |
| **Content Generation Hub** | Generate LinkedIn posts, Instagram captions, Twitter/X threads, video scripts, emails, blog outlines, Google Ads, and SEO metadata from a single brief. |
| **Content Repurposing Engine** | Upload blog posts, podcast/webinar transcripts. AI extracts insights, quotable lines, and generates all content formats from the original asset. |
| **Ad Copy & A/B Testing** | Generate 5 ad variants per platform with different psychological approaches (Emotional, Logical, Urgency, Social Proof, Curiosity). Mark as Winner/Rejected and export CSV. |
| **Audience & Sentiment Intelligence** | Paste customer reviews or social media comments. AI returns sentiment scores, top themes, high-impact comments, campaign angle suggestions, and a Voice of Customer summary. |
| **Content Calendar** | Visual monthly calendar. Filter by platform, get AI posting schedule recommendations, and export as CSV. |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, TailwindCSS, Recharts, React Router v6 |
| **Backend** | Python 3.11+, FastAPI, Uvicorn |
| **Database** | SQLite (via Python's built-in sqlite3) |
| **AI** | Google Gemini 1.5 Flash (`google-generativeai`) |
| **Fonts** | Syne (display), DM Sans (body), JetBrains Mono |

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.11+
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) (free tier available)

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/marketai.git
cd marketai
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Start the API server
uvicorn main:app --reload --port 8000
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
npm run dev
```

### 4. Open the app
Navigate to **http://localhost:5173**

The frontend proxies all `/api` requests to `http://localhost:8000` automatically.

---

## 📋 Feature List

### Module 1 — Brand & Campaign
- [x] Brand profile with name, industry, target audience (age, interests, pain points)
- [x] Brand tone selection (up to 3 from 7 options)
- [x] Keyword guardrails (include / avoid)
- [x] Campaign creation with goal, duration, platform targets
- [x] **AI validation** — checks if tone suits selected platforms, gives fit score + warnings

### Module 2 — Content Generation Hub
- [x] 3 LinkedIn post variants (thought leadership, story-based, direct CTA)
- [x] 2 Instagram caption variants (with and without emojis + hashtag set)
- [x] 5 Twitter/X posts (stat, question, hot take, tip, announcement)
- [x] 2 video scripts (30-second and 60-second with hook/body/CTA)
- [x] Email newsletter section (subject line + body + CTA)
- [x] Blog post outline (H1, H2s, key points, word count)
- [x] 3 Google Ad copy combos (headline + description)
- [x] SEO meta title + description
- [x] Per-piece refinement box ("Make this more aggressive", "Shorten this")
- [x] One-click copy per content piece

### Module 3 — Repurposing Engine
- [x] Upload types: blog post, podcast transcript, webinar transcript
- [x] Extracts top 5 key insights + quotable lines + main argument summary
- [x] Content coverage map (% of original used per section)
- [x] Auto-generates full Module 2 content from uploaded asset
- [x] Attribution note on each piece: "Based on [asset name]"

### Module 4 — Ad Copy & A/B Testing
- [x] 5 variants per run with distinct psychological angles
- [x] Side-by-side comparison view with AI confidence score (0-100)
- [x] Mark variants as Testing / Winner / Rejected
- [x] AI top-pick recommendation with one-sentence reasoning
- [x] Export all variants as CSV

### Module 5 — Sentiment Intelligence
- [x] Overall sentiment score (% Positive / Neutral / Negative)
- [x] Trend indicator (improving / stable / declining)
- [x] Top 5 positive themes + top 5 negative themes with example quotes
- [x] High-impact comments highlighted separately
- [x] 3 campaign angle suggestions (with platform recommendations)
- [x] AI-generated Voice of Customer paragraph
- [x] Word frequency bar chart

### Module 6 — Content Calendar
- [x] Visual monthly calendar grid
- [x] Filter by platform (LinkedIn, Instagram, Email, etc.)
- [x] AI optimal posting schedule recommendations
- [x] Status per piece (Draft / Ready / Scheduled / Published)
- [x] Export calendar as CSV

---

## ⚠️ Known Limitations

1. **No drag-and-drop calendar scheduling** — items must be scheduled via the API directly. A future version would add a drag-and-drop interface to move content onto calendar dates.
2. **Gemini rate limits** — The free tier of Gemini API has per-minute limits. Heavy use may trigger `429` errors; adding retry logic with exponential backoff would fix this.
3. **SQLite is single-file** — great for development and demos, but not suitable for concurrent production use. A migration to PostgreSQL would be the next step.
4. **No authentication** — all users share the same data store. Adding JWT-based auth would be needed for a multi-user deployment.
5. **Content calendar is read-only** — content pieces need to be generated first via the Content Hub before appearing in the calendar.

---

## 🎯 Key Prompt Design Decisions

### Brand Context Injection
Every prompt includes a structured `BRAND CONTEXT` block at the top, covering brand name, industry, tone words, and keyword guardrails. This ensures outputs respect brand voice even when the model generates creative content.

### Structured JSON-Only Responses
All prompts instruct Gemini to respond in a strict JSON schema with no preamble or markdown fences. A cleanup function strips any accidental backtick wrapping. This enables reliable parsing into React state.

### Psychological Variant Labeling (Ad Copy)
The ad copy prompt explicitly requests 5 variants, each using a **named psychological approach** (Emotional, Logical, Urgency, Social Proof, Curiosity). This prevents the model from generating 5 similar variations and ensures meaningful A/B test diversity.

---

## 📸 Screenshots

> Add screenshots to a `/screenshots` folder after recording your demo.

---

## 🗂 Project Structure

```
marketai/
├── backend/
│   ├── main.py              # FastAPI app + CORS
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── database.py      # SQLite init + schema
│   ├── routers/
│   │   ├── brand.py         # Module 1
│   │   ├── content.py       # Module 2
│   │   ├── repurpose.py     # Module 3
│   │   ├── adcopy.py        # Module 4
│   │   ├── sentiment.py     # Module 5
│   │   └── calendar.py      # Module 6
│   └── services/
│       └── gemini.py        # Gemini API client
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css
    │   ├── lib/
    │   │   └── api.js        # Axios API client
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   ├── Loader.jsx
    │   │   └── CopyButton.jsx
    │   └── pages/
    │       ├── Dashboard.jsx
    │       ├── BrandCampaign.jsx
    │       ├── ContentHub.jsx
    │       ├── Repurposing.jsx
    │       ├── AdCopy.jsx
    │       ├── SentimentIntel.jsx
    │       └── ContentCalendar.jsx
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 📝 100-Word Reflection

With more time, I would prioritise: (1) **Real drag-and-drop calendar** with react-dnd so users can visually move content onto dates; (2) **Tone consistency scorer** — a bonus feature where after generating content, Gemini rates how closely each piece matches the set brand tone on a 0–100 scale; (3) **Competitor analysis module** where you paste a competitor's post and get AI counter-messaging; (4) **PostgreSQL + auth** to make this production-ready for teams; (5) **Streaming responses** using Gemini's streaming API so users see content appear word-by-word instead of waiting for the full generation, dramatically improving perceived speed.
