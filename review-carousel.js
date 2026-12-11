(() => {
  const carousel = document.querySelector(".review-carousel");
  if (!carousel) return;

  const stage = carousel.querySelector(".review-slides");
  const slides = Array.from(stage.querySelectorAll(".review-slide"));
  if (slides.length < 2) return;

  const controls = carousel.querySelector(".review-controls");
  const toggle = controls.querySelector("[data-review-toggle]");
  const position = controls.querySelector(".review-position");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 720px)");
  const cards = Array.from(stage.querySelectorAll(".review-tile"));
  const total = cards.length;
  let index = 0;
  let paused = motion.matches;
  let inView = !("IntersectionObserver" in window);
  let hovered = false;
  let timer;

  function showSlide(next, animate = true) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      slide.classList.toggle("is-entering", animate && i === index);
    });
    slides[index].scrollLeft = 0;
    const first = slides.slice(0, index).reduce((count, slide) => count + slide.children.length, 1);
    const last = first + slides[index].children.length - 1;
    position.textContent = `${first}\u2013${last} of ${total}`;
  }

  function schedule() {
    window.clearTimeout(timer);
    if (paused || !inView || hovered || document.hidden) return;
    timer = window.setTimeout(() => {
      showSlide(index + 1);
      schedule();
    }, 16000);
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? "Play rotation" : "Pause rotation";
    position.setAttribute("aria-live", paused ? "polite" : "off");
    schedule();
  }

  function step(direction) {
    setPaused(true);
    showSlide(index + direction);
  }

  function arrangeSlides() {
    const size = mobile.matches ? 6 : 4;
    slides.forEach((slide, i) => {
      slide.replaceChildren(...cards.slice(i * size, (i + 1) * size));
    });
    showSlide(0, false);
    schedule();
  }

  toggle.addEventListener("click", () => setPaused(!paused));
  controls.querySelector("[data-review-prev]").addEventListener("click", () => step(-1));
  controls.querySelector("[data-review-next]").addEventListener("click", () => step(1));
  stage.addEventListener("focusin", () => setPaused(true));
  stage.addEventListener("pointerdown", () => {
    if (mobile.matches) setPaused(true);
  });
  stage.addEventListener("pointerenter", (event) => {
    hovered = event.pointerType === "mouse";
    schedule();
  });
  stage.addEventListener("pointerleave", () => {
    hovered = false;
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", (event) => {
    if (event.matches) setPaused(true);
  });
  mobile.addEventListener("change", arrangeSlides);

  stage.classList.add("is-rotating");
  arrangeSlides();
  controls.hidden = false;
  setPaused(paused);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }).observe(stage);
  }
})();
