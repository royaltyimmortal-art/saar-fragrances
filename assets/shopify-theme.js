(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const initHeader = () => {
    const button = document.querySelector('[data-menu-button]');
    const menu = document.querySelector('[data-mobile-menu]');
    const header = document.querySelector('[data-saar-header]');
    if (!button || !menu || button.dataset.initialized === 'true') return;
    button.dataset.initialized = 'true';

    const setMenu = (open) => {
      button.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('is-locked', open);
    };

    button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'));
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));

    const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 20);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  };

  const initEntrance = (scope = document) => {
    const panels = scope.querySelector('[data-entry-panels]');
    if (!panels || panels.dataset.initialized === 'true') return;
    panels.dataset.initialized = 'true';

    const video = panels.querySelector('[data-entry-video]');
    const audio = panels.querySelector('[data-entry-audio]');
    let audioFrame = 0;
    let audioWanted = false;

    if (audio) audio.volume = 0;

    const fadeAudio = (target, duration = 420, pauseAfter = false) => {
      if (!audio) return;
      cancelAnimationFrame(audioFrame);
      const startTime = performance.now();
      const startVolume = audio.volume;
      const delta = target - startVolume;

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        audio.volume = Math.max(0, Math.min(1, startVolume + delta * eased));
        if (progress < 1) audioFrame = requestAnimationFrame(step);
        else if (pauseAfter && !audioWanted) audio.pause();
      };

      audioFrame = requestAnimationFrame(step);
    };

    const startAudio = () => {
      if (!audio || !finePointer) return;
      audioWanted = true;
      audio.play().then(() => fadeAudio(0.46, 520)).catch(() => {});
    };

    const stopAudio = () => {
      audioWanted = false;
      fadeAudio(0, 320, true);
    };

    const startVideo = () => {
      if (!video || reducedMotion) return;
      video.play().catch(() => {});
    };

    const stopVideo = () => {
      if (video && finePointer) video.pause();
    };

    panels.querySelectorAll('[data-entry-panel]').forEach((panel) => {
      const side = panel.dataset.entryPanel;
      const activate = () => {
        panels.classList.remove('is-house-active', 'is-collection-active');
        panels.classList.add(`is-${side}-active`);
        if (side === 'collection') startVideo();
        else stopVideo();
      };

      panel.addEventListener('pointerenter', () => {
        activate();
        if (side === 'collection') startAudio();
        else stopAudio();
      });
      panel.addEventListener('focus', activate);
    });

    panels.addEventListener('pointerleave', () => {
      panels.classList.remove('is-house-active', 'is-collection-active');
      stopVideo();
      stopAudio();
    });

    if (!finePointer && !reducedMotion) startVideo();
    window.addEventListener('pagehide', stopAudio);
    document.addEventListener('visibilitychange', () => document.hidden && stopAudio());
  };

  const init = (scope = document) => {
    initHeader();
    initEntrance(scope);
  };

  init();
  document.addEventListener('shopify:section:load', (event) => init(event.target));
})();
