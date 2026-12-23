"use client";

import { useEffect, useRef, useState } from "react";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";

export function IntroLoader() {
  const [phase, setPhase] = useState<"playing" | "fading" | "done">("playing");
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setPhase("done");
      return;
    }

    document.documentElement.classList.add("smp-intro-lock");

    const finish = () => {
      setPhase((prev) => (prev === "playing" ? "fading" : prev));
    };

    // Safety timer so intro always finishes gracefully even if autoplay is throttled
    const maxTimer = window.setTimeout(finish, 3600);

    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        setVideoFailed(true);
      });
    }

    return () => {
      window.clearTimeout(maxTimer);
      document.documentElement.classList.remove("smp-intro-lock");
    };
  }, []);

  useEffect(() => {
    if (phase !== "fading") return;
    document.documentElement.classList.remove("smp-intro-lock");
    const timer = window.setTimeout(() => setPhase("done"), 580);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      id="smp-intro"
      className={`smp-intro${phase === "fading" ? " is-out" : ""}`}
      role="status"
      aria-label="Loading Smapit"
      onClick={() => setPhase("fading")}
    >
      <div className="smp-intro-glow" aria-hidden="true" />
      {!videoFailed ? (
        <video
          ref={videoRef}
          className="smp-intro-video"
          src={ASSETS.intro.video}
          muted
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          onEnded={() => setPhase("fading")}
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <div className="smp-intro-fallback">
          <span className="smp-intro-word">{CONTENT.hero.wordmark}</span>
        </div>
      )}
    </div>
  );
}
