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

  /* ---------- Hero: autoplay film, then 5s slideshow ---------- */
  const track = document.querySelector('.hero-track');
  if (track) {
    const slides = [...track.children];
    const video = track.querySelector('.hero-video');
    const muteBtn = document.querySelector('.mute');
    const dots = document.querySelector('.hero-dots');
    const SLIDE_MS = 5000;
    dots.innerHTML = slides.map((_, i) =>
      `<button type="button" aria-label="Go to slide ${i + 1}"></button>`).join('');
    const dotBtns = [...dots.children];
    let current = 0, timer = null, videoFailed = false;

    const schedule = () => {
      clearTimeout(timer);
      const onVideo = slides[current].contains(video);
      if (onVideo && !videoFailed) {
        // Film plays from the start; the slideshow resumes when it ends.
        try { video.currentTime = 0; } catch (e) {}
        const p = video.play();
        if (p && p.catch) p.catch(() => { timer = setTimeout(() => go(current + 1), SLIDE_MS); });
      } else {
        if (video) video.pause();
        timer = setTimeout(() => go(current + 1), SLIDE_MS);
      }
    };
    const go = i => {
      const next = (i + slides.length) % slides.length;
      if (next === current) return schedule();
      current = next;
      track.scrollTo({ left: slides[current].offsetLeft, behavior: 'smooth' });
      mark();
      schedule();
    };
    const mark = () => dotBtns.forEach((d, i) => d.setAttribute('aria-current', String(i === current)));

    let scrollEnd;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollEnd);
      scrollEnd = setTimeout(() => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== current) { current = i; mark(); schedule(); }
      }, 120);
    }, { passive: true });

    dotBtns.forEach((d, i) => d.addEventListener('click', () => go(i)));
    document.querySelector('.hero-arrow.prev').addEventListener('click', () => go(current - 1));
    document.querySelector('.hero-arrow.next').addEventListener('click', () => go(current + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    });

    if (video) {
      video.muted = true;
      video.addEventListener('ended', () => go(current + 1));
      video.addEventListener('error', () => {
        // If the film can't load, show its poster for one slide length and carry on.
        videoFailed = true;
        if (slides[current].contains(video)) { clearTimeout(timer); timer = setTimeout(() => go(current + 1), SLIDE_MS); }
      });
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        muteBtn.setAttribute('aria-pressed', String(video.muted));
        muteBtn.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
        if (!video.muted && video.paused && slides[current].contains(video)) video.play().catch(() => {});
      });
    }
    mark();
    schedule();
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) closeMenu();
  });

  /* ---------- Entrance animation ---------- */
  const items = document.querySelectorAll('.reveal, .split, .craft-body');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting || en.boundingClientRect.top < 0) {
          en.target.classList.add('in'); io.unobserve(en.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  /* Home 2: Shape your Career image opens out as it scrolls into view */
  const media = document.querySelector('.craft-media');
  if (media && !reduce) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = media.getBoundingClientRect();
      const vh = innerHeight;
      // 0 when the image top meets the bottom of the screen, 1 once its centre reaches the middle
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh / 2 + r.height / 2)));
      media.style.setProperty('--p', p.toFixed(3));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }
}
