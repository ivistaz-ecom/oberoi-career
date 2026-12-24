/* How We Hire: qualities list, offer carousel, hiring-process steps */
(function () {
  var root = document.querySelector('main.hwh');
  if (!root) return;

  // What we look for: one quality active at a time; the photo follows it
  var qs = root.querySelectorAll('.hwh-q');
  var imgs = root.querySelectorAll('.hwh-look-media img');
  function setQ(i) {
    qs.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); });
    imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
  }
  qs.forEach(function (b, i) {
    b.addEventListener('click', function () { setQ(i); });
    b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) setQ(i); });
  });

  // What we offer: arrows scroll the card track by one card
  var track = root.querySelector('.hwh-track');
  var prev = root.querySelector('.hwh-prev'), next = root.querySelector('.hwh-next');
  function step() { var c = track.querySelector('.hwh-card'); return c ? c.getBoundingClientRect().width + 24 : 300; }
  function arrows() {
    var max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  }
  prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
  next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
  track.addEventListener('scroll', arrows, { passive: true });
  window.addEventListener('resize', arrows);
  arrows();

  // Hiring process: one step active, the gold bar fills up to it
  var steps = root.querySelectorAll('.hwh-step');
  var bar = root.querySelector('.hwh-bar span');
  var cur = 0;
  function setS(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function (b, k) { b.classList.toggle('is-on', k === cur); b.setAttribute('aria-pressed', k === cur); });
    bar.style.setProperty('--p', (cur + 1) / steps.length);
    root.querySelector('.hwh-sprev').disabled = cur === 0;
    root.querySelector('.hwh-snext').disabled = cur === steps.length - 1;
    var list = root.querySelector('.hwh-steps');
    if (list.scrollWidth > list.clientWidth) {
      var el = steps[cur].parentNode;
      list.scrollTo({ left: el.offsetLeft - 20, behavior: 'smooth' });
    }
  }
  steps.forEach(function (b, i) { b.addEventListener('click', function () { setS(i); }); });
  root.querySelector('.hwh-sprev').addEventListener('click', function () { setS(cur - 1); });
  root.querySelector('.hwh-snext').addEventListener('click', function () { setS(cur + 1); });
  setS(0);
})();
