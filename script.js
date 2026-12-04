(() => {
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
