import { clamp01, mix, onTick, smooth, view } from "./loop";

/** A bulge in the picture: centre x/y, radius x/y (0-1, y down) and height. */
export type Blob = [x: number, y: number, rx: number, ry: number, height: number];
export type ReliefOptions = {
  blobs: Blob[];
  /** How much nearer the bottom of the picture is than the top. */
  floor?: number;
  /** Object-position of the picture, 0-1. */
  focus?: [number, number];
  /** Draw the picture as a wireframe first and render it on scroll. */
  build?: boolean;
  /** Delay for neighbouring pictures, 0-1. */
  order?: number;
};

const MAX = 6;
const vertex = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec2 box,fit,focus,texel,tilt,lamp;
uniform vec4 blob[${MAX}];
uniform float high[${MAX}];
uniform float floorLift,built,speed,power,time;
vec2 cover(vec2 p){return focus+(p-focus)*fit;}
float lift(vec2 p){
  float h=floorLift*smoothstep(.25,1.,p.y)*.6;
  for(int i=0;i<${MAX};i++){
    float d=length((p-blob[i].xy)/max(blob[i].zw,vec2(.001)));
    h=max(h,high[i]*smoothstep(1.12,.18,d));
  }
  return h;
}
float grey(vec2 p){return dot(texture2D(tex,p).rgb,vec3(.3,.59,.11));}
void main(){
  vec2 p=uv;
  // Speed bends the sheet; it settles flat when scrolling stops.
  p.y+=speed*.045*sin(p.x*3.1416);
  p=(p-.5)*(.925-abs(speed)*.03)+.5;
  vec2 q=cover(p),s=q;
  for(int i=0;i<4;i++) s=q-tilt*(lift(s)-.22)*fit;
  vec3 c=texture2D(tex,s).rgb;
  float e=.012;
  vec2 g=vec2(lift(s+vec2(e,0.))-lift(s-vec2(e,0.)),lift(s+vec2(0.,e))-lift(s-vec2(0.,e)));
  vec2 t=texel*1.5;
  float gx=grey(s+vec2(t.x,0.))-grey(s-vec2(t.x,0.)),gy=grey(s+vec2(0.,t.y))-grey(s-vec2(0.,t.y));
  vec3 n=normalize(vec3(-g*2.6-vec2(gx,gy)*1.5,1.));
  // The page light, held just in front of the picture.
  float ratio=box.x/box.y;
  vec3 ray=vec3((lamp-uv)*vec2(ratio,1.),.34);
  float dist=length(ray);ray/=dist;
  float fall=power*exp(-dist*dist*1.9);
  float wet=pow(max(0.,dot(reflect(-ray,n),vec3(0.,0.,1.))),14.);
  float tone=dot(c,vec3(.3,.59,.11));
  c*=1.+fall*(.1+.62*max(0.,dot(n,ray)));
  c+=fall*wet*mix(vec3(.50,.40,.92),vec3(1.,.93,.96),tone)*(.05+.30*tone);
  if(built<.999){
    float edge=clamp(length(vec2(gx,gy))*5.5,0.,1.);
    vec2 cell=abs(fract(uv*vec2(ratio,1.)*11.+tilt*9.*lift(s))-.5);
    float grid=smoothstep(.485,.5,max(cell.x,cell.y));
    vec3 ink=mix(vec3(.62,.50,1.),vec3(1.,.58,.55),uv.x);
    vec3 draft=vec3(.066,.064,.086)+ink*(edge*.95+grid*.10+lift(s)*.09);
    float front=built*1.35-.12+.02*sin(uv.y*9.+time);
    float at=uv.x*.86+uv.y*.14;
    float done=smoothstep(front+.03,front-.09,at);
    c=mix(draft,c,done);
    c+=mix(vec3(.56,.46,.95),vec3(1.,.86,.88),.45)*exp(-pow((at-front)/.022,2.))*.75*smoothstep(0.,.08,built)*smoothstep(1.,.9,built);
  }
  gl_FragColor=vec4(c,1.);
}`;

type Item = {
  canvas: HTMLCanvasElement;
  paint: CanvasRenderingContext2D;
  image: HTMLImageElement;
  options: ReliefOptions;
  texture: WebGLTexture | null;
  near: boolean;
  loading: boolean;
  last: string;
  tx: number;
  ty: number;
};

// One WebGL context paints every picture, then copies it into the page. The
// copies scroll with the layout, so they never lag behind the text.
let gl: WebGLRenderingContext | null = null;
let failed = false;
let at: Record<string, WebGLUniformLocation | null> = {};
const items = new Set<Item>();
let off: (() => void) | null = null;

function setup() {
  if (gl || failed) return gl;
  const sheet = document.createElement("canvas");
  gl = sheet.getContext("webgl2", { alpha: false, antialias: false, depth: false }) as WebGLRenderingContext | null;
  if (!gl) {
    failed = true;
    return null;
  }
  const program = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Relief shader unavailable", gl.getProgramInfoLog(program));
    failed = true;
    gl = null;
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const slot = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
  for (const name of ["box", "fit", "focus", "texel", "tilt", "lamp", "blob", "high", "floorLift", "built", "speed", "power", "time"])
    at[name] = gl.getUniformLocation(program, name);
  // One tiny draw builds the program while the film plays, not mid-scroll.
  const dot = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, dot);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.viewport(0, 0, 1, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.flush();
  gl.deleteTexture(dot);
  sheet.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    // Show the plain pictures again.
    items.forEach((item) => delete item.canvas.dataset.ready);
    gl = null;
    failed = true;
  });
  return gl;
}

/** Decode off the main thread, one picture at a time, so scrolling never waits. */
let queue: Promise<void> = Promise.resolve();
function load(item: Item) {
  const { image } = item;
  if (item.loading || !image.complete || !image.naturalWidth) return;
  item.loading = true;
  queue = queue.then(async () => {
    const wide = Math.min(image.naturalWidth, 1280);
    const file = await (await fetch(image.currentSrc || image.src)).blob();
    const picture = await createImageBitmap(file, {
      resizeWidth: wide,
      resizeHeight: Math.round((wide * image.naturalHeight) / image.naturalWidth),
      resizeQuality: "high",
    });
    if (items.has(item)) upload(item, picture);
    picture.close();
    await new Promise(requestAnimationFrame);
  }).catch(() => { /* The plain picture stays. */ });
}

function upload(item: Item, picture: ImageBitmap) {
  if (!gl) return;
  item.texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, item.texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

function draw(item: Item) {
  if (!gl) return;
  if (!item.texture) load(item);
  if (!item.texture) return;
  const box = item.canvas.getBoundingClientRect();
  if (box.bottom < -40 || box.top > view.h + 40 || box.width < 2) return;
  const { options } = item;
  const lx = (view.x - box.left) / box.width;
  const ly = (view.y - box.top) / box.height;
  const gone = Math.hypot(Math.max(0, -lx, lx - 1) * box.width, Math.max(0, -ly, ly - 1) * box.height);
  const power = smooth(1 - gone / 340) * view.energy;
  // Look around the object with the cursor and, more gently, while scrolling.
  const drift = (box.top + box.height / 2 - view.h / 2) / view.h;
  const goalX = Math.max(-1, Math.min(1, (view.x / view.w - 0.5) * 2.1)) * 0.05;
  const goalY = Math.max(-1, Math.min(1, (view.y / view.h - 0.5) * 2.1)) * 0.032 - drift * 0.05;
  item.tx = mix(item.tx, goalX, 0.14);
  item.ty = mix(item.ty, goalY, 0.14);
  const built = options.build
    ? clamp01((view.h * (0.95 - (options.order ?? 0) * 0.1) - box.top) / (view.h * 0.52))
    : 1;
  const key = [lx.toFixed(3), ly.toFixed(3), power.toFixed(3), item.tx.toFixed(5), item.ty.toFixed(5), built.toFixed(3), view.speed.toFixed(3), box.width | 0].join();
  if (key === item.last) return;
  item.last = key;

  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.round(item.canvas.clientWidth * ratio);
  const h = Math.round(item.canvas.clientHeight * ratio);
  if (item.canvas.width !== w || item.canvas.height !== h) {
    item.canvas.width = w;
    item.canvas.height = h;
  }
  const sheet = gl.canvas as HTMLCanvasElement;
  if (sheet.width < w || sheet.height < h) {
    sheet.width = Math.max(sheet.width, w);
    sheet.height = Math.max(sheet.height, h);
  }
  const source = item.image.naturalWidth / item.image.naturalHeight;
  const target = w / h;
  gl.viewport(0, sheet.height - h, w, h);
  gl.bindTexture(gl.TEXTURE_2D, item.texture);
  gl.uniform2f(at.box, w, h);
  gl.uniform2f(at.fit, Math.min(1, target / source), Math.min(1, source / target));
  gl.uniform2f(at.focus, options.focus?.[0] ?? 0.5, options.focus?.[1] ?? 0.5);
  gl.uniform2f(at.texel, 1 / item.image.naturalWidth, 1 / item.image.naturalHeight);
  gl.uniform2f(at.tilt, item.tx, item.ty);
  gl.uniform2f(at.lamp, lx, ly);
  const spots = new Float32Array(MAX * 4);
  const heights = new Float32Array(MAX);
  options.blobs.slice(0, MAX).forEach((b, i) => {
    spots.set(b.slice(0, 4), i * 4);
    heights[i] = b[4];
  });
  gl.uniform4fv(at.blob, spots);
  gl.uniform1fv(at.high, heights);
  gl.uniform1f(at.floorLift, options.floor ?? 0);
  gl.uniform1f(at.built, built);
  gl.uniform1f(at.speed, options.build ? view.speed : 0);
  gl.uniform1f(at.power, power);
  gl.uniform1f(at.time, view.time);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  item.paint.drawImage(sheet, 0, 0, w, h, 0, 0, w, h);
  item.canvas.dataset.ready = "true";
}

export function addRelief(canvas: HTMLCanvasElement, image: HTMLImageElement, options: ReliefOptions) {
  const paint = canvas.getContext("2d", { alpha: false });
  if (!paint || !setup()) return () => {};
  const item: Item = { canvas, paint, image, options, texture: null, near: false, loading: false, last: "", tx: 0, ty: 0 };
  items.add(item);
  const io = new IntersectionObserver(([entry]) => {
    item.near = entry.isIntersecting;
    if (item.near) image.loading = "eager";
  }, { rootMargin: "900px" });
  io.observe(canvas);
  off ??= onTick(() => items.forEach((i) => i.near && draw(i)));
  return () => {
    io.disconnect();
    items.delete(item);
    if (item.texture) gl?.deleteTexture(item.texture);
    if (!items.size) {
      off?.();
      off = null;
    }
  };
}
