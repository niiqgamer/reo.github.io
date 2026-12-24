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
    let id = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data), w = wait.get(m.id); if (w) { wait.delete(m.id); w(m); } };
    const evaluate = expression => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } })); });
    // the blank page must be there first: a script that starts during the navigation is cut off half way
    for (let i = 0; i < 100; i++) { const m = await evaluate('location.protocol === "file:" && document.readyState === "complete"'); if (m.result && m.result.result.value === true) break; await new Promise(r => setTimeout(r, 50)); }
    const m = await evaluate(`(${fn})(${JSON.stringify(args)})`);
    if (m.error) throw Error(m.error.message); if (m.result.exceptionDetails) throw Error(m.result.exceptionDetails.exception.description);
    return m.result.result.value;
  } finally { ch.kill(); await new Promise(r => setTimeout(r, 400)); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
};
