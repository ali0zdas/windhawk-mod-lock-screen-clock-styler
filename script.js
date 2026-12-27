(() => {
  // ── 1. Lightbox dialog with closedby fallback ──────────────────────────
  const dialog = document.getElementById("lightbox");
  const dialogImg = document.getElementById("lightbox-img");
  const dialogTitle = document.getElementById("lightbox-title");

  document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!dialog || !dialogImg || !dialogTitle) return;
      dialogImg.src = trigger.dataset.lightboxSrc;
      dialogImg.alt = trigger.dataset.lightboxTitle || "Screenshot preview";
      dialogTitle.textContent = trigger.dataset.lightboxTitle || "Screenshot Preview";
      dialog.showModal();
    });
  });

  if (dialog && !("closedBy" in HTMLDialogElement.prototype)) {
    // Test the pointer position, not event.target: the dialog is also the target for its
    // own padding and the gaps between its children.
    const outside = (event, dlg) => {
      const rect = dlg.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;

    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = outside(event, dialog);
    });
    dialog.addEventListener("pointerup", (event) => {
      if (pressedOutside && outside(event, dialog)) dialog.close();
      pressedOutside = false;
    });
  }

  // ── 2. Live Windhawk catalog stats (users & rating) ────────────────────
  const usersEl = document.getElementById("wh-users");
  const ratingEl = document.getElementById("wh-rating");
  if (usersEl && ratingEl) {
    fetch("https://mods.windhawk.net/catalog.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const details = data?.mods?.["lock-screen-clock-styler"]?.details;
        if (!details) return;
        if (typeof details.users === "number") {
          usersEl.textContent = details.users.toLocaleString("en-US");
        }
        if (typeof details.rating === "number") {
          ratingEl.textContent = `${details.rating}/10`;
        }
      })
      .catch(() => {
        // Keep baked-in fallback values silently when offline.
      });
  }

  // ── 3. Responsive navigation: inline row when it fits, popover otherwise ─
  const header = document.querySelector(".site-header");
  const navInner = header?.querySelector(".header-inner");
  const navMenu = header?.querySelector(".site-menu");
  const menuButton = header?.querySelector(".menu-button");

  if (
    header &&
    navInner &&
    navMenu &&
    menuButton &&
    "popover" in HTMLElement.prototype
  ) {
    let lastHeaderWidth = 0;

    const updateNavigation = () => {
      const wasOpen = navMenu.matches(":popover-open");

      // Measure the inline row, then toggle between inline and popover layouts.
      navMenu.removeAttribute("popover");
      header.classList.add("is-measuring", "is-wide");
      const isWide = navInner.scrollWidth <= navInner.clientWidth;

      header.classList.toggle("is-wide", isWide);
      if (!isWide) {
        navMenu.setAttribute("popover", "auto");
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
        if (!isWide && wasOpen && !navMenu.matches(":popover-open")) {
          navMenu.showPopover();
        }
      });
    };

    if (typeof ResizeObserver === "function") {
      const resizeObserver = new ResizeObserver(() => {
        const headerWidth = navInner.clientWidth;
        if (header.classList.contains("is-wide") || headerWidth > lastHeaderWidth) {
          updateNavigation();
        }
        lastHeaderWidth = headerWidth;
      });
      resizeObserver.observe(header);
      resizeObserver.observe(navMenu);
    } else {
      window.addEventListener("resize", updateNavigation);
    }

    navMenu.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link || header.classList.contains("is-wide")) return;
      if (navMenu.matches(":popover-open")) navMenu.hidePopover();
    });

    updateNavigation();
    document.fonts?.ready.then(updateNavigation);
  }

  // ── 4. Hide the sticky header while scrolling down (fallback) ──────────
  if (header && !CSS.supports("container-type", "scroll-state")) {
    let lastY = window.scrollY;
    window.addEventListener(
      "scroll",
      () => {
        const y = Math.max(
          0,
          Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight)
        );
        if (y === lastY) return;
        header.classList.toggle("is-hidden", y > lastY && y > header.offsetHeight);
        lastY = y;
      },
      { passive: true }
    );
  }

  // ── 5. Interactive ASCII Ocean grid background (no fish/creatures) ─────
  // Adapted directly from aliozdas.is-a.dev (grid lines + wake diffusion only).
  const canvas = document.getElementById("ocean-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const bgCanvas = document.createElement("canvas");
  const bgCtx = bgCanvas.getContext("2d");
  if (!bgCtx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ALPHA_LEVELS = 6;
  const WAKE_RGB = [66, 135, 255];
  const GRID_STROKE = "rgba(255,255,255,0.055)";
  const wakeStyles = Array.from({ length: ALPHA_LEVELS }, (_, l) => {
    const a = (l + 1) / ALPHA_LEVELS;
    return `rgba(${WAKE_RGB[0]},${WAKE_RGB[1]},${WAKE_RGB[2]},${a.toFixed(3)})`;
  });

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cw = 10;
  let ch = 15;
  let cols = 0;
  let rows = 0;
  let energy = new Float32Array(0);
  let energyTmp = new Float32Array(0);
  const bucketCounts = new Int32Array(ALPHA_LEVELS);
  const bucketStarts = new Int32Array(ALPHA_LEVELS);
  const bucketCursor = new Int32Array(ALPHA_LEVELS);
  let bucketOf = new Uint8Array(0);
  let bucketOrder = new Int32Array(0);

  let raf = 0;
  let last = 0;
  let lastWakePaint = 0;
  let pageVisible = !document.hidden;

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

  function paintGrid() {
    bgCanvas.width = Math.round(width * dpr);
    bgCanvas.height = Math.round(height * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCtx.fillStyle = "#000";
    bgCtx.fillRect(0, 0, width, height);

    bgCtx.setTransform(1, 0, 0, 1, 0, 0);
    bgCtx.strokeStyle = GRID_STROKE;
    bgCtx.lineWidth = 1;
    bgCtx.beginPath();
    for (let c = 0; c <= Math.ceil(width / cw); c++) {
      const x = Math.round(c * cw * dpr) + 0.5;
      bgCtx.moveTo(x, 0);
      bgCtx.lineTo(x, height * dpr);
    }
    for (let r = 0; r <= Math.ceil(height / ch); r++) {
      const y = Math.round(r * ch * dpr) + 0.5;
      bgCtx.moveTo(0, y);
      bgCtx.lineTo(width * dpr, y);
    }
    bgCtx.stroke();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const prevCols = cols;
    const prevRows = rows;
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = clamp(Math.round(width / 128), 7, 12);
    ch = Math.round(cw * 1.45);
    cols = Math.ceil(width / cw);
    rows = Math.ceil(height / ch);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    if (cols !== prevCols || rows !== prevRows) {
      const n = cols * rows;
      energy = new Float32Array(n);
      energyTmp = new Float32Array(n);
      bucketOf = new Uint8Array(n);
      bucketOrder = new Int32Array(n);
    }
    paintGrid();
    renderFrame();
  }

  function stamp(x, y, radius, amount) {
    const c0 = Math.floor(x / cw);
    const r0 = Math.floor(y / ch);
    for (let r = r0 - radius; r <= r0 + radius; r++) {
      for (let c = c0 - radius; c <= c0 + radius; c++) {
        if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
        const d = Math.hypot(c - c0, (r - r0) * 1.4);
        if (d > radius + 0.5) continue;
        const i = r * cols + c;
        energy[i] = Math.min(1.6, energy[i] + amount * (1 - d / (radius + 1)));
      }
    }
  }

  function diffuse(dt) {
    const decay = Math.exp(-dt * 1.5);
    for (let r = 0; r < rows; r++) {
      const rOff = r * cols;
      for (let c = 0; c < cols; c++) {
        const i = rOff + c;
        const l = c > 0 ? energy[i - 1] : energy[i];
        const rt = c < cols - 1 ? energy[i + 1] : energy[i];
        const u = r > 0 ? energy[i - cols] : energy[i];
        const d = r < rows - 1 ? energy[i + cols] : energy[i];
        energyTmp[i] = (energy[i] * 4 + l + rt + u + d) * 0.125 * decay;
      }
    }
    const swap = energy;
    energy = energyTmp;
    energyTmp = swap;
  }

  function renderFrame() {
    if (cols === 0) return false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bgCanvas, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const n = cols * rows;
    bucketCounts.fill(0);
    let anyActive = false;

    for (let i = 0; i < n; i++) {
      const e = energy[i];
      if (e <= 0.45) {
        bucketOf[i] = ALPHA_LEVELS;
        continue;
      }
      const level = clamp(Math.floor((e - 0.45) * 5), 0, ALPHA_LEVELS - 1);
      bucketOf[i] = level;
      bucketCounts[level]++;
      anyActive = true;
    }

    if (!anyActive) return false;

    bucketStarts[0] = 0;
    for (let b = 1; b < ALPHA_LEVELS; b++) {
      bucketStarts[b] = bucketStarts[b - 1] + bucketCounts[b - 1];
    }
    bucketCursor.set(bucketStarts);
    for (let i = 0; i < n; i++) {
      const b = bucketOf[i];
      if (b < ALPHA_LEVELS) bucketOrder[bucketCursor[b]++] = i;
    }

    const size = Math.max(2, Math.round(cw * 0.19)) + 1;
    for (let b = 0; b < ALPHA_LEVELS; b++) {
      const count = bucketCounts[b];
      if (!count) continue;
      ctx.fillStyle = wakeStyles[b];
      const start = bucketStarts[b];
      for (let k = start; k < start + count; k++) {
        const i = bucketOrder[k];
        const col = i % cols;
        const row = (i / cols) | 0;
        ctx.fillRect(
          Math.round(col * cw + cw * 0.66 - size / 2),
          Math.round(row * ch + ch * 0.64 - size / 2),
          size,
          size
        );
      }
    }
    return true;
  }

  function step(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    diffuse(dt);
    if (renderFrame()) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  }

  function ensureAnimation() {
    if (raf || !pageVisible || reducedMotion.matches) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  }

  function schedule() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!pageVisible || reducedMotion.matches) {
      renderFrame();
      return;
    }
    ensureAnimation();
  }

  function toLocal(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    return { x, y, inside };
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const { x, y, inside } = toLocal(e);
      if (!inside || reducedMotion.matches) return;
      if (e.target && e.target.closest && e.target.closest("[data-ui]")) return;
      const now = performance.now();
      if (now - lastWakePaint < 90) return;
      lastWakePaint = now;
      stamp(x, y, 6, 1.4);
      ensureAnimation();
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target && e.target.closest && e.target.closest("[data-ui]")) return;
      const { x, y, inside } = toLocal(e);
      if (inside && !reducedMotion.matches) {
        stamp(x, y, 6, 1.4);
        ensureAnimation();
      }
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    pageVisible = !document.hidden;
    schedule();
  });
  reducedMotion.addEventListener("change", schedule);

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener("resize", resize);
  }

  resize();
  schedule();
})();
