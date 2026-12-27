(() => {
  "use strict";

  // === KONFIGURASI ===
  const AUTO_SEASONAL = true; // true = aktif tiap Desember s/d 5 Januari
  const THEME = "auto";       // "auto" | "dark" | "light"
  const STORAGE_KEY = "portfolio_xmas_enabled";
  const SVG_NS = "http://www.w3.org/2000/svg";

  // 1. Cek periode musim Natal
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  const isChristmasSeason = month === 11 || (month === 0 && day <= 5);
  if (AUTO_SEASONAL && !isChristmasSeason) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let isEnabled = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) isEnabled = saved === "true";
  } catch (err) {
    // Abaikan jika browser memblokir localStorage
  }

  // 2. Helper deteksi tema latar web otomatis (gelap vs terang)
  function detectTheme() {
    if (THEME === "dark" || THEME === "light") return THEME;

    const parseOpaqueRgb = (str) => {
      if (!str) return null;
      const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
      if (alpha < 0.1) return null;
      return [Number(m[1]), Number(m[2]), Number(m[3])];
    };

    const rgb =
      parseOpaqueRgb(getComputedStyle(document.body).backgroundColor) ||
      parseOpaqueRgb(getComputedStyle(document.documentElement).backgroundColor);

    if (!rgb) {
      return window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
    }

    const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    return luminance > 0.62 ? "light" : "dark";
  }

  const activeTheme = detectTheme();
  const isLight = activeTheme === "light";

  // Palet warna sesuai tema
  const palette = isLight
    ? {
        wire: "rgba(100, 116, 139, 0.34)",
        wireSubtle: "rgba(100, 116, 139, 0.18)",
        bulbCore: "#fff3cc",
        haloInner: "rgba(255, 224, 140, 0.9)",
        haloMid: "rgba(209, 150, 46, 0.35)",
        haloOuter: "rgba(209, 150, 46, 0)",
        goldStroke: "rgba(180, 132, 48, 0.78)",
        goldThread: "rgba(160, 118, 45, 0.45)",
        glassTop: "rgba(232, 188, 98, 0.25)",
        glassMid: "rgba(255, 250, 232, 0.52)",
        glassBot: "rgba(166, 118, 38, 0.28)",
        starFill: "rgba(217, 168, 72, 0.24)",
        snowInner: "rgba(148, 178, 212, 0.72)",
        snowMid: "rgba(164, 192, 222, 0.34)",
        snowOuter: "rgba(164, 192, 222, 0)",
        crystalStroke: "rgba(128, 158, 194, 0.85)",
      }
    : {
        wire: "rgba(226, 232, 240, 0.26)",
        wireSubtle: "rgba(226, 232, 240, 0.12)",
        bulbCore: "#fff8df",
        haloInner: "rgba(255, 246, 214, 0.95)",
        haloMid: "rgba(247, 200, 108, 0.42)",
        haloOuter: "rgba(247, 200, 108, 0)",
        goldStroke: "rgba(238, 202, 128, 0.82)",
        goldThread: "rgba(238, 202, 128, 0.4)",
        glassTop: "rgba(255, 246, 218, 0.32)",
        glassMid: "rgba(238, 200, 122, 0.1)",
        glassBot: "rgba(204, 154, 68, 0.26)",
        starFill: "rgba(255, 234, 178, 0.22)",
        snowInner: "rgba(255, 255, 255, 0.95)",
        snowMid: "rgba(230, 242, 255, 0.48)",
        snowOuter: "rgba(210, 232, 255, 0)",
        crystalStroke: "rgba(238, 246, 255, 0.9)",
      };

  // Helper pembuat elemen SVG aman (tanpa innerHTML)
  function createSvg(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  // Titik koordinat di atas kurva Quadratic Bezier
  function pointOnQuad(x0, y0, cx, cy, x2, y2, t) {
    const u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * cx + t * t * x2,
      y: u * u * y0 + 2 * u * t * cy + t * t * y2,
    };
  }

  // 3. Layer Garland & Ornamen SVG
  const headerLayer = document.createElement("div");
  headerLayer.className = "xmas-header-layer";
  headerLayer.setAttribute("aria-hidden", "true");

  function renderGarland() {
    headerLayer.textContent = "";
    const width = window.innerWidth;
    const height = 120;

    const svg = createSvg("svg", {
      class: "xmas-garland-svg",
      viewBox: `0 0 ${width} ${height}`,
      preserveAspectRatio: "none",
    });

    // Definisi gradasi lampu & kaca ornamen
    const defs = createSvg("defs");

    const haloGrad = createSvg("radialGradient", { id: "xmas-bulb-grad" });
    haloGrad.appendChild(createSvg("stop", { offset: "0%", "stop-color": palette.haloInner }));
    haloGrad.appendChild(createSvg("stop", { offset: "38%", "stop-color": palette.haloMid }));
    haloGrad.appendChild(createSvg("stop", { offset: "100%", "stop-color": palette.haloOuter }));
    defs.appendChild(haloGrad);

    const glassGrad = createSvg("linearGradient", {
      id: "xmas-glass-grad",
      x1: "0%",
      y1: "0%",
      x2: "100%",
      y2: "100%",
    });
    glassGrad.appendChild(createSvg("stop", { offset: "0%", "stop-color": palette.glassTop }));
    glassGrad.appendChild(createSvg("stop", { offset: "50%", "stop-color": palette.glassMid }));
    glassGrad.appendChild(createSvg("stop", { offset: "100%", "stop-color": palette.glassBot }));
    defs.appendChild(glassGrad);

    svg.appendChild(defs);

    const swags = Math.max(2, Math.round(width / 270));
    const swagW = width / swags;
    const topY = 2;
    const mainCy = width < 640 ? 44 : 58;
    const subCy = width < 640 ? 30 : 40;

    // Gambar 2 jalur kabel melengkung berlapis
    let mainPath = `M 0 ${topY}`;
    let subPath = `M 0 ${topY}`;
    for (let i = 0; i < swags; i++) {
      const x2 = (i + 1) * swagW;
      const cx = i * swagW + swagW / 2;
      mainPath += ` Q ${cx.toFixed(1)} ${mainCy} ${x2.toFixed(1)} ${topY}`;
      subPath += ` Q ${cx.toFixed(1)} ${subCy} ${x2.toFixed(1)} ${topY}`;
    }

    svg.appendChild(
      createSvg("path", {
        d: subPath,
        fill: "none",
        stroke: palette.wireSubtle,
        "stroke-width": "0.85",
      })
    );
    svg.appendChild(
      createSvg("path", {
        d: mainPath,
        fill: "none",
        stroke: palette.wire,
        "stroke-width": "1.1",
      })
    );

    // Tambah micro fairy lights sepanjang kurva
    const bulbsLayer = createSvg("g");
    const bulbPositions = [0.14, 0.32, 0.5, 0.68, 0.86];

    for (let i = 0; i < swags; i++) {
      const x0 = i * swagW;
      const x2 = (i + 1) * swagW;
      const cx = x0 + swagW / 2;

      // Lampu pada kabel utama
      bulbPositions.forEach((t, j) => {
        const pt = pointOnQuad(x0, topY, cx, mainCy, x2, topY, t);
        const delay = (((i * 5 + j) * 0.67) % 3.6).toFixed(2);
        const dur = (3.4 + ((i + j) % 3) * 0.9).toFixed(1);
        const haloR = (i + j) % 2 === 0 ? 8.5 : 6.5;

        const halo = createSvg("circle", {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: haloR,
          fill: "url(#xmas-bulb-grad)",
          class: "xmas-bulb-halo",
        });
        halo.style.animationDelay = `${delay}s`;
        halo.style.animationDuration = `${dur}s`;

        const core = createSvg("circle", {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: (i + j) % 2 === 0 ? 1.8 : 1.35,
          fill: palette.bulbCore,
          class: "xmas-bulb-core",
        });
        core.style.animationDelay = `${delay}s`;
        core.style.animationDuration = `${dur}s`;

        bulbsLayer.appendChild(halo);
        bulbsLayer.appendChild(core);
      });

      // Aksen lampu super kecil di kabel kedua
      [0.25, 0.75].forEach((t, j) => {
        const pt = pointOnQuad(x0, topY, cx, subCy, x2, topY, t);
        const tiny = createSvg("circle", {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: 1.15,
          fill: palette.bulbCore,
          opacity: "0.8",
          class: "xmas-bulb-core",
        });
        tiny.style.animationDelay = `${((i * 1.1 + j * 1.7) % 3).toFixed(2)}s`;
        bulbsLayer.appendChild(tiny);
      });
    }
    svg.appendChild(bulbsLayer);

    // Helper menggantung ornamen estetik
    function addOrnament(swagIndex, t, len, type, delay) {
      const x0 = swagIndex * swagW;
      const x2 = (swagIndex + 1) * swagW;
      const cx = x0 + swagW / 2;
      const anchor = pointOnQuad(x0, topY, cx, mainCy, x2, topY, t);
      const endY = anchor.y + len;

      const group = createSvg("g", { class: "xmas-ornament" });
      group.style.transformOrigin = `${anchor.x.toFixed(1)}px ${anchor.y.toFixed(1)}px`;
      group.style.animationDelay = `${delay}s`;
      group.style.animationDuration = `${(5.5 + (delay % 2.4)).toFixed(1)}s`;

      // Benang gantung super tipis
      group.appendChild(
        createSvg("line", {
          x1: anchor.x.toFixed(1),
          y1: anchor.y.toFixed(1),
          x2: anchor.x.toFixed(1),
          y2: endY.toFixed(1),
          stroke: palette.goldThread,
          "stroke-width": "0.8",
        })
      );

      let shape;
      if (type === "star") {
        shape = createSvg("g", {
          transform: `translate(${anchor.x.toFixed(1)}, ${(endY + 9).toFixed(1)})`,
        });
        shape.appendChild(
          createSvg("path", {
            d: "M 0 -9 Q 0.9 -0.9 9 0 Q 0.9 0.9 0 9 Q -0.9 0.9 -9 0 Q -0.9 -0.9 0 -9 Z",
            fill: palette.starFill,
            stroke: palette.goldStroke,
            "stroke-width": "0.9",
          })
        );
        shape.appendChild(
          createSvg("circle", { cx: 0, cy: 0, r: 1.4, fill: palette.bulbCore })
        );
      } else if (type === "teardrop") {
        shape = createSvg("g", {
          transform: `translate(${anchor.x.toFixed(1)}, ${(endY + 10).toFixed(1)})`,
        });
        shape.appendChild(
          createSvg("path", {
            d: "M 0 -10 C 5.5 -4 5.5 5 0 11 C -5.5 5 -5.5 -4 0 -10 Z",
            fill: "url(#xmas-glass-grad)",
            stroke: palette.goldStroke,
            "stroke-width": "0.9",
          })
        );
        shape.appendChild(
          createSvg("path", {
            d: "M -2.2 -3 Q -3.2 1.5 -1.4 5",
            fill: "none",
            stroke: palette.bulbCore,
            "stroke-width": "0.75",
            "stroke-linecap": "round",
            opacity: "0.6",
          })
        );
      } else {
        shape = createSvg("g", {
          transform: `translate(${anchor.x.toFixed(1)}, ${(endY + 10.5).toFixed(1)})`,
        });
        shape.appendChild(
          createSvg("rect", {
            x: -1.8,
            y: -10.5,
            width: 3.6,
            height: 2.8,
            rx: 0.7,
            fill: palette.goldStroke,
          })
        );
        shape.appendChild(
          createSvg("circle", {
            cx: 0,
            cy: 0,
            r: 7.8,
            fill: "url(#xmas-glass-grad)",
            stroke: palette.goldStroke,
            "stroke-width": "0.9",
          })
        );
        shape.appendChild(
          createSvg("path", {
            d: "M -3.8 -3 A 5 5 0 0 1 1.2 -5",
            fill: "none",
            stroke: palette.bulbCore,
            "stroke-width": "0.85",
            "stroke-linecap": "round",
            opacity: "0.65",
          })
        );
      }

      group.appendChild(shape);
      svg.appendChild(group);
    }

    // Komposisi asimetris halus di sudut agar bagian tengah navbar lega
    if (width < 520) {
      addOrnament(0, 0.25, 22, "star", 0);
      addOrnament(swags - 1, 0.75, 20, "teardrop", 1.2);
    } else {
      addOrnament(0, 0.22, 26, "bauble", 0);
      addOrnament(0, 0.56, 40, "star", 1.1);
      addOrnament(swags - 1, 0.44, 38, "star", 0.6);
      addOrnament(swags - 1, 0.78, 24, "teardrop", 1.7);

      if (width >= 1024 && swags >= 4) {
        addOrnament(1, 0.5, 18, "star", 2.2);
        addOrnament(swags - 2, 0.5, 18, "star", 0.9);
      }
    }

    headerLayer.appendChild(svg);
  }

  // 4. Sprite Caching untuk Salju Bokeh & Kristal 6-Sisi
  function createBokehSprite() {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, palette.snowInner);
    grad.addColorStop(0.36, palette.snowMid);
    grad.addColorStop(1, palette.snowOuter);
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    return c;
  }

  function createCrystalSprite() {
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 48;
    const g = c.getContext("2d");
    g.translate(24, 24);
    g.strokeStyle = palette.crystalStroke;
    g.lineWidth = 1.5;
    g.lineCap = "round";

    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -18);
      // Cabang dalam
      g.moveTo(0, -8.5);
      g.lineTo(-4.2, -12.5);
      g.moveTo(0, -8.5);
      g.lineTo(4.2, -12.5);
      // Cabang luar
      g.moveTo(0, -13.5);
      g.lineTo(-3, -16.5);
      g.moveTo(0, -13.5);
      g.lineTo(3, -16.5);
      g.stroke();
      g.restore();
    }
    return c;
  }

  const bokehSprite = createBokehSprite();
  const crystalSprite = createCrystalSprite();

  // 5. Canvas Salju Parallax (Tajam di layar Retina)
  const canvas = document.createElement("canvas");
  canvas.id = "xmas-snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let animationId = null;

  function createFlake(randomY = true) {
    const roll = Math.random();
    if (roll < 0.5) {
      // Lapisan jauh (kecil & pelan)
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20,
        size: 4 + Math.random() * 4,
        speedY: 0.25 + Math.random() * 0.3,
        swayAmp: 0.15 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.25 + Math.random() * 0.25,
        windFactor: 0.35,
        isCrystal: false,
      };
    } else if (roll < 0.85) {
      // Lapisan tengah (tercampur kristal 6-sisi berputar)
      const isCrystal = Math.random() < 0.34;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24,
        size: isCrystal ? 11 + Math.random() * 7 : 7 + Math.random() * 5,
        speedY: 0.45 + Math.random() * 0.45,
        swayAmp: 0.3 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        opacity: isCrystal ? 0.42 + Math.random() * 0.32 : 0.45 + Math.random() * 0.3,
        windFactor: 0.7,
        isCrystal,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
      };
    }
    // Lapisan depan (bokeh besar lembut)
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -32,
      size: 16 + Math.random() * 12,
      speedY: 0.75 + Math.random() * 0.55,
      swayAmp: 0.4 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.18 + Math.random() * 0.18,
      windFactor: 1.05,
      isCrystal: false,
    };
  }

  function initCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 640 ? 36 : width < 1024 ? 54 : 74;
    flakes = Array.from({ length: count }, () => createFlake(true));
  }

  function drawSnow(time) {
    ctx.clearRect(0, 0, width, height);
    const wind = Math.sin(time * 0.00035) * 0.45;

    for (const f of flakes) {
      f.phase += 0.012;
      f.y += f.speedY;
      f.x += Math.sin(f.phase) * f.swayAmp + wind * f.windFactor;

      if (f.y > height + 30) {
        f.y = -25;
        f.x = Math.random() * width;
      }
      if (f.x > width + 30) f.x = -25;
      if (f.x < -30) f.x = width + 25;

      ctx.globalAlpha = f.opacity;
      if (f.isCrystal) {
        f.rot += f.rotSpeed;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(crystalSprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      } else {
        ctx.drawImage(
          bokehSprite,
          f.x - f.size / 2,
          f.y - f.size / 2,
          f.size,
          f.size
        );
      }
    }

    ctx.globalAlpha = 1;
    animationId = requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (prefersReducedMotion || animationId !== null || document.hidden || !isEnabled) {
      return;
    }
    animationId = requestAnimationFrame(drawSnow);
  }

  function stopSnow() {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  // 6. Tombol Toggle Minimalis (Ikon SVG Snowflake)
  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "xmas-toggle-btn";

  const btnIcon = createSvg("svg", {
    width: 14,
    height: 14,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "aria-hidden": "true",
  });
  [
    "M12 2v20",
    "M2 12h20",
    "M4.93 4.93l14.14 14.14",
    "M19.07 4.93L4.93 19.07",
  ].forEach((d) => btnIcon.appendChild(createSvg("path", { d })));

  const btnLabel = document.createElement("span");
  toggleBtn.appendChild(btnIcon);
  toggleBtn.appendChild(btnLabel);

  function applyState() {
    document.body.classList.toggle("xmas-off", !isEnabled);
    btnLabel.textContent = isEnabled ? "Winter" : "Winter off";
    toggleBtn.setAttribute("aria-pressed", String(isEnabled));
    toggleBtn.setAttribute(
      "aria-label",
      isEnabled ? "Matikan efek musim dingin" : "Nyalakan efek musim dingin"
    );

    if (isEnabled) {
      startSnow();
    } else {
      stopSnow();
    }
  }

  toggleBtn.addEventListener("click", () => {
    isEnabled = !isEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, String(isEnabled));
    } catch (err) {
      // Abaikan jika browser memblokir localStorage
    }
    applyState();
  });

  // 7. Mount ke DOM
  function mount() {
    document.body.classList.add(
      isLight ? "xmas-theme-light" : "xmas-theme-dark"
    );
    document.body.appendChild(headerLayer);
    document.body.appendChild(canvas);
    document.body.appendChild(toggleBtn);

    renderGarland();
    initCanvas();
    applyState();

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const widthChanged = window.innerWidth !== width;
        const heightChangedBig = Math.abs(window.innerHeight - height) > 100;
        if (widthChanged) renderGarland();
        if (widthChanged || heightChangedBig) initCanvas();
      }, 200);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopSnow();
      } else {
        startSnow();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
