// Runs the whole TrackMarg site locally: the hub (repo root) on :5173 and the Transport
// app / platform overview (landing-page/) on :5176. Each app's .env.development points at the
// other on these ports, so keep them fixed. Ctrl+C stops both.
import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const transportDir = fileURLToPath(new URL("../landing-page/", import.meta.url))

for (const [name, dir] of [["hub", root], ["landing-page", transportDir]]) {
  if (!existsSync(join(dir, "node_modules"))) {
    console.error(`[${name}] dependencies missing - run "npm install" in ${dir} first.`)
    process.exit(1)
  }
}

const apps = [
  { name: "hub", cwd: root, port: 5173, color: "\x1b[36m" },
  { name: "landing-page", cwd: transportDir, port: 5176, color: "\x1b[33m" },
]

const children = apps.map(({ name, cwd, port, color }) => {
  const child = spawn("npx", ["vite", "--port", String(port), "--strictPort"], {
    cwd,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  })
  const prefix = `${color}[${name}]\x1b[0m `
  const relay = (stream, out) =>
    stream.on("data", (chunk) => {
      for (const line of chunk.toString().split(/\r?\n/)) if (line.trim()) out.write(prefix + line + "\n")
    })
  relay(child.stdout, process.stdout)
  relay(child.stderr, process.stderr)
  child.on("exit", (code) => {
    console.log(`${prefix}exited (${code ?? "signal"}) - stopping the other app`)
    shutdown(code ?? 0)
  })
  return child
})

console.log("TrackMarg: open http://localhost:5173/ (hub) - overview runs on http://localhost:5176/")

let stopping = false
function shutdown(code) {
  if (stopping) return
  stopping = true
  for (const child of children) if (child.exitCode === null) child.kill()
  setTimeout(() => process.exit(code), 500)
}
process.on("SIGINT", () => shutdown(0))
process.on("SIGTERM", () => shutdown(0))
