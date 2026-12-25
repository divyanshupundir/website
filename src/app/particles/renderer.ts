import {
  clock,
  draw,
  type Frame,
  frame,
  frameLoop,
  type Gpu,
  surface,
} from "vgpu";
import shader from "./sculpture.wgsl";

export const shapes = ["ribbon", "sphere", "trefoil"] as const;

export function createSculpture(gpu: Gpu, canvas: HTMLCanvasElement) {
  const screen = surface(gpu, canvas, {
    autoResize: false,
    alphaMode: "opaque",
  });
  const particles = draw(gpu, {
    shader,
    instances: 144 * 2048,
    blend: "additive",
  });
  const timer = clock(gpu);
  const scene = { time: 0, rotation: [0, 0], weights: [1, 0, 0] };
  let reducedMotion = false;

  function paint(f: Frame) {
    // Match device pixels, but keep subpixel strands smooth on small canvases
    // and bound GPU work on large displays.
    const pixels = Math.round(canvas.clientWidth * devicePixelRatio);
    const size = Math.min(2560, Math.max(1280, pixels));
    if (screen.size[0] !== size || screen.size[1] !== size) {
      screen.resize([size, size]);
    }
    f.pass(screen, particles.set({ scene }));
  }

  function render() {
    frame(gpu, paint);
  }

  return {
    rotate(x: number, y: number) {
      scene.rotation[0] -= x;
      scene.rotation[1] += y;
      if (reducedMotion) render();
    },
    show(shape: number, reduceMotion: boolean) {
      reducedMotion = reduceMotion;
      const target = shapes.map((_, i) => Number(i === shape));
      if (reducedMotion) {
        scene.weights = target;
        // Observing also triggers the first render.
        const observer = new ResizeObserver(render);
        observer.observe(canvas);
        return () => observer.disconnect();
      }

      // Start at the current blend so repeated clicks never snap to a previous shape.
      const from = [...scene.weights];
      let progress = 0;
      const loop = frameLoop(
        gpu,
        (f) => {
          const dt = Math.min(timer.deltaTime, 0.05);
          scene.time += dt;
          if (progress < 1) {
            progress = Math.min(1, progress + dt / 0.9);
            const blend = progress * progress * (3 - 2 * progress);
            for (let i = 0; i < shapes.length; i++) {
              scene.weights[i] = from[i] * (1 - blend) + target[i] * blend;
            }
          }
          paint(f);
        },
        { fps: 60 },
      );
      return () => loop.stop();
    },
  };
}
