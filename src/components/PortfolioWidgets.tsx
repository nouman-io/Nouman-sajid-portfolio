import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { config, type FeaturedProject } from "../config";
import { BmwDriftCanvas } from "./BmwDriftCanvas";

export function NsMonogram({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-tile`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0830" />
          <stop offset="1" stopColor="#26137a" />
        </linearGradient>
        <radialGradient id={`${uid}-bloom`} cx="50%" cy="108%" r="72%">
          <stop offset="0" stopColor="#ffb0ff" stopOpacity="0.92" />
          <stop offset="0.46" stopColor="#8b4dff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#8b4dff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-wave`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e8dcff" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffc8f4" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${uid}-tile)`} />
      <rect width="64" height="64" rx="16" fill={`url(#${uid}-bloom)`} />
      <path
        d="M14 44V20L27 44V20M35 41.5C36.8 43.2 39.2 44 41.8 44C46 44 49 41.7 49 38.2C49 34.8 46.4 33.4 42.1 32.1C38.1 30.9 35.8 29.7 35.8 26.6C35.8 23.3 38.7 21 42.6 21C45.2 21 47.4 21.8 49 23.3"
        fill="none"
        stroke={`url(#${uid}-wave)`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HealthfitArt() {
  return (
    <div className="ns-case-biometric" aria-hidden="true">
      <svg viewBox="0 0 240 160" width="240" height="160">
        <defs>
          <linearGradient id="hf-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#46dc8c" />
            <stop offset="1" stopColor="#b9a3ff" />
          </linearGradient>
        </defs>
        <circle
          cx="120"
          cy="80"
          r="54"
          fill="none"
          stroke="#ffffff1a"
          strokeWidth="8"
        />
        <circle
          cx="120"
          cy="80"
          r="54"
          fill="none"
          stroke="url(#hf-ring)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="320 340"
          transform="rotate(-90 120 80)"
        />
        <path
          d="M68 82H95L105 62L117 98L127 72L135 82H172"
          fill="none"
          stroke="#ffffffd9"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="120"
          y="148"
          textAnchor="middle"
          fill="#8ce9b5"
          fontSize="11"
          fontFamily="Geist, system-ui, sans-serif"
          letterSpacing="1.6"
        >
          94.5% RF CLASSIFIER
        </text>
      </svg>
    </div>
  );
}

export function ProjectVisual({
  project,
  eager = false,
}: {
  project: FeaturedProject;
  eager?: boolean;
}) {
  if (project.imageMode === "poster" || !project.image) {
    return <HealthfitArt />;
  }

  if (project.imageMode === "emblem") {
    return (
      <div className="ns-emblem-showcase">
        <div className="ns-emblem-tile">
          <img
            src={encodeURI(project.image)}
            alt={`${project.title} emblem`}
            loading={eager ? "eager" : "lazy"}
          />
        </div>
        <ul className="ns-emblem-badges" aria-hidden="true">
          <li>50+ Checks</li>
          <li>GPTBot · ClaudeBot</li>
          <li>Live SSE</li>
        </ul>
      </div>
    );
  }

  if (project.imageMode === "wide") {
    return (
      <div className="ns-browser-frame">
        <div className="ns-browser-bar" aria-hidden="true">
          <span className="ns-browser-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="ns-browser-url">
            {project.frameUrl || `${project.slug}.app`}
          </span>
        </div>
        <div className="ns-browser-view">
          <img
            src={encodeURI(project.image)}
            alt={`${project.title} application preview`}
            loading={eager ? "eager" : "lazy"}
            data-crop={project.cropHint}
            data-light={project.lightFrame ? "true" : undefined}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="ns-square-frame">
      <img
        src={encodeURI(project.image)}
        alt={`${project.title} application preview`}
        loading={eager ? "eager" : "lazy"}
      />
    </div>
  );
}

export function PortraitImage({
  src,
  alt,
  objectPosition = "50% 20%",
  hint,
}: {
  src: string;
  alt: string;
  objectPosition?: string;
  hint?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="ns-portrait-fallback" role="img" aria-label={alt}>
        <NsMonogram className="ns-pass-mark" />
        <span className="ns-portrait-fallback-label">Nouman Sajid</span>
        {hint && <span className="ns-portrait-fallback-hint">{hint}</span>}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      style={{ objectPosition }}
      onError={() => setFailed(true)}
    />
  );
}

export function HeroDeck({
  projects,
  activeIndex,
  onSelect,
}: {
  projects: FeaturedProject[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const flowRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const swipeStartX = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 2, ry: -7 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let visible = true;
    const node = flowRef.current;
    const observer = node
      ? new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
          },
          { threshold: 0.15 },
        )
      : null;
    if (node && observer) observer.observe(node);

    const id = window.setInterval(() => {
      if (visible && !pausedRef.current && !document.hidden) {
        onSelect((activeIndex + 1) % projects.length);
      }
    }, 2800);

    return () => {
      window.clearInterval(id);
      observer?.disconnect();
    };
  }, [activeIndex, onSelect, projects.length]);

  function handleFlowMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !flowRef.current) return;
    const rect = flowRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Number((2 - ny * 7).toFixed(2)),
      ry: Number((-7 + nx * 10).toFixed(2)),
    });
  }

  function handleCardMove(e: PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const my = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    e.currentTarget.style.setProperty("--mx", `${mx.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${my.toFixed(1)}%`);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      onSelect((activeIndex + 1) % projects.length);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      onSelect((activeIndex - 1 + projects.length) % projects.length);
    }
  }

  return (
    <div
      ref={flowRef}
      className="ns-deck-flow"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects deck, use left and right arrow keys to cycle"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
        setTilt({ rx: 2, ry: -7 });
      }}
      onFocus={() => {
        pausedRef.current = true;
      }}
      onBlur={() => {
        pausedRef.current = false;
      }}
      onPointerMove={handleFlowMove}
      onPointerDown={(e) => {
        swipeStartX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (swipeStartX.current === null) return;
        const dx = e.clientX - swipeStartX.current;
        swipeStartX.current = null;
        if (Math.abs(dx) > 40) {
          onSelect(
            dx < 0
              ? (activeIndex + 1) % projects.length
              : (activeIndex - 1 + projects.length) % projects.length,
          );
        }
      }}
    >
      <div
        className="ns-deck-tilt"
        style={
          {
            "--rx": `${tilt.rx}deg`,
            "--ry": `${tilt.ry}deg`,
          } as CSSProperties
        }
      >
        {projects.map((project, index) => {
          const offset = (index - activeIndex + projects.length) % projects.length;
          const isFront = offset === 0;
          const tx = offset * 18;
          const ty = offset * -8;
          const tz = offset * -68;
          const rot = offset * 2.4;
          const dim = Math.min(0.68, offset * 0.18);
          const opacity = offset > 3 ? 0 : 1 - offset * 0.08;

          return (
            <article
              key={project.id}
              className="ns-deck-card"
              data-accent={project.accent}
              data-front={isFront ? "true" : undefined}
              aria-label={`${project.title}, ${index + 1} of ${projects.length}`}
              aria-hidden={!isFront}
              onClick={() => {
                if (!isFront) onSelect(index);
              }}
              onPointerMove={isFront ? handleCardMove : undefined}
              style={
                {
                  zIndex: projects.length - offset,
                  opacity,
                  transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateZ(${rot}deg)`,
                  "--dim": String(dim),
                } as CSSProperties
              }
            >
              <div className="ns-deck-poster" aria-hidden="true" />
              <div className="ns-deck-media" data-mode={project.imageMode}>
                <ProjectVisual project={project} eager={index === 0} />
              </div>
              <div className="ns-deck-shade" aria-hidden="true" />
              <div className="ns-deck-sheen" aria-hidden="true" />
              <div className="ns-deck-meta">
                <span>{project.year}</span>
                <i aria-hidden="true">·</i>
                <span>{project.role}</span>
                {isFront && (
                  <div
                    className="ns-deck-controls"
                    role="tablist"
                    aria-label="Choose featured card"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="ns-deck-counter">
                      {String(activeIndex + 1).padStart(2, "0")}/
                      {String(projects.length).padStart(2, "0")}
                    </span>
                    {projects.map((item, dotIdx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        className="ns-deck-dot"
                        aria-selected={dotIdx === activeIndex}
                        aria-label={`Show ${item.title}`}
                        onClick={() => onSelect(dotIdx)}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="ns-deck-caption">
                <h2 className="ns-deck-name">{project.title}</h2>
                <p className="ns-deck-line">
                  {project.oneLine} {project.highlight}
                </p>
                <p className="ns-deck-credit">{project.proof}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function BuilderPass() {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 2, ry: 8, sheen: 0 });

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Number((2 - ny * 12).toFixed(2)),
      ry: Number((8 + nx * 16).toFixed(2)),
      sheen: Number((nx * 36).toFixed(1)),
    });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((prev) => !prev);
    }
  }

  return (
    <div
      className="ns-pass-rig"
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 2, ry: 8, sheen: 0 })}
    >
      <div className="ns-pass-lanyard" aria-hidden="true">
        <div className="ns-pass-strap" />
        <div className="ns-pass-clip" />
      </div>
      <div
        className="ns-pass-tilt"
        style={
          {
            "--rx": `${tilt.rx}deg`,
            "--ry": `${tilt.ry}deg`,
            "--sheen": `${tilt.sheen}%`,
          } as CSSProperties
        }
      >
        <div
          role="button"
          tabIndex={0}
          className="ns-pass-flipper"
          data-back={flipped ? "true" : undefined}
          aria-pressed={flipped}
          aria-label={
            flipped
              ? "Builder pass back showing working principles. Press Enter or click to flip to front."
              : "Builder pass front for Nouman Sajid. Press Enter or click to flip to principles."
          }
          onClick={() => setFlipped((prev) => !prev)}
          onKeyDown={handleKeyDown}
        >
          <div className="ns-pass-face ns-pass-front">
            <div className="ns-pass-top">
              <span className="ns-pass-mark">
                <NsMonogram />
                <span>Builder pass</span>
              </span>
              <span>No. 001</span>
            </div>
            <div className="ns-pass-photo">
              <PortraitImage
                src={config.about.portrait}
                alt="Nouman Sajid studio badge portrait"
                objectPosition="50% 20%"
                hint="Drop photo at public/about/nouman-portrait.jpg"
              />
            </div>
            <div className="ns-pass-who">
              <p className="ns-pass-name">{config.developer.fullName}</p>
              <p className="ns-pass-role">
                Full-stack &amp; agentic AI · {config.social.location}
              </p>
              <ul className="ns-pass-stamps">
                {config.about.stamps.map((stamp) => (
                  <li key={stamp}>{stamp}</li>
                ))}
              </ul>
            </div>
            <div className="ns-pass-sheen" aria-hidden="true" />
          </div>

          <div className="ns-pass-face ns-pass-back">
            <div className="ns-pass-top">
              <span className="ns-pass-mark">
                <NsMonogram />
                <span>Builder pass</span>
              </span>
              <span>How I work</span>
            </div>
            <ul className="ns-pass-ways">
              {config.about.principles.map((item, idx) => (
                <li key={item.title}>
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                  <div>{item.title}</div>
                </li>
              ))}
            </ul>
            <a
              className="ns-pass-now"
              href="#case-auto-apply-ai"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="ns-pass-dot" aria-hidden="true" />
              <span>Now · Auto-Apply-AI</span>
              <span aria-hidden="true">↗</span>
            </a>
            <div className="ns-pass-sheen" aria-hidden="true" />
          </div>
        </div>
      </div>
      <p className="ns-pass-hint">Tap or click card to flip</p>
    </div>
  );
}

export function BuildRing() {
  const secRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [hoveredRay, setHoveredRay] = useState<number | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<number | null>(null);

  const rays = useMemo(() => {
    const count = 72;
    const segments = config.ringSegments;
    const perSeg = count / segments.length;
    return Array.from({ length: count }, (_, i) => {
      const segIdx = Math.min(segments.length - 1, Math.floor(i / perSeg));
      const seg = segments[segIdx];
      const angle = -Math.PI / 2 + ((i + 0.5) / count) * Math.PI * 2;
      const wave = 0.62 + 0.38 * Math.abs(Math.sin(i * 0.72 + seg.weight));
      const len = 28 + (seg.weight / 10) * 86 * wave;
      const r1 = 142;
      const r2 = r1 + len;
      return {
        i,
        segIdx,
        seg,
        x1: 320 + Math.cos(angle) * r1,
        y1: 320 + Math.sin(angle) * r1,
        x2: 320 + Math.cos(angle) * r2,
        y2: 320 + Math.sin(angle) * r2,
        tipX: 320 + Math.cos(angle) * (r2 + 4),
        tipY: 320 + Math.sin(angle) * (r2 + 4),
      };
    });
  }, []);

  useEffect(() => {
    const node = secRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  const activeSeg =
    hoveredRay !== null
      ? rays[hoveredRay].seg
      : selectedDomain !== null
        ? config.ringSegments[selectedDomain]
        : null;
  const activeDomainIdx =
    hoveredRay !== null ? rays[hoveredRay].segIdx : selectedDomain;

  return (
    <section
      ref={secRef}
      className="ns-ring-sec"
      data-in={inView ? "true" : undefined}
      data-hover={activeSeg ? "true" : undefined}
      aria-label="Engineering capability spectrum"
    >
      <p className="ns-ring-kicker">Systems &amp; capability map</p>
      <div className="ns-ring-wrap">
        <svg
          className="ns-ring-svg"
          viewBox="0 0 640 640"
          role="img"
          aria-label="Radial diagram of six core engineering domains"
          onPointerLeave={() => setHoveredRay(null)}
        >
          <defs>
            <radialGradient id="ns-ring-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8b4dff" stopOpacity="0.22" />
              <stop offset="70%" stopColor="#3b1ca8" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#05031a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ns-ray-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9e7bff" />
              <stop offset="100%" stopColor="#ffb0ff" />
            </linearGradient>
          </defs>
          <circle cx="320" cy="320" r="136" fill="url(#ns-ring-core)" />
          <circle
            cx="320"
            cy="320"
            r="138"
            fill="none"
            stroke="#ffffff1f"
            strokeWidth="1"
          />
          {rays.map((ray) => {
            const isHighlighted =
              hoveredRay === ray.i ||
              (hoveredRay === null && selectedDomain === ray.segIdx);
            return (
              <g
                key={ray.i}
                onPointerEnter={() => setHoveredRay(ray.i)}
              >
                <line
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke="url(#ns-ray-grad)"
                  className="ns-ring-ray"
                  data-on={isHighlighted ? "true" : undefined}
                  style={{ "--i": ray.i } as CSSProperties}
                />
                <circle
                  cx={ray.tipX}
                  cy={ray.tipY}
                  r="1.9"
                  className="ns-ring-tip"
                  style={{ "--i": ray.i } as CSSProperties}
                />
              </g>
            );
          })}
        </svg>

        <div className="ns-ring-total">
          <a href="#work">
            <span className="ns-ring-value">{config.projects.length}</span>
            <span className="ns-ring-label">
              shipped systems across AI agents &amp; full-stack web
            </span>
          </a>
        </div>

        {activeSeg && (
          <div className="ns-ring-tooltip" role="status">
            <strong>{activeSeg.label}</strong> · {activeSeg.detail}
          </div>
        )}
      </div>

      <div
        className="ns-ring-domains"
        role="group"
        aria-label="Filter capability domains"
      >
        {config.ringSegments.map((seg, idx) => (
          <button
            key={seg.label}
            type="button"
            className="ns-ring-domain"
            aria-pressed={activeDomainIdx === idx}
            onMouseEnter={() => setSelectedDomain(idx)}
            onMouseLeave={() => setSelectedDomain(null)}
            onFocus={() => setSelectedDomain(idx)}
            onBlur={() => setSelectedDomain(null)}
            onClick={() =>
              setSelectedDomain((prev) => (prev === idx ? null : idx))
            }
          >
            {seg.label}
          </button>
        ))}
      </div>

      <ul className="ns-ring-stats">
        <li>
          <a href="#recognition">
            <span className="ns-ring-stat-val">2</span>
            <span className="ns-ring-stat-lbl">remote engineering roles</span>
          </a>
        </li>
        <li>
          <a href="#recognition">
            <span className="ns-ring-stat-val">
              {config.certifications.length}
            </span>
            <span className="ns-ring-stat-lbl">verified certifications</span>
          </a>
        </li>
        <li>
          <a href="#case-crawler">
            <span className="ns-ring-stat-val">50+</span>
            <span className="ns-ring-stat-lbl">automated SEO audit checks</span>
          </a>
        </li>
      </ul>
      <p className="ns-ring-asof">
        Verified from resume &amp; shipped repositories · NTU ’28
      </p>
    </section>
  );
}

export function ClosingPortal() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [manualOpen, setManualOpen] = useState<number | null>(null);
  const [scrollOpen, setScrollOpen] = useState(0);
  const [cam, setCam] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setScrollOpen(1);
      return;
    }

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const el = sceneRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const next = Math.min(
        1,
        Math.max(0, (vh * 0.92 - rect.top) / (vh * 0.56)),
      );
      setScrollOpen(Number(next.toFixed(3)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const openProgress = manualOpen ?? scrollOpen;
  const isOpen = openProgress > 0.55;

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !sceneRef.current) return;
    const rect = sceneRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setCam({
      x: Number((-ny * 8).toFixed(2)),
      y: Number((nx * 10).toFixed(2)),
    });
  }

  function toggleDoor() {
    setManualOpen((prev) => {
      const curr = prev ?? scrollOpen;
      return curr > 0.5 ? 0 : 1;
    });
  }

  return (
    <div className="ns-closing-art">
      <div
        ref={sceneRef}
        className="ns-door-scene"
        onPointerMove={handleMove}
        onPointerLeave={() => setCam({ x: 0, y: 0 })}
        style={
          {
            "--open": openProgress,
            "--cam-x": `${cam.x}deg`,
            "--cam-y": `${cam.y}deg`,
          } as CSSProperties
        }
      >
        <div
          className="ns-door-arch"
          onClick={() => {
            if (!isOpen) setManualOpen(1);
          }}
        >
          <div className="ns-door-interior">
            <BmwDriftCanvas openProgress={openProgress} />
            <div className="ns-door-backlight" aria-hidden="true" />
          </div>
          <div className="ns-door-leaves" aria-hidden="true">
            <div className="ns-door-leaf ns-door-left" />
            <div className="ns-door-leaf ns-door-right" />
          </div>
          <div className="ns-door-seam" aria-hidden="true" />
        </div>
        <button
          type="button"
          className="ns-door-toggle"
          aria-pressed={isOpen}
          onClick={toggleDoor}
        >
          {isOpen ? "Close doors" : "Open doors"}
        </button>
      </div>
    </div>
  );
}
