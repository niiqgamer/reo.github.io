// Runs a function in headless Google Chrome and returns its result: run(fn, args). Needs Node 22+, no npm packages.
const { spawn } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const CHROME = process.env.CHROME || ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(f => fs.existsSync(f));
exports.fileUrl = p => "file:///" + encodeURI(p.replace(/\\/g, "/"));
exports.run = async (fn, args) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "slice-")), blank = path.join(dir, "b.html"); fs.writeFileSync(blank, "<!doctype html>");
  const ch = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--allow-file-access-from-files", "--no-first-run", exports.fileUrl(blank)], { stdio: ["ignore", "ignore", "pipe"] });
  try {
    const port = await new Promise((r, j) => { let b = ""; ch.stderr.on("data", d => { b += d; const m = b.match(/ws:\/\/[^:]+:(\d+)/); if (m) r(m[1]); }); setTimeout(() => j(Error("Chrome did not start")), 15000).unref(); });
    const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page");
    const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    return await new Promise((r, j) => {
      ws.onmessage = e => { const m = JSON.parse(e.data); m.result.exceptionDetails ? j(Error(m.result.exceptionDetails.exception.description)) : r(m.result.result.value); };
      ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: `(${fn})(${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true } }));
    });
  } finally { ch.kill(); await new Promise(r => setTimeout(r, 400)); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
};
