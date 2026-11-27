const gallery = document.querySelector("#galerie");

if (gallery && window.Swiper) {
  const startSlide = gallery.querySelector(".projektfolie-start");
  const startImageContainer = startSlide?.querySelector(".startbild-container");
  const startImage = startSlide?.querySelector(".startbild");
  const titleGroup = startSlide?.querySelector(".titelgruppe");
  const endTitle = gallery.querySelector(".abschlussfolie h1");
  const endImage = gallery.querySelector(".abschlussfolie .projektbild");
  let startTitleAnimation;

  function createStartTitleAnimation() {
    if (!startImageContainer || !startImage || !titleGroup || !window.gsap || !startImage.naturalWidth) return;

    // Die Bildbreite folgt dem natürlichen Seitenverhältnis des Bildes.
    const imageWidth = startImage.clientHeight * startImage.naturalWidth / startImage.naturalHeight;
    // Die violette Zielzone reicht vom rechten Bildrand bis zum rechten Rand
    // der Startfolie. Für ihre Mitte ziehen wir die halbe Textbreite ab.
    const remainingSpace = Math.max(0, startSlide.clientWidth * 1.5 - imageWidth);
    const movement = Math.max(0, (remainingSpace - titleGroup.offsetWidth) / 2);

    startTitleAnimation?.kill();
    window.gsap.set(titleGroup, { x: 0, opacity: 0 });
    startTitleAnimation = window.gsap.timeline({ paused: true });
    startTitleAnimation.to(titleGroup, {
      x: movement,
      opacity: 1,
      duration: 1,
      ease: "none"
    });
  }

  function revealTitle(element, progress, movementInPixels) {
    if (!element) return;
    element.style.setProperty("--titel-transparenz", progress);
    const movement = movementInPixels === undefined
      ? `${(progress - 1) * 100}%`
      : `${(progress - 1) * movementInPixels}px`;
    element.style.setProperty("--titel-versatz", movement);
  }

  function updateTitle(swiper) {
    if (startTitleAnimation && startImageContainer) {
      // Nur die Strecke des Startbild-Containers steuert die Titelanimation.
      
      const containerWidth = startImageContainer.offsetWidth;
      const scrolledDistance = Math.min(containerWidth, Math.max(0, -swiper.translate));
      const progress = containerWidth  > 0 ? scrolledDistance / containerWidth: 0;

      console.log("containerwidth", containerWidth);
      console.log("scrolledDistance", scrolledDistance);
      console.log("progress", progress);
      startTitleAnimation.progress(progress);
    }

    const revealDistance = window.innerWidth * 0.35;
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
      init(swiper) {
        createStartTitleAnimation();
        updateTitle(swiper);
      },
      setTranslate(swiper) {
        updateTitle(swiper);
      },
      resize(swiper) {
        createStartTitleAnimation();
        updateTitle(swiper);
      }
    }
  });

  // Falls das Bild beim Start noch lädt, wird die Strecke danach neu berechnet.
  if (startImage && !startImage.complete) {
    startImage.addEventListener("load", () => {
      createStartTitleAnimation();
      updateTitle(swiper);
    }, { once: true });
  }
}

