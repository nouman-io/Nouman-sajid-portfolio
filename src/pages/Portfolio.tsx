import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa6";
import { config } from "../config";
import {
  BuilderPass,
  BuildRing,
  ClosingPortal,
  HeroDeck,
  PortraitImage,
  ProjectVisual,
  WildanBackdrop,
} from "../components/PortfolioWidgets";
import "./Portfolio.css";

const MARQUEE_PHRASES = [
  "agentic workflows",
  "tech platforms",
  "SEO crawlers",
  "web platforms",
  "ML health systems",
];

function getGitHubRepo(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/^https?:\/\/github\.com\/([^/]+\/[^/?#]+)\/?$/i);
  return match ? match[1] : null;
}

export default function Portfolio() {
  const pageRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);
  const chipInnerRef = useRef<HTMLSpanElement>(null);

  const heroProjects = config.projects.slice(0, 5);
  const [heroIndex, setHeroIndex] = useState(0);
  const [chipIndex, setChipIndex] = useState(0);
  const [activeNav, setActiveNav] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [repoStars, setRepoStars] = useState<Record<string, number>>({});

  const activeHero = heroProjects[heroIndex];
  const chipLeaving = heroIndex !== chipIndex;

  useEffect(() => {
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const repos = config.projects
      .map((project) => getGitHubRepo(project.github))
      .filter((repo): repo is string => Boolean(repo));

    repos.forEach((repo) => {
      fetch(`https://api.github.com/repos/${repo}`, {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (typeof data?.stargazers_count === "number") {
            setRepoStars((prev) => ({
              ...prev,
              [repo]: data.stargazers_count,
            }));
          }
        })
        .catch(() => {
          // Keep fallback star count if GitHub API is unavailable or rate-limited.
        });
    });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (heroIndex === chipIndex) return;
    const timer = window.setTimeout(() => setChipIndex(heroIndex), 240);
    return () => window.clearTimeout(timer);
  }, [heroIndex, chipIndex]);

  useEffect(() => {
    if (chipRef.current && chipInnerRef.current) {
      chipRef.current.style.width = `${chipInnerRef.current.offsetWidth}px`;
    }
  }, [chipIndex]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const eligible = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches;

    if (eligible) {
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({
          autoRaf: true,
          lerp: 0.12,
          smoothWheel: true,
          syncTouch: false,
          allowNestedScroll: true,
        });
        cleanup = () => lenis.destroy();
      });
    }

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  useEffect(() => {
    const updateScrollVar = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / 160));
      pageRef.current?.style.setProperty("--p", p.toFixed(3));
    };
    updateScrollVar();
    window.addEventListener("scroll", updateScrollVar, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollVar);
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const navIds = ["work", "recognition", "about", "changelog"];
    const navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    navIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });

    return () => {
      navObserver.disconnect();
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(config.contact.email);
      setCopyStatus("Email copied to clipboard");
    } catch {
      setCopyStatus(`Copy address: ${config.contact.email}`);
    }
  }

  return (
    <div ref={pageRef} className="ns-page" id="top">
      <a className="ns-skip" href="#main-content">
        Skip to content
      </a>

      <WildanBackdrop />

      <nav className="ns-nav" aria-label="Primary">
        <a
          className="ns-nav-link"
          href="#work"
          aria-current={activeNav === "work" ? "true" : undefined}
        >
          Work
        </a>
        <a
          className="ns-nav-link"
          href="#recognition"
          aria-current={activeNav === "recognition" ? "true" : undefined}
        >
          Record
        </a>
        <a
          className="ns-nav-link"
          href="#about"
          aria-current={activeNav === "about" ? "true" : undefined}
        >
          About
        </a>
        <a
          className="ns-nav-link"
          href="#changelog"
          aria-current={activeNav === "changelog" ? "true" : undefined}
        >
          Changelog
        </a>
        <span className="ns-nav-sep" aria-hidden="true" />
        <a className="ns-nav-cta" href={`mailto:${config.contact.email}`}>
          Work with me
        </a>
        <span className="ns-nav-progress" aria-hidden="true" />
      </nav>

      <main id="main-content">
        {/* 1. Framed Hero */}
        <div className="ns-hero-wrap">
          <section className="ns-hero" aria-labelledby="hero-title">
            <a className="ns-hero-name" href="#top">
              {config.developer.fullName}
            </a>

            <div className="ns-hero-inner">
              <h1 id="hero-title" className="ns-hero-title">
                <span className="ns-hero-line">
                  <span>I build</span>
                </span>
                <span className="ns-hero-line">
                  <span
                    ref={chipRef}
                    className="ns-chip"
                    data-leaving={chipLeaving ? "true" : undefined}
                  >
                    <span ref={chipInnerRef} className="ns-chip-inner">
                      <span className="ns-chip-text">
                        {heroProjects[chipIndex].chip}
                      </span>
                    </span>
                  </span>
                </span>
                <span className="ns-hero-line">
                  <span className="ns-muted">end to end.</span>
                </span>
              </h1>

              <HeroDeck
                projects={heroProjects}
                activeIndex={heroIndex}
                onSelect={setHeroIndex}
              />

              <div className="ns-hero-copy">
                <p className="ns-hero-lede">
                  <b>Full-stack &amp; agentic AI engineer</b> in{" "}
                  <b>{config.social.location}</b>. I bridge Python multi-agent
                  backends with Next.js and React products from first sketch to
                  production.
                </p>
                <div className="ns-hero-ctas">
                  <a
                    className="ns-btn ns-btn-solid"
                    href={`mailto:${config.contact.email}`}
                  >
                    Email me
                  </a>
                  <a className="ns-btn ns-btn-soft" href="#work">
                    See the work
                  </a>
                  <a
                    className="ns-btn ns-btn-soft"
                    href="/CV/Nouman_Sajid_Resume.pdf"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Resume <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              <div className="ns-hero-base">
                <div className="ns-hero-socials" aria-label="Social profiles">
                  <a
                    className="ns-social-tile ns-social-github"
                    href={config.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    title="GitHub"
                  >
                    <FaGithub size={20} aria-hidden="true" />
                  </a>
                  <a
                    className="ns-social-tile ns-social-instagram"
                    href={config.contact.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    title="Instagram"
                  >
                    <FaInstagram size={20} aria-hidden="true" />
                  </a>
                  <a
                    className="ns-social-tile ns-social-linkedin"
                    href={config.contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                  >
                    <FaLinkedin size={20} aria-hidden="true" />
                  </a>
                  <a
                    className="ns-social-tile ns-social-facebook"
                    href={config.contact.facebook}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    title="Facebook"
                  >
                    <FaFacebookF size={19} aria-hidden="true" />
                  </a>
                  <a
                    className="ns-social-tile ns-social-gmail"
                    href={`mailto:${config.contact.email}`}
                    aria-label="Gmail"
                    title={`Email ${config.contact.email}`}
                  >
                    <svg
                      viewBox="0 0 48 48"
                      width="22"
                      height="22"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path
                        fill="#4285f4"
                        d="M4.5 16.5v20.25A2.25 2.25 0 0 0 6.75 39H12V22.875L4.5 16.5z"
                      />
                      <path
                        fill="#34a853"
                        d="M43.5 16.5v20.25A2.25 2.25 0 0 1 41.25 39H36V22.875l7.5-6.375z"
                      />
                      <path
                        fill="#fbbc04"
                        d="M36 22.875V12l7.5-5.625a3 3 0 0 1 0 10.125L36 22.875z"
                      />
                      <path
                        fill="#ea4335"
                        d="M12 22.875V12l12 9 12-9v10.875l-12 9-12-9z"
                      />
                      <path
                        fill="#c5221f"
                        d="M4.5 16.5a3 3 0 0 1 0-10.125L12 12v10.875L4.5 16.5z"
                      />
                    </svg>
                  </a>
                </div>
                <p className="ns-hero-proof" aria-live="polite">
                  <strong>{activeHero.title}</strong>
                  <i aria-hidden="true">·</i>
                  <span>{activeHero.proof}</span>
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* 2. Afterglow Capability Marquee Band */}
        <section
          className="ns-band"
          aria-label="What I build"
          data-backdrop="afterglow"
        >
          <div className="ns-band-spill" aria-hidden="true" />
          <p className="sr-only">
            I build {MARQUEE_PHRASES.join(", ")}.
          </p>
          <div className="ns-band-track" aria-hidden="true">
            {[0, 1].map((dup) => (
              <div key={dup} className="ns-band-run">
                {MARQUEE_PHRASES.map((phrase) => (
                  <span key={`${dup}-${phrase}`} className="ns-band-item">
                    <span className="ns-band-lead">I build</span>
                    <span className="ns-band-glow">{phrase}</span>
                    <span className="ns-band-dot" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 3. Selected Work */}
        <section
          id="work"
          className="ns-work"
          aria-labelledby="work-title"
          data-backdrop="gallery"
        >
          <header className="ns-work-head">
            <p className="ns-work-kicker">
              Selected work <i aria-hidden="true">·</i> 2025–2026
            </p>
            <h2 id="work-title" className="ns-work-title">
              Six systems, <span className="ns-muted">built to ship.</span>
            </h2>
          </header>

          <ol className="ns-work-list">
            {config.projects.map((project, index) => {
              const primaryHref =
                project.link || project.github || config.contact.github;
              const primaryLabel = project.link ? "Visit live" : "View source";
              const githubRepo = getGitHubRepo(project.github);
              const liveStars = githubRepo ? repoStars[githubRepo] : undefined;
              const starCount =
                typeof liveStars === "number"
                  ? liveStars
                  : project.githubStars;

              return (
                <li
                  key={project.id}
                  id={`case-${project.slug}`}
                  className="ns-case"
                  style={{ "--i": index } as CSSProperties}
                >
                  <article
                    className="ns-case-card"
                    aria-labelledby={`title-${project.slug}`}
                  >
                    <div
                      className="ns-case-media"
                      data-accent={project.accent}
                    >
                      <div className="ns-case-poster" aria-hidden="true" />
                      <div
                        className="ns-case-stage"
                        data-mode={project.imageMode}
                      >
                        <ProjectVisual
                          project={project}
                          eager={index === 0}
                          index={index}
                        />
                      </div>
                      <div className="ns-case-scrim" aria-hidden="true" />
                    </div>

                    <div className="ns-case-panel">
                      <div className="ns-case-meta">
                        <div className="ns-case-meta-row">
                          <span className="ns-case-count">
                            {String(index + 1).padStart(2, "0")} /{" "}
                            {String(config.projects.length).padStart(2, "0")}
                          </span>
                          <i aria-hidden="true">·</i>
                          <span>{project.year}</span>
                          <i aria-hidden="true">·</i>
                          <span className="ns-case-role">{project.role}</span>
                        </div>
                        <span
                          className="ns-status"
                          data-kind={project.statusKind}
                        >
                          {project.statusLabel}
                        </span>
                      </div>

                      <div className="ns-case-body">
                        <p className="ns-case-role-line">{project.role}</p>
                        <h3 id={`title-${project.slug}`} className="ns-case-name">
                          {project.title}
                        </h3>
                        <p className="ns-case-one">
                          {project.oneLine}{" "}
                          <strong>{project.highlight}</strong>
                        </p>
                        <p className="ns-case-proof">
                          <span className="ns-case-star" aria-hidden="true">
                            ★
                          </span>
                          <span>{project.proof}</span>
                        </p>
                        <div className="ns-case-links">
                          <a
                            className="ns-case-primary"
                            href={primaryHref}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {primaryLabel}
                            <ArrowUpRight
                              size={15}
                              className="ns-arrow-diag"
                              aria-hidden="true"
                            />
                          </a>
                          {project.link && project.github && (
                            <a
                              className="ns-case-secondary"
                              href={project.github}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Code
                              <ArrowUpRight
                                size={15}
                                className="ns-arrow-diag"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          {githubRepo &&
                            typeof starCount === "number" &&
                            starCount > 0 && (
                              <a
                                className="ns-case-secondary ns-case-stars"
                                href={`${project.github}/stargazers`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <FaGithub size={16} aria-hidden="true" />
                                <span>
                                  {starCount.toLocaleString()}{" "}
                                  {starCount === 1 ? "star" : "stars"} on GitHub
                                </span>
                              </a>
                            )}
                        </div>
                      </div>

                      <div className="ns-case-foot">
                        <ol className="ns-case-steps">
                          {project.steps.map((step, stepIndex) => (
                            <li key={step} className="ns-case-step">
                              <span className="ns-step-num" aria-hidden="true">
                                {stepIndex + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                        <p className="ns-case-scope">{project.scope}</p>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 4. On the Record — Experience, Certifications & Stack */}
        <section
          id="recognition"
          className="ns-record"
          aria-labelledby="recognition-title"
          data-backdrop="record"
        >
          <div className="ns-record-wrap">
            <header className="ns-record-head">
              <p className="ns-kicker">Experience &amp; credentials</p>
              <h2 id="recognition-title" className="ns-section-title">
                On the <span className="ns-muted">record.</span>
              </h2>
              <nav aria-label="Record chapters">
                <ul className="ns-tally">
                  <li>
                    <a href="#rec-experience">
                      Experience &amp; Education
                      <b>{config.experiences.length}</b>
                    </a>
                  </li>
                  <li>
                    <a href="#rec-hackathons">
                      Hackathons<b>{config.hackathons.length}</b>
                    </a>
                  </li>
                  <li>
                    <a href="#rec-stack">
                      Technical Stack<b>2</b>
                    </a>
                  </li>
                </ul>
              </nav>
            </header>

            <ul id="rec-experience" className="ns-featured-grid">
              {config.experiences.map((exp, idx) => (
                <li
                  key={exp.company}
                  className="ns-feature-item"
                  data-rank={idx + 1}
                >
                  <article className="ns-feature-card" data-rank={idx + 1}>
                    <div className="ns-feature-meta">
                      <span>{exp.period}</span>
                      <i aria-hidden="true">·</i>
                      <span>{exp.location}</span>
                    </div>
                    <div className="ns-feature-body">
                      <p className="ns-feature-company">{exp.company}</p>
                      <h3 className="ns-feature-name">{exp.position}</h3>
                      <p className="ns-feature-line">{exp.description}</p>
                      <div className="ns-feature-tags">
                        {exp.technologies.map((tech) => (
                          <span key={tech} className="ns-feature-tag">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>

            <div className="ns-record-index">
              <section className="ns-chapter" aria-labelledby="rec-hackathons">
                <h3 id="rec-hackathons" className="ns-chapter-head">
                  <span>Hackathons</span>
                  <span className="ns-chapter-count">
                    {config.hackathons.length}
                  </span>
                </h3>
                <div className="ns-hack-grid">
                  {config.hackathons.map((hack) => (
                    <article key={hack.id} className="ns-hack-card">
                      <div className="ns-hack-media">
                        <img
                          src={hack.image}
                          alt={hack.imageAlt}
                          loading="lazy"
                        />
                      </div>
                      <div className="ns-hack-body">
                        <div className="ns-hack-meta">
                          <span className="ns-rec-pill">{hack.event}</span>
                          <span className="ns-hack-year">{hack.year}</span>
                          {hack.team && (
                            <>
                              <i aria-hidden="true">·</i>
                              <span className="ns-hack-team">{hack.team}</span>
                            </>
                          )}
                        </div>
                        <h4 className="ns-hack-title">{hack.project}</h4>
                        <p className="ns-hack-desc">{hack.description}</p>
                        <div className="ns-hack-tags">
                          {hack.tags.map((tag) => (
                            <span key={tag} className="ns-tool-chip">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="ns-hack-links">
                          {hack.live && (
                            <a
                              className="ns-case-primary"
                              href={hack.live}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Live demo
                              <ArrowUpRight
                                size={15}
                                className="ns-arrow-diag"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          <a
                            className={
                              hack.live
                                ? "ns-case-secondary"
                                : "ns-case-primary"
                            }
                            href={hack.github}
                            target="_blank"
                            rel="noreferrer"
                          >
                            GitHub repo
                            <ArrowUpRight
                              size={15}
                              className="ns-arrow-diag"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="ns-chapter" aria-labelledby="rec-stack">
                <h3 id="rec-stack" className="ns-chapter-head">
                  <span>Core Stack</span>
                  <span className="ns-chapter-count">2</span>
                </h3>
                <div className="ns-stack-cards">
                  <article className="ns-stack-card">
                    <div className="ns-stack-top">
                      <span className="ns-stack-sub">
                        {config.skills.develop.description}
                      </span>
                      <span className="ns-stack-badge">Primary</span>
                    </div>
                    <h4 className="ns-stack-heading">
                      {config.skills.develop.title}
                    </h4>
                    <p className="ns-stack-desc">
                      {config.skills.develop.details}
                    </p>
                    <div className="ns-stack-tools">
                      {config.skills.develop.tools.map((tool) => (
                        <span key={tool} className="ns-tool-chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </article>

                  <article className="ns-stack-card">
                    <div className="ns-stack-top">
                      <span className="ns-stack-sub">
                        {config.skills.design.description}
                      </span>
                      <span className="ns-stack-badge">Production</span>
                    </div>
                    <h4 className="ns-stack-heading">
                      {config.skills.design.title}
                    </h4>
                    <p className="ns-stack-desc">
                      {config.skills.design.details}
                    </p>
                    <div className="ns-stack-tools">
                      {config.skills.design.tools.map((tool) => (
                        <span key={tool} className="ns-tool-chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </article>
                </div>
              </section>
            </div>
          </div>
        </section>

        {/* 5. About & Interactive Dossier */}
        <section
          id="about"
          className="ns-about"
          aria-labelledby="about-title"
          data-backdrop="portrait"
        >
          <div className="ns-about-pin">
            <div className="ns-about-stage">
              <p className="ns-kicker">About</p>
              <h2 id="about-title" className="ns-statement">
                <span className="ns-stmt-line ns-stmt-a">
                  <span>I build,</span>
                </span>
                <span className="ns-stmt-line ns-stmt-b1">
                  <span>then I</span>
                </span>
                <span className="ns-stmt-line ns-stmt-b2">
                  <span>ship it.</span>
                </span>
              </h2>

              <figure className="ns-portrait" data-current-anchor="">
                <div className="ns-portrait-frame">
                  <PortraitImage
                    src={config.about.portrait}
                    alt="Portrait of Nouman Sajid"
                    objectPosition="50% 20%"
                    hint="Add your photo at public/about/nouman-portrait.jpg"
                  />
                </div>
                <figcaption className="ns-award-card">
                  <p className="ns-award-kicker">B.S. Computer Science</p>
                  <p className="ns-award-title">National Textile University</p>
                  <p className="ns-award-sub">
                    2024–2028 · AI, ML &amp; Full-Stack Systems Engineering
                  </p>
                </figcaption>
              </figure>

              <p className="ns-about-intro">{config.about.intro}</p>
            </div>
          </div>

          <div className="ns-dossier" data-backdrop="pass">
            <BuilderPass />
            <BuildRing />
          </div>
        </section>

        {/* 6. Changelog */}
        <section
          id="changelog"
          className="ns-changelog"
          aria-labelledby="changelog-title"
          data-backdrop="calm"
        >
          <div className="ns-changelog-wrap">
            <header className="ns-changelog-head">
              <p className="ns-kicker">Changelog</p>
              <h2 id="changelog-title" className="ns-section-title">
                What shipped <span className="ns-muted">lately.</span>
              </h2>
            </header>

            {config.changelog.map((group) => (
              <section
                key={group.id}
                className="ns-log-group"
                aria-labelledby={group.id}
              >
                <h3 id={group.id} className="ns-log-rail">
                  <span className="ns-log-month">{group.month}</span>
                  {(group.year || group.latest) && (
                    <span className="ns-log-year">
                      {group.year && <span>{group.year}</span>}
                      {group.latest && (
                        <span className="ns-log-latest">Latest</span>
                      )}
                    </span>
                  )}
                </h3>

                <ul className="ns-log-entries">
                  {group.entries.map((entry) => {
                    const body = (
                      <>
                        <div className="ns-log-body">
                          <span className="ns-log-kind" data-kind={entry.kind}>
                            {entry.kind}
                          </span>
                          <span className="ns-log-entry-title">
                            {entry.title}
                          </span>
                          <p className="ns-log-line">{entry.line}</p>
                        </div>
                        {entry.href && (
                          <span className="ns-log-arrow" aria-hidden="true">
                            ↗
                          </span>
                        )}
                      </>
                    );

                    return (
                      <li key={entry.title}>
                        {entry.href ? (
                          <a
                            className="ns-log-entry"
                            href={entry.href}
                            target={entry.internal ? undefined : "_blank"}
                            rel={entry.internal ? undefined : "noreferrer"}
                          >
                            {body}
                          </a>
                        ) : (
                          <div className="ns-log-entry">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </section>

        {/* 7. Closing Bezel Panel & Footer */}
        <section
          id="contact"
          className="ns-closing"
          aria-labelledby="closing-title"
          data-backdrop="dawn"
        >
          <div className="ns-closing-panel">
            <div className="ns-closing-copy">
              <h2 id="closing-title" className="ns-closing-title">
                <span>Let’s build</span>
                <span className="ns-muted">the next one.</span>
              </h2>
              <p className="ns-closing-lede">
                Open to full-stack engineering roles, agentic AI systems work,
                and ambitious product builds.
              </p>
              <div className="ns-closing-ctas">
                <a
                  className="ns-btn ns-btn-solid"
                  href={`mailto:${config.contact.email}`}
                >
                  Email me
                </a>
                <button
                  type="button"
                  className="ns-btn ns-btn-soft"
                  onClick={copyEmail}
                >
                  {copyStatus.includes("copied") ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    <Copy size={15} aria-hidden="true" />
                  )}
                  <span>{config.contact.email}</span>
                </button>
                <a
                  className="ns-btn ns-btn-soft"
                  href="/CV/Nouman_Sajid_Resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  Resume ↗
                </a>
              </div>
              <p className="ns-copy-status" role="status">
                {copyStatus}
              </p>
            </div>

            <ClosingPortal />
          </div>
        </section>
      </main>
    </div>
  );
}
