// TODO(port): roads rendering, minimap (zoom/drag), Real Calgary OSM toggle (drawn fallback).
export function drawMap(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
  ctx.fillStyle = "#101418"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#8ab4ff"; ctx.font = "16px system-ui";
  ctx.fillText("Calgary GTA — scaffold (port map renderer here)", 16, 28);
}
