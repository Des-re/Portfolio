const imageSection = document.querySelector(".image");
const words = document.querySelectorAll(".wort");
let updatePending = false;
// Gleich beim Laden nachschauen, ob die Titel in diesem Tab schon zu sehen waren.
// Muss vor dem ersten revealWordsOnScroll() stehen: Die Seite ist beim Laden oben,
// und dort wird der Vermerk gelöscht (siehe unten).
const titelWarenSichtbar = gemerkt("titelGesehen");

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

  // Sind die Titel ganz angekommen, merkt sich der Browser das (siehe Ende der Datei).
  // Ist die Seite wieder ganz oben (Titel versteckt), wird der Vermerk gelöscht.
  if (revealProgress >= 1) merken("titelGesehen");
  else if (progress <= 0) vergessen("titelGesehen");
  updatePending = false;
}

// sessionStorage: kleiner Speicher im Browser, gilt nur, solange der Tab offen ist.
// try/catch: Manche Browser sperren den Speicher (z. B. strenge Privatsphäre-Einstellungen),
// dann funktioniert die Seite einfach wie ohne Vermerk.
function merken(name) {
  try { sessionStorage.setItem(name, "ja"); } catch (fehler) { /* Speicher gesperrt */ }
}
function vergessen(name) {
  try { sessionStorage.removeItem(name); } catch (fehler) { /* Speicher gesperrt */ }
}
function gemerkt(name) {
  try { return sessionStorage.getItem(name) === "ja"; } catch (fehler) { return false; }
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

// Scrollt in der angegebenen Dauer sanft an die Stelle «ziel» (0 = ganz oben).
// requestAnimationFrame: Der Browser ruft die Funktion vor jedem neuen
// Bild auf (ca. 60-mal pro Sekunde). Jedes Mal schieben wir die Seite
// ein Stück weiter – so entsteht eine flüssige Bewegung.
function scrollenNach(ziel, dauer) {
  const start = window.scrollY;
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

// Scrollt mit dem gewohnten Tempo an die Stelle «ziel».
function scrollenMitTempo(ziel) {
  // Wer im Betriebssystem «Bewegung reduzieren» eingestellt hat,
  // springt direkt ans Ziel statt sanft zu gleiten.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    window.scrollTo(0, ziel);
  } else {
    scrollenNach(ziel, scrollDauer);
  }
}

// Ganz unten = Titel sichtbar. Ganz oben = Titel versteckt.
function ganzUnten() {
  return document.documentElement.scrollHeight - window.innerHeight;
}

// Nach unten scrollen, damit die Titel hervorkommen.
// Gebraucht nach 5 Sekunden und beim Klick auf «Projekte».
function titelZeigen() {
  scrollenMitTempo(ganzUnten());
}

// Nach oben scrollen, damit die Titel wieder hinter dem Bild verschwinden.
function titelVerstecken() {
  scrollenMitTempo(0);
}

setTimeout(() => {
  if (userHasScrolled) return;
  titelZeigen();
}, 5000); // 5000 Millisekunden = 5 Sekunden

// Klick auf «Projekte» schaltet um, mit derselben Bewegung wie nach 5 Sekunden:
// Ist die Seite mehr als halb nach unten gescrollt (Titel sichtbar), geht sie nach oben
// und die Titel verschwinden. Sonst geht sie nach unten und die Titel kommen hervor.
// preventDefault verhindert den normalen Sprung zu #projekte.
// Ohne JavaScript funktioniert der Link trotzdem, dann als Sprung nach unten.
const projekteLink = document.querySelector('.navigation a[href="#projekte"]');
if (projekteLink) {
  projekteLink.addEventListener("click", (event) => {
    event.preventDefault();
    if (window.scrollY > ganzUnten() / 2) {
      titelVerstecken();
    } else {
      titelZeigen();
    }
  });
}

/* Zurück auf die Startseite
   Hat man die Titel in diesem Tab schon gesehen (z. B. vor dem Klick auf ein Projekt),
   springt die Seite beim Laden sofort nach ganz unten, ohne Animation.
   So sieht die Startseite gleich aus wie beim Verlassen. */
if (titelWarenSichtbar) {
  // Gilt als «selbst gescrollt»: Der Timer nach 5 Sekunden macht dann nichts mehr.
  userHasScrolled = true;
  window.scrollTo(0, document.documentElement.scrollHeight);
  // Titel sofort auf den neuen Stand setzen, nicht erst beim nächsten Bild.
  revealWordsOnScroll();
}

