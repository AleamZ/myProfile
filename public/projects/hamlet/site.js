(() => {
  function isPlainClick(event) {
    return !event.defaultPrevented && event.button === 0 &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }

  function inPageHash(link) {
    const url = new URL(link.href);
    const current = window.location;
    return url.origin === current.origin && url.pathname === current.pathname &&
      url.search === current.search && url.href.includes("#") ? url.hash || "#" : "";
  }

  function supportsVideo(video) {
    return typeof HTMLVideoElement !== "undefined" && video instanceof HTMLVideoElement &&
      typeof video.play === "function" &&
      typeof video.canPlayType === "function";
  }

  function videoType(src) {
    const path = new URL(src, document.baseURI).pathname.toLowerCase();
    return path.endsWith(".mp4") ? "video/mp4" :
      path.endsWith(".webm") ? "video/webm" : "";
  }

  function setupHero(trailerDialog) {
    const video = document.querySelector("[data-hero-video]");
    const button = document.querySelector("[data-hero-toggle]");
    if (!button || !supportsVideo(video) ||
        typeof window.matchMedia !== "function") return () => {};
    const src = video.dataset.src?.trim();
    if (!src) return () => {};
    const type = videoType(src);

    const galleryDialog = document.querySelector("dialog[data-gallery-dialog]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = navigator.connection;
    const hasObserver = typeof window.IntersectionObserver === "function";
    let intersects = false;
    let userPaused = false;
    let failed = false;
    let pending = null;

    function stop(unload) {
      pending = null;
      video.pause();
      if (unload) {
        video.removeAttribute("data-frame-ready");
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
      }
    }

    function fail() {
      failed = true;
      button.hidden = true;
      stop(true);
    }

    function refresh() {
      const blocked = failed || reduced.matches || connection?.saveData ||
        (type && !video.canPlayType(type));
      const visible = document.visibilityState === "visible";
      button.hidden = Boolean(blocked);
      button.textContent = userPaused ? "Phát cảnh nền" : "Tạm dừng cảnh nền";

      if (blocked) {
        stop(true);
        return;
      }
      if (!visible || !intersects || trailerDialog?.open || galleryDialog?.open || userPaused) {
        if (!video.paused || pending) stop(false);
        return;
      }
      if (pending || !video.paused) return;

      if (!video.hasAttribute("src")) video.setAttribute("src", src);
      video.muted = true;
      const request = {};
      pending = request;
      try {
        Promise.resolve(video.play()).then(() => {
          if (pending === request) pending = null;
        }, () => {
          if (pending === request) fail();
        });
      } catch {
        fail();
      }
    }

    function measure() {
      const rect = video.getBoundingClientRect();
      intersects = rect.width > 0 && rect.height > 0 && rect.bottom > 0 &&
        rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
      refresh();
    }

    button.addEventListener("click", () => {
      userPaused = !userPaused;
      refresh();
    });
    video.addEventListener("playing", () => {
      if (video.getAttribute("src") === src && !video.error && !video.paused) {
        video.setAttribute("data-frame-ready", "");
      }
    });
    video.addEventListener("emptied", () => {
      video.removeAttribute("data-frame-ready");
    });
    video.addEventListener("error", () => {
      if (video.error && video.hasAttribute("src")) fail();
    });
    if (reduced.addEventListener) reduced.addEventListener("change", refresh);
    else reduced.addListener?.(refresh);
    connection?.addEventListener?.("change", refresh);
    if (galleryDialog && typeof window.MutationObserver === "function") {
      new window.MutationObserver(refresh).observe(galleryDialog, { attributeFilter: ["open"] });
    }
    document.addEventListener("visibilitychange", hasObserver ? refresh : measure);
    if (hasObserver) {
      new IntersectionObserver(([entry]) => {
        intersects = entry.isIntersecting;
        refresh();
      }).observe(video);
      refresh();
    } else {
      window.addEventListener("scroll", measure, { passive: true });
      window.addEventListener("resize", measure);
      measure();
    }
    return refresh;
  }

  function setupTrailer(dialog, refreshHero) {
    if (typeof dialog?.showModal !== "function" || typeof dialog.close !== "function") return;
    const video = dialog.querySelector("[data-trailer-video]");
    const close = dialog.querySelector("[data-trailer-close]");
    if (!close || !supportsVideo(video)) return;
    let opener = null;

    for (const link of document.querySelectorAll("a[data-trailer-open][href]")) {
      const type = videoType(link.href);
      if (!type || !video.canPlayType(type)) continue;
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (!isPlainClick(event) || dialog.open) return;
        try {
          dialog.showModal();
        } catch {
          return;
        }
        if (!dialog.open) return;
        event.preventDefault();
        opener = link;
        if (video.src !== link.href) video.src = link.href;
        refreshHero();
      });
    }
    close.addEventListener("click", () => {
      video.pause();
      dialog.close();
    });
    dialog.addEventListener("cancel", () => video.pause());
    dialog.addEventListener("close", () => {
      if (dialog.open) return;
      video.pause();
      opener?.focus({ preventScroll: true });
      opener = null;
      refreshHero();
    });
  }

  function setupFeatures() {
    const group = document.querySelector("[data-feature-group]");
    const image = document.querySelector("img[data-feature-image]");
    const features = Array.from(group?.querySelectorAll("details[data-feature][data-src][data-alt][id]") || []);
    if (!image || !features.length) return;
    const byHash = new Map(features.map((feature) => [`#${feature.id}`, feature]));
    let active;

    function activate(feature) {
      active = feature;
      feature.open = true;
      for (const other of features) {
        if (other !== feature) other.open = false;
      }
      const src = new URL(feature.dataset.src, document.baseURI).href;
      if (image.src !== src) image.src = src;
      if (image.alt !== feature.dataset.alt) image.alt = feature.dataset.alt;
    }

    for (const feature of features) {
      feature.querySelector("summary")?.addEventListener("click", (event) => {
        if (feature.open) event.preventDefault();
      });
      feature.addEventListener("toggle", () => {
        if (feature.open) activate(feature);
        else if (!features.some((item) => item.open)) activate(active);
      });
    }

    function activateHash(hash) {
      const feature = byHash.get(hash);
      if (feature) activate(feature);
    }

    document.addEventListener("click", (event) => {
      if (!isPlainClick(event)) return;
      const link = event.target.closest?.("a[href]");
      if (link) activateHash(inPageHash(link));
    });
    window.addEventListener("hashchange", () => activateHash(window.location.hash));
    activate(byHash.get(window.location.hash) || features.find((feature) => feature.open) || features[0]);
  }

  function setupMobileMenu() {
    for (const menu of document.querySelectorAll("details[data-mobile-menu]")) {
      menu.addEventListener("click", (event) => {
        if (!isPlainClick(event)) return;
        const link = event.target.closest?.("a[href]");
        const hash = link && inPageHash(link);
        if (!hash || hash === "#") return;
        let id;
        try {
          id = decodeURIComponent(hash.slice(1));
        } catch {
          return;
        }
        const target = document.getElementById(id);
        if (!target) return;
        menu.open = false;
        window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
      });
    }
  }

  function init() {
    const dialog = document.querySelector("dialog[data-trailer-dialog]");
    const refreshHero = setupHero(dialog);
    setupTrailer(dialog, refreshHero);
    setupFeatures();
    setupMobileMenu();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
