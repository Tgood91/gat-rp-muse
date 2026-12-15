import { startGame } from "./game/loop.js";
import { telemetry } from "./telemetry.js";
telemetry.track("session_start", { device: matchMedia("(pointer:coarse)").matches ? "mobile" : "desktop",
  referrer_host: document.referrer ? new URL(document.referrer).host : "" });
startGame(document.getElementById("game") as HTMLCanvasElement);
