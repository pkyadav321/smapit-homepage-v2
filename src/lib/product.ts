import {
  ACESFilmicToneMapping,
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import { withBasePath } from "@/config/assets";

/** Half sizes of the case and where the lid meets the base. */
const W = 1;
const H = 0.84;
const D = 0.56;
const CUT = 0.06;

const squircle = (angle: number, power: number) =>
  Math.pow(Math.pow(Math.abs(Math.cos(angle)), power) + Math.pow(Math.abs(Math.sin(angle)), power), -1 / power);

/** Profile of the case: a height and how wide the body is there (0-1). */
function profile(angle: number): [number, number] {
  const r = squircle(angle, 2.35);
  return [H * r * Math.sin(angle), r * Math.cos(angle)];
}
const angleAt = (height: number) => {
  let low = -Math.PI / 2;
  let high = Math.PI / 2;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (profile(mid)[0] < height) low = mid;
    else high = mid;
  }
  return low;
};
const widthAt = (height: number) => profile(angleAt(height))[1];

/** Sweep rows of [height, width] around the squircle footprint. */
function shell(rows: [number, number][]) {
  const around = 144;
  const position: number[] = [];
  const index: number[] = [];
  for (const [y, wide] of rows)
    for (let i = 0; i < around; i++) {
      const a = (i / around) * Math.PI * 2;
      const r = squircle(a, 2.5) * Math.max(wide, 0.0005);
      position.push(W * r * Math.cos(a), y, D * r * Math.sin(a));
    }
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < around; i++) {
      const next = (i + 1) % around;
      const a = j * around + i;
      const b = j * around + next;
      const c = a + around;
      const d = b + around;
      index.push(a, c, b, b, c, d);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function curve(from: number, to: number, steps: number, scale = 1): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [y, w] = profile(from + ((to - from) * i) / steps);
    return [y * scale, w * scale] as [number, number];
  });
}

/** A strip that follows the front of the case, for the logo. */
function decal(width: number, height: number, centre: number) {
  const nx = 48;
  const ny = 10;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * width;
      const y = centre + (j / ny - 0.5) * height;
      const wide = widthAt(y);
      const z = D * wide * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / (W * wide)), 2.5)), 1 / 2.5);
      position.push(x, y, z + 0.004);
      uv.push(i / nx, j / ny);
      if (i < nx && j < ny) {
        const a = j * (nx + 1) + i;
        index.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Softboxes in the brand colours; the case only reflects, it has no photo. */
function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color(0x07070b);
  const panel = (color: number, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide })
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(0xffffff, 7, 5, 1.6, -1.2, 5, 2.4);
  panel(0x8f75e2, 9, 1.5, 6, -5, 0.6, 1.6);
  panel(0xff918c, 7, 1.1, 5, 5, 0.2, 1);
  panel(0x2f7fe0, 7, 5, 1.2, 1.6, -4.4, 1.6);
  panel(0xf4efff, 3.2, 0.5, 4.6, 2.5, 1.4, 5);
  panel(0x8849e5, 5, 6, 3, 0, 1.5, -5);
  const maker = new PMREMGenerator(renderer);
  const map = maker.fromScene(room, 0.025).texture;
  maker.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial).dispose();
    }
  });
  return map;
}

export type Finish = { color: string; metal: number; rough: number };
export type Pose = {
  yaw: number;
  pitch: number;
  roll: number;
  scale: number;
  /** Lid: 0 closed, 1 open. */
  open: number;
  /** Earbuds: 0 seated, 1 floating above the case. */
  rise: number;
  /** Gradient panel behind the case. */
  panel: number;
  panelW: number;
  panelH: number;
  panelYaw: number;
  /** Light position around the case, -1 to 1. */
  lx: number;
  ly: number;
  power: number;
  finish: Finish;
};

/** Pixels per unit is fixed by the camera, so sizes match the layout. */
export async function createProduct(canvas: HTMLCanvasElement, size: number, ratio: number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.debug.checkShaderErrors = false; // The check blocks the page while shaders build.
  renderer.setPixelRatio(ratio);
  renderer.setSize(size, size, false);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  scene.environment = studio(renderer);
  const camera = new PerspectiveCamera(24, 1, 0.1, 40);
  camera.position.z = 9;
  const unit = size / (2 * 9 * Math.tan((12 * Math.PI) / 180));

  const body = new MeshPhysicalMaterial({
    color: 0x0c0c12, metalness: 0.35, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.15,
  });
  const inside = new MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.2, roughness: 0.55, envMapIntensity: 0.7 });
  const chrome = new MeshStandardMaterial({ color: 0xcfc6f2, metalness: 1, roughness: 0.16 });
  const tip = new MeshStandardMaterial({ color: 0x17161d, metalness: 0, roughness: 0.75 });

  const cut = angleAt(CUT);
  const rim = widthAt(CUT);
  const rig = new Group();
  const base = new Mesh(shell([...curve(-Math.PI / 2 + 0.001, angleAt(CUT - 0.03), 44), [CUT - 0.012, rim * 0.996], [CUT - 0.004, rim * 0.975]]), body);
  const tray = new Mesh(shell([[CUT - 0.004, rim * 0.975], [CUT - 0.004, rim * 0.93], [CUT - 0.05, rim * 0.9], [CUT - 0.09, rim * 0.86], [CUT - 0.1, 0.4], [CUT - 0.1, 0]]), inside);
  rig.add(base, tray);

  const trim = new Mesh(shell([[CUT - 0.018, rim * 0.997], [CUT - 0.012, rim * 1.006], [CUT - 0.004, rim * 1.006], [CUT + 0.002, rim * 0.985]]), chrome);
  rig.add(trim);

  const lid = new Group();
  const hinge = -D * rim * 0.93;
  lid.position.set(0, CUT, hinge);
  const lidShell = new Mesh(shell([[CUT + 0.006, rim * 0.975], [CUT + 0.014, rim * 0.996], ...curve(angleAt(CUT + 0.03), Math.PI / 2 - 0.001, 44)]), body);
  const lidInside = new Mesh(shell([...curve(Math.PI / 2 - 0.001, cut + 0.05, 30, 0.93), [CUT + 0.006, rim * 0.93], [CUT + 0.006, rim * 0.975]]), inside);
  const badge = new MeshStandardMaterial({ color: 0xe9e2ff, metalness: 0.9, roughness: 0.25, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 });
  const logo = new Mesh(decal(0.62, 0.62 * (246 / 1089), 0.4), badge);
  for (const part of [lidShell, lidInside, logo]) {
    part.position.set(0, -CUT, -hinge);
    lid.add(part);
  }
  rig.add(lid);
  const mark = new Image();
  mark.src = withBasePath("/assets/smapit-logo-hero.svg");
  const printed = mark.decode().then(() => {
    const sheet = document.createElement("canvas");
    sheet.width = 1024;
    sheet.height = 231;
    sheet.getContext("2d")!.drawImage(mark, 0, 0, 1024, 231);
    const map = new CanvasTexture(sheet);
    map.anisotropy = 8;
    map.colorSpace = SRGBColorSpace;
    badge.map = map;
    badge.opacity = 1;
  }).catch(() => { /* The case stays blank. */ });

  const glow = new MeshBasicMaterial({ color: 0xffd9ea });
  const led = new Mesh(new SphereGeometry(0.014, 16, 12), glow);
  const ledY = -0.2;
  led.position.set(0, ledY, D * widthAt(ledY));
  rig.add(led);

  const buds = [-1, 1].map((side) => {
    const bud = new Group();
    const head = new Mesh(new SphereGeometry(0.2, 48, 36), body);
    head.scale.set(1, 0.92, 0.94);
    const stem = new Mesh(new CapsuleGeometry(0.082, 0.42, 12, 32), body);
    stem.position.set(side * 0.05, -0.3, 0.07);
    stem.rotation.set(0.1, 0, side * 0.1);
    const ring = new Mesh(new TorusGeometry(0.083, 0.008, 12, 40), chrome);
    ring.position.set(side * 0.058, -0.4, 0.06);
    ring.rotation.set(Math.PI / 2 + 0.1, side * 0.1, 0);
    const nozzle = new Mesh(new SphereGeometry(0.115, 32, 24), tip);
    nozzle.scale.set(0.95, 0.82, 0.95);
    nozzle.position.set(-side * 0.15, 0.02, 0.06);
    const face = new Mesh(new SphereGeometry(0.1, 32, 20), chrome);
    face.scale.set(0.24, 1, 1);
    face.position.set(side * 0.182, 0.01, 0.0);
    bud.add(head, stem, ring, nozzle, face);
    rig.add(bud);
    return { bud, side };
  });

  // Gradient card that frames the case where the layout had a photo.
  const cardMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false });
  const card = new Mesh(new PlaneGeometry(1, 1), cardMaterial);
  card.position.z = -1.05;
  const printedCard = new TextureLoader().loadAsync(withBasePath("/assets/product-panel.webp")).then((map) => {
    map.colorSpace = SRGBColorSpace;
    cardMaterial.map = map;
  }).catch(() => { /* No card, only the case. */ });
  scene.add(card, rig);

  const lamp = new PointLight(0xe6dcff, 0, 0, 1.6);
  scene.add(lamp, new AmbientLight(0x8f75e2, 0.25));
  const colour = new Color();
  // Build everything up front so nothing waits on a shader mid-scroll.
  await Promise.all([printed, printedCard]);
  await renderer.compileAsync(scene, camera);
  for (const part of [card, ...buds.map((b) => b.bud)]) part.visible = true;
  cardMaterial.opacity = 0.01;
  lamp.intensity = 1;
  renderer.render(scene, camera);

  return {
    /** Move the material toward a finish; called every frame. */
    render(pose: Pose, k: number, time: number) {
      colour.set(pose.finish.color);
      body.color.lerp(colour, k);
      body.metalness += (pose.finish.metal - body.metalness) * k;
      body.roughness += (pose.finish.rough - body.roughness) * k;
      rig.scale.setScalar(pose.scale / unit);
      rig.rotation.set(pose.pitch, pose.yaw, pose.roll);
      rig.position.y = -0.12 * pose.open * (pose.scale / unit);
      lid.rotation.x = -1.42 * pose.open;
      for (const { bud, side } of buds) {
        const float = Math.sin(time * 1.3 + side) * 0.025 * pose.rise;
        bud.visible = pose.open > 0.02;
        bud.position.set(side * (0.36 + 0.12 * pose.rise), CUT + 0.02 + 0.62 * pose.rise + float, 0.03 + 0.12 * pose.rise);
        bud.rotation.set(-0.12 * pose.rise, side * (0.25 + 0.5 * pose.rise), -side * 0.16 * pose.rise);
      }
      cardMaterial.opacity = cardMaterial.map ? pose.panel : 0;
      card.visible = pose.panel > 0.01;
      const back = (9 + 1.05) / 9;
      card.scale.set((pose.panelW / unit) * back, (pose.panelH / unit) * back, 1);
      card.rotation.set(pose.ly * 0.05, pose.panelYaw, 0);
      lamp.position.set(pose.lx * 2.6, -pose.ly * 2.2, 2.4);
      lamp.intensity = 16 * pose.power;
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
