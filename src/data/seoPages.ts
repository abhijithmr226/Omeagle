/**
 * Shared pure-TypeScript SEO catalog (safe to import from both React client and server.ts).
 * Every page the user links or searches for has unique, accurate metadata, keywords,
 * structured FAQs, comparison rows, and native-script labels.
 */

export const SITE_URL = 'https://www.omeagle.online';
export const SITE_NAME = 'Omeagle';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export interface SeoFaq {
  q: string;
  a: string;
}

export interface SeoFeature {
  iconKey: 'video' | 'lock' | 'shield' | 'globe' | 'zap' | 'message' | 'sliders' | 'smartphone' | 'sparkles' | 'map' | 'users' | 'eye';
  title: string;
  desc: string;
}

export interface SeoComparisonRow {
  feature: string;
  omeagle: string;
  competitor: string;
}

export interface SeoRoutePage {
  slug: string;
  path: string;
  category: 'alternative' | 'feature' | 'region' | 'language';
  title: string;
  metaDesc: string;
  keywords: string[];
  h1: string;
  heroSub: string;
  summaryText: string;
  kicker: string;
  targetKeyword: string;
  lang: string;
  dir: 'ltr' | 'rtl';
  features: SeoFeature[];
  steps: Array<{ title: string; desc: string }>;
  faqs: SeoFaq[];
  comparison?: {
    competitorName: string;
    rows: SeoComparisonRow[];
  };
  cityInfo?: {
    name: string;
    region: string;
    country: string;
    localLanguages: string[];
    popularTopics: string[];
  };
  relatedPaths: string[];
}

export interface NativeUiLabels {
  home: string;
  startVideo: string;
  startText: string;
  onlineUsers: string;
  howItWorksTitle: string;
  whyChoose: (keyword: string) => string;
  faqsTitle: string;
  readyTitle: string;
  readySub: string;
  langHubsTitle: string;
  activeHubsTitle: string;
  relatedTitle: string;
  overviewTitle: string;
  comparisonTitle: (competitor: string) => string;
}

export const NATIVE_UI_LABELS: Record<string, NativeUiLabels> = {
  en: {
    home: 'Home',
    startVideo: 'Start Video Chat',
    startText: 'Start Text Chat',
    onlineUsers: 'online now',
    howItWorksTitle: 'How to Start Chatting',
    whyChoose: (k) => `Why Use Omeagle for ${k}`,
    faqsTitle: 'Frequently Asked Questions',
    readyTitle: 'Ready to meet someone new?',
    readySub: 'Start a free 1-on-1 video or text chat right in your browser with no account required.',
    langHubsTitle: 'Multilingual Hubs',
    activeHubsTitle: 'Regional Chat Rooms',
    relatedTitle: 'Explore More Chat Rooms',
    overviewTitle: 'Quick Overview',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  hi: {
    home: 'होम',
    startVideo: 'फ्री वीडियो चैट शुरू करें',
    startText: 'टेक्स्ट चैट शुरू करें',
    onlineUsers: 'अभी ऑनलाइन हैं',
    howItWorksTitle: 'कैसे शुरू करें',
    whyChoose: (k) => `${k} के लिए Omeagle क्यों चुनें`,
    faqsTitle: 'अक्सर पूछे जाने वाले सवाल',
    readyTitle: 'नए लोगों से बात करने के लिए तैयार हैं?',
    readySub: 'बिना किसी रजिस्ट्रेशन के एक क्लिक में तुरंत 1-on-1 लाइव वीडियो या टेक्स्ट चैट शुरू करें।',
    langHubsTitle: 'क्षेत्रीय भाषा हब',
    activeHubsTitle: 'लोकप्रिय शहर चैट रूम',
    relatedTitle: 'अन्य लोकप्रिय चैट पेज',
    overviewTitle: 'संक्षिप्त जानकारी',
    comparisonTitle: (c) => `Omeagle बनाम ${c}`,
  },
  bn: {
    home: 'হোম',
    startVideo: 'ফ্রি ভিডিও চ্যাট শুরু করুন',
    startText: 'টেক্সট চ্যাট শুরু করুন',
    onlineUsers: 'এখন অনলাইনে',
    howItWorksTitle: 'কিভাবে শুরু করবেন',
    whyChoose: (k) => `${k}-এর জন্য কেন Omeagle`,
    faqsTitle: 'সাধারণ প্রশ্নোত্তর',
    readyTitle: 'নতুন বন্ধুদের সাথে কথা বলতে প্রস্তুত?',
    readySub: 'কোনো লগইন বা সাইনআপ ছাড়াই ব্রাউজারে তাৎক্ষণিক ভিডিও বা টেক্সট চ্যাট শুরু করুন।',
    langHubsTitle: 'আঞ্চলিক ভাষার হাব',
    activeHubsTitle: 'জনপ্রিয় শহরসমূহ',
    relatedTitle: 'আরও চ্যাট রুম দেখুন',
    overviewTitle: 'সংক্ষিপ্ত বিবরণ',
    comparisonTitle: (c) => `Omeagle বনাম ${c}`,
  },
  ta: {
    home: 'முகப்பு',
    startVideo: 'இலவச வீடியோ சாட்',
    startText: 'உரை சாட் தொடங்கு',
    onlineUsers: 'ஆன்லைனில் உள்ளனர்',
    howItWorksTitle: 'எப்படி தொடங்குவது',
    whyChoose: (k) => `${k}-க்கு Omeagle ஏன் சிறந்தது`,
    faqsTitle: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
    readyTitle: 'புதியவர்களுடன் பேச தயாரா?',
    readySub: 'பதிவு இல்லாமல் உடனே இலவச 1-on-1 வீடியோ அல்லது உரை சாட் தொடங்குங்கள்.',
    langHubsTitle: 'மொழி மையங்கள்',
    activeHubsTitle: 'பிரபல நகர அறைகள்',
    relatedTitle: 'மேலும் சாட் பக்கங்கள்',
    overviewTitle: 'சுருக்கமான தகவல்',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  te: {
    home: 'హోమ్',
    startVideo: 'ఉచిత వీడియో చాట్',
    startText: 'టెక్స్ట్ చాట్ ప్రారంభించండి',
    onlineUsers: 'ఆన్‌లైన్‌లో ఉన్నారు',
    howItWorksTitle: 'ఎలా ప్రారంభించాలి',
    whyChoose: (k) => `${k} కోసం Omeagle ఎందుకు`,
    faqsTitle: 'తరచుగా అడిగే ప్రశ్నలు',
    readyTitle: 'కొత్త వారితో మాట్లాడటానికి సిద్ధమా?',
    readySub: 'సైన్-అప్ లేకుండానే వెంటనే ఉచిత వీడియో లేదా టెక్స్ట్ చాట్ ప్రారంభించండి.',
    langHubsTitle: 'భాషా హబ్‌లు',
    activeHubsTitle: 'నగర చాట్ రూమ్‌లు',
    relatedTitle: 'మరిన్ని చాట్ రూమ్‌లు',
    overviewTitle: 'సంగ్రహ వివరాలు',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  mr: {
    home: 'होम',
    startVideo: 'मोफत व्हिडिओ चॅट',
    startText: 'टेक्स्ट चॅट सुरू करा',
    onlineUsers: 'सध्या ऑनलाइन',
    howItWorksTitle: 'कसे सुरू करावे',
    whyChoose: (k) => `${k} साठी Omeagle का निवडावे`,
    faqsTitle: 'वारंवार विचारले जाणारे प्रश्न',
    readyTitle: 'नवीन लोकांशी बोलायला तयार आहात?',
    readySub: 'कोणत्याही लॉगिनशिवाय थेट ब्राउझरमध्ये मोफत व्हिडिओ किंवा टेक्स्ट चॅट सुरू करा.',
    langHubsTitle: 'प्रादेशिक भाषा हब',
    activeHubsTitle: 'लोकप्रिय शहर रूम्स',
    relatedTitle: 'इतर चॅट रूम्स',
    overviewTitle: 'थोडक्यात माहिती',
    comparisonTitle: (c) => `Omeagle वि. ${c}`,
  },
  gu: {
    home: 'હોમ',
    startVideo: 'ફ્રી વિડીયો ચેટ',
    startText: 'ટેક્સ્ટ ચેટ શરૂ કરો',
    onlineUsers: 'હાલ ઓનલાઈન',
    howItWorksTitle: 'કેવી રીતે શરૂ કરવું',
    whyChoose: (k) => `${k} માટે Omeagle કેમ પસંદ કરવું`,
    faqsTitle: 'વારંવાર પૂછાતા પ્રશ્નો',
    readyTitle: 'નવા મિત્રો સાથે વાત કરવા તૈયાર છો?',
    readySub: 'કોઈ સાઇન-અપ વિના તરત જ ફ્રી 1-on-1 વિડીયો કે ટેક્સ્ટ ચેટ શરૂ કરો.',
    langHubsTitle: 'ભાષા હબ',
    activeHubsTitle: 'લોકપ્રિય શહેર રૂમ્સ',
    relatedTitle: 'અન્ય ચેટ રૂમ્સ',
    overviewTitle: 'ટૂંકી માહિતી',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  kn: {
    home: 'ಮುಖಪುಟ',
    startVideo: 'ಉಚಿತ ವೀಡಿಯೊ ಚಾಟ್',
    startText: 'ಟೆಕ್ಸ್ಟ್ ಚಾಟ್ ಪ್ರಾರಂಭಿಸಿ',
    onlineUsers: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದಾರೆ',
    howItWorksTitle: 'ಹೇಗೆ ಪ್ರಾರಂಭಿಸುವುದು',
    whyChoose: (k) => `${k} ಗಾಗಿ Omeagle ಏಕೆ`,
    faqsTitle: 'ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು',
    readyTitle: 'ಹೊಸಬರೊಂದಿಗೆ ಮಾತನಾಡಲು ಸಿದ್ಧರೇ?',
    readySub: 'ಯಾವುದೇ ಲಾಗಿನ್ ಇಲ್ಲದೆ ತಕ್ಷಣ ಉಚಿತ ವೀಡಿಯೊ ಅಥವಾ ಟೆಕ್ಸ್ಟ್ ಚಾಟ್ ಆರಂಭಿಸಿ.',
    langHubsTitle: 'ಭಾಷಾ ಕೇಂದ್ರಗಳು',
    activeHubsTitle: 'ನಗರ ಚಾಟ್ ರೂಮ್‌ಗಳು',
    relatedTitle: 'ಇನ್ನಷ್ಟು ಚಾಟ್ ರೂಮ್‌ಗಳು',
    overviewTitle: 'ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  ml: {
    home: 'ഹോം',
    startVideo: 'സൗജന്യ വീഡിയോ ചാറ്റ്',
    startText: 'ടെക്സ്റ്റ് ചാറ്റ് തുടങ്ങുക',
    onlineUsers: 'ഇപ്പോൾ ഓൺലൈൻ',
    howItWorksTitle: 'എങ്ങനെ തുടങ്ങാം',
    whyChoose: (k) => `${k}-നായി Omeagle എന്തുകൊണ്ട്`,
    faqsTitle: 'പതിവ് ചോദ്യങ്ങൾ',
    readyTitle: 'പുതിയ ആളുകളുമായി സംസാരിക്കാൻ തയ്യാറാണോ?',
    readySub: 'സൈൻ-അപ്പ് ഇല്ലാതെ ബ്രൗസറിൽ തന്നെ സൗജന്യ വീഡിയോ അല്ലെങ്കിൽ ടെക്സ്റ്റ് ചാറ്റ് തുടങ്ങൂ.',
    langHubsTitle: 'ഭാഷാ ഹബ്ബുകൾ',
    activeHubsTitle: 'നഗര ചാറ്റ് റൂമുകൾ',
    relatedTitle: 'കൂടുതൽ ചാറ്റ് റൂമുകൾ',
    overviewTitle: 'ലഘു വിവരണം',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  pa: {
    home: 'ਹੋਮ',
    startVideo: 'ਮੁਫ਼ਤ ਵੀਡੀਓ ਚੈਟ',
    startText: 'ਟੈਕਸਟ ਚੈਟ ਸ਼ੁਰੂ ਕਰੋ',
    onlineUsers: 'ਇਸ ਵੇਲੇ ਆਨਲਾਈਨ',
    howItWorksTitle: 'ਕਿਵੇਂ ਸ਼ੁਰੂ ਕਰੀਏ',
    whyChoose: (k) => `${k} ਲਈ Omeagle ਕਿਉਂ`,
    faqsTitle: 'ਅਕਸਰ ਪੁੱਛੇ ਜਾਣ ਵਾਲੇ ਸਵਾਲ',
    readyTitle: 'ਨਵੇਂ ਲੋਕਾਂ ਨਾਲ ਗੱਲ ਕਰਨ ਲਈ ਤਿਆਰ ਹੋ?',
    readySub: 'ਬਿਨਾਂ ਕਿਸੇ ਲੌਗਇਨ ਦੇ ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਮੁਫ਼ਤ ਵੀਡੀਓ ਜਾਂ ਟੈਕਸਟ ਚੈਟ ਸ਼ੁਰੂ ਕਰੋ।',
    langHubsTitle: 'ਭਾਸ਼ਾ ਹੱਬ',
    activeHubsTitle: 'ਪ੍ਰਮੁੱਖ ਸ਼ਹਿਰ ਰੂਮ',
    relatedTitle: 'ਹੋਰ ਚੈਟ ਰੂਮ',
    overviewTitle: 'ਸੰਖੇਪ ਜਾਣਕਾਰੀ',
    comparisonTitle: (c) => `Omeagle ਬਨਾਮ ${c}`,
  },
  ur: {
    home: 'ہوم',
    startVideo: 'مفت ویڈیو چیٹ شروع کریں',
    startText: 'ٹیکسٹ چیٹ شروع کریں',
    onlineUsers: 'ابھی آن لائن ہیں',
    howItWorksTitle: 'کیسے شروع کریں',
    whyChoose: (k) => `${k} کے لیے Omeagle کیوں`,
    faqsTitle: 'اکثر پوچھے جانے والے سوالات',
    readyTitle: 'نئے دوستوں سے بات کرنے کے لیے تیار ہیں؟',
    readySub: 'بغیر کسی اکاؤنٹ یا لاگ ان کے فوری طور پر ویڈیو یا ٹیکسٹ چیٹ شروع کریں۔',
    langHubsTitle: 'علاقائی زبانوں کے ہب',
    activeHubsTitle: 'شہروں کے چیٹ رومز',
    relatedTitle: 'مزید چیٹ رومز',
    overviewTitle: 'مختصر جائزہ',
    comparisonTitle: (c) => `Omeagle بمقابلہ ${c}`,
  },
  ne: {
    home: 'होम',
    startVideo: 'नि:शुल्क भिडियो च्याट',
    startText: 'टेक्स्ट च्याट सुरु गर्नुहोस्',
    onlineUsers: 'अहिले अनलाइन',
    howItWorksTitle: 'कसरी सुरु गर्ने',
    whyChoose: (k) => `${k} का लागि Omeagle किन`,
    faqsTitle: 'प्रायः सोधिने प्रश्नहरू',
    readyTitle: 'नयाँ साथीहरूसँग कुरा गर्न तयार हुनुहुन्छ?',
    readySub: 'लगइन बिना नै ब्राउजरबाट सीधै नि:शुल्क भिडियो वा टेक्स्ट च्याट सुरु गर्नुहोस्।',
    langHubsTitle: 'भाषा हबहरू',
    activeHubsTitle: 'लोकप्रिय शहर रुमहरू',
    relatedTitle: 'अन्य च्याट रुमहरू',
    overviewTitle: 'छोटो जानकारी',
    comparisonTitle: (c) => `Omeagle बनाम ${c}`,
  },
  si: {
    home: 'මුල් පිටුව',
    startVideo: 'නොමිලේ වීඩියෝ චැට්',
    startText: 'ටෙක්ස්ට් චැට් අරඹන්න',
    onlineUsers: 'දැන් ඔන්ලයින්',
    howItWorksTitle: 'ආරම්භ කරන ආකාරය',
    whyChoose: (k) => `${k} සඳහා Omeagle තෝරන්නේ ඇයි`,
    faqsTitle: 'නිතර අසන ප්‍රශ්න',
    readyTitle: 'අලුත් අය සමඟ කතා කරන්න සූදානම්ද?',
    readySub: 'ලියාපදිංචියකින් තොරව බ්‍රවුසරයෙන්ම නොමිලේ වීඩියෝ හෝ ටෙක්ස්ට් චැට් අරඹන්න.',
    langHubsTitle: 'භාෂා මධ්‍යස්ථාන',
    activeHubsTitle: 'ජනප්‍රිය නගර කාමර',
    relatedTitle: 'තවත් චැට් කාමර',
    overviewTitle: 'කෙටි හැඳින්වීම',
    comparisonTitle: (c) => `Omeagle vs ${c}`,
  },
  ar: {
    home: 'الرئيسية',
    startVideo: 'بدء دردشة الفيديو مجاناً',
    startText: 'بدء الدردشة النصية',
    onlineUsers: 'متصل الآن',
    howItWorksTitle: 'كيف تبدأ',
    whyChoose: () => 'لماذا تختار Omeagle',
    faqsTitle: 'الأسئلة الشائعة',
    readyTitle: 'هل أنت مستعد للتحدث مع أشخاص جدد؟',
    readySub: 'ابدأ مكالمة فيديو أو دردشة نصية مجانية مباشرة من المتصفح بدون تسجيل.',
    langHubsTitle: 'اللغات المدعومة',
    activeHubsTitle: 'غرف المدن',
    relatedTitle: 'اكتشف المزيد من الغرف',
    overviewTitle: 'نظرة سريعة',
    comparisonTitle: (c) => `Omeagle مقابل ${c}`,
  },
};

const DEFAULT_STEPS = [
  {
    title: 'Choose Video or Text',
    desc: 'Start a live webcam call or jump into anonymous text chat directly inside your browser.',
  },
  {
    title: 'Optional Filters & MatchBlur',
    desc: 'Add shared interests, pick a country or gender preference, and enable MatchBlur for extra comfort.',
  },
  {
    title: 'Talk, React, or Skip Instantly',
    desc: 'Send quick reactions, save mutual friends, report bad actors, or skip to someone new in one tap.',
  },
];

const CORE_ALTERNATIVE_RELATED = [
  '/omegle-alternative-no-login',
  '/ometv-alternative',
  '/emerald-chat-alternative',
  '/joingy-alternative',
  '/chatroulette-alternative',
  '/monkey-app-alternative',
];

const CORE_FEATURE_RELATED = [
  '/random-video-chat-no-signup',
  '/talk-to-strangers-free',
  '/anonymous-video-chat-no-signup',
  '/gender-filter-video-chat',
  '/mobile-video-chat',
  '/ai-video-chat',
];

const CORE_REGION_RELATED = [
  '/chat/india',
  '/random-video-chat-delhi',
  '/random-video-chat-mumbai',
  '/random-video-chat-bangalore',
  '/random-video-chat-dhaka',
  '/random-video-chat-karachi',
  '/random-video-chat-kathmandu',
  '/random-video-chat-colombo',
];

export const MULTILINGUAL_LINKS = [
  { path: '/hi', code: 'hi', label: 'हिन्दी (Hindi)' },
  { path: '/bn', code: 'bn', label: 'বাংলা (Bengali)' },
  { path: '/ta', code: 'ta', label: 'தமிழ் (Tamil)' },
  { path: '/te', code: 'te', label: 'తెలుగు (Telugu)' },
  { path: '/mr', code: 'mr', label: 'मराठी (Marathi)' },
  { path: '/gu', code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { path: '/kn', code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { path: '/ml', code: 'ml', label: 'മലയാളം (Malayalam)' },
  { path: '/pa', code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { path: '/ur', code: 'ur', label: 'اردو (Urdu)' },
  { path: '/ne', code: 'ne', label: 'नेपाली (Nepali)' },
  { path: '/si', code: 'si', label: 'සිංහල (Sinhala)' },
  { path: '/ar', code: 'ar', label: 'العربية (Arabic)' },
];

export const SEO_PAGES: Record<string, SeoRoutePage> = {
  /* ─── OMEGLE ALTERNATIVES ─── */
  'omegle-alternative-no-login': {
    slug: 'omegle-alternative-no-login',
    path: '/omegle-alternative-no-login',
    category: 'alternative',
    title: 'Omegle Alternative No Login – Free Video Chat | Omeagle',
    metaDesc: 'Looking for an Omegle alternative with no login? Start free 1-on-1 random video and text chat on Omeagle with zero sign-up, MatchBlur, and free filters.',
    keywords: ['omegle alternative', 'omegle alternative no login', 'sites like omegle', 'free omegle replacement', 'random video chat no login', 'omeagle online'],
    h1: 'Omegle Alternative With No Login',
    heroSub: 'Enjoy the spontaneous 1-on-1 video and text chat you remember from Omegle — modernized with MatchBlur privacy, mobile controls, and zero account sign-up.',
    summaryText: 'Omeagle is a free, browser-based Omegle alternative requiring no account, email, or phone number. It connects users 1-on-1 over encrypted peer-to-peer WebRTC with free interest, country, and gender filters.',
    kicker: 'Omegle Alternative · No Login · Free',
    targetKeyword: 'Omegle Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'Zero Account Creation', desc: 'No email, phone verification, or social login. Open the site and start talking right away.' },
      { iconKey: 'eye', title: 'MatchBlur Privacy Shield', desc: 'Optionally keep incoming video blurred until you tap to reveal the match.' },
      { iconKey: 'sliders', title: 'Free Interest & Country Filters', desc: 'Match around shared hobbies or local regions with zero coin walls or subscriptions.' },
      { iconKey: 'zap', title: 'Instant Skip & Swipe', desc: 'Press Esc, click Next, or swipe left on mobile to move cleanly to your next chat.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Classic Omegle',
      rows: [
        { feature: 'Sign-up Required', omeagle: 'None', competitor: 'None (shut down in 2023)' },
        { feature: 'Mobile Experience', omeagle: 'Full PiP video, swipe-to-skip & drawer chat', competitor: 'Basic desktop-first layout' },
        { feature: 'Privacy Control', omeagle: 'MatchBlur video shield + report/skip', competitor: 'No blur shield' },
        { feature: 'Direct Invites & Lounge', omeagle: 'Opt-in Lounge & local Friends list', competitor: 'Random queue only' },
        { feature: 'Cost', omeagle: '100% Free', competitor: 'Free' },
      ],
    },
    faqs: [
      { q: 'Is Omeagle really free with no login?', a: 'Yes. Both random video chat and text chat work straight from your browser without creating an account, linking social profiles, or buying coins.' },
      { q: 'What happened to the original Omegle?', a: 'The original Omegle shut down in November 2023. Omeagle provides a modern, browser-native 1-on-1 video and text chat experience with added privacy controls.' },
      { q: 'Can I chat by text only if I do not want to use a camera?', a: 'Yes. Click Start Text Chat at any time to match anonymously using text messages only.' },
    ],
    relatedPaths: CORE_ALTERNATIVE_RELATED.filter(p => p !== '/omegle-alternative-no-login'),
  },

  'ometv-alternative': {
    slug: 'ometv-alternative',
    path: '/ometv-alternative',
    category: 'alternative',
    title: 'Free OmeTV Alternative – No Login, No Coins | Omeagle',
    metaDesc: 'Switch to a free OmeTV alternative with no Facebook or VK login. Meet strangers via encrypted 1-on-1 browser video chat with free filters on Omeagle.',
    keywords: ['ometv alternative', 'free ometv alternative', 'ometv without login', 'ometv vs omeagle', 'sites like ometv', 'random cam chat no facebook'],
    h1: 'Free OmeTV Alternative Without Login',
    heroSub: 'Skip mandatory Facebook or VK sign-ins and aggressive app prompts. Omeagle gives you instant 1-on-1 video chat directly in Chrome, Safari, Firefox, or Edge.',
    summaryText: 'Unlike OmeTV, Omeagle requires no Facebook, VK, or Apple ID login and never asks you to download a native app or pay for filters. Match directly inside your browser over peer-to-peer WebRTC.',
    kicker: 'OmeTV Alternative · Browser Native · Free',
    targetKeyword: 'OmeTV Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'No Social Login Required', desc: 'Connect privately without attaching your Facebook, VK, or Apple account to a chat site.' },
      { iconKey: 'smartphone', title: 'No App Download Needed', desc: 'Works cleanly on phones, tablets, and desktops with front and back camera switching.' },
      { iconKey: 'sliders', title: 'Free Matching Preferences', desc: 'Set country, gender preference, and up to 10 interest tags without coin barriers.' },
      { iconKey: 'shield', title: 'MatchBlur & Instant Report', desc: 'Blur incoming video by default and disconnect or report disruptive users in one click.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'OmeTV',
      rows: [
        { feature: 'Login Requirement', omeagle: 'Zero login required', competitor: 'Requires Facebook / VK / Apple login' },
        { feature: 'Mobile Browser Access', omeagle: 'Full mobile web + PWA support', competitor: 'Frequently prompts native app install' },
        { feature: 'Interest Tag Matching', omeagle: 'Free up to 10 tags', competitor: 'Limited / basic country filter' },
        { feature: 'MatchBlur Video Shield', omeagle: 'Built-in toggle', competitor: 'Not available' },
        { feature: 'No Account Storage', omeagle: 'In-memory relay only', competitor: 'Account-linked profile' },
      ],
    },
    faqs: [
      { q: 'Does this OmeTV alternative require Facebook login?', a: 'No. Omeagle never asks for Facebook, VK, Google, or Apple accounts. Click Start Video Chat to begin.' },
      { q: 'Can I use Omeagle on iPhone and Android without installing an app?', a: 'Yes. Open Omeagle in Safari or Chrome on your phone. It supports portrait and landscape video layouts, camera flip, and swipe-to-skip.' },
      { q: 'Why do people switch from OmeTV to Omeagle?', a: 'Users prefer keeping their personal social accounts separate from random chat and having free access to interest tags, MatchBlur, and text-only chat.' },
    ],
    relatedPaths: CORE_ALTERNATIVE_RELATED.filter(p => p !== '/ometv-alternative'),
  },

  'emerald-chat-alternative': {
    slug: 'emerald-chat-alternative',
    path: '/emerald-chat-alternative',
    category: 'alternative',
    title: 'Emerald Chat Alternative – Free Filters & No Account | Omeagle',
    metaDesc: 'Looking for an Emerald Chat alternative with no Gold paywall or account sign-up? Try free 1-on-1 video and text chat with instant matching on Omeagle.',
    keywords: ['emerald chat alternative', 'emerald chat free alternative', 'emerald chat vs omeagle', 'free interest video chat', 'sites like emerald chat'],
    h1: 'Emerald Chat Alternative — Free & Instant',
    heroSub: 'No Gold subscription walls, no karma gates, and no mandatory sign-up form. Start matching by shared interests in seconds on Omeagle.',
    summaryText: 'Omeagle is a fast, free Emerald Chat alternative with unlimited access to interest matching, country filters, text-only chat, and MatchBlur privacy without monthly subscriptions or karma locks.',
    kicker: 'Emerald Chat Alternative · Free Forever',
    targetKeyword: 'Emerald Chat Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'zap', title: 'No Karma Queue Delays', desc: 'Get matched immediately without grinding points or waiting behind premium tiers.' },
      { iconKey: 'sliders', title: 'Free Interest & Region Tags', desc: 'Match on topics like gaming, music, coding, anime, or cricket with zero monthly cost.' },
      { iconKey: 'message', title: 'Clean Video + Text Modes', desc: 'Switch effortlessly between face-to-face video chat and distraction-free text chat.' },
      { iconKey: 'users', title: 'Opt-in Lounge & Friends', desc: 'Discover real people online right now and send direct video or text invites.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Emerald Chat',
      rows: [
        { feature: 'Account Required', omeagle: 'No account needed', competitor: 'Requires account sign-up' },
        { feature: 'Subscription Paywall', omeagle: '100% free', competitor: 'Upsells paid Gold tier' },
        { feature: 'Interest Tag Matching', omeagle: 'Free', competitor: 'Restricted features on free tier' },
        { feature: 'MatchBlur Privacy Toggle', omeagle: 'Built-in', competitor: 'Not standard' },
        { feature: 'Database Footprint', omeagle: 'Zero database, in-memory relay', competitor: 'Persistent account storage' },
      ],
    },
    faqs: [
      { q: 'Does Omeagle charge for interest or gender filters like Emerald Gold?', a: 'No. Every filter on Omeagle is completely free with no subscription tiers or hidden coin purchases.' },
      { q: 'Can I still talk to strangers with shared interests?', a: 'Yes. Add up to 10 interests from the lobby or browse live topics on the Discover page to match with people who share your hobbies.' },
    ],
    relatedPaths: CORE_ALTERNATIVE_RELATED.filter(p => p !== '/emerald-chat-alternative'),
  },

  'joingy-alternative': {
    slug: 'joingy-alternative',
    path: '/joingy-alternative',
    category: 'alternative',
    title: 'Joingy Alternative – Modern Free Video & Text Chat | Omeagle',
    metaDesc: 'Want a smoother Joingy alternative? Omeagle offers instant no-signup random video and text chat, MatchBlur privacy, mobile swipe controls, and live reactions.',
    keywords: ['joingy alternative', 'sites like joingy', 'joingy vs omeagle', 'free random webcam chat', 'anonymous video chat like joingy'],
    h1: 'Joingy Alternative With Modern Privacy',
    heroSub: 'Everything people like about Joingy — simple, no-registration stranger chat — upgraded with responsive mobile design, MatchBlur, dark mode, and an opt-in Lounge.',
    summaryText: 'Omeagle delivers a clean, mobile-friendly Joingy alternative with encrypted peer-to-peer WebRTC video, anonymous text chat, live reactions, interest tags, and instant skip controls — all free with no sign-up.',
    kicker: 'Joingy Alternative · Clean & Fast',
    targetKeyword: 'Joingy Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'video', title: 'Adaptive HD WebRTC Video', desc: 'Smooth peer-to-peer video with camera switching, Picture-in-Picture, and fullscreen support.' },
      { iconKey: 'eye', title: 'Built-In MatchBlur Shield', desc: 'Stay comfortable with blurred incoming video until you decide to reveal.' },
      { iconKey: 'sparkles', title: 'Conversation Icebreakers', desc: 'Break awkward silences in one click with built-in prompts inside video and text chat.' },
      { iconKey: 'smartphone', title: 'Built for Phones & Tablets', desc: 'Clean bottom-tab navigation, swipe-to-skip video, and a slide-up mobile chat drawer.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Joingy',
      rows: [
        { feature: 'Sign-up Required', omeagle: 'None', competitor: 'None' },
        { feature: 'Dark Mode & Clean UI', omeagle: 'Light & Dark themes', competitor: 'Minimal static layout' },
        { feature: 'MatchBlur Privacy Toggle', omeagle: 'Included', competitor: 'Not available' },
        { feature: 'Interest & Country Filters', omeagle: 'Up to 10 tags + region filter', competitor: 'Limited tag support' },
        { feature: 'Live Lounge & Friends', omeagle: 'Opt-in Lounge + local Friends list', competitor: 'Queue only' },
      ],
    },
    faqs: [
      { q: 'Is Omeagle simpler and cleaner to use than Joingy?', a: 'Yes. Omeagle uses a clutter-free interface with light and dark modes, zero banner popups, and responsive controls for phones, tablets, and desktops.' },
      { q: 'Does Omeagle work for both webcam chat and text-only chat?', a: 'Yes. You can switch between Start Video Chat and Start Text Chat from the lobby or switch automatically if camera access is unavailable.' },
    ],
    relatedPaths: CORE_ALTERNATIVE_RELATED.filter(p => p !== '/joingy-alternative'),
  },

  'chatroulette-alternative': {
    slug: 'chatroulette-alternative',
    path: '/chatroulette-alternative',
    category: 'alternative',
    title: 'Chatroulette Alternative – Free No-Login Cam Chat | Omeagle',
    metaDesc: 'Looking for a free Chatroulette alternative? Meet new people 1-on-1 via live browser webcam chat with zero sign-up, no coins, and MatchBlur on Omeagle.',
    keywords: ['chatroulette alternative', 'free chatroulette alternative', 'sites like chatroulette', 'chatroulette without login', 'random webcam chat'],
    h1: 'Free Chatroulette Alternative Online',
    heroSub: 'Enjoy fast 1-on-1 webcam matching without sign-up walls, coin economies, or outdated desktop layouts. Runs right inside any modern browser.',
    summaryText: 'Omeagle is a modern, no-signup Chatroulette alternative offering free peer-to-peer WebRTC webcam chat, interest and country matching, text-only mode, MatchBlur video protection, and full mobile browser support.',
    kicker: 'Chatroulette Alternative · Zero Coins',
    targetKeyword: 'Chatroulette Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'video', title: 'Direct P2P Webcam Streams', desc: 'Encrypted WebRTC video travels directly between participants with low latency.' },
      { iconKey: 'lock', title: 'No Coins or Paid Boosts', desc: 'Every match, filter, and reaction is free with no virtual currency required.' },
      { iconKey: 'globe', title: 'Global & Regional Rooms', desc: 'Talk worldwide or jump into focused regional and native-language hubs.' },
      { iconKey: 'shield', title: 'Report & Skip in One Tap', desc: 'Leave uncomfortable chats immediately with one-click skip and reporting controls.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Chatroulette',
      rows: [
        { feature: 'Sign-up / Email', omeagle: 'None', competitor: 'Optional / restricted features without login' },
        { feature: 'Currency / Paid Filters', omeagle: '100% Free', competitor: 'Quid coin system' },
        { feature: 'Mobile Browser Layout', omeagle: 'Swipe-to-skip & PiP self view', competitor: 'Heavier web interface' },
        { feature: 'Privacy Shield', omeagle: 'MatchBlur toggle', competitor: 'Not available' },
        { feature: 'Text-Only Chat', omeagle: 'Dedicated Text Mode', competitor: 'Webcam-focused' },
      ],
    },
    faqs: [
      { q: 'Do I need to buy coins on this Chatroulette alternative?', a: 'Never. Omeagle has no coins, subscriptions, or paid boosts — all chat modes and filters are free.' },
      { q: 'Does Omeagle support laptop and phone cameras?', a: 'Yes. Select your preferred camera and microphone inside the Settings check before starting a call.' },
    ],
    relatedPaths: CORE_ALTERNATIVE_RELATED.filter(p => p !== '/chatroulette-alternative'),
  },

  'monkey-app-alternative': {
    slug: 'monkey-app-alternative',
    path: '/monkey-app-alternative',
    category: 'alternative',
    title: 'Monkey App Web Alternative – No Download | Omeagle',
    metaDesc: 'Use a fast Monkey App web alternative straight in your browser. No phone number, no app store download, and unlimited free 1-on-1 video chat on Omeagle.',
    keywords: ['monkey app alternative', 'monkey app web alternative', 'monkey app without download', 'monkey app online free', 'sites like monkey app'],
    h1: 'Monkey App Web Alternative — No Download',
    heroSub: 'Want quick, social 1-on-1 video discovery without giving away your phone number or installing an app? Launch Omeagle directly in Safari or Chrome.',
    summaryText: 'Omeagle works as a lightweight, browser-based Monkey App alternative with no phone verification, no app store download, unlimited call duration, live reactions, Lounge discovery, and MatchBlur privacy.',
    kicker: 'Monkey App Web Alternative · No Phone Needed',
    targetKeyword: 'Monkey App Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'smartphone', title: 'Runs Right in Your Browser', desc: 'Installable as a lightweight web app or opened instantly in Safari and Chrome.' },
      { iconKey: 'lock', title: 'No Phone Number Required', desc: 'Start chatting anonymously without SMS verification or linking social accounts.' },
      { iconKey: 'sparkles', title: 'Reactions, Lounge & Friends', desc: 'Send floating live reactions during calls, browse the opt-in Lounge, and save friends locally.' },
      { iconKey: 'zap', title: 'Unlimited Call Duration', desc: 'Talk as long as you both enjoy the conversation — no countdown timer forcing you to pay.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Monkey App',
      rows: [
        { feature: 'App Download', omeagle: 'No download (web + PWA)', competitor: 'App download / web restrictions' },
        { feature: 'Phone Verification', omeagle: 'Not required', competitor: 'Often requires phone or social sign-in' },
        { feature: 'Call Time Limit', omeagle: 'Unlimited', competitor: 'Short countdown timer prompts' },
        { feature: 'In-App Coins', omeagle: 'Zero coins', competitor: 'Paid coin upgrades' },
        { feature: 'Data Privacy', omeagle: 'Zero database, local profile only', competitor: 'Profile stored on platform servers' },
      ],
    },
    faqs: [
      { q: 'Does Omeagle work like Monkey App on phones?', a: 'Yes. On mobile you get full-screen video, a floating self-view camera, swipe-left to skip, quick reactions, and a slide-up text chat drawer.' },
      { q: 'Is there a call timer that cuts off my chat?', a: 'No. Conversations continue for as long as both people stay connected.' },
    ],
    relatedPaths: CORE_ALTERNATIVE_RELATED.filter(p => p !== '/monkey-app-alternative'),
  },

  /* ─── POPULAR CHAT FEATURES ─── */
  'random-video-chat-no-signup': {
    slug: 'random-video-chat-no-signup',
    path: '/random-video-chat-no-signup',
    category: 'feature',
    title: 'Random Video Chat No Signup – Free 1-on-1 | Omeagle',
    metaDesc: 'Start random video chat with no signup in seconds. Free 1-on-1 peer-to-peer WebRTC webcam matching with zero registration, emails, or downloads on Omeagle.',
    keywords: ['random video chat no signup', 'no signup video chat', 'video chat without registration', 'instant video chat free', 'random cam chat no account'],
    h1: 'Random Video Chat With No Signup',
    heroSub: 'No forms, no passwords, no email confirmations. Click Start Video Chat to meet someone new in a private, encrypted 1-on-1 call straight from your browser.',
    summaryText: 'Omeagle enables instant random video chat with zero registration. Sessions live only in memory while connected, media travels directly over WebRTC, and closing the tab ends your session.',
    kicker: 'Instant Access · Zero Registration',
    targetKeyword: 'Random Video Chat No Signup',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'zap', title: 'One-Click Matching', desc: 'Go from landing on the page to live 1-on-1 video without passing through a login wall.' },
      { iconKey: 'lock', title: 'Zero Personal Details', desc: 'We never ask for your name, email address, phone number, or social media handles.' },
      { iconKey: 'video', title: 'Camera & Mic Pre-Check', desc: 'Preview your camera, pick input devices, and test audio levels before going live.' },
      { iconKey: 'eye', title: 'MatchBlur Comfort Control', desc: 'Keep stranger video blurred by default until you tap to reveal.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I really video chat with zero signup?', a: 'Yes. Omeagle does not even have an account creation screen — confirm you are 18+ and start chatting immediately.' },
      { q: 'What happens if I deny camera permission?', a: 'You can retry camera permission anytime or switch straight into anonymous Text Chat with one tap.' },
    ],
    relatedPaths: CORE_FEATURE_RELATED.filter(p => p !== '/random-video-chat-no-signup'),
  },

  'talk-to-strangers-free': {
    slug: 'talk-to-strangers-free',
    path: '/talk-to-strangers-free',
    category: 'feature',
    title: 'Talk to Strangers Free – Video & Text Chat | Omeagle',
    metaDesc: 'Talk to strangers free online via live 1-on-1 video or anonymous text chat. Meet people from around the world on Omeagle with no account or fees.',
    keywords: ['talk to strangers free', 'talk to strangers online', 'meet strangers free', 'chat with strangers video', 'stranger chat no signup'],
    h1: 'Talk to Strangers Free Online',
    heroSub: 'Have real, spontaneous conversations with people worldwide through encrypted video or anonymous text chat. No sign-up, no coins, no limits.',
    summaryText: 'Omeagle makes it easy to talk to strangers for free in both video and text modes. Filter by interests or country, browse the opt-in Lounge, and use built-in icebreakers whenever you want a conversation starter.',
    kicker: 'Global 1-on-1 Chat · 100% Free',
    targetKeyword: 'Talk to Strangers Free',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'globe', title: 'Global Conversations', desc: 'Meet people across India, South Asia, the Middle East, Europe, and the Americas.' },
      { iconKey: 'sparkles', title: 'Icebreaker Prompts', desc: 'Use built-in conversation starters to skip awkward small talk and dive into real topics.' },
      { iconKey: 'message', title: 'Video or Text Anytime', desc: 'Choose face-to-face webcam calls or fast anonymous text chat depending on your mood.' },
      { iconKey: 'users', title: 'Save Friends Locally', desc: 'Keep great connections in your browser-local Friends list to reconnect when they are online.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Is talking to strangers on Omeagle completely free?', a: 'Yes. Unlimited video calls, text chats, interest tags, and reactions are 100% free.' },
      { q: 'How do I stay safe while talking to strangers?', a: 'Never share personal contact details or addresses, use MatchBlur if you want extra privacy, and tap Skip or Report whenever a chat feels uncomfortable.' },
    ],
    relatedPaths: CORE_FEATURE_RELATED.filter(p => p !== '/talk-to-strangers-free'),
  },

  'anonymous-video-chat-no-signup': {
    slug: 'anonymous-video-chat-no-signup',
    path: '/anonymous-video-chat-no-signup',
    category: 'feature',
    title: 'Anonymous Video Chat No Sign Up – Private P2P | Omeagle',
    metaDesc: 'Private, anonymous video chat with no sign up. Direct peer-to-peer WebRTC encryption, zero database storage, and MatchBlur protection on Omeagle.',
    keywords: ['anonymous video chat no sign up', 'anonymous video chat', 'private stranger video chat', 'zero log video chat', 'anonymous cam chat'],
    h1: 'Anonymous Video Chat With No Sign Up',
    heroSub: 'Designed around privacy from the ground up: no user database, no email login, no call recording, and peer-to-peer WebRTC encryption on every conversation.',
    summaryText: 'Omeagle runs on a zero-database, in-memory signaling server. Video and audio travel directly between browsers via encrypted WebRTC, and optional local preferences stay strictly on your own device.',
    kicker: 'Zero Database · Peer-to-Peer Encrypted',
    targetKeyword: 'Anonymous Video Chat',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'No Persistent Database', desc: 'Messages, call rooms, and active sessions live only in temporary memory while you are connected.' },
      { iconKey: 'shield', title: 'Encrypted WebRTC Streams', desc: 'Audio and video use standard WebRTC DTLS-SRTP encryption between participants.' },
      { iconKey: 'eye', title: 'Optional MatchBlur Shield', desc: 'Control exactly when incoming video becomes visible on your screen.' },
      { iconKey: 'message', title: 'Stay Anonymous in Text Mode', desc: 'Want full anonymity without camera exposure? Switch to text-only chat anytime.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Does Omeagle record or save my video calls?', a: 'No. Video and audio travel peer-to-peer between browsers and are never recorded or stored by Omeagle.' },
      { q: 'Where are my profile settings and friends list stored?', a: 'Everything you customize (display name, interests, saved friends, match history) stays inside your own browser’s localStorage.' },
    ],
    relatedPaths: CORE_FEATURE_RELATED.filter(p => p !== '/anonymous-video-chat-no-signup'),
  },

  'gender-filter-video-chat': {
    slug: 'gender-filter-video-chat',
    path: '/gender-filter-video-chat',
    category: 'feature',
    title: 'Free Gender Filter Video Chat – No Coins | Omeagle',
    metaDesc: 'Use free gender, country, and interest filters for random video chat on Omeagle. No paid coins, no subscriptions, and instant fallback matching.',
    keywords: ['gender filter video chat', 'free gender filter video chat', 'random video chat with gender filter', 'country and gender filter chat'],
    h1: 'Free Gender & Country Filter Video Chat',
    heroSub: 'Set who you would like to meet — by gender preference, country, and shared interests — completely free with no coin packs or VIP subscriptions.',
    summaryText: 'Omeagle includes free matching filters for gender preference, country selection, and up to 10 interest tags. If an exact match is taking longer, you can broaden filters anytime right from the matching screen.',
    kicker: 'Free Filters · No Paywall',
    targetKeyword: 'Gender Filter Video Chat',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'sliders', title: 'Gender & Region Preferences', desc: 'Customize your matching preferences straight from the lobby or the active chat screen.' },
      { iconKey: 'zap', title: 'Smart Fallback Matching', desc: 'Avoid endless waiting — adjust filters instantly if your chosen pool is currently quiet.' },
      { iconKey: 'globe', title: 'Country Targeting', desc: 'Chat locally or explore conversations from countries around the world.' },
      { iconKey: 'lock', title: 'Zero Coins or Subscriptions', desc: 'Every matching filter is included free for all users without account upgrades.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Are gender filters really free on Omeagle?', a: 'Yes. Unlike platforms that lock gender and country filters behind coins or monthly subscriptions, Omeagle provides them free.' },
      { q: 'Why might a strict filter take longer to match?', a: 'Matching only pairs real online people — never bots. If a specific combination is quiet, broadening your country or gender filter connects you much faster.' },
    ],
    relatedPaths: CORE_FEATURE_RELATED.filter(p => p !== '/gender-filter-video-chat'),
  },

  'mobile-video-chat': {
    slug: 'mobile-video-chat',
    path: '/mobile-video-chat',
    category: 'feature',
    title: 'Mobile Stranger Video Chat – iPhone & Android | Omeagle',
    metaDesc: 'Smooth mobile random video chat for iPhone, Android, and tablets. Swipe-to-skip, front/back camera flip, Picture-in-Picture, and slide-up chat on Omeagle.',
    keywords: ['mobile video chat', 'mobile stranger video chat', 'random video chat android iphone', 'browser video chat mobile', 'swipe video chat'],
    h1: 'Mobile Stranger Video Chat — Built for Touch',
    heroSub: 'Designed to feel like a native app in Safari and Chrome on phones and tablets — full-screen video, swipe-to-skip, camera flip, and one-thumb controls.',
    summaryText: 'Omeagle adapts seamlessly across portrait phones, landscape phones, tablets, and desktops with bottom-tab navigation, touch swipe-to-skip, floating self-view PiP, front/back camera switching, and optional PWA install.',
    kicker: 'iPhone · Android · Tablet Ready',
    targetKeyword: 'Mobile Video Chat',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'smartphone', title: 'Swipe Left to Skip', desc: 'Gesture straight across the remote video feed to move smoothly to the next match.' },
      { iconKey: 'video', title: 'Front & Back Camera Flip', desc: 'Toggle between selfie and rear cameras in one tap with Picture-in-Picture self-view.' },
      { iconKey: 'message', title: 'Slide-Up Chat Drawer', desc: 'Keep the video full-bleed and open live text chat whenever you need it.' },
      { iconKey: 'zap', title: 'Portrait & Landscape Ready', desc: 'Automatically rearranges into side-by-side split view when you rotate your phone.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Does Omeagle work on both iPhone Safari and Android Chrome?', a: 'Yes. Omeagle uses standard browser WebRTC APIs and handles mobile autoplay, safe-area notches, and keyboard resizing cleanly.' },
      { q: 'Can I add Omeagle to my home screen?', a: 'Yes. Omeagle includes a web app manifest so you can install it directly to your home screen with shortcuts to Video and Text chat.' },
    ],
    relatedPaths: CORE_FEATURE_RELATED.filter(p => p !== '/mobile-video-chat'),
  },

  'ai-video-chat': {
    slug: 'ai-video-chat',
    path: '/ai-video-chat',
    category: 'feature',
    title: 'Smart Video Chat Platform – Icebreakers & MatchBlur | Omeagle',
    metaDesc: 'Modern random video chat with built-in conversation icebreakers, MatchBlur privacy shields, smart interest matching, and instant reporting on Omeagle.',
    keywords: ['smart video chat', 'ai video chat platform', 'video chat icebreakers', 'safe random video chat', 'modern omegle alternative'],
    h1: 'Modern Smart Video Chat Platform',
    heroSub: 'Connect with real people faster using interest-based matching, built-in conversation icebreakers, MatchBlur privacy shields, and responsive live controls.',
    summaryText: 'Omeagle pairs real humans over WebRTC with zero bots. Built-in icebreaker prompts help spark fun conversations, MatchBlur lets you control video visibility, and live reactions keep chats lively.',
    kicker: 'Real Humans · Icebreakers · Privacy Tools',
    targetKeyword: 'Smart Video Chat Platform',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'sparkles', title: 'Built-In Icebreakers & Games', desc: 'Send fun conversation starters directly into the chat to break the ice effortlessly.' },
      { iconKey: 'eye', title: 'MatchBlur Privacy Shield', desc: 'Keep incoming video blurred until you choose to reveal it — great for peace of mind.' },
      { iconKey: 'sliders', title: 'Smart Interest Pairing', desc: 'Queue priority matches you first with real users who share the same hobby tags.' },
      { iconKey: 'shield', title: 'One-Click Report & Skip', desc: 'Immediately end uncomfortable calls and report rule violations with zero friction.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Are there bots pretending to be people on Omeagle?', a: 'No. Omeagle only connects you with real people who are currently online — never automated bot accounts or fake profiles.' },
      { q: 'How do the built-in icebreakers work?', a: 'Inside any video or text chat, open the Icebreakers modal to browse quick questions and prompts and send one straight into the conversation.' },
    ],
    relatedPaths: CORE_FEATURE_RELATED.filter(p => p !== '/ai-video-chat'),
  },

  /* ─── 18+ ADULT ROOM & CHAMET / DIRTYROULETTE ALTERNATIVES ─── */
  'adult-video-chat': {
    slug: 'adult-video-chat',
    path: '/adult-video-chat',
    category: 'feature',
    title: 'Adult Video Chat (18+) – Free & Private Rooms | Omeagle',
    metaDesc: 'Private 18+ adult video chat in a separate opt-in queue on Omeagle. Free encrypted WebRTC calls, MatchBlur privacy shield by default, no sign-up, and instant reporting.',
    keywords: ['adult video chat', '18+ video chat', 'free adult video chat', 'adult random video chat no signup', 'private 18+ stranger chat'],
    h1: 'Adult Video Chat (18+ Opt-In Room)',
    heroSub: 'Switch into Omeagle’s separate 18+ opt-in room for private, consensual conversations with adults worldwide. No login required, MatchBlur enabled by default, and instant report/skip controls.',
    summaryText: 'Omeagle offers a dedicated, isolated 18+ opt-in matching queue alongside its Standard 18+ lobby. Users in the Adult Room only match with other consenting adults who chose that room, with encrypted peer-to-peer WebRTC, MatchBlur enabled by default, and one-click reporting.',
    kicker: 'Adults 18+ Only · Separate Queue · MatchBlur On',
    targetKeyword: 'Adult Video Chat',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'shield', title: 'Strictly Isolated 18+ Queue', desc: 'Adult Room opt-in matches only pair with other users who explicitly selected the Adult Room — never mixed with Standard chat.' },
      { iconKey: 'eye', title: 'MatchBlur On by Default', desc: 'Incoming video starts blurred in the Adult Room so you stay in control and reveal video only when you choose.' },
      { iconKey: 'lock', title: 'No Sign-Up & Encrypted P2P', desc: 'Direct WebRTC media between browsers with zero database storage, no recordings, and no personal profile required.' },
      { iconKey: 'zap', title: 'Instant Skip & Cooldown Protection', desc: 'Leave or report any match in one tap with automatic mutual blocking and repeat-report cooldowns.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'How is the Adult Room different from Standard chat?', a: 'The Adult Room runs in a completely separate matchmaking queue on the server and automatically enables MatchBlur by default so you choose when to reveal incoming video.' },
      { q: 'Is registration or a credit card required for 18+ video chat?', a: 'No. Omeagle is completely free with no account wall, no subscriptions, and no payment information collected.' },
      { q: 'Are community rules still enforced in the Adult Room?', a: 'Yes. Strictly 18+ consenting adults only. Harassment, illegal content, or non-consensual behavior are never permitted — use Report to block and trigger cooldowns immediately.' },
    ],
    relatedPaths: ['/18-plus-video-chat-no-signup', '/chamet-alternative', '/dirtyroulette-alternative', '/anonymous-video-chat-no-signup', '/safety'],
  },

  '18-plus-video-chat-no-signup': {
    slug: '18-plus-video-chat-no-signup',
    path: '/18-plus-video-chat-no-signup',
    category: 'feature',
    title: '18+ Video Chat No Signup – Free Anonymous Cam | Omeagle',
    metaDesc: 'Start 18+ video chat with no signup or app download. Meet consenting adults anonymously over encrypted WebRTC with MatchBlur privacy and free filters on Omeagle.',
    keywords: ['18+ video chat no signup', 'anonymous 18+ video chat', 'adult cam chat no registration', 'free 18 plus random chat', 'talk to adults online free'],
    h1: '18+ Video Chat With No Signup',
    heroSub: 'Connect 1-on-1 with consenting adults straight in your browser — no email, no phone verification, no coins, and full control over when you reveal incoming video.',
    summaryText: 'Omeagle provides free 18+ random video and text chat with zero signup. Choose between Standard (18+) or the isolated Adult Room (18+ Opt-In), keep MatchBlur active for comfort, and chat directly over encrypted peer-to-peer WebRTC.',
    kicker: '18+ Adults Only · Zero Registration · Free',
    targetKeyword: '18+ Video Chat No Signup',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'Zero Accounts or Logs', desc: 'No emails, passwords, or persistent chat databases. Closing your tab ends your active session.' },
      { iconKey: 'sliders', title: 'Free Room, Country & Gender Filters', desc: 'Toggle between Standard and Adult Room queues and customize matching preferences without paying for coins.' },
      { iconKey: 'eye', title: 'Comfort-First MatchBlur', desc: 'Preview matches safely behind a blur shield before revealing full video.' },
      { iconKey: 'smartphone', title: 'Works on Mobile & Desktop Browsers', desc: 'Enjoy responsive 1-on-1 video and inline text chat on iOS Safari, Android Chrome, tablets, and laptops.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Do I have to create an account to enter 18+ chat?', a: 'No. Confirm you are 18+ and start chatting immediately in either Video or Text mode.' },
      { q: 'Can I chat without turning on my camera?', a: 'Yes. Switch to Text Chat anytime or toggle your camera off inside the call toolbar.' },
    ],
    relatedPaths: ['/adult-video-chat', '/dirtyroulette-alternative', '/chamet-alternative', '/random-video-chat-no-signup', '/anonymous-video-chat-no-signup'],
  },

  'chamet-alternative': {
    slug: 'chamet-alternative',
    path: '/chamet-alternative',
    category: 'alternative',
    title: 'Free Chamet Alternative – 1-on-1 Browser Video Chat | Omeagle',
    metaDesc: 'Looking for a free Chamet alternative without coins or app downloads? Try Omeagle for instant 1-on-1 browser video chat, live reactions, call timers, and free filters.',
    keywords: ['chamet alternative', 'free chamet alternative', 'chamet web alternative', 'sites like chamet free no coins', '1 on 1 live video chat no app'],
    h1: 'Free Chamet Alternative in Your Browser',
    heroSub: 'Get the lively 1-on-1 experience — live call timer, floating reactions, country & gender filters, and Lounge discovery — with zero coin packs and no app download required.',
    summaryText: 'Omeagle is a free, browser-based Chamet alternative with no coin paywalls, no forced sign-ups, and no app store installs. Enjoy encrypted 1-on-1 video calls, live floating reactions, a built-in call timer, free filters, and an opt-in Lounge.',
    kicker: 'No Coins · No App Download · 100% Free',
    targetKeyword: 'Chamet Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'sparkles', title: 'Live Reactions & Call Timer', desc: 'Send floating heart, fire, wave, smile, thumbs-up, and sparkle reactions during calls with a live elapsed call timer.' },
      { iconKey: 'lock', title: 'Zero Coins or Diamond Paywalls', desc: 'Every core feature — video matching, country preferences, gender filter, and Lounge browsing — is free.' },
      { iconKey: 'smartphone', title: 'Instant Web & Mobile Access', desc: 'Open right in Chrome or Safari on your phone or desktop with no APK or app store download.' },
      { iconKey: 'users', title: 'Opt-In Lounge & Friends List', desc: 'Discover online guests in the Lounge and save favorite connections locally to reconnect later.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Chamet',
      rows: [
        { feature: 'Pricing Model', omeagle: '100% free, no coins or gems', competitor: 'Coin-based per-minute paid calls' },
        { feature: 'Sign-Up / Login', omeagle: 'No account required', competitor: 'Account & phone/app sign-in required' },
        { feature: 'Browser Support', omeagle: 'Full desktop & mobile web app', competitor: 'Primarily mobile app ecosystem' },
        { feature: 'Privacy Shield', omeagle: 'Built-in MatchBlur + zero database', competitor: 'Account profiles & platform storage' },
        { feature: 'Live Reactions & Timer', omeagle: 'Free floating reactions & call timer', competitor: 'Paid virtual gifts & paid calls' },
      ],
    },
    faqs: [
      { q: 'Is Omeagle really free compared to Chamet?', a: 'Yes. You never have to buy coins, diamonds, or subscriptions to start 1-on-1 video calls, use filters, or send live reactions.' },
      { q: 'Do I need to download an app to use Omeagle like Chamet?', a: 'No. Everything runs straight in your browser on Android, iPhone, tablet, and desktop — and you can optionally install it as a lightweight web app.' },
    ],
    relatedPaths: ['/dirtyroulette-alternative', '/adult-video-chat', '/monkey-app-alternative', '/ometv-alternative', '/gender-filter-video-chat'],
  },

  'dirtyroulette-alternative': {
    slug: 'dirtyroulette-alternative',
    path: '/dirtyroulette-alternative',
    category: 'alternative',
    title: 'Dirtyroulette Alternative (18+) – Private Video Chat | Omeagle',
    metaDesc: 'A cleaner, privacy-first Dirtyroulette alternative for consenting adults 18+. Separate opt-in Adult Room queue, MatchBlur enabled by default, zero signup, and encrypted WebRTC.',
    keywords: ['dirtyroulette alternative', 'sites like dirtyroulette', 'free dirtyroulette alternative no login', '18+ roulette video chat', 'private adult roulette chat'],
    h1: 'Privacy-First Dirtyroulette Alternative (18+)',
    heroSub: 'Prefer a faster, cleaner browser roulette experience for consenting adults 18+? Omeagle pairs an isolated Adult Room queue with MatchBlur privacy, zero ads clutter, and instant skip controls.',
    summaryText: 'Omeagle offers a modern Dirtyroulette alternative built for consenting adults 18+ with encrypted peer-to-peer WebRTC, a separate opt-in Adult Room queue, MatchBlur turned on by default, classic Omegle-style inline chat, and instant reporting.',
    kicker: 'Adults 18+ · Isolated Opt-In Room · No Login',
    targetKeyword: 'Dirtyroulette Alternative',
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'shield', title: 'Isolated Adult Room Queue', desc: 'Explicitly opt into the separate 18+ room so you only match with other consenting adults choosing the same room.' },
      { iconKey: 'eye', title: 'MatchBlur Privacy Protection', desc: 'Incoming video starts blurred in the Adult Room until you tap to reveal, giving you complete peace of mind.' },
      { iconKey: 'message', title: 'Classic Inline Text & Video Chat', desc: 'Enjoy stacked video panels and live scrolling chat on desktop, or video + inline chat directly below on mobile.' },
      { iconKey: 'zap', title: 'Fast Skip & Report Tools', desc: 'Press Esc twice (or swipe left on mobile) to skip instantly, with automatic mutual blocking when you report.' },
    ],
    steps: DEFAULT_STEPS,
    comparison: {
      competitorName: 'Dirtyroulette',
      rows: [
        { feature: 'Queue Separation', omeagle: 'Isolated Standard vs Adult Room (18+)', competitor: 'Single adult roulette stream' },
        { feature: 'Incoming Video Privacy', omeagle: 'MatchBlur enabled by default in 18+ room', competitor: 'Unblurred immediate feeds' },
        { feature: 'Account & Storage', omeagle: 'Zero database, no login required', competitor: 'Varies by site & third-party trackers' },
        { feature: 'Mobile Experience', omeagle: 'Responsive inline chat, reactions & swipe skip', competitor: 'Desktop-focused legacy layout' },
        { feature: 'Safety Controls', omeagle: '1-tap Report, pair-blocking & cooldowns', competitor: 'Basic skip/report' },
      ],
    },
    faqs: [
      { q: 'How do I enter the 18+ Adult Room on Omeagle?', a: 'Select Adult Room (18+) on the homepage or inside Matching Filters before pressing Start Video Chat.' },
      { q: 'Is Omeagle safe to use as a Dirtyroulette alternative?', a: 'Every call uses encrypted peer-to-peer WebRTC with no account or recording, MatchBlur turns on by default in the 18+ room, and reporting immediately blocks the partner and applies repeat-report cooldowns.' },
    ],
    relatedPaths: ['/adult-video-chat', '/18-plus-video-chat-no-signup', '/chamet-alternative', '/chatroulette-alternative', '/safety'],
  },

  /* ─── REGIONAL CHAT ROOMS ─── */
  'chat/india': {
    slug: 'chat/india',
    path: '/chat/india',
    category: 'region',
    title: 'India Random Video Chat – Free Indian Stranger Chat | Omeagle',
    metaDesc: 'Free India random video chat with no login. Meet strangers from Delhi, Mumbai, Bangalore, Chennai & more in Hindi, English, Tamil, Telugu, and Bengali.',
    keywords: ['india random video chat', 'indian stranger chat', 'omegle alternative india', 'free video call india strangers', 'indian cam chat no login'],
    h1: 'India Random Video Chat Hub',
    heroSub: 'Connect 1-on-1 with people across India — from Delhi NCR and Mumbai to Bangalore, Hyderabad, Chennai, and Kolkata — in your preferred language.',
    summaryText: 'Omeagle’s India Hub lets users meet new friends across Indian cities and 11+ Indian languages including Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, and Punjabi — free with no login.',
    kicker: 'India Hub · 11+ Languages · Free',
    targetKeyword: 'India Random Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'India',
      region: 'Pan-India',
      country: 'India',
      localLanguages: ['Hindi', 'English', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi'],
      popularTopics: ['cricket', 'bollywood', 'coding', 'college', 'music', 'dosti', 'gaming', 'travel'],
    },
    features: [
      { iconKey: 'map', title: 'Connect Across Indian Cities', desc: 'Filter for India or match worldwide whenever you want to meet international friends.' },
      { iconKey: 'globe', title: '11+ Native Language Hubs', desc: 'Dedicated pages in Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, and Punjabi.' },
      { iconKey: 'smartphone', title: 'Fast on 4G & 5G Mobile Data', desc: 'Lightweight WebRTC streaming designed to work smoothly across Jio, Airtel, and Vi networks.' },
      { iconKey: 'lock', title: 'Zero Registration or Coins', desc: 'Free 1-on-1 video and text chat with no phone number or OTP required.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I video chat with strangers across India for free?', a: 'Yes. Open Omeagle, optionally select India in your filters, and click Start Video Chat — no account or coins required.' },
      { q: 'Which Indian languages are supported?', a: 'You can browse dedicated hubs in Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, and Urdu.' },
    ],
    relatedPaths: CORE_REGION_RELATED.filter(p => p !== '/chat/india'),
  },

  'random-video-chat-delhi': {
    slug: 'random-video-chat-delhi',
    path: '/random-video-chat-delhi',
    category: 'region',
    title: 'Delhi NCR Random Video Chat – Free Cam Chat | Omeagle',
    metaDesc: 'Start free Delhi NCR random video chat with no signup. Meet strangers in Delhi, Noida, and Gurgaon in Hindi or English straight from your browser.',
    keywords: ['delhi random video chat', 'delhi ncr cam chat', 'noida gurgaon stranger chat', 'hindi video chat delhi', 'omegle alternative delhi'],
    h1: 'Delhi NCR Random Video Chat',
    heroSub: 'Meet people across Delhi, Noida, Gurgaon, Ghaziabad, and Faridabad — or match worldwide in one tap. Free, anonymous, and instant.',
    summaryText: 'Connect with strangers in Delhi NCR using Omeagle’s free browser-based WebRTC video and text chat. No sign-up, optional MatchBlur shield, and full support for Hindi and English conversations.',
    kicker: 'Delhi NCR · India Hub',
    targetKeyword: 'Delhi NCR Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Delhi NCR',
      region: 'National Capital Region',
      country: 'India',
      localLanguages: ['Hindi', 'English', 'Punjabi'],
      popularTopics: ['delhi', 'music', 'food', 'cricket', 'college', 'travel', 'gaming'],
    },
    features: [
      { iconKey: 'map', title: 'Delhi, Noida & Gurgaon Ready', desc: 'Connect with peers across NCR using interest tags like #delhi, #cricket, or #college.' },
      { iconKey: 'globe', title: 'Hindi & English Friendly', desc: 'Switch effortlessly to the native Hindi hub or chat globally in English.' },
      { iconKey: 'smartphone', title: 'Smooth Mobile Calling', desc: 'Works cleanly on phones and laptops with adaptive WebRTC quality.' },
      { iconKey: 'shield', title: 'MatchBlur & Instant Skip', desc: 'Blur incoming video until ready and report or skip disruptive matches instantly.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Do I need to install an app to chat in Delhi NCR?', a: 'No. Omeagle runs right in Chrome, Safari, Edge, or Firefox on your phone or laptop.' },
      { q: 'Is Delhi NCR video chat free?', a: 'Yes — 100% free with zero coins or subscriptions.' },
    ],
    relatedPaths: ['/hi', ...CORE_REGION_RELATED.filter(p => p !== '/random-video-chat-delhi').slice(0, 5)],
  },

  'random-video-chat-mumbai': {
    slug: 'random-video-chat-mumbai',
    path: '/random-video-chat-mumbai',
    category: 'region',
    title: 'Mumbai Random Video Chat – Free Stranger Call | Omeagle',
    metaDesc: 'Meet new people in Mumbai with free random video and text chat. No login or app needed. Chat in Marathi, Hindi, or English on Omeagle.',
    keywords: ['mumbai video chat', 'mumbai stranger video call', 'random video chat mumbai', 'marathi hindi video chat', 'omegle alternative mumbai'],
    h1: 'Mumbai Random Video Call & Chat',
    heroSub: 'Connect live with strangers across Mumbai, Navi Mumbai, and Thane — or jump into worldwide conversations anytime with zero sign-up.',
    summaryText: 'Omeagle offers free, anonymous 1-on-1 video and text chat for Mumbai users across Marathi, Hindi, and English with mobile-first controls and MatchBlur privacy.',
    kicker: 'Mumbai · Maharashtra Hub',
    targetKeyword: 'Mumbai Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Mumbai',
      region: 'Maharashtra',
      country: 'India',
      localLanguages: ['Marathi', 'Hindi', 'English', 'Gujarati'],
      popularTopics: ['mumbai', 'movies', 'music', 'bollywood', 'fitness', 'coffee', 'travel'],
    },
    features: [
      { iconKey: 'map', title: 'Mumbai & Thane Community', desc: 'Use interest tags like #mumbai, #movies, or #music to find like-minded locals.' },
      { iconKey: 'globe', title: 'Marathi, Hindi & English', desc: 'Visit dedicated Marathi, Hindi, or Gujarati hubs directly from this page.' },
      { iconKey: 'video', title: 'Clear P2P WebRTC Video', desc: 'Encrypted direct video streams optimized for mobile and Wi-Fi connections.' },
      { iconKey: 'lock', title: 'No Registration Walls', desc: 'No phone numbers, OTPs, or email sign-ups required.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I switch between video and text chat in Mumbai?', a: 'Yes. Start in video mode or choose Start Text Chat for private messaging without a camera.' },
      { q: 'Is Omeagle free in Mumbai?', a: 'Yes, completely free with no paywalls or hidden coin systems.' },
    ],
    relatedPaths: ['/mr', '/hi', ...CORE_REGION_RELATED.filter(p => p !== '/random-video-chat-mumbai').slice(0, 4)],
  },

  'random-video-chat-bangalore': {
    slug: 'random-video-chat-bangalore',
    path: '/random-video-chat-bangalore',
    category: 'region',
    title: 'Bangalore Random Video Chat – Meet Strangers | Omeagle',
    metaDesc: 'Free Bangalore random video chat with zero sign-up. Meet strangers in Bengaluru across tech, music, gaming, and travel in Kannada, English, or Hindi.',
    keywords: ['bangalore video chat', 'bengaluru stranger chat', 'random video chat bangalore', 'kannada video chat', 'omegle alternative bangalore'],
    h1: 'Bangalore Random Video Chat',
    heroSub: 'Spark spontaneous 1-on-1 conversations with students, creators, and professionals across Bengaluru — in Kannada, English, Tamil, Telugu, or Hindi.',
    summaryText: 'Omeagle connects Bangalore users anonymously through encrypted peer-to-peer video and text chat. Add tags like #coding, #gaming, or #bangalore with zero login required.',
    kicker: 'Bengaluru · Karnataka Hub',
    targetKeyword: 'Bangalore Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Bangalore',
      region: 'Karnataka',
      country: 'India',
      localLanguages: ['Kannada', 'English', 'Hindi', 'Tamil', 'Telugu'],
      popularTopics: ['bangalore', 'coding', 'tech', 'startups', 'gaming', 'music', 'coffee'],
    },
    features: [
      { iconKey: 'map', title: 'Bengaluru Interest Matching', desc: 'Meet people around shared interests like #coding, #tech, #music, and #gaming.' },
      { iconKey: 'globe', title: 'Kannada & Multilingual Friendly', desc: 'Jump straight into Kannada, Tamil, Telugu, Malayalam, or Hindi hubs.' },
      { iconKey: 'eye', title: 'MatchBlur Privacy Control', desc: 'Reveal video only when you are ready — great for late-night casual chats.' },
      { iconKey: 'zap', title: 'Instant Desktop & Mobile Access', desc: 'Works cleanly in any modern browser with keyboard shortcuts (M, V, Esc, →).' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I match with Bangalore tech and college interests?', a: 'Yes. Add tags like coding, startups, music, or bangalore in the lobby before starting a match.' },
      { q: 'Does it require login or app installation?', a: 'No — start chatting immediately inside your desktop or mobile browser.' },
    ],
    relatedPaths: ['/kn', '/ta', '/te', '/chat/india', '/random-video-chat-mumbai', '/random-video-chat-delhi'],
  },

  'random-video-chat-dhaka': {
    slug: 'random-video-chat-dhaka',
    path: '/random-video-chat-dhaka',
    category: 'region',
    title: 'Dhaka Random Video Chat – Bangladesh Live Chat | Omeagle',
    metaDesc: 'Free Dhaka live video chat with strangers in Bangladesh and worldwide. No signup, encrypted WebRTC video, and Bengali language support on Omeagle.',
    keywords: ['dhaka live chat', 'bangladesh random video chat', 'dhaka stranger video call', 'bengali video chat', 'omegle alternative bangladesh'],
    h1: 'Dhaka Live Random Video Chat',
    heroSub: 'Talk live 1-on-1 with strangers from Dhaka, Chittagong, Sylhet, and around the world — in Bengali or English, completely free with no login.',
    summaryText: 'Omeagle provides free, anonymous 1-on-1 video and text chat for Dhaka and Bangladesh with Bengali hub support, fast mobile WebRTC streaming, and MatchBlur privacy.',
    kicker: 'Dhaka · Bangladesh Hub',
    targetKeyword: 'Dhaka Live Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Dhaka',
      region: 'Dhaka Division',
      country: 'Bangladesh',
      localLanguages: ['Bengali', 'English'],
      popularTopics: ['dhaka', 'bangla', 'cricket', 'music', 'movies', 'travel', 'gaming'],
    },
    features: [
      { iconKey: 'map', title: 'Bangladesh & Global Matching', desc: 'Find local Bangladeshi peers or talk to international friends with one click.' },
      { iconKey: 'globe', title: 'Native Bengali Hub', desc: 'Switch smoothly to our full Bengali (বাংলা) page anytime.' },
      { iconKey: 'smartphone', title: 'Mobile Data Friendly', desc: 'Adaptive peer-to-peer WebRTC quality built for smooth mobile conversations.' },
      { iconKey: 'lock', title: 'No Phone or Email Required', desc: 'Start anonymously without registering an account.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I video chat in Bengali from Dhaka?', a: 'Yes. Visit the Bengali hub (/bn) or add tags like bangla and dhaka before matching.' },
      { q: 'Is Omeagle free in Bangladesh?', a: 'Yes, completely free with zero coin packs or subscriptions.' },
    ],
    relatedPaths: ['/bn', '/chat/india', '/random-video-chat-karachi', '/random-video-chat-kathmandu', '/random-video-chat-colombo', '/talk-to-strangers-free'],
  },

  'random-video-chat-karachi': {
    slug: 'random-video-chat-karachi',
    path: '/random-video-chat-karachi',
    category: 'region',
    title: 'Karachi Random Video Chat – Pakistan Cam Chat | Omeagle',
    metaDesc: 'Free Karachi random video chat with no login. Meet strangers across Pakistan and worldwide in Urdu or English with encrypted WebRTC calls on Omeagle.',
    keywords: ['karachi video chat', 'pakistan random video chat', 'urdu video chat', 'omegle alternative pakistan', 'anonymous chat karachi'],
    h1: 'Karachi Random Video Chat',
    heroSub: 'Connect instantaneously with people in Karachi, Lahore, Islamabad, and worldwide — in Urdu or English — free with zero sign-up.',
    summaryText: 'Omeagle enables anonymous 1-on-1 video and text chat for Karachi and Pakistan users with dedicated Urdu (RTL) support, MatchBlur privacy, and no account sign-up.',
    kicker: 'Karachi · Pakistan Hub',
    targetKeyword: 'Karachi Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Karachi',
      region: 'Sindh',
      country: 'Pakistan',
      localLanguages: ['Urdu', 'English', 'Punjabi'],
      popularTopics: ['karachi', 'pakistan', 'cricket', 'music', 'gaming', 'travel', 'coding'],
    },
    features: [
      { iconKey: 'map', title: 'Karachi & Pakistan Peers', desc: 'Use country filters or tags like #karachi and #cricket to discover local chats.' },
      { iconKey: 'globe', title: 'Full Urdu (RTL) Hub', desc: 'Read and navigate natively in Urdu on our dedicated /ur hub.' },
      { iconKey: 'eye', title: 'MatchBlur Privacy Shield', desc: 'Keep video blurred until you choose to reveal the stream.' },
      { iconKey: 'lock', title: 'Anonymous & Free', desc: 'Zero signup, zero phone verification, and no call timers.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Does Omeagle support Urdu chat from Karachi?', a: 'Yes. Switch to the Urdu hub (/ur) for a native right-to-left interface or chat in Urdu and English anytime.' },
      { q: 'Do I need a VPN or app download to use Omeagle?', a: 'No app download is required — open Omeagle directly in any modern browser.' },
    ],
    relatedPaths: ['/ur', '/pa', '/random-video-chat-dhaka', '/random-video-chat-kathmandu', '/random-video-chat-delhi', '/talk-to-strangers-free'],
  },

  'random-video-chat-kathmandu': {
    slug: 'random-video-chat-kathmandu',
    path: '/random-video-chat-kathmandu',
    category: 'region',
    title: 'Kathmandu Random Video Chat – Nepal Stranger Chat | Omeagle',
    metaDesc: 'Free Kathmandu random video chat with no signup. Meet strangers from Nepal and worldwide in Nepali or English straight from your browser on Omeagle.',
    keywords: ['kathmandu chat', 'nepal random video chat', 'nepali video chat', 'omegle alternative nepal', 'meet strangers kathmandu'],
    h1: 'Kathmandu Random Video Chat',
    heroSub: 'Meet friendly people from Kathmandu, Pokhara, Lalitpur, and across the world — in Nepali or English, free and anonymous.',
    summaryText: 'Omeagle offers fast, browser-based 1-on-1 video and text chat for Kathmandu and Nepal with native Nepali hub support, free filters, and MatchBlur privacy.',
    kicker: 'Kathmandu · Nepal Hub',
    targetKeyword: 'Kathmandu Video Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Kathmandu',
      region: 'Bagmati Province',
      country: 'Nepal',
      localLanguages: ['Nepali', 'English'],
      popularTopics: ['nepal', 'kathmandu', 'travel', 'trekking', 'music', 'anime', 'gaming'],
    },
    features: [
      { iconKey: 'map', title: 'Nepal & Worldwide Matching', desc: 'Connect with peers across Nepal or broaden filters to meet global travelers.' },
      { iconKey: 'globe', title: 'Dedicated Nepali Hub', desc: 'Switch anytime to our native Nepali (नेपाली) page at /ne.' },
      { iconKey: 'smartphone', title: 'Works Great on Mobile', desc: 'Swipe-to-skip, front/back camera flip, and full text-chat drawer on phones.' },
      { iconKey: 'shield', title: 'Private Peer-to-Peer Video', desc: 'No signup, no call recording, and instant reporting controls.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I meet strangers in Nepali on Omeagle?', a: 'Yes. Visit the Nepali hub (/ne) or add interest tags like nepal and kathmandu before starting.' },
      { q: 'Is Kathmandu video chat free?', a: 'Yes, 100% free with no coins or subscriptions.' },
    ],
    relatedPaths: ['/ne', '/hi', '/chat/india', '/random-video-chat-dhaka', '/random-video-chat-colombo', '/talk-to-strangers-free'],
  },

  'random-video-chat-colombo': {
    slug: 'random-video-chat-colombo',
    path: '/random-video-chat-colombo',
    category: 'region',
    title: 'Colombo Random Video Chat – Sri Lanka Cam Chat | Omeagle',
    metaDesc: 'Start free Colombo random video chat in Sri Lanka with no login. Talk 1-on-1 in Sinhala, Tamil, or English straight from your browser on Omeagle.',
    keywords: ['colombo cam chat', 'sri lanka random video chat', 'sinhala video chat', 'omegle alternative sri lanka', 'colombo stranger chat'],
    h1: 'Colombo Random Video & Cam Chat',
    heroSub: 'Connect live with strangers across Colombo, Kandy, Galle, and worldwide — in Sinhala, Tamil, or English, completely free with no account.',
    summaryText: 'Omeagle delivers fast, zero-login 1-on-1 video and text chat for Colombo and Sri Lanka with dedicated Sinhala and Tamil hubs, mobile swipe controls, and MatchBlur privacy.',
    kicker: 'Colombo · Sri Lanka Hub',
    targetKeyword: 'Colombo Cam Chat',
    lang: 'en',
    dir: 'ltr',
    cityInfo: {
      name: 'Colombo',
      region: 'Western Province',
      country: 'Sri Lanka',
      localLanguages: ['Sinhala', 'Tamil', 'English'],
      popularTopics: ['srilanka', 'colombo', 'cricket', 'travel', 'music', 'movies', 'gaming'],
    },
    features: [
      { iconKey: 'map', title: 'Sri Lanka & Global Rooms', desc: 'Chat locally around Colombo or explore global conversations in one tap.' },
      { iconKey: 'globe', title: 'Sinhala & Tamil Hubs', desc: 'Navigate natively in Sinhala (/si) or Tamil (/ta) whenever you prefer.' },
      { iconKey: 'video', title: 'Encrypted P2P Video', desc: 'Direct browser-to-browser WebRTC calls with zero app downloads.' },
      { iconKey: 'lock', title: 'No Registration Needed', desc: 'Private, anonymous, and 100% free with no coin systems.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: 'Can I video chat in Sinhala or Tamil from Colombo?', a: 'Yes. Visit /si for Sinhala or /ta for Tamil, or add local interest tags before starting.' },
      { q: 'Is Omeagle free in Sri Lanka?', a: 'Yes — completely free with unlimited calls and text chats.' },
    ],
    relatedPaths: ['/si', '/ta', '/chat/india', '/random-video-chat-dhaka', '/random-video-chat-kathmandu', '/talk-to-strangers-free'],
  },

  /* ─── MULTILINGUAL HUBS (ALL 12 REQUESTED + ARABIC) ─── */
  hi: {
    slug: 'hi',
    path: '/hi',
    category: 'language',
    title: 'हिन्दी रैंडम वीडियो चैट – अजनबियों से फ्री बात करें | Omeagle',
    metaDesc: 'बिना लॉगिन के फ्री हिन्दी रैंडम वीडियो और टेक्स्ट चैट। भारत और दुनिया भर के अजनबियों से Omeagle पर तुरंत 1-on-1 लाइव बात करें।',
    keywords: ['hindi random video chat', 'हिन्दी वीडियो चैट', 'anjaan logo se video call', 'omegle alternative hindi', 'free video chat india hindi'],
    h1: 'हिन्दी — फ्री रैंडम वीडियो चैट और अजनबियों से बात करें',
    heroSub: 'बिना किसी लॉगिन या रजिस्ट्रेशन के भारत और दुनिया भर के नए दोस्तों से 1-on-1 लाइव वीडियो या टेक्स्ट चैट करें। बिल्कुल मुफ्त और निजी।',
    summaryText: 'Omeagle बिना किसी अकाउंट के फ्री हिन्दी रैंडम वीडियो और टेक्स्ट चैट प्रदान करता है। 4G/5G मोबाइल पर स्मूथ WebRTC कॉल, MatchBlur प्राइवेसी और फ्री इंटरेस्ट फिल्टर।',
    kicker: 'हिन्दी हब · बिना लॉगिन · 100% फ्री',
    targetKeyword: 'हिन्दी वीडियो चैट',
    lang: 'hi',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'बिना अकाउंट बनाए चैट करें', desc: 'कोई ईमेल, फोन नंबर या पासवर्ड जरूरी नहीं — एक क्लिक में शुरू करें।' },
      { iconKey: 'video', title: 'तेज़ WebRTC वीडियो कॉलिंग', desc: 'मोबाइल डेटा और Wi-Fi दोनों पर साफ़ 1-on-1 लाइव वीडियो अनुभव।' },
      { iconKey: 'eye', title: 'MatchBlur प्राइवेसी शील्ड', desc: 'चाहें तो सामने वाले का वीडियो तब तक ब्लर रखें जब तक आप खुद न खोलें।' },
      { iconKey: 'globe', title: 'देश और रुचि के अनुसार मैच', desc: 'दिल्ली, मुंबई, जयपुर से लेकर दुनिया भर के लोगों से फ्री फिल्टर के साथ मिलें।' },
    ],
    steps: [
      { title: 'वीडियो या टेक्स्ट चुनें', desc: 'कैमरा के साथ लाइव कॉल करें या बिना कैमरे के टेक्स्ट चैट शुरू करें।' },
      { title: 'रुचि और फिल्टर सेट करें', desc: 'अपनी पसंद के विषय, देश या MatchBlur विकल्प चुनें।' },
      { title: 'तुरंत बात या स्किप करें', desc: 'एक टैप में नए दोस्त से मिलें, रिएक्शन भेजें या रिपोर्ट करें।' },
    ],
    faqs: [
      { q: 'क्या Omeagle पर हिन्दी वीडियो चैट पूरी तरह मुफ्त है?', a: 'हाँ, वीडियो और टेक्स्ट चैट दोनों 100% फ्री हैं — कोई कॉइन या सब्सक्रिप्शन नहीं है।' },
      { q: 'क्या कोई ऐप डाउनलोड करना पड़ेगा?', a: 'नहीं, यह सीधे आपके मोबाइल या कंप्यूटर ब्राउज़र (Chrome, Safari) में चलता है।' },
      { q: 'क्या मेरी पहचान गुप्त रहती है?', a: 'हाँ, कोई अकाउंट नहीं बनता और वीडियो कॉल रिकॉर्ड नहीं की जाती।' },
    ],
    relatedPaths: ['/chat/india', '/random-video-chat-delhi', '/random-video-chat-mumbai', '/mr', '/pa', '/ur'],
  },

  bn: {
    slug: 'bn',
    path: '/bn',
    category: 'language',
    title: 'বাংলা র্যান্ডম ভিডিও চ্যাট – ফ্রি অপরিচিতদের সাথে কথা | Omeagle',
    metaDesc: 'কোনো লগইন ছাড়াই বাংলায় ফ্রি র্যান্ডম ভিডিও ও টেক্সট চ্যাট করুন। ঢাকা, কলকাতা ও বিশ্বজুড়ে নতুন মানুষের সাথে Omeagle-এ কথা বলুন।',
    keywords: ['bengali video chat', 'বাংলা ভিডিও চ্যাট', 'bangladesh random video chat', 'kolkata stranger chat', 'omegle alternative bengali'],
    h1: 'বাংলা — ফ্রি র্যান্ডম ভিডিও চ্যাট ও নতুন বন্ধু',
    heroSub: 'কোনো লগইন বা সাইনআপ ছাড়াই বাংলাদেশ, ভারত ও বিশ্বজুড়ে অপরিচিত মানুষের সাথে সরাসরি লাইভ ভিডিও বা টেক্সট চ্যাট করুন।',
    summaryText: 'Omeagle বাংলাভাষীদের জন্য সম্পূর্ণ ফ্রি এবং লগইন-মুক্ত 1-on-1 WebRTC ভিডিও ও টেক্সট চ্যাট প্ল্যাটফর্ম। MatchBlur প্রাইভেসি এবং মোবাইল ফ্রেন্ডলি কন্ট্রোলসহ।',
    kicker: 'বাংলা হাব · লগইন ছাড়াই · ১০০% ফ্রি',
    targetKeyword: 'বাংলা ভিডিও চ্যাট',
    lang: 'bn',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'কোনো রেজিস্ট্রেশন নেই', desc: 'ইমেইল বা ফোন নম্বর ছাড়াই ১-ক্লিকে ভিডিও বা টেক্সট চ্যাট শুরু করুন।' },
      { iconKey: 'video', title: 'দ্রুত WebRTC ভিডিও কল', desc: 'মোবাইল নেটওয়ার্কেও স্পষ্ট এবং দ্রুত 1-on-1 কানেকশন।' },
      { iconKey: 'eye', title: 'MatchBlur প্রাইভেসি', desc: 'আপনি প্রস্তুত না হওয়া পর্যন্ত ভিডিও ব্লার করে রাখতে পারেন।' },
      { iconKey: 'globe', title: 'ঢাকা, কলকাতা ও বিশ্বজুড়ে', desc: 'পছন্দের ট্যাগ ও দেশ বেছে নিয়ে সমমনস্ক বন্ধু খুঁজুন।' },
    ],
    steps: [
      { title: 'ভিডিও বা টেক্সট বেছে নিন', desc: 'ক্যামেরাসহ লাইভ কল অথবা শুধু টেক্সট চ্যাট শুরু করুন।' },
      { title: 'পছন্দের ফিল্টার দিন', desc: 'আগ্রহের বিষয়, দেশ বা MatchBlur সেট করুন।' },
      { title: 'কথা বলুন বা স্কিপ করুন', desc: 'এক ট্যাপেই নতুন মানুষের সাথে যুক্ত হন।' },
    ],
    faqs: [
      { q: 'এটি কি ঢাকা ও কলকাতা থেকে ফ্রি ব্যবহার করা যাবে?', a: 'হ্যাঁ, কোনো চার্জ বা কয়েন ছাড়াই সম্পূর্ণ ফ্রি ব্যবহার করা যাবে।' },
      { q: 'অ্যাপ ডাউনলোড করতে হবে কি?', a: 'না, সরাসরি ব্রাউজার থেকেই ব্যবহার করতে পারবেন।' },
    ],
    relatedPaths: ['/random-video-chat-dhaka', '/chat/india', '/hi', '/ta', '/ne', '/talk-to-strangers-free'],
  },

  ta: {
    slug: 'ta',
    path: '/ta',
    category: 'language',
    title: 'தமிழ் இலவச வீடியோ சாட் – புதிய நண்பர்களுடன் பேசுங்கள் | Omeagle',
    metaDesc: 'லாகின் இல்லாமல் இலவச தமிழ் ரேண்டம் வீடியோ மற்றும் உரை சாட். சென்னை, மதுரை, இலங்கை மற்றும் உலகெங்கும் உள்ளவர்களுடன் Omeagle-ல் பேசுங்கள்.',
    keywords: ['tamil video chat', 'தமிழ் வீடியோ சாட்', 'chennai stranger chat', 'omegle alternative tamil', 'free tamil cam chat'],
    h1: 'தமிழ் — இலவச ரேண்டம் வீடியோ சாட்',
    heroSub: 'எந்தவொரு பதிவும் இல்லாமல் தமிழ்நாடு, இலங்கை மற்றும் உலகம் முழுவதும் உள்ளவர்களுடன் உடனடியாக வீடியோ அல்லது உரை சாட் செய்யுங்கள்.',
    summaryText: 'Omeagle என்பது லாகின் தேவையில்லாத இலவச தமிழ் 1-on-1 வீடியோ மற்றும் உரை சாட் தளமாகும். MatchBlur தனியுரிமை, மொபைல் ஸ்வைப் மற்றும் வேகமான WebRTC இணைப்பு.',
    kicker: 'தமிழ் மையம் · லாகின் இல்லை · 100% இலவசம்',
    targetKeyword: 'தமிழ் வீடியோ சாட்',
    lang: 'ta',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'பதிவு செய்ய தேவையில்லை', desc: 'மொபைல் எண் அல்லது மின்னஞ்சல் இன்றி உடனடியாக இணைந்திடுங்கள்.' },
      { iconKey: 'video', title: 'தெளிவான WebRTC வீடியோ', desc: '4G, 5G மற்றும் Wi-Fi-ல் வேகமான 1-on-1 வீடியோ அழைப்பு.' },
      { iconKey: 'eye', title: 'MatchBlur பாதுகாப்பு', desc: 'தேவைப்படும் வரை வீடியோவை மங்கலாக வைத்திருக்கலாம்.' },
      { iconKey: 'globe', title: 'தமிழ் & உலக நண்பர்கள்', desc: 'சென்னை, கோவை, கொழும்பு முதல் உலகெங்கும் இணைந்திடுங்கள்.' },
    ],
    steps: [
      { title: 'வீடியோ அல்லது உரை', desc: 'நேரடி வீடியோ அல்லது தனிப்பட்ட உரை சாட் தேர்வு செய்யுங்கள்.' },
      { title: 'விருப்பங்களை சேர்க்கவும்', desc: 'நாட்டு அல்லது ஆர்வத் தேர்வுகளை அமைக்கலாம்.' },
      { title: 'பேசுங்கள் அல்லது அடுத்தது', desc: 'ஒரே தட்டலில் புதிய நபரை சந்தியுங்கள்.' },
    ],
    faqs: [
      { q: 'Omeagle தமிழ் சாட் இலவசமானதா?', a: 'ஆம், 100% இலவசம். எந்த கட்டணமும் இல்லை.' },
      { q: 'மொபைலில் ஆப் டவுன்லோட் செய்ய வேண்டுமா?', a: 'இல்லை, Chrome அல்லது Safari பிரவுசரிலேயே நேரடியாக இயங்கும்.' },
    ],
    relatedPaths: ['/random-video-chat-colombo', '/chat/india', '/te', '/ml', '/kn', '/si'],
  },

  te: {
    slug: 'te',
    path: '/te',
    category: 'language',
    title: 'తెలుగు ఉచిత వీడియో చాట్ – కొత్త స్నేహితులను కలవండి | Omeagle',
    metaDesc: 'లాగిన్ లేకుండా ఉచిత తెలుగు రాండమ్ వీడియో మరియు టెక్స్ట్ చాట్. హైదరాబాద్, వైజాగ్ మరియు ప్రపంచవ్యాప్తంగా ఉన్నవారితో Omeagleలో మాట్లాడండి.',
    keywords: ['telugu video chat', 'తెలుగు వీడియో చాట్', 'hyderabad stranger chat', 'omegle alternative telugu', 'free telugu cam chat'],
    h1: 'తెలుగు — ఉచిత రాండమ్ వీడియో చాట్',
    heroSub: 'సైన్-అప్ లేకుండానే హైదరాబాద్, విశాఖపట్నం మరియు ప్రపంచవ్యాప్తంగా ఉన్న అపరిచితులతో వెంటనే 1-on-1 వీడియో లేదా టెక్స్ట్ చాట్ చేయండి.',
    summaryText: 'Omeagle తెలుగు మాట్లాడే వారికోసం ఉచిత మరియు ప్రైవేట్ WebRTC వీడియో & టెక్స్ట్ చాట్‌ను అందిస్తుంది. ఎటువంటి ఖాతా, కాయిన్‌లు లేదా యాప్ డౌన్‌లోడ్ అవసరం లేదు.',
    kicker: 'తెలుగు హబ్ · నో లాగిన్ · 100% ఉచితం',
    targetKeyword: 'తెలుగు వీడియో చాట్',
    lang: 'te',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'లాగిన్ అవసరం లేదు', desc: 'ఫోన్ నంబర్ లేదా ఈమెయిల్ లేకుండా ఒక్క క్లిక్‌తో చాట్ ప్రారంభించండి.' },
      { iconKey: 'video', title: 'స్పష్టమైన WebRTC వీడియో', desc: 'మొబైల్ మరియు డెస్క్‌టాప్ బ్రౌజర్‌లలో వేగవంతమైన కనెక్షన్.' },
      { iconKey: 'eye', title: 'MatchBlur ప్రైవసీ', desc: 'మీరు సిద్ధంగా ఉండే వరకు వీడియోను బ్లర్‌లో ఉంచుకోవచ్చు.' },
      { iconKey: 'globe', title: 'ఆసక్తుల ఆధారంగా కనెక్ట్', desc: 'సంగీతం, సినిమాలు, క్రికెట్ వంటి ఆసక్తులతో మ్యాచ్ అవ్వండి.' },
    ],
    steps: [
      { title: 'వీడియో లేదా టెక్స్ట్ ఎంచుకోండి', desc: 'కెమెరా కాల్ లేదా టెక్స్ట్ చాట్‌తో ప్రారంభించండి.' },
      { title: 'ఫిల్టర్లు సెట్ చేయండి', desc: 'దేశం మరియు ఆసక్తుల ట్యాగ్‌లను జోడించండి.' },
      { title: 'మాట్లాడండి లేదా స్కిప్ చేయండి', desc: 'ఒక్క ట్యాప్‌లో కొత్త స్నేహితులతో కలవండి.' },
    ],
    faqs: [
      { q: 'తెలుగు వీడియో చాట్ పూర్తిగా ఉచితమా?', a: 'అవును, ఎలాంటి రుసుము లేదా సబ్‌స్క్రిప్షన్ లేకుండా ఉచితంగా వాడుకోవచ్చు.' },
      { q: 'ఫోన్‌లో బ్రౌజర్ ద్వారానే పనిచేస్తుందా?', a: 'అవును, Chrome లేదా Safariలో యాప్ అవసరం లేకుండానే పనిచేస్తుంది.' },
    ],
    relatedPaths: ['/chat/india', '/random-video-chat-bangalore', '/ta', '/kn', '/ml', '/hi'],
  },

  mr: {
    slug: 'mr',
    path: '/mr',
    category: 'language',
    title: 'मराठी मोफत व्हिडिओ चॅट – अनोळखी व्यक्तींशी बोला | Omeagle',
    metaDesc: 'कोणत्याही लॉगिनशिवाय मोफत मराठी रँडम व्हिडिओ आणि टेक्स्ट चॅट. मुंबई, पुणे आणि जगभरातील लोकांशी Omeagle वर थेट बोला.',
    keywords: ['marathi video chat', 'मराठी व्हिडिओ चॅट', 'mumbai pune stranger chat', 'omegle alternative marathi', 'free marathi cam chat'],
    h1: 'मराठी — मोफत रँडम व्हिडिओ चॅट',
    heroSub: 'लॉगिन किंवा साइन-अपशिवाय मुंबई, पुणे, नागपूर आणि जगभरातील नवीन लोकांशी १-ऑन-१ लाईव्ह व्हिडिओ किंवा टेक्स्ट चॅट करा.',
    summaryText: 'Omeagle वर मराठीत मोफत आणि सुरक्षित 1-on-1 व्हिडिओ व टेक्स्ट चॅट उपलब्ध आहे. MatchBlur प्रायव्हसी, वेगवान WebRTC आणि कोणत्याही नोंदणीची गरज नाही.',
    kicker: 'मराठी हब · नो लॉगिन · १००% मोफत',
    targetKeyword: 'मराठी व्हिडिओ चॅट',
    lang: 'mr',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'नोंदणीची गरज नाही', desc: 'ईमेल किंवा मोबाईल नंबर न देता एका क्लिकमध्ये चॅट सुरू करा.' },
      { iconKey: 'video', title: 'वेगवान WebRTC कॉल', desc: 'मोबाईल डेटावरही स्पष्ट व्हिडिओ आणि ऑडिओ अनुभव.' },
      { iconKey: 'eye', title: 'MatchBlur प्रायव्हसी', desc: 'सोयीस्कर वाटेपर्यंत समोरचा व्हिडिओ ब्लर ठेवण्याची सोय.' },
      { iconKey: 'globe', title: 'महाराष्ट्र आणि जगभरात', desc: 'आवडीनुसार नवीन मराठी आणि जागतिक मित्र बनवा.' },
    ],
    steps: [
      { title: 'व्हिडिओ किंवा टेक्स्ट निवडा', desc: 'कॅमेऱ्यासह लाईव्ह कॉल किंवा फक्त टेक्स्ट चॅट सुरू करा.' },
      { title: 'फिल्टर सेट करा', desc: 'आवडीचे विषय किंवा देश निवडू शकता.' },
      { title: 'बोला किंवा पुढे जा', desc: 'एका टॅपमध्ये नवीन व्यक्तीशी कनेक्ट व्हा.' },
    ],
    faqs: [
      { q: 'हे मोफत आहे का?', a: 'होय, Omeagle १००% मोफत आहे आणि कोणतेही शुल्क लागत नाही.' },
      { q: 'अॅप डाउनलोड करावे लागते का?', a: 'नाही, थेट तुमच्या ब्राउझरमध्ये वापरता येते.' },
    ],
    relatedPaths: ['/random-video-chat-mumbai', '/chat/india', '/hi', '/gu', '/kn', '/ta'],
  },

  gu: {
    slug: 'gu',
    path: '/gu',
    category: 'language',
    title: 'ગુજરાતી ફ્રી વિડીયો ચેટ – અજાણ્યા લોકો સાથે વાત | Omeagle',
    metaDesc: 'કોઈપણ સાઇન-અપ વગર ફ્રી ગુજરાતી રેન્ડમ વિડીયો અને ટેક્સ્ટ ચેટ. અમદાવાદ, સુરત અને દેશ-વિદેશના લોકો સાથે Omeagle પર જોડાઓ.',
    keywords: ['gujarati video chat', 'ગુજરાતી વિડીયો ચેટ', 'ahmedabad surat stranger chat', 'omegle alternative gujarati', 'free gujarati cam chat'],
    h1: 'ગુજરાતી — ફ્રી રેન્ડમ વિડીયો ચેટ',
    heroSub: 'અમદાવાદ, સુરત, વડોદરા અને વિશ્વભરના નવા મિત્રો સાથે કોઈ પણ લોગિન વગર તરત જ 1-on-1 લાઈવ વિડીયો કે ટેક્સ્ટ ચેટ કરો.',
    summaryText: 'Omeagle ગુજરાતી વપરાશકર્તાઓ માટે ફ્રી અને સુરક્ષિત WebRTC વિડીયો અને ટેક્સ્ટ ચેટ આપે છે. MatchBlur પ્રાઇવસી સાથે કોઈ પણ એકાઉન્ટ વગર સીધું શરૂ કરો.',
    kicker: 'ગુજરાતી હબ · નો લોગિન · ૧૦૦% ફ્રી',
    targetKeyword: 'ગુજરાતી વિડીયો ચેટ',
    lang: 'gu',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'સાઇન-અપ વગર તરત શરૂ', desc: 'મોબાઈલ નંબર કે ઈમેલ વગર એક જ ક્લિકમાં ચેટ કરો.' },
      { iconKey: 'video', title: 'સ્પષ્ટ WebRTC વિડીયો', desc: 'ઓછા નેટવર્કમાં પણ સરળ 1-on-1 વિડીયો કોલિંગ.' },
      { iconKey: 'eye', title: 'MatchBlur પ્રાઇવસી', desc: 'ઈચ્છો ત્યારે જ વિડીયો અનબ્લર કરવાની સુવિધા.' },
      { iconKey: 'globe', title: 'ગુજરાત અને વિશ્વભરમાં', desc: 'તમારી પસંદના વિષયો પર નવા મિત્રો સાથે વાત કરો.' },
    ],
    steps: [
      { title: 'વિડીયો કે ટેક્સ્ટ પસંદ કરો', desc: 'લાઈવ કેમેરા કોલ અથવા ખાનગી ટેક્સ્ટ ચેટ શરૂ કરો.' },
      { title: 'રુચિ અને ફિલ્ટર ઉમેરો', desc: 'દેશ અને વિષયો પ્રમાણે મેચ મેળવો.' },
      { title: 'વાત કરો અથવા સ્કિપ કરો', desc: 'એક ટેપથી નવા વ્યક્તિ સાથે જોડાઓ.' },
    ],
    faqs: [
      { q: 'શું Omeagle સંપૂર્ણ ફ્રી છે?', a: 'હા, વિડીયો અને ટેક્સ્ટ ચેટ બંને ૧૦૦% ફ્રી છે.' },
      { q: 'શું ફોનમાં બ્રાઉઝર પર ચાલે છે?', a: 'હા, Chrome કે Safariમાં સીધું જ વાપરી શકાય છે.' },
    ],
    relatedPaths: ['/chat/india', '/random-video-chat-mumbai', '/hi', '/mr', '/pa', '/talk-to-strangers-free'],
  },

  kn: {
    slug: 'kn',
    path: '/kn',
    category: 'language',
    title: 'ಕನ್ನಡ ಉಚಿತ ವೀಡಿಯೊ ಚಾಟ್ – ಹೊಸ ಸ್ನೇಹಿತರನ್ನು ಭೇಟಿ ಮಾಡಿ | Omeagle',
    metaDesc: 'ಯಾವುದೇ ಲಾಗಿನ್ ಇಲ್ಲದೆ ಉಚಿತ ಕನ್ನಡ ರಾಂಡಮ್ ವೀಡಿಯೊ ಮತ್ತು ಟೆಕ್ಸ್ಟ್ ಚಾಟ್. ಬೆಂಗಳೂರು, ಮೈಸೂರು ಮತ್ತು ವಿಶ್ವದಾದ್ಯಂತ Omeagle ನಲ್ಲಿ ಮಾತನಾಡಿ.',
    keywords: ['kannada video chat', 'ಕನ್ನಡ ವೀಡಿಯೊ ಚಾಟ್', 'bangalore stranger chat', 'omegle alternative kannada', 'free kannada cam chat'],
    h1: 'ಕನ್ನಡ — ಉಚಿತ ರಾಂಡಮ್ ವೀಡಿಯೊ ಚಾಟ್',
    heroSub: 'ಯಾವುದೇ ಖಾತೆ ಅಥವಾ ಲಾಗಿನ್ ಇಲ್ಲದೆ ಬೆಂಗಳೂರು, ಮೈಸೂರು ಮತ್ತು ವಿಶ್ವದಾದ್ಯಂತ ಅಪರಿಚಿತರೊಂದಿಗೆ 1-on-1 ವೀಡಿಯೊ ಅಥವಾ ಟೆಕ್ಸ್ಟ್ ಚಾಟ್ ಮಾಡಿ.',
    summaryText: 'Omeagle ಕನ್ನಡದಲ್ಲಿ ಉಚಿತ ಮತ್ತು ಗೌಪ್ಯ 1-on-1 WebRTC ವೀಡಿಯೊ & ಟೆಕ್ಸ್ಟ್ ಚಾಟ್ ನೀಡುತ್ತದೆ. MatchBlur ಪ್ರೈವಸಿ, ಮೊಬೈಲ್ ಸ್ವೈಪ್ ಮತ್ತು ಯಾವುದೇ ನೋಂದಣಿ ಇಲ್ಲ.',
    kicker: 'ಕನ್ನಡ ಹಬ್ · ನೋ ಲಾಗಿನ್ · 100% ಉಚಿತ',
    targetKeyword: 'ಕನ್ನಡ ವೀಡಿಯೊ ಚಾಟ್',
    lang: 'kn',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'ಖಾತೆ ಅಗತ್ಯವಿಲ್ಲ', desc: 'ಫೋನ್ ನಂಬರ್ ಅಥವಾ ಇಮೇಲ್ ಇಲ್ಲದೆ ತಕ್ಷಣ ಚಾಟ್ ಆರಂಭಿಸಿ.' },
      { iconKey: 'video', title: 'ವೇಗವಾದ WebRTC ವೀಡಿಯೊ', desc: 'ಮೊಬೈಲ್ ಮತ್ತು ಡೆಸ್ಕ್‌ಟಾಪ್‌ನಲ್ಲಿ ಸ್ಪಷ್ಟ ವೀಡಿಯೊ ಕರೆ.' },
      { iconKey: 'eye', title: 'MatchBlur ಸುರಕ್ಷತೆ', desc: 'ನಿಮ್ಮ ಆಯ್ಕೆಯಂತೆ ವೀಡಿಯೊವನ್ನು ಬ್ಲರ್ ಆಗಿ ಇಟ್ಟುಕೊಳ್ಳಬಹುದು.' },
      { iconKey: 'globe', title: 'ಬೆಂಗಳೂರು ಮತ್ತು ವಿಶ್ವದಾದ್ಯಂತ', desc: 'ನಿಮ್ಮ ಆಸಕ್ತಿಯ ವಿಷಯಗಳ ಮೂಲಕ ಹೊಸಬರನ್ನು ಭೇಟಿ ಮಾಡಿ.' },
    ],
    steps: [
      { title: 'ವೀಡಿಯೊ ಅಥವಾ ಟೆಕ್ಸ್ಟ್ ಆಯ್ಕೆ', desc: 'ಕ್ಯಾಮೆರಾ ಕರೆ ಅಥವಾ ಟೆಕ್ಸ್ಟ್ ಚಾಟ್ ಪ್ರಾರಂಭಿಸಿ.' },
      { title: 'ಫಿಲ್ಟರ್ ಹೊಂದಿಸಿ', desc: 'ದೇಶ ಮತ್ತು ಆಸಕ್ತಿ ಟ್ಯಾಗ್‌ಗಳನ್ನು ಸೇರಿಸಿ.' },
      { title: 'ಮಾತನಾಡಿ ಅಥವಾ ಸ್ಕಿಪ್ ಮಾಡಿ', desc: 'ಒಂದೇ ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಹೊಸ ಸ್ನೇಹಿತರನ್ನು ಭೇಟಿ ಮಾಡಿ.' },
    ],
    faqs: [
      { q: 'Omeagle ಕನ್ನಡ ಚಾಟ್ ಉಚಿತವೇ?', a: 'ಹೌದು, ಸಂಪೂರ್ಣವಾಗಿ ಉಚಿತವಾಗಿದೆ.' },
      { q: 'ಆಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬೇಕೇ?', a: 'ಇಲ್ಲ, ನೇರವಾಗಿ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಬಳಸಬಹುದು.' },
    ],
    relatedPaths: ['/random-video-chat-bangalore', '/chat/india', '/ta', '/te', '/ml', '/hi'],
  },

  ml: {
    slug: 'ml',
    path: '/ml',
    category: 'language',
    title: 'മലയാളം സൗജന്യ വീഡിയോ ചാറ്റ് – പുതിയ സൗഹൃദങ്ങൾ | Omeagle',
    metaDesc: 'രജിസ്ട്രേഷനില്ലാതെ സൗജന്യ മലയാളം റാൻഡം വീഡിയോ & ടെക്സ്റ്റ് ചാറ്റ്. കേരളത്തിലും ഗൾഫിലും ലോകമെമ്പാടുമുള്ളവരുമായി Omeagle-ൽ സംസാരിക്കൂ.',
    keywords: ['malayalam video chat', 'മലയാളം വീഡിയോ ചാറ്റ്', 'kerala stranger chat', 'omegle alternative malayalam', 'free malayalam cam chat'],
    h1: 'മലയാളം — സൗജന്യ റാൻഡം വീഡിയോ ചാറ്റ്',
    heroSub: 'ലോഗിൻ അല്ലെങ്കിൽ രജിസ്ട്രേഷനില്ലാതെ കേരളത്തിലും ഗൾഫിലും ലോകമെമ്പാടുമുള്ള പുതിയ ആളുകളുമായി 1-on-1 വീഡിയോ അല്ലെങ്കിൽ ടെക്സ്റ്റ് ചാറ്റ് ചെയ്യൂ.',
    summaryText: 'Omeagle മലയാളികൾക്കായി സൗജന്യവും സ്വകാര്യവുമായ WebRTC വീഡിയോ, ടെക്സ്റ്റ് ചാറ്റ് നൽകുന്നു. MatchBlur പ്രൈവസി, സൗജന്യ ഫിൽട്ടറുകൾ, ലോഗിൻ ഇല്ല.',
    kicker: 'മലയാളം ഹബ് · ലോഗിൻ ഇല്ല · 100% സൗജന്യം',
    targetKeyword: 'മലയാളം വീഡിയോ ചാറ്റ്',
    lang: 'ml',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'രജിസ്ട്രേഷൻ ആവശ്യമില്ല', desc: 'ഫോൺ നമ്പറോ ഇമെയിലോ നൽകാതെ ഉടൻ തന്നെ ചാറ്റ് തുടങ്ങാം.' },
      { iconKey: 'video', title: 'സുഗമമായ WebRTC വീഡിയോ', desc: 'മൊബൈൽ ഡാറ്റയിലും മികച്ച ക്വാളിറ്റി വീഡിയോ കോളുകൾ.' },
      { iconKey: 'eye', title: 'MatchBlur സ്വകാര്യത', desc: 'ആവശ്യമെങ്കിൽ വീഡിയോ ബ്ലർ ചെയ്തു തുടങ്ങാം.' },
      { iconKey: 'globe', title: 'കേരളം, ഗൾഫ് & ലോകം', desc: 'താല്പര്യങ്ങൾക്കനുസരിച്ച് ലോകമെമ്പാടുമുള്ളവരുമായി ബന്ധപ്പെടുക.' },
    ],
    steps: [
      { title: 'വീഡിയോ അല്ലെങ്കിൽ ടെക്സ്റ്റ്', desc: 'തത്സമയ വീഡിയോ കോളോ ടെക്സ്റ്റ് ചാറ്റോ തിരഞ്ഞെടുക്കൂ.' },
      { title: 'ഫിൽട്ടറുകൾ നൽകൂ', desc: 'രാജ്യം, താല്പര്യങ്ങൾ എന്നിവ സൗജന്യമായി തിരഞ്ഞെടുക്കാം.' },
      { title: 'സംസാരിക്കൂ അല്ലെങ്കിൽ സ്കിപ്പ്', desc: 'ഒരൊറ്റ ടാപ്പിൽ പുതിയൊരാളുമായി കണക്ട് ചെയ്യൂ.' },
    ],
    faqs: [
      { q: 'മലയാളം വീഡിയോ ചാറ്റ് സൗജന്യമാണോ?', a: 'അതെ, യാതൊരു ചാർജുമില്ലാതെ പൂർണ്ണമായും സൗജന്യമാണ്.' },
      { q: 'ഫോണിൽ ആപ്പ് വേണോ?', a: 'വേണ്ട, Chrome അല്ലെങ്കിൽ Safari ബ്രൗസറിൽ നേരിട്ട് ഉപയോഗിക്കാം.' },
    ],
    relatedPaths: ['/chat/india', '/random-video-chat-bangalore', '/ta', '/kn', '/te', '/ar'],
  },

  pa: {
    slug: 'pa',
    path: '/pa',
    category: 'language',
    title: 'ਪੰਜਾਬੀ ਮੁਫ਼ਤ ਵੀਡੀਓ ਚੈਟ – ਨਵੇਂ ਦੋਸਤ ਬਣਾਓ | Omeagle',
    metaDesc: 'ਬਿਨਾਂ ਲੌਗਇਨ ਤੋਂ ਮੁਫ਼ਤ ਪੰਜਾਬੀ ਰੈਂਡਮ ਵੀਡੀਓ ਅਤੇ ਟੈਕਸਟ ਚੈਟ। ਪੰਜਾਬ, ਦਿੱਲੀ, ਕੈਨੇਡਾ ਅਤੇ ਦੁਨੀਆ ਭਰ ਦੇ ਲੋਕਾਂ ਨਾਲ Omeagle ਉੱਤੇ ਗੱਲ ਕਰੋ।',
    keywords: ['punjabi video chat', 'ਪੰਜਾਬੀ ਵੀਡੀਓ ਚੈਟ', 'chandigarh stranger chat', 'omegle alternative punjabi', 'free punjabi cam chat'],
    h1: 'ਪੰਜਾਬੀ — ਮੁਫ਼ਤ ਰੈਂਡਮ ਵੀਡੀਓ ਚੈਟ',
    heroSub: 'ਬਿਨਾਂ ਕਿਸੇ ਲੌਗਇਨ ਦੇ ਪੰਜਾਬ, ਦਿੱਲੀ, ਕੈਨੇਡਾ ਅਤੇ ਦੁਨੀਆ ਭਰ ਦੇ ਨਵੇਂ ਦੋਸਤਾਂ ਨਾਲ 1-on-1 ਲਾਈਵ ਵੀਡੀਓ ਜਾਂ ਟੈਕਸਟ ਚੈਟ ਕਰੋ।',
    summaryText: 'Omeagle ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲਿਆਂ ਲਈ ਮੁਫ਼ਤ ਅਤੇ ਨਿੱਜੀ WebRTC ਵੀਡੀਓ ਅਤੇ ਟੈਕਸਟ ਚੈਟ ਦਿੰਦਾ ਹੈ — ਬਿਨਾਂ ਕਿਸੇ ਸਾਈਨ-ਅੱਪ ਜਾਂ ਕੋਇਨ ਦੇ।',
    kicker: 'ਪੰਜਾਬੀ ਹੱਬ · ਨੋ ਲੌਗਇਨ · 100% ਮੁਫ਼ਤ',
    targetKeyword: 'ਪੰਜਾਬੀ ਵੀਡੀਓ ਚੈਟ',
    lang: 'pa',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'ਕੋਈ ਲੌਗਇਨ ਨਹੀਂ', desc: 'ਬਿਨਾਂ ਫੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਦੇ ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਸ਼ੁਰੂ ਕਰੋ।' },
      { iconKey: 'video', title: 'ਸਾਫ਼ WebRTC ਵੀਡੀਓ', desc: 'ਮੋਬਾਈਲ ਅਤੇ ਕੰਪਿਊਟਰ ਉੱਤੇ ਤੇਜ਼ 1-on-1 ਵੀਡੀਓ ਕਾਲ।' },
      { iconKey: 'eye', title: 'MatchBlur ਪ੍ਰਾਈਵੇਸੀ', desc: 'ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਚਾਹੋ ਵੀਡੀਓ ਬਲਰ ਰੱਖ ਸਕਦੇ ਹੋ।' },
      { iconKey: 'globe', title: 'ਪੰਜਾਬ ਅਤੇ ਵਿਦੇਸ਼', desc: 'ਦੁਨੀਆ ਭਰ ਵਿੱਚ ਵੱਸਦੇ ਪੰਜਾਬੀਆਂ ਅਤੇ ਹੋਰ ਦੋਸਤਾਂ ਨਾਲ ਜੁੜੋ।' },
    ],
    steps: [
      { title: 'ਵੀਡੀਓ ਜਾਂ ਟੈਕਸਟ ਚੁਣੋ', desc: 'ਕੈਮਰਾ ਕਾਲ ਜਾਂ ਟੈਕਸਟ ਚੈਟ ਨਾਲ ਸ਼ੁਰੂਆਤ ਕਰੋ।' },
      { title: 'ਫਿਲਟਰ ਲਗਾਓ', desc: 'ਦੇਸ਼ ਅਤੇ ਪਸੰਦ ਦੇ ਟੈਗ ਸ਼ਾਮਲ ਕਰੋ।' },
      { title: 'ਗੱਲ ਕਰੋ ਜਾਂ ਸਕਿਪ ਕਰੋ', desc: 'ਇੱਕ ਟੈਪ ਵਿੱਚ ਨਵੇਂ ਵਿਅਕਤੀ ਨਾਲ ਜੁੜੋ।' },
    ],
    faqs: [
      { q: 'ਕੀ ਇਹ ਬਿਲਕੁਲ ਮੁਫ਼ਤ ਹੈ?', a: 'ਹਾਂ, Omeagle 100% ਮੁਫ਼ਤ ਹੈ — ਕੋਈ ਫੀਸ ਜਾਂ ਕੋਇਨ ਨਹੀਂ।' },
      { q: 'ਕੀ ਐਪ ਡਾਊਨਲੋਡ ਕਰਨੀ ਪੈਂਦੀ ਹੈ?', a: 'ਨਹੀਂ, ਸਿੱਧਾ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ।' },
    ],
    relatedPaths: ['/hi', '/ur', '/random-video-chat-delhi', '/random-video-chat-karachi', '/chat/india', '/talk-to-strangers-free'],
  },

  ur: {
    slug: 'ur',
    path: '/ur',
    category: 'language',
    title: 'اردو مفت ویڈیو چیٹ – اجنبیوں سے بات چیت | Omeagle',
    metaDesc: 'بغیر کسی لاگ ان کے مفت اردو رینڈم ویڈیو اور ٹیکسٹ چیٹ۔ کراچی، لاہور، اسلام آباد اور دنیا بھر کے لوگوں سے Omeagle پر بات کریں۔',
    keywords: ['urdu video chat', 'اردو ویڈیو چیٹ', 'pakistan random video chat', 'karachi lahore stranger chat', 'omegle alternative urdu'],
    h1: 'اردو — فری رینڈم ویڈیو چیٹ اور نئے دوست',
    heroSub: 'بغیر کسی اکاؤنٹ یا لاگ ان کے پاکستان، بھارت اور دنیا بھر کے لوگوں سے لائیو ویڈیو کال یا ٹیکسٹ چیٹ کریں۔',
    summaryText: 'Omeagle اردو صارفین کے لیے مفت اور محفوظ WebRTC ویڈیو اور ٹیکسٹ چیٹ فراہم کرتا ہے، مکمل RTL سپورٹ، MatchBlur پرائیویسی اور بغیر کسی سائن اپ کے۔',
    kicker: 'اردو ہب · بغیر لاگ ان · ۱۰۰٪ مفت',
    targetKeyword: 'اردو ویڈیو چیٹ',
    lang: 'ur',
    dir: 'rtl',
    features: [
      { iconKey: 'lock', title: 'رجسٹریشن کی ضرورت نہیں', desc: 'فون نمبر یا ای میل کے بغیر فوری طور پر چیٹ شروع کریں۔' },
      { iconKey: 'video', title: 'تیز WebRTC ویڈیو کال', desc: 'موبائل اور ڈیسک ٹاپ دونوں پر صاف اور تیز رابطہ۔' },
      { iconKey: 'eye', title: 'MatchBlur پرائیویسی', desc: 'جب تک آپ چاہیں سامنے والی ویڈیو بلر رکھ سکتے ہیں۔' },
      { iconKey: 'globe', title: 'پاکستان اور دنیا بھر میں', desc: 'کراچی، لاہور اور بیرون ملک کے نئے لوگوں سے جڑیں۔' },
    ],
    steps: [
      { title: 'ویڈیو یا ٹیکسٹ منتخب کریں', desc: 'کیمرہ کال یا صرف ٹیکسٹ چیٹ شروع کریں۔' },
      { title: 'فلٹر شامل کریں', desc: 'ملک اور دلچسپی کے ٹیگز سیٹ کریں۔' },
      { title: 'بات کریں یا آگے بڑھیں', desc: 'ایک کلک پر نئے شخص سے جڑیں۔' },
    ],
    faqs: [
      { q: 'کیا Omeagle مکمل مفت ہے؟', a: 'جی ہاں، یہ 100% مفت ہے اور کوئی چھپی ہوئی فیس یا کوائنز نہیں ہیں۔' },
      { q: 'کیا میری پرائیویسی محفوظ ہے؟', a: 'جی ہاں، کالز پیئر ٹو پیئر ہوتی ہیں اور کوئی ویڈیو محفوظ نہیں کی جاتی۔' },
    ],
    relatedPaths: ['/random-video-chat-karachi', '/hi', '/pa', '/ar', '/chat/india', '/talk-to-strangers-free'],
  },

  ne: {
    slug: 'ne',
    path: '/ne',
    category: 'language',
    title: 'नेपाली नि:शुल्क भिडियो च्याट – नयाँ साथीहरू | Omeagle',
    metaDesc: 'दर्ता वा लगइन बिना नि:शुल्क नेपाली रैंडम भिडियो र टेक्स्ट च्याट। काठमाडौँ, पोखरा र विश्वभरिका साथीहरूसँग Omeagle मा कुरा गर्नुहोस्।',
    keywords: ['nepali video chat', 'नेपाली भिडियो च्याट', 'kathmandu stranger chat', 'omegle alternative nepal', 'free nepali cam chat'],
    h1: 'नेपाली — नि:शुल्क भिडियो च्याट र नयाँ साथीहरू',
    heroSub: 'कुनै दर्ता वा लगइन बिना काठमाडौँ, पोखरा र विश्वभरिका अपरिचितहरूसँग प्रत्यक्ष भिडियो वा टेक्स्ट कुराकानी गर्नुहोस्।',
    summaryText: 'Omeagle नेपाली प्रयोगकर्ताहरूका लागि नि:शुल्क र निजी 1-on-1 WebRTC भिडियो र टेक्स्ट च्याट प्लेटफर्म हो। कुनै खाता, कोइन वा एप आवश्यक छैन।',
    kicker: 'नेपाली हब · लगइन बिना · १००% नि:शुल्क',
    targetKeyword: 'नेपाली भिडियो च्याट',
    lang: 'ne',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'खाता खोल्नु पर्दैन', desc: 'इमेल वा फोन नम्बर बिना एकै क्लिकमा च्याट सुरु गर्नुहोस्।' },
      { iconKey: 'video', title: 'छिटो WebRTC भिडियो', desc: 'मोबाइल नेटवर्क र वाइफाइ दुवैमा स्पष्ट भिडियो कल।' },
      { iconKey: 'eye', title: 'MatchBlur गोपनीयता', desc: 'तपाईं तयार नभएसम्म भिडियो ब्लर राख्न सक्नुहुन्छ।' },
      { iconKey: 'globe', title: 'नेपाल र विश्वभरि', desc: 'समान रुचि भएका साथीहरूसँग सजिलै जोडिनुहोस्।' },
    ],
    steps: [
      { title: 'भिडियो वा टेक्स्ट छान्नुहोस्', desc: 'प्रत्यक्ष भिडियो कल वा टेक्स्ट च्याट सुरु गर्नुहोस्।' },
      { title: 'फिल्टर सेट गर्नुहोस्', desc: 'देश र रुचिका ट्यागहरू थप्नुहोस्।' },
      { title: 'कुरा गर्नुहोस् वा स्किप', desc: 'एक ट्यापमै नयाँ व्यक्तिसँग जोडिनुहोस्।' },
    ],
    faqs: [
      { q: 'के Omeagle नेपालमा नि:शुल्क छ?', a: 'हो, भिडियो र टेक्स्ट दुवै च्याट १००% नि:शुल्क छन्।' },
      { q: 'एप डाउनलोड गर्नुपर्छ?', a: 'पर्दैन, सीधै ब्राउजरबाट चलाउन सकिन्छ।' },
    ],
    relatedPaths: ['/random-video-chat-kathmandu', '/hi', '/bn', '/chat/india', '/random-video-chat-dhaka', '/talk-to-strangers-free'],
  },

  si: {
    slug: 'si',
    path: '/si',
    category: 'language',
    title: 'සිංහල නොමිලේ වීඩියෝ චැට් – අලුත් මිතුරන් | Omeagle',
    metaDesc: 'ලියාපදිංචියකින් තොරව නොමිලේ සිංහල රැන්ඩම් වීඩියෝ සහ ටෙක්ස්ට් චැට්. කොළඹ, මහනුවර සහ ලොව පුරා මිතුරන් Omeagle හරහා හමුවන්න.',
    keywords: ['sinhala video chat', 'සිංහල වීඩියෝ චැට්', 'colombo stranger chat', 'omegle alternative sri lanka', 'free sinhala cam chat'],
    h1: 'සිංහල — නොමිලේ රැන්ඩම් වීඩියෝ චැට්',
    heroSub: 'කිසිදු ලියාපදිංචියකින් තොරව කොළඹ, මහනුවර සහ ලොව පුරා අය සමඟ සජීවී වීඩියෝ හෝ ටෙක්ස්ට් චැට් කරන්න.',
    summaryText: 'Omeagle ශ්‍රී ලාංකිකයන් සඳහා නොමිලේ සහ පෞද්ගලික 1-on-1 WebRTC වීඩියෝ සහ ටෙක්ස්ට් චැට් සපයයි. MatchBlur ආරක්ෂාව සහ ලොගින් නැත.',
    kicker: 'සිංහල මධ්‍යස්ථානය · ලොගින් නැත · 100% නොමිලේ',
    targetKeyword: 'සිංහල වීඩියෝ චැට්',
    lang: 'si',
    dir: 'ltr',
    features: [
      { iconKey: 'lock', title: 'ගිණුමක් අවශ්‍ය නොවේ', desc: 'දුරකථන අංක හෝ ඊමේල් නොමැතිව ක්ෂණිකව අරඹන්න.' },
      { iconKey: 'video', title: 'පැහැදිලි WebRTC වීඩියෝ', desc: 'ජංගම සහ පරිගණක බ්‍රවුසරවල වේගවත් සම්බන්ධතාවය.' },
      { iconKey: 'eye', title: 'MatchBlur පෞද්ගලිකත්වය', desc: 'ඔබ සූදානම් වන තුරු වීඩියෝව බොඳ කර තබන්න.' },
      { iconKey: 'globe', title: 'ශ්‍රී ලංකාව සහ ලෝකය', desc: 'ඔබේ රුචිකත්වයන්ට ගැළපෙන මිතුරන් හමුවන්න.' },
    ],
    steps: [
      { title: 'වීඩියෝ හෝ ටෙක්ස්ට් තෝරන්න', desc: 'කැමරා ඇමතුමක් හෝ ටෙක්ස්ට් චැට් එකක් අරඹන්න.' },
      { title: 'ෆිල්ටර් සකසන්න', desc: 'රට සහ රුචිකත්වයන් එක් කරන්න.' },
      { title: 'කතා කරන්න හෝ මාරු වන්න', desc: 'එක ක්ලික් එකකින් අලුත් අය හමුවන්න.' },
    ],
    faqs: [
      { q: 'Omeagle ශ්‍රී ලංකාවේ නොමිලේද?', a: 'ඔව්, 100% නොමිලේ — කිසිදු ගාස්තුවක් නැත.' },
      { q: 'ඇප් එකක් ඩවුන්ලෝඩ් කරන්න ඕනද?', a: 'නැත, බ්‍රවුසරයෙන්ම සෘජුවම භාවිතා කළ හැක.' },
    ],
    relatedPaths: ['/random-video-chat-colombo', '/ta', '/chat/india', '/random-video-chat-dhaka', '/random-video-chat-kathmandu', '/talk-to-strangers-free'],
  },

  ar: {
    slug: 'ar',
    path: '/ar',
    category: 'language',
    title: 'دردشة فيديو عشوائية مجانية بدون تسجيل | Omeagle',
    metaDesc: 'تحدث مع غرباء حول العالم عبر دردشة فيديو ونصية مجانية بدون تسجيل. خصوصية MatchBlur واتصال WebRTC مباشر عبر Omeagle.',
    keywords: ['دردشة فيديو عشوائية', 'التحدث مع الغرباء بدون تسجيل', 'arabic random video chat', 'omegle alternative arabic'],
    h1: 'دردشة فيديو عشوائية مجانية بدون تسجيل',
    heroSub: 'تواصل مباشرة وبشكل مجهول مع أشخاص جدد حول العالم والدول العربية عبر مكالمات فيديو أو دردشة نصية سريعة ومجانية.',
    summaryText: 'يوفر Omeagle دردشة فيديو ونصية مباشرة مجاناً بدون إنشاء حساب أو تحميل تطبيق، مع خصوصية MatchBlur واتصال WebRTC مشفر.',
    kicker: 'المركز العربي · بدون تسجيل · مجاني',
    targetKeyword: 'دردشة فيديو عشوائية',
    lang: 'ar',
    dir: 'rtl',
    features: [
      { iconKey: 'lock', title: 'بدون إنشاء حساب', desc: 'لا حاجة لرقم هاتف أو بريد إلكتروني — ابدأ بنقرة واحدة.' },
      { iconKey: 'video', title: 'اتصال WebRTC مباشر', desc: 'جودة فيديو عالية واتصال سريع على الهاتف والكمبيوتر.' },
      { iconKey: 'eye', title: 'حماية MatchBlur', desc: 'يمكنك إبقاء الفيديو مموهاً حتى تكون مستعداً لإظهاره.' },
      { iconKey: 'globe', title: 'تواصل عالمي وعربي', desc: 'اختر اهتماماتك أو بلدك للعثور على محادثات ممتعة.' },
    ],
    steps: [
      { title: 'اختر الفيديو أو النص', desc: 'ابدأ مكالمة مرئية أو دردشة نصية مجهولة.' },
      { title: 'حدد الاهتمامات', desc: 'أضف هواياتك أو فعّل خيار MatchBlur.' },
      { title: 'تحدث أو تخطّ فوراً', desc: 'انتقل لشخص جديد بنقرة واحدة.' },
    ],
    faqs: [
      { q: 'هل المنصة مجانية بالكامل؟', a: 'نعم، جميع الميزات مجانية 100% بدون عملات أو اشتراكات.' },
      { q: 'هل أحتاج لتحميل تطبيق؟', a: 'لا، تعمل مباشرة عبر متصفح الهاتف أو الكمبيوتر.' },
    ],
    relatedPaths: ['/ur', '/ml', '/hi', '/talk-to-strangers-free', '/anonymous-video-chat-no-signup', '/mobile-video-chat'],
  },
};

export interface SimpleSeoMeta {
  title: string;
  description: string;
  keywords?: string[];
  lang?: string;
  dir?: 'ltr' | 'rtl';
  ogType?: 'website' | 'article';
  faqs?: SeoFaq[];
}

export const BLOG_SEO: Record<string, SimpleSeoMeta> = {
  '/blog/omeagle-free-random-video-chat': {
    title: 'Omeagle: Free Random Video & Text Chat Guide (2026)',
    description: 'Discover how Omeagle connects you with strangers worldwide through free WebRTC video and text chat, MatchBlur privacy, and interest filters. No sign up.',
    ogType: 'article',
    keywords: ['omeagle guide', 'free random video chat', 'webrtc video chat'],
  },
  '/blog/best-omegle-alternatives': {
    title: 'Top 10 Omegle Alternatives in 2026 — Free Video Chat Apps',
    description: 'Omegle shut down in 2023. Compare the best free alternatives for random video chat with strangers by login requirements, filters, and privacy.',
    ogType: 'article',
    keywords: ['best omegle alternatives', 'omegle replacement 2026'],
  },
  '/blog/safe-video-chat-guide': {
    title: 'How to Video Chat with Strangers Safely — 10 Tips for 2026',
    description: 'Stay safe while talking to strangers online. Learn 10 practical rules for anonymous video chat, MatchBlur privacy, and handling bad actors.',
    ogType: 'article',
    keywords: ['safe video chat guide', 'stranger chat safety tips'],
  },
  '/blog/ometv-alternative': {
    title: 'Best Omegle Alternative With No Sign Up (OmeTV vs Omeagle)',
    description: 'Compare OmeTV and Omeagle side by side: login rules, country and interest filters, mobile browser support, and MatchBlur privacy controls.',
    ogType: 'article',
    keywords: ['ometv alternative', 'ometv vs omeagle'],
  },
  '/blog/no-signup-video-chat': {
    title: 'No Sign Up Video Chat Sites That Actually Work in 2026',
    description: 'Many chat sites lock filters behind sign-up walls. Explore browser-based random video chat options that work immediately with no account.',
    ogType: 'article',
    keywords: ['no signup video chat', 'video chat without login'],
  },
  '/blog/text-chat-with-strangers': {
    title: 'Text Chat with Strangers — Free Anonymous Text Chat Guide',
    description: 'Not ready for camera? Learn how anonymous 1-on-1 text chat with strangers works with instant matching, typing indicators, and zero registration.',
    ogType: 'article',
    keywords: ['text chat with strangers', 'anonymous text chat'],
  },
  '/blog/is-omegle-still-available': {
    title: 'Is Omegle Still Available in 2026? Shutdown History & Alternatives',
    description: 'Is Omegle still working or permanently shut down? Read what happened to Omegle and which free browser alternatives work today.',
    ogType: 'article',
    keywords: ['is omegle still available', 'omegle shutdown'],
  },
  '/blog/what-replaced-omegle': {
    title: 'What Replaced Omegle? Top Stranger Video Chat Sites in 2026',
    description: 'Wondering what replaced Omegle? Review the top free random video chat platforms with browser WebRTC video and no registration.',
    ogType: 'article',
    keywords: ['what replaced omegle', 'sites like omegle'],
  },
  '/blog/is-random-video-chat-safe': {
    title: 'Is Random Video Chat Safe? Privacy & Safety Guide 2026',
    description: 'Learn the real privacy trade-offs of peer-to-peer WebRTC video chat, how MatchBlur protects your screen, and how to stay safe online.',
    ogType: 'article',
    keywords: ['is random video chat safe', 'webrtc privacy'],
  },
  '/blog/how-to-talk-to-strangers-online': {
    title: 'How to Talk to Strangers Online Without Awkwardness (15 Icebreakers)',
    description: '15 natural conversation starters and tips for better 1-on-1 video and text chats with new people around the world.',
    ogType: 'article',
    keywords: ['conversation starters strangers', 'icebreakers video chat'],
  },
  '/blog/best-video-chat-sites-for-india': {
    title: 'Best Free Random Video Chat Sites for India in 2026',
    description: 'Connect with strangers in Delhi, Mumbai, Bangalore, and regional language hubs free in your browser without coin traps or mandatory apps.',
    ogType: 'article',
    keywords: ['india random video chat', 'omegle alternative india'],
  },
  '/blog/anonymous-video-chat-guide': {
    title: 'Anonymous Video Chat Guide 2026 — Privacy-First Cam Chat',
    description: 'Practical tips for protecting your identity on random cam chat sites, including camera framing, MatchBlur, and browser privacy settings.',
    ogType: 'article',
    keywords: ['anonymous video chat guide', 'private cam chat'],
  },
  '/blog/how-to-meet-people-online-safely': {
    title: 'How to Meet New People Online Safely — Free Chat Blueprint',
    description: 'Follow this step-by-step safety checklist to meet friendly strangers worldwide via interest-based video and text chat.',
    ogType: 'article',
    keywords: ['meet people online safely', 'make friends online'],
  },
  '/blog/10-free-random-video-chat-websites': {
    title: '10 Free Random Video Chat Websites Without Registration',
    description: 'Overview of free random video chat sites in 2026 that let you start webcam or text chat directly in your browser.',
    ogType: 'article',
    keywords: ['free random video chat websites', 'webcam chat no login'],
  },
  '/blog/chat-with-strangers-free': {
    title: 'Chat With Strangers for Free — 1-on-1 Video & Text Matching',
    description: 'Talk to random people globally for free. Instant 1-on-1 browser matching with zero subscriptions or coin requirements.',
    ogType: 'article',
    keywords: ['chat with strangers free', 'free stranger chat'],
  },
  '/blog/anjaan-logo-se-video-call-baat-kaise-kare': {
    title: 'Video Baat Karo Anjaan Se — Free Stranger Video Call India (2026)',
    description: 'Anjaan logo se video call baat kare bina registration. Free random video chat in Hindi and Omegle alternative on Omeagle.',
    ogType: 'article',
    keywords: ['anjaan logo se video call', 'hindi random video chat'],
  },
  '/blog/bina-registration-online-text-chat': {
    title: 'Bina Registration Online Text Chat Kare — Anonymous Stranger Chat',
    description: 'Start free anonymous text chat with strangers online in India. Bina registration, no phone number, directly in your browser.',
    ogType: 'article',
    keywords: ['bina registration text chat', 'anonymous chat india'],
  },
  '/blog/online-dost-kaise-banaye-videshi-friends': {
    title: 'Online Dost Kaise Banaye — Videshi Dosto Se Baat Kare Free',
    description: 'Videshi dosto se baat kare online bina registration. Practical tips for making global friends on Omeagle.',
    ogType: 'article',
    keywords: ['online dost kaise banaye', 'videshi friends video chat'],
  },
  '/blog/live-webcam-chat-strangers-free': {
    title: 'Live Webcam Chat with Strangers Free — Real-Time Discovery (2026)',
    description: 'Experience free live webcam chat with strangers online. Fast peer-to-peer WebRTC streaming right in your browser.',
    ogType: 'article',
    keywords: ['live webcam chat strangers free', 'browser cam chat'],
  },
};

export const STATIC_PAGE_SEO: Record<string, SimpleSeoMeta> = {
  '/': {
    title: 'Omeagle – Talk to Strangers Free | Random Video Chat',
    description: 'Meet new people worldwide on Omeagle. Free random video and text chat with strangers in your browser — no sign-up, no app, encrypted WebRTC & privacy tools.',
    keywords: ['omeagle', 'omeagle online', 'omegle alternative', 'omegle web', 'talk to strangers free', 'random video chat', 'anonymous video chat', 'no signup video chat'],
  },
  '/about': {
    title: 'About Omeagle – Free Browser Video Chat Platform',
    description: 'Learn how Omeagle connects people worldwide through free, no-signup 1-on-1 WebRTC video and text chat with privacy-first MatchBlur controls.',
    keywords: ['about omeagle', 'omeagle platform', 'free video chat no login'],
  },
  '/safety': {
    title: 'Safety Center – Stay Safe on Omeagle Video Chat',
    description: 'Learn how to stay safe while chatting with strangers on Omeagle. Explore MatchBlur privacy, WebRTC encryption, reporting tools, and 18+ safety tips.',
    keywords: ['omeagle safety', 'random video chat safety tips', 'is omeagle safe', 'stay safe talking to strangers'],
  },
  '/community-guidelines': {
    title: 'Community Guidelines – Omeagle Rules & Conduct',
    description: 'Read Omeagle’s 18+ Community Guidelines covering respectful behavior, zero explicit content, anti-harassment rules, spam prevention, and reporting.',
    keywords: ['omeagle community guidelines', 'omeagle rules', 'video chat moderation policy'],
  },
  '/blog': {
    title: 'Blog & Guides – Video Chat Tips & Alternatives | Omeagle',
    description: 'Read Omeagle guides on safe random video chat, the best Omegle alternatives, privacy tips, conversation icebreakers, and regional chat hubs.',
    keywords: ['omeagle blog', 'video chat guides', 'omegle alternatives guide', 'stranger chat tips'],
  },
  '/contact': {
    title: 'Contact Support – Report Issues & Feedback | Omeagle',
    description: 'Get in touch with Omeagle support to report bugs, share safety concerns, request features, or ask general questions.',
    keywords: ['contact omeagle', 'omeagle support', 'report issue omeagle'],
  },
  '/privacy': {
    title: 'Privacy Policy – Zero-Database Video Chat | Omeagle',
    description: 'Read Omeagle’s Privacy Policy. Zero account database, temporary in-memory signaling, peer-to-peer WebRTC media, and local-only browser preferences.',
    keywords: ['omeagle privacy policy', 'zero log video chat', 'anonymous video chat privacy'],
  },
  '/terms': {
    title: 'Terms of Service – 18+ Usage Policy | Omeagle',
    description: 'Review Omeagle’s Terms of Service including 18+ eligibility, acceptable conduct, WebRTC disclaimer, and content rules for random video and text chat.',
    keywords: ['omeagle terms of service', 'omeagle 18+ policy'],
  },
  '/lounge': {
    title: 'Live Lounge – Browse Real People Online | Omeagle',
    description: 'Browse real opt-in people currently online in the Omeagle Lounge and send direct 1-on-1 video or text chat invites with zero sign-up.',
    keywords: ['omeagle lounge', 'direct video chat invite', 'online people video chat'],
  },
  '/discover': {
    title: 'Discover Interests – Find Topic Chat Rooms | Omeagle',
    description: 'Explore live interest topics like gaming, anime, music, coding, cricket, and travel on Omeagle Discover to match with like-minded strangers.',
    keywords: ['discover video chat topics', 'interest based video chat', 'omeagle discover'],
  },
  '/history': {
    title: 'Match History – Local Recent Connections | Omeagle',
    description: 'View your recent Omeagle video and text chat connections stored privately on your own device with no account required.',
    keywords: ['omeagle match history'],
  },
  '/friends': {
    title: 'Friends – Saved Local Connections | Omeagle',
    description: 'Manage your saved Omeagle connections locally on your device and send direct invites whenever friends are online.',
    keywords: ['omeagle friends list'],
  },
};

export function normalizePathname(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '');
  return clean === '' ? '/' : clean.toLowerCase();
}

export function resolveSeoPageBySlug(rawSlug?: string, rawLang?: string): SeoRoutePage {
  const slug = (rawSlug || '').toLowerCase().replace(/^\/+|\/+$/g, '');
  const lang = (rawLang || '').toLowerCase().replace(/^\/+|\/+$/g, '');

  if (lang && SEO_PAGES[lang]) return SEO_PAGES[lang];
  if (slug && SEO_PAGES[slug]) return SEO_PAGES[slug];

  // Flexible alias mapping for comparison links
  const aliasMap: Record<string, string> = {
    'compare/ometv-vs-omeagle': 'ometv-alternative',
    'ometv-vs-omeagle': 'ometv-alternative',
    'compare/emerald-chat-vs-omeagle': 'emerald-chat-alternative',
    'emerald-chat-vs-omeagle': 'emerald-chat-alternative',
    'compare/monkey-app-vs-omeagle': 'monkey-app-alternative',
    'monkey-app-vs-omeagle': 'monkey-app-alternative',
    'compare/joingy-vs-omeagle': 'joingy-alternative',
    'compare/chatroulette-vs-omeagle': 'chatroulette-alternative',
    'random-video-chat-delhi-ncr': 'random-video-chat-delhi',
    'chat-india': 'chat/india',
    'india': 'chat/india',
  };
  if (slug && aliasMap[slug] && SEO_PAGES[aliasMap[slug]]) {
    return SEO_PAGES[aliasMap[slug]];
  }

  // Fallback for any other programmatic slug (e.g. /random-video-chat-lahore, /tag/anime)
  const label = slug
    .replace(/^(chat|compare|tag)\//, '')
    .replace(/^random-video-chat-/, '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim() || 'Omegle Alternative';

  return {
    slug: slug || 'omegle-alternative-no-login',
    path: `/${slug || 'omegle-alternative-no-login'}`,
    category: 'feature',
    title: `${label} – Free Random Video Chat | Omeagle`,
    metaDesc: `Try ${label} free on Omeagle. Instant 1-on-1 encrypted WebRTC video and text chat with zero signup, MatchBlur privacy, and free filters.`,
    keywords: [label.toLowerCase(), `${label.toLowerCase()} video chat`, 'omegle alternative', 'free random video chat'],
    h1: `${label} — Free Random Video Chat`,
    heroSub: `Connect 1-on-1 with real strangers for ${label.toLowerCase()} directly in your browser. Zero registration, MatchBlur privacy, and instant skip.`,
    summaryText: `Omeagle provides free, browser-based 1-on-1 WebRTC video and text chat for ${label.toLowerCase()} with no account required.`,
    kicker: '100% Free · No Login · Browser WebRTC',
    targetKeyword: label,
    lang: 'en',
    dir: 'ltr',
    features: [
      { iconKey: 'video', title: 'Direct WebRTC Video', desc: `Smooth 1-on-1 video chat tailored for ${label.toLowerCase()}.` },
      { iconKey: 'lock', title: 'Zero Sign-Up Needed', desc: 'Start immediately without accounts, phone numbers, or emails.' },
      { iconKey: 'eye', title: 'MatchBlur Privacy Shield', desc: 'Keep incoming video blurred until you tap to reveal.' },
      { iconKey: 'globe', title: 'Global & Regional Filters', desc: 'Match by country, gender preference, or up to 10 interest tags.' },
    ],
    steps: DEFAULT_STEPS,
    faqs: [
      { q: `Is ${label} free on Omeagle?`, a: `Yes. ${label} is completely free on Omeagle with no coins or subscriptions.` },
      { q: `Do I need to create an account for ${label}?`, a: 'No account or app download is needed — open Omeagle directly in any modern browser.' },
    ],
    relatedPaths: [...CORE_ALTERNATIVE_RELATED.slice(0, 3), ...CORE_FEATURE_RELATED.slice(0, 3)],
  };
}

export function getSeoMetaForPath(pathname: string): SimpleSeoMeta {
  const clean = normalizePathname(pathname);
  if (STATIC_PAGE_SEO[clean]) return STATIC_PAGE_SEO[clean];
  if (BLOG_SEO[clean]) return BLOG_SEO[clean];

  const stripped = clean.replace(/^\//, '');
  if (SEO_PAGES[stripped]) {
    const p = SEO_PAGES[stripped];
    return {
      title: p.title,
      description: p.metaDesc,
      keywords: p.keywords,
      lang: p.lang,
      dir: p.dir,
      faqs: p.faqs,
    };
  }

  // Handle nested /:lang/:slug language subpages
  const segments = stripped.split('/');
  const firstSeg = segments[0];
  if (SEO_PAGES[firstSeg] && SEO_PAGES[firstSeg].category === 'language') {
    const p = SEO_PAGES[firstSeg];
    return {
      title: p.title,
      description: p.metaDesc,
      keywords: p.keywords,
      lang: p.lang,
      dir: p.dir,
      faqs: p.faqs,
    };
  }

  // Handle /compare/*, /tag/*, and secondary city/keyword slugs
  if (stripped && !stripped.startsWith('blog/')) {
    const resolved = resolveSeoPageBySlug(stripped);
    return {
      title: resolved.title,
      description: resolved.metaDesc,
      keywords: resolved.keywords,
      lang: resolved.lang,
      dir: resolved.dir,
      faqs: resolved.faqs,
    };
  }

  return STATIC_PAGE_SEO['/'];
}
