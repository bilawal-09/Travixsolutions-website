export type ChatbotLanguage = 'en' | 'ur';

export type ChatbotOptionId =
  | 'services'
  | 'web'
  | 'mobile'
  | 'graphic'
  | 'ecommerce'
  | 'pricing'
  | 'start'
  | 'contact';

export interface ChatbotOption {
  id: ChatbotOptionId;
  label: Record<ChatbotLanguage, string>;
  answer: Record<ChatbotLanguage, string>;
  highlights: Record<ChatbotLanguage, string[]>;
  followUps?: ChatbotOptionId[];
  emphasizeContact?: boolean;
}

export const CHAT_WHATSAPP_URL = 'https://wa.me/923426434356';
export const CHAT_EMAIL_ADDRESS = 'travixsolutions@gmail.com';
export const CHAT_EMAIL_URL = 'mailto:travixsolutions@gmail.com';
export const CHAT_PHONE_PRIMARY = '+923426434356';

export const CHATBOT_COPY: Record<
  ChatbotLanguage,
  {
    headerTitle: string;
    headerSubtitle: string;
    welcomeMessage: string;
    menuPrompt: string;
    backToMenu: string;
    whatsappButton: string;
    emailButton: string;
    relatedHeading: string;
    resetLabel: string;
    closeLabel: string;
    openLabel: string;
    footerStatus: string;
    locationLine: string;
  }
> = {
  en: {
    headerTitle: 'Travix Solutions',
    headerSubtitle: 'Instant Support',
    welcomeMessage: 'Hello! Welcome to Travix Solutions. How can I help you?',
    menuPrompt: 'Choose an option below to get started:',
    backToMenu: 'Back to Main Menu',
    whatsappButton: 'WhatsApp',
    emailButton: 'Email Us',
    relatedHeading: 'Explore more options:',
    resetLabel: 'Reset chat',
    closeLabel: 'Close chat window',
    openLabel: 'Open chat window',
    footerStatus: 'Instant replies',
    locationLine: 'Lahore, Pakistan · Remote Agency',
  },
  ur: {
    headerTitle: 'Travix Solutions',
    headerSubtitle: 'فوری معاونت',
    welcomeMessage: 'السلام علیکم! Travix Solutions میں خوش آمدید۔ میں آپ کی کیا مدد کر سکتا ہوں؟',
    menuPrompt: 'شروع کرنے کے لیے نیچے دیے گئے کسی آپشن کا انتخاب کریں:',
    backToMenu: 'مین مینو پر واپس جائیں',
    whatsappButton: 'واٹس ایپ',
    emailButton: 'ای میل کریں',
    relatedHeading: 'مزید آپشنز دیکھیں:',
    resetLabel: 'چیٹ دوبارہ شروع کریں',
    closeLabel: 'چیٹ ونڈو بند کریں',
    openLabel: 'چیٹ ونڈو کھولیں',
    footerStatus: 'فوری جوابات',
    locationLine: 'لاہور، پاکستان · ریموٹ ایجنسی',
  },
};

export const CHATBOT_OPTIONS: ChatbotOption[] = [
  {
    id: 'services',
    label: {
      en: 'Our Services',
      ur: 'ہماری سروسز',
    },
    answer: {
      en: 'Travix Solutions provides complete digital solutions for businesses, startups, entrepreneurs, and individuals worldwide. Choose any specific service below for full details.',
      ur: 'Travix Solutions دنیا بھر کے کاروباروں، اسٹارٹ اپس، اور افراد کو مکمل ڈیجیٹل سلوشنز فراہم کرتا ہے۔ مکمل تفصیلات کے لیے نیچے کسی بھی سروس کا انتخاب کریں۔',
    },
    highlights: {
      en: [
        'Website Development & Maintenance',
        'Mobile App Development (Android & iOS)',
        'Graphic Designing & UI/UX Design',
        'E-commerce Solutions & Online Stores',
        'AI Automation & Smart Workflows',
        'Digital Marketing, SEO & Content Writing',
      ],
      ur: [
        'ویب سائٹ ڈیولپمنٹ اور مینٹیننس',
        'موبائل ایپ ڈیولپمنٹ (اینڈرائیڈ اور آئی او ایس)',
        'گرافک ڈیزائننگ اور UI/UX ڈیزائن',
        'ای کامرس سلوشنز اور آن لائن اسٹورز',
        'AI آٹومیشن اور اسمارٹ ورک فلو',
        'ڈیجیٹل مارکیٹنگ، SEO اور کنٹینٹ رائٹنگ',
      ],
    },
    followUps: ['web', 'mobile', 'graphic', 'ecommerce'],
  },
  {
    id: 'web',
    label: {
      en: 'Website Development',
      ur: 'ویب سائٹ ڈیولپمنٹ',
    },
    answer: {
      en: 'We build fast, mobile-responsive, SEO-ready websites tailored to your brand and business goals — from clean landing pages to custom full-stack web applications.',
      ur: 'ہم آپ کے برانڈ اور کاروباری اہداف کے مطابق تیز رفتار، موبائل فرینڈلی اور SEO کے لیے تیار ویب سائٹس بناتے ہیں — لینڈنگ پیجز سے لے کر کسٹم ویب ایپلیکیشنز تک۔',
    },
    highlights: {
      en: [
        'Business & agency websites',
        'Custom web applications & admin dashboards',
        'High-converting landing pages',
        'Ongoing maintenance, speed & security updates',
      ],
      ur: [
        'بزنس اور ایجنسی ویب سائٹس',
        'کسٹم ویب ایپلیکیشنز اور ایڈمن ڈیش بورڈز',
        'ہائی کنورژن لینڈنگ پیجز',
        'مسلسل مینٹیننس، اسپیڈ اور سیکیورٹی اپ ڈیٹس',
      ],
    },
    followUps: ['pricing', 'start'],
  },
  {
    id: 'mobile',
    label: {
      en: 'Mobile App Development',
      ur: 'موبائل ایپ ڈیولپمنٹ',
    },
    answer: {
      en: 'We design and develop smooth, scalable mobile applications for Android and iOS using modern cross-platform technologies so your app performs reliably on every device.',
      ur: 'ہم اینڈرائیڈ اور آئی او ایس کے لیے جدید کراس پلیٹ فارم ٹیکنالوجی کے ساتھ تیز، خوبصورت اور قابل اعتماد موبائل ایپلیکیشنز تیار کرتے ہیں۔',
    },
    highlights: {
      en: [
        'Android & iOS mobile apps',
        'Cross-platform apps with Flutter & React Native',
        'Custom business & customer booking apps',
        'UI prototyping, backend integration & store launch support',
      ],
      ur: [
        'اینڈرائیڈ اور آئی او ایس موبائل ایپس',
        'Flutter اور React Native کراس پلیٹ فارم ایپس',
        'کسٹم بزنس اور بکنگ ایپلیکیشنز',
        'پروٹوٹائپنگ، بیک اینڈ انٹیگریشن اور لانچ سپورٹ',
      ],
    },
    followUps: ['pricing', 'start'],
  },
  {
    id: 'graphic',
    label: {
      en: 'Graphic Designing',
      ur: 'گرافک ڈیزائننگ',
    },
    answer: {
      en: 'Our creative team designs memorable brand visuals and clean interfaces that help your business stand out across websites, mobile apps, and social media.',
      ur: 'ہماری تخلیقی ٹیم منفرد برانڈ ڈیزائنز اور خوبصورت انٹرفیس تیار کرتی ہے جو آپ کے کاروبار کو ویب سائٹس، ایپس اور سوشل میڈیا پر نمایاں بناتے ہیں۔',
    },
    highlights: {
      en: [
        'Logo design & complete brand identity',
        'Social media posts, banners & ad creatives',
        'Website & mobile app UI/UX design in Figma',
        'Business cards, flyers & presentation decks',
      ],
      ur: [
        'لوگو ڈیزائن اور مکمل برانڈ آئیڈینٹٹی',
        'سوشل میڈیا پوسٹس، بینرز اور ایڈ کریٹیوز',
        'Figma میں ویب سائٹ اور موبائل ایپ UI/UX ڈیزائن',
        'بزنس کارڈز، فلائرز اور پریزنٹیشن ڈیزائن',
      ],
    },
    followUps: ['pricing', 'start'],
  },
  {
    id: 'ecommerce',
    label: {
      en: 'E-commerce Solutions',
      ur: 'ای کامرس سلوشنز',
    },
    answer: {
      en: 'Launch or scale your online store with secure checkout flows, easy product management, fast mobile shopping, and clean order tracking designed to maximize sales.',
      ur: 'اپنا آن لائن اسٹور محفوظ چیک آؤٹ، آسان پراڈکٹ مینجمنٹ، تیز موبائل شاپنگ اور آرڈر ٹریکنگ کے ساتھ لانچ کریں یا اسے آگے بڑھائیں۔',
    },
    highlights: {
      en: [
        'Custom e-commerce stores & Shopify/WooCommerce setups',
        'Shopping cart, payment & Cash-on-Delivery integration',
        'Inventory, product & order management dashboards',
        'Mobile-optimized checkout & SEO product structure',
      ],
      ur: [
        'کسٹم ای کامرس اسٹورز اور Shopify/WooCommerce سیٹ اپ',
        'شاپنگ کارٹ، آن لائن پیمنٹ اور کیش آن ڈیلیوری',
        'پراڈکٹ اور آرڈر مینجمنٹ ڈیش بورڈز',
        'موبائل فرینڈلی چیک آؤٹ اور SEO اسٹرکچر',
      ],
    },
    followUps: ['pricing', 'start'],
  },
  {
    id: 'pricing',
    label: {
      en: 'Pricing & Packages',
      ur: 'پرائسنگ اور پیکجز',
    },
    answer: {
      en: 'Every project is custom-quoted based on scope, features, design complexity, and timeline — so you only pay for what your business actually needs. Message us on WhatsApp or email for a free tailored quote.',
      ur: 'ہر پروجیکٹ کی قیمت اس کے فیچرز، ڈیزائن اور ٹائم لائن کے مطابق طے کی جاتی ہے تاکہ آپ صرف اسی چیز کی ادائیگی کریں جس کی آپ کو ضرورت ہے۔ مفت کوٹیشن کے لیے واٹس ایپ یا ای میل پر رابطہ کریں۔',
    },
    highlights: {
      en: [
        'Starter — Landing pages, logos & quick fixes',
        'Business — Multi-page websites, UI/UX & SEO basics',
        'Custom / Growth — Web apps, mobile apps & e-commerce stores',
        'Transparent milestone-based payment structure',
      ],
      ur: [
        'اسٹارٹر — لینڈنگ پیجز، لوگو اور بنیادی ڈیزائن',
        'بزنس — ملٹی پیج ویب سائٹس، UI/UX اور SEO',
        'کسٹم / گروتھ — ویب ایپس، موبائل ایپس اور ای کامرس اسٹورز',
        'واضح اور مرحلہ وار ادائیگی کا نظام',
      ],
    },
    followUps: ['start', 'contact'],
    emphasizeContact: true,
  },
  {
    id: 'start',
    label: {
      en: 'How to Start a Project?',
      ur: 'پروجیکٹ کیسے شروع کریں؟',
    },
    answer: {
      en: 'Getting started with Travix Solutions is quick and straightforward. Just share your idea and we will guide you step by step from concept to launch.',
      ur: 'Travix Solutions کے ساتھ پروجیکٹ شروع کرنا بہت آسان ہے۔ بس اپنا آئیڈیا شیئر کریں اور ہم آپ کو شروع سے لانچ تک ہر قدم پر رہنمائی کریں گے۔',
    },
    highlights: {
      en: [
        '1. Send your idea via WhatsApp, Email, or our Quote page',
        '2. Receive a free consultation, timeline & custom proposal',
        '3. Approve design mockups and track development milestones',
        '4. Test, launch live & receive ongoing support',
      ],
      ur: [
        '1۔ واٹس ایپ، ای میل یا کوٹ پیج پر اپنا آئیڈیا بھیجیں',
        '2۔ مفت مشاورت، ٹائم لائن اور کسٹم پروپوزل حاصل کریں',
        '3۔ ڈیزائن منظور کریں اور ڈیولپمنٹ مراحل دیکھیں',
        '4۔ ٹیسٹنگ، لائیو لانچ اور مکمل بعد از لانچ سپورٹ',
      ],
    },
    followUps: ['contact', 'pricing'],
    emphasizeContact: true,
  },
  {
    id: 'contact',
    label: {
      en: 'Contact Us',
      ur: 'ہم سے رابطہ کریں',
    },
    answer: {
      en: 'Our team is available for 24-hour customer support worldwide. Reach us directly on WhatsApp or by email anytime — we reply promptly.',
      ur: 'ہماری ٹیم دنیا بھر میں 24 گھنٹے کسٹمر سپورٹ کے لیے دستیاب ہے۔ کسی بھی وقت واٹس ایپ یا ای میل کے ذریعے براہ راست رابطہ کریں۔',
    },
    highlights: {
      en: [
        'WhatsApp: +923426434356',
        'Email: travixsolutions@gmail.com',
        'Location: Lahore, Pakistan (Remote International Agency)',
        'Support: 24 Hours Customer Support',
      ],
      ur: [
        'واٹس ایپ: +923426434356',
        'ای میل: travixsolutions@gmail.com',
        'مقام: لاہور، پاکستان (ریموٹ انٹرنیشنل ایجنسی)',
        'سپورٹ: 24 گھنٹے کسٹمر سپورٹ',
      ],
    },
    emphasizeContact: true,
  },
];

export function getChatbotOptionById(id: ChatbotOptionId): ChatbotOption | undefined {
  return CHATBOT_OPTIONS.find((option) => option.id === id);
}

export function getFollowUpOptions(option: ChatbotOption): ChatbotOption[] {
  if (!option.followUps || option.followUps.length === 0) return [];
  return option.followUps
    .map((id) => getChatbotOptionById(id))
    .filter((item): item is ChatbotOption => Boolean(item));
}
