"use client";

import { useEffect, useRef, useState } from "react";
import { type Gpu, init } from "vgpu";
import { createSculpture, shapes } from "./renderer";

export function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef({ x: 0, y: 0, moved: false });
  const [shape, setShape] = useState(0);
  const [art, setArt] = useState<ReturnType<typeof createSculpture>>();
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    if (!navigator.gpu) return;
    let gpu: Gpu | undefined;
    let disposed = false;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(motion.matches);
    motion.addEventListener("change", updateMotion);
    updateMotion();

    function fallback() {
      if (disposed) return;
      setArt(undefined);
      gpu?.dispose();
    }

    init({ powerPreference: "low-power" })
      .then((device) => {
        if (disposed || !canvas.current) return device.dispose();
        gpu = device;
        gpu.lost.then(fallback);
        gpu.onError(fallback);
        setArt(createSculpture(gpu, canvas.current));
      })
      .catch(fallback);

    return () => {
      disposed = true;
      motion.removeEventListener("change", updateMotion);
      gpu?.dispose();
    };
  }, []);

  useEffect(() => art?.show(shape, reducedMotion), [art, shape, reducedMotion]);

  function changeShape() {
    setShape((index) => (index + 1) % shapes.length);
  }

  return (
    <div className="[container-type:size] relative min-h-[min(55vw,30svh)] xl:absolute xl:inset-0">
      <canvas
        ref={canvas}
        width={1280}
        height={1280}
        tabIndex={0}
        aria-label={`Particle sculpture, ${shapes[shape]}`}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, moved: false };
        }}
        onPointerMove={(event) => {
          if (
            !event.isPrimary ||
            !event.currentTarget.hasPointerCapture(event.pointerId)
          )
            return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          if (!drag.current.moved && Math.hypot(dx, dy) < 5) return;
          const scale = Math.PI / event.currentTarget.clientWidth;
          art?.rotate(dx * scale, dy * scale);
          drag.current = { x: event.clientX, y: event.clientY, moved: true };
        }}
        onClick={(event) => {
          if (!drag.current.moved || event.detail === 0) changeShape();
        }}
        onKeyDown={(event) => {
          switch (event.key) {
            case "Enter":
            case " ":
              changeShape();
              break;
            case "ArrowLeft":
            case "ArrowRight":
              art?.rotate(event.key === "ArrowLeft" ? -0.15 : 0.15, 0);
              break;
            case "ArrowUp":
            case "ArrowDown":
              art?.rotate(0, event.key === "ArrowUp" ? -0.15 : 0.15);
              break;
            default:
              return;
          }
          event.preventDefault();
        }}
        className="absolute top-1/2 left-1/2 aspect-square w-[min(112vw,112cqh)] -translate-1/2 cursor-pointer rounded-full [mask-image:radial-gradient(black_60%,transparent_71%)] bg-cover focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-white/60 sm:w-[min(96vw,115cqh)] xl:left-[64%] xl:w-[min(70vw,96svh)]"
        style={{
          touchAction: art ? "none" : "auto",
          backgroundImage: art ? undefined : `url(/sculpture-${shape}.webp)`,
        }}
      />
    </div>
  );
}
