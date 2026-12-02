const imageSection = document.querySelector(".image");
const words = document.querySelectorAll(".wort");
let updatePending = false;

function revealWordsOnScroll() {
  if (!imageSection) return;

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const hasScroll = maxScroll > 1;
  document.body.classList.toggle("no-scroll-animation", !hasScroll);

  const progress = hasScroll
    ? Math.max(0, Math.min(1, window.scrollY / maxScroll))
    : 1;
  const revealProgress = hasScroll
    ? Math.max(0, Math.min(1, (progress - 0.45) / 0.55))
    : 1;
  const opacityProgress = hasScroll
    ? Math.max(0, Math.min(1, revealProgress / 0.4))
    : 1;
  document.body.classList.toggle("words-visible", !hasScroll || revealProgress > 0);
  const offset = (1 - revealProgress) * imageSection.clientWidth * 0.1;

  words.forEach((word) => {
    word.style.setProperty("--scroll-progress", opacityProgress);
    word.style.setProperty("--scroll-offset", `${offset}px`);
  });
  updatePending = false;
}

function scheduleRevealUpdate() {
  if (updatePending) return;
  updatePending = true;
  window.requestAnimationFrame(revealWordsOnScroll);
}

window.addEventListener("scroll", scheduleRevealUpdate, { passive: true });
window.addEventListener("resize", scheduleRevealUpdate);
revealWordsOnScroll();

/* Automatisch nach unten scrollen
   Nach 5 Sekunden scrollt die Seite selbst nach ganz unten, damit die
   Projekttitel erscheinen. Hat die Person vorher schon selbst gescrollt,
   passiert nichts – wir wollen ihr nicht dazwischenfunken. */
let userHasScrolled = false;

// Dauer des automatischen Scrollens in Millisekunden (1500 = 1.5 Sekunden).
// Hier stellst du das Tempo ein: grössere Zahl = langsamer.
const scrollDauer = 1500;

// Easing (Beschleunigungskurve): Die Bewegung beginnt langsam, wird schneller
// und bremst am Ende wieder ab – wie «Ease In Out» in After Effects.
// t läuft von 0 (Anfang) bis 1 (Ende).
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Scrollt in der angegebenen Dauer sanft nach ganz unten.
// requestAnimationFrame: Der Browser ruft die Funktion vor jedem neuen
// Bild auf (ca. 60-mal pro Sekunde). Jedes Mal schieben wir die Seite
// ein Stück weiter – so entsteht eine flüssige Bewegung.
function scrollNachUnten(dauer) {
  const start = window.scrollY;
  const ziel = document.documentElement.scrollHeight - window.innerHeight;
  const strecke = ziel - start;
  const startZeit = performance.now();

  function schritt(jetzt) {
    // Wie weit sind wir? 0 = Anfang, 1 = fertig.
    const fortschritt = Math.min((jetzt - startZeit) / dauer, 1);
    window.scrollTo(0, start + strecke * easeInOut(fortschritt));

    if (fortschritt < 1) {
      window.requestAnimationFrame(schritt);
    }
  }

  window.requestAnimationFrame(schritt);
}

// Merkt sich, sobald gescrollt wird. { once: true }: Es reicht, das einmal zu wissen.
window.addEventListener("scroll", () => {
  userHasScrolled = true;
}, { once: true, passive: true });

setTimeout(() => {
  if (userHasScrolled) return;

  // Wer im Betriebssystem «Bewegung reduzieren» eingestellt hat,
  // springt direkt nach unten statt sanft zu gleiten.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    window.scrollTo(0, document.documentElement.scrollHeight);
  } else {
    scrollNachUnten(scrollDauer);
  }
}, 5000); // 5000 Millisekunden = 5 Sekunden

