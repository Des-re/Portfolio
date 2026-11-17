const gallery = document.querySelector("#galerie");

if (gallery) {
  const title = gallery.querySelector(".projektfolie-start h1");
  let titleProgress = 0;
  let updatePending = false;
  let settleTimer = null;
  let settleAnimationTimer = null;
  let settleDirection = 0;

  function updateTitleReveal() {
    if (!title) return;

    title.style.setProperty("--titel-transparenz", titleProgress);
    title.style.setProperty("--titel-versatz", `${(titleProgress - 1) * 100}%`);
    updatePending = false;
  }

  function scheduleTitleUpdate() {
    if (updatePending) return;
    updatePending = true;
    window.requestAnimationFrame(updateTitleReveal);
  }

  function queueTitleSettle(direction) {
    settleDirection = direction;
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      gallery.classList.add("titel-einrasten");
      titleProgress = settleDirection > 0 ? 1 : 0;
      scheduleTitleUpdate();
      settleDirection = 0;
      window.clearTimeout(settleAnimationTimer);
      settleAnimationTimer = window.setTimeout(() => {
        gallery.classList.remove("titel-einrasten");
      }, 1400);
    }, 90);
  }

  function moveGallery(delta) {
    window.clearTimeout(settleAnimationTimer);
    gallery.classList.remove("titel-einrasten");
    const revealDistance = window.innerWidth * 0.35;

    if (delta > 0) {
      const needed = (1 - titleProgress) * revealDistance;
      const revealAmount = Math.min(delta, needed);
      titleProgress = Math.min(1, titleProgress + revealAmount / revealDistance);
      if (revealAmount > 0) queueTitleSettle(1);
      delta -= revealAmount;

      if (delta > 0) gallery.scrollLeft += delta;
    } else if (delta < 0) {
      let remaining = -delta;
      const galleryAmount = Math.min(remaining, gallery.scrollLeft);
      gallery.scrollLeft -= galleryAmount;
      remaining -= galleryAmount;

      if (remaining > 0 && gallery.scrollLeft === 0) {
        if (titleProgress > 0) queueTitleSettle(-1);
        titleProgress = Math.max(0, titleProgress - remaining / revealDistance);
      }
    }

    scheduleTitleUpdate();
  }

  gallery.addEventListener("wheel", (event) => {
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;
    if (delta === 0) return;

    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerWidth : 1;
    moveGallery(delta * unit);
  }, { passive: false });

  let touchX = null;
  let touchY = null;
  gallery.addEventListener("touchstart", (event) => {
    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;
  }, { passive: true });

  gallery.addEventListener("touchmove", (event) => {
    if (touchX === null || touchY === null) return;

    const currentX = event.touches[0].clientX;
    const currentY = event.touches[0].clientY;
    const deltaX = touchX - currentX;
    const deltaY = touchY - currentY;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      event.preventDefault();
      moveGallery(deltaX);
      touchX = currentX;
      touchY = currentY;
    }
  }, { passive: false });

  gallery.addEventListener("touchend", () => {
    touchX = null;
    touchY = null;
  }, { passive: true });

  gallery.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (titleProgress < 1) {
        titleProgress = 1;
        scheduleTitleUpdate();
      } else {
        gallery.scrollBy({ left: window.innerWidth, behavior: "smooth" });
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (gallery.scrollLeft > 0) {
        gallery.scrollBy({ left: -window.innerWidth, behavior: "smooth" });
      } else {
        titleProgress = 0;
        scheduleTitleUpdate();
      }
    }
  });

  updateTitleReveal();
}
