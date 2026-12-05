# TrapZero — Stop Digital Arrest & Fake Authority Scams

> **Live App:** https://trapzero-guard.vercel.app  
> Built for **PromptWars x Quad Bengaluru (Hack2Skill | Google for Developers | Quad AI)**  
> **Chosen Stage:** **Stage 02 — The Hook** *(Catching panic, secrecy, and fake-authority coercion before any money or data is lost)*

## What Problem Does It Solve?
Modern scams in India rarely look like spam. Fraudsters impersonate **Police, CBI, Narcotics, Customs, TRAI, or RBI** on phone and WhatsApp video calls—putting victims under fake **"Digital Arrest"**, forbidding them from talking to family, and pressuring them to transfer money to a *"verification account"* before they have time to think.

**TrapZero** is built for **non-tech-savvy, scared, and rushed people** (elderly parents, first-time smartphone users, students):
- **Accessible Cybersecurity UI:** Dark carbon (default) + Light mode toggle, **A+ Large Text** toggle, calm reassurance (*"You're not under arrest"*), and 1-tap **"Tap anything the caller is doing"** chips for users too stressed to type.
- **4 Interactive Modes + 6 Scam Templates:**
  1. **What They Said:** Paste/type caller threats or tap quick pressure-tactic chips (plus 3 one-click test scenarios including a Safe Control test, and 6 clickable India Scam Templates: Digital Arrest, Fake CBI/Police, Courier/Customs, KYC/Bank, Job offer, Investment).
  2. **Voice / Call Clip (Groq Whisper):** Record live speaker audio or upload a call clip (`whisper-large-v3-turbo`).
  3. **Fake Warrant / Chat Screenshot (Groq Vision `qwen/qwen3.8-27b`):** Upload a screenshot or click **"Try Sample Fake CBI Warrant"** to test Vision OCR + red-flag scanning in 1 click.
  4. **Practice Mode (Training Simulation):** Offline-safe 5-turn interactive simulation of a Digital Arrest call with instant green/red coaching feedback.
- **Sub-Second Hook Analysis (`openai/gpt-oss-120b` on Groq):**
  - Clear Red / Amber / Green verdict with target-style risk meter, confidence score, and **Read Aloud** voice option.
  - **"What the Scammer Will Say Next":** 2–3 predicted next pressure tactics paired with plain-English counters.
  - Quotes exact manipulative hooks (*Isolation & Secrecy*, *Fake Authority*, *Illegal Parcel Panic*, *Coerced Payment / Screen Share*).
  - Gives a verbatim **"Say This Out Loud, Then Hang Up"** script + **3 Counter-Questions** to expose a fake officer immediately.
- **1930 Report Copy, Escape Kit & Privacy:**
  - **Copy report for 1930 / cybercrime.gov.in:** 1-tap formatted incident summary (date/time, scam type, risk score, claimed identity, key phrases, original message) + direct link to `cybercrime.gov.in`.
  - 1-tap pre-filled **WhatsApp SOS message** to a trusted family member or friend + **Downloadable Family Safety Card (PNG / Print)**.
  - **Privacy-first:** Nothing pasted or recorded is stored in any database, `localStorage`, or server logs.
- **Zero-Failure Hybrid Guard (8s Timeout Fallback):** Uses **Groq LPU** for sub-second AI reasoning and automatically falls back within 8 seconds to a deterministic Indian-scam keyword rule engine if the API fails, times out, or returns invalid JSON.

## How to Test in 60 Seconds
1. Open **https://trapzero-guard.vercel.app**.
2. Click **"Fake CBI 'Digital Arrest' Call"** to inspect a high-risk verdict, target risk meter, *"What the Scammer Will Say Next"*, and the **1930 Report Copy** button.
3. Click **"Legitimate Bank SMS (Safe Control)"** to verify safe alerts return **No Scam Hook Detected**.
4. Open **Fake Warrant / Chat** -> click **"Try Sample Fake CBI Warrant"** to test Groq Vision OCR.
5. Open **Practice Mode** to walk through the 5-turn training simulation.

---

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, Lucide Icons, Web SpeechSynthesis & MediaRecorder APIs
- **Backend (Vercel Serverless Functions):** Node.js ES Modules (`api/analyze.js`, `api/transcribe.js`, `api/vision.js`, `api/health.js`)
- **AI Inference:** Groq API (`openai/gpt-oss-120b`, `whisper-large-v3-turbo`, `qwen/qwen3.8-27b` Vision)

---

## Run Locally
```bash
npm install
cp .env.example .env.local
# Add your GROQ_API_KEY inside .env.local
npm run dev
```

## Deploy to Vercel
1. Push this repository to GitHub (public repo).
2. Import the repository in **Vercel** (`Framework Preset: Vite`).
3. Add environment variable **`GROQ_API_KEY`** in Vercel Project Settings -> Environment Variables.
4. Click **Deploy**.
