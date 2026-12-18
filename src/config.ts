export interface FeaturedProject {
  id: number;
  slug: string;
  title: string;
  chip: string;
  year: string;
  category: string;
  role: string;
  statusLabel: string;
  statusKind: "live" | "open-source" | "prototype";
  technologies: string;
  image: string;
  imageMode: "wide" | "square" | "emblem" | "poster";
  frameUrl?: string;
  cropHint?: "top" | "center" | "trim-bottom";
  lightFrame?: boolean;
  accent: "violet" | "sapphire" | "emerald" | "amber" | "indigo" | "mint";
  link?: string;
  github?: string;
  description: string;
  oneLine: string;
  highlight: string;
  proof: string;
  steps: [string, string, string];
  scope: string;
}

export interface AlsoBuiltItem {
  name: string;
  line: string;
  result: string;
  to: string;
}

export interface CertificationItem {
  id: string;
  year: string;
  title: string;
  issuer: string;
  platform?: string;
}

export interface ChangelogEntry {
  kind: "role" | "shipped" | "award" | "milestone";
  title: string;
  line: string;
  href?: string;
  internal?: boolean;
}

export interface ChangelogGroup {
  id: string;
  month: string;
  year?: string;
  latest?: boolean;
  entries: ChangelogEntry[];
}

export interface RingSegment {
  label: string;
  detail: string;
  weight: number;
}

export const config = {
  developer: {
    name: "Nouman",
    fullName: "Nouman Sajid",
    title: "Full-Stack Software Engineer | Agentic AI & Backend Developer",
    description:
      "Computer Science student at National Textile University specializing in Full-Stack development and Agentic AI. Transforming modern concepts into intelligent digital solutions.",
  },
  social: {
    github: "alfa546",
    email: "noumansajid623@gmail.com",
    location: "Okara, Pakistan",
  },
  about: {
    title: "About Me",
    portrait: "/about/nouman-portrait.jpg",
    description:
      "I am a Computer Science student at National Textile University (graduating in 2028), specializing in Full-Stack Development and Agentic AI. By bridging Python-based engineering with Next.js/React frontend development, I build clean, high-performance, and responsive web applications with smooth user experiences.",
    intro:
      "I'm Nouman. I build full-stack products and autonomous AI workflows, tested against real failures.",
    experienceSummary:
      "Studying Computer Science at National Textile University (2024–2028) while shipping production React/Next.js apps and Python multi-agent pipelines for remote engineering teams.",
    stamps: ["NTU ’28 · BSCS", "Full-Stack", "Agentic AI"],
    principles: [
      {
        title: "Systems before hype",
        copy: "An agent only earns trust when its schemas, retries, and fallbacks hold up under real inputs.",
      },
      {
        title: "Keep latency low",
        copy: "Stream responses over SSE, cache aggressively, and ship lean frontend bundles.",
      },
      {
        title: "Automate the repetitive",
        copy: "From ATS scoring and portal forms to 50+ SEO checks, software should do the busywork.",
      },
      {
        title: "Ship to learn",
        copy: "Working deployments expose edge cases faster than specs ever will.",
      },
    ],
  },
  experiences: [
    {
      position: "Full-Stack Software Developer",
      company: "Efahida",
      period: "July 2026 - Sept 2026",
      location: "Remote",
      description:
        "Architected and deployed production full-stack web applications using React, Next.js, and relational backend databases, ensuring low-latency API communication and strict schema integrity.",
      responsibilities: [
        "Architected and deployed production full-stack web applications using React, Next.js, and relational backend databases",
        "Optimized backend query execution, frontend bundle delivery, and caching workflows to improve end-to-end page load performance",
      ],
      technologies: ["React", "Next.js", "SQL", "Caching"],
    },
    {
      position: "Frontend AI Engineer",
      company: "Fly Rank AI",
      period: "June 2026 - Aug 2026",
      location: "Remote",
      description:
        "Engineered responsive, high-throughput React and Next.js interfaces integrated with LLM-driven backend pipelines and real-time streaming responses.",
      responsibilities: [
        "Engineered responsive, high-throughput React and Next.js interfaces integrated with LLM-driven backend pipelines and real-time streaming responses",
        "Collaborated across product and AI engineering teams to streamline complex data visualization workflows",
      ],
      technologies: ["React", "Next.js", "LLM Pipelines", "Streaming"],
    },
    {
      position: "Bachelor of Science in Computer Science",
      company: "National Textile University",
      period: "2024 - 2028",
      location: "Okara, Pakistan",
      description:
        "Specialization: Artificial Intelligence, Machine Learning & Full-Stack Systems Engineering. Core coursework: DSA in C++, OOP, DBMS (SQL), AI, Software Engineering.",
      responsibilities: [
        "Specialization in AI, Machine Learning & Full-Stack Systems Engineering",
        "Relevant coursework: DSA in C++, OOP, Database Management Systems (SQL), AI",
      ],
      technologies: ["DSA (C++)", "OOP", "SQL", "AI"],
    },
  ],
  projects: [
    {
      id: 1,
      slug: "auto-apply-ai",
      title: "Auto-Apply-AI",
      chip: "agentic workflows",
      year: "2026",
      category: "AI Automation Script",
      role: "Creator, AI & Full-Stack",
      statusLabel: "Open source on GitHub",
      statusKind: "open-source",
      technologies: "Python, FastAPI, Next.js 16, PostgreSQL, Redis, Playwright",
      image: "/Projects/auto-apply-ai.png",
      imageMode: "wide",
      frameUrl: "auto-apply-ai.app",
      cropHint: "center",
      accent: "violet",
      github: "https://github.com/alfa546/Auto-Apply-AI",
      description:
        "Built an end-to-end multi-agent platform with a FastAPI async engine, PostgreSQL, Redis, and Next.js 16 dashboard to parse PDF/DOCX resumes, compute real-time ATS scores, and automate headless portal form-filling.",
      oneLine: "Autonomous multi-agent job platform that parses resumes,",
      highlight: "scores ATS fit, and fills portals hands-free.",
      proof: "FastAPI async engine · Playwright · Gmail OAuth2",
      steps: [
        "Parse & score resume",
        "Fill portals via Playwright",
        "Classify inbox replies",
      ],
      scope: "Solo · Python, FastAPI, Next.js 16, Redis",
    },
    {
      id: 2,
      slug: "thinkspace",
      title: "Think-Space.dev",
      chip: "tech platforms",
      year: "2026",
      category: "Full-Stack Web Development",
      role: "Founder, Full-Stack",
      statusLabel: "Live at think-space.dev",
      statusKind: "live",
      technologies: "Next.js, React, TypeScript",
      image: "/Projects/thinkspace.png",
      imageMode: "wide",
      frameUrl: "think-space.dev",
      cropHint: "top",
      lightFrame: true,
      accent: "sapphire",
      link: "https://think-space.dev",
      description:
        "Architected a full-stack technical publication and problem-solving platform serving engineering guides, research-backed solutions, and interactive developer utilities.",
      oneLine: "Full-stack technical publishing platform for",
      highlight: "engineering guides, research, and developer utilities.",
      proof: "Live production platform · Lighthouse-optimized SSR & WebP",
      steps: [
        "Filter by engineering topic",
        "Read deep-dive guides",
        "Run developer utilities",
      ],
      scope: "Solo · Next.js, React, TypeScript",
    },
    {
      id: 3,
      slug: "crawler",
      title: "Crawler",
      chip: "SEO crawlers",
      year: "2026",
      category: "SEO Tool",
      role: "Creator, Systems & Backend",
      statusLabel: "Open source on GitHub",
      statusKind: "open-source",
      technologies: "Python, Flask, Playwright, Docker",
      image: "/Projects/crawler.png",
      imageMode: "emblem",
      accent: "emerald",
      github: "https://github.com/alfa546/Crawler",
      description:
        "Engineered a concurrent, self-hosted technical SEO crawler using ThreadPoolExecutor with per-host politeness locks, adaptive backoff, headless Chromium SPA rendering, and 50+ automated checks.",
      oneLine: "Concurrent self-hosted technical SEO crawler with",
      highlight: "50+ audits, AI-bot checks, and live SSE streaming.",
      proof: "Playwright SPA rendering · GPTBot & ClaudeBot auditing",
      steps: [
        "Crawl with host politeness",
        "Run 50+ on-page checks",
        "Export CSV, XLSX & XML",
      ],
      scope: "Solo · Python, Flask, Playwright, Docker",
    },
    {
      id: 4,
      slug: "limo-agent",
      title: "LIMO AGENT",
      chip: "AI video agents",
      year: "2026",
      category: "AI Chatbot & Video Generation",
      role: "Creator, AI Engineer",
      statusLabel: "AI prototype",
      statusKind: "prototype",
      technologies: "Python, Google Veo 3.1 Lite",
      image: "/Projects/Limo agent.png",
      imageMode: "square",
      accent: "amber",
      github: "https://github.com/alfa546",
      description:
        "Integrated Google Veo 3.1 Lite for AI video generation within a Python environment, paired with a conversational chatbot and optimized backend polling mechanisms.",
      oneLine: "Conversational AI agent integrated with",
      highlight: "Google Veo 3.1 Lite for automated video generation.",
      proof: "Python agent pipeline · async polling backend",
      steps: [
        "Describe scene in chat",
        "Dispatch to Veo 3.1 Lite",
        "Poll & deliver render",
      ],
      scope: "Solo · Python, Google Veo 3.1 Lite",
    },
    {
      id: 5,
      slug: "pak-job-portal",
      title: "Pak Job Portal",
      chip: "web platforms",
      year: "2026",
      category: "Full-Stack Platform",
      role: "Creator, Full-Stack",
      statusLabel: "Full-stack build",
      statusKind: "open-source",
      technologies: "Next.js, React, Tailwind CSS",
      image: "/Projects/Pak job portal.png",
      imageMode: "wide",
      frameUrl: "pak-job-portal.app",
      cropHint: "trim-bottom",
      accent: "indigo",
      github: "https://github.com/alfa546",
      description:
        "Built a modern recruitment platform using Next.js and React, featuring responsive design for job seekers and a secure database for real-time job listings and user authentication.",
      oneLine: "Modern recruitment platform connecting",
      highlight: "job seekers with real-time listings and secure auth.",
      proof: "Responsive Next.js UI · real-time relational backend",
      steps: [
        "Sign in securely",
        "Filter live listings",
        "Track applications",
      ],
      scope: "Solo · Next.js, React, Tailwind CSS",
    },
    {
      id: 6,
      slug: "healthfit-os",
      title: "HEALTHFIT-OS",
      chip: "ML health systems",
      year: "2026",
      category: "AI Health & ML Platform",
      role: "Creator, ML & Full-Stack",
      statusLabel: "ML prototype",
      statusKind: "prototype",
      technologies: "Python, Flask, Scikit-learn, LLM APIs",
      image: "",
      imageMode: "poster",
      accent: "mint",
      github: "https://github.com/alfa546",
      description:
        "Developed a unified health and fitness operating platform integrating clinical biomarker tracking, vital metrics analysis, Random Forest risk prediction (94.5% accuracy), LLM meal/workout plans, and clinical PDF generation.",
      oneLine: "Unified biomarker analytics and ML risk engine",
      highlight: "with 94.5% Random Forest accuracy and clinical PDFs.",
      proof: "94.5% Random Forest classifier · LLM nutrition & workout plans",
      steps: [
        "Log clinical biomarkers",
        "Score ML health risk",
        "Generate clinical PDF",
      ],
      scope: "Solo · Python, Flask, Scikit-learn, LLM APIs",
    },
  ] as FeaturedProject[],
  alsoBuilt: [
    {
      name: "RedoxChess Arena",
      line: "In-browser WebAssembly chess engine paired with a live conversational AI persona inside this portfolio.",
      result: "WASM engine + interactive chat",
      to: "/play",
    },
    {
      name: "Full Project Archive",
      line: "Filterable archive across Full-Stack, Agentic AI, and developer tooling builds.",
      result: "All shipped builds & repos",
      to: "/myworks",
    },
  ] as AlsoBuiltItem[],
  certifications: [
    {
      id: "xbox-ux",
      year: "2025",
      title: "Interaction Design and UX/UI Principles",
      issuer: "Xbox",
      platform: "Coursera",
    },
    {
      id: "ibm-web",
      year: "2025",
      title: "Introduction to Web Development with HTML, CSS, JavaScript",
      issuer: "IBM",
      platform: "Coursera",
    },
    {
      id: "ibm-sec",
      year: "2025",
      title: "Ethical Hacking with Kali Linux & Security Principles",
      issuer: "IBM",
      platform: "Coursera",
    },
    {
      id: "uet-algo",
      year: "2025",
      title: "Algorithm Design to Working Prototype",
      issuer: "UET",
    },
    {
      id: "hp-ai",
      year: "2025",
      title: "Critical Thinking in the AI Era",
      issuer: "HP LIFE",
    },
  ] as CertificationItem[],
  changelog: [
    {
      id: "log-2026-09",
      month: "Sep",
      year: "2026",
      latest: true,
      entries: [
        {
          kind: "role",
          title: "Completed Full-Stack Software Developer stint at Efahida",
          line: "Shipped React & Next.js production apps with relational schemas, query tuning, and caching.",
        },
      ],
    },
    {
      id: "log-2026-08",
      month: "Aug",
      year: "2026",
      entries: [
        {
          kind: "role",
          title: "Wrapped Frontend AI Engineer role at Fly Rank AI",
          line: "Built high-throughput React/Next.js interfaces backed by streaming LLM pipelines.",
        },
      ],
    },
    {
      id: "log-2026",
      month: "2026",
      entries: [
        {
          kind: "shipped",
          title: "Launched Think-Space.dev",
          line: "Full-stack technical publishing platform with topic filtering, author profiles, and Lighthouse optimizations.",
          href: "https://think-space.dev",
        },
        {
          kind: "shipped",
          title: "Open-sourced Auto-Apply-AI & Crawler",
          line: "Multi-agent FastAPI/Playwright job workflow and a concurrent 50+ check SEO audit engine.",
          href: "https://github.com/alfa546/Auto-Apply-AI",
        },
        {
          kind: "shipped",
          title: "Built HEALTHFIT-OS & LIMO AGENT",
          line: "Random Forest biomarker risk engine (94.5% accuracy) and Google Veo 3.1 Lite conversational video agent.",
          href: "#case-healthfit-os",
          internal: true,
        },
      ],
    },
    {
      id: "log-2025",
      month: "2025",
      entries: [
        {
          kind: "award",
          title: "Completed 5 industry & university certifications",
          line: "Interaction Design (Xbox), Web Development & Ethical Hacking (IBM), Algorithm Design (UET), and Critical Thinking in the AI Era (HP LIFE).",
          href: "#rec-certs",
          internal: true,
        },
      ],
    },
    {
      id: "log-2024",
      month: "2024",
      entries: [
        {
          kind: "milestone",
          title: "Started B.S. Computer Science at National Textile University",
          line: "Specializing in Artificial Intelligence, Machine Learning, and Full-Stack Systems Engineering (Class of 2028).",
        },
      ],
    },
  ] as ChangelogGroup[],
  ringSegments: [
    { label: "Agentic AI", detail: "LangChain, LangGraph, RAG, Multi-Agent Systems", weight: 10 },
    { label: "Python Backend", detail: "FastAPI, Flask, SQLAlchemy, SSE, OAuth2", weight: 10 },
    { label: "Frontend UI", detail: "Next.js App Router, React, TypeScript, Tailwind", weight: 10 },
    { label: "Automation", detail: "Playwright, BeautifulSoup4, lxml, Headless Chromium", weight: 9 },
    { label: "ML & Data", detail: "Scikit-learn (94.5% RF), NumPy, Pandas", weight: 8 },
    { label: "Data & Infra", detail: "PostgreSQL, Redis, Supabase, Docker, Linux, Vercel", weight: 9 },
  ] as RingSegment[],
  contact: {
    email: "noumansajid623@gmail.com",
    github: "https://github.com/alfa546",
    linkedin: "https://www.linkedin.com/in/muhammad-nouman-sajid-92343842b",
    twitter: "https://x.com/NoumanSajid1234",
    facebook: "https://www.facebook.com/share/1ECk95LzaZ/",
    instagram:
      "https://www.instagram.com/its_nouman_jutt?igsh=aGs5eHUxeDR2Nzlh",
  },
  skills: {
    develop: {
      title: "AGENTIC AI & BACKEND",
      description: "Building intelligent systems & AI solutions",
      details:
        "Specializing in LangChain, LangGraph, RAG pipelines, FastAPI, Flask, Playwright automation, and relational/Redis data layers.",
      tools: [
        "Python",
        "LangChain",
        "LangGraph",
        "RAG",
        "FastAPI",
        "Flask",
        "Playwright",
        "Scikit-learn",
        "NumPy",
        "Pandas",
        "SQLAlchemy",
        "C++",
      ],
    },
    design: {
      title: "FULL-STACK & DEVOPS",
      description: "Modern web development & scalable infrastructure",
      details:
        "Building responsive Next.js App Router and React interfaces backed by PostgreSQL, Redis, Supabase, Docker, and Linux.",
      tools: [
        "Next.js",
        "React",
        "TypeScript",
        "JavaScript",
        "Tailwind CSS",
        "PostgreSQL",
        "Redis",
        "Supabase",
        "Docker",
        "Linux",
        "GitHub Actions",
        "Vercel",
      ],
    },
  },
};
