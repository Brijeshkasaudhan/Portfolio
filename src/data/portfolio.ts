export type ProjectCategory = 'AI & RAG' | 'Full-Stack' | 'IoT & Systems'

export type ArchitectureKind = 'rag' | 'rbac' | 'parking' | 'none'

export interface ProjectCaseStudy {
  id: string
  index: string
  title: string
  subtitle: string
  category: ProjectCategory
  featured: boolean
  summary: string
  techStack: string[]
  architectureKind: ArchitectureKind
  highlights: string[]
  repoUrl?: string
  repoName?: string
  liveUrl?: string
  stars?: number
  primaryLanguage?: string
  updatedAt?: string
  badge?: string
  readmeExcerpt?: string
  caseStudy: {
    problem: string
    architecture: string
    decisions: string[]
    testingAndImpact: string[]
  }
}

export interface ArchiveRepo {
  name: string
  description: string
  language: string
  stars: number
  updatedAt: string
  repoUrl: string
  liveUrl?: string
  tag: string
}

export interface ExperienceItem {
  id: string
  role: string
  organization: string
  location: string
  period: string
  type: 'experience' | 'education' | 'honor'
  badge?: string
  bullets: string[]
}

export interface SkillGroup {
  id: string
  domain: string
  description: string
  accent: string
  skills: string[]
}

export interface CertificationItem {
  name: string
  issuer: string
  category: 'Achievement' | 'NPTEL' | 'Certification'
  year?: string
  featured?: boolean
}

export const PROFILE = {
  name: 'Brijesh Kasaudhan',
  shortName: 'BK',
  firstName: 'Brijesh',
  lastName: 'Kasaudhan',
  headline:
    'Full-Stack Software Engineer | Generative AI & RAG | SQL & PL/SQL | CSE (Cyber Security)',
  roleLine: 'Full-Stack Software Engineer & Generative AI Builder',
  location: 'New Delhi, India',
  timezone: 'Asia/Kolkata',
  email: 'brijeshkasaudhan8715@gmail.com',
  phone: '+91-7518295593',
  phoneHref: 'tel:+917518295593',
  githubUsername: 'Brijeshkasaudhan',
  githubUrl: 'https://github.com/Brijeshkasaudhan',
  linkedinUrl: 'https://www.linkedin.com/in/brijesh-kasaudhan-4b2668257/',
  avatarUrl: 'https://avatars.githubusercontent.com/u/152685900?v=4',
  resumeVersion: '20261227',
  availability: 'Open to Software & AI Engineering Roles',
  heroHonor: 'Winner · AI Odyssey, IIT Kharagpur (2025)',
  degreeShort: 'B.Tech CSE — Cyber Security',
  college: 'IMS Engineering College, Ghaziabad',
  cgpa: '8.28 / 10',
  summary:
    'B.Tech graduate in Computer Science & Engineering (Specialisation: Cyber Security, CGPA 8.28/10) with full-time and internship experience across full-stack web development, QA testing (manual & automation), and technical SEO/analytics (GTM, GA4, GSC, Bing Webmaster Tools). Experienced in building RAG chatbots with Python, Gemini, OpenAI, and Neon PostgreSQL alongside SQL/PL/SQL backends and MERN/Next.js applications.',
  githubSnapshot: {
    publicRepos: 23,
    totalStars: 48,
    followers: 1,
    liveDeployments: 5,
    topLanguages: ['JavaScript', 'TypeScript', 'Python', 'Java', 'SQL'],
  },
  visitorCounter: {
    key: 'brijeshkasaudhan-portfolio-visits',
    endpointBase:
      (import.meta.env.VITE_COUNTER_API_URL as string | undefined) ||
      'https://countapi.mileshilliard.com/api/v1',
  },
} as const

export const FLAGSHIP_PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'rag-chatbot',
    index: '01',
    title: 'RAG Chatbot',
    subtitle: 'Document-Grounded AI Assistant with Vector Retrieval',
    category: 'AI & RAG',
    featured: true,
    architectureKind: 'rag',
    badge: 'Flagship · Architecture Study',
    summary:
      'AI-powered retrieval-augmented generation chatbot in Python combining Gemini and OpenAI models with Neon PostgreSQL vector storage for grounded, citation-ready answers.',
    techStack: ['Python', 'Gemini API', 'OpenAI API', 'Neon PostgreSQL', 'Vector Embeddings'],
    highlights: [
      'Built an AI-powered retrieval-augmented generation chatbot in Python integrating Gemini and OpenAI models to answer context-specific queries from custom source documents.',
      'Implemented text chunking pipelines, embedding generation, and vector similarity retrieval backed by Neon PostgreSQL.',
    ],
    primaryLanguage: 'Python',
    updatedAt: '2026',
    caseStudy: {
      problem:
        'General-purpose LLMs hallucinate facts when answering domain-specific questions over private or freshly updated documentation without grounding context.',
      architecture:
        'Ingested source documents pass through overlapping text chunking and dense embedding generation before being persisted in Neon PostgreSQL. Incoming queries are embedded identically, matched via vector similarity search, and injected into structured prompts routed to Gemini or OpenAI models.',
      decisions: [
        'Dual-provider LLM abstraction (Gemini API & OpenAI API) so generation quality, latency, and cost can be swapped without rewriting retrieval logic.',
        'Decoupled chunking and embedding pipeline backed by Neon serverless PostgreSQL, avoiding a separate vector-database ops footprint.',
        'Tuned chunk boundaries to preserve semantic continuity and minimize irrelevant context noise in synthesis prompts.',
      ],
      testingAndImpact: [
        'Verified grounded responses against custom source documents to sharply curb unsupported claims versus zero-shot prompting.',
        'Validated retrieval relevance across multi-paragraph and edge-case phrasing queries.',
        'Source repository is currently private; architecture summary reflects production implementation.',
      ],
    },
  },
  {
    id: 'employee-task-manager',
    index: '02',
    title: 'Employee Task Manager',
    subtitle: 'RBAC Workflow Platform & Security-First REST APIs',
    category: 'Full-Stack',
    featured: true,
    architectureKind: 'rbac',
    badge: 'Flagship · RBAC System',
    summary:
      'Role-based access control task platform supporting Admin, Manager, and Employee workflows with JWT authentication, assignment tracking, deadlines, and rigorous Postman test suites.',
    techStack: ['Next.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Postman'],
    highlights: [
      'Architected a role-based access control (RBAC) task management platform supporting Admin, Manager, and Employee workflows, task assignment, status tracking, and deadlines.',
      'Built secure REST APIs and authored comprehensive Postman test suites covering authorization boundaries, edge cases, and data integrity.',
    ],
    primaryLanguage: 'JavaScript',
    updatedAt: '2026',
    caseStudy: {
      problem:
        'Growing teams need strict operational separation between Admins, Managers, and Employees so users can only view, create, reassign, or close tasks allowed by their role.',
      architecture:
        'A Next.js frontend communicates with an Express.js REST API layer guarded by JWT authentication and role-enforcement middleware. MongoDB stores normalized user, assignment, status-transition, and deadline records.',
      decisions: [
        'Centralized server-side RBAC middleware rather than trusting client-side visibility flags — directly applying Cyber Security least-privilege principles.',
        'Explicit task lifecycle validation (assignment, in-progress, review, completed) with deadline tracking and ownership guards.',
        'Automated Postman collection regression testing unauthorized requests, missing fields, invalid IDs, and cross-role escalation attempts.',
      ],
      testingAndImpact: [
        'Authored comprehensive Postman test suites covering authorization boundaries, malformed payloads, and data integrity checks.',
        'Prevented privilege escalation and orphan state updates across all three permission tiers.',
        'Source repository is currently private; engineering architecture reflects the delivered system.',
      ],
    },
  },
  {
    id: 'smart-parking',
    index: '03',
    title: 'Smart Parking Management System',
    subtitle: 'Real-Time Slot Availability, Booking & Razorpay Flows',
    category: 'IoT & Systems',
    featured: true,
    architectureKind: 'parking',
    badge: 'Flagship · Open Source',
    summary:
      'Full-stack IoT-integrated platform providing real-time parking slot discovery, reservation booking, Razorpay payment processing, and resilient state transitions.',
    techStack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Razorpay', 'IoT'],
    highlights: [
      'Developed a full-stack IoT-integrated platform for real-time parking slot availability, reservation booking, payment flows, and user authentication.',
      'Designed resilient REST APIs and validated end-to-end booking and payment state transitions across edge cases.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/Parking-System',
    repoName: 'Parking-System',
    stars: 3,
    primaryLanguage: 'JavaScript',
    updatedAt: '2025-09',
    readmeExcerpt:
      'Parking-System: Reduce problem of parking spot and Traffic. Includes separate bike/car slot flows, Express.js + Mongoose backend API, authentication, and Razorpay checkout integration (package.json: express, mongoose, razorpay, cors, dotenv).',
    caseStudy: {
      problem:
        'Urban drivers lose fuel and time hunting for open car and bike parking slots, while manual lot tracking leads to double bookings and unverified payments.',
      architecture:
        'Dedicated car and bike slot views interact with an Express.js + Mongoose backend handling slot inventory, booking state, user auth, and Razorpay payment integration.',
      decisions: [
        'Separated vehicle-type slot models (cars vs. bikes) for clean capacity accounting and faster availability lookup.',
        'Integrated Razorpay checkout with explicit server-side transition states to handle abandoned or failed payment attempts cleanly.',
        'Modularized backend routes so IoT sensor feeds can update slot occupancy without altering booking endpoints.',
      ],
      testingAndImpact: [
        'Tested booking and payment workflows across edge cases including simultaneous reservation attempts and incomplete checkout recovery.',
        'Published openly on GitHub with 3 stars and clean separation between slot views, auth, and payment flows.',
      ],
    },
  },
]

export const ENRICHED_PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'joinskill',
    index: '04',
    title: 'JoinSkill',
    subtitle: 'Collaborative Peer-Learning & Mentorship Portal',
    category: 'Full-Stack',
    featured: false,
    architectureKind: 'none',
    badge: 'Live Demo',
    summary:
      'Full-stack learning portal featuring JWT auth, skill certification tests, real-time Socket.IO chat, local camera video-session rooms, and AI-style mentor/skill recommendation scoring.',
    techStack: ['React.js', 'Vite', 'Express.js', 'JWT', 'Socket.IO', 'bcrypt', 'Multer'],
    highlights: [
      'Username/password authentication with JWT and bcrypt hashing plus profile photo uploads via Multer.',
      'Real-time Socket.IO chat conversations, video session room UI, and skill certification quizzes.',
      'Student recommendation scoring, AI-style profile scoring, and skill-graph trend recommendations.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/JoinSKill',
    repoName: 'JoinSKill',
    liveUrl: 'https://join-s-kill.vercel.app',
    stars: 1,
    primaryLanguage: 'JavaScript',
    updatedAt: '2026-06',
    readmeExcerpt:
      'JoinSkill is a full-stack collaborative learning portal. Users can register or sign in, set up a learning profile, upload a photo, list interests and skills, pass skill tests, find mentors or learners, chat, start a video-session room, and receive AI-style profile and skill recommendations.',
    caseStudy: {
      problem:
        'Learners struggle to find peers and mentors matched accurately to both their current skill proficiency and target learning paths.',
      architecture:
        'Vite + React client paired with an Express REST API and Socket.IO WebSocket layer, featuring JWT auth, Multer media handling, and a skill-graph scoring engine.',
      decisions: [
        'Added real-time Socket.IO channels for instant learner-mentor conversations rather than HTTP polling.',
        'Built lightweight local DB seeding (server/data/db.json) so reviewers can run the entire portal immediately with zero external database setup.',
        'Implemented interactive certification tests to validate claimed skills before surfacing mentor matches.',
      ],
      testingAndImpact: [
        'Deployed live on Vercel with a demo account flow for instant end-to-end walkthroughs.',
        'Demonstrates full-stack product breadth across auth, file uploads, real-time sockets, WebRTC preview UI, and recommendation logic.',
      ],
    },
  },
  {
    id: 'sustainable-farming-ai',
    index: '05',
    title: 'Sustainable Farming AI',
    subtitle: 'Multi-Agent Agritech Advisory Platform',
    category: 'AI & RAG',
    featured: false,
    architectureKind: 'none',
    badge: 'Dockerized Multi-Agent',
    summary:
      'Intelligent multi-agent Python system assisting farmers with crop, soil, and market recommendations using FastAPI, Streamlit dashboards, scikit-learn models, and SQLite.',
    techStack: ['Python', 'FastAPI', 'Streamlit', 'scikit-learn', 'SQLite', 'Docker'],
    highlights: [
      'Modular multi-agent architecture split across dedicated agents, api, database, models, ui, and utils packages.',
      'FastAPI backend with Pydantic validation powering an Advisor and Farmer Streamlit dashboard.',
      'Containerized via Dockerfile and docker-compose with structured runtime logging.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/coders_sustainable_agriculturewithai',
    repoName: 'coders_sustainable_agriculturewithai',
    stars: 3,
    primaryLanguage: 'Python',
    updatedAt: '2025-04',
    readmeExcerpt:
      'Sustainable Farming AI — An intelligent multi-agent system to assist farmers with crop, soil, and market recommendations using AI and real-time data. Stack: Python, FastAPI, Streamlit, SQLite, scikit-learn, structured logging.',
    caseStudy: {
      problem:
        'Farmers often lack unified, data-driven recommendations connecting soil conditions, crop selection, weather context, and local market signals.',
      architecture:
        'FastAPI serves Pydantic-validated inference endpoints backed by scikit-learn models (joblib), SQLite knowledge storage, and separate Farmer/Advisor Streamlit interfaces.',
      decisions: [
        'Organized into explicit agent, API, model, and database modules for independent testability and clear ownership.',
        'Packaged with Dockerfile and docker-compose so the API and UI launch reproducibly across machines.',
      ],
      testingAndImpact: [
        'Built-in logging pipeline traces recommendation inputs and agent outputs for auditability.',
        'Earned 3 GitHub stars as a clean reference blueprint for containerized Python AI applications.',
      ],
    },
  },
  {
    id: 'url-shortener',
    index: '06',
    title: 'MERN URL Shortener',
    subtitle: 'Custom Aliases, Fast Redirects & Click Analytics',
    category: 'Full-Stack',
    featured: false,
    architectureKind: 'none',
    badge: 'Brain Mentors Internship',
    summary:
      'Full-stack URL shortener built during the Brain Mentors internship featuring custom aliases, NanoID slug generation, Zod-validated forms, Radix UI, and MongoDB click analytics.',
    techStack: ['React.js', 'Radix UI', 'Zod', 'Express.js', 'MongoDB', 'NanoID'],
    highlights: [
      'Split front-end (React, Vite, React Hook Form, Zod, Radix UI) and back-end (Express, Mongoose, NanoID) services.',
      'Designed and validated REST APIs in Postman prior to frontend integration, ensuring clean redirect and error responses.',
      'Supports custom aliases, low-latency redirects, and click count tracking.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/Url-Shortener',
    repoName: 'Url-Shortener',
    stars: 3,
    primaryLanguage: 'JavaScript',
    updatedAt: '2025-11',
    readmeExcerpt:
      'Url-Shortener — Full-stack MERN URL shortening service with Express + Mongoose + NanoID backend and React + Vite + Radix UI + React Hook Form + Zod frontend.',
    caseStudy: {
      problem:
        'Raw query-heavy URLs are brittle to share and offer zero visibility into link engagement or traffic patterns.',
      architecture:
        'React frontend validates URLs and custom aliases client-side using Zod before calling an Express + Mongoose REST service backed by MongoDB and collision-resistant NanoID tokens.',
      decisions: [
        'Validated every API route in Postman before wiring UI forms, eliminating integration rework.',
        'Used NanoID for compact, URL-safe, unpredictable slugs alongside user-supplied alias collision checks.',
      ],
      testingAndImpact: [
        'Core deliverable of the Brain Mentors Pvt. Ltd. Software Development Internship (Jul–Sep 2025).',
        'Earned 3 GitHub stars with clean front-end / back-end separation.',
      ],
    },
  },
  {
    id: 'smart-form-filling',
    index: '07',
    title: 'SmartFormFilling & AI Form Assistant',
    subtitle: 'OCR-Assisted Document-to-Form Automation',
    category: 'AI & RAG',
    featured: false,
    architectureKind: 'none',
    badge: 'Live Demo · Major Project',
    summary:
      'TypeScript web platform reducing manual document entry via client-side Tesseract OCR (eng.traineddata), structured form mapping, Supabase persistence, and PDF export.',
    techStack: ['TypeScript', 'React.js', 'Vite', 'shadcn/ui', 'Supabase', 'OCR'],
    highlights: [
      'Reduces repetitive manual document entry with OCR text extraction (eng.traineddata) and automated field population.',
      'Built responsive TypeScript interface using shadcn/ui, Radix primitives, React Hook Form, and Supabase.',
      'Companion major-project frontend (AI-Powered-Form-Filling-Assistant / Janta Sahara) adds jsPDF export and animated UX.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/SmartFormFilling',
    repoName: 'SmartFormFilling',
    liveUrl: 'https://smart-form-filling-six.vercel.app',
    stars: 0,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-04',
    readmeExcerpt:
      'SmartFormFilling — Built to reduce manual filling of documents using OCR trained data (eng.traineddata), TypeScript, React, shadcn/ui, and Supabase. Companion repo: AI-Powered-Form-Filling-Assistant (Major-project, ★1).',
    caseStudy: {
      problem:
        'Manual re-typing of citizen and enterprise document fields into web forms is slow, error-prone, and inaccessible for non-technical users.',
      architecture:
        'Combines React/TypeScript UI components and OCR text extraction (eng.traineddata) with structured schema mapping and Supabase backend persistence.',
      decisions: [
        'Adopted TypeScript + shadcn/ui + Radix primitives for accessible, strongly-typed form validation.',
        'Bundled trained English OCR data for reliable document parsing workflows.',
      ],
      testingAndImpact: [
        'Live deployed on Vercel with continuous iteration across two repositories (SmartFormFilling and AI-Powered-Form-Filling-Assistant).',
      ],
    },
  },
  {
    id: 'curalink-healthcare',
    index: '08',
    title: 'CuraLink Healthcare',
    subtitle: 'Hackathon Patient & Clinical Workflow App',
    category: 'Full-Stack',
    featured: false,
    architectureKind: 'none',
    badge: 'Live Demo · Hackathon',
    summary:
      'TypeScript healthcare web application created for the CuraLink hackathon, built on React, Vite, shadcn/ui, Tailwind CSS, and Supabase with accessible component primitives.',
    techStack: ['TypeScript', 'React.js', 'Vite', 'shadcn/ui', 'Tailwind CSS', 'Supabase'],
    highlights: [
      'Rapid hackathon architecture delivered with strongly-typed React + TypeScript components and Radix accessibility primitives.',
      'Integrated Supabase backend services with clean responsive layouts tested across desktop and mobile.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/Final-_Healthcare_Brijesh',
    repoName: 'Final-_Healthcare_Brijesh',
    liveUrl: 'https://final-healthcare-brijesh.vercel.app',
    stars: 0,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-04',
    readmeExcerpt:
      'Final-_Healthcare_Brijesh — Production iteration of the CuraLink hackathon healthcare platform built with Vite, React, TypeScript, shadcn/ui, Tailwind CSS, and Supabase.',
    caseStudy: {
      problem:
        'Streamlining fragmented patient-facing healthcare flows into a single clear, accessible web experience under hackathon time constraints.',
      architecture:
        'Feature-focused React + TypeScript frontend powered by Vite, shadcn/ui, and Supabase services, deployed to Vercel for immediate testing.',
      decisions: [
        'Standardized UI primitives with Radix + shadcn/ui so every dialog, selector, and form preserved keyboard and screen-reader accessibility.',
        'Iterated cleanly from initial hackathon prototype (Healthcare_Brijesh) to final production build (Final-_Healthcare_Brijesh).',
      ],
      testingAndImpact: [
        'Shipped live on Vercel with responsive mobile-first layouts and TypeScript strict checking.',
      ],
    },
  },
  {
    id: 'plant-disease-detection',
    index: '09',
    title: 'Plant Disease Detection',
    subtitle: 'Leaf-Image ML Diagnostic Notebook & Research Deck',
    category: 'AI & RAG',
    featured: false,
    architectureKind: 'none',
    badge: 'ML / Computer Vision',
    summary:
      'Machine learning diagnostic project analyzing plant leaf imagery to identify crop diseases early, packaged with full Jupyter notebook experiments and project documentation.',
    techStack: ['Python', 'Jupyter Notebook', 'Computer Vision', 'Machine Learning'],
    highlights: [
      'Classifies plant diseases directly from leaf images through a reproducible Jupyter Notebook workflow.',
      'Includes structured technical documentation (Brijesh_plant_diseases_detect.docx) and presentation slides.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/Plant_Disease_Detection',
    repoName: 'Plant_Disease_Detection',
    stars: 3,
    primaryLanguage: 'Jupyter Notebook',
    updatedAt: '2025-05',
    readmeExcerpt:
      'Plant_Disease_Detection — Helps to detect the disease of the plants by analyzing their leaves. Contains Plant_Disease_Detection_SystemC6.ipynb, technical report, and weekly project presentation.',
    caseStudy: {
      problem:
        'Delayed visual detection of leaf infections causes avoidable crop yield loss for small-scale growers.',
      architecture:
        'End-to-end Jupyter Notebook pipeline covering leaf-image preprocessing, model training/evaluation, and visual diagnostic inspection.',
      decisions: [
        'Kept experiments reproducible in a self-contained notebook accompanied by documentation and slide walkthroughs.',
      ],
      testingAndImpact: [
        'Earned 3 GitHub stars and connects naturally with the multi-agent Sustainable Farming AI project.',
      ],
    },
  },
  {
    id: 'youtube-companion-dashboard',
    index: '10',
    title: 'YouTube Companion Dashboard',
    subtitle: 'Creator Analytics & API Integration Workspace',
    category: 'Full-Stack',
    featured: false,
    architectureKind: 'none',
    badge: 'Google APIs · MERN',
    summary:
      'Full-stack creator dashboard combining React 18, Express, MongoDB, session-based auth, and the official googleapis SDK for video metadata and channel workflows.',
    techStack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Google APIs', 'Sessions'],
    highlights: [
      'Dedicated Client (React 18, React Router, Axios) and Server (Express, Mongoose, googleapis, express-session) architecture.',
      'Bridges OAuth/session-backed YouTube API requests with persistent MongoDB storage.',
    ],
    repoUrl: 'https://github.com/Brijeshkasaudhan/YoutubeCompanionDashboard',
    repoName: 'YoutubeCompanionDashboard',
    stars: 3,
    primaryLanguage: 'JavaScript',
    updatedAt: '2025-10',
    caseStudy: {
      problem:
        'Managing YouTube channel workflows and companion notes across scattered tools slows down creator productivity.',
      architecture:
        'React SPA communicates over Axios with an Express server using express-session, googleapis, and MongoDB persistence.',
      decisions: [
        'Isolated all googleapis calls on the Express server so API keys and session credentials stay off the client.',
      ],
      testingAndImpact: [
        'Earned 3 GitHub stars as a clean example of third-party OAuth/Google API integration in MERN.',
      ],
    },
  },
]

export const ALL_PROJECTS: ProjectCaseStudy[] = [...FLAGSHIP_PROJECTS, ...ENRICHED_PROJECTS]

export const ARCHIVE_REPOS: ArchiveRepo[] = [
  {
    name: 'Tool',
    description: 'Browser-based image compression and PDF conversion utility.',
    language: 'HTML / JS',
    stars: 4,
    updatedAt: '2025-03',
    repoUrl: 'https://github.com/Brijeshkasaudhan/Tool',
    tag: 'Utility',
  },
  {
    name: 'RecurringDatePicker',
    description: 'Full-stack TypeScript date recurrence picker with Drizzle ORM & Neon PostgreSQL.',
    language: 'TypeScript',
    stars: 3,
    updatedAt: '2025-07',
    repoUrl: 'https://github.com/Brijeshkasaudhan/RecurringDatePicker',
    tag: 'UI Component',
  },
  {
    name: '3d-portfolio',
    description: 'Previous interactive 3D web portfolio exploration deployed on Vercel.',
    language: 'JavaScript',
    stars: 3,
    updatedAt: '2025-10',
    repoUrl: 'https://github.com/Brijeshkasaudhan/3d-portfolio',
    liveUrl: 'https://3d-portfolio-cyan-mu.vercel.app',
    tag: 'Experiment',
  },
  {
    name: 'Moglix_Assessment',
    description: 'Java algorithmic solution for Longest Valid Parentheses substring.',
    language: 'Java',
    stars: 1,
    updatedAt: '2026-07',
    repoUrl: 'https://github.com/Brijeshkasaudhan/Moglix_Assessment',
    tag: 'DSA',
  },
  {
    name: 'Pattern_questions',
    description: 'Structured collection of core logic and pattern-printing problems in Java.',
    language: 'Java',
    stars: 3,
    updatedAt: '2025-02',
    repoUrl: 'https://github.com/Brijeshkasaudhan/Pattern_questions',
    tag: 'DSA',
  },
  {
    name: 'Chrome-Dino-Game',
    description: 'Vanilla HTML and JavaScript recreation of the Chrome Dino endless runner.',
    language: 'JavaScript',
    stars: 3,
    updatedAt: '2025-11',
    repoUrl: 'https://github.com/Brijeshkasaudhan/Chrome-Dino-Game',
    tag: 'Game Dev',
  },
]

export const TIMELINE: ExperienceItem[] = [
  {
    id: 'mobiloitte-ft',
    role: 'Full Stack Developer',
    organization: 'Mobiloitte Technology Pvt. Ltd.',
    location: 'New Delhi',
    period: 'Nov 2026 – Dec 2026',
    type: 'experience',
    badge: 'Full-Time',
    bullets: [
      'Converted to a full-time role delivering across the newly launched mobiloitte.com website and regional platforms (Mobiloitte US, Mobiloitte UK, and Mobiloitte Foundation).',
      'Performed manual and automated QA testing across pages, workflows, and releases to catch regressions and maintain production reliability.',
      'Managed search ranking, analytics, and indexing hygiene using Google Tag Manager (GTM), GA4, Google Search Console (GSC), and Bing Webmaster Tools — including identifying and removing unwanted site links.',
    ],
  },
  {
    id: 'mobiloitte-intern',
    role: 'Full Stack Developer Intern',
    organization: 'Mobiloitte Technology Pvt. Ltd.',
    location: 'New Delhi',
    period: 'Jun 2026 – Nov 2026',
    type: 'experience',
    badge: 'Internship',
    bullets: [
      'Contributed to full-stack web development on Mobiloitte regional websites (Mobiloitte US, Mobiloitte UK, and Mobiloitte Foundation) and the new mobiloitte.com launch within Git/Agile production workflows.',
      'Supported manual and automated QA verification alongside GTM, GA4, GSC, and Bing Webmaster Tools setup prior to converting to full-time in November 2026.',
    ],
  },
  {
    id: 'brain-mentors',
    role: 'Software Development Intern',
    organization: 'Brain Mentors Pvt. Ltd.',
    location: 'Ghaziabad',
    period: 'Jul 2025 – Sep 2025',
    type: 'experience',
    badge: 'Internship',
    bullets: [
      'Engineered a MERN-stack URL shortener featuring JWT authentication, custom aliases, fast URL redirection, and click analytics.',
      'Designed and validated REST APIs in Node.js and Express.js using Postman before integrating with a responsive React.js and MongoDB frontend.',
      'Strengthened core problem-solving and debugging skills through DSA practice, code reviews, and structured coding exercises.',
    ],
  },
  {
    id: 'iit-kgp-ai-odyssey',
    role: 'Winner, AI Odyssey',
    organization: 'IIT Kharagpur',
    location: 'Kharagpur',
    period: '2025',
    type: 'honor',
    badge: 'National Win',
    bullets: [
      'Secured first place at AI Odyssey hosted by IIT Kharagpur (2025), applying generative AI engineering, structured problem solving, and rapid prototyping.',
    ],
  },
  {
    id: 'btech',
    role: 'B.Tech, Computer Science (Specialisation: Cyber Security)',
    organization: 'IMS Engineering College',
    location: 'Ghaziabad',
    period: '2022 – 2026',
    type: 'education',
    badge: 'CGPA: 8.28 / 10',
    bullets: [
      'Specialisation: Cyber Security — grounded in secure API design, RBAC authorization boundaries, least-privilege architecture, and relational database internals.',
    ],
  },
  {
    id: 'class-12',
    role: 'Class XII (CBSE)',
    organization: 'Air Force School',
    location: 'Gorakhpur',
    period: '2021',
    type: 'education',
    badge: '90.16%',
    bullets: ['Completed senior secondary education under CBSE with distinction (90.16%).'],
  },
  {
    id: 'class-10',
    role: 'Class X (CBSE)',
    organization: 'Sacred Heart School',
    location: 'Nichlaul',
    period: '2019',
    type: 'education',
    badge: '90.67%',
    bullets: ['Completed secondary education under the CBSE board with distinction (90.67%).'],
  },
]

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'ai-rag',
    domain: 'AI & RAG',
    description: 'Production retrieval pipelines, embeddings & LLM orchestration.',
    accent: 'emerald',
    skills: [
      'Gemini API',
      'OpenAI API',
      'Retrieval-Augmented Generation (RAG)',
      'Text Chunking',
      'Embeddings',
      'Vector Databases',
    ],
  },
  {
    id: 'databases',
    domain: 'Databases & PL/SQL',
    description: 'Relational query tuning, procedural SQL, NoSQL & vector stores.',
    accent: 'emerald',
    skills: [
      'SQL (Queries & Joins)',
      'PL/SQL',
      'PostgreSQL (Neon)',
      'MongoDB',
      'Firebase Realtime Database',
    ],
  },
  {
    id: 'languages',
    domain: 'Programming Languages',
    description: 'Typed systems, OOP foundations & modern full-stack runtimes.',
    accent: 'neutral',
    skills: [
      'Python',
      'Java (OOP, Collections, Exception Handling)',
      'JavaScript (ES6+)',
      'TypeScript',
    ],
  },
  {
    id: 'backend',
    domain: 'Backend & APIs',
    description: 'Secure RESTful architecture, token auth & service integration.',
    accent: 'neutral',
    skills: ['Node.js', 'Express.js', 'REST API Design', 'JWT Authentication'],
  },
  {
    id: 'frontend',
    domain: 'Frontend',
    description: 'Accessible, responsive component engineering & modern React.',
    accent: 'neutral',
    skills: ['React.js', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Responsive UI'],
  },
  {
    id: 'testing',
    domain: 'Testing & QA',
    description: 'Contract verification, edge-case coverage & data integrity.',
    accent: 'neutral',
    skills: [
      'Manual & Automated QA',
      'API Testing (Postman)',
      'Functional Testing',
      'Unit Test Design',
      'Edge-Case Analysis',
      'Data Integrity Checks',
      'SDLC / STLC',
    ],
  },
  {
    id: 'analytics',
    domain: 'Analytics & SEO',
    description: 'Telemetry instrumentation, search indexing & ranking hygiene.',
    accent: 'neutral',
    skills: [
      'Google Analytics 4 (GA4)',
      'Google Tag Manager (GTM)',
      'Google Search Console (GSC)',
      'Bing Webmaster Tools',
      'Technical SEO & Link Cleanup',
    ],
  },
  {
    id: 'tools',
    domain: 'Tools & Practices',
    description: 'Daily engineering workflow, version control & agile delivery.',
    accent: 'neutral',
    skills: ['Git', 'GitHub', 'Linux', 'VS Code', 'Agile / Scrum'],
  },
]

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: 'Winner, AI Odyssey',
    issuer: 'IIT Kharagpur',
    category: 'Achievement',
    year: '2025',
    featured: true,
  },
  {
    name: 'Internet of Things',
    issuer: 'NPTEL',
    category: 'NPTEL',
  },
  {
    name: 'Data Science for Engineers',
    issuer: 'NPTEL',
    category: 'NPTEL',
  },
  {
    name: 'Soft Skills',
    issuer: 'NPTEL',
    category: 'NPTEL',
  },
  {
    name: 'Python',
    issuer: 'GUVI',
    category: 'Certification',
  },
  {
    name: 'AI India 2.0',
    issuer: 'AI India',
    category: 'Certification',
  },
  {
    name: 'AI Foundations',
    issuer: 'Microsoft',
    category: 'Certification',
  },
]
