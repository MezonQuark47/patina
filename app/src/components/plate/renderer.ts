const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Brushed copper that grows verdigris from the edges inward. uOx moves the
// corrosion front; uMouse/uPolish rub a bright spot back into the metal.
const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uOx;
uniform vec2 uMouse;
uniform float uPolish;
uniform vec3 uSeed;
uniform float uWarm;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

  float ang = (uSeed.x - 0.5) * 1.4;
  vec2 b = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
  float grain = noise(vec2(b.x * 1.4 + uSeed.x, b.y * 260.0)) * 0.6
              + noise(vec2(b.x * 4.0, b.y * 720.0 + uSeed.y)) * 0.4;
  float cloud = fbm(p * 1.3 + uSeed.yx * 3.0);
  vec3 dark = mix(vec3(0.2, 0.09, 0.05), vec3(0.25, 0.13, 0.07), uWarm);
  vec3 bright = mix(vec3(0.62, 0.33, 0.19), vec3(0.7, 0.44, 0.27), uWarm);
  vec3 copper = mix(dark, bright, 0.3 + grain * 0.18 + cloud * 0.42);

  float band = p.y * 1.1 + p.x * 0.35 + sin(uTime * 0.12 + uSeed.z * 6.0) * 0.08;
  copper += pow(max(0.0, 1.0 - abs(band - 0.05) * 1.6), 4.0) * vec3(0.24, 0.15, 0.09);

  vec2 q = p * (1.5 + uSeed.z * 1.8) + uSeed.xy * 7.0;
  float warp = fbm(q * 1.6 + uTime * 0.008);
  float field = fbm(q + warp * 1.5);
  float rim = smoothstep(0.15, 0.95, length(p * vec2(0.85 / aspect, 1.0)) * 1.25);
  field = field * 0.85 + rim * 0.38 + noise(p * 40.0) * 0.05;

  float d = length((vUv - uMouse) * vec2(aspect, 1.0));
  float rub = smoothstep(0.26, 0.0, d) * uPolish;

  float front = mix(1.35, 0.18, uOx) + rub * 0.6;
  float ox = smoothstep(front, front + 0.11, field);
  float tarnish = smoothstep(front - 0.16, front, field) * (1.0 - ox);

  vec3 metal = mix(copper, vec3(0.2, 0.1, 0.06), tarnish * 0.75);
  metal += rub * vec3(0.18, 0.1, 0.05) * (1.0 - ox);

  float crust = fbm(q * 4.0 + 3.0);
  vec3 verd = mix(vec3(0.12, 0.33, 0.29), vec3(0.47, 0.73, 0.63), crust);
  verd = mix(verd, vec3(0.78, 0.86, 0.76), smoothstep(0.74, 0.92, fbm(p * 46.0 + uSeed.xy)) * 0.3);
  verd *= 0.82 + noise(p * 18.0) * 0.3;

  vec3 col = mix(metal, verd, ox);
  col *= 1.0 - 0.55 * pow(length(p * vec2(0.9 / aspect, 1.0)), 2.0);
  col += (hash(vUv * uRes + uTime) - 0.5) * 0.035;

  gl_FragColor = vec4(col, 1.0);
}
`;

export type PlateUniforms = {
  time: number;
  oxidation: number;
  mouse: [number, number];
  polish: number;
  seed: [number, number, number];
  warm: number;
};

export type PlateRenderer = {
  draw(u: PlateUniforms): void;
  resize(width: number, height: number): void;
  dispose(): void;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader compile failed");
  }
  return shader;
}

export function createPlateRenderer(canvas: HTMLCanvasElement, preserve = false): PlateRenderer | null {
  const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: preserve, alpha: false });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const loc = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    res: loc("uRes"),
    time: loc("uTime"),
    ox: loc("uOx"),
    mouse: loc("uMouse"),
    polish: loc("uPolish"),
    seed: loc("uSeed"),
    warm: loc("uWarm"),
  };

  return {
    draw(v) {
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, v.time);
      gl.uniform1f(u.ox, v.oxidation);
      gl.uniform2f(u.mouse, v.mouse[0], v.mouse[1]);
      gl.uniform1f(u.polish, v.polish);
      gl.uniform3f(u.seed, v.seed[0], v.seed[1], v.seed[2]);
      gl.uniform1f(u.warm, v.warm);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
    // Leave the context alive: React re-runs effects on the same canvas in
    // development, and a lost context cannot be revived.
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

/** Turns any string into the three seed offsets and a warmth the shader reads. */
export function seedFrom(text: string): { seed: [number, number, number]; warm: number; oxidation: number } {
  let h = 2166136261;
  const next = () => {
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    return ((h >>> 0) % 10_000) / 10_000;
  };
  return { seed: [next(), next(), next()], warm: next(), oxidation: 0.42 + next() * 0.46 };
}
