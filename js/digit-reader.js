// Digit reader — draws on a canvas, then runs the pixels through the C++ Network class
// (neural-net/cpp/Network.cpp, compiled to WebAssembly) and prints a probability for each digit.
// To use better weights, just replace neural-net/weights_and_biases.txt (any layer sizes work).
(function () {
  const root = document.getElementById("digit-reader");
  if (!root) return;
  const base = document.currentScript.src;
  const $ = (s) => root.querySelector(s);
  const pad = $(".dr-pad"), ctx = pad.getContext("2d", { willReadFrequently: true });
  const view = $(".dr-view"), vctx = view.getContext("2d");
  const status = $(".dr-status"), bars = $(".dr-bars");
  const PAPER = [250, 246, 235], INK = "#1b1916";

  for (let d = 0; d < 10; d++) {
    bars.insertAdjacentHTML("beforeend",
      `<div class="dr-bar" data-d="${d}"><span>${d}</span><div class="dr-track"><i></i></div><span>0.0%</span></div>`);
  }

  function clearPad() {
    ctx.fillStyle = "rgb(" + PAPER.join(",") + ")";
    ctx.fillRect(0, 0, 280, 280);
    show(null);
  }

  // ---- WebAssembly (Network.cpp) ----
  let mem, ex;
  const wasi = {
    environ_get: () => 0,
    environ_sizes_get: (a, b) => { const v = new DataView(mem.buffer); v.setUint32(a, 0, true); v.setUint32(b, 0, true); return 0; },
    fd_close: () => 0, fd_seek: () => 0,
    fd_write: (fd, iov, n, out) => { const v = new DataView(mem.buffer); let t = 0; for (let i = 0; i < n; i++) t += v.getUint32(iov + 8 * i + 4, true); v.setUint32(out, t, true); return 0; },
    proc_exit: (c) => { throw new Error("exit " + c); },
    random_get: (p, l) => { crypto.getRandomValues(new Uint8Array(mem.buffer, p, l)); return 0; }
  };

  async function load() {
    if (location.protocol === "file:") {
      status.textContent = "Open this site through a web server (or GitHub Pages) so the model can load.";
      return;
    }
    try {
      const [w, t] = await Promise.all([
        fetch(new URL("../neural-net/network.wasm", base)).then((r) => { if (!r.ok) throw new Error("network.wasm " + r.status); return r.arrayBuffer(); }),
        fetch(new URL("../neural-net/weights_and_biases.txt", base)).then((r) => { if (!r.ok) throw new Error("weights " + r.status); return r.arrayBuffer(); })
      ]);
      const inst = await WebAssembly.instantiate(w, { wasi_snapshot_preview1: wasi });
      ex = inst.instance.exports; mem = ex.memory; ex._initialize();
      const p = ex.alloc_text(t.byteLength);
      new Uint8Array(mem.buffer, p, t.byteLength).set(new Uint8Array(t));
      if (!ex.load_model()) throw new Error("could not read weights file");
      // Describe the network from the weights file: lines of "rows cols"
      const dims = new TextDecoder().decode(t).split("\n").filter((l) => /^\d+ \d+\s*$/.test(l)).map((l) => l.trim().split(" ").map(Number));
      const sizes = dims.length ? [dims[0][1]].concat(dims.map((d) => d[0])) : [];
      status.textContent = "Network " + sizes.join(" → ") + ", sigmoid. Model loaded.";
    } catch (e) {
      status.textContent = "Could not load the model: " + e.message;
    }
  }

  // ---- Preprocessing, MNIST style: fit in a 20x20 box, centre by mass inside 28x28 ----
  function toInput() {
    const d = ctx.getImageData(0, 0, 280, 280).data;
    const ink = new Uint8ClampedArray(280 * 280);
    let x0 = 280, y0 = 280, x1 = -1, y1 = -1;
    for (let i = 0; i < 280 * 280; i++) {
      const v = Math.max(0, Math.min(255, (PAPER[0] - d[i * 4]) / (PAPER[0] - 27) * 255)); // dark ink -> bright
      ink[i] = v;
      if (v > 20) { const x = i % 280, y = (i / 280) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return null;
    const src = document.createElement("canvas"); src.width = 280; src.height = 280;
    const sctx = src.getContext("2d"), img = sctx.createImageData(280, 280);
    for (let i = 0; i < ink.length; i++) img.data.set([ink[i], ink[i], ink[i], 255], i * 4);
    sctx.putImageData(img, 0, 0);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, s = 20 / Math.max(w, h);
    const tw = Math.max(1, Math.round(w * s)), th = Math.max(1, Math.round(h * s));
    const tmp = document.createElement("canvas"); tmp.width = 28; tmp.height = 28;
    const t = tmp.getContext("2d");
    t.imageSmoothingQuality = "high"; t.fillStyle = "#000"; t.fillRect(0, 0, 28, 28);
    t.drawImage(src, x0, y0, w, h, (28 - tw) / 2, (28 - th) / 2, tw, th);
    const im = t.getImageData(0, 0, 28, 28).data;
    let m = 0, cx = 0, cy = 0;
    for (let i = 0; i < 784; i++) { const v = im[i * 4]; m += v; cx += v * (i % 28); cy += v * Math.floor(i / 28); }
    const sx = Math.round(14 - cx / m), sy = Math.round(14 - cy / m), out = new Float32Array(784);
    for (let i = 0; i < 784; i++) {
      const x = (i % 28) + sx, y = Math.floor(i / 28) + sy;
      if (x >= 0 && x < 28 && y >= 0 && y < 28) out[y * 28 + x] = im[i * 4] / 255;
    }
    return out;
  }

  function setBar(d, p, top) {
    const r = bars.children[d];
    r.classList.toggle("top", top);
    r.querySelector("i").style.width = p * 100 + "%";
    r.lastElementChild.textContent = (p * 100).toFixed(1) + "%";
  }

  function show(res) {
    const img = vctx.createImageData(28, 28);
    if (!res) {
      $(".dr-guess").textContent = "–";
      $(".dr-conf").textContent = "Draw a digit";
      for (let d = 0; d < 10; d++) setBar(d, 0, false);
      for (let i = 0; i < 784; i++) img.data.set([PAPER[0], PAPER[1], PAPER[2], 255], i * 4);
      vctx.putImageData(img, 0, 0);
      return;
    }
    for (let i = 0; i < 784; i++) { const v = 250 - res.inp[i] * 223; img.data.set([v, v * .985, v * .94, 255], i * 4); }
    vctx.putImageData(img, 0, 0);
    $(".dr-guess").textContent = res.best;
    $(".dr-conf").textContent = (res.p[res.best] * 100).toFixed(1) + "% confident";
    for (let d = 0; d < 10; d++) setBar(d, res.p[d], d === res.best);
  }

  function run() {
    if (!ex) return;
    const inp = toInput();
    if (!inp) { show(null); return; }
    new Float32Array(mem.buffer, ex.input_ptr(), 784).set(inp);
    const best = ex.predict(); // Network::feed_forward + argmax
    const o = []; let s = 0;
    for (let i = 0; i < 10; i++) { const v = ex.output(i); o.push(v); s += v; }
    show({ inp, best, p: o.map((v) => v / s) });
  }

  // ---- Drawing ----
  let down = false, last = null, queued = false;
  const pos = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * 280 / r.width, (e.clientY - r.top) * 280 / r.height]; };
  function line(a, b) { ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  const sched = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; run(); }); };
  pad.addEventListener("pointerdown", (e) => { down = true; pad.setPointerCapture(e.pointerId); last = pos(e); line(last, [last[0] + 0.01, last[1]]); sched(); });
  pad.addEventListener("pointermove", (e) => { if (!down) return; const p = pos(e); line(last, p); last = p; sched(); });
  ["pointerup", "pointercancel"].forEach((n) => pad.addEventListener(n, () => { down = false; }));
  $(".dr-clear").addEventListener("click", clearPad);

  clearPad();
  load();
})();
