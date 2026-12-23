import type { ReliefOptions } from "@/lib/relief";

/**
 * Hand-placed depth for each render, keyed by part of the file name.
 * Blobs are [centre x, centre y, radius x, radius y, height] in image space.
 */
export const DEPTH: Record<string, Pick<ReliefOptions, "blobs" | "floor" | "focus">> = {
  "work-gaming-mouse": { blobs: [[0.5, 0.52, 0.19, 0.34, 1]] },
  "portfolio-render-44": {
    blobs: [[0.65, 0.31, 0.11, 0.17, 0.5], [0.42, 0.48, 0.1, 0.17, 0.7], [0.23, 0.66, 0.11, 0.18, 0.9], [0.72, 0.69, 0.12, 0.19, 0.95], [0.4, 0.85, 0.16, 0.15, 1]],
    floor: 0.35,
  },
  "electronics-gold-earbuds": {
    blobs: [[0.35, 0.56, 0.23, 0.22, 0.8], [0.72, 0.46, 0.2, 0.2, 0.9], [0.29, 0.33, 0.1, 0.16, 1], [0.44, 0.4, 0.1, 0.16, 1]],
  },
  "ai-portfolio-hybrid-03": { blobs: [[0.59, 0.44, 0.16, 0.36, 0.9], [0.37, 0.74, 0.17, 0.24, 1], [0.7, 0.7, 0.14, 0.2, 0.8]], floor: 0.5 },
  "ai-closing-treadmill": { blobs: [[0.6, 0.35, 0.32, 0.38, 0.75], [0.55, 0.82, 0.36, 0.2, 1]] },
  "micro-drama-beat-01": { blobs: [[0.24, 0.58, 0.24, 0.52, 0.85], [0.7, 0.58, 0.24, 0.52, 1]] },
  "micro-drama-beat-04": { blobs: [[0.49, 0.36, 0.17, 0.42, 0.85], [0.48, 0.92, 0.42, 0.42, 0.75], [0.34, 0.84, 0.1, 0.2, 1]] },
  "service-5-1": { blobs: [[0.5, 0.58, 0.14, 0.26, 0.9], [0.3, 0.84, 0.09, 0.18, 1], [0.7, 0.84, 0.08, 0.18, 1]] },
  "service-5-2": { blobs: [[0.4, 0.52, 0.32, 0.32, 1], [0.76, 0.35, 0.11, 0.19, 0.6], [0.56, 0.8, 0.18, 0.28, 0.9]] },
  "space-kitchen": { blobs: [[0.62, 0.66, 0.32, 0.16, 0.6], [0.56, 0.9, 0.38, 0.22, 1]], floor: 0.8 },
  "interior-living-room": { blobs: [[0.6, 0.62, 0.32, 0.26, 0.75], [0.4, 0.84, 0.14, 0.12, 1]], floor: 0.8 },
  "service-1-1": { blobs: [[0.46, 0.5, 0.36, 0.38, 0.9], [0.6, 0.41, 0.08, 0.09, 1]] },
  "portfolio-loop-earbuds": { blobs: [[0.52, 0.4, 0.23, 0.42, 1]] },
  "work-air-fryer": { blobs: [[0.52, 0.2, 0.26, 0.2, 1], [0.52, 0.6, 0.24, 0.3, 0.7]] },
};
