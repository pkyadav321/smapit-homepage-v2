"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/config/assets";
import { CONTENT } from "@/config/content";

export function ReelStage() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current!;
    const portrait = matchMedia("(max-width: 600px) and (max-aspect-ratio: 1/1)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function syncPlayback() {
      if (!visible || motion.matches || document.hidden) el.pause();
      else el.play().catch(() => { /* The poster stays visible if autoplay is blocked. */ });
    }
    function chooseClip() {
      const clip = portrait.matches ? "preview" : "wide";
      el.poster = withBasePath("/assets/studio-" + clip + ".webp");
      el.src = withBasePath("/assets/studio-" + clip + ".mp4");
      syncPlayback();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    chooseClip();
    observer.observe(el);
    portrait.addEventListener("change", chooseClip);
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      portrait.removeEventListener("change", chooseClip);
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, []);

  return (
    <div id="showreel" className="reel-stage">
      <h1 className="reel-accessible">{CONTENT.meta.title}</h1>
      <video ref={video} muted playsInline loop preload="none" disablePictureInPicture
        aria-hidden="true" poster={withBasePath("/assets/studio-wide.webp")} />
    </div>
  );
}
