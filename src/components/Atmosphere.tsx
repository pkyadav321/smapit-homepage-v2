"use client";

import { useEffect, useRef } from "react";
import { ease, mix, onTick } from "@/lib/loop";

/**
 * Brand gradients from the Smapit board as slow light behind the page:
 * violet leads, coral and blue support it on the #131416 base.
 * Each stage is [x, y, strength] for violet, coral, blue and magenta.
 */
type Light = [number, number, number];
type Stage = [Light, Light, Light, Light];
const STAGES: Record<string, Stage> = {
  top: [[0.5, 1.1, 0.3], [0.1, 1.1, 0.1], [0.95, 1, 0.2], [0, 1.2, 0]],
  clients: [[0.6, 1, 0.36], [0.05, 0.9, 0.14], [1, 0.2, 0.25], [0, 1, 0]],
  "who-we-are": [[0.12, 0.72, 0.62], [0.98, 0.9, 0.34], [0.74, 0.02, 0.38], [1.02, 0.5, 0.18]],
  services: [[0.08, 0.6, 0.6], [0.02, 1.08, 0.24], [0.4, -0.05, 0.36], [-0.05, 0.9, 0.12]],
  "new-way": [[0.8, 0.28, 0.42], [0.02, 1.04, 0.22], [0.36, 0.02, 0.34], [0, 0.9, 0.1]],
  portfolio: [[0.9, 0.05, 0.42], [0.2, 0, 0.18], [0.5, 1, 0.2], [0, 0, 0]],
  reviews: [[0.04, 0.12, 0.44], [0.98, 0.86, 0.42], [0.6, 0, 0.18], [1.02, 0.6, 0.24]],
  "why-smapit": [[0.52, 0.02, 0.5], [0.02, 0.9, 0.12], [0.98, 0.9, 0.4], [0, 1, 0]],
  faq: [[0.04, 0.72, 0.52], [0.3, 1.1, 0.24], [0.98, 0.06, 0.34], [0, 1, 0.1]],
  contact: [[0.22, 0.1, 0.78], [0.02, 0.62, 0.6], [0.98, 0.18, 0.44], [1, 0.95, 0.5]],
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
  // Fold the light softly, like the mesh gradients on the board.
  q+=.075*vec2(sin(p.y*3.1+time*.17),cos(p.x*2.7-time*.13));
  q+=.035*vec2(cos(p.y*5.3-time*.11+q.x*2.),sin(p.x*4.6+time*.15));
  vec3 c=vec3(.0745,.0784,.0863),base=c;
  // Kept low: the page stays charcoal, the colour only glows at its edges.
  c+=vec3(.46,.29,.86)*pool(q,l[0],.54)*.30;
  c+=vec3(.93,.43,.40)*pool(q,l[1],.44)*.24;
  c+=vec3(.02,.33,.70)*pool(q,l[2],.52)*.30;
  c+=vec3(.70,.08,.40)*pool(q,l[3],.40)*.26;
  // Narrow screens hold every pool at once, so each one counts for less.
  c=mix(base,c,mix(.5,1.,smoothstep(.5,1.4,size.x/size.y)));
  vec2 d=p-lamp/size.y;
  float r=dot(d,d);
  c+=power*(vec3(.40,.31,.72)*.13*exp(-r/.085)+vec3(.72,.62,.95)*.045*exp(-r/.014));
  // A little noise keeps the long gradients free of bands.
  c+=(hash(gl_FragCoord.xy+fract(time))-.5)/110.;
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
