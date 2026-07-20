const root = document.documentElement;
root.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const siteHeader = document.querySelector("[data-header]");

function safeSessionGet(key) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key, value) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in private browsing. The animation still works.
  }
}

function safeSessionRemove(key) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // No action is needed when storage is unavailable.
  }
}

document.body.insertAdjacentHTML(
  "afterbegin",
  `<div class="site-loader" aria-hidden="true">
    <div class="loader-grid"></div>
    <div class="loader-core">
      <svg class="loader-mark" viewBox="0 0 512 512" aria-hidden="true">
        <g class="loader-ring" fill="none" stroke="#DDBF70" stroke-linecap="round">
          <path pathLength="1" d="M154 130A168 168 0 0 1 356 130" stroke-width="10"/>
          <path pathLength="1" d="M356 382A168 168 0 0 1 148 382" stroke-width="10"/>
        </g>
        <g class="loader-glyph" fill="none" stroke="#E1C374" stroke-width="28" stroke-linecap="square" stroke-linejoin="miter">
          <path pathLength="1" d="M239 156H183L145 194V318L183 356H239V267H194"/>
          <path pathLength="1" d="M282 356V156H366M282 249H344"/>
        </g>
      </svg>
      <p class="loader-name"><span>GENSHIN</span><span>×FAMILY</span></p>
      <div class="loader-track"><span></span></div>
      <small>COMMUNITY EXPERIENCE</small>
    </div>
    <span class="loader-count">00</span>
  </div>
  <div class="page-transition" aria-hidden="true">
    <span class="page-transition-line"></span>
    <div class="page-transition-copy">
      <small>GENSHIN×FAMILY / NEXT PAGE</small>
      <strong class="page-transition-title">01 / HOME</strong>
    </div>
  </div>
  <div class="scroll-progress" aria-hidden="true"><span></span></div>`
);

root.classList.add("is-loader-mounted");

const loader = document.querySelector(".site-loader");
const loaderCount = document.querySelector(".loader-count");
const loaderProgressBar = document.querySelector(".loader-track span");
const pageTransition = document.querySelector(".page-transition");
const pageTransitionTitle = document.querySelector(".page-transition-title");
const scrollProgressBar = document.querySelector(".scroll-progress span");
const timeline = document.querySelector(".timeline");
const timelineItems = timeline ? [...timeline.querySelectorAll(".timeline-item")] : [];
const pageDestinations = {
  "index.html": "01 / HOME",
  "history.html": "02 / HISTORY",
  "de-team.html": "03 / DE.TEAM",
  "link.html": "04 / LINK",
};
const loaderFailsafeDuration = 12000;
const loaderFailsafe = window.setTimeout(() => {
  root.classList.remove("js", "is-loader-mounted");
  root.classList.add("is-ready");
  loader?.remove();
}, loaderFailsafeDuration);

function closeMenu() {
  if (!menuButton || !navLinks) return;
  navLinks.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "メニューを開く");
  document.body.classList.remove("menu-open");
}

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
    document.body.classList.toggle("menu-open", isOpen);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) closeMenu();
  });
}

const revealItems = [...document.querySelectorAll(".reveal")];

function prepareRevealItems() {
  const scaleSelectors = ".card, .link-card, .featured-link, .relationship, .hierarchy, .p11-mark";
  const rightSelectors = ".hero-panel, .relationship, .p11-mark";
  const leftSelectors = ".hero-content, .team-preview-copy, .p11-copy";

  revealItems.forEach((item) => {
    const siblings = item.parentElement ? [...item.parentElement.children].filter((child) => child.classList.contains("reveal")) : [];
    const siblingIndex = Math.max(0, siblings.indexOf(item));
    item.style.setProperty("--reveal-delay", `${Math.min(siblingIndex * 85, 255)}ms`);

    if (item.matches(rightSelectors)) item.dataset.reveal = "right";
    else if (item.matches(leftSelectors)) item.dataset.reveal = "left";
    else if (item.matches(scaleSelectors)) item.dataset.reveal = "scale";
  });
}

prepareRevealItems();

let revealStarted = false;

function revealItem(item) {
  window.requestAnimationFrame(() => {
    item.classList.add("is-visible");
    window.setTimeout(() => item.classList.add("is-settled"), 1500);
  });
}

function startRevealAnimations() {
  if (revealStarted) return;
  revealStarted = true;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => {
      item.classList.add("is-visible", "is-settled");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealItem(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -7%" }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function waitForWindowLoad() {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
}

function waitForVisualAssets() {
  const imagePromises = [...document.images]
    .filter((image) => image.loading !== "lazy")
    .map((image) => {
      if (typeof image.decode === "function") return image.decode().catch(() => undefined);
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    });

  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  return Promise.allSettled([...imagePromises, fontsReady]);
}

function runLoader() {
  if (!loader || reducedMotion) {
    window.clearTimeout(loaderFailsafe);
    root.classList.add("is-ready");
    loader?.remove();
    startRevealAnimations();
    return;
  }

  const cameFromInternalTransition = safeSessionGet("gf-internal-navigation") === "1";
  const introSeen = safeSessionGet("gf-intro-seen") === "1";
  safeSessionRemove("gf-internal-navigation");

  const minimumDuration = cameFromInternalTransition ? 1400 : introSeen ? 1600 : 2000;
  const startedAt = performance.now();
  let completed = false;
  let lastCounterValue = -1;

  function updateCounter(now) {
    const elapsed = now - startedAt;
    const value = completed ? 100 : Math.min(92, Math.round((elapsed / minimumDuration) * 92));
    if (value !== lastCounterValue) {
      if (loaderCount) loaderCount.textContent = String(value).padStart(2, "0");
      if (loaderProgressBar) loaderProgressBar.style.transform = `scaleX(${value / 100})`;
      lastCounterValue = value;
    }
    if (!completed) window.requestAnimationFrame(updateCounter);
  }

  window.requestAnimationFrame(updateCounter);

  Promise.race([
    Promise.all([
      waitForWindowLoad(),
      waitForVisualAssets(),
      new Promise((resolve) => window.setTimeout(resolve, minimumDuration)),
    ]),
    new Promise((resolve) => window.setTimeout(resolve, loaderFailsafeDuration - 500)),
  ]).then(() => {
    completed = true;
    if (loaderCount) loaderCount.textContent = "100";
    if (loaderProgressBar) loaderProgressBar.style.transform = "scaleX(1)";
    safeSessionSet("gf-intro-seen", "1");

    window.setTimeout(() => {
      window.clearTimeout(loaderFailsafe);
      root.classList.add("is-ready");
      loader.classList.add("is-complete");
      startRevealAnimations();
      window.setTimeout(() => loader.remove(), 1150);
    }, 380);
  });
}

runLoader();

let lastScrollY = window.scrollY;
let scrollFramePending = false;
const parallaxItems = reducedMotion ? [] : [...document.querySelectorAll(".section-number, .card-index")];
const ctaArrivalButtons = [...document.querySelectorAll("[data-cta-arrival]")];

function addArrivalBorder(button) {
  if (button.querySelector(".arrival-border")) return;
  button.insertAdjacentHTML(
    "beforeend",
    `<span class="arrival-border" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        <rect pathLength="1" x="1" y="1" width="98" height="98" rx="3" ry="3" />
      </svg>
    </span>`
  );
}

function setCtaArrivalState(button, arrived) {
  if (!button) return;
  button.classList.toggle("cta-arrived", arrived);
  button.closest(".join-section")?.classList.toggle("cta-complete", arrived);
}

ctaArrivalButtons.forEach(addArrivalBorder);
if (reducedMotion) {
  ctaArrivalButtons.forEach((button) => setCtaArrivalState(button, true));
}

function updateScrollEffects() {
  const currentScrollY = window.scrollY;
  const menuIsOpen = navLinks?.classList.contains("is-open");

  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", currentScrollY > 20);
    if (!menuIsOpen && currentScrollY > 140 && currentScrollY > lastScrollY + 5) {
      siteHeader.classList.add("is-hidden");
    } else if (currentScrollY < lastScrollY - 5 || currentScrollY < 80) {
      siteHeader.classList.remove("is-hidden");
    }
  }

  const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (scrollProgressBar) {
    scrollProgressBar.style.transform = `scaleX(${Math.min(1, currentScrollY / scrollable)})`;
  }

  if (window.innerWidth > 720) {
    parallaxItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const shift = Math.max(-18, Math.min(18, (window.innerHeight * 0.5 - rect.top) * 0.035));
      item.style.setProperty("--parallax-shift", `${shift.toFixed(2)}px`);
    });
  }

  if (timeline) {
    if (reducedMotion) {
      timeline.style.setProperty("--timeline-progress", "1");
      timelineItems.forEach((item) => item.classList.add("is-passed"));
    } else {
      const timelineRect = timeline.getBoundingClientRect();
      const activationY = window.innerHeight * 0.68;
      const progress = Math.max(0, Math.min(1, (activationY - timelineRect.top) / Math.max(1, timelineRect.height)));
      timeline.style.setProperty("--timeline-progress", progress.toFixed(4));
      timelineItems.forEach((item) => {
        item.classList.toggle("is-passed", item.getBoundingClientRect().top <= activationY);
      });
    }

    const timelineComplete = reducedMotion || timelineItems.every((item) => item.classList.contains("is-passed"));
    ctaArrivalButtons.forEach((button) => setCtaArrivalState(button, timelineComplete));
  } else if (!reducedMotion) {
    const terminalActivationY = window.innerHeight * 0.82;
    ctaArrivalButtons.forEach((button) => {
      setCtaArrivalState(button, button.getBoundingClientRect().top <= terminalActivationY);
    });
  }

  lastScrollY = currentScrollY;
  scrollFramePending = false;
}

function requestScrollUpdate() {
  if (scrollFramePending) return;
  scrollFramePending = true;
  window.requestAnimationFrame(updateScrollEffects);
}

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate, { passive: true });
requestScrollUpdate();

function isEligibleInternalLink(link, event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (link.target === "_blank" || link.hasAttribute("download")) return false;

  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  if (url.pathname === window.location.pathname && url.hash) return false;
  return true;
}

function getPageTransitionTitle(link) {
  const url = new URL(link.href, window.location.href);
  const filename = url.pathname.split("/").pop() || "index.html";
  const fallback = filename.replace(/\.html$/i, "").replace(/[-_]/g, " ").toUpperCase();
  return pageDestinations[filename] || `NEXT / ${fallback}`;
}

let isNavigating = false;

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : event.target.parentElement;
  const link = target?.closest("a[href]");
  if (!link || !isEligibleInternalLink(link, event) || reducedMotion || !pageTransition) return;

  if (isNavigating) {
    event.preventDefault();
    return;
  }

  event.preventDefault();
  isNavigating = true;
  closeMenu();
  safeSessionSet("gf-internal-navigation", "1");
  if (pageTransitionTitle) pageTransitionTitle.textContent = getPageTransitionTitle(link);
  root.classList.add("is-leaving");
  pageTransition.classList.add("is-active");

  window.setTimeout(() => {
    window.location.assign(link.href);
  }, 1050);
});

window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  isNavigating = false;
  root.classList.remove("is-leaving");
  root.classList.add("is-ready");
  pageTransition?.classList.remove("is-active");
  requestScrollUpdate();
});

if (finePointer && !reducedMotion) {
  document.querySelectorAll(".button, .featured-link, .link-card").forEach((item) => {
    item.addEventListener("pointerenter", () => item.classList.add("is-hovered"));
    item.addEventListener("pointerleave", () => item.classList.remove("is-hovered"));
  });
}
