const gallery = document.querySelector("#galerie");

if (gallery && window.Swiper) {
  const title = gallery.querySelector(".projektfolie-start h1");

  function updateTitle(swiper) {
    if (!title) return;

    const revealDistance = window.innerWidth * 0.35;
    const progress = Math.min(1, Math.max(0, -swiper.translate / revealDistance));
    title.style.setProperty("--titel-transparenz", progress);
    title.style.setProperty("--titel-versatz", `${(progress - 1) * 100}%`);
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
