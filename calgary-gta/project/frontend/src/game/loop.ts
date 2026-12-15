// TODO(port): game loop from the Muse Space (calgary-gta) — driving, cops, [E] menus.
import { drawMap } from "./map.js";
export function startGame(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener("resize", resize); resize();
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); drawMap(ctx, canvas);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function update(_dt: number) { /* TODO(port): vehicle physics, traffic, wanted level */ }
