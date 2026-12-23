"use client";

import { useEffect, useRef } from "react";
import { addRelief, type ReliefOptions } from "@/lib/relief";
import { DEPTH } from "@/config/depth";

/** A render with depth: it turns with the cursor and catches the page light. */
export function Relief({
  src,
  alt,
  build,
  order,
  lazy = true,
}: {
  src: string;
  alt: string;
  lazy?: boolean;
} & Pick<ReliefOptions, "build" | "order">) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!image.current || !canvas.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shape = Object.entries(DEPTH).find(([name]) => src.includes(name))?.[1];
    return addRelief(canvas.current, image.current, {
      blobs: [[0.5, 0.5, 0.45, 0.45, 0.5]],
      ...shape,
      build,
      order,
    });
  }, [src, build, order]);
  return (
    <>
      <img ref={image} src={src} alt={alt} loading={lazy ? "lazy" : "eager"} />
      <canvas ref={canvas} className="relief" aria-hidden="true" />
    </>
  );
}
