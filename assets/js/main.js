{
  const body = document.body;

  /* ---------- Menu ---------- */
  const menu = document.getElementById('menu');
  const openBtn = document.querySelector('.burger');
  const closeBtn = document.querySelector('.menu-close');
  const scrim = document.querySelector('.menu-scrim');

  const openMenu = () => {
    body.classList.add('menu-open', 'no-scroll');
    openBtn.setAttribute('aria-expanded', 'true');
    menu.removeAttribute('aria-hidden');
    setTimeout(() => closeBtn.focus(), 50);
  };
  const closeMenu = () => {
    body.classList.remove('menu-open', 'no-scroll');
    openBtn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    openBtn.focus();
  };
  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  scrim.addEventListener('click', closeMenu);

  /* Accordions: one open at a time */
  const toggles = [...menu.querySelectorAll('.m-toggle')];
  toggles.forEach(t => t.addEventListener('click', () => {
    const willOpen = t.getAttribute('aria-expanded') !== 'true';
    toggles.forEach(o => o.setAttribute('aria-expanded', 'false'));
    t.setAttribute('aria-expanded', String(willOpen));
  }));

  /* ---------- Hero carousel ---------- */
  const track = document.querySelector('.hero-track');
  if (track) {
    const slides = [...track.children];
    const dots = document.querySelector('.hero-dots');
    dots.innerHTML = slides.map((_, i) =>
      `<button type="button" aria-label="Go to slide ${i + 1}"></button>`).join('');
    const dotBtns = [...dots.children];
    let current = 0;

    const go = i => {
      current = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[current].offsetLeft, behavior: 'smooth' });
    };
    const mark = () => {
      current = Math.round(track.scrollLeft / track.clientWidth);
      dotBtns.forEach((d, i) => d.setAttribute('aria-current', String(i === current)));
    };
    dotBtns.forEach((d, i) => d.addEventListener('click', () => go(i)));
    document.querySelector('.hero-arrow.prev').addEventListener('click', () => go(current - 1));
    document.querySelector('.hero-arrow.next').addEventListener('click', () => go(current + 1));
    track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    });
    mark();
  }

  /* ---------- Video dialog ---------- */
  const modal = document.querySelector('.video-modal');
  const playBtn = document.querySelector('.play');
  if (modal && playBtn) {
    const video = modal.querySelector('video');
    const fallback = modal.querySelector('.video-fallback');
    const showFallback = () => fallback.classList.add('show');
    video.addEventListener('error', showFallback, true);
    video.querySelector('source')?.addEventListener('error', showFallback);

    const close = () => {
      modal.classList.remove('open');
      video.pause();
      body.classList.remove('no-scroll');
      playBtn.focus();
    };
    playBtn.addEventListener('click', () => {
      modal.classList.add('open');
      body.classList.add('no-scroll');
      modal.querySelector('.video-close').focus();
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    });
    modal.querySelector('.video-close').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) closeMenu();
  });

  /* ---------- Entrance animation ---------- */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }
}
