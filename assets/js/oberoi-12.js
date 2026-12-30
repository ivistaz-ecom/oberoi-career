{
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* Menu submenus open on hover (mouse and trackpad only) and close
     3.5 seconds after the pointer leaves, so moving around feels smooth. */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const CLOSE_MS = 3500;
    let closeTimer = 0;
    toggles.forEach(t => {
      const li = t.closest('li');
      li.addEventListener('mouseenter', () => {
        clearTimeout(closeTimer);
        toggles.forEach(o => { if (o !== t) o.setAttribute('aria-expanded', 'false'); });
        t.setAttribute('aria-expanded', 'true');
      });
      li.addEventListener('mouseleave', () => {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => t.setAttribute('aria-expanded', 'false'), CLOSE_MS);
      });
    });
  }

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

  /* ---------- Entrance animation ----------
     Content is visible by default. Only when this script runs does it hide
     sections below the fold, and every path below makes sure they come back. */
  const items = [...document.querySelectorAll('.reveal')];
    const show = el => el.classList.add('in');
  const showAll = () => items.forEach(show);

  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    document.documentElement.classList.add('anim');
    let heard = false;
    const io = new IntersectionObserver(entries => {
      heard = true;
      entries.forEach(en => {
        if (en.isIntersecting || en.boundingClientRect.top < 0) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0 });
    items.forEach(el => io.observe(el));

    // Backup check on scroll, for viewers where the observer is unreliable.
    const check = () => {
      const h = window.innerHeight || document.documentElement.clientHeight;
      items.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < h * 0.95) show(el); });
    };
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    check();
    // If the observer never reports at all, show everything.
    setTimeout(() => { if (!heard) showAll(); }, 1500);
  }

  /* Open the menu section that holds the current page */
  const cur = menu.querySelector('.m-sub a.is-current');
  if (cur) cur.closest('li').parentElement.closest('li').querySelector('.m-toggle').setAttribute('aria-expanded', 'true');

  /* ---------- Life at Oberoi, Option 1: sticky story list ---------- */
  const sp = document.querySelector('.sp');
  if (sp) {
    const navItems = [...sp.querySelectorAll('.sp-item')];
    const figs = [...sp.querySelectorAll('.sp-fig')];
    const wide = matchMedia('(min-width: 901px)');
    let active = 0, ticking = false;

    const setActive = i => {
      if (i === active) return;
      active = i;
      navItems.forEach((n, k) => n.classList.toggle('is-active', k === i));
    };
    navItems.forEach((n, k) => n.querySelector('h3').addEventListener('click', () => {
      figs[k].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }));

    const update = () => {
      ticking = false;
      if (!wide.matches) return;
      const mid = innerHeight / 2;
      let best = 0, bestD = Infinity;
      figs.forEach((f, k) => {
        const r = f.getBoundingClientRect();
        const d = (r.top + r.height / 2) - mid;          // distance of photo centre from screen centre
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = k; }
        if (!reduce) {
          const t = Math.max(-1, Math.min(1, d / innerHeight));
          const frame = f.firstElementChild;
          frame.style.setProperty('--py', (t * -40).toFixed(1));   // frame drifts slower than the page
          frame.style.setProperty('--iy', (t * 30).toFixed(1));    // photo moves inside its frame
          frame.style.setProperty('--ps', (1 - Math.abs(t) * 0.08).toFixed(3));
          frame.style.setProperty('--po', (1 - Math.abs(t) * 0.45).toFixed(3));
        }
      });
      setActive(best);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
  }

  /* ---------- Home 2: stacked Learn cards shrink as the next one slides over ---------- */
  const cards = [...document.querySelectorAll('.stack-card')];
  if (cards.length && !reduce) {
    let tick = false;
    const run = () => {
      tick = false;
      cards.forEach((c, k) => {
        const next = cards[k + 1];
        if (!next || innerWidth <= 700) { c.style.removeProperty('--s'); c.style.removeProperty('--b'); return; }
        const a = c.getBoundingClientRect(), b = next.getBoundingClientRect();
        // 0 while the next card is a full card-height away, 1 once it covers this one
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / a.height));
        c.style.setProperty('--s', (1 - p * 0.06).toFixed(3));
        c.style.setProperty('--b', (1 - p * 0.45).toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', run);
    run();
  }

  /* ---------- Real people: featured stories slider ---------- */
  const rpTrack = document.querySelector('.rp-track');
  if (rpTrack) {
    const slides = [...rpTrack.children];
    const idx = () => Math.round(rpTrack.scrollLeft / rpTrack.clientWidth);
    const goTo = i => {
      const n = (i + slides.length) % slides.length;
      rpTrack.scrollTo({ left: slides[n].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    };
    document.querySelector('.rp-arrow.prev').addEventListener('click', () => goTo(idx() - 1));
    document.querySelector('.rp-arrow.next').addEventListener('click', () => goTo(idx() + 1));
    rpTrack.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(idx() - 1); }
    });
  }

  /* ---------- Real people: More Journeys cards float up one by one ---------- */
  const jr = [...document.querySelectorAll('.jr-card')];
  if (jr.length && !reduce) {
    const grid = document.querySelector('.jr-grid');
    let jt = false;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const runJ = () => {
      jt = false;
      const r = grid.getBoundingClientRect();
      // 0 when the grid top reaches the bottom of the screen, 1 when it is ~40% up the screen
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.6)));
      // then, as the section scrolls on up, the staircase settles into one straight line
      const a = ease(Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / (innerHeight * 0.4))));
      jr.forEach((c, k) => {
        c.style.setProperty('--ja', a.toFixed(3));
        const start = k * 0.16, span = 0.5;
        const t = ease(Math.min(1, Math.max(0, (p - start) / span)));
        c.style.setProperty('--jy', ((1 - t) * 90).toFixed(1));
        c.style.setProperty('--jo', t.toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!jt) { jt = true; requestAnimationFrame(runJ); } }, { passive: true });
    addEventListener('resize', runJ);
    runJ();
  }

  /* ---------- Accordions: + when closed, - when open ---------- */
  document.querySelectorAll('.acc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc');
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Build your career: pick a statement, show its path ---------- */
  const opts = [...document.querySelectorAll('.byc-opt')];
  if (opts.length) {
    const panels = [...document.querySelectorAll('.byc-panel')];
    const pick = i => {
      opts.forEach((o, k) => { o.classList.toggle('is-on', k === i); o.setAttribute('aria-selected', String(k === i)); });
      panels.forEach((p, k) => { p.hidden = k !== i; });
    };
    opts.forEach((o, i) => {
      o.addEventListener('click', () => pick(i));
      o.addEventListener('keydown', e => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); const n = (i + d + opts.length) % opts.length; pick(n); opts[n].focus(); }
      });
    });
  }
}
