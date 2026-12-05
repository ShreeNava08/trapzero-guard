export const QUICK_TACTIC_CHIPS = [
  {
    id: 'stay_on_video',
    label: 'Told me to stay on video/phone',
    phrase: 'They told me I am under digital arrest and must stay on the video call without disconnecting.',
  },
  {
    id: 'keep_secret',
    label: 'Said "Do not tell family"',
    phrase: 'They warned me to lock the room and keep this investigation strictly secret from my family.',
  },
  {
    id: 'fake_police_cbi',
    label: 'Claiming to be Police / CBI / RBI',
    phrase: 'The caller claims to be a CBI / Cyber Crime officer saying an arrest warrant is issued against my Aadhaar.',
  },
  {
    id: 'illegal_parcel',
    label: 'Illegal parcel / drugs threat',
    phrase: 'They say a FedEx / DHL parcel in my name was caught by Customs with illegal drugs or fake passports.',
  },
  {
    id: 'pay_verification',
    label: 'Asking for UPI / "verification" money',
    phrase: 'They are asking me to transfer money to an RBI verification account or pay a settlement fine right now.',
  },
  {
    id: 'screen_share',
    label: 'Asking for OTP / AnyDesk / screen share',
    phrase: 'They asked me to install AnyDesk / TeamViewer or share my screen and bank OTP.',
  },
];

export const TEST_SCENARIOS = [
  {
    id: 'digital_arrest',
    title: 'Fake CBI "Digital Arrest" Call',
    badge: 'High-Risk Scam',
    badgeTone: 'danger',
    chips: ['stay_on_video', 'keep_secret', 'fake_police_cbi'],
    text: 'This is Inspector Vikram Sharma from Mumbai Cyber Crime & CBI. Your Aadhaar card is linked to a money laundering FIR. You are now under Digital Arrest. Do NOT disconnect this WhatsApp video call and do NOT inform your son or anyone at home, or a local team will arrest you in 20 minutes. Transfer Rs. 85,000 to the RBI verification account immediately to prove your innocence.',
  },
  {
    id: 'customs_parcel',
    title: 'FedEx / Customs Drug Parcel Threat',
    badge: 'High-Risk Scam',
    badgeTone: 'danger',
    chips: ['illegal_parcel', 'fake_police_cbi', 'pay_verification'],
    text: 'Hello, calling from FedEx Mumbai Customs. A parcel booked on your PAN and Aadhaar to Taiwan was seized with 140g MDMA and 3 fake passports. Stay on the line while I connect you to Narcotics Control Bureau on Skype. Do not tell anyone as it is a national security matter. Pay Rs. 42,000 security deposit via UPI to close the warrant.',
  },
  {
    id: 'safe_bank_alert',
    title: 'Legitimate Bank SMS (Safe Control)',
    badge: 'Safe Control Test',
    badgeTone: 'safe',
    chips: [],
    text: 'Alert: INR 2,450.00 spent on your HDFC Bank Credit Card ending 4821 at Amazon Pay on 05-Dec-2026. If you did NOT make this transaction, immediately call the toll-free number printed on the back of your card or block your card inside the official HDFC MobileBanking app. HDFC Bank never asks for OTP or PIN.',
  },
];

export const OFFICIAL_REALITY_RULES = [
  {
    title: 'Zero "Digital Arrest" in India',
    detail: 'Indian Police, CBI, NCB, and Courts NEVER arrest or interrogate anyone over WhatsApp, Skype, or phone.',
  },
  {
    title: 'Real Officers Never Demand Money',
    detail: 'No government agency, RBI, or court ever asks you to transfer money to a "verification account" or pay bail via UPI.',
  },
  {
    title: 'Secrecy = 100% Scam',
    detail: 'Only scammers order you to lock your door, stay on the line, and hide the call from your family.',
  },
  {
    title: 'Never Install Screen-Share Apps',
    detail: 'AnyDesk, TeamViewer, or QuickSupport lets callers steal your bank balance and OTPs silently.',
  },
];

export const COUNTER_QUESTIONS = [
  'Give me your full name, rank, and police station landline number—I will hang up and verify via 112.',
  'Send a signed physical summons by registered post to my home address instead of WhatsApp.',
  'Let me add my son/daughter onto a conference call right now so they can speak with you.',
];
