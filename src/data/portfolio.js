/* ==================================================================
 *  PORTFOLIO CONTENT
 *  Single source of truth for everything on the site.
 * ================================================================== */

export const profile = {
  name: "Asif Barakat Chowdhury",
  roles: [
    "SQA Engineer @ AppifyLab",
    "SaaS, LMS & White-Label Mobile QA",
    "Playwright · Appium · Postman · k6",
    "API, Checkout & Load Engineering",
  ],
  tagline: "SQA Engineer @ AppifyLab  //  CSE Graduate @ Leading University",
  summary:
    "I keep multi-tenant creator and SaaS products reliable under real-world load—verifying LMS & course platforms, white-label iOS/Android apps, live streaming & community feeds, no-code builders, and payment checkouts across E2E, API, and concurrency layers.",
  location: "Sylhet, Bangladesh",
  email: "asifbarakat2001@gmail.com",
  socials: {
    github: "https://github.com/asifbarakat",
    linkedin: "https://www.linkedin.com/in/asif-barakat-4087a8253",
  },
  stats: [
    { value: "3.8", label: "CGPA · BSc CSE" },
    { value: "4", label: "Test layers · Web · Mobile · API · Load" },
    { value: "4+", label: "Shipped projects" },
    { value: "SQA", label: "Engineer @ AppifyLab" },
  ],
};

export const experience = {
  role: "SQA Engineer",
  company: "AppifyLab",
  period: "Present",
  previousRole: {
    role: "SQA Engineer Intern",
    status: "Completed · Promoted",
  },
  description:
    "Owning release quality across AppifyLab's multi-tenant SaaS ecosystem—testing LMS & course platforms, no-code/AI site builders, real-time communities & live streaming, white-label iOS/Android mobile apps, and multi-tier checkout, subscription & in-app purchase flows.",
  productDomains: [
    "LMS & Course Platforms",
    "White-Label Mobile Apps",
    "Live Streaming & Communities",
    "No-Code & AI Builders",
    "Checkout, Subscriptions & IAP",
  ],
  highlights: [
    "Playwright E2E (TypeScript)",
    "Appium Mobile (iOS/Android)",
    "Postman API & Webhooks",
    "Grafana k6 Concurrency",
    "Multi-Tenant & Regression QA",
  ],
};

export const education = {
  degree: "BSc in Computer Science & Engineering",
  institution: "Leading University",
  detail: "CGPA 3.8 / 4.0",
  note: "Focus: software engineering, systems and distributed computing.",
};

/* ---- SKILLS ------------------------------------------------------ */
export const skillGroups = [
  {
    title: "Quality Engineering",
    accent: "emerald",
    items: [
      "Playwright",
      "Appium",
      "Postman",
      "Grafana k6",
      "Chrome DevTools",
      "GitHub Actions",
      "Manual Testing",
      "API Testing",
      "Regression Testing",
      "Performance Testing",
      "Multi-Tenant SaaS QA",
      "Payment & Checkout QA",
      "Cross-Platform Mobile QA",
      "Test Case Design",
      "Defect Tracking",
    ],
  },
  {
    title: "Languages & Frameworks",
    accent: "cyan",
    items: ["TypeScript", "JavaScript", "Python", "Dart", "Flutter", "React", "C", "C++", "SQL", "PHP"],
  },
  {
    title: "Systems & Edge",
    accent: "violet",
    items: [
      "Linux",
      "Raspberry Pi 5",
      "Docker",
      "Git",
      "Split Computing",
      "Distributed Inference",
      "P2P Networking",
      "OpenCV",
      "YOLO",
    ],
  },
  {
    title: "Platforms & Tooling",
    accent: "cyan",
    items: ["Firebase", "Supabase", "MySQL", "VS Code", "Android Studio", "Figma"],
  },
];

/* ---- RESEARCH / SYSTEMS WORK ------------------------------------- */
export const research = [
  {
    kind: "Systems Research",
    title: "Adaptive Split Computing & Feature Extraction",
    description:
      "Distributed edge-to-host inference runtime that benchmarks intermediate feature extraction, zero-parameter compression and live handoff resilience across Raspberry Pi 5 nodes and desktop RPC servers.",
    contributions: [
      {
        head: "Zero-Parameter Compression",
        body: "Sparsity thresholding and quantization compress intermediate feature maps with no retraining overhead.",
      },
      {
        head: "Hardware-in-the-Loop",
        body: "End-to-end split inference benchmarked on physical CPU-only Raspberry Pi 5 edge nodes.",
      },
      {
        head: "Handoff Resilience",
        body: "Measured uplink bandwidth reduction against local inference latency across the RPC boundary.",
      },
    ],
    metrics: [
      { value: "89%", label: "smaller payload than the raw frame (700 KB vs 6.2 MB)" },
      { value: "39.4ms", label: "cloud-side inference vs 71.7ms for the full model" },
      { value: "99.9%", label: "of detections preserved" },
    ],
    href: "https://github.com/asifbarakat/sfp-split-computing-viability",
    stack: ["Python", "PyTorch", "YOLOv8", "Raspberry Pi 5", "Embedded Linux"],
  },
];

/* ---- PROJECTS ---------------------------------------------------- */
export const projects = [
  {
    name: "Multi-Product SaaS E2E & Automation Suite",
    badge: "AppifyLab",
    description:
      "Production quality-engineering architecture covering web, white-label mobile, REST APIs, and concurrency load across AppifyLab's creator & SaaS product ecosystem.",
    features:
      "Guards high-risk releases across multi-tenant LMS platforms, no-code/AI builders, live streaming & communities, and subscription/IAP monetization.",
    coverage: [
      "Playwright (TypeScript) E2E suites for course builders, enrollments, tenant isolation, and role-based access flows.",
      "Appium & cross-platform mobile QA verifying white-label iOS/Android apps, push/chat sync, and live sessions.",
      "Postman API contract, schema, and webhook checks validating multi-tier checkouts, upsells, and subscription state.",
      "Grafana k6 load, stress, and spike scripts modeling live-event traffic bursts and checkout concurrency against P95 SLAs.",
    ],
    stack: ["Playwright", "Appium", "TypeScript", "Grafana k6", "Postman", "CI/CD"],
    featured: true,
  },
  {
    name: "Playwright Purchase-Flow Suite",
    badge: "System Testing",
    description: "End-to-end Playwright and TypeScript automation suite verifying an e-commerce purchase funnel.",
    features:
      "Structured with Page Object Model (POM) abstractions, isolated cart-to-checkout assertions, and a reusable Playwright TypeScript configuration.",
    stack: ["Playwright", "TypeScript", "POM", "E2E"],
    href: "https://github.com/asifbarakat/system-testing-deliverables",
    featured: false,
  },
  {
    name: "DigitalDelta",
    badge: "Hackathon",
    description:
      "Offline peer-to-peer disaster-response communication app for zero-internet emergencies.",
    features:
      "Zero-config device discovery, real-time data transmission and localized permissions, with no external servers.",
    stack: ["Flutter", "Dart", "P2P Networking", "Offline-First"],
    featured: true,
  },
  {
    name: "CodeSentrix",
    badge: "EdTech",
    description:
      "Interactive computer science learning platform with algorithm visualizers and coding challenges.",
    features: "Authored the full technical curriculum and shipped deployment workflows.",
    stack: ["Flutter", "Dart", "Mobile App", "Visualizers"],
    featured: false,
  },
  {
    name: "Schema Extraction via CV",
    badge: "Computer Vision",
    description:
      "Pipeline that converts static database diagrams into structured relational models.",
    features:
      "Custom YOLO detection plus OpenCV processing to identify and extract tables and relations.",
    stack: ["Python", "YOLO", "OpenCV"],
    featured: false,
  },
];

/* ---- NAV --------------------------------------------------------- */
export const navLinks = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "research", label: "Systems" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];
