struct Scene {
  time: f32,
  rotation: vec2f,
  weights: vec3f,
}

@group(0) @binding(0) var<uniform> scene: Scene;

const tau = 6.2831853;
const strandLength = 2048u;

fn random(seed: u32) -> f32 {
  var n = seed * 747796405u + 2891336453u;
  n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u;
  return f32((n >> 22u) ^ n) / 4294967296.0;
}

fn rotate(p: vec2f, angle: f32) -> vec2f {
  let s = sin(angle);
  let c = cos(angle);
  return vec2f(c * p.x - s * p.y, s * p.x + c * p.y);
}

fn ribbon(u: f32, a: f32, t: f32) -> vec3f {
  // Wind filaments around a rolling, twisted ring.
  let wave = 3.0 * u - t * 0.26;
  let twist = 2.0 * u + 0.40 * sin(wave) + t * 0.19;
  let section = rotate(vec2f(0.29 * cos(a), 0.12 * sin(a) + 0.035 * sin(4.0 * a + wave)), twist);
  let radius = 0.53 + 0.05 * sin(wave) + section.x;
  let height = 0.22 * sin(2.0 * u + t * 0.24) + section.y;
  return vec3f(radius * cos(u), radius * sin(u), height);
}

fn sphere(u: f32, a: f32, t: f32) -> vec3f {
  let longitude = a + 0.95 * sin(u * 2.0 + t * 0.24) + t * 0.13;
  let ripple = sin(6.0 * a + 3.0 * u - t * 0.5);
  let radius = 0.69 + 0.055 * ripple;
  return radius * vec3f(cos(u) * cos(longitude), cos(u) * sin(longitude), sin(u));
}

fn trefoil(u: f32, a: f32, t: f32) -> vec3f {
  let angle = 2.0 * u + t * 0.12;
  let winding = 3.0 * u;
  let strand = a + 5.0 * u - t * 0.36;
  let radius = 0.46 + 0.24 * cos(winding) + 0.13 * cos(strand);
  let height = 0.28 * sin(winding) + 0.13 * sin(strand);
  return vec3f(radius * cos(angle), radius * sin(angle), height);
}

struct Particle {
  @builtin(position) position: vec4f,
  @location(0) offset: vec2f,
  @location(1) light: vec3f,
}

@vertex fn vs_main(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Particle {
  let t = 16.0 + scene.time * 0.65;
  let strand = i / strandLength;
  let seed = random(strand);
  let dust = random(i) > 0.86;
  let scatter = select(0.0006, 0.45 * pow(random(i + 2u), 3.0), dust);
  let u = tau * ((f32(i % strandLength) + seed + random(i + 1u) * 0.18) / f32(strandLength)) + t * 0.073;
  let a = tau * f32(strand) / 144.0;

  var p = vec3f(0);
  if (scene.weights.x > 0.0) {
    p += scene.weights.x * ribbon(u, a, t);
  }
  if (scene.weights.y > 0.0) {
    p += scene.weights.y * sphere(u, a, t);
  }
  if (scene.weights.z > 0.0) {
    p += scene.weights.z * trefoil(u, a, t);
  }
  p += scatter * (vec3f(random(i + 3u), random(i + 4u), random(i + 5u)) * 2.0 - 1.0);

  p = vec3f(p.x, rotate(p.yz, 0.72 + sin(t * 0.17) * 0.16));
  let tilt = rotate(p.xz, 0.27 * sin(t * 0.2));
  p = vec3f(rotate(vec2f(tilt.x, p.y), 0.86), tilt.y);
  p = vec3f(p.x, rotate(p.yz, scene.rotation.y));
  let xz = rotate(p.xz, scene.rotation.x);
  let center = vec2f(xz.x, p.y) / (1.0 - xz.y * 0.23);

  let depth = smoothstep(-0.65, 0.62, xz.y);
  let glow = 0.5 + 0.5 * cos(3.0 * a + 2.0 * u - t * 0.54);
  let filament = pow(seed, 4.0);
  let brightness = (0.12 + 0.75 * depth) * (0.21 + 1.5 * filament + 0.29 * glow);
  let heat = glow * glow * (0.24 + 0.76 * filament);
  let color = mix(vec3f(1.0, 0.16, 0.036), vec3f(1.0, 0.84, 0.64), heat);
  let size = 0.0019 + 0.0008 * random(i + 6u) + scatter * 0.0018;
  let corners = array(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
  let offset = corners[v];
  return Particle(vec4f(center + offset * size, 0, 1), offset, color * brightness);
}

@fragment fn fs_main(p: Particle) -> @location(0) vec4f {
  let falloff = max(0.0, 1.0 - dot(p.offset, p.offset));
  return vec4f(p.light * falloff * falloff, 1.0);
}
