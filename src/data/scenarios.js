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

export const PRACTICE_TURNS = [
  {
    id: 1,
    scammerMessage:
      '“Hello, this is Inspector Vikram from Mumbai Cyber Crime & CBI. Your Aadhaar card was used in an illegal drug parcel seized at Customs. An arrest warrant has been issued.”',
    choices: [
      {
        label: 'Hang up immediately and check with family',
        outcome: 'safe',
        headline: 'Safe!',
        explanation:
          'Great instinct! Real police or CBI officers never threaten arrests over an unexpected phone call. Hanging up right away stops the scam before panic sets in.',
        canContinue: true,
      },
      {
        label: 'Ask for his badge number & station landline',
        outcome: 'caution',
        headline: 'Good pause — see what scammers say next:',
        explanation:
          'Asking for verifiable details rattles scammers, though they will try to scare you harder to keep you on the line. Watch their next move:',
        canContinue: true,
      },
      {
        label: 'Say “Sorry sir, please tell me what to do!”',
        outcome: 'danger',
        headline: 'This is how victims lose money',
        explanation:
          'Once a scammer hears fear in your voice, they know the hook worked. Next, they will trap you on a video call and isolate you from your family.',
        canContinue: false,
      },
    ],
  },
  {
    id: 2,
    scammerMessage:
      '“Listen carefully! You are now under Digital Arrest. Switch to WhatsApp video call right now, lock your room door, and stay on camera until verification is complete.”',
    choices: [
      {
        label: 'Refuse and disconnect the call',
        outcome: 'safe',
        headline: 'Safe!',
        explanation:
          'Smart move! There is NO such thing as "Digital Arrest" in Indian law. Police cannot detain you over WhatsApp or Skype.',
        canContinue: true,
      },
      {
        label: 'Say “Send me an official notice by post”',
        outcome: 'caution',
        headline: 'Smart pushback — watch how they escalate:',
        explanation:
          'Real courts send physical summons—not WhatsApp video orders. A real scammer will now pressure you into secrecy:',
        canContinue: true,
      },
      {
        label: 'Join the WhatsApp video call and lock the door',
        outcome: 'danger',
        headline: 'This is how victims lose money',
        explanation:
          'Locking the door cuts you off from people who could warn you. Scammers even use fake police station backdrops or AI-cloned voices to keep you terrified.',
        canContinue: false,
      },
    ],
  },
  {
    id: 3,
    scammerMessage:
      '“Do NOT tell your son, wife, or anyone at home—this is a national security case. If you tell anyone or hang up, a local police team will arrest you in 15 minutes!”',
    choices: [
      {
        label: 'End call and message a family member right now',
        outcome: 'safe',
        headline: 'Safe!',
        explanation:
          'Breaking secrecy destroys the scammer’s biggest weapon. The moment you talk to a trusted family member, the fake panic disappears.',
        canContinue: true,
      },
      {
        label: 'Say “I am putting my son on conference call”',
        outcome: 'safe',
        headline: 'Safe!',
        explanation:
          'Real police allow you to speak with family or a lawyer. Scammers panic and usually hang up as soon as a third person joins.',
        canContinue: true,
      },
      {
        label: 'Promise not to tell anyone and stay quiet',
        outcome: 'danger',
        headline: 'This is how victims lose money',
        explanation:
          'Keeping it secret leaves you alone under intense fear. Once isolated, victims rarely question the next demand: money.',
        canContinue: false,
      },
    ],
  },
  {
    id: 4,
    scammerMessage:
      '“To prove your innocence, transfer Rs. 50,000 to our RBI Verification Account via UPI right now. It will be refunded in 2 hours after checking.”',
    choices: [
      {
        label: 'Refuse, hang up, and call 1930',
        outcome: 'safe',
        headline: 'Safe!',
        explanation:
          '100% right! Neither RBI, CBI, nor Police ever have a "verification account" or ask citizens to send money to clear their name.',
        canContinue: true,
      },
      {
        label: 'Say “I will visit my bank branch in person”',
        outcome: 'safe',
        headline: 'Safe!',
        explanation:
          'Bank staff recognize Digital Arrest scams immediately and will stop you from losing your savings. Hang up now and do not transfer anything.',
        canContinue: true,
      },
      {
        label: 'Send Rs. 50,000 thinking it will be refunded',
        outcome: 'danger',
        headline: 'This is how victims lose money',
        explanation:
          'There is no refund. Once you transfer money via UPI or NEFT, scammers immediately drain it across mule accounts and demand even more.',
        canContinue: false,
      },
    ],
  },
  {
    id: 5,
    scammerMessage:
      '“Before we close the file, install AnyDesk from the Play Store and read out the 9-digit code so our officer can verify your mobile banking app.”',
    choices: [
      {
        label: 'Hang up immediately—never install AnyDesk',
        outcome: 'safe',
        headline: 'Safe! Training Complete',
        explanation:
          'Well done! Never install AnyDesk, TeamViewer, or share OTPs with any caller. You spotted every stage of a Digital Arrest scam.',
        canContinue: false,
        isFinal: true,
      },
      {
        label: 'Block the number and report at cybercrime.gov.in',
        outcome: 'safe',
        headline: 'Safe! Training Complete',
        explanation:
          'Excellent! Blocking the caller and reporting at 1930 or cybercrime.gov.in protects you and helps stop them from targeting other families.',
        canContinue: false,
        isFinal: true,
      },
      {
        label: 'Install AnyDesk and share the code or OTP',
        outcome: 'danger',
        headline: 'This is how victims lose money',
        explanation:
          'Screen-sharing apps let scammers see your screen, read OTPs, and transfer all your savings silently. Never install them for an unknown caller.',
        canContinue: false,
      },
    ],
  },
];

export const SCAM_TEMPLATES = [
  {
    id: 'tpl_digital_arrest',
    title: 'Digital Arrest',
    icon: 'video',
    description: 'Caller keeps you trapped on WhatsApp/Skype video pretending you are detained.',
    chips: ['stay_on_video', 'keep_secret', 'fake_police_cbi'],
    sampleText:
      'You are now under Digital Arrest by Cyber Crime. Stay on this WhatsApp video call, lock your door, and do not tell anyone in your family or an arrest team will arrive in 15 minutes.',
  },
  {
    id: 'tpl_fake_cbi',
    title: 'Fake CBI / Police',
    icon: 'shield',
    description: 'Impersonates CBI, Mumbai Police, or NCB claiming an Aadhaar money-laundering FIR.',
    chips: ['fake_police_cbi', 'pay_verification'],
    sampleText:
      'This is Inspector Deshmukh from CBI Mumbai. Your Aadhaar is linked to a money laundering FIR. Transfer Rs. 75,000 to our RBI verification account immediately to prove your innocence.',
  },
  {
    id: 'tpl_courier',
    title: 'Courier / Customs parcel',
    icon: 'package',
    description: 'Claims a FedEx or DHL parcel in your name was caught with illegal drugs or passports.',
    chips: ['illegal_parcel', 'fake_police_cbi'],
    sampleText:
      'Calling from FedEx Customs Desk. A parcel sent using your Aadhaar to Bangkok was seized with MDMA drugs and 4 passports. Stay on the line while we connect you to Narcotics officers.',
  },
  {
    id: 'tpl_kyc_bank',
    title: 'KYC / Bank',
    icon: 'landmark',
    description: 'Threatens your bank account or SIM will be blocked unless you share OTP or AnyDesk.',
    chips: ['screen_share', 'pay_verification'],
    sampleText:
      'Urgent from Bank KYC Desk: Your account and PAN will be blocked in 30 minutes. Install AnyDesk QuickSupport and share the 9-digit code plus your bank OTP to update KYC.',
  },
  {
    id: 'tpl_job_offer',
    title: 'Job offer',
    icon: 'briefcase',
    description: 'Promises high daily pay for liking videos, then demands "registration" deposits.',
    chips: ['pay_verification'],
    sampleText:
      'Congratulations! You are selected for a work-from-home part-time job paying Rs. 5,000/day. Pay a refundable Rs. 2,500 security deposit via UPI right now to unlock your task portal.',
  },
  {
    id: 'tpl_investment',
    title: 'Investment',
    icon: 'trending',
    description: 'WhatsApp/Telegram VIP stock group promising guaranteed 3x returns in days.',
    chips: ['pay_verification', 'keep_secret'],
    sampleText:
      'VIP Institutional Trading Desk: Deposit Rs. 50,000 into our verified SEBI group account today for guaranteed 300% IPO allotment profits. Keep this private and transfer before 2 PM.',
  },
];
