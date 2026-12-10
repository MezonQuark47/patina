import { seedFrom } from "./plate-params";

/**
 * The plate shader from components/plate/renderer.ts, run on the CPU so the
 * server can hand out finished images. The hash is chaotic, so it repeats the
 * GPU's 32-bit float arithmetic (Math.fround) to land on the same noise
 * lattice; everything smooth after it runs in doubles, which only moves
 * colours by a hair. Keep the two in step when the shader changes.
 */

const f = Math.fround;

function fract32(x: number) {
  return f(x - Math.floor(x));
}

function hash(x: number, y: number) {
  let px = fract32(f(f(x) * f(123.34)));
  let py = fract32(f(f(y) * f(456.21)));
  const d = f(f(px * f(px + f(45.32))) + f(py * f(py + f(45.32))));
  px = f(px + d);
  py = f(py + d);
  return fract32(f(px * py));
}

function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
}

function fbm(x: number, y: number) {
  let v = 0;
  let amp = 0.5;
  for (let i = 0; i < 6; i++) {
    v += amp * noise(x, y);
    // mat2(1.6, 1.2, -1.2, 1.6) * p, column-major as in GLSL.
    const nx = 1.6 * x - 1.2 * y;
    const ny = 1.2 * x + 1.6 * y;
    x = nx;
    y = ny;
    amp *= 0.5;
  }
  return v;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** RGB bytes for a plate of width × height, as the cards draw it (resting, no polish). */
export function plateRgb(seedText: string, width: number, height: number): Uint8Array {
  const s = seedFrom(seedText);
  const [sx, sy, sz] = s.seed;
  const time = sz * 40;
  const ox = s.oxidation;
  const warm = s.warm;
  const out = new Uint8Array(width * height * 3);

  const aspect = width / height;
  const ang = (sx - 0.5) * 1.4;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const darkR = mix(0.2, 0.25, warm), darkG = mix(0.09, 0.13, warm), darkB = mix(0.05, 0.07, warm);
  const brightR = mix(0.62, 0.7, warm), brightG = mix(0.33, 0.44, warm), brightB = mix(0.19, 0.27, warm);
  const bandShift = Math.sin(time * 0.12 + sz * 6) * 0.08;
  const qScale = 1.5 + sz * 1.8;
  const front = mix(1.35, 0.18, ox);

  for (let j = 0; j < height; j++) {
    // GL's origin is the bottom row; the image's is the top.
    const vy = (height - 1 - j + 0.5) / height;
    for (let i = 0; i < width; i++) {
      const vx = (i + 0.5) / width;
      const px = (vx - 0.5) * aspect;
      const py = vy - 0.5;

      // mat2(cos, -sin, sin, cos) * p, column-major.
      const bx = ca * px + sa * py;
      const by = -sa * px + ca * py;
      const grain = noise(bx * 1.4 + sx, by * 260) * 0.6 + noise(bx * 4, by * 720 + sy) * 0.4;
      const cloud = fbm(px * 1.3 + sy * 3, py * 1.3 + sx * 3);
      const k = 0.3 + grain * 0.18 + cloud * 0.42;
      let cr = mix(darkR, brightR, k);
      let cg = mix(darkG, brightG, k);
      let cb = mix(darkB, brightB, k);

      const band = py * 1.1 + px * 0.35 + bandShift;
      const shine = Math.pow(Math.max(0, 1 - Math.abs(band - 0.05) * 1.6), 4);
      cr += shine * 0.24;
      cg += shine * 0.15;
      cb += shine * 0.09;

      const qx = px * qScale + sx * 7;
      const qy = py * qScale + sy * 7;
      const warp = fbm(qx * 1.6 + time * 0.008, qy * 1.6 + time * 0.008);
      let field = fbm(qx + warp * 1.5, qy + warp * 1.5);
      const rim = smoothstep(0.15, 0.95, Math.hypot((px * 0.85) / aspect, py) * 1.25);
      field = field * 0.85 + rim * 0.38 + noise(px * 40, py * 40) * 0.05;

      const oxid = smoothstep(front, front + 0.11, field);
      const tarnish = smoothstep(front - 0.16, front, field) * (1 - oxid);
      const mr = mix(cr, 0.2, tarnish * 0.75);
      const mg = mix(cg, 0.1, tarnish * 0.75);
      const mb = mix(cb, 0.06, tarnish * 0.75);

      const crust = fbm(qx * 4 + 3, qy * 4 + 3);
      let vr = mix(0.12, 0.47, crust);
      let vg = mix(0.33, 0.73, crust);
      let vb = mix(0.29, 0.63, crust);
      const frost = smoothstep(0.74, 0.92, fbm(px * 46 + sx, py * 46 + sy)) * 0.3;
      vr = mix(vr, 0.78, frost);
      vg = mix(vg, 0.86, frost);
      vb = mix(vb, 0.76, frost);
      const dim = 0.82 + noise(px * 18, py * 18) * 0.3;
      vr *= dim;
      vg *= dim;
      vb *= dim;

      let r = mix(mr, vr, oxid);
      let g = mix(mg, vg, oxid);
      let b = mix(mb, vb, oxid);
      const vignette = 1 - 0.55 * Math.pow(Math.hypot((px * 0.9) / aspect, py), 2);
      const speck = (hash(vx * width + time, vy * height + time) - 0.5) * 0.035;
      r = r * vignette + speck;
      g = g * vignette + speck;
      b = b * vignette + speck;

      const o = (j * width + i) * 3;
      out[o] = Math.round(clamp01(r) * 255);
      out[o + 1] = Math.round(clamp01(g) * 255);
      out[o + 2] = Math.round(clamp01(b) * 255);
    }
  }
  return out;
}
