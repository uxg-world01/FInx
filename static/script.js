/* ============================================================
   COSMIC AURORA · script.js
   ============================================================ */

/* ---------- 1. PARTICLE CONSTELLATION ---------- */
class ParticleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.mouse = { x: -9999, y: -9999 };
    this.maxDist = 110;
    this.resize();
    this.init();
    this.loop();
    window.addEventListener("resize", () => { this.resize(); this.init(); });
    window.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    window.addEventListener("mouseleave", () => {
      this.mouse.x = -9999; this.mouse.y = -9999;
    });
  }
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  init() {
    this.particles = [];
    const count = Math.min(120, Math.floor((this.canvas.width * this.canvas.height) / 14000));
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.4,
        hue: 155 + Math.random() * 70
      });
    }
  }
  loop() {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      let r = p.r, alpha = 0.65;
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 130) {
        r = p.r * (1 + (130 - d) / 55);
        alpha = 0.65 + (130 - d) / 280;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 95%, 62%, ${alpha})`;
      ctx.fill();
    }

    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i], b = this.particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < this.maxDist) {
          const alpha = (1 - d / this.maxDist) * 0.14;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `hsla(170, 90%, 55%, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(() => this.loop());
  }
}

/* ---------- 2. ROLLING NUMBER (ODOMETER) ---------- */
function rollingNumber(el, value) {
  const target = Number(value);

  if (!Number.isFinite(target)) {
    el.textContent = String(value);
    return;
  }

  const decimals = Math.abs(target) < 1 ? 4 : 2;
  const str = Math.abs(target).toFixed(decimals);

  el.replaceChildren();
  if (target < 0) {
    const minus = document.createElement("span");
    minus.className = "digit-static";
    minus.textContent = "-";
    el.appendChild(minus);
  }

  str.split("").forEach((ch, i) => {
    if (ch === ".") {
      const dot = document.createElement("span");
      dot.className = "digit-static dot";
      dot.textContent = ".";
      el.appendChild(dot);
    } else {
      const wheel = document.createElement("span");
      wheel.className = "digit-wheel";
      const track = document.createElement("span");
      track.className = "digit-track";

      for (let n = 0; n <= 9; n++) {
        const s = document.createElement("span");
        s.textContent = n;
        track.appendChild(s);
      }
      wheel.appendChild(track);
      el.appendChild(wheel);

      setTimeout(() => {
        const digitHeight = track.firstElementChild.getBoundingClientRect().height;
        track.style.transform = `translateY(-${Number(ch) * digitHeight}px)`;
      }, 60 + i * 90);
    }
  });
}

/* ---------- 3. CANDLESTICK CHART ---------- */
let chart = null;
let candleSeries = null;
let priceLines = [];

function initChart() {
  const container = document.getElementById("chart");
  if (!container) return;
  container.innerHTML = "";

  chart = LightweightCharts.createChart(container, {
    autoSize: true,
    layout: {
      background: { type: "solid", color: "transparent" },
      textColor: "#a8c4e0",
      fontFamily: "'JetBrains Mono', 'Segoe UI', monospace"
    },
    grid: {
      vertLines: { color: "rgba(120, 180, 220, 0.06)" },
      horzLines: { color: "rgba(120, 180, 220, 0.06)" }
    },
    crosshair: {
      mode: LightweightCharts.CrosshairMode.Normal,
      vertLine: { color: "rgba(0, 217, 255, 0.55)", width: 1, style: 2, labelBackgroundColor: "#00d9ff" },
      horzLine: { color: "rgba(0, 217, 255, 0.55)", width: 1, style: 2, labelBackgroundColor: "#00d9ff" }
    },
    rightPriceScale: { borderColor: "rgba(120, 180, 220, 0.15)", scaleMargins: { top: 0.15, bottom: 0.15 } },
    timeScale: { borderColor: "rgba(120, 180, 220, 0.15)", timeVisible: true, secondsVisible: false }
  });

  candleSeries = chart.addCandlestickSeries({
    upColor: "#00ffb3", downColor: "#ff6b6b",
    borderUpColor: "#00ffb3", borderDownColor: "#ff6b6b",
    wickUpColor: "rgba(0, 255, 179, 0.85)", wickDownColor: "rgba(255, 107, 107, 0.85)"
  });
}

function updateChart(ohlcv, levels) {
  if (!chart) initChart();
  if (!candleSeries) return;

  priceLines.forEach(l => { try { candleSeries.removePriceLine(l); } catch (e) {} });
  priceLines = [];

  candleSeries.setData(ohlcv);

  const config = {
    R3: { color: "#00ffb3", style: 2, width: 1 },
    R2: { color: "#00ffb3", style: 2, width: 1 },
    R1: { color: "#00ffb3", style: 2, width: 1 },
    Open: { color: "#ffc93c", style: 0, width: 2 },
    S1: { color: "#ff6b6b", style: 2, width: 1 },
    S2: { color: "#ff6b6b", style: 2, width: 1 },
    S3: { color: "#ff6b6b", style: 2, width: 1 }
  };

  Object.entries(config).forEach(([name, cfg]) => {
    const price = levels[name];
    if (price && isFinite(price)) {
      const line = candleSeries.createPriceLine({
        price, color: cfg.color, lineWidth: cfg.width,
        lineStyle: cfg.style, axisLabelVisible: true, title: name
      });
      priceLines.push(line);
    }
  });

  chart.timeScale().fitContent();
}

/* ---------- 4. MAIN ANALYZE ---------- */
async function analyze() {
  const symbolEl   = document.getElementById("symbol");
  const loading    = document.getElementById("loading");
  const errEl      = document.getElementById("error");
  const dashboard  = document.getElementById("dashboard");
  const titleEl    = document.getElementById("title");
  const biasEl     = document.getElementById("bias");
  const timesEl    = document.getElementById("times");
  const newsEl     = document.getElementById("news");

  if (!symbolEl || !dashboard) return;

  const symbol = symbolEl.value.trim();
  if (!symbol) return;

  if (loading)   loading.style.display = "block";
  if (errEl)     errEl.textContent = "";
  dashboard.style.display = "none";

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);

    dashboard.style.display = "block";

    if (titleEl) {
      titleEl.innerHTML = `<span>${data.symbol}</span> · ${data.asset_type.replace("_", " ")} · ${data.last_close}`;
    }
    if (biasEl) biasEl.textContent = `Bias · ${data.bias}`;

    const movePctEl = document.getElementById("move-pct");
    if (movePctEl) {
      const movePct = data.market_move_pct;
      movePctEl.textContent = typeof movePct === "number" && Number.isFinite(movePct)
        ? `${movePct.toFixed(2)}%`
        : "—";
    }

    // Trigger Rolling Numbers
    setTimeout(() => {
      document.querySelectorAll("[data-level]").forEach(el => {
        const key = el.dataset.level;
        if (data.levels && data.levels[key] !== undefined) rollingNumber(el, data.levels[key]);
      });
      document.querySelectorAll("[data-range]").forEach(el => {
        const key = el.dataset.range;
        if (data.range && data.range[key] !== undefined) rollingNumber(el, data.range[key]);
      });
      document.querySelectorAll("[data-or]").forEach(el => {
        const key = el.dataset.or;
        if (data.opening_range && data.opening_range[key] !== undefined) rollingNumber(el, data.opening_range[key]);
      });
    }, 80);

    // Render Chart
    if (data.ohlcv && data.ohlcv.length && document.getElementById("chart")) {
      requestAnimationFrame(() => updateChart(data.ohlcv, data.levels));
    }

    // Render Times
    if (timesEl && Array.isArray(data.turning_time_windows)) {
      timesEl.innerHTML = "";
      data.turning_time_windows.forEach((t, i) => {
        const li = document.createElement("li");
        li.textContent = t;
        li.style.animationDelay = `${i * 0.08}s`;
        timesEl.appendChild(li);
      });
    }

    // Render News
    if (newsEl && Array.isArray(data.news)) {
      newsEl.innerHTML = "";
      data.news.forEach((n, i) => {
        const li = document.createElement("li");
        li.style.animationDelay = `${i * 0.07}s`;
        li.innerHTML = `
          <a href="${n.url || "#"}" target="_blank" rel="noopener">
            ${n.headline || n.note || "No headline"}
          </a>
          <small>${n.source || ""} ${n.sentiment || ""}</small>`;
        newsEl.appendChild(li);
      });
    }

  } catch (e) {
    console.error(e);
    if (errEl) errEl.textContent = e.message;
  } finally {
    if (loading) loading.style.display = "none";
  }
}

/* ---------- 5. INIT ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("particles");
  if (canvas) new ParticleField(canvas);
});