(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;


  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Count-up numbers
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count;
      countIO.unobserve(el);
      if (reduce) return;
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));

  // Progress bar + parallax
  const bar = document.querySelector('.progress');
  const nav = document.querySelector('.nav');
  const heroImg = document.querySelector('.hero-media img');
  const para = document.querySelectorAll('.split-img img');
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight)})`;
    nav.classList.toggle('solid', h.scrollTop > innerHeight * 0.8);
    if (!reduce) {
      const y = h.scrollTop;
      if (y < innerHeight * 1.2 && heroImg) heroImg.style.translate = `0 ${y * 0.25}px`;
      para.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = `translateY(${-10 + p * -10}%)`;
      });
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // Drag-to-scroll gallery
  document.querySelectorAll('[data-drag]').forEach((g) => {
    let down = false, sx = 0, sl = 0, moved = false;
    g.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = g.scrollLeft; g.classList.add('dragging');
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      g.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => { down = false; g.classList.remove('dragging'); });
    g.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); return; }
      const img = e.target.closest('.g-item')?.querySelector('img');
      if (img) openLB(img);
    });
  });

  // Lightbox
  const lb = document.querySelector('.lightbox');
  const lbImg = lb.querySelector('img');
  function openLB(img) { lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; lb.querySelector('button').focus(); }
  const closeLB = () => { lb.hidden = true; };
  lb.addEventListener('click', (e) => { if (e.target !== lbImg) closeLB(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLB(); });
  document.querySelectorAll('.pw-grid img, .photo-pair img, .about-img img').forEach((img) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openLB(img));
  });

  // Roles hover image follows cursor
  const ci = document.querySelector('.cursor-img');
  const ciImg = ci.querySelector('img');
  if (matchMedia('(hover: hover)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => {
      cx += (x - cx) * 0.15; cy += (y - cy) * 0.15;
      ci.style.left = cx + 'px'; ci.style.top = cy + 'px';
      raf = requestAnimationFrame(loop);
    };
    document.querySelectorAll('.role-list li').forEach((li) => {
      li.addEventListener('mouseenter', (e) => {
        ciImg.src = li.dataset.img; ci.classList.add('on');
        if (!raf) { cx = x = e.clientX; cy = y = e.clientY; loop(); }
      });
      li.addEventListener('mouseleave', () => ci.classList.remove('on'));
    });
    addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; });
  }
})();
