import { clock, draw, frame, frameLoop, type Gpu, surface } from "vgpu";
import shader from "./sculpture.wgsl";

export const shapes = ["ribbon", "sphere", "trefoil"] as const;

export function createSculpture(gpu: Gpu, canvas: HTMLCanvasElement) {
  // Keep subpixel strands smooth while bounding GPU work on large displays.
  const screen = surface(gpu, canvas, {
    size: [1280, 1280],
    alphaMode: "opaque",
  });
  const particles = draw(gpu, {
    shader,
    instances: 144 * 1024,
    blend: "additive",
  });
  const timer = clock(gpu);
  const scene = { time: 0, rotation: [0, 0], weights: [1, 0, 0] };
  let reducedMotion = false;

  function render() {
    frame(gpu, (f) => f.pass(screen, particles.set({ scene })));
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
        render();
        return;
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
          f.pass(screen, particles.set({ scene }));
        },
        { fps: 60 },
      );
      return () => loop.stop();
    },
  };
}
