(() => {
  const carousel = document.querySelector('.roblox-games');
  if (!carousel) return;

  const buttons = [...carousel.querySelectorAll('.games-picker button')];
  const slides = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (slides.length < 2 || slides.some(slide => !slide)) return;

  const [previous, next] = carousel.querySelectorAll('.games-arrow');
  const controls = carousel.querySelector('.games-controls');
  const status = carousel.querySelector('.games-announcement');
  const linkedIndex = () => slides.findIndex(slide => '#' + slide.id === location.hash);
  let current = -1;

  function select(index, updateLink = true) {
    index = (index + slides.length) % slides.length;
    if (current === index) return;
    const focusInSlide = slides[current]?.contains(document.activeElement);
    current = index;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      buttons[i].setAttribute('aria-pressed', String(i === current));
    });
    if (focusInSlide) buttons[current].focus({ preventScroll: true });
    status.textContent = buttons[current].textContent + ', ' + (current + 1) + ' of ' + slides.length;
    if (updateLink) history.replaceState(history.state, '', '#' + slides[current].id);
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  previous.addEventListener('click', () => select(current - 1));
  next.addEventListener('click', () => select(current + 1));
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const keys = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key]);
    if (buttons.includes(event.target)) buttons[current].focus({ preventScroll: true });
  });

  // Vertical gestures and pinch zoom remain native. Only a deliberate horizontal swipe changes games.
  let start;
  let swiped = false;
  carousel.addEventListener('pointerdown', event => {
    swiped = false;
    start = event.isPrimary && event.pointerType === 'touch' && event.target.closest('article') ? event : null;
  });
  carousel.addEventListener('pointercancel', () => { start = null; });
  carousel.addEventListener('pointerup', event => {
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    swiped = Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5;
    if (swiped) select(current + (dx < 0 ? 1 : -1));
  });
  carousel.addEventListener('click', event => {
    // A swipe across linked artwork must not also open Roblox.
    if (swiped && event.detail && event.target.closest('article')) event.preventDefault();
  });

  // With JavaScript disabled the projects remain ordinary, individually linked articles.
  select(Math.max(0, linkedIndex()), false);
  carousel.setAttribute('aria-roledescription', 'carousel');
  controls.hidden = false;
  window.addEventListener('hashchange', () => {
    const index = linkedIndex();
    if (index < 0) return;
    select(index, false);
    carousel.scrollIntoView({ block: 'start' });
  });
})();
