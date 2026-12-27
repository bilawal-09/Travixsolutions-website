import {
  PROJECT_CATEGORIES,
  type BlogPost,
  type PortfolioCategory,
  type PortfolioProject,
  type ServiceItem,
  type SiteConfig,
} from '../types/site';

export const HERO_IMAGE = '/src/assets/images/hero_abstract_core_1797686458757.jpg';
export const ABOUT_IMAGE = '/src/assets/images/about_studio_workspace_1797686459614.jpg';

export const TECHNOLOGIES = [
  'React',
  'Next.js',
  'Node.js',
  'Python',
  'Flutter',
  'WordPress',
  'Figma',
  'OpenAI',
];

export const BUDGET_OPTIONS = [
  'Under $2,000',
  '$2,000 – $5,000',
  '$5,000 – $15,000',
  '$15,000 – $35,000',
  '$35,000+',
  'Not sure yet — advise me',
];

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All',
  ...PROJECT_CATEGORIES,
];

export const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Discovery',
    subtitle: 'Understand requirements',
    description:
      'We listen carefully to your business goals, target audience, workflows, and constraints so every technical choice solves a real need.',
    deliverables: ['Requirement brief', 'Scope checklist', 'Initial roadmap'],
  },
  {
    index: '02',
    title: 'Planning',
    subtitle: 'Develop the strategy',
    description:
      'We map architecture, milestones, timelines, content structure, and integration points into a transparent delivery plan before writing code.',
    deliverables: ['Technical architecture', 'Milestone timeline', 'Success criteria'],
  },
  {
    index: '03',
    title: 'Design',
    subtitle: 'Create the experience',
    description:
      'Wireframes, interactive prototypes, and refined visual systems bring your product to life for review and iteration before development starts.',
    deliverables: ['Wireframes', 'Design system', 'Interactive Figma prototype'],
  },
  {
    index: '04',
    title: 'Development',
    subtitle: 'Build the solution',
    description:
      'Clean, modular code built with modern frameworks, secure API integrations, responsive layouts, and maintainable architecture.',
    deliverables: ['Frontend & backend builds', 'API integrations', 'Staging preview'],
  },
  {
    index: '05',
    title: 'Testing',
    subtitle: 'Ensure quality & speed',
    description:
      'Cross-device checks, accessibility passes, form validation tests, security hardening, and performance tuning prior to release.',
    deliverables: ['QA test pass', 'Performance audit', 'Device verification'],
  },
  {
    index: '06',
    title: 'Launch',
    subtitle: 'Deliver & support',
    description:
      'Production deployment, handover documentation, analytics setup, and ongoing technical support so your digital product continues to improve.',
    deliverables: ['Live deployment', 'Documentation', 'Post-launch support'],
  },
];

export const WHY_CHOOSE_US = [
  {
    title: 'Experienced Team',
    description:
      'Specialists across engineering, product design, AI automation, content, and growth working together under one roof.',
    iconName: 'Users' as const,
  },
  {
    title: 'Innovative Solutions',
    description:
      'Practical application of modern web stacks, cloud tooling, and AI workflows designed around lasting maintainability.',
    iconName: 'Sparkles' as const,
  },
  {
    title: 'Affordable Pricing',
    description:
      'Clear, milestone-based proposals matched to your actual scope and goals — without bloated agency overhead.',
    iconName: 'ShieldCheck' as const,
  },
  {
    title: 'Client-Focused Approach',
    description:
      'Direct communication, regular review checkpoints, and plain-language explanations at every stage of the project.',
    iconName: 'Compass' as const,
  },
  {
    title: 'On-Time Delivery',
    description:
      'Disciplined sprint planning and realistic schedules keep launches predictable and transparent from day one.',
    iconName: 'Clock' as const,
  },
  {
    title: 'Ongoing Technical Support',
    description:
      'Post-launch updates, monitoring, bug fixes, and feature enhancements available whenever your business grows.',
    iconName: 'Headphones' as const,
  },
];

export const SERVICES: ServiceItem[] = [
  {
    slug: 'web-development',
    index: '01',
    title: 'Web Development',
    shortDescription:
    'Custom website development, responsive business websites, e-commerce stores, and scalable web applications for businesses worldwide.',
    iconName: 'Code2',
    featured: true,
    subServices: [
      'Business websites',
      'E-commerce websites',
      'Custom web applications',
      'Landing pages',
      'Website maintenance',
    ],
    overview:
      'We engineer modern web platforms built for clarity, speed, and conversion — from bespoke marketing websites to multi-role business portals and online storefronts.',
    problemsSolved: [
      'Slow, outdated websites that lose visitor trust on mobile devices.',
      'Rigid templates that cannot support custom workflows or integrations.',
      'High bounce rates caused by confusing navigation and unclear calls to action.',
      'Unmaintained codebases vulnerable to downtime or security gaps.',
    ],
    features: [
      'Responsive React, Next.js, or WordPress architectures',
      'Secure backend APIs, forms, and database connections',
      'On-page SEO foundations and clean semantic HTML',
      'Accessible components tested across desktop and mobile',
      'Ongoing updates, backups, and performance maintenance',
    ],
    benefits: [
      'Stronger first impression that reflects the quality of your business.',
      'Faster loading pages designed for mobile-first visitors.',
      'Clean architecture that grows smoothly as new features are added.',
      'Reliable lead capture tied directly to your inbox or CRM.',
    ],
    approach: [
      { step: '01', title: 'Structure & Scope', detail: 'Define sitemap, core user flows, and technical stack.' },
      { step: '02', title: 'Interface Build', detail: 'Craft responsive layouts and interactive states with care.' },
      { step: '03', title: 'Integration & QA', detail: 'Wire APIs, validate forms, and optimize load speed.' },
      { step: '04', title: 'Launch & Care', detail: 'Deploy cleanly with monitoring and documentation.' },
    ],
    faqs: [
      {
        question: 'Can you rebuild my existing website without losing SEO visibility?',
        answer: 'Yes. We preserve key URLs or configure proper redirects, keep clean heading hierarchy, and transfer meta titles and descriptions during launch.',
      },
      {
        question: 'Do you provide maintenance after the website goes live?',
        answer: 'Yes. We offer optional ongoing maintenance covering updates, minor content changes, performance checks, and bug fixes.',
      },
      {
        question: 'How long does a typical website take?',
        answer: 'Timelines depend on page count, custom functionality, and content readiness. We share an estimated schedule right after reviewing your project scope.',
      },
    ],
  },
  {
    slug: 'app-development',
    index: '02',
    title: 'App Development',
    shortDescription:
     'Professional Android and iOS app development, Flutter applications, and custom mobile solutions for startups and growing businesses.'
    subServices: [
      'Android applications',
      'iOS applications',
      'Cross-platform mobile apps',
      'Custom business applications',
    ],
    overview:
      'Turn product concepts into reliable mobile experiences. Whether launching an MVP on both app stores with Flutter or building a focused internal field app, we prioritize smooth interaction and resilient backends.',
    problemsSolved: [
      'Fragmented mobile experiences across iOS and Android devices.',
      'Manual field or team processes that slow down daily operations.',
      'High development cost from maintaining duplicate codebases.',
      'Poor retention caused by clunky onboarding or laggy screens.',
    ],
    features: [
      'Cross-platform Flutter builds for unified iOS & Android delivery',
      'Native platform polish for gestures, notifications, and navigation',
      'Cloud sync, user authentication, and real-time data APIs',
      'Offline-ready patterns where connectivity varies',
      'App Store and Google Play submission assistance',
    ],
    benefits: [
      'Reach customers directly on the devices they carry every day.',
      'Lower maintenance effort with clean, modular architecture.',
      'Clear roadmap from prototype through launch and updates.',
    ],
    approach: [
      { step: '01', title: 'Feature Prioritization', detail: 'Separate launch essentials from future roadmap items.' },
      { step: '02', title: 'Mobile Prototyping', detail: 'Validate touch targets, flows, and screen hierarchy.' },
      { step: '03', title: 'App & API Build', detail: 'Develop client screens alongside secure cloud APIs.' },
      { step: '04', title: 'Store Readiness', detail: 'Test on physical form factors and prepare store builds.' },
    ],
    faqs: [
      {
        question: 'Should I choose cross-platform or native development?',
        answer: 'For most startups and business apps, cross-platform development with Flutter delivers faster delivery and easier maintenance across both iOS and Android.',
      },
      {
        question: 'Can you connect the mobile app to my existing website backend?',
        answer: 'Yes. We can integrate with existing REST APIs or design a shared backend serving both your web platform and mobile app.',
      },
    ],
  },
  {
    slug: 'ai-automation',
    index: '03',
    title: 'AI Automation',
    shortDescription:
  'AI-powered business automation, intelligent workflows, API integrations, and custom solutions that reduce repetitive tasks.'
    iconName: 'Workflow',
    featured: true,
    subServices: [
      'Business process automation',
      'AI-powered workflows',
      'AI integrations',
      'Automated business solutions',
      'Productivity automation',
    ],
    overview:
      'We connect your tools with thoughtful AI pipelines — automating lead qualification, document handling, internal summaries, and routine coordination while keeping human review where it matters.',
    problemsSolved: [
      'Teams spending hours every week copying data between disconnected tools.',
      'Slow lead follow-up because inquiries sit unread in shared inboxes.',
      'Inconsistent formatting across proposals, reports, and internal notes.',
      'Scaling bottlenecks when operational volume outgrows manual capacity.',
    ],
    features: [
      'Workflow orchestration linking forms, email, CRM, and spreadsheets',
      'Custom LLM integrations for classification, drafting, and extraction',
      'Structured JSON validation and safe error-handling guardrails',
      'Human-in-the-loop approval checkpoints for critical actions',
      'Clear run documentation and handover training',
    ],
    benefits: [
      'Free up team hours for strategic and customer-facing work.',
      'Faster, more consistent response times for incoming requests.',
      'Reduced manual copy-paste errors across everyday processes.',
    ],
    approach: [
      { step: '01', title: 'Workflow Audit', detail: 'Identify high-friction repetitive tasks worth automating.' },
      { step: '02', title: 'Blueprint & Guardrails', detail: 'Design triggers, data schemas, and fallback paths.' },
      { step: '03', title: 'Build & Connect', detail: 'Implement secure server-side AI and API integrations.' },
      { step: '04', title: 'Test & Handover', detail: 'Verify edge cases and document how to adjust workflows.' },
    ],
    faqs: [
      {
        question: 'Will our API keys or customer data be exposed in the browser?',
        answer: 'No. AI integrations run exclusively through secure server-side endpoints with input validation and proper access controls.',
      },
      {
        question: 'Can we start with one small workflow before expanding?',
        answer: 'Absolutely. Starting with a single focused workflow lets your team verify reliability and real time savings before automating additional processes.',
      },
    ],
  },
  {
    slug: 'ai-chatbots',
    index: '04',
    title: 'AI Chatbots',
    shortDescription:
   'Custom AI chatbot development for websites, WhatsApp, customer support, and automated lead generation.'
    iconName: 'Bot',
    subServices: [
      'Website chatbots',
      'Customer support chatbots',
      'WhatsApp chatbots',
      'AI-powered conversational assistants',
      'Lead generation chatbots',
    ],
    overview:
      'Give visitors immediate, accurate answers grounded in your actual company knowledge base. Our assistants handle FAQs, guide service selection, support multilingual chats, and capture qualified project leads 24/7.',
    problemsSolved: [
      'Potential clients leaving when questions go unanswered outside business hours.',
      'Support teams answering the same basic questions repeatedly.',
      'Generic chatbots that hallucinate inaccurate pricing or promises.',
      'Missed inquiry details from unstructured contact conversations.',
    ],
    features: [
      'Knowledge-base grounding with strict fallback when unsure',
      'Natural multilingual conversations (including English & Urdu)',
      'Structured lead capture saved straight to your admin dashboard',
      'Website widget, customer support portal, or WhatsApp integration',
      'Editable welcome message, FAQs, and enable/disable controls',
    ],
    benefits: [
      'Instant first response for visitors across time zones.',
      'Cleaner, structured project briefs delivered directly to your team.',
      'Full control over chatbot tone, scope, and knowledge updates.',
    ],
    approach: [
      { step: '01', title: 'Knowledge Gathering', detail: 'Organize services, FAQs, process notes, and boundaries.' },
      { step: '02', title: 'Conversation Design', detail: 'Craft welcome copy, quick replies, and lead prompts.' },
      { step: '03', title: 'Secure API Build', detail: 'Implement grounded AI routing, validation, and rate limits.' },
      { step: '04', title: 'Admin Controls', detail: 'Provide dashboard tools to review chats and edit FAQs.' },
    ],
    faqs: [
      {
        question: 'Can the chatbot avoid making up prices or promises?',
        answer: 'Yes. We instruct the assistant to stay strictly within your knowledge base, explain clearly when information is unavailable, and direct visitors to your team.',
      },
      {
        question: 'Can we update what the chatbot knows without editing code?',
        answer: 'Yes. Our admin dashboard lets you toggle the chatbot on or off, update the welcome message, edit FAQs, and add company notes anytime.',
      },
    ],
  },
  {
    slug: 'ui-ux-design',
    index: '05',
    title: 'UI/UX Design',
    shortDescription:
      'Professional website and mobile app UI/UX design, Figma wireframes, interactive prototypes, and user experience optimization.'
    iconName: 'Layers',
    subServices: [
      'Website UI/UX design',
      'Mobile app interface design',
      'Wireframing',
      'Prototyping',
      'Figma designs',
      'User experience optimization',
    ],
    overview:
      'Every interaction should feel obvious and refined. We structure information clearly, establish cohesive typography and color systems, and deliver developer-ready Figma files before engineering begins.',
    problemsSolved: [
      'Cluttered screens that overwhelm first-time visitors.',
      'Inconsistent visual styles across pages and product features.',
      'Expensive rework during development due to missing wireframes.',
      'Low task completion rates on signup, checkout, or inquiry forms.',
    ],
    features: [
      'User flow mapping and low-fidelity wireframes',
      'Reusable component libraries and design tokens in Figma',
      'Interactive clickable prototypes for stakeholder feedback',
      'WCAG-minded contrast, typography scale, and responsive grids',
      'Smooth micro-interaction and motion guidelines',
    ],
    benefits: [
      'Faster engineering handoff with fewer visual ambiguities.',
      'Cohesive, trustworthy brand presence across every screen.',
      'Higher clarity for visitors evaluating your product or service.',
    ],
    approach: [
      { step: '01', title: 'Flow Mapping', detail: 'Clarify what visitors need to understand and do first.' },
      { step: '02', title: 'Wireframes', detail: 'Arrange layout hierarchy before adding visual styling.' },
      { step: '03', title: 'Visual System', detail: 'Craft typography, palette, spacing, and reusable components.' },
      { step: '04', title: 'Prototype Review', detail: 'Test flows and hand off clean developer specifications.' },
    ],
    faqs: [
      {
        question: 'Will I receive editable Figma source files?',
        answer: 'Yes. All UI/UX engagements include organized, clearly named Figma frames, components, and basic style tokens.',
      },
    ],
  },
  {
    slug: 'digital-marketing',
    index: '06',
    title: 'Digital Marketing',
    shortDescription:
     'Digital marketing strategies, social media management, paid advertising, and online brand growth for businesses.'
    iconName: 'Megaphone',
    subServices: [
      'Social media marketing',
      'Paid advertising',
      'Brand promotion',
      'Marketing strategy',
      'Social media management',
    ],
    overview:
      'Build visibility with the right audience through structured messaging, consistent channel management, and measurable campaign planning aligned with your business goals.',
    problemsSolved: [
      'Inconsistent posting and scattered brand voice across channels.',
      'Ad spend wasted on broad targeting without clear landing pages.',
      'Difficulty turning social impressions into real inquiries.',
      'Lack of structured campaign reporting and next-step planning.',
    ],
    features: [
      'Channel strategy and monthly content calendars',
      'Creative direction for social posts and campaign visuals',
      'Targeted paid search and social ad campaign setup',
      'Landing page alignment for stronger inquiry conversion',
      'Clear performance summaries focused on meaningful actions',
    ],
    benefits: [
      'Consistent presence where your customers spend time.',
      'Better alignment between ad messaging and landing pages.',
      'Informed adjustments based on real campaign response.',
    ],
    approach: [
      { step: '01', title: 'Audience Research', detail: 'Define ideal buyer segments and core value messages.' },
      { step: '02', title: 'Campaign Plan', detail: 'Select channels, formats, budget pacing, and creative angles.' },
      { step: '03', title: 'Execution', detail: 'Publish, manage targeting, and align destination pages.' },
      { step: '04', title: 'Review & Refine', detail: 'Evaluate results clearly and sharpen upcoming cycles.' },
    ],
    faqs: [
      {
        question: 'Do you manage both organic social media and paid ads?',
        answer: 'Yes. We can handle organic channel management, paid ad strategy, or combine both into one unified calendar.',
      },
    ],
  },
  {
    slug: 'seo-services',
    index: '07',
    title: 'SEO Services',
    shortDescription:
  'Professional SEO services including technical SEO, on-page optimization, keyword research, and organic search growth.'
    iconName: 'Search',
    subServices: [
      'On-page SEO',
      'Off-page SEO',
      'Technical SEO',
      'Keyword research',
      'Website optimization',
    ],
    overview:
      'Help customers find you organically by strengthening site architecture, page speed, structured data, search intent alignment, and authoritative content foundations.',
    problemsSolved: [
      'Pages failing to index cleanly or struggling with Core Web Vitals.',
      'Missing meta titles, weak heading hierarchy, or duplicate copy.',
      'Content targeting broad keywords that do not match buyer intent.',
      'Unstructured sites lacking Schema markup and clear internal links.',
    ],
    features: [
      'Technical crawl, sitemap, redirect, and speed audits',
      'Keyword mapping aligned with real service pages',
      'On-page title, meta description, heading, and alt-text tuning',
      'JSON-LD structured data for rich search context',
      'Ethical off-page visibility and local citation guidance',
    ],
    benefits: [
      'Cleaner, faster website experience for both search engines and people.',
      'Stronger organic visibility on high-intent service queries.',
      'Sustainable foundation that supports long-term content growth.',
    ],
    approach: [
      { step: '01', title: 'Technical Audit', detail: 'Review crawlability, mobile speed, and metadata hygiene.' },
      { step: '02', title: 'Keyword Strategy', detail: 'Prioritize search terms matching what you actually sell.' },
      { step: '03', title: 'Optimization', detail: 'Refine headings, internal links, copy, and structured data.' },
      { step: '04', title: 'Ongoing Tuning', detail: 'Monitor index coverage and refine content iteratively.' },
    ],
    faqs: [
      {
        question: 'Can you guarantee a #1 ranking on Google?',
        answer: 'No honest agency can guarantee specific rankings. We focus on solid technical hygiene, helpful content, and search best practices that build lasting visibility.',
      },
    ],
  },
  {
    slug: 'content-writing',
    index: '08',
    title: 'Content Writing',
    shortDescription:
   'SEO-friendly website content, blog writing, website copywriting, and technical content that connects with your audience.'
    iconName: 'PenTool',
    subServices: [
      'Website content',
      'Blog writing',
      'Technical writing',
      'Copywriting',
      'SEO content',
    ],
    overview:
      'Good software deserves clear words. We write human, jargon-free copy that explains complex technical offerings simply, builds credibility, and supports search visibility.',
    problemsSolved: [
      'Dense, buzzword-heavy pages that fail to explain what you do.',
      'Empty blogs or inconsistent publishing schedules.',
      'Product documentation that confuses new users or customers.',
      'Weak calls to action that leave visitors unsure what to do next.',
    ],
    features: [
      'Conversion-focused homepage and service page copywriting',
      'Structured SEO blog articles backed by clear topic outlines',
      'Technical product docs, guides, and knowledge-base articles',
      'Brand voice guidelines for consistent multi-channel writing',
      'Editorial review for clarity, readability, and accuracy',
    ],
    benefits: [
      'Visitors quickly understand your offer and feel confident reaching out.',
      'Consistent editorial quality across web, social, and support docs.',
      'Better synergy between copywriting, UX layout, and SEO strategy.',
    ],
    approach: [
      { step: '01', title: 'Voice & Audience', detail: 'Capture how your brand speaks and what readers care about.' },
      { step: '02', title: 'Structured Outline', detail: 'Organize headings, key proof points, and search focus.' },
      { step: '03', title: 'Draft & Refine', detail: 'Write crisp, plain-language copy tailored to the layout.' },
      { step: '04', title: 'Final Polish', detail: 'Check readability, accuracy, and metadata alignment.' },
    ],
    faqs: [
      {
        question: 'Can you write content alongside designing our new website?',
        answer: 'Yes. Writing copy and designing layouts together ensures headlines, cards, and buttons fit naturally with zero placeholder text.',
      },
    ],
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'sample-commerce-hub',
    title: 'Obsidian Analytics Workspace',
    category: 'Websites',
    shortDescription:
      'Sample custom web application showcasing multi-view dashboards, dark glass UI, and fast client filtering.',
    fullSummary:
      'An illustrative web platform concept built to demonstrate our engineering standard for modern SaaS and business portals: clean modular components, accessible forms, responsive charts, and crisp visual hierarchy.',
    deliverables: ['Responsive React Web App', 'Component System', 'API Layer'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    imageUrl: '/src/assets/images/portfolio_web_platform_1797686460212.jpg',
    isSample: true,
  },
  {
    id: 'sample-mobile-wallet',
    title: 'NovaPay Mobile Concept',
    category: 'Mobile Apps',
    shortDescription:
      'Sample cross-platform mobile banking experience designed for quick transfers, clarity, and biometric ease.',
    fullSummary:
      'A sample mobile product concept highlighting sleek dark-mode screen flow, clear card management hierarchy, and smooth gesture transitions tailored for iOS and Android users.',
    deliverables: ['Cross-Platform App Screens', 'Interactive Prototype', 'Design Spec'],
    stack: ['Flutter', 'Figma', 'REST API'],
    imageUrl: '/src/assets/images/portfolio_mobile_app_1797686461397.jpg',
    isSample: true,
  },
  {
    id: 'sample-ai-orchestrator',
    title: 'FlowGrid AI Operations',
    category: 'AI Solutions',
    shortDescription:
      'Sample automated workflow architecture connecting customer inquiries, routing rules, and AI drafting.',
    fullSummary:
      'An illustrative AI automation blueprint showing how incoming inquiries can be categorized, summarized, checked against company knowledge, and routed directly into team queues with human oversight.',
    deliverables: ['Workflow Architecture', 'Server-Side AI Pipeline', 'Admin Review Console'],
    stack: ['Node.js', 'Python', 'Gemini API', 'Firestore'],
    imageUrl: '/src/assets/images/portfolio_ai_automation_1797686460315.jpg',
    isSample: true,
  },
  {
    id: 'sample-design-system',
    title: 'Prism UI Design System',
    category: 'UI/UX Design',
    shortDescription:
      'Sample multi-layer Figma component library with spacing math, dark mode tokens, and interactive states.',
    fullSummary:
      'A sample UI/UX system demonstrating how disciplined typography scales, consistent radius rules, and reusable states speed up engineering handoff across web and mobile applications.',
    deliverables: ['Figma Token Library', 'Wireframe Kit', 'Interactive Flows'],
    stack: ['Figma', 'Tailwind CSS', 'Storybook Concepts'],
    imageUrl: '/src/assets/images/portfolio_ui_system_1797686460973.jpg',
    isSample: true,
  },
  {
    id: 'sample-growth-campaign',
    title: 'Pulse Launch Campaign',
    category: 'Digital Marketing',
    shortDescription:
      'Sample B2B product launch funnel combining SEO landing architecture, content calendar, and paid creative.',
    fullSummary:
      'An illustrative digital marketing framework connecting audience messaging, social channel calendars, search-optimized landing pages, and transparent inquiry tracking.',
    deliverables: ['Campaign Strategy', 'Landing Copywriting', 'Social Content Plan'],
    stack: ['SEO Architecture', 'Paid Social', 'Content Strategy'],
    visualVariant: 'marketing',
    isSample: true,
  },
  {
    id: 'sample-support-assistant',
    title: 'Bilingual Support Assistant',
    category: 'AI Solutions',
    shortDescription:
      'Sample English & Urdu website chatbot grounded in an editable FAQ knowledge base with structured lead capture.',
    fullSummary:
      'A live reference architecture for conversational support widgets featuring instant welcome quick replies, strict knowledge-base guardrails, multilingual responses, and admin-editable FAQs.',
    deliverables: ['Chat Widget UI', 'Knowledge Grounding', 'Lead Capture Flow'],
    stack: ['React', 'Express', 'Gemini API', 'Firestore'],
    visualVariant: 'chatbot',
    isSample: true,
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    id: 'sample-1',
    quote:
      'Clear communication from planning through launch. Our new website loads noticeably faster on phones and our team can actually update content without headaches.',
    author: 'Sample Client — Nadia Rahman',
    role: 'Operations Director, Placeholder Retail Group',
    label: 'Sample testimonial (replace with verified client feedback)',
  },
  {
    id: 'sample-2',
    quote:
      'The AI workflow and support assistant took repetitive inquiry triage off our inbox so we spend our time replying to serious project briefs instead.',
    author: 'Sample Client — Daniel Carter',
    role: 'Founder, Placeholder SaaS Studio',
    label: 'Sample testimonial (replace with verified client feedback)',
  },
  {
    id: 'sample-3',
    quote:
      'Having UI/UX design, engineering, and SEO copy handled in one cohesive workflow saved us weeks of back-and-forth before going live.',
    author: 'Sample Client — Hamza Tariq',
    role: 'Product Lead, Placeholder Logistics App',
    label: 'Sample testimonial (replace with verified client feedback)',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'planning-first-web-app',
    title: 'How to Scope a Custom Web Application Without Blowing Your Budget',
    category: 'Web Development',
    date: 'Sample Guide · 2026',
    readTime: '5 min read',
    excerpt:
      'Separating launch essentials from phase-two wishlists keeps timelines predictable and helps your team ship faster.',
    content: [
      'Most stalled web projects share the same root cause: starting development before clarifying which workflows actually need to exist on day one.',
      'Begin by listing the three core actions a visitor or customer must complete — for example browsing services, submitting a structured request, and reviewing status updates. Everything else belongs in a prioritized phase-two backlog.',
      'Pair that checklist with clean wireframes before writing code. Adjusting a layout block in Figma takes minutes, whereas restructuring database tables and UI components mid-build costs weeks.',
      'Finally, choose maintainable, widely supported technologies like React, TypeScript, Node.js, and managed cloud databases so future team members can extend the product with confidence.',
    ],
  },
  {
    id: 'practical-ai-automation',
    title: 'Five Repetitive Agency & Business Workflows Ready for AI Automation',
    category: 'AI Automation',
    date: 'Sample Guide · 2026',
    readTime: '4 min read',
    excerpt:
      'Where grounded AI assistants and structured automation genuinely save time — and where human review should stay in the loop.',
    content: [
      'Good automation targets repetitive, structured bottlenecks rather than replacing nuanced client relationships.',
      'High-value starting points include initial inquiry categorization, drafting first-pass FAQ answers grounded in approved company docs, summarizing long form briefs for account leads, extracting structured lead fields from chat messages, and routing requests by service category.',
      'Always enforce strict validation and clear fallback behavior: if an assistant does not find an answer inside your approved knowledge base, it should say so honestly and hand the conversation off to your team.',
    ],
  },
  {
    id: 'seo-and-ux-together',
    title: 'Why Technical SEO Starts With Clear UI/UX Design',
    category: 'SEO & Design',
    date: 'Sample Guide · 2026',
    readTime: '4 min read',
    excerpt:
      'Fast page loads, legible headings, mobile spacing, and plain-language copy serve visitors and search engines at the same time.',
    content: [
      'SEO is often treated as a checklist bolted onto the bottom of a finished website. In practice, structure, speed, and readability decide how well a site earns trust.',
      'Use a single clear H1 per page, logical H2 and H3 hierarchy, descriptive image alt text, clean URLs for each service, and structured JSON-LD data so search engines understand your offerings immediately.',
      'Avoid keyword-stuffed paragraphs. Clear sentences explaining what problem you solve, who you help, and how to start a project keep real readers engaged longer and lead to better inquiries.',
    ],
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  enabled: true,
  companyName: 'TRAVIXSOLUTIONS',
  welcomeMessage:
    "Hi! Welcome to TRAVIXSOLUTIONS.\n\nI'm your AI assistant. I can help you explore our services, understand our process, and answer your questions.\n\nHow can I help you today?",
  contactEmail: 'travixsolutions@gmail.com',
  whatsappNumber: '+923426434356',
  location: 'Remote-First International Agency',
  officeHours: '24 Hours Customer Support',
  aboutSummary:
    'TRAVIXSOLUTIONS is a modern IT services agency helping businesses, startups, entrepreneurs, and individuals worldwide transform ambitious ideas into websites, mobile applications, AI automations, conversational chatbots, digital marketing campaigns, SEO growth, content, and refined UI/UX design.',
  quickReplies: [
    'Explore Our Services',
    'Get Pricing Information',
    'How We Work',
    'Request a Quote',
    'Contact Support',
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'What services do you provide?',
      answer:
        'We provide 8 core services: Web Development, App Development, Content Writing, AI Automation, AI Chatbots, Digital Marketing, SEO Services, and UI/UX Design.',
    },
    {
      id: 'faq-2',
      question: 'How can I develop a website?',
      answer:
        'Share your website goals, preferred features, and approximate timeline with our team via the contact form, quote page, or right here in chat. We will guide you through Discovery, Planning, Design, Development, Testing, and Launch.',
    },
    {
      id: 'faq-3',
      question: 'How much does a website cost?',
      answer:
        'Pricing depends on the project requirements, features, complexity, and timeline. Because every project is tailored, we do not list fixed prices here — you can request a custom quotation anytime.',
    },
    {
      id: 'faq-4',
      question: 'How long does website development take?',
      answer:
        'The timeline depends on the project size, custom features, and content readiness. We share an estimated schedule after understanding your requirements.',
    },
    {
      id: 'faq-5',
      question: 'Do you develop mobile applications?',
      answer:
        'Yes. We build Android, iOS, and cross-platform mobile apps (including Flutter) as well as custom business applications.',
    },
    {
      id: 'faq-6',
      question: 'Do you provide AI automation and chatbots?',
      answer:
        'Yes. We create AI-powered business workflows, API integrations, website chatbots, customer support chatbots, WhatsApp chatbots, and lead generation assistants.',
    },
    {
      id: 'faq-7',
      question: 'How can I contact your team?',
      answer:
        'You can reach us through our Contact Us form, the Get a Quote page, WhatsApp button, or by leaving your name, email, and project details right here in this chat.',
    },
    {
      id: 'faq-8',
      question: 'How can I start a project?',
      answer:
        'Simply tell us what you want to build, your email address, and your required service. Our team will review your requirements and guide you through the next steps.',
    },
  ],
  customKnowledge: [
    {
      id: 'kb-tech',
      title: 'Technologies We Use',
      content: 'React, Next.js, Node.js, Python, Flutter, WordPress, Figma, OpenAI / Gemini AI APIs, Tailwind CSS, and modern cloud databases.',
    },
    {
      id: 'kb-process',
      title: 'Our 6-Step Working Process',
      content: '01 Discovery (understand requirements), 02 Planning (project strategy), 03 Design (visual experience & Figma), 04 Development (build solution), 05 Testing (quality & performance), 06 Launch (deploy & ongoing support).',
    },
  ],
  serviceSummaries: SERVICES.map((s) => ({
    slug: s.slug,
    title: s.title,
    description: s.shortDescription,
  })),
};
