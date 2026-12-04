(() => {
  const STYLE_META = {
    pixel: {
      desc: "Authentic 7x11 LED dot matrix aesthetic with frosted acrylic contrast backplate.",
      supportsSeconds: true
    },
    verticalBahnschrift: {
      desc: "Nothing OS & DIN-standard geometric typography in a 2-row vertical stack.",
      supportsSeconds: false
    },
    verticalSegoe: {
      desc: "Dual-weight vertical presentation pairing bold hours with extra-light Segoe UI minutes.",
      supportsSeconds: false
    },
    verticalImpact: {
      desc: "Bold condensed Swiss poster aesthetic with ultra-heavy Impact typography.",
      supportsSeconds: false
    },
    ansiShadow: {
      desc: "Retro terminal ASCII block-art clock with crisp phosphor palettes.",
      supportsSeconds: true
    },
    flip: {
      desc: "Split acrylic frosted glass cards with Fliqlo-inspired horizontal split seam.",
      supportsSeconds: false
    },
    vintage: {
      desc: "Solari-inspired mechanical train terminal clock with aged ivory numerals.",
      supportsSeconds: false
    },
    macos: {
      desc: "Minimalist Sonoma typography with date above time and clean bottom-left alignment.",
      supportsSeconds: false
    },
    cyberpunk: {
      desc: "Tactical Netrunner HUD terminal with obsidian chassis and top diagnostic bar.",
      supportsSeconds: true
    }
  };

  const stage = document.getElementById("sim-stage");
  const hudBar = document.getElementById("sim-hud-bar");
  const dateEl = document.getElementById("sim-date");
  const hoursEl = document.getElementById("sim-hours");
  const minutesEl = document.getElementById("sim-minutes");
  const secondsEl = document.getElementById("sim-seconds-el");
  const ampmEl = document.getElementById("sim-ampm");
  const batteryEl = document.getElementById("sim-battery-el");
  const descEl = document.getElementById("sim-style-desc");
  const keyEl = document.getElementById("sim-style-key");

  const chk12h = document.getElementById("sim-12h");
  const chkSeconds = document.getElementById("sim-seconds");
  const chkBattery = document.getElementById("sim-battery");
  const tabs = document.querySelectorAll(".sim-tab");

  let activeStyle = "pixel";

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function renderClock() {
    const now = new Date();
    const is12h = chk12h.checked;
    const rawHours = now.getHours();
    const displayHours = is12h ? ((rawHours % 12) || 12) : rawHours;

    dateEl.textContent = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric"
    });

    hoursEl.textContent = pad2(displayHours);
    minutesEl.textContent = pad2(now.getMinutes());
    secondsEl.textContent = ":" + pad2(now.getSeconds());

    const meta = STYLE_META[activeStyle];
    const showSecs = chkSeconds.checked && meta.supportsSeconds;
    secondsEl.hidden = !showSecs;

    ampmEl.hidden = !is12h;
    if (is12h) {
      ampmEl.textContent = rawHours >= 12 ? "PM" : "AM";
    }

    batteryEl.hidden = !chkBattery.checked;
    hudBar.hidden = activeStyle !== "cyberpunk";
  }

  function selectStyle(style) {
    if (!STYLE_META[style]) return;
    activeStyle = style;
    stage.dataset.style = style;

    tabs.forEach((btn) => {
      const selected = btn.dataset.style === style;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });

    const meta = STYLE_META[style];
    descEl.textContent = meta.desc;
    keyEl.textContent = `clockStyle: "${style}"`;
    renderClock();
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => selectStyle(btn.dataset.style));
  });

  [chk12h, chkSeconds, chkBattery].forEach((input) => {
    input.addEventListener("change", renderClock);
  });

  renderClock();
  setInterval(renderClock, 500);

  // Lightbox dialog with mandatory closedby fallback
  const dialog = document.getElementById("lightbox");
  const dialogImg = document.getElementById("lightbox-img");
  const dialogTitle = document.getElementById("lightbox-title");

  document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      dialogImg.src = trigger.dataset.lightboxSrc;
      dialogImg.alt = trigger.dataset.lightboxTitle || "Screenshot preview";
      dialogTitle.textContent = trigger.dataset.lightboxTitle || "Screenshot Preview";
      dialog.showModal();
    });
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (isDialogContent) return;
      dialog.close();
    });
  }
})();
