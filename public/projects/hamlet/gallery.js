(() => {
  function initGallery() {
    const dialog = document.querySelector("[data-gallery-dialog]");
    if (!dialog || dialog.localName !== "dialog" || typeof dialog.showModal !== "function" ||
        typeof dialog.close !== "function" || dialog.hasAttribute("data-gallery-ready")) return;

    const close = dialog.querySelector("[data-gallery-close]");
    const prev = dialog.querySelector("[data-gallery-prev]");
    const next = dialog.querySelector("[data-gallery-next]");
    const image = dialog.querySelector("[data-gallery-image]");
    const title = dialog.querySelector("[data-gallery-title]");
    const count = dialog.querySelector("[data-gallery-count]");
    const items = Array.from(document.querySelectorAll("a[data-gallery-item]"));
    if (!close || !prev || !next || !image || !title || !count || !items.length) return;

    const photos = items.map((link) => ({ link, thumbnail: link.querySelector("img") }));
    if (photos.some(({ link, thumbnail }) => !link.getAttribute("href") || !thumbnail)) return;

    dialog.setAttribute("data-gallery-ready", "");
    if (title.id) dialog.setAttribute("aria-labelledby", title.id);
    count.setAttribute("aria-live", "polite");
    count.setAttribute("aria-atomic", "true");

    let current = 0;
    let opener = null;

    function showPhoto(index) {
      current = (index + photos.length) % photos.length;
      const { link, thumbnail } = photos[current];
      const label = thumbnail.alt.trim() || link.getAttribute("data-title")?.trim() ||
        link.textContent.trim() || `Ảnh ${current + 1}`;

      dialog.setAttribute("aria-label", label);
      title.textContent = label;
      count.textContent = `Ảnh ${current + 1} / ${photos.length}`;
      image.alt = label;
    }

    function loadPhoto() {
      const src = photos[current].link.href;
      if (image.src !== src) image.src = src;
    }

    function step(delta) {
      if (!dialog.open) return;
      showPhoto(current + delta);
      loadPhoto();
    }

    function isVisible(link) {
      if (!link.isConnected || !link.getClientRects().length ||
          getComputedStyle(link).visibility !== "visible") return false;

      for (let details = link.closest("details"); details; details = details.parentElement?.closest("details")) {
        if (!details.open && !Array.from(details.children).find((child) =>
          child.localName === "summary")?.contains(link)) return false;
      }
      return true;
    }

    photos.forEach(({ link }, index) => {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
            event.metaKey || event.shiftKey || event.altKey || dialog.open) return;

        showPhoto(index);
        try {
          dialog.showModal();
        } catch (error) {
          if (error.name !== "InvalidStateError") throw error;
          return;
        }
        event.preventDefault();
        opener = link;
        loadPhoto();
      });
    });

    close.addEventListener("click", () => dialog.close());
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    dialog.addEventListener("keydown", (event) => {
      if (!dialog.open || event.defaultPrevented || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;

      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    });
    dialog.addEventListener("close", () => {
      if (dialog.open || !opener) return;
      const link = opener;
      opener = null;
      if (isVisible(link)) link.focus({ preventScroll: true });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGallery, { once: true });
  } else {
    initGallery();
  }
})();
