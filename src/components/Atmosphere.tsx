"use client";

import { useEffect, useRef } from "react";
import { ease, mix, onTick } from "@/lib/loop";

/**
 * Brand gradients from the Smapit board as soft luminous washes on a bright
 * gallery-white (#fcfcfe) canvas: violet leads, coral, electric blue and
 * magenta support it around the edges of each section.
 * Each stage is [x, y, strength] for violet, coral, blue and magenta.
 */
type Light = [number, number, number];
type Stage = [Light, Light, Light, Light];
const STAGES: Record<string, Stage> = {
  top: [[0.5, 1.05, 0.42], [0.08, 1.05, 0.28], [0.94, 0.96, 0.34], [0, 1.2, 0]],
  clients: [[0.6, 0.95, 0.46], [0.06, 0.85, 0.28], [0.98, 0.18, 0.36], [0, 1, 0]],
  "who-we-are": [[0.12, 0.7, 0.68], [0.96, 0.88, 0.48], [0.76, 0.04, 0.48], [1.0, 0.48, 0.26]],
  services: [[0.08, 0.58, 0.64], [0.02, 1.04, 0.38], [0.42, -0.02, 0.44], [-0.04, 0.86, 0.22]],
  "new-way": [[0.82, 0.26, 0.54], [0.04, 1.02, 0.36], [0.36, 0.04, 0.44], [0, 0.9, 0.18]],
  portfolio: [[0.9, 0.06, 0.5], [0.18, 0.04, 0.32], [0.52, 0.98, 0.34], [0, 0, 0]],
  reviews: [[0.06, 0.14, 0.56], [0.96, 0.84, 0.52], [0.62, 0.02, 0.32], [1.0, 0.58, 0.32]],
  "why-smapit": [[0.52, 0.04, 0.58], [0.04, 0.88, 0.28], [0.96, 0.88, 0.5], [0, 1, 0]],
  faq: [[0.06, 0.72, 0.6], [0.3, 1.06, 0.36], [0.96, 0.08, 0.44], [0, 1, 0.18]],
  contact: [[0.2, 0.12, 0.8], [0.04, 0.64, 0.68], [0.96, 0.2, 0.56], [0.98, 0.92, 0.52]],
};

const vertex = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const fragment = `
precision highp float;
uniform vec2 size,lamp;
uniform float time,power;
uniform vec3 l[4];
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float pool(vec2 p,vec3 a,float r){
  vec2 d=p-vec2(a.x*size.x/size.y,a.y);
  return a.z*exp(-dot(d,d)/(r*r));
}
void main(){
  vec2 p=gl_FragCoord.xy/size.y;p.y=1.-p.y;
  vec2 q=p;
  // Fold the brand washes softly, like Smapit's mesh gradients.
  q+=.075*vec2(sin(p.y*3.1+time*.17),cos(p.x*2.7-time*.13));
  q+=.035*vec2(cos(p.y*5.3-time*.11+q.x*2.),sin(p.x*4.6+time*.15));
  vec3 base=vec3(.988,.988,.996);
  vec3 c=base;
  // Smapit brand palette blended cleanly onto bright gallery white:
  // Violet #8f6bf5, Coral #ff766f, Electric Blue #429eff, Magenta #e0559c.
  c=mix(c,vec3(.62,.48,.98),clamp(pool(q,l[0],.58)*.26,0.,.36));
  c=mix(c,vec3(1.0,.52,.49),clamp(pool(q,l[1],.48)*.23,0.,.32));
  c=mix(c,vec3(.30,.64,1.0),clamp(pool(q,l[2],.56)*.22,0.,.30));
  c=mix(c,vec3(.92,.40,.68),clamp(pool(q,l[3],.44)*.19,0.,.26));
  // Narrow screens hold every pool at once, so keep the canvas airy.
  c=mix(base,c,mix(.58,1.,smoothstep(.5,1.4,size.x/size.y)));
  vec2 d=p-lamp/size.y;
  float r=dot(d,d);
  // Soft prismatic cursor shimmer on white.
  c=mix(c,vec3(.66,.54,1.0),clamp(power*.10*exp(-r/.075),0.,.14));
  c=mix(c,vec3(1.0,.99,1.0),clamp(power*.22*exp(-r/.012),0.,.25));
  // Fine dither keeps long bright gradients free of banding.
  c+=(hash(gl_FragCoord.xy+fract(time))-.5)/160.;
  gl_FragColor=vec4(c,1.);
}`;

export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const gl = el.getContext("webgl", { alpha: false, antialias: false, depth: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uSize = at("size"), uLamp = at("lamp"), uTime = at("time"), uPower = at("power"), uLights = at("l");

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const lights = new Float32Array(STAGES.top.flat());
    let marks: { top: number; stage: Stage }[] = [];
    let half = 0;
    let scale = 0.5;
    const measure = () => {
      scale = innerWidth < 800 ? 0.6 : 0.5;
      el.width = Math.max(1, Math.round(innerWidth * scale));
      el.height = Math.max(1, Math.round(innerHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
      marks = [...document.querySelectorAll<HTMLElement>("main > section[id]")]
        .filter((s) => STAGES[s.id])
        .map((s) => ({ top: s.getBoundingClientRect().top + scrollY, stage: STAGES[s.id] }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    const off = onTick((v) => {
      // Half rate is enough for light this soft.
      if ((half ^= 1)) return;
      const y = v.scroll + v.h * 0.6;
      let i = 0;
      while (i < marks.length - 1 && marks[i + 1].top <= y) i++;
      const goal = marks[i]?.stage.flat() ?? lights;
      const k = reduced.matches ? 1 : ease(420) * 2;
      for (let n = 0; n < 12; n++) lights[n] = mix(lights[n], goal[n], Math.min(1, k));
      gl.uniform2f(uSize, el.width, el.height);
      gl.uniform2f(uLamp, v.x * scale, v.y * scale);
      gl.uniform1f(uTime, reduced.matches ? 0 : v.time);
      gl.uniform1f(uPower, reduced.matches ? 0 : v.energy);
      gl.uniform3fv(uLights, lights);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    return () => {
      off();
      ro.disconnect();
      gl.deleteProgram(program);
    };
  }, []);
  return <canvas ref={ref} className="atmosphere" aria-hidden="true" />;
}
