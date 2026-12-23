"use client";

import { glideTo } from "@/lib/loop";
import { useEffect, useState } from "react";
import { CONTENT } from "@/config/content";

export function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [irisOffset, setIrisOffset] = useState({ x: 0, y: 0 });
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<{ q: string; a: string } | null>(null);
  const [seconds, setSeconds] = useState(0);

  const a = CONTENT.assistant;

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setTipIndex(3), 5500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 6;
      const ny = (e.clientY / window.innerHeight - 0.5) * 6;
      setIrisOffset({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    if (!open) return;
    setSeconds(0);
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const formatTimecode = (sec: number) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    return `00:${mm}:${ss}:00`;
  };

  const handleAsk = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    const matchedQuick = a.quickPrompts.find((p) =>
      p.question.toLowerCase().includes(lower) || lower.includes(p.question.toLowerCase().slice(0, 12))
    );
    const matchedFaq = CONTENT.faq.items.find(
      (item) =>
        item.question.toLowerCase().includes(lower) ||
        lower.split(/\s+/).some((w) => w.length > 4 && item.question.toLowerCase().includes(w))
    );

    setResponse({
      q: clean,
      a:
        matchedQuick?.answer ||
        matchedFaq?.answer ||
        "DEMO PANEL — No live AI connection is active in this preview copy. Use the Contact section or email info@smapit.in to send a real brief.",
    });
    setQuery("");
  };

  const leftPrompts = a.quickPrompts.slice(0, 2);
  const rightPrompts = a.quickPrompts.slice(2, 4);

  return (
    <>
      <div className="ask-dock">
        <div className="ask-tip" aria-hidden="true">
          <i />
          <span>{a.rotatingPrompts[tipIndex]}</span>
        </div>

        <button
          type="button"
          className="ask-launch"
          aria-label="Open Ask Smapit assistant demo"
          onClick={() => setOpen(true)}
        >
          <span className="orb" aria-hidden="true">
            <span
              className="orb-iris"
              style={{
                transform: `translate(${irisOffset.x.toFixed(1)}px, ${irisOffset.y.toFixed(1)}px)`,
              }}
            >
              <span className="orb-pupil" />
            </span>
            <span className="orb-shine" />
          </span>
        </button>
      </div>

      <button
        type="button"
        className={`back-to-top${showTop ? " is-visible" : ""}`}
        aria-label="Back to top"
        onClick={() => glideTo(0)}
      >
        ↑
      </button>

      {open && (
        <div
          id="ask-panel"
          className="lens-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Ask Smapit Demo Panel"
        >
          <div className="lens-veil" aria-hidden="true" />

          <div className="lens-slate">
            <div className="lens-rec">
              <i aria-hidden="true" />
              <span>{a.panelTitle}</span>
            </div>
            <div className="lens-meta">
              <span>{a.sceneLabel}</span>
              <span>{formatTimecode(seconds)}</span>
            </div>
            <div className="lens-tools">
              <button
                type="button"
                className="lens-close"
                aria-label="Close Ask Smapit panel"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>
          </div>

          <div className="lens-body">
            <div className="lens-core">
              <ul className="lens-orbit lens-orbit-l">
                {leftPrompts.map((p) => (
                  <li key={p.question}>
                    <button type="button" onClick={() => handleAsk(p.question)}>
                      {p.question}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="lens-eye" aria-hidden="true">
                <span className="lens-scale" />
                <span className="orb">
                  <span
                    className="orb-iris"
                    style={{
                      transform: `translate(${(irisOffset.x * 2).toFixed(1)}px, ${(irisOffset.y * 2).toFixed(1)}px)`,
                    }}
                  >
                    <span className="orb-pupil" />
                  </span>
                  <span className="orb-shine" />
                </span>
              </div>

              <ul className="lens-orbit lens-orbit-r">
                {rightPrompts.map((p) => (
                  <li key={p.question}>
                    <button type="button" onClick={() => handleAsk(p.question)}>
                      {p.question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lens-hello">
              <h3>{a.greetingTitle}</h3>
              <p>{a.greetingBody}</p>
            </div>

            {response && (
              <div className="lens-answer-card" role="status">
                <p className="lens-answer-q">DEMO RESPONSE · {response.q}</p>
                <p className="lens-answer-a">{response.a}</p>
              </div>
            )}
          </div>

          <div className="lens-form-dock">
            <form
              className="lens-input-bar"
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk(query);
              }}
            >
              <span className="lens-q-badge" aria-hidden="true">
                Q
              </span>
              <input
                type="text"
                placeholder={a.inputPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Ask a demo question"
              />
              <button type="submit" className="lens-submit-btn" aria-label="Submit demo question">
                ↵
              </button>
            </form>
            <p className="lens-footer-note">{a.footerNote}</p>
          </div>
        </div>
      )}
    </>
  );
}
