import { useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { LuArrowUpRight, LuCheck, LuCopy } from "react-icons/lu";
import { FaAws, FaCode, FaDownload, FaEnvelope, FaGithub, FaJava, FaLinkedin } from "react-icons/fa";
import {
  SiCplusplus,
  SiDjango,
  SiDocker,
  SiFastapi,
  SiFlutter,
  SiGooglecloud,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiRedis,
  SiSpringboot,
  SiTypescript,
} from "react-icons/si";

// React Bits (reactbits.dev), copied in as source.
import ClickSpark from "./components/ClickSpark/ClickSpark";
import Experience from "./components/Experience";
import GitHubActivity from "./components/GitHubActivity";
import HackathonGallery from "./components/HackathonGallery";
import ProjectGallery from "./components/ProjectGallery";

import ContactForm from "./components/ContactForm/ContactForm";
import useCinematics from "./useCinematics";

import "./App.css";

const AVATAR_URL = "/profile-picture.jpg";
const EMAIL = "karnajeet.gosavi23@vit.edu";
const GITHUB = "https://github.com/kg290";
const LINKEDIN = "https://www.linkedin.com/in/karnajeet-gosavi";

// One painting per chapter, named after the section id it opens with, in scroll order after the hero's:
// a school, a harvest, a tower, the instruments, a spring, two hands that reach.
const SCENES = ["about", "experience", "projects", "skills", "achievements", "contact"];
const art = (name) => ({
  src: `/art/${name}-1920.jpg`,
  srcSet: `/art/${name}-960.jpg 960w, /art/${name}-1920.jpg 1920w`,
  sizes: "100vw",
});

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const CREDITS = [
  { name: "Claude Lorrain", license: "public domain", href: COMMONS + "Claude_Lorrain_-_Seaport_with_the_Embarkation_of_the_Queen_of_Sheba_-_WGA05002.jpg" },
  { name: "Raphael", license: "public domain", href: COMMONS + "%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg" },
  { name: "Pieter Bruegel the Elder", license: "public domain", href: COMMONS + "Pieter_Bruegel_the_Elder-_The_Harvesters_-_Google_Art_Project.jpg" },
  { name: "Pieter Bruegel the Elder", license: "public domain", href: COMMONS + "Pieter_Bruegel_the_Elder_-_The_Tower_of_Babel_(Vienna)_-_Google_Art_Project_-_edited.jpg" },
  { name: "Hans Holbein the Younger", license: "public domain", href: COMMONS + "Hans_Holbein_the_Younger_-_The_Ambassadors_-_Google_Art_Project.jpg" },
  { name: "Sandro Botticelli", license: "public domain", href: COMMONS + "Sandro_Botticelli_-_La_Primavera_-_Google_Art_Project.jpg" },
  { name: "Michelangelo", license: "public domain", href: COMMONS + "'Adam's_Creation_Sistine_Chapel_ceiling'_by_Michelangelo_JBU33cut.jpg" },
];

const NAV_ITEMS = [
  { label: "About", link: "#about" },
  { label: "Experience", link: "#experience" },
  { label: "Projects", link: "#projects" },
  { label: "Achievements", link: "#achievements" },
];

const RESUME_OPTIONS = [
  { label: "AI/ML Resume", href: "/resume/Karnajeet_Gosavi_AI_ML_Resume.pdf" },
  { label: "Full Stack Resume", href: "/resume/Karnajeet_Gosavi_Full_Stack_Resume.pdf" },
  { label: "Security and Systems Resume", href: "/resume/Karnajeet_Gosavi_Security_Systems_Resume.pdf" },
];

const PROJECTS = [
  {
    id: "borough",
    title: "Little Borough",
    preview: "/projects/little-borough.webp",
    alt: "A metro train passes cafés and pedestrians on Balewadi High Street in a pixel-art Pune.",
    caption: "Explore Pune’s Baner neighbourhood on foot, by road or aboard the metro in a free-roaming pixel-art game.",
    problem: "How do you make a real neighbourhood fun to explore while keeping its streets and businesses useful to visitors?",
    approach: "The game pairs a street map with pixel-art scenes, playable routes and a searchable guide to local shops and cafés.",
    outcome: "Players can plan a walk, drive across town, photograph a stop and return to saved places on desktop or mobile.",
    tech: ["JavaScript", "Canvas", "OpenStreetMap", "Colyseus"],
    link: "https://github.com/kg290/little-borough",
    demo: {
      href: "https://little-borough-bice.vercel.app/",
      label: "Play Little Borough",
      teaser: "Explore the game",
    },
  },
  {
    id: "crowdcompute",
    title: "CrowdCompute",
    preview: "/projects/crowdcompute.png",
    alt: "CrowdCompute’s model picker shows a teapot split between a wireframe and a glazed clay render.",
    caption: "Scan a QR code and use your phone to help render a shared 3D scene.",
    problem: "How can a group render one image together when people can leave halfway through?",
    approach: "Each browser renders a few tiles. The presenter assembles the image as tiles arrive, and the server reassigns unfinished work when someone leaves.",
    outcome: "In a local test, 25 of 100 simulated contributors disconnected. The group still finished all 2,304 tiles, and the image matched a CPU replay pixel for pixel.",
    tech: ["TypeScript", "WebGPU", "Web Workers", "WebSockets", "Node.js"],
    link: "https://github.com/kg290/CrowdCompute",
    demo: { href: "https://crowdcompute.vercel.app/", label: "Try CrowdCompute" },
  },
  {
    id: "diffwren",
    title: "Diffwren",
    preview: "/projects/diffwren.png",
    alt: "Diffwren compares agenda exports and flags session 7 missing from the proposed change.",
    caption: "Find regressions that passing tests miss before opening a pull request.",
    problem: "A change to sort an agenda passed its tests but dropped a session when two titles differed only by case.",
    approach: "Diffwren traces a change through the code that uses it, then compares the original and revised behavior on the same input.",
    outcome: "In the demo, the comparison exposed the missing session. Repeating it after the fix confirmed that both sessions survived the sort.",
    tech: ["Python", "Git", "Codex", "Claude Code"],
    link: "https://github.com/kg290/diffwren",
  },
  {
    title: "InvoX Invoice Financing Platform",
    id: "invox",
    preview: "/projects/invox.png",
    alt: "InvoX landing page with invoice submission and marketplace links.",
    credit: "The figures in this screenshot are sample data from the InvoX demo.",
    caption: "Connect vendors with lenders while invoices await payment.",
    problem: "Vendors may need working capital before a customer pays an invoice.",
    approach: "OCR extracts the invoice details. The platform checks the document and vendor before listing the invoice for lenders.",
    outcome: "Vendors can submit an invoice, compare bids and track funding in one place.",
    tech: ["Next.js", "React", "TypeScript", "FastAPI", "PostgreSQL", "Razorpay", "Docker"],
    link: "https://github.com/kg290/invox-invoice-financing-platform",
  },
  {
    title: "Honey Proxy Deception Firewall",
    id: "honey",
    preview: "/projects/honey-proxy.webp",
    alt: "Honey Proxy dashboard showing traffic across the storefront and honeypot.",
    caption: "Follow suspicious sessions from a storefront into a monitored decoy.",
    problem: "Blocking a suspicious request hides what the visitor would have tried next.",
    approach: "A Flask proxy scores each session and routes suspicious traffic to a decoy that remembers the visitor across requests.",
    outcome: "The dashboard shows normal traffic, routing decisions and activity inside the decoy side by side.",
    tech: ["Python", "Flask", "React", "TypeScript", "SQLAlchemy", "Docker"],
    link: "https://github.com/kg290/honey-proxy-deception-firewall",
  },
  {
    title: "Anti-Fingerprint Instruction Shuffler",
    id: "afis",
    report: "https://github.com/kg290/anti-fingerprint-instruction-shuffler/blob/main/document.md#representative-output-equivalence",
    samples: [
      ["Full IR", 26, 26],
      ["CFG loop", 15, 15],
      ["Branch-heavy", 101, 101],
    ],
    caption: "Rearrange program instructions and verify the result stays the same.",
    problem: "Reordering instructions can silently change a program’s output when one calculation depends on another.",
    approach: "The C++17 pipeline tracks dependencies, rearranges independent instructions and renames registers before comparing outputs.",
    outcome: "All 22 checks passed in the project’s verification suite.",
    tech: ["C++17", "Compiler Backend", "Register Renaming", "Security"],
    link: "https://github.com/kg290/anti-fingerprint-instruction-shuffler",
  },
  {
    title: "Whistlechain",
    id: "whistlechain",
    preview: "/projects/whistlechain.png",
    alt: "Whistlechain home screen with options to submit evidence and learn how reporting works.",
    caption: "Track an anonymous report from submission to a verified verdict.",
    problem: "A whistleblower needs a way to follow a complaint without attaching a personal identity.",
    approach: "The prototype pairs encrypted evidence with a demo wallet on Algorand. Inspectors commit their verdicts before revealing them.",
    outcome: "Reporters can follow a case through review and see how the inspectors reached a decision.",
    tech: ["Python", "TypeScript", "FastAPI", "React", "Algorand SDK"],
    link: "https://github.com/kg290/Whistlechain",
  },
  {
    title: "Offroad Semantic Scene Segmentation",
    id: "offroad",
    preview: "/projects/offroad.webp",
    alt: "Four desert scenes compared with their reference masks and model predictions.",
    credit: "Input, ground truth and prediction from left to right. Team DDOS_ME, Hack For Green Bharat with Duality AI.",
    caption: "Identify terrain and obstacles in synthetic desert scenes.",
    problem: "An offroad vehicle has to distinguish open ground from rocks and vegetation without road markings.",
    approach: "Our team trained DeepLabV3+ with a ResNet-101 backbone on synthetic terrain from Duality AI.",
    outcome: "The model scored 0.6501 mean intersection over union across the seven classes present in the test set.",
    tech: ["Python", "PyTorch", "DeepLabV3+", "ResNet-101", "CUDA"],
    link: "https://github.com/kg290/Offroad-Semantic-Scene-Segmentation",
  },
];

const LOGOS = [
  [<SiPython />, "Python"],
  [<SiTypescript />, "TypeScript"],
  [<SiJavascript />, "JavaScript"],
  [<FaJava />, "Java"],
  [<SiCplusplus />, "C++"],
  [<SiPytorch />, "PyTorch"],
  [<SiReact />, "React"],
  [<SiNextdotjs />, "Next.js"],
  [<SiFlutter />, "Flutter"],
  [<SiNodedotjs />, "Node.js"],
  [<SiDjango />, "Django"],
  [<SiFastapi />, "FastAPI"],
  [<SiSpringboot />, "Spring Boot"],
  [<SiPostgresql />, "PostgreSQL"],
  [<SiMysql />, "MySQL"],
  [<SiMongodb />, "MongoDB"],
  [<SiRedis />, "Redis"],
  [<FaAws />, "AWS"],
  [<SiGooglecloud />, "GCP"],
  [<SiDocker />, "Docker"],
].map(([node, title]) => ({ node, title }));

// The WebGL and canvas components need plain rgb values, so a theme token is painted to one pixel and read back.
function token(name, fallback) {
  try {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return fallback;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  } catch {
    // Privacy settings can block canvas readback.
    return fallback;
  }
}

const TECH_ICON = {
  Python: <SiPython />,
  TypeScript: <SiTypescript />,
  JavaScript: <SiJavascript />,
  Java: <FaJava />,
  "C++": <SiCplusplus />,
  "React.js": <SiReact />,
  "Next.js": <SiNextdotjs />,
  Flutter: <SiFlutter />,
  "Node.js": <SiNodedotjs />,
  Django: <SiDjango />,
  "Spring Boot": <SiSpringboot />,
  "REST API Development": <FaCode />,
  PostgreSQL: <SiPostgresql />,
  MySQL: <SiMysql />,
  MongoDB: <SiMongodb />,
  Redis: <SiRedis />,
  "AWS (EC2, S3, Lambda)": <FaAws />,
  GCP: <SiGooglecloud />,
  "Docker Compose": <SiDocker />,
};

const SKILL_CATEGORIES = [
  { title: "Programming", items: ["Python", "TypeScript", "JavaScript", "Java", "C++"] },
  { title: "Frontend", items: ["React.js", "Next.js", "Flutter"] },
  { title: "Backend", items: ["Node.js", "Django", "Spring Boot", "REST API Development"] },
  { title: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB", "Redis"] },
  { title: "Cloud and DevOps", items: ["AWS (EC2, S3, Lambda)", "GCP", "Docker Compose"] },
];

const PUBLICATIONS = [
  {
    title:
      "Perspective-Powered Personalized News Aggregator: Multi-Dimensional News Analysis and Adaptation",
    year: 2025,
    venue: "ICONAT, IEEE",
    link: "https://ieeexplore.ieee.org/document/11362604/",
  },
  {
    title: "ML Algorithm Benchmarking for Weather Prediction Across India",
    year: 2024,
    venue: "ICCPCT, IEEE",
    link: "https://ieeexplore.ieee.org/document/10673211/",
  },
  {
    title: "Smart Retail Shelf for Effective Inventory Management",
    year: 2024,
    venue: "RTET, The Grenze",
    link: "https://thegrenze.com/index.php?display=page&view=journalabstract&absid=4066&id=8",
  },
];

const CERTIFICATIONS = [
  {
    subject: "Generative AI Professional",
    issuer: "Oracle Cloud Infrastructure, 2025",
    title: "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional",
    preview: "/previews/generative-ai.jpg",
    link: "/certifications/generative-ai.pdf",
  },
  {
    subject: "Observability Professional",
    issuer: "Oracle Cloud Infrastructure, 2025",
    title: "Oracle Cloud Infrastructure 2025 Certified Observability Professional",
    preview: "/previews/cloudobsproff.jpg",
    link: "/certifications/cloudobsproff.pdf",
  },
  {
    subject: "DevOps and Software Engineering",
    issuer: "IBM, 2025",
    title: "IBM DevOps and Software Engineering Professional Certificate",
    preview: "/previews/md3121.jpg",
    link: "/certifications/md3121.pdf",
  },
];

const ABOUT_PARAGRAPHS = [
  "I am Karnajeet Gosavi, a B.Tech Computer Science student at VIT Pune (2023–2027), focused on software engineering.",
  "I build full-stack applications and developer tools. A lot of my open-source work starts with a bug report. I trace the problem through the code, work out why it happens, and write a test that catches it. That work takes me across languages and codebases, from command-line tools to scientific software.",
];

const HACKATHON_HIGHLIGHTS = [
  { label: "Finalist", items: ["Bajaj HackRX 2025", "Innerve X", "Project Morpheus", "Rift 2026"] },
  { label: "Qualified", items: ["SIH", "Ctrl+Space", "Genesis 5"] },
  { label: "Participation", items: ["E-Rakshya IITD", "GameTrade", "NextGenAI", "VoyageHack", "HackOn With Amazon"] },
];

// The contribution snake my GitHub profile already generates daily (Platane/snk), recoloured for this page.
const SNAKE_URL = "https://raw.githubusercontent.com/kg290/kg290/output/github-contribution-grid-snake-dark.svg";
// An <img> cannot be styled from outside, so the palette is appended to the SVG itself; a later :root wins.
const SNAKE_THEME = `<style>:root{--cb:oklch(92% 0.06 85 / 0.08);--ce:oklch(92% 0.06 85 / 0.07);--c0:oklch(92% 0.06 85 / 0.07);--c1:oklch(42% 0.07 70);--c2:oklch(58% 0.085 70);--c3:oklch(74% 0.09 75);--c4:oklch(90% 0.05 88);--cs:oklch(83% 0.095 62)}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style></svg>`;

function ContributionSnake() {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let url;
    let live = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    fetch(SNAKE_URL, { signal: controller.signal })
      .then((res) => (res.ok ? res.text() : Promise.reject(res.status)))
      .then((svg) => {
        if (!live) return;
        const end = svg.lastIndexOf("</svg>");
        if (end < 0) throw new Error("not an svg");
        url = URL.createObjectURL(new Blob([svg.slice(0, end) + SNAKE_THEME], { type: "image/svg+xml" }));
        setSrc(url);
      })
      // Fall back to the file as GitHub serves it: wrong colours beat an empty frame.
      .catch(() => live && setSrc(controller.signal.aborted ? "" : SNAKE_URL))
      .finally(() => clearTimeout(timeout));
    return () => {
      live = false;
      clearTimeout(timeout);
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  return (
    <a className="snake" href={GITHUB} aria-label="View my GitHub contribution history" target="_blank" rel="noreferrer" data-rise>
      {src === "" && <span>View my GitHub contribution history ↗</span>}
      {src && <img src={src} alt="A snake eating a year of my GitHub contributions" width="880" height="192" decoding="async"
        onError={() => setSrc(src === SNAKE_URL ? "" : SNAKE_URL)} />}
    </a>
  );
}

function ContactEmail() {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setNotice("Copied");
    } catch {
      setNotice("Select the address to copy it");
    }
  }

  return (
    <div className="contact__email">
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copyAddress}>
        {notice === "Copied" ? <LuCheck aria-hidden="true" /> : <LuCopy aria-hidden="true" />}
      </button>
      <span role="status">{notice}</span>
    </div>
  );
}

function App() {
  const [isResumeMenuOpen, setIsResumeMenuOpen] = useState(false);
  const [resumeMenuUp, setResumeMenuUp] = useState(false);
  const resumeMenuRef = useRef(null);

  useCinematics();

  const [{ apricot, periwinkle }] = useState(() => ({
    apricot: token("--color-accent-2", "#f4ba87"),
    periwinkle: token("--color-accent", "#ecddb9"),
  }));

  useEffect(() => {
    if (!isResumeMenuOpen) return;

    const closeOutside = (event) => {
      if (!resumeMenuRef.current?.contains(event.target)) {
        setIsResumeMenuOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsResumeMenuOpen(false);
        resumeMenuRef.current?.querySelector("button")?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isResumeMenuOpen]);

  return (
    <ClickSpark sparkColor={apricot} sparkCount={10} sparkRadius={28} sparkSize={12}>
      <div className="scene" aria-hidden="true">
        <div className="scene__cam">
          <img className="scene__shot" {...art("hero")} width="1920" height="1460" alt="" fetchPriority="high" />
          <div className="scene__sun" />
          {SCENES.map((name) => (
            <div key={name} className="scene__shot" data-chapter={`#${name}`}>
              <img className="scene__ghost" src={`/art/${name}-ghost.jpg`} alt="" decoding="async" fetchPriority="low" />
              <img className="scene__color" {...art(name)} alt="" decoding="async" fetchPriority="low" />
            </div>
          ))}
        </div>
        <div className="scene__grade" />
      </div>

      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="nav">
        <div className="nav__bar glass">
          <a className="nav__mark" href="#hero" aria-label="Karnajeet Gosavi, back to top">
            Karnajeet Gosavi
          </a>
          <nav aria-label="Sections">
            <ul className="nav__links">
              {NAV_ITEMS.map((item) => (
                <li key={item.link}>
                  <a href={item.link}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <a className="btn btn--small" href="#contact">
            Contact
          </a>
          <span className="nav__progress" aria-hidden="true" />
        </div>
      </header>

      <main id="main" className="day">
        <section id="hero" className="hero">
          <div className="hero__scrim" aria-hidden="true" />

          <div className="container hero__grid">
            <div className="hero__text">
              <p className="eyebrow">Software Engineer</p>
              <h1>
                <span className="line">Karnajeet Gosavi</span> <span className="line">builds systems</span>{" "}
                <span className="line line--accent">that ship.</span>
              </h1>
              <p className="lead">
                Software Development Intern at Syngenta, B.Tech CSE student at VIT Pune.
              </p>

              <div className="hero__cta">
                <a className="btn" href="#projects">
                  View Projects
                </a>

                <div className="resume-download-wrap" ref={resumeMenuRef}>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    aria-expanded={isResumeMenuOpen}
                    onClick={(event) => {
                      // Opens upward only when the menu (about 170px) would run off the bottom of the screen.
                      setResumeMenuUp(window.innerHeight - event.currentTarget.getBoundingClientRect().bottom < 170);
                      setIsResumeMenuOpen((open) => !open);
                    }}
                  >
                    <FaDownload aria-hidden="true" />
                    Download Resume
                  </button>

                  {isResumeMenuOpen && (
                    <div className={`resume-menu${resumeMenuUp ? " resume-menu--up" : ""}`} role="group" aria-label="Resume downloads">
                      {RESUME_OPTIONS.map((resume) => (
                        <a
                          key={resume.href}
                          className="resume-menu-link"
                          href={resume.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsResumeMenuOpen(false)}
                        >
                          {resume.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <nav className="hero-chart" aria-label="Profiles and contact">
              <svg viewBox="0 0 400 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path className="hero-chart__course" d="M6 8 C19 27 67 25 60 64 S30 123 87 136 Q143 146 144 160 C145 205 54 202 72 256 Q79 284 41 313" />
              </svg>
              <svg className="hero-chart__compass" viewBox="-32 -40 64 72" aria-hidden="true" focusable="false">
                <text y="-28" textAnchor="middle">N</text>
                <circle r="16" fill="none" stroke="currentColor" />
                <path d="M0 -24 4 -4 23 0 4 4 0 24 -4 4 -23 0 -4 -4Z" fill="none" stroke="currentColor" />
                <path d="M0 -24 4 -4 0 0ZM23 0 4 4 0 0ZM0 24 -4 4 0 0ZM-23 0 -4 -4 0 0Z" fill="currentColor" />
              </svg>
              <ul>
                <li>
                  <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                    <FaGithub size={20} aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                </li>
                <li>
                  <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                    <FaLinkedin size={20} aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                </li>
                <li>
                  <a href="#contact">
                    <FaEnvelope size={20} aria-hidden="true" />
                    <span>Contact Me</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container about panel">
            <div className="about__text">
              <h2 className="visually-hidden">About Me</h2>
              <p className="statement">
                {ABOUT_PARAGRAPHS[0].split(" ").map((word, idx) => (
                  <span className="w" key={idx}>
                    {word}{" "}
                  </span>
                ))}
              </p>
              <p className="lead" data-rise>
                {ABOUT_PARAGRAPHS[1]}
              </p>
            </div>

            <figure className="about__portrait" data-clip="still">
              <img
                src={AVATAR_URL}
                alt="Karnajeet Gosavi"
                width="708"
                height="718"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        <GitHubActivity>
          <ContributionSnake />
        </GitHubActivity>

        <Experience />

        <section id="projects" className="section panel">
          <div className="container">
            <h2>Projects</h2>
            <ProjectGallery projects={PROJECTS} apricot={apricot} periwinkle={periwinkle} />
          </div>
        </section>

        <section id="skills" className="section">
          <div className="container split stack panel">
            <div className="split__head" data-rise>
              <h2>Tech Stack</h2>
            </div>
            <dl className="stack__rows">
              {SKILL_CATEGORIES.map((cat) => (
                <div key={cat.title} data-rise>
                  <dt>{cat.title}</dt>
                  <dd>
                    <ul className="stack__tools">
                      {cat.items.map((item) => (
                        <li key={item}>
                          {TECH_ICON[item]}
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="stack__loop" role="region" aria-label="Technologies">
            {/* Two copies slide left by half their width, so the strip loops without a seam. */}
            <div className="stack__track">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy ? true : undefined}>
                  {LOGOS.map(({ node, title }) => (
                    <li key={title} title={title}>
                      {node}
                      <span className="visually-hidden">{title}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <section id="achievements" className="section">
          <div className="container record panel">
            <div className="record__intro">
              <div className="record__head" data-rise>
                <h2>Achievements</h2>
                <p className="record__role">
                  <span>2025</span>
                  Technical and Associate Secretary of MLSC and the Student Development Club.
                </p>
                <h3>Hackathons</h3>
                <ul className="highlights">
                  {HACKATHON_HIGHLIGHTS.map((group) => (
                    <li key={group.label}>
                      <span className="eyebrow">{group.label}</span>
                      <ul className="tags">
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
              <HackathonGallery />
            </div>

            <div className="record__catalogue">
              {[
                { heading: "Certifications", entries: CERTIFICATIONS },
                { heading: "Publications", entries: PUBLICATIONS },
              ].map(({ heading, entries }) => (
                <section key={heading} id={heading.toLowerCase()}>
                  <h3>{heading}</h3>
                  <ol>
                    {entries.map(entry => (
                      <li key={entry.link}>
                        <a href={entry.link} target="_blank" rel="noopener noreferrer"
                          aria-label={entry.preview ? `${entry.title} (PDF, opens in a new tab)` : undefined}>
                          {entry.preview ? (
                            <img src={entry.preview} alt="" width="352" height="272" loading="lazy" decoding="async"
                              onError={event => { event.currentTarget.hidden = true; }} />
                          ) : (
                            <span className="catalogue__year">{entry.year}</span>
                          )}
                          <span className="catalogue__title">{entry.subject ?? entry.title}</span>
                          <span className="catalogue__source">{entry.issuer ?? entry.venue}</span>
                          <LuArrowUpRight className="catalogue__arrow" aria-hidden="true" />
                          {!entry.preview && <span className="visually-hidden">Opens in a new tab</span>}
                        </a>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section contact night" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact__postcard">
              <div className="contact__head">
                <h2 id="contact-title">Get in touch</h2>
                <p>I’m open to internships, full-time roles and collaborations on software projects.</p>
                <ContactEmail />
                <div className="contact__links">
                  <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                    <FaGithub aria-hidden="true" /> GitHub <LuArrowUpRight aria-hidden="true" />
                  </a>
                  <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                    <FaLinkedin aria-hidden="true" /> LinkedIn <LuArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__grid">
          <p className="footer__mark">Karnajeet Gosavi</p>
          <div className="footer__contact">
            <a className="footer__availability" href="#contact">Open to internships and full-time roles</a>
            <div className="footer__socials">
              <a href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <FaGithub size={18} aria-hidden="true" />
              </a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <FaLinkedin size={18} aria-hidden="true" />
              </a>
              <a href={`mailto:${EMAIL}`} aria-label="Email">
                <FaEnvelope size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
          <p>&copy; {new Date().getFullYear()} Karnajeet Gosavi. All rights reserved.</p>
          <p data-credits>
            Paintings:{" "}
            {CREDITS.map((credit, idx) => (
              <span key={credit.href}>
                {idx > 0 && ", "}
                <a href={credit.href} target="_blank" rel="noopener noreferrer">
                  {credit.name}
                </a>{" "}
                ({credit.license})
              </span>
            ))}
            , Wikimedia Commons
          </p>
        </div>
      </footer>

      <div className="cursor" aria-hidden="true">
        <span />
      </div>

      {import.meta.env.VERCEL && <Analytics />}
    </ClickSpark>
  );
}

export default App;
