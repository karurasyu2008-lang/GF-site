(() => {
  "use strict";

  const gateHost = document.querySelector("[data-signal-gate]");
  const gateTrigger = gateHost?.querySelector(".panel-mark");
  if (!gateHost || !gateTrigger) return;

  const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const records = [
    {
      label: "ORIGIN",
      title: "LINEオープンチャットから始動",
      copy: "2024年4月頃、LINEオープンチャットでGENSHIN×FAMILYが設立されました。",
    },
    {
      label: "HISTORY",
      title: "Discordでの活動開始",
      copy: "2024年5月頃からDiscordでの活動を開始し、交流・イベント・情報共有の場が広がりました。",
    },
    {
      label: "COMMUNITY",
      title: "原神を、さまざまな形で",
      copy: "七聖召喚、GFレート、写真・創作、音ゲームやオフ会などを通じて交流しています。",
    },
    {
      label: "DE.TEAM",
      title: "七聖召喚チーム",
      copy: "2024年12月に募集を開始し、2025年1月1日に本格始動した七聖召喚チームです。",
    },
    {
      label: "DE.P11",
      title: "DE.TEAM内の特別グループ",
      copy: "2025年1月1日に活動を開始した、DE.TEAM内で活動する特別グループです。",
    },
  ];

  gateHost.insertAdjacentHTML(
    "beforeend",
    `<div class="signal-lock" aria-hidden="true">
      <p class="signal-lock-code">GF / UNMAPPED GATE</p>
      <div class="signal-lock-wordmark" aria-hidden="true"><span>GENSHIN</span><span>FAMILY</span></div>
      <div class="signal-lock-target" data-signal-target aria-hidden="true">×</div>
      <button class="signal-lock-key" data-signal-key data-key="g" data-key-index="01" type="button" aria-label="G fragment">G</button>
      <button class="signal-lock-key" data-signal-key data-key="f" data-key-index="02" type="button" aria-label="F fragment">F</button>
      <p class="signal-lock-count" aria-live="polite">00 / 02</p>
    </div>`
  );

  const nodeMarkup = records
    .map(
      (record, index) =>
        `<button class="signal-node" data-signal-node="${index}" type="button" aria-pressed="false">
          <span class="signal-node-dot" aria-hidden="true"></span>
          <span class="signal-node-label">${record.label}</span>
        </button>`
    )
    .join("");

  const sliceMarkup = records
    .map(
      (_, index) =>
        `<span class="signal-slice" data-signal-slice="${index}" aria-hidden="true"><img src="gf-symbol.svg" alt=""></span>`
    )
    .join("");

  document.body.insertAdjacentHTML(
    "beforeend",
    `<section class="signal-experience" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="signal-title">
      <div class="signal-shell">
        <header class="signal-topline">
          <p>GF SIGNAL / PRIVATE EXPERIENCE</p>
          <button class="signal-exit" data-signal-exit type="button">SEAL</button>
        </header>

        <div class="signal-interface">
          <div class="signal-field" data-signal-field>
            <div class="signal-assembly" data-signal-assembly aria-hidden="true">
              <img src="gf-symbol.svg" alt="">
              ${sliceMarkup}
            </div>
            ${nodeMarkup}
          </div>

          <div class="signal-dossier" aria-live="polite">
            <span class="signal-dossier-index" data-signal-index>00</span>
            <div class="signal-dossier-copy">
              <small data-signal-label>UNRESOLVED SIGNAL</small>
              <strong data-signal-title id="signal-title">5つの信号を探す</strong>
              <p data-signal-copy>光点に触れると、分散したGFシンボルが復元されます。</p>
            </div>
            <span class="signal-progress" aria-hidden="true"><span data-signal-progress></span></span>
          </div>
        </div>

        <section class="signal-pass" aria-labelledby="signal-pass-title">
          <div class="signal-pass-wrap">
            <div class="signal-pass-card" data-signal-pass-card>
              <div class="signal-pass-copy">
                <small>SECRET ACCESS COMPLETED</small>
                <h2 id="signal-pass-title">GF SIGNAL PASS</h2>
                <p>SESSION SIGNAL ID</p>
                <strong class="signal-pass-code" data-signal-pass-code></strong>
                <time class="signal-pass-date" data-signal-pass-date></time>
              </div>
              <div class="signal-pass-mark"><img src="gf-symbol.svg" alt="GENSHIN×FAMILYシンボル"></div>
            </div>
            <div class="signal-pass-actions">
              <button class="button primary" data-signal-save type="button">PASSを画像保存</button>
              <a class="button" href="https://discord.com/invite/genshinfamily8" target="_blank" rel="noopener noreferrer">Discordへ進む<span aria-hidden="true">↗</span></a>
              <button class="button" data-signal-return type="button">サイトへ戻る</button>
            </div>
          </div>
        </section>
      </div>
    </section>`
  );

  const lock = gateHost.querySelector(".signal-lock");
  const lockTarget = lock.querySelector("[data-signal-target]");
  const lockCount = lock.querySelector(".signal-lock-count");
  const lockKeys = [...lock.querySelectorAll("[data-signal-key]")];
  const experience = document.querySelector(".signal-experience");
  const field = experience.querySelector("[data-signal-field]");
  const assembly = experience.querySelector("[data-signal-assembly]");
  const nodes = [...experience.querySelectorAll("[data-signal-node]")];
  const slices = [...experience.querySelectorAll("[data-signal-slice]")];
  const dossierIndex = experience.querySelector("[data-signal-index]");
  const dossierLabel = experience.querySelector("[data-signal-label]");
  const dossierTitle = experience.querySelector("[data-signal-title]");
  const dossierCopy = experience.querySelector("[data-signal-copy]");
  const progress = experience.querySelector("[data-signal-progress]");
  const passCode = experience.querySelector("[data-signal-pass-code]");
  const passDate = experience.querySelector("[data-signal-pass-date]");
  const saveButton = experience.querySelector("[data-signal-save]");
  const normalSurfaces = [document.querySelector("[data-header]"), document.querySelector("main"), document.querySelector("footer")].filter(Boolean);

  const HOLD_DURATION = 1650;
  const GATE_TIMEOUT = 30000;
  const OPEN_DELAY = motionReduced ? 20 : 720;
  const CLOSE_DELAY = motionReduced ? 20 : 900;
  let holdTimer = 0;
  let armRevealTimer = 0;
  let gateTimer = 0;
  let holdStart = null;
  let activeDrag = null;
  let collectedCount = 0;
  let closing = false;
  let previousFocus = null;
  let spotlightFrame = 0;
  let pendingSpotlight = null;
  let passTimer = 0;
  let gatePending = false;

  function sessionRead(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function sessionWrite(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // The secret experience remains available when storage is blocked.
    }
  }

  function cancelHold() {
    window.clearTimeout(holdTimer);
    holdTimer = 0;
    holdStart = null;
    gateHost.classList.remove("signal-holding");
  }

  function armGate() {
    if (gatePending || gateHost.classList.contains("signal-armed") || experience.classList.contains("is-active")) return;
    cancelHold();
    gatePending = true;
    gateHost.scrollIntoView({ behavior: motionReduced ? "auto" : "smooth", block: "center" });
    armRevealTimer = window.setTimeout(() => {
      gatePending = false;
      gateHost.classList.add("signal-armed");
      document.body.classList.add("signal-gate-active");
      lock.setAttribute("aria-hidden", "false");
      lockKeys.forEach((key) => key.removeAttribute("tabindex"));
      gateTimer = window.setTimeout(disarmGate, GATE_TIMEOUT);
    }, motionReduced ? 0 : 520);
  }

  function resetKey(key) {
    key.classList.remove("is-dragging", "is-locked");
    key.style.setProperty("--drag-x", "0px");
    key.style.setProperty("--drag-y", "0px");
    key.dataset.locked = "false";
    key.disabled = false;
  }

  function disarmGate() {
    window.clearTimeout(armRevealTimer);
    window.clearTimeout(gateTimer);
    armRevealTimer = 0;
    gateTimer = 0;
    gatePending = false;
    activeDrag = null;
    lock.classList.remove("is-complete");
    lock.setAttribute("aria-hidden", "true");
    gateHost.classList.remove("signal-armed", "signal-holding");
    document.body.classList.remove("signal-gate-active");
    lockKeys.forEach(resetKey);
    lockCount.textContent = "00 / 02";
  }

  gateTrigger.addEventListener("contextmenu", (event) => event.preventDefault());
  gateTrigger.addEventListener("dragstart", (event) => event.preventDefault());

  gateTrigger.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || gatePending || gateHost.classList.contains("signal-armed") || experience.classList.contains("is-active")) return;
    cancelHold();
    holdStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    gateHost.classList.add("signal-holding");
    holdTimer = window.setTimeout(armGate, HOLD_DURATION);
  });

  gateTrigger.addEventListener("pointermove", (event) => {
    if (!holdStart || holdStart.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - holdStart.x, event.clientY - holdStart.y) > 14) cancelHold();
  });

  ["pointerup", "pointercancel"].forEach((type) => {
    window.addEventListener(type, (event) => {
      if (holdStart && holdStart.pointerId === event.pointerId) cancelHold();
    });
  });

  function keyIsNearTarget(key) {
    const keyRect = key.getBoundingClientRect();
    const targetRect = lockTarget.getBoundingClientRect();
    const distance = Math.hypot(
      keyRect.left + keyRect.width / 2 - (targetRect.left + targetRect.width / 2),
      keyRect.top + keyRect.height / 2 - (targetRect.top + targetRect.height / 2)
    );
    return distance <= Math.max(62, targetRect.width * 0.72);
  }

  function lockKey(key, currentX = 0, currentY = 0) {
    if (key.dataset.locked === "true") return;
    const keyRect = key.getBoundingClientRect();
    const targetRect = lockTarget.getBoundingClientRect();
    const finalX = currentX + targetRect.left + targetRect.width / 2 - (keyRect.left + keyRect.width / 2);
    const finalY = currentY + targetRect.top + targetRect.height / 2 - (keyRect.top + keyRect.height / 2);
    key.style.setProperty("--drag-x", `${finalX.toFixed(2)}px`);
    key.style.setProperty("--drag-y", `${finalY.toFixed(2)}px`);
    key.classList.remove("is-dragging");
    key.classList.add("is-locked");
    key.dataset.locked = "true";
    key.disabled = true;

    const lockedCount = lockKeys.filter((item) => item.dataset.locked === "true").length;
    lockCount.textContent = `${String(lockedCount).padStart(2, "0")} / 02`;
    if (lockedCount === lockKeys.length) completeGate();
  }

  function returnKey(key) {
    key.classList.remove("is-dragging");
    key.style.setProperty("--drag-x", "0px");
    key.style.setProperty("--drag-y", "0px");
  }

  lockKeys.forEach((key) => {
    key.dataset.locked = "false";

    key.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || key.dataset.locked === "true" || activeDrag) return;
      event.preventDefault();
      key.setPointerCapture?.(event.pointerId);
      activeDrag = {
        key,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: 0,
        y: 0,
      };
      key.classList.add("is-dragging");
    });

    key.addEventListener("pointermove", (event) => {
      if (!activeDrag || activeDrag.key !== key || activeDrag.pointerId !== event.pointerId) return;
      event.preventDefault();
      activeDrag.x = event.clientX - activeDrag.startX;
      activeDrag.y = event.clientY - activeDrag.startY;
      key.style.setProperty("--drag-x", `${activeDrag.x.toFixed(2)}px`);
      key.style.setProperty("--drag-y", `${activeDrag.y.toFixed(2)}px`);
    });

    const finishDrag = (event) => {
      if (!activeDrag || activeDrag.key !== key || activeDrag.pointerId !== event.pointerId) return;
      const { x, y } = activeDrag;
      activeDrag = null;
      if (keyIsNearTarget(key)) lockKey(key, x, y);
      else returnKey(key);
    };

    key.addEventListener("pointerup", finishDrag);
    key.addEventListener("pointercancel", finishDrag);
    key.addEventListener("click", (event) => {
      if (event.detail === 0 && key.dataset.locked !== "true") lockKey(key);
    });
  });

  function setNormalSurfacesInert(inert) {
    normalSurfaces.forEach((surface) => {
      surface.inert = inert;
    });
  }

  function completeGate() {
    window.clearTimeout(gateTimer);
    const targetRect = lockTarget.getBoundingClientRect();
    const originX = targetRect.left + targetRect.width / 2;
    const originY = targetRect.top + targetRect.height / 2;
    document.documentElement.style.setProperty("--signal-origin-x", `${originX.toFixed(2)}px`);
    document.documentElement.style.setProperty("--signal-origin-y", `${originY.toFixed(2)}px`);
    lock.classList.add("is-complete");
    previousFocus = document.activeElement;
    document.body.classList.remove("signal-gate-active");
    document.body.classList.add("signal-mode");
    window.setTimeout(openExperience, OPEN_DELAY);
  }

  function openExperience() {
    setNormalSurfacesInert(true);
    document.documentElement.classList.add("signal-ui-open");
    experience.setAttribute("aria-hidden", "false");
    experience.classList.add("is-active");
    window.setTimeout(() => experience.querySelector("[data-signal-exit]")?.focus(), motionReduced ? 0 : 900);
  }

  function resetExperience() {
    window.clearTimeout(passTimer);
    passTimer = 0;
    collectedCount = 0;
    nodes.forEach((node) => {
      node.classList.remove("is-collected");
      node.setAttribute("aria-pressed", "false");
      node.disabled = false;
    });
    slices.forEach((slice) => slice.classList.remove("is-collected"));
    assembly.classList.remove("is-complete");
    experience.classList.remove("is-pass");
    dossierIndex.textContent = "00";
    dossierLabel.textContent = "UNRESOLVED SIGNAL";
    dossierTitle.textContent = "5つの信号を探す";
    dossierCopy.textContent = "光点に触れると、分散したGFシンボルが復元されます。";
    progress.style.transform = "scaleX(0)";
  }

  function closeExperience() {
    if (closing) return;
    closing = true;
    experience.classList.remove("is-active");
    experience.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("signal-ui-open");
    document.body.classList.remove("signal-mode");
    setNormalSurfacesInert(false);

    window.setTimeout(() => {
      resetExperience();
      disarmGate();
      closing = false;
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) previousFocus.focus({ preventScroll: true });
      else document.querySelector(".brand")?.focus({ preventScroll: true });
    }, CLOSE_DELAY);
  }

  experience.querySelector("[data-signal-exit]").addEventListener("click", closeExperience);
  experience.querySelector("[data-signal-return]").addEventListener("click", closeExperience);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (experience.classList.contains("is-active")) closeExperience();
    else if (gateHost.classList.contains("signal-armed")) disarmGate();
  });

  function updateSpotlight(clientX, clientY) {
    const rect = field.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    field.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
    field.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
  }

  field.addEventListener("pointermove", (event) => {
    pendingSpotlight = { x: event.clientX, y: event.clientY };
    if (spotlightFrame) return;
    spotlightFrame = window.requestAnimationFrame(() => {
      if (pendingSpotlight) updateSpotlight(pendingSpotlight.x, pendingSpotlight.y);
      spotlightFrame = 0;
    });
  });

  field.addEventListener("pointerdown", (event) => updateSpotlight(event.clientX, event.clientY));

  function getPassData() {
    const stored = sessionRead("gf-signal-pass");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.id && parsed.iso && parsed.display) return parsed;
      } catch {
        // A malformed old value is replaced below.
      }
    }

    const now = new Date();
    const parts = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")];
    const randomBytes = new Uint8Array(3);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(randomBytes);
    else randomBytes.forEach((_, index) => (randomBytes[index] = Math.floor(Math.random() * 256)));
    const suffix = [...randomBytes].map((value) => value.toString(16).padStart(2, "0")).join("").toUpperCase();
    const data = {
      id: `GF-${parts.join("")}-${suffix}`,
      iso: now.toISOString(),
      display: new Intl.DateTimeFormat("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(now),
    };
    sessionWrite("gf-signal-pass", JSON.stringify(data));
    return data;
  }

  function showPass() {
    const data = getPassData();
    passCode.textContent = data.id;
    passDate.dateTime = data.iso;
    passDate.textContent = `UNLOCKED / ${data.display}`;
    experience.classList.add("is-pass");
    window.setTimeout(() => saveButton.focus(), motionReduced ? 0 : 650);
  }

  nodes.forEach((node, index) => {
    node.addEventListener("click", () => {
      if (node.classList.contains("is-collected")) return;
      const record = records[index];
      node.classList.add("is-collected");
      node.setAttribute("aria-pressed", "true");
      node.disabled = true;
      slices[index].classList.add("is-collected");
      collectedCount += 1;

      dossierIndex.textContent = String(collectedCount).padStart(2, "0");
      dossierLabel.textContent = record.label;
      dossierTitle.textContent = record.title;
      dossierCopy.textContent = record.copy;
      progress.style.transform = `scaleX(${collectedCount / records.length})`;

      if (collectedCount === records.length) {
        assembly.classList.add("is-complete");
        dossierLabel.textContent = "SIGNAL RESTORED";
        dossierTitle.textContent = "GFシンボルの復元完了";
        dossierCopy.textContent = "すべての信号が接続されました。SIGNAL PASSを発行します。";
        window.clearTimeout(passTimer);
        passTimer = window.setTimeout(showPass, motionReduced ? 50 : 1500);
      }
    });
  });

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
  }

  async function createPassImage(data) {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable");

    const gradient = context.createLinearGradient(0, 0, 1600, 1000);
    gradient.addColorStop(0, "#11151d");
    gradient.addColorStop(0.72, "#050609");
    gradient.addColorStop(1, "#090704");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1600, 1000);

    context.strokeStyle = "rgba(232,196,111,0.09)";
    context.lineWidth = 1;
    for (let x = 0; x <= 1600; x += 80) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, 1000);
      context.stroke();
    }
    for (let y = 0; y <= 1000; y += 80) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(1600, y);
      context.stroke();
    }

    context.strokeStyle = "#DDBF70";
    context.lineWidth = 3;
    context.strokeRect(46, 46, 1508, 908);
    context.strokeStyle = "rgba(221,191,112,0.28)";
    context.lineWidth = 1;
    context.strokeRect(66, 66, 1468, 868);

    context.fillStyle = "#DDBF70";
    context.font = "700 25px Arial, sans-serif";
    context.letterSpacing = "6px";
    context.fillText("SECRET ACCESS COMPLETED", 120, 150);

    context.fillStyle = "#F4F0E8";
    context.font = "700 82px Georgia, serif";
    context.fillText("GF SIGNAL PASS", 120, 272);

    context.fillStyle = "#B9B1A4";
    context.font = "700 22px Arial, sans-serif";
    context.fillText("SESSION SIGNAL ID", 120, 392);
    context.fillStyle = "#F5DFA1";
    context.font = "700 34px ui-monospace, monospace";
    context.fillText(data.id, 120, 446);

    context.fillStyle = "#827B70";
    context.font = "600 22px Arial, sans-serif";
    context.fillText(`UNLOCKED / ${data.display}`, 120, 516);

    try {
      const logo = await loadImage(new URL("gf-symbol.svg", document.baseURI).href);
      context.drawImage(logo, 830, 210, 610, 434);
    } catch {
      context.fillStyle = "#DDBF70";
      context.font = "700 250px Georgia, serif";
      context.fillText("GF", 930, 520);
    }

    context.fillStyle = "#F4F0E8";
    context.font = "700 28px Georgia, serif";
    context.fillText("GENSHIN×FAMILY", 120, 835);
    context.fillStyle = "#A88239";
    context.font = "700 18px Arial, sans-serif";
    context.fillText("GF SIGNAL / PRIVATE EXPERIENCE", 120, 883);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG creation failed"))), "image/png", 0.96);
    });
  }

  saveButton.addEventListener("click", async () => {
    if (saveButton.disabled) return;
    saveButton.disabled = true;
    const originalText = saveButton.textContent;
    saveButton.textContent = "PASSを生成中";
    try {
      const data = getPassData();
      const blob = await createPassImage(data);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${data.id}.png`;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      saveButton.textContent = "PASSを保存しました";
    } catch {
      saveButton.textContent = "保存できませんでした";
    }
    window.setTimeout(() => {
      saveButton.textContent = originalText;
      saveButton.disabled = false;
    }, 1800);
  });
})();
