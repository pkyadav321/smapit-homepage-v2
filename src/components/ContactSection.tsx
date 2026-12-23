"use client";

import { useEffect, useRef, useState } from "react";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { LINKS } from "@/config/links";
import { Glow } from "./Glow";
import { SectionMark } from "./SectionMark";

const VERT_SRC = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * .5 + .5;
  gl_Position = vec4(a_position, 0., 1.);
}`;

const WAVE_UNIFORMS = {
  u_seed: 32,
  u_waveSpeed: 1,
  u_waveFreqX: 0.9,
  u_waveFreqY: 6,
  u_waveAngle: 105,
  u_waveAmplitude: 2.1,
  u_maskSoftness: 0.74,
  u_blendAmount: 0.54,
};

const WAVE_COLORS = new Float32Array([
  5 / 255, 2 / 255, 10 / 255, 1,
  138 / 255, 75 / 255, 234 / 255, 1,
  5 / 255, 2 / 255, 10 / 255, 1,
  13 / 255, 14 / 255, 16 / 255, 1,
]);

function formatZoneTime(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return "--:--";
  }
}

export function ContactSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [times, setTimes] = useState({ gurugram: "--:--", dubai: "--:--", newYork: "--:--" });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  // Live world clocks for Gurugram, Dubai, New York
  useEffect(() => {
    const updateClock = () => {
      setTimes({
        gurugram: formatZoneTime("Asia/Kolkata"),
        dubai: formatZoneTime("Asia/Dubai"),
        newYork: formatZoneTime("America/New_York"),
      });
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  // WebGL2 fragment shader canvas (matches live features-wave.frag)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const controller = new AbortController();
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let visible = false;
    let rafId = 0;
    let lastFrame = 0;
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let uResLoc: WebGLUniformLocation | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;

    const resize = () => {
      if (!gl || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const draw = (now: number) => {
      rafId = 0;
      if (disposed || !visible || !gl) return;
      if (prefersReduced.matches || now - lastFrame >= 32) {
        lastFrame = now;
        resize();
        gl.uniform2f(uResLoc, canvas.width, canvas.height);
        gl.uniform1f(uTimeLoc, prefersReduced.matches ? 0 : now / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!prefersReduced.matches) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const init = async () => {
      try {
        const res = await fetch(ASSETS.contact.waveShader, { signal: controller.signal });
        if (!res.ok || disposed) return;
        const fragSrc = await res.text();
        if (disposed) return;

        gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
        if (!gl) return;

        const compile = (type: number, src: string) => {
          const shader = gl!.createShader(type);
          if (!shader) return null;
          gl!.shaderSource(shader, src);
          gl!.compileShader(shader);
          if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) return null;
          return shader;
        };

        const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
        const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
        if (!vs || !fs) return;

        program = gl.createProgram();
        if (!program) return;
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

        gl.useProgram(program);

        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );

        const posLoc = gl.getAttribLocation(program, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        Object.entries(WAVE_UNIFORMS).forEach(([k, v]) => {
          gl!.uniform1f(gl!.getUniformLocation(program!, k), v);
        });
        gl.uniform1i(gl.getUniformLocation(program, "u_colors_length"), 3);
        gl.uniform4fv(gl.getUniformLocation(program, "u_colors[0]"), WAVE_COLORS);

        uResLoc = gl.getUniformLocation(program, "u_resolution");
        uTimeLoc = gl.getUniformLocation(program, "u_time");
        resize();
        if (visible) rafId = requestAnimationFrame(draw);
      } catch {
        // graceful fallback to solid #131416 charcoal background
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && gl && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    init();

    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; message?: string } = {};

    if (!name.trim()) {
      nextErrors.name = "Please enter your name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 8) {
      nextErrors.message = "Please add a short note about your product or project.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setDemoSubmitted(false);
      return;
    }

    // Demo mode only: sends zero network requests
    setDemoSubmitted(true);
  };

  const c = CONTENT.contact;

  return (
    <section id="contact" className="contact-section">
      <div className="contact-wave" aria-hidden="true">
        <canvas ref={canvasRef} draggable={false} />
      </div>

      <div className="contact-guides" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="contact-inner">
        <div className="contact-heading-row">
          <div className="contact-intro">
            <div className="contact-label">
              <SectionMark variant="bars" />
              <span className="section-label-text">{c.label}</span>
            </div>

            <div className="contact-summary">
              <p>{c.subLine1}</p>
              <p>{c.subLine2}</p>
            </div>
          </div>

          <div className="contact-title-column">
            <Glow id="contact-heading" className="contact-heading">
              {c.heading}
            </Glow>
          </div>
        </div>

        <div className="contact-content">
          <aside className="contact-aside">
            <div>
              <p className="contact-micro">{c.infoEyebrow}</p>
              <a href={LINKS.email} className="contact-email-link">
                {c.email}
              </a>
              <br />
              <a href={LINKS.phone} className="contact-phone-link">
                {c.phone}
              </a>
              <p className="contact-address">{c.address}</p>
            </div>

            <p className="contact-clock">
              {c.clockPrefix} <strong>GURUGRAM {times.gurugram}</strong> ·{" "}
              <strong>DUBAI {times.dubai}</strong> · <strong>NEW YORK {times.newYork}</strong>
            </p>
          </aside>

          <div className="contact-form-column">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-name-phone">
                <div className="contact-field">
                  <label htmlFor="contact-name">{c.fields.nameLabel}</label>
                  <div className="contact-input-wrap">
                    <input
                      id="contact-name"
                      type="text"
                      placeholder={c.fields.namePlaceholder}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setDemoSubmitted(false);
                      }}
                      required
                    />
                    <span className="contact-field-corner" aria-hidden="true" />
                  </div>
                  {errors.name && <p className="contact-error">{errors.name}</p>}
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-phone">{c.fields.phoneLabel}</label>
                  <div className="contact-input-wrap">
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder={c.fields.phonePlaceholder}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setDemoSubmitted(false);
                      }}
                    />
                    <span className="contact-field-corner" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">{c.fields.emailLabel}</label>
                <div className="contact-input-wrap">
                  <input
                    id="contact-email"
                    type="email"
                    placeholder={c.fields.emailPlaceholder}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setDemoSubmitted(false);
                    }}
                    required
                  />
                  <span className="contact-field-corner" aria-hidden="true" />
                </div>
                {errors.email && <p className="contact-error">{errors.email}</p>}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">{c.fields.messageLabel}</label>
                <div className="contact-input-wrap">
                  <textarea
                    id="contact-message"
                    placeholder={c.fields.messagePlaceholder}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setDemoSubmitted(false);
                    }}
                    required
                  />
                  <span className="contact-field-corner" aria-hidden="true" />
                </div>
                {errors.message && <p className="contact-error">{errors.message}</p>}
              </div>

              {demoSubmitted && (
                <div className="contact-demo-banner" role="status" aria-live="polite">
                  {c.demoSuccessMessage}
                </div>
              )}

              <div className="contact-form-bottom">
                <div className="contact-submit-column">
                  <button type="submit" className="contact-submit">
                    <span>{c.submitLabel}</span>
                    <span className="contact-submit-plus" aria-hidden="true" />
                  </button>
                  <p className="contact-policy">
                    {c.replyPrefix}{" "}
                    <a href={LINKS.email}>{c.replyLinkLabel}</a>
                  </p>
                </div>

                
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
