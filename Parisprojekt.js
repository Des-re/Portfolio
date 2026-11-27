const gallery = document.querySelector("#galerie");

if (gallery && window.Swiper) {
  const title = gallery.querySelector(".projektfolie-start .titelgruppe, .projektfolie-start h1");
  const endTitle = gallery.querySelector(".abschlussfolie h1");

  function revealTitle(element, progress) {
    if (!element) return;
    element.style.setProperty("--titel-transparenz", progress);
    element.style.setProperty("--titel-versatz", `${(progress - 1) * 100}%`);
  }

  function updateTitle(swiper) {
    const revealDistance = window.innerWidth * 0.35;
    const startProgress = Math.min(1, Math.max(0, -swiper.translate / revealDistance));
    const distanceFromEnd = swiper.translate - swiper.maxTranslate();
    const endProgress = Math.min(1, Math.max(0, 1 - distanceFromEnd / revealDistance));
    revealTitle(title, startProgress);
    revealTitle(endTitle, endProgress);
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
