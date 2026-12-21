const { spawn } = require("child_process");

console.log("🚀 Starting Codways Hackathon Portal Backend & Frontend...");

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const backend = spawn(npmCmd, ["run", "dev"], {
  cwd: "./backend",
  stdio: "inherit",
  shell: true,
});

const frontend = spawn(npmCmd, ["run", "dev"], {
  cwd: "./frontend",
  stdio: "inherit",
  shell: true,
});

backend.on("error", (err) => console.error("❌ Backend process error:", err));
frontend.on("error", (err) => console.error("❌ Frontend process error:", err));

const cleanup = () => {
  console.log("\n🛑 Shutting down backend and frontend...");
  try {
    if (isWin) {
      if (backend.pid) spawn("taskkill", ["/pid", backend.pid, "/f", "/t"]);
      if (frontend.pid) spawn("taskkill", ["/pid", frontend.pid, "/f", "/t"]);
    } else {
      backend.kill();
      frontend.kill();
    }
  } catch (e) {
    // ignore cleanup errors
  }
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
