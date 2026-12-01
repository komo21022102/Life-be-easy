(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 標題逐字進場 */
  document.querySelectorAll('.intro__name span').forEach((el, i) => el.style.setProperty('--i', i));

  /* 捲動進場（同一群組內依序延遲） */
  const reveals = document.querySelectorAll('.reveal');
  const groups = new Map();
  reveals.forEach((el) => {
    const parent = el.parentElement;
    const idx = groups.get(parent) || 0;
    el.style.setProperty('--d', `${Math.min(idx, 4) * 0.1}s`);
    groups.set(parent, idx + 1);
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* 導覽列陰影、回到頁首按鈕 */
  const nav = document.querySelector('.nav');
  const toTop = document.querySelector('.to-top');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 480);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* 目前區塊對應導覽高亮 */
  const links = [...document.querySelectorAll('.nav__link')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const i = sections.indexOf(entry.target);
        links.forEach((a, j) => a.classList.toggle('is-active', i === j));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => s && spy.observe(s));
  }

  /* FAQ 平滑展開 / 收合 */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const summary = item.querySelector('summary');
    const body = item.querySelector('.faq-item__body');
    let anim = null;
    summary.addEventListener('click', (e) => {
      if (reduceMotion || !body.animate) return;
      e.preventDefault();
      if (anim) anim.cancel();
      if (item.open) {
        const h = body.offsetHeight;
        anim = body.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'ease' });
        item.classList.add('is-closing');
        anim.onfinish = () => { item.open = false; item.classList.remove('is-closing'); anim = null; };
      } else {
        item.open = true;
        const h = body.offsetHeight;
        anim = body.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,.61,.36,1)' });
        anim.onfinish = () => { anim = null; };
      }
    });
  });

  /* 圖解地圖彈跳視窗 */
  const modal = document.getElementById('guide');
  const panel = modal.querySelector('.modal__panel');
  let lastFocus = null;

  const openGuide = () => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    void modal.offsetWidth; // 強制重排，讓進場動畫一定會播放
    modal.classList.add('is-open');
    modal.querySelector('.modal__close').focus({ preventScroll: true });
  };
  const closeGuide = () => {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    const done = () => {
      modal.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    if (reduceMotion) done(); else setTimeout(done, 350);
  };

  document.querySelectorAll('[data-open-guide]').forEach((b) => b.addEventListener('click', openGuide));
  modal.querySelectorAll('[data-close-guide]').forEach((b) => b.addEventListener('click', closeGuide));
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeGuide();
    if (e.key === 'Tab') {
      const focusables = [...panel.querySelectorAll('button, a[href]')];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
