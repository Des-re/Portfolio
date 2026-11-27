const gallery = document.querySelector("#galerie");

if (gallery && window.Swiper) {
  const title = gallery.querySelector(".projektfolie-start .titelgruppe, .projektfolie-start h1");
  const endTitle = gallery.querySelector(".abschlussfolie h1");
  const endImage = gallery.querySelector(".abschlussfolie .projektbild");

  function revealTitle(element, progress, movementInPixels) {
    if (!element) return;
    element.style.setProperty("--titel-transparenz", progress);
    const movement = movementInPixels === undefined
      ? `${(progress - 1) * 100}%`
      : `${(progress - 1) * movementInPixels}px`;
    element.style.setProperty("--titel-versatz", movement);
  }

  function updateTitle(swiper) {
    const revealDistance = window.innerWidth * 0.35;
    const startProgress = Math.min(1, Math.max(0, -swiper.translate / revealDistance));
    const distanceFromEnd = swiper.translate - swiper.maxTranslate();
    const endProgress = Math.min(1, Math.max(0, 1 - distanceFromEnd / revealDistance));
    // So beginnt der Titel rechts neben der echten Bildbreite, auch nach einer Fensteränderung.
    if (endTitle && endImage) {
      endTitle.style.setProperty("--titelbild-breite", `${endImage.offsetWidth}px`);
    }
    // Der Titel startet in der Mitte des Bildes und wandert beim Einblenden nach rechts.
    const endMovement = endTitle && endImage
      ? endTitle.offsetLeft + endTitle.offsetWidth / 2 - endImage.offsetLeft - endImage.offsetWidth / 2
      : undefined;
    revealTitle(title, startProgress);
    revealTitle(endTitle, endProgress, endMovement);
  }

  const swiper = new Swiper(gallery, {
    slidesPerView: "auto",
    freeMode: { enabled: true, sticky: false },
    grabCursor: true,
    touchStartPreventDefault: false,
    mousewheel: {
      enabled: true,
      forceToAxis: false,
      releaseOnEdges: true,
      sensitivity: 1
    },
    keyboard: { enabled: true, onlyInViewport: true },
    on: {
      init: updateTitle,
      setTranslate: updateTitle,
      resize: updateTitle
    }
  });
}
