/* =========================================================
   Forex Emperor — interactions & animations
   GSAP (+ ScrollTrigger, SplitText) · AOS · Hover.css · Hugeicons
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Configuration : à modifier ici ---------- */
  const CONFIG = {
    whatsappNumber: '237612345678', // format international, sans + ni espaces
    whatsappMessage: "Bonjour Forex Emperor, je souhaite en savoir plus sur vos formations.",
  };

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Icônes Hugeicons ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const toKebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  document.querySelectorAll('[data-icon]').forEach((el) => {
    const def = window.HUGEICONS && window.HUGEICONS[el.dataset.icon];
    if (!def) return;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    def.forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(toKebab(k), v));
      svg.appendChild(node);
    });
    el.appendChild(svg);
  });

  /* ---------- 2. Liens WhatsApp + année ---------- */
  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    const msg = a.dataset.whatsapp || CONFIG.whatsappMessage;
    a.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- 3. Menu mobile ---------- */
  const burger = document.getElementById('burger');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

  /* ---------- 3b. Thème clair / sombre ---------- */
  const themeBtn = document.getElementById('theme-toggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    themeBtn.setAttribute('aria-label', theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#faf7f0' : '#07070a');
    try { localStorage.setItem('fe-theme', theme); } catch (e) {}
  };
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';

    // Révélation circulaire depuis le bouton (navigateurs compatibles View Transitions)
    if (document.startViewTransition && !reduceMotion) {
      const r = themeBtn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
      return;
    }

    // Repli : fondu des couleurs
    if (!reduceMotion) {
      root.classList.add('theme-switching');
      setTimeout(() => root.classList.remove('theme-switching'), 500);
    }
    applyTheme(next);
  });

  /* ---------- 4. FAQ (accordéon animé) ---------- */
  document.querySelectorAll('.faq__item').forEach((item) => {
    const btn = item.querySelector('.faq__q');
    const panel = item.querySelector('.faq__a');
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      document.querySelectorAll('.faq__item.is-open').forEach((other) => {
        if (other === item) return;
        other.classList.remove('is-open');
        other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        animateHeight(other.querySelector('.faq__a'), false);
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      animateHeight(panel, open);
    });
  });
  function animateHeight(el, open) {
    if (window.gsap) gsap.to(el, { height: open ? 'auto' : 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
    else el.style.height = open ? 'auto' : '0';
  }

  /* ---------- 5. Lueur qui suit la souris ---------- */
  function addSpot(el) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }
  document.querySelectorAll('.spot').forEach(addSpot);

  /* ---------- 6. Fond chandeliers animé (canvas) ---------- */
  document.querySelectorAll('[data-candles]').forEach((canvas) => candles(canvas));

  function candles(canvas) {
    const ctx = canvas.getContext('2d');
    const W = 14; // largeur d'une bougie + espace
    let w, h, dpr, data = [], offset = 0, running = false, raf;
    let price = 100;

    const next = () => {
      const open = price;
      const close = open + (Math.random() - 0.46) * 4;
      const high = Math.max(open, close) + Math.random() * 2.2;
      const low = Math.min(open, close) - Math.random() * 2.2;
      price = close;
      return { open, close, high, low };
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const needed = Math.ceil(w / W) + 4;
      while (data.length < needed) data.push(next());
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const visible = data.slice(-Math.ceil(w / W) - 2);
      let min = Infinity, max = -Infinity;
      visible.forEach((c) => { min = Math.min(min, c.low); max = Math.max(max, c.high); });
      const pad = (max - min) * 0.25 || 1;
      const y = (v) => h * 0.12 + (1 - (v - (min - pad)) / (max - min + pad * 2)) * h * 0.8;

      // ligne de tendance dorée
      ctx.beginPath();
      visible.forEach((c, i) => {
        const x = i * W - offset;
        i ? ctx.lineTo(x, y(c.close)) : ctx.moveTo(x, y(c.close));
      });
      ctx.strokeStyle = 'rgba(245,184,28,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      visible.forEach((c, i) => {
        const x = i * W - offset;
        const up = c.close >= c.open;
        const color = up ? 'rgba(38,214,160,0.55)' : 'rgba(239,68,96,0.5)';
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 4, y(c.high));
        ctx.lineTo(x + 4, y(c.low));
        ctx.stroke();
        const top = y(Math.max(c.open, c.close));
        ctx.fillRect(x, top, 8, Math.max(2, y(Math.min(c.open, c.close)) - top));
      });
    };
    const loop = () => {
      offset += 0.35;
      if (offset >= W) { offset -= W; data.push(next()); if (data.length > 400) data.shift(); }
      draw();
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion) return;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { running = true; loop(); }
      else if (!entry.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  }

  /* ---------- 7. AOS ---------- */
  if (window.AOS) {
    AOS.init({ duration: 900, easing: 'ease-out-cubic', once: true, offset: 80, disable: reduceMotion });
  }

  /* ---------- 8. GSAP ---------- */
  if (!window.gsap) { root.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const header = document.querySelector('.header');
  const waFloat = document.querySelector('.wa-float');

  // Header compact + bouton WhatsApp flottant
  ScrollTrigger.create({
    start: 60,
    onToggle: (self) => header.classList.toggle('is-scrolled', self.isActive),
  });
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'bottom 60%',
    onToggle: (self) => waFloat.classList.toggle('is-visible', self.isActive),
  });

  // Lien actif dans la navigation selon la section visible
  document.querySelectorAll('.nav__link').forEach((link) => {
    const section = document.querySelector(link.getAttribute('href'));
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: (self) => {
        if (!self.isActive) return;
        document.querySelectorAll('.nav__link').forEach((l) => l.classList.remove('is-active'));
        link.classList.add('is-active');
      },
    });
  });

  // Barre de progression de lecture
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  const mm = gsap.matchMedia();

  /* ---- Version sans animation (prefers-reduced-motion) ---- */
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('[data-hero], [data-hero-title], [data-hero-visual]', { opacity: 1 });
    document.querySelectorAll('[data-count]').forEach((el) => (el.textContent = fmt(+el.dataset.count)));
  });

  /* ---- Version animée ---- */
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // --- Intro du hero (après chargement des polices pour un découpage correct)
    const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
    fontsReady.then(() => {
      const split = SplitText.create('[data-hero-title]', { type: 'words', mask: 'words' });
      gsap.set('[data-hero-title]', { opacity: 1 });

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.header', { yPercent: -100, opacity: 0, duration: 0.9 })
        .fromTo('.hero .eyebrow', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
        .from(split.words, { yPercent: 110, duration: 1, stagger: 0.06 }, '-=0.4')
        .fromTo('[data-hero-visual]', { opacity: 0, scale: 0.92, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1.3 }, '-=0.9')
        .fromTo('.hero__lead, .hero__actions, .stats', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, '-=1')
        .fromTo('.arrow-path',
          { strokeDasharray: (i, el) => el.getTotalLength(), strokeDashoffset: (i, el) => el.getTotalLength() },
          { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, '-=0.8')
        .from('.arrow-head', { opacity: 0, scale: 0.4, transformOrigin: '90% 10%', duration: 0.5, ease: 'back.out(3)' }, '-=0.35')
        .from('.float-badge', { opacity: 0, scale: 0.6, duration: 0.6, stagger: 0.15, ease: 'back.out(2)' }, '-=0.6')
        .add(() => counters(), '-=1.4');

      // badges flottants en continu
      gsap.to('.float-badge--a', { y: -12, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2.5 });
      gsap.to('.float-badge--b', { y: 12, duration: 2.8, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2.5 });
      gsap.to('.hero__ring', { rotate: 360, duration: 60, ease: 'none', repeat: -1 });
    });

    // --- Parallaxe du hero au scroll
    gsap.to('.hero__photo', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__content', { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });
    gsap.to('.hero__glow', { scale: 1.3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // --- Ticker infini
    const track = document.querySelector('.ticker__track');
    track.innerHTML += track.innerHTML;
    const ticker = gsap.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: '.ticker',
      onUpdate: (self) => gsap.to(ticker, { timeScale: self.direction === 1 ? 1 : -1, duration: 0.4, overwrite: true }),
    });

    // --- Témoignages : défilement horizontal infini (2 rangées en sens inverse)
    document.querySelectorAll('.marquee__row').forEach((row) => {
      const track = row.querySelector('.marquee__track');
      // on duplique les cartes pour que la boucle soit continue
      [...track.children].forEach((card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        addSpot(clone);
        track.appendChild(clone);
      });
      row.classList.add('is-animated');

      const toLeft = row.dataset.direction !== 'right';
      const loop = gsap.fromTo(track,
        { xPercent: toLeft ? 0 : -50 },
        { xPercent: toLeft ? -50 : 0, duration: 55, ease: 'none', repeat: -1 });

      // ralentit jusqu'à l'arrêt au survol pour laisser lire
      row.addEventListener('pointerenter', () => gsap.to(loop, { timeScale: 0, duration: 0.8, ease: 'power2.out' }));
      row.addEventListener('pointerleave', () => gsap.to(loop, { timeScale: 1, duration: 0.8, ease: 'power2.in' }));

      // accélère brièvement selon la vitesse de scroll, puis revient à la normale
      ScrollTrigger.create({
        trigger: row,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          if (row.matches(':hover')) return;
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 4);
          gsap.to(loop, { timeScale: boost, duration: 0.2, overwrite: true });
          gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
        },
      });
    });

    // --- Cartes (services, piliers) : apparition en cascade
    document.querySelectorAll('[data-batch]').forEach((group) => {
      const items = group.children;
      gsap.set(items, { opacity: 0, y: 60 });
      ScrollTrigger.batch(items, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'transform' }),
      });
    });

    // --- Courbes des cartes qui se dessinent
    gsap.utils.toArray('.spark path').forEach((path) => {
      const len = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
        strokeDashoffset: 0, duration: 1.8, ease: 'power2.out',
        scrollTrigger: { trigger: path.closest('.card'), start: 'top 80%' },
      });
    });

    // --- Pièce d'échecs : rotation légère au scroll
    gsap.fromTo('.why__chess', { rotate: -12, yPercent: -40 }, {
      rotate: 12, yPercent: -60, ease: 'none',
      scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true },
    });

    // --- Barres de croissance (tarifs)
    const growth = gsap.timeline({ scrollTrigger: { trigger: '.growth', start: 'top 85%' } });
    const gLine = document.querySelector('.growth__line');
    const gLen = gLine.getTotalLength();
    growth
      .from('.growth i', { scaleY: 0, duration: 0.9, stagger: 0.12, ease: 'back.out(1.6)' })
      .fromTo(gLine, { strokeDasharray: gLen, strokeDashoffset: gLen }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, '-=0.6');

    // --- Prix qui défilent
    document.querySelectorAll('[data-price]').forEach((el) => {
      const target = +el.dataset.price;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%' },
        onUpdate: () => (el.textContent = Math.round(obj.v)),
      });
    });

    // --- CTA final : photo en parallaxe
    gsap.fromTo('.cta__photo', { yPercent: 20 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // --- Boutons magnétiques (souris uniquement)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('.magnetic').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.25);
          yTo((e.clientY - r.top - r.height / 2) * 0.35);
        });
        btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
      });
    }
  });

  // Compteurs animés (+5 ans, +10 000 traders)
  function counters() {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const obj = { v: 0 };
      gsap.to(obj, { v: +el.dataset.count, duration: 2, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(Math.round(obj.v))) });
    });
  }
  function fmt(n) { return n.toLocaleString('fr-FR').replace(/ /g, ' '); }

  // Recalcule les positions une fois toutes les images chargées
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
    if (window.AOS) AOS.refresh();
  });
})();
