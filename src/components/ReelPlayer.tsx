"use client";

import { useEffect, useRef } from "react";
import { CONTENT } from "@/config/content";
import { LINKS } from "@/config/links";

export function ReelPlayer({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={dialog} className="film-modal studio-player" aria-label={CONTENT.showreel.overlayTitle}
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <button className="film-modal-close" type="button" aria-label="Close showreel player" onClick={onClose}>×</button>
      <iframe src={`https://www.youtube.com/embed/${CONTENT.showreel.youtubeId}?playsinline=1&autoplay=1&rel=0`}
        title={CONTENT.showreel.overlayTitle} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      <a href={LINKS.films.showreelWatchUrl} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
    </dialog>
  );
}
