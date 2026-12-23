import { useEffect, useRef } from "react";

const SWEEP_SECONDS = 48;
const FRAME_MS = 1000 / 30;

function createScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const banner = canvas.closest<HTMLElement>(".hero-banner");
  const sky = document.createElement("canvas");
  const background = sky.getContext("2d")!;
  let width = 0;
  let height = 0;
  let scale = 1;

  const rim = (x: number) =>
    height * 0.46 + Math.min(94, width * 0.072) * (2 * x / width - 1) ** 2;

  // Cache the atmospheric layers and film grain.
  function resize(w: number, h: number) {
    if (!w || !h || (w === width && h === height)) return false;
    width = w;
    height = h;
    scale = Math.max(0.6, Math.min(1, w / 820));
    canvas.width = sky.width = Math.min(1800, Math.round(w * devicePixelRatio));
    canvas.height = sky.height = Math.round(h * canvas.width / w);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const pixels = background.createImageData(sky.width, sky.height);
    for (let x = 0; x < sky.width; x++) {
      const y0 = rim(x * w / sky.width);
      for (let y = 0; y < sky.height; y++) {
        const d = (y * h / sky.height - y0) / (0.54 + scale * 0.46);
        const grain = 0.9 + Math.random() * 0.2;
        const core = Math.exp(-(((d + 3) / 10) ** 2)) * grain;
        const blue = Math.exp(-(((d + 13) / 14) ** 2)) * grain;
        const red = Math.exp(-(((d - 4) / 7) ** 2)) * grain;
        const i = (y * sky.width + x) * 4;
        pixels.data[i] = 15 + 168 * core + 34 * blue + 105 * red;
        pixels.data[i + 1] = 15 + 181 * core + 26 * blue + 38 * red;
        pixels.data[i + 2] = 14 + 127 * core + 135 * blue + 12 * red;
        pixels.data[i + 3] = 255;
      }
    }
    background.putImageData(pixels, 0, 0);
    return true;
  }

  function glow(x: number, y: number, radius: number, color: string) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, "transparent");
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function draw(t: number) {
    ctx.drawImage(sky, 0, 0, width, height);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    // Start at the reference position and hide the wrap at the edges.
    const progress = (0.24 + t / SWEEP_SECONDS) % 1;
    const intensity = Math.min(1, progress * 12, (1 - progress) * 12);
    const x = width * progress;
    // The two text blocks share the canvas centre, but have different widths.
    banner?.style.setProperty("--flare-offset", `${(x - width / 2).toFixed(1)}px`);
    const y = rim(x);
    const pulse = 1 + 0.035 * Math.sin(t * 1.4) + 0.012 * Math.cos(t * 3);
    ctx.translate(x, y);
    ctx.rotate(Math.atan((rim(x + 1) - rim(x - 1)) / 2));
    ctx.scale(scale, scale);

    ctx.globalAlpha = intensity;
    glow(0, 0, 96 * pulse, "#ff692432");
    glow(0, 0, 52 * pulse, "#ffb47580");

    // Each ray grows and turns independently around the moving sun.
    for (let i = 0; i < 76; i++) {
      const phase = i * 2.4 + t * (1 + (i % 5) * 0.3);
      const length = (62 + 24 * Math.sin(phase) + 10 * Math.sin(i)) * pulse;
      ctx.save();
      ctx.rotate(i * 2.4 + 0.06 * Math.sin(phase * 0.6));
      ctx.scale(length / 45, 0.11 + (i % 7) * 0.028);
      glow(22, 0, 31, "#ff914610");
      ctx.restore();
    }
    ctx.scale(1.4, 1);
    glow(0, 0, 27 * pulse, "#fff2d8b0");
    glow(0, 0, 14, "#ffffffca");
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = intensity;
    glow(width / 2 + (width / 2 - x) * 0.16, y + 22, 11 * scale, "#795fff26");
    glow(width - x, y + 12, 28 * scale, "#5139ff0c");
    ctx.restore();
  }

  return { draw, resize };
}

export function HorizonCanvas({ paused }: { paused: boolean }) {
  const seconds = useRef(0);
  const sceneRef = useRef<ReturnType<typeof createScene> | null>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const scene = (sceneRef.current ??= createScene(canvas));
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let visible = true;

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      if (last && time - last < FRAME_MS) return;
      if (last) seconds.current += Math.min(time - last, 250) / 1000;
      last = time;
      scene.draw(seconds.current);
    };

    const sync = () => {
      const run = !paused && visible && !document.hidden && !motionQuery.matches;
      if (run && !frame) frame = requestAnimationFrame(tick);
      if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    };

    const measure = () => {
      const box = canvas.getBoundingClientRect();
      // Resizing clears the buffer, so repaint at once rather than wait a tick.
      if (scene.resize(box.width, box.height)) scene.draw(seconds.current);
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      sync();
    });
    intersectionObserver.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    motionQuery.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motionQuery.removeEventListener("change", sync);
    };
  }, [paused]);

  return (
    <canvas
      ref={ref} aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[28rem] w-screen max-w-none -translate-1/2"
    />
  );
}
