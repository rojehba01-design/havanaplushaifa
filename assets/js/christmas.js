/* ============================================================
   Havana Plus, Christmas dress (2026-12)
   Runs only from 1 December to 7 January, then the site is back
   to normal by itself. Preview any day with ?xmas=1, hide with ?xmas=0.
   Adds: soft snow over the hero, a string of lights under the
   header, a Santa hat on the round logo, and a greeting line
   above the hours / address / phone.
   To remove for good: delete the christmas.css / christmas.js tags.
   ============================================================ */
(() => {
  const q = new URLSearchParams(location.search).get('xmas');
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  const season = m === 11 || (m === 0 && day <= 7);
  if (q === '0' || (!season && q !== '1')) return;

  const root = document.documentElement;
  root.classList.add('xmas');
  const lang = (root.lang || 'he').slice(0, 2);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GREET = {
    he: 'חג מולד שמח ושנה אזרחית טובה',
    ar: 'ميلاد مجيد وكل عام وأنتم بخير',
    en: 'Merry Christmas and a happy new year',
    ru: 'С Рождеством и Новым годом'
  };
  const FROM = {
    he: 'מהמושבה הגרמנית, באהבה',
    ar: 'من الحي الألماني، بكل محبة',
    en: 'With love from the German Colony',
    ru: 'С любовью из Немецкой колонии'
  };

  const ready = fn => (document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', fn) : fn());

  ready(() => {
    /* Santa hat on the header logo and on the round sign by the map */
    const hatOn = el => el && !el.querySelector('.xmas-hat') && el.insertAdjacentHTML('beforeend',
        '<svg class="xmas-hat" viewBox="0 0 64 52" aria-hidden="true">' +
        '<path d="M8 40C10 22 22 6 40 6c10 0 16 8 18 16-6-4-12-4-15 2-3 6-2 12 0 16z" fill="#B3202A"/>' +
        '<path d="M40 6c10 0 16 8 18 16-4-3-8-4-11-2C45 12 42 8 40 6z" fill="#8C1820"/>' +
        '<rect x="2" y="36" width="48" height="12" rx="6" fill="#FBF7EE"/>' +
        '<circle cx="57" cy="25" r="6" fill="#FBF7EE"/></svg>');
    hatOn(document.querySelector('.site-head .head-logo'));
    document.querySelectorAll('.sign-disc').forEach(hatOn);

    /* string of lights under the header and along the top of the footer */
    const lights = (box, extra) => {
      if (!box || box.querySelector(':scope > .xmas-lights')) return;
      const row = document.createElement('div');
      row.className = 'xmas-lights' + (extra ? ' ' + extra : '');
      row.setAttribute('aria-hidden', 'true');
      const colours = ['r', 'g', 'y', 'g'];
      const n = Math.max(14, Math.round(innerWidth / 46));
      let html = '';
      for (let i = 0; i < n; i++) {
        html += `<i class="b-${colours[i % 4]}" style="--d:${((i * 0.37) % 2.4).toFixed(2)}s"></i>`;
      }
      row.innerHTML = html;
      box.appendChild(row);
    };
    lights(document.querySelector('.site-head'));
    lights(document.querySelector('.site-foot'), 'is-foot');

    /* holly in the corners of the home "what to taste" card */
    const card = document.querySelector('.picks-card');
    if (card && !card.querySelector('.xmas-holly')) {
      card.insertAdjacentHTML('afterbegin',
        '<span class="xmas-holly is-start" aria-hidden="true"></span><span class="xmas-holly is-end" aria-hidden="true"></span>');
    }

    /* menu pages: the greeting in gold above the search */
    const note = document.querySelector('.menu-note-line');
    if (note && !document.querySelector('.xmas-menu-greet')) {
      const g = document.createElement('p');
      g.className = 'shell xmas-menu-greet';
      g.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6l-6.2 4.1 2-7.2L2 8.9l7.4-.3z"/></svg>' +
        `<span>${GREET[lang] || GREET.he}</span>`;
      note.parentNode.insertBefore(g, note.nextSibling);
    }

    /* greeting above the hours line (home pages only) */
    const info = document.querySelector('.hero .hero-info');
    if (info && !document.querySelector('.xmas-greet')) {
      const p = document.createElement('div');
      p.className = 'xmas-greet';
      p.innerHTML =
        '<svg class="xmas-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6l-6.2 4.1 2-7.2L2 8.9l7.4-.3z"/></svg>' +
        `<p class="xmas-greet-main">${GREET[lang] || GREET.he}</p>` +
        `<p class="xmas-greet-from">${FROM[lang] || FROM.he}</p>`;
      info.parentNode.insertBefore(p, info);
    }

    /* the Christmas film in the hero instead of the usual one */
    const vid = document.querySelector('.hero-video');
    if (vid && !vid.dataset.xmas) {
      vid.dataset.xmas = '1';
      vid.poster = 'assets/img/hero-xmas-poster.jpg';
      const media = document.querySelector('.hero-media');
      if (media) media.style.backgroundImage = "url('assets/img/hero-xmas-poster.jpg')";
      const srcs = vid.querySelectorAll('source');
      if (srcs[0]) srcs[0].src = 'assets/video/hero-xmas-720-vp9.mp4';
      if (srcs[1]) srcs[1].src = 'assets/video/hero-xmas-720.mp4';
      vid.load();
      const p = vid.play();
      if (p && p.catch) p.catch(() => {});
    }

    /* snow over the hero, and a few flakes in the dark menu bar */
    if (still) return;
    snow(document.querySelector('.hero'), 9000, 110);
    snow(document.querySelector('.site-head.menu-bar'), 2600, 26, 'is-bar');
  });

  function snow(hero, per, max, extra) {
    if (!hero) return;
    const cv = document.createElement('canvas');
    cv.className = 'xmas-snow' + (extra ? ' ' + extra : '');
    cv.setAttribute('aria-hidden', 'true');
    hero.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, flakes = [], on = true, raf = 0;
    const dpr = Math.min(devicePixelRatio || 1, 2);

    const make = () => {
      const r = Math.random();
      return {
        x: Math.random() * W, y: Math.random() * H,
        s: (extra ? 0.6 + r * 1.3 : 0.8 + r * 2.4),                       /* size */
        v: (extra ? 0.12 + r * 0.25 : 0.25 + r * 0.7),                      /* fall speed */
        w: Math.random() * Math.PI * 2,         /* sway phase */
        a: 0.45 + Math.random() * 0.5,
        gold: Math.random() < 0.18
      };
    };
    const size = () => {
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = Math.round(Math.min(max, W * H / per));
      while (flakes.length < want) flakes.push(make());
      flakes.length = want;
    };
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.v; f.w += 0.012;
        f.x += Math.sin(f.w) * 0.35;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        ctx.globalAlpha = f.a;
        ctx.fillStyle = f.gold ? '#E9D9A6' : '#FFFFFF';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2); ctx.fill();
      }
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    size();
    addEventListener('resize', size, { passive: true });
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !document.hidden;
      if (on && !raf) raf = requestAnimationFrame(tick);
    }).observe(hero);
    document.addEventListener('visibilitychange', () => {
      on = !document.hidden;
      if (on && !raf) raf = requestAnimationFrame(tick);
    });
  }
})();
