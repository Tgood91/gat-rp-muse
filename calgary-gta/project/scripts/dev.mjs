// Run server + frontend together (local only).
import { spawn } from "node:child_process";
const procs = [
  spawn("npm", ["run", "dev", "-w", "@calgary-gta/server"], { stdio: "inherit" }),
  spawn("npm", ["run", "dev", "-w", "@calgary-gta/frontend"], { stdio: "inherit" }),
];
process.on("SIGINT", () => procs.forEach((p) => p.kill("SIGINT")));
