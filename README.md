# Fraud Shield — Stop Digital Arrest & Fake Authority Scams

> Built for **PromptWars x Quad Bengaluru (Hack2Skill | Google for Developers | Quad AI)**  
> **Chosen Stage:** **Stage 02 — The Hook** *(Catching panic, secrecy, and fake-authority coercion before any money or data is lost)*

## What Problem Does It Solve?
Modern scams in India rarely look like spam. Fraudsters impersonate **Police, CBI, Narcotics, Customs, TRAI, or RBI** on phone and WhatsApp video calls—putting victims under fake **"Digital Arrest"**, forbidding them from talking to family, and pressuring them to transfer money to a *"verification account"* before they have time to think.

**Fraud Shield** is built for **non-tech-savvy, scared, and rushed people** (elderly parents, first-time smartphone users, students):
- **Zero-jargon Panic UI:** Big readable buttons, custom shield logo, **A+ Large Text (Elder Mode)** toggle, calm reassurance (*"You are NOT under arrest"*), and 1-tap **"What is the caller doing?"** chips for users too stressed to type.
- **3 Input Modes:**
  1. **What They Said:** Paste/type caller threats or tap quick pressure-tactic chips (plus 3 one-click test scenarios including a Safe Control test).
  2. **Voice / Call Clip (Groq Whisper):** Record live speaker audio or upload a call clip (`whisper-large-v3-turbo`).
  3. **Fake Warrant / Chat Screenshot (Groq Vision `qwen/qwen3.8-27b`):** Upload a screenshot or click **"Try Sample Fake CBI Warrant"** to test Vision OCR + red-flag scanning in 1 click.
- **Sub-Second Hook Analysis (`openai/gpt-oss-120b` on Groq):**
  - Clear Red / Amber / Green verdict with risk manipulation meter, confidence score, and **Read Aloud** voice option.
  - Quotes the exact manipulative hooks (*Isolation & Secrecy*, *Fake Authority*, *Illegal Parcel Panic*, *Coerced Payment / Screen Share*).
  - Gives a verbatim **"Say This Out Loud, Then Hang Up"** script + **3 Counter-Questions** to expose a fake officer immediately.
- **Break the Isolation Escape Kit & Family Safety Card:**
  - 1-tap pre-filled **WhatsApp SOS message** to a trusted family member or friend (saved locally for quick reuse).
  - **Downloadable Family Safety Card (PNG / Print)** personalized with a trusted family contact's number and **1930** helpline for elderly parents.
  - Direct **1930 Cybercrime Helpline** call button & `cybercrime.gov.in` reporting link.
- **Zero-Failure Hybrid Guard:** Uses **Groq LPU** for sub-second AI reasoning and automatically falls back to a deterministic Indian-scam rule engine if API rate limits occur.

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
