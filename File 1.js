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

