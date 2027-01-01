import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { HackathonItem } from "../config";

interface HackathonTimelineProps {
  items: HackathonItem[];
}

export function HackathonTimeline({ items }: HackathonTimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>(() =>
    items.map(() => false),
  );

  useEffect(() => {
    const timelineEl = timelineRef.current;
    if (!timelineEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      timelineEl.style.setProperty("--hack-progress", "1");
      timelineEl.dataset.drawing = "false";
      setRevealed(items.map(() => true));
      return;
    }

    let rafId = 0;

    const compute = () => {
      rafId = 0;
      const rect = timelineEl.getBoundingClientRect();
      const height = Math.max(1, rect.height);
      const anchorY = window.innerHeight * 0.72;
      const progress = Math.min(1, Math.max(0, (anchorY - rect.top) / height));

      timelineEl.style.setProperty("--hack-progress", progress.toFixed(4));
      timelineEl.dataset.drawing = progress > 0.008 ? "true" : "false";

      setRevealed((prev) => {
        let changed = false;
        const next = items.map((_, idx) => {
          const rowEl = rowRefs.current[idx];
          if (!rowEl) return prev[idx] ?? false;

          const rowRect = rowEl.getBoundingClientRect();
          const nodeY = rowRect.top + Math.min(rowRect.height * 0.38, 130);
          const threshold = Math.min(
            0.95,
            Math.max(0.06, (nodeY - rect.top) / height),
          );
          const isActive = progress >= threshold - 0.03;

          if (isActive !== prev[idx]) {
            changed = true;
          }
          return isActive;
        });

        return changed ? next : prev;
      });
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(compute);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(timelineEl);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resizeObserver.disconnect();
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [items]);

  return (
    <div ref={timelineRef} className="ns-hack-timeline" data-drawing="false">
      <div className="ns-hack-spine" aria-hidden="true">
        <div className="ns-hack-beam-glow" />
        <div className="ns-hack-beam" />
        <div className="ns-hack-spark" />
      </div>

      <ol className="ns-hack-list">
        {items.map((hack, idx) => {
          const side = idx % 2 === 0 ? "right" : "left";
          const isActive = Boolean(revealed[idx]);

          return (
            <li
              key={hack.id}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              className="ns-hack-row"
              data-side={side}
              data-active={isActive ? "true" : "false"}
            >
              <div className="ns-hack-opposite" aria-hidden="true">
                <span className="ns-hack-opposite-date">{hack.shortDate}</span>
              </div>

              <div className="ns-hack-axis" aria-hidden="true">
                <span className="ns-hack-node" />
                <span className="ns-hack-branch" />
              </div>

              <div className="ns-hack-slot">
                <article className="ns-hack-card">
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
                            size={14}
                            className="ns-arrow-diag"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                      <a
                        className={
                          hack.live ? "ns-case-secondary" : "ns-case-primary"
                        }
                        href={hack.github}
                        target="_blank"
                        rel="noreferrer"
                      >
                        GitHub repo
                        <ArrowUpRight
                          size={14}
                          className="ns-arrow-diag"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </article>
                <p className="ns-hack-caption">
                  <strong>{hack.project}</strong>{" "}
                  <span>({hack.dateLabel})</span>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
