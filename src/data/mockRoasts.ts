import type { RoastResult } from "@/types/roast";

export interface SampleResumePreset {
  key: string;
  label: string;
  tag: string;
  fileName: string;
  roast: RoastResult;
}

export const MOCK_ROAST_PRESETS: SampleResumePreset[] = [
  {
    key: "btech-fresher",
    label: "B.Tech 2025 Fresher",
    tag: "Netflix Clone + Canva",
    fileName: "Aarav_Sharma_Final_Final_v3.pdf",
    roast: {
      id: "mock-btech-01",
      file_name: "Aarav_Sharma_Final_Final_v3.pdf",
      score: 34,
      verdict_stamp: "34/100 — INSTANT REJECT",
      persona_badge: "Certified Canva Victim",
      brutal_summary:
        "Bro used a two-column Canva template with a glowing headshot and skill progress bars showing '90% HTML'. Between the Netflix clone and the 18th-century 'I hereby declare' footer, Workday's ATS threw this straight into the digital dustbin before HR even finished their chai.",
      red_flags: [
        {
          id: "rf-1",
          title: "1998 Sarkari Naukri Footer",
          quoted_line:
            "\"Declaration: I hereby declare that all the above information is true to the best of my knowledge.\"",
          roast_comment:
            "This is a tech startup application, not an SBI PO affidavit. Removing this instantly recovers 4 lines of prime real estate and +10 aura.",
          severity: "FATAL",
        },
        {
          id: "rf-2",
          title: "The Tutorial-Hell Netflix Clone",
          quoted_line:
            "\"Netflix Clone using React, TMDB API & Firebase — Built a responsive UI like Netflix with login.\"",
          roast_comment:
            "Every 2025 B.Tech grad on LinkedIn has this exact repo pinned. Zero traffic metrics, zero backend architecture, and 'responsive UI' is literally CSS flexbox.",
          severity: "CRINGE",
        },
        {
          id: "rf-3",
          title: "Delusional Progress Bars & Hobbies",
          quoted_line:
            "\"Skills: C++ [■■■■□ 85%], React [■■■□□ 70%] | Hobbies: Listening to music, Surfing internet\"",
          roast_comment:
            "What does 85% C++ even mean—you don't know pointers? Also, 'surfing internet' stopped being a personality trait in 2009.",
          severity: "DELULU",
        },
      ],
      ats_rewrite: {
        full_name: "AARAV SHARMA",
        contact_line:
          "Bengaluru, India | +91-98XXX-XXXXX | aarav.sharma@email.com | github.com/aaravdev | linkedin.com/in/aaravsharma",
        summary:
          "Final-year B.Tech CSE undergrad with hands-on full-stack experience in TypeScript, Next.js, and PostgreSQL, shipping production APIs and latency-optimized web apps.",
        education: [
          {
            degree: "B.Tech in Computer Science & Engineering",
            institution: "VIT Vellore",
            duration: "2021 – 2025",
            score: "CGPA: 8.42 / 10",
          },
        ],
        experience: [
          {
            role: "Software Engineering Intern",
            company: "FinStack Labs",
            duration: "May 2024 – Jul 2024",
            location: "Remote",
            bullets: [
              "Built and shipped 6 RESTful endpoints in Node.js + Express powering KYC verification for 12,000+ monthly onboarding flows.",
              "Reduced dashboard query latency by 42% (680ms to 390ms) by adding composite PostgreSQL indexes and Redis caching.",
              "Wrote 34 Jest integration tests covering webhook retries, raising payment module test coverage from 48% to 86%.",
            ],
          },
        ],
        projects: [
          {
            name: "StreamPulse — Distributed Video Analytics & Rate-Limited API",
            tech_stack: "Next.js, TypeScript, Redis, PostgreSQL, Docker",
            bullets: [
              "Architected a token-bucket rate limiter in Redis handling 1,200 req/min with <8ms overhead across 3 containerized workers.",
              "Replaced generic static movie cards with server-rendered watchlist analytics and adaptive HLS playback telemetry.",
            ],
          },
          {
            name: "CampusBazaar — Peer-to-Peer Hostel Marketplace",
            tech_stack: "React, Supabase, Tailwind CSS, Razorpay Test Mode",
            bullets: [
              "Onboarded 410+ verified college students using .edu email auth and processed 180+ test escrow listings in 3 weeks.",
            ],
          },
        ],
        skills: [
          {
            category: "Languages",
            items: "TypeScript, JavaScript (ES6+), C++, SQL, Python",
          },
          {
            category: "Frameworks & Data",
            items: "Next.js, React, Node.js, Express, PostgreSQL, Redis, Tailwind CSS",
          },
          {
            category: "Tools & Cloud",
            items: "Git, Docker, Linux, Vercel, AWS EC2, Postman",
          },
        ],
      },
      referral_dm:
        "Hey [First Name]! Saw your recent post on scaling payments at [Company] — super cool work on the API gateway side.\n\nI'm a 2025 CSE grad who interned at FinStack Labs (cut KYC query latency by 42% using Postgres indexing + Redis) and built a Redis rate-limited streaming app. I'm applying for the SDE-1 role (ID: #[JobID]) and would really appreciate a quick referral if my profile fits.\n\nHappy to share my 1-page resume right here — thanks for your time!",
      is_paid: false,
      created_at: new Date().toISOString(),
    },
  },
  {
    key: "service-switcher",
    label: "WITCH-to-Product Switcher",
    tag: "2.5 YOE + 2-Page Essay",
    fileName: "Rohan_Verma_SDE_Resume_2025.pdf",
    roast: {
      id: "mock-switcher-02",
      file_name: "Rohan_Verma_SDE_Resume_2025.pdf",
      score: 52,
      verdict_stamp: "52/100 — TCS BENCH MATERIAL",
      persona_badge: "90-Day Notice Prisoner",
      brutal_summary:
        "You have 2.5 years of real Java/Spring Boot experience, yet your resume reads like an internal timesheet copied from Jira. Two full pages of 'worked on bug fixes and attended daily standups' is why product recruiters ghosted your Naukri profile.",
      red_flags: [
        {
          id: "rf-1",
          title: "Zero Impact, Pure Jira Vibes",
          quoted_line:
            "\"Responsible for developing REST APIs, attending Agile Scrum meetings, and fixing bugs in production.\"",
          roast_comment:
            "Congrats on attending meetings, bro. Product companies hire engineers for throughput, latency, revenue, or reliability—not for surviving daily standups.",
          severity: "FATAL",
        },
        {
          id: "rf-2",
          title: "2-Page Scroll of Doom for 2.5 YOE",
          quoted_line:
            "\"Page 2 of 2: Extracurriculars — Won 2nd prize in college LAN gaming FIFA 2019.\"",
          roast_comment:
            "You're applying for SDE-2 at Razorpay, not hostel sports secretary. Cut the fluff and fit everything razor-sharp onto 1 page.",
          severity: "CRINGE",
        },
        {
          id: "rf-3",
          title: "Buzzword Soup Without Proof",
          quoted_line:
            "\"Tech Stack: Microservices, Kubernetes, Kafka, AI/ML, Blockchain, System Design\"",
          roast_comment:
            "Listing 'System Design' and 'Blockchain' in skills when none of your bullets mention a single queue or service boundary triggers instant interviewer cross-examination.",
          severity: "DELULU",
        },
      ],
      ats_rewrite: {
        full_name: "ROHAN VERMA",
        contact_line:
          "Pune / Bengaluru (Immediate / 30d Buyout) | +91-97XXX-XXXXX | rohan.verma@email.com | github.com/rohanv",
        summary:
          "Backend Software Engineer with 2.5+ years building high-throughput Java/Spring Boot microservices, optimizing SQL pipelines, and migrating legacy banking batch jobs to event-driven architectures.",
        education: [
          {
            degree: "B.E. in Information Technology",
            institution: "MIT Pune",
            duration: "2018 – 2022",
            score: "CGPA: 8.15 / 10",
          },
        ],
        experience: [
          {
            role: "Software Engineer (Backend)",
            company: "Enterprise Client — BFSI Payments Account",
            duration: "Aug 2022 – Present",
            location: "Pune, India",
            bullets: [
              "Re-architected a monolithic settlement cron job into asynchronous Kafka + Spring Boot consumers, cutting nightly reconciliation time from 3.5 hrs to 22 mins.",
              "Built idempotent webhook retry handlers with exponential backoff across 80k+ daily UPI/NEFT status callbacks, reducing failed ledger syncs by 64%.",
              "Eliminated N+1 Hibernate queries on core reporting endpoints, dropping p95 API latency from 1.4s to 240ms under 500 RPS load tests.",
            ],
          },
        ],
        projects: [
          {
            name: "FlashPay Ledger — Idempotent Wallet Engine",
            tech_stack: "Java 17, Spring Boot, PostgreSQL, Kafka, Redis",
            bullets: [
              "Implemented double-entry ledger transactions with optimistic locking and Redis distributed locks to prevent double-spend race conditions under concurrent load.",
            ],
          },
        ],
        skills: [
          {
            category: "Backend & Runtime",
            items: "Java 17, Spring Boot, Microservices, REST, Kafka, Redis",
          },
          {
            category: "Databases & Infra",
            items: "PostgreSQL, MySQL, Docker, AWS (EC2, RDS, SQS), GitHub Actions",
          },
        ],
      },
      referral_dm:
        "Hi [First Name], hope you're doing well! I've been following [Company]'s backend engineering blog—especially how your team handles idempotency at scale.\n\nI'm a backend dev with 2.5 YOE in Java/Spring Boot, Kafka, and PostgreSQL (recently cut nightly BFSI reconciliation from 3.5 hrs to 22 mins and dropped p95 latency by 82%). I noticed an opening for Backend SDE (Job ID: #[JobID]) and have a 30-day buyout option.\n\nWould you be open to referring me if my 1-page resume looks relevant? Thanks a ton!",
      is_paid: false,
      created_at: new Date().toISOString(),
    },
  },
  {
    key: "cooking-dev",
    label: "Actually Solid Dev",
    tag: "78/100 High Scorer",
    fileName: "Ananya_Nair_Product_SDE.pdf",
    roast: {
      id: "mock-solid-03",
      file_name: "Ananya_Nair_Product_SDE.pdf",
      score: 78,
      verdict_stamp: "78/100 — ACTUALLY COOKING",
      persona_badge: "10x Intern Survivor",
      brutal_summary:
        "Okay, respect—no Canva graphics, real production metrics, and clean 1-page structure. You're already beating 85% of the campus crowd, though your summary sounds like ChatGPT wrote it at 2 AM and two project bullets bury the actual numbers.",
      red_flags: [
        {
          id: "rf-1",
          title: "ChatGPT-Core Career Objective",
          quoted_line:
            "\"Passionate and results-driven individual seeking to leverage synergies in a dynamic organization.\"",
          roast_comment:
            "Recruiters can smell 'leverage synergies' from three tabs away. Speak like an engineer who ships code, not a LinkedIn motivational influencer.",
          severity: "CRINGE",
        },
        {
          id: "rf-2",
          title: "Buried Metrics in Project #2",
          quoted_line:
            "\"Built an internal analytics tool used by ops team to track orders faster.\"",
          roast_comment:
            "How many ops folks? How much faster? Without a number, 'faster' reads like 'we added a loading spinner'.",
          severity: "DELULU",
        },
        {
          id: "rf-3",
          title: "Unordered Skill Dump",
          quoted_line:
            "\"Skills: VS Code, MS Word, React, Figma, Next.js, Canva, Python, Git\"",
          roast_comment:
            "Putting 'MS Word' next to 'Next.js' is like listing 'breathing' next to 'marathon runner'. Drop the office tools and group by stack.",
          severity: "CRINGE",
        },
      ],
      ats_rewrite: {
        full_name: "ANANYA NAIR",
        contact_line:
          "Kochi / Bengaluru | +91-96XXX-XXXXX | ananya.nair@email.com | github.com/ananyanair | linkedin.com/in/ananyanair",
        summary:
          "Full-Stack Engineer specializing in React, TypeScript, and Node.js with 2 startup internships shipping customer-facing checkout and ops tooling.",
        education: [
          {
            degree: "B.Tech in Computer Science",
            institution: "NIT Calicut",
            duration: "2021 – 2025",
            score: "CGPA: 8.91 / 10",
          },
        ],
        experience: [
          {
            role: "Frontend Engineering Intern",
            company: "CartPulse (YC W23)",
            duration: "Dec 2024 – Mar 2025",
            location: "Bengaluru",
            bullets: [
              "Rebuilt D2C mobile checkout funnel in Next.js + Tailwind, improving mobile checkout completion by 14% across 45k monthly sessions.",
              "Built an internal ops order-triage dashboard saving 9 support agents ~6 hours/week in manual refund lookups.",
            ],
          },
        ],
        projects: [
          {
            name: "QueryPilot — Natural Language to Safe SQL Playground",
            tech_stack: "Next.js, TypeScript, Postgres, Gemini API",
            bullets: [
              "Built read-only AST query validation preventing destructive writes while executing 500+ user analytical queries cleanly.",
            ],
          },
        ],
        skills: [
          {
            category: "Frontend",
            items: "TypeScript, React, Next.js, Tailwind CSS, Framer Motion",
          },
          {
            category: "Backend & Data",
            items: "Node.js, PostgreSQL, Supabase, REST APIs, Redis",
          },
        ],
      },
      referral_dm:
        "Hey [First Name]! Really enjoyed reading your team's recent launch post at [Company].\n\nI'm a final-year NIT Calicut CS student who recently wrapped a frontend internship at CartPulse (improved mobile checkout completion by 14% across 45k sessions in Next.js). Applying for the Product Engineer / SDE-1 role and would be super grateful for a referral!\n\nAttaching my 1-page resume—thank you!",
      is_paid: false,
      created_at: new Date().toISOString(),
    },
  },
];
