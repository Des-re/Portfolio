const gallery = document.querySelector("#galerie");

if (gallery && window.Swiper) {
  const startSlide = gallery.querySelector(".projektfolie-start");
  const startImageContainer = startSlide?.querySelector(".startbild-container");
  const startImage = startSlide?.querySelector(".startbild");
  const titleGroup = startSlide?.querySelector(".titelgruppe");
  const endTitle = gallery.querySelector(".abschlussfolie h1");
  const endImage = gallery.querySelector(".abschlussfolie .projektbild");
  // Das, woran sich der Titel rechts ausrichtet: auf den Projektseiten ein Bild,
  // auf der About-Seite der Text. Darum stehen beide Klassen in der Liste.
  const nachTitelInhalt = ".projektfolie--nach-titel .projektbild, .projektfolie--nach-titel .projektbeschreibung";
  // Hat die Startfolie die Klasse projektfolie--titel-schiebt, schiebt der Titel beim
  // Hereinkommen alle folgenden Folien vor sich her. Ohne die Klasse bleibt die Liste leer.
  const geschobeneFolien = startSlide?.classList.contains("projektfolie--titel-schiebt")
    ? Array.from(gallery.querySelectorAll(".swiper-slide")).filter((folie) => folie !== startSlide)
    : [];
  // Dasselbe für den zweiten Titel (z. B. «Entwurfsprozess»): Hat seine Folie die Klasse,
  // schiebt er alle Folien danach weg.
  const endTitelFolie = endTitle?.closest(".swiper-slide");
  const alleFolien = Array.from(gallery.querySelectorAll(".swiper-slide"));
  const endeGeschobeneFolien = endTitelFolie?.classList.contains("projektfolie--titel-schiebt")
    ? alleFolien.slice(alleFolien.indexOf(endTitelFolie) + 1)
    : [];
  let startTitleAnimation;
  // Startabstände der Variante projektfolie--text-ausserhalb (in Pixeln):
  // erster = Startbild → zweites Bild, zweiter = zweites Bild → nächste Folie.
  // null = Variante nicht aktiv, dann gelten die normalen Startabstände.
  let startAbstandErster = null;
  let startAbstandZweiter = null;
  // true, wenn nach dem zweiten Titel ein Text kommt (About). Setzt setEndGap.
  // Dann bleibt der Text ausserhalb des Fensters, bis der Titel angekommen ist.
  let textNachTitel = false;

  // Variante projektfolie--text-ausserhalb (z. B. About):
  // Verteilt den freien Platz rechts vom Startbild auf zwei Abstände: Startbild → zweites Bild
  // und zweites Bild → nächste Folie. Zusammen sind sie so gross, dass die nächste Folie
  // genau am rechten Rand der Galerie beginnt, also am Anfang noch nicht zu sehen ist.
  // Das Verhältnis kommt aus dem CSS (--start-abstand-verhaeltnis, z. B. 0.5 = erster halb so gross).
  // Das braucht JavaScript, weil die Bildbreiten von der Fenstergrösse abhängen.
  function berechneStartAbstaende(swiper) {
    startAbstandErster = null;
    startAbstandZweiter = null;
    if (!startSlide || !startImage?.naturalWidth) return;
    const verhaeltnis = parseFloat(getComputedStyle(startSlide).getPropertyValue("--start-abstand-verhaeltnis"));
    const zweiteFolie = startSlide.nextElementSibling;
    // Nur sinnvoll, wenn direkt nach dem Startbild die Folie mit dem zweiten Titel kommt.
    if (Number.isNaN(verhaeltnis) || !swiper || !endImage || zweiteFolie !== endImage.closest(".swiper-slide")) return;

    // Sichtbare Breite des Startbilds, gleiche Rechnung wie in createStartTitleAnimation.
    const imageWidth = Math.min(
      startImage.clientWidth,
      startImage.clientHeight * startImage.naturalWidth / startImage.naturalHeight
    );
    // Rechter Rand des Startbilds, gemessen vom linken Rand der Galerie.
    // swiper.translate abziehen: So stimmt der Wert auch, wenn schon gescrollt wurde.
    const startbildRechts = startImage.getBoundingClientRect().left + imageWidth
      - gallery.getBoundingClientRect().left - swiper.translate;
    // Breite des zweiten Bildes, ab dem linken Rand seiner Folie.
    const zweitesBildBreite = endImage.offsetLeft + endImage.offsetWidth;
    // Freier Platz rechts vom Startbild, aufgeteilt im Verhältnis erster : zweiter.
    // Beispiel 0.5: erster = 1 Teil, zweiter = 2 Teile, also freier Platz ÷ 1.5 für den zweiten.
    const freierPlatz = swiper.width - startbildRechts - zweitesBildBreite;
    const zweiter = freierPlatz / (1 + verhaeltnis);
    // Ist das Fenster zu schmal, gilt der normale Bildabstand als Untergrenze.
    const normalerAbstand = parseFloat(getComputedStyle(zweiteFolie).marginLeft) || 0;
    startAbstandZweiter = Math.max(normalerAbstand, zweiter);
    startAbstandErster = startAbstandZweiter * verhaeltnis;
  }

  function createStartTitleAnimation() {
    if (!startImageContainer || !startImage || !titleGroup || !window.gsap || !startImage.naturalWidth) return;
    // Die Folie direkt nach der Startfolie – egal ob Bild, Video oder Text.
    // Der Titel landet in der Lücke zwischen Startbild und dieser Folie.
    const secondImageSlide = startSlide.nextElementSibling;
    if (!secondImageSlide) return;

    startTitleAnimation?.kill();
    window.gsap.set(titleGroup, { x: 0, opacity: 0 });
    // Folien zuerst an ihren normalen Platz setzen, sonst misst die Rechnung unten
    // eine verschobene Position (z. B. nach einer Änderung der Fenstergrösse).
    if (geschobeneFolien.length) window.gsap.set(geschobeneFolien, { x: 0 });

    // Bei object-fit: contain ist die sichtbare Bildbreite höchstens so breit
    // wie die Bildbox und folgt sonst dem Seitenverhältnis der Originaldatei.
    const imageWidth = Math.min(
      startImage.clientWidth,
      startImage.clientHeight * startImage.naturalWidth / startImage.naturalHeight
    );
    const imageRight = startImage.getBoundingClientRect().left + imageWidth;
    const secondImageLeft = secondImageSlide.getBoundingClientRect().left;
    const titleRect = titleGroup.getBoundingClientRect();
    // Die Titelmitte landet genau zwischen dem ersten Bildrand und dem zweiten Bildrand.
    const targetCenter = (imageRight + secondImageLeft) / 2;
    const movement = targetCenter - (titleRect.left + titleRect.width / 2);

    startTitleAnimation = window.gsap.timeline({ paused: true });
    startTitleAnimation.to(titleGroup, {
      x: movement,
      opacity: 1,
      duration: 1,
      // Ease-out: Am Anfang zügig, gegen Ende sanft abbremsen.
      // So ist der Titel früh am Platz und kommt trotzdem ruhig an.
      // Stärker abbremsen: "power3.out", schwächer: "power1.out".
      ease: "power2.out"
    });

    // Folien schieben: Am Anfang stehen sie so weit links, dass das zweite Bild den
    // normalen Bildabstand hat. Mit dem Titel fahren sie an ihren eigentlichen Platz.
    if (geschobeneFolien.length) {
      // Normaler Abstand = linker Rand einer gewöhnlichen Folie (--galerie-abstand-bilder).
      // Nicht die Folie nach dem zweiten Titel (projektfolie--nach-titel): Deren Rand
      // verändert setEndGap, auf About ist es sogar die Folie direkt nach dem zweiten Bild.
      // Wäre der Wert zu klein, würde das zweite Bild über das Startbild geschoben.
      const vergleichsFolie = alleFolien.find((folie) =>
        folie !== startSlide
        && folie !== secondImageSlide
        && !folie.classList.contains("projektfolie--nach-titel")
      ) ?? secondImageSlide;
      const normalerAbstand = Math.max(0, parseFloat(getComputedStyle(vergleichsFolie).marginLeft) || 0);
      // Variante projektfolie--bild-ueberlagert: Statt mit Abstand beginnt das zweite Bild
      // um einen Teil der Startbild-Breite im Startbild drin (Wert aus dem CSS, z. B. 0.2).
      // Ist der Wert gesetzt (auch 0 = genau aneinander), gilt er statt des normalen Abstands.
      const ueberlagerungWert = getComputedStyle(startSlide).getPropertyValue("--start-ueberlagerung").trim();
      // Variante projektfolie--bild-naeher: um einen Teil der Startbild-Breite näher (z. B. 0.07).
      const naeher = parseFloat(getComputedStyle(startSlide).getPropertyValue("--start-naeher")) || 0;
      // Variante projektfolie--text-ausserhalb hat Vorrang (Wert aus berechneStartAbstaende).
      const startAbstand = startAbstandErster !== null
        ? startAbstandErster
        : ueberlagerungWert !== ""
          ? -(parseFloat(ueberlagerungWert) || 0) * imageWidth
          : normalerAbstand - naeher * imageWidth;
      const schiebeWeg = Math.max(0, secondImageLeft - imageRight - startAbstand);

      startTitleAnimation.fromTo(
        geschobeneFolien,
        { x: -schiebeWeg },
        {
          x: 0,
          duration: 1,
          ease: "power2.out",      // Gleiche Kurve wie der Titel: Beide bewegen sich im Gleichtakt
          immediateRender: true    // Startplatz sofort setzen, damit das Bild schon beim Laden nah am Startbild steht
        },
        0                          // 0 = gleichzeitig mit dem Titel starten
      );
    }
  }

  // Misst den sichtbaren Abstand zwischen erstem und zweitem Bild und setzt
  // denselben Abstand zwischen dem Bild vor und dem Bild nach «Entwurfsprozess».
  // Das braucht JavaScript, weil die sichtbare Bildbreite (object-fit: contain)
  // von der Fenstergrösse abhängt und CSS sie nicht kennt.
  function setEndGap(swiper) {
    const endSlide = endImage?.closest(".swiper-slide");
    const afterTitleSlide = gallery.querySelector(".projektfolie--nach-titel");
    if (!startImage || !startImage.naturalWidth || !endSlide || !afterTitleSlide) return;
    // Wie bei der Titelanimation: die Folie direkt nach der Startfolie.
    const secondImageSlide = startSlide?.nextElementSibling;
    if (!secondImageSlide) return;

    // Gleiche Berechnung der sichtbaren Bildbreite wie bei der Titelanimation.
    const imageWidth = Math.min(
      startImage.clientWidth,
      startImage.clientHeight * startImage.naturalWidth / startImage.naturalHeight
    );
    const startGap = secondImageSlide.getBoundingClientRect().left
      - (startImage.getBoundingClientRect().left + imageWidth);

    // Platz, der rechts vom Bild in der Titel-Folie schon leer ist (dort steht der Titel).
    const spaceInEndSlide = endSlide.getBoundingClientRect().right
      - endImage.getBoundingClientRect().right;

    // Der Rand der nächsten Folie füllt nur noch die Differenz auf.
    let rand = startGap - spaceInEndSlide;

    // Sonderfall About: Nach dem Titel kommt ein Text und danach ein Bild.
    // Dann richtet sich die Lücke nach dem Abstand Text → Bild (wie auf den Projektseiten):
    // Der Titel steht in der Mitte der Lücke. Sein Abstand zum Text ist ein Anteil
    // vom Abstand Text → Bild (--abstand-titel-text im CSS, 1 = gleich gross).
    // Lücke = 2 × Abstand Titel → Text + Titelbreite.
    const text = afterTitleSlide.querySelector(".projektbeschreibung");
    const bildNachText = afterTitleSlide.nextElementSibling?.querySelector(".projektbild");
    textNachTitel = Boolean(text && bildNachText && endTitle);
    if (textNachTitel) {
      const textRect = text.getBoundingClientRect();
      // Leerraum links vom Text innerhalb seiner Folie (mit width: auto meist 0).
      const textEinzug = textRect.left - afterTitleSlide.getBoundingClientRect().left;
      // Abstand Text → Bild, wie ihn ein Text auf den Projektseiten hat:
      // Dort ist die Textfolie fensterbreit, der Text steht in der Mitte,
      // danach kommt der normale Bildabstand. Daraus rechnet sich der Abstand Titel → Text.
      // (Auf der About-Seite selbst steht das Bild näher, siehe Parisprojekt.css.)
      const normalerBildabstand = parseFloat(getComputedStyle(bildNachText.closest(".swiper-slide")).marginLeft) || 0;
      const textZuBildProjekte = (gallery.clientWidth - textRect.width) / 2 + normalerBildabstand;
      const anteil = parseFloat(getComputedStyle(afterTitleSlide).getPropertyValue("--abstand-titel-text"));
      const titelZuText = textZuBildProjekte * (Number.isNaN(anteil) ? 1 : anteil);
      const luecke = 2 * titelZuText + endTitle.offsetWidth;
      // Den Teil der Lücke, den Titel-Folie und Einzug schon füllen, abziehen. Nie negativ.
      rand = Math.max(0, luecke - spaceInEndSlide - textEinzug);
    }

    gallery.style.setProperty("--galerie-abstand-titel-endprodukt", `${rand}px`);
    // Swiper muss die neuen Folienpositionen kennen, sonst stimmt das Scrollende nicht.
    swiper?.update();
  }

  // Verkleinert den Titel «Entwurfsprozess», falls er breiter ist als der Zwischenraum.
  // Ist genug Platz, bleibt die Schriftgrösse aus dem CSS (Faktor 1).
  function fitEndTitle() {
    const nextImage = gallery.querySelector(nachTitelInhalt);
    const endSlide = endImage?.closest(".swiper-slide");
    if (!endTitle || !endImage || !endSlide) return;

    // Zwischenraum = linker Rand des nächsten Bildes minus rechter Rand des Bildes davor.
    // Gibt es kein Bild danach, zählt der freie Platz bis zum Rand der Titel-Folie.
    const rightEdge = nextImage
      ? nextImage.getBoundingClientRect().left
      : endSlide.getBoundingClientRect().right;
    const gapWidth = rightEdge - endImage.getBoundingClientRect().right;
    // Nur 80 % des Zwischenraums nutzen, damit links und rechts Luft bleibt.
    const availableWidth = gapWidth * 0.8;

    // Zuerst in normaler Grösse messen, dann den passenden Faktor ausrechnen.
    endTitle.style.setProperty("--titel-skalierung", 1);
    const titleWidth = endTitle.offsetWidth;
    const scale = titleWidth > availableWidth && availableWidth > 0 ? availableWidth / titleWidth : 1;
    endTitle.style.setProperty("--titel-skalierung", scale);
  }

  // Blendet den Titel ein und schiebt ihn von startShift nach endShift (in Pixeln).
  // progress 0 = Anfang, 1 = angekommen.
  function revealTitle(element, progress, startShift, endShift) {
    if (!element) return;
    element.style.setProperty("--titel-transparenz", progress);
    const movement = startShift + (endShift - startShift) * progress;
    element.style.setProperty("--titel-versatz", `${movement}px`);
  }

  function updateTitle(swiper) {
    if (startTitleAnimation && startImageContainer) {
      // Die Scrollstrecke, über die der Titel hervorkommt: Breite des Startbilds
      // mal startTitelTempo. Grössere Zahl = längere Strecke = langsamer,
      // aber der Titel kommt später an seinen Platz (bei 1.5 schon fast aus dem Bild).
      // Das sanfte Ankommen regelt die Kurve (ease) in createStartTitleAnimation.
      const startTitelTempo = 1;
      const strecke = startImageContainer.offsetWidth * startTitelTempo;
      const scrolledDistance = Math.min(strecke, Math.max(0, -swiper.translate));
      const progress = strecke > 0 ? scrolledDistance / strecke : 0;
      startTitleAnimation.progress(progress);
    }

    const endSlide = endTitle?.closest(".swiper-slide");
    if (!endTitle || !endImage || !endSlide) return;

    // So beginnt der Titel rechts neben der echten Bildbreite, auch nach einer Fensteränderung.
    endTitle.style.setProperty("--titelbild-breite", `${endImage.offsetWidth}px`);

    // Alle Positionen in Pixeln, gemessen vom linken Bildschirmrand.
    // Wir rechnen mit swiper.translate (wie weit gescrollt ist) statt die Elemente
    // im Browser zu messen: Beim Ausgleiten nach dem Wischen hinkt die Messung sonst
    // hinterher, und der Titel bliebe neben der Mitte stehen.
    const slideLeft = endSlide.offsetLeft + swiper.translate;
    const imageLeft = slideLeft + endImage.offsetLeft;
    const imageRight = imageLeft + endImage.offsetWidth;
    const imageCenter = imageLeft + endImage.offsetWidth / 2;
    const nextSlide = gallery.querySelector(".projektfolie--nach-titel");
    const nextImage = nextSlide ? gallery.querySelector(nachTitelInhalt) : null;
    const slideRight = slideLeft + endSlide.offsetWidth;
    // offsetLeft ignoriert die Verschiebung durch die Animation, darum misst es die Grundposition.
    const titleCenter = slideLeft + endTitle.offsetLeft + endTitle.offsetWidth / 2;

    let targetCenter;
    let totalDistance;
    // Abstand zwischen dem Bild vor und dem Bild nach dem Titel, am Schluss (0 = kein Bild danach).
    let luecke = 0;
    let nextImageLeft = 0;
    if (nextImage) {
      // Fall 1: Nach dem Titel kommt ein Bild (z. B. Parisprojekt) oder ein Text (About).
      // Ziel: genau in der Mitte zwischen dem Bild vor und dem Bild oder Text nach dem Titel.
      // offsetLeft misst ohne Verschiebungen, also die Position am Schluss.
      nextImageLeft = nextSlide.offsetLeft + swiper.translate + nextImage.offsetLeft;
      luecke = nextImageLeft - imageRight;
      targetCenter = (imageRight + nextImageLeft) / 2;
      // Ankommen, wenn der Zielpunkt in der Mitte der Galerie steht.
      totalDistance = swiper.width / 2 + (targetCenter - imageCenter);
    } else {
      // Fall 2: Der Titel ist die letzte Folie (noch keine Entwurfsbilder).
      // Ziel: Mitte des freien Platzes rechts vom Bild.
      targetCenter = (imageRight + slideRight) / 2;
      // Ankommen, wenn die Galerie am Ende ist (rechter Folienrand = rechter Rand der Galerie).
      totalDistance = slideRight - imageCenter;
    }

    // Scrollweg: Start, wenn die Bildmitte am rechten Rand der Galerie ist.
    // swiper.width ist die aktuelle Breite der Galerie, darum passt sich der Weg
    // jeder Fenstergrösse an.
    const scrolled = swiper.width - imageCenter;
    const endProgress = totalDistance > 0 ? Math.min(1, Math.max(0, scrolled / totalDistance)) : 1;

    // Variante «auseinandergehen» (nur mit projektfolie--titel-schiebt):
    // 1. Bild vor und Bild nach dem Titel kommen zusammen herein, im normalen Bildabstand.
    // 2. Ist das Bild danach ganz im Bildschirm, gehen die beiden Bilder auseinander.
    // 3. Der Titel steht immer genau in der Mitte der Lücke und wird dabei sichtbar.
    // 4. Am Schluss steht der Titel in der Bildschirmmitte, die Bilder an ihrem Platz.
    // translate statt transform: transform nutzt schon die Animation des ersten Titels,
    // die beiden Verschiebungen zählen so zusammen, statt sich zu überschreiben.
    if (endeGeschobeneFolien.length && luecke > 0) {
      // Normaler Abstand: an einer gewöhnlichen Folie gemessen (wie beim ersten Titel).
      // Nicht die Folie nach dem Titel selbst, deren Rand verändert setEndGap.
      // Wichtig, wenn nach dem Titel nur noch eine Folie kommt (z. B. About: nur Text).
      const vergleichsFolie = alleFolien.find((folie) =>
        folie !== startSlide
        && folie !== startSlide?.nextElementSibling
        && !folie.classList.contains("projektfolie--nach-titel")
      ) ?? nextSlide;
      // Mit der Variante projektfolie--text-ausserhalb gilt der berechnete zweite Abstand,
      // sonst der normale Bildabstand.
      const normalerAbstand = startAbstandZweiter
        ?? Math.max(0, parseFloat(getComputedStyle(vergleichsFolie).marginLeft) || 0);
      // Um so viel steht das Bild danach am Anfang näher beim Bild davor.
      const schiebeWeg = Math.max(0, luecke - normalerAbstand);

      // Startpunkt: Die Lücke zwischen den Bildern steht auf der Höhe des Links «About me»
      // in der Navigation. Die Navigation ist fixiert, ihre Position ändert sich beim Scrollen nicht.
      // Gibt es den Link nicht, gilt der rechte Galerierand.
      const aboutLink = document.querySelector('.navigation a[href="About.html"]');
      const startX = aboutLink
        ? aboutLink.getBoundingClientRect().left + aboutLink.offsetWidth / 2 - gallery.getBoundingClientRect().left
        : swiper.width;

      // Alle Werte sind Bildschirmpositionen und werden beim Scrollen kleiner.
      // bisStart: wie weit noch, bis die Lücke (am Anfangsplatz) bei startX steht.
      // bisEnde: wie weit noch, bis die Mitte der Lücke (am Schluss) in der Galeriemitte steht.
      const lueckeAmAnfang = imageRight + normalerAbstand / 2;
      const bisStart = lueckeAmAnfang - startX;
      // Sonderfall About (Text nach dem Titel): Der Titel ist angekommen, wenn der Text
      // genau am rechten Rand der Galerie steht. Erst beim Weiterscrollen kommt der Text herein.
      const bisEnde = textNachTitel
        ? nextImageLeft - swiper.width
        : targetCenter - swiper.width / 2;
      // Scrollstrecke fürs Auseinandergehen. Mindestens ein Viertel der Galeriebreite,
      // damit die Bewegung auch in schmalen Fenstern nicht ruckartig wird.
      const strecke = Math.max(bisEnde - bisStart, swiper.width / 4);
      const fortschritt = Math.min(1, Math.max(0, -bisStart / strecke));

      // Bild danach: von «nah» (fortschritt 0) bis an seinen Platz (fortschritt 1).
      let versatz = -schiebeWeg * (1 - fortschritt);
      // Sonderfall About: Der Text darf nie links vom rechten Galerierand stehen, solange
      // der Titel unterwegs ist. Darum höchstens so nah, dass er genau am Rand beginnt.
      // Math.min(0, …): Weiter nach rechts als an seinen eigentlichen Platz geht er nie.
      if (textNachTitel) {
        versatz = Math.min(0, Math.max(versatz, swiper.width - nextImageLeft));
      }
      endeGeschobeneFolien.forEach((folie) => folie.style.setProperty("translate", `${versatz}px 0`));

      // Titel: in der Mitte zwischen Bild davor und der aktuellen Position des Bildes danach.
      const lueckenMitte = (imageRight + nextImageLeft + versatz) / 2;
      revealTitle(endTitle, fortschritt, lueckenMitte - titleCenter, lueckenMitte - titleCenter);
      return;
    }

    // Ohne die Klasse (alle anderen Seiten): Der Titel startet hinter der Bildmitte
    // und wandert bis zum Zielpunkt.
    revealTitle(endTitle, endProgress, imageCenter - titleCenter, targetCenter - titleCenter);
  }

  // Rechnet Abstand, Titelgrösse und Animationen neu (nur bei horizontaler Galerie).
  function refreshGallery(swiper) {
    if (!swiper) return;
    // Verschiebung durch den zweiten Titel entfernen, damit die Messungen unten
    // die normalen Positionen sehen. updateTitle setzt sie danach wieder.
    endeGeschobeneFolien.forEach((folie) => folie.style.removeProperty("translate"));
    // Dasselbe für die Verschiebung durch den ersten Titel.
    if (geschobeneFolien.length && window.gsap) {
      startTitleAnimation?.kill();
      window.gsap.set(geschobeneFolien, { x: 0 });
    }
    setEndGap(swiper);
    fitEndTitle();
    // Vor der Startanimation, weil sie den berechneten Abstand braucht.
    berechneStartAbstaende(swiper);
    // Erst nach den Messungen: Die Startanimation schiebt die Folien sofort an ihren Startplatz.
    createStartTitleAnimation();
    updateTitle(swiper);
  }

  // Die horizontale Galerie gibt es nur ab 64rem Fensterbreite.
  // Darunter stehen die Folien untereinander (siehe Parisprojekt.css, letzter Abschnitt).
  // matchMedia prüft dieselbe Bedingung wie eine Media Query im CSS.
  const galleryQuery = window.matchMedia("(min-width: 64rem)");
  let swiper = null;

  function startGallery() {
    if (swiper) return;
    swiper = new Swiper(gallery, {
      slidesPerView: "auto",                      // Jede Folie ist so breit wie ihr Inhalt
      freeMode: { enabled: true, sticky: false }, // Frei scrollen, ohne an Folien einzurasten
      grabCursor: true,                           // Hand-Symbol zeigt: man kann ziehen
      touchStartPreventDefault: false,            // Normale Touch-Gesten nicht blockieren
      mousewheel: {
        enabled: true,                            // Mausrad scrollt die Galerie seitwärts
        forceToAxis: false,                       // Auch senkrechtes Mausrad bewegt sie
        releaseOnEdges: true,                     // Am Anfang/Ende gibt die Galerie das Scrollen frei
        sensitivity: 1                            // Normale Scroll-Geschwindigkeit
      },
      keyboard: { enabled: true, onlyInViewport: true }, // Pfeiltasten, wenn die Galerie sichtbar ist
      on: {
        init: refreshGallery,
        setTranslate: updateTitle,
        resize: refreshGallery
      }
    });
  }

  function stopGallery() {
    if (!swiper) return;
    // destroy(true, true): Swiper entfernt seine Klassen und Inline-Werte wieder.
    swiper.destroy(true, true);
    swiper = null;

    // Die Werte der Animationen aufräumen, sonst wären die Titel verschoben oder unsichtbar.
    startTitleAnimation?.kill();
    startTitleAnimation = null;
    if (titleGroup && window.gsap) window.gsap.set(titleGroup, { clearProps: "transform,opacity" });
    // Verschiebung der Folien entfernen, sonst stünden sie untereinander seitlich versetzt.
    if (geschobeneFolien.length && window.gsap) window.gsap.set(geschobeneFolien, { clearProps: "transform" });
    endeGeschobeneFolien.forEach((folie) => folie.style.removeProperty("translate"));
    gallery.style.removeProperty("--galerie-abstand-titel-endprodukt");
    ["--titel-transparenz", "--titel-versatz", "--titelbild-breite", "--titel-skalierung"]
      .forEach((name) => endTitle?.style.removeProperty(name));
  }

  // Das gedrehte Startbild (unter 64rem) braucht das Seitenverhältnis des Bildes.
  // CSS kann width/height aus dem HTML nicht lesen, darum gibt JavaScript sie weiter.
  if (startImage && startImageContainer) {
    startImageContainer.style.setProperty("--startbild-breite", startImage.getAttribute("width"));
    startImageContainer.style.setProperty("--startbild-hoehe", startImage.getAttribute("height"));
  }

  // Handy: Titel, die die Bilder darunter wegschieben, brauchen ihre eigene Höhe als
  // Wert --titel-platz (siehe @keyframes titel-platz-oeffnen im CSS). CSS kennt die Höhe
  // eines Textes nicht, sie hängt von Länge, Umbruch und Schrift ab.
  // ResizeObserver misst neu, sobald sich die Grösse ändert (Fenster drehen, Schrift geladen).
  const schiebeTitel = gallery.querySelectorAll(
    ".projektfolie-start.projektfolie--titel-schiebt .titelgruppe, .abschlussfolie.projektfolie--titel-schiebt h1"
  );
  const titelMesser = new ResizeObserver(() => {
    schiebeTitel.forEach((titel) => {
      // Höhe plus Abstand oben: So viel Platz nimmt der Titel unter dem Bild ein.
      const platz = titel.offsetHeight + parseFloat(getComputedStyle(titel).marginTop);
      titel.style.setProperty("--titel-platz", `${platz}px`);
    });
  });
  schiebeTitel.forEach((titel) => titelMesser.observe(titel));

  // Beim Laden die passende Ansicht wählen …
  if (galleryQuery.matches) startGallery();
  // … und umschalten, sobald das Fenster über oder unter 64rem wechselt.
  galleryQuery.addEventListener("change", (event) => {
    if (event.matches) startGallery();
    else stopGallery();
  });

  // Falls das Bild beim Start noch lädt, wird die Strecke danach neu berechnet.
  if (startImage && !startImage.complete) {
    startImage.addEventListener("load", () => refreshGallery(swiper), { once: true });
  }

  // Nach dem Laden der Schrift stimmt auch die gemessene Titelbreite.
  document.fonts.ready.then(() => refreshGallery(swiper));
}

