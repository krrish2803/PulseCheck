# ⚡ PulseWatch

**Competitive Intelligence that Never Sleeps.**
Built for the Bright Data *"Into the Scrape-Verse"* Hackathon.

PulseWatch is an enterprise-grade competitive intelligence dashboard that solves the biggest problem in web scraping: **brittle CSS selectors**. Instead of spending hours manually fixing scrapers when a competitor redesigns their website, PulseWatch uses Bright Data's AI infrastructure to **self-heal** and automatically rewrite extraction logic without touching a single line of backend code.

### 🏆 Core Features
- **Self-Healing Extraction:** Intentionally break the dummy target page to simulate a competitor redesign, and watch Bright Data repair the scraper while keeping the same Collector ID.
- **NVIDIA AI Intelligence (RAG):** Scraped JSON is immediately piped into an NVIDIA Llama 3.1 (70B) LLM to generate real-time strategic insights (Summary, Impact, Recommendation).
- **Pulse AI Chatbot:** A built-in sliding chatbot that lets you talk directly to your competitors' live pricing data.
- **Webhooks & Alerts:** Automated Discord/Slack alerts trigger the moment a competitor changes their pricing.
- **Strict Structural Validation:** Our Next.js backend doesn't just check for a `200 OK`—it strictly validates the JSON schema to detect missing keys and halt the pipeline before bad data corrupts the AI.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- A Bright Data Account (Scraper Studio)
- An NVIDIA Developer Account (NIM API)

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/krrish2803/PulseCheck.git
cd PulseCheck
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory and add your API keys:
```env
BRIGHT_DATA_API_KEY="your_bright_data_key_here"
BRIGHT_DATA_COLLECTOR_ID="your_collector_id_here"
NVIDIA_API_KEY="your_nvidia_api_key_here"
JWT_SECRET="your_secure_jwt_secret"
WEBHOOK_URL="your_discord_or_slack_webhook_url" # Optional
```

### 4. Running the App
Start the development server:
```bash
npm run dev
```
Navigate to `http://localhost:3000` to view the landing page and dashboard.

---

## 💡 How to Run the "Self-Healing" Demo
To impress the judges, follow this exact flow:
1. Ensure your Bright Data collector is configured to scrape the dummy page (`/target-demo`).
2. Go to the PulseWatch Dashboard and click **"Run Live Scraper"**. Watch it succeed and populate the NVIDIA AI Insights.
3. Open the target dummy page in a new tab and click the red **"Simulate Competitor Redesign"** button. (This completely scrambles the DOM hierarchy and class names).
4. Return to the Dashboard and click **"Run Live Scraper"** again. It will detect the structural failure and throw a massive Red Alert.
5. Open your terminal and run the self-healing command:
   `npx @brightdata/cli bdata scraper heal <YOUR_COLLECTOR_ID>`
6. Run the scraper one last time on the Dashboard. It will succeed, turn Green, and issue a Cyan badge proving the Collector ID never changed. Zero backend code was touched!

---

## 🛠️ Tech Stack
- **Frontend:** Next.js 14, React, Tailwind CSS v4, GSAP, Recharts, Lucide-React
- **Backend:** Next.js App Router API Routes
- **Extraction:** Bright Data Scraper Studio
- **Intelligence:** NVIDIA NIM (Llama-3.1-70B-Instruct)
