const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const commerceConfig = JSON.parse($("#saar-commerce-config")?.textContent || "{}");
const isShopifyStorefront = Boolean(window.Shopify?.shop || /\.myshopify\.com$/i.test(window.location.hostname));

const entryPanels = $("[data-entry-panels]");
const entryVideo = $("[data-entry-video]");
const entryAudio = $("[data-entry-audio]");

if (entryVideo) entryVideo.volume = 0.82;
if (entryAudio) entryAudio.volume = 0;

let audioFadeFrame = 0;
let hoverAudioWanted = false;

const fadeEntryAudio = (targetVolume, duration = 420, pauseAfter = false) => {
  if (!entryAudio) return;
  window.cancelAnimationFrame(audioFadeFrame);
  const startedAt = performance.now();
  const startingVolume = entryAudio.volume;
  const change = targetVolume - startingVolume;

  const step = (now) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    entryAudio.volume = Math.max(0, Math.min(1, startingVolume + change * eased));

    if (progress < 1) audioFadeFrame = window.requestAnimationFrame(step);
    else if (pauseAfter && !hoverAudioWanted) entryAudio.pause();
  };

  audioFadeFrame = window.requestAnimationFrame(step);
};

const playHoverAudio = () => {
  if (!entryAudio || !finePointer) return;
  hoverAudioWanted = true;
  entryAudio
    .play()
    .then(() => {
      if (hoverAudioWanted) fadeEntryAudio(0.48, 520);
      else entryAudio.pause();
    })
    .catch(() => {
      // Browsers may require a prior user interaction before allowing sound.
    });
};

const stopHoverAudio = () => {
  hoverAudioWanted = false;
  fadeEntryAudio(0, 340, true);
};

const playEntryVideo = () => {
  if (!entryVideo || reducedMotion) return;
  entryVideo.play().catch(() => {});
};

const pauseEntryVideo = () => {
  if (!entryVideo || !finePointer) return;
  entryVideo.pause();
};

$$('[data-entry-panel]').forEach((panel) => {
  const side = panel.dataset.entryPanel;
  const activate = () => {
    entryPanels?.classList.remove("is-house-active", "is-collection-active");
    entryPanels?.classList.add(`is-${side}-active`);
    if (side === "collection") playEntryVideo();
    else pauseEntryVideo();
  };

  panel.addEventListener("pointerenter", () => {
    activate();
    if (side === "collection") playHoverAudio();
    else stopHoverAudio();
  });
  panel.addEventListener("focus", activate);
});

entryPanels?.addEventListener("pointerleave", () => {
  entryPanels.classList.remove("is-house-active", "is-collection-active");
  pauseEntryVideo();
  stopHoverAudio();
});

window.addEventListener("pagehide", stopHoverAudio);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopHoverAudio();
});

if (!finePointer && !reducedMotion && entryVideo) {
  const startMobileFilm = () => playEntryVideo();
  if ("requestIdleCallback" in window) window.requestIdleCallback(startMobileFilm, { timeout: 900 });
  else window.setTimeout(startMobileFilm, 450);
}

if (isShopifyStorefront) {
  $$('[data-shopify-route]').forEach((link) => {
    link.href = link.dataset.shopifyRoute || commerceConfig.collectionPath || "/collections/all";
  });
}

const menuButton = $(".menu-button");
const mobileMenu = $("#mobile-menu");
const setMenu = (open) => {
  menuButton?.setAttribute("aria-expanded", String(open));
  mobileMenu?.classList.toggle("is-open", open);
  mobileMenu?.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("is-locked", open);
};

menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
$$('a', mobileMenu).forEach((link) => link.addEventListener("click", () => setMenu(false)));

try {
  const cart = JSON.parse(localStorage.getItem("saar-prototype-cart-v2") || "[]");
  const count = Array.isArray(cart) ? cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0) : 0;
  $$(".bag-count").forEach((node) => (node.textContent = count));
} catch {
  // The entrance remains usable when storage is unavailable.
}
