(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  if (!root.classList.contains('wait')) return; // fără animații: pagina e deja completă
  const OUT = 'cubic-bezier(.16,1,.3,1)', BACK = 'cubic-bezier(.34,1.56,.64,1)';

  /* ---------- Titlul: fiecare cuvânt se poartă cum îl cheamă, apoi "I fix it." le repară ---------- */
  function hero() {
    root.classList.remove('wait');
    const D = 2100, fixAt = .66; // momentul reparației, din D
    const run = (el, frames) => el.animate(frames, { duration: D, fill: 'backwards' });
    $$('h1 .w').forEach((el, i) => {
      const o = .03 * i, k = el.classList;
      if (k.contains('fix')) return run(el, [
        { opacity: 0, transform: 'translateY(-.5em) scale(1.7)', offset: 0 },
        { opacity: 0, transform: 'translateY(-.5em) scale(1.7)', offset: fixAt - .1, easing: 'cubic-bezier(.6,0,.9,.4)' },
        { opacity: 1, transform: 'scale(.96)', offset: fixAt, easing: BACK },
        { opacity: 1, transform: 'none', offset: .82 }, { opacity: 1, transform: 'none', offset: 1 }]);
      if (k.contains('slow')) return run(el, [
        { opacity: 0, transform: 'translateX(-.5em)', offset: 0 },
        { opacity: 1, transform: 'translateX(-.3em)', offset: .08, easing: 'steps(4)' },
        { opacity: 1, transform: 'translateX(-.12em)', offset: fixAt, easing: BACK },
        { opacity: 1, transform: 'none', offset: .85 }, { opacity: 1, transform: 'none', offset: 1 }]);
      if (k.contains('broken')) { el.style.transformOrigin = '4% 90%'; return run(el, [
        { opacity: 0, transform: 'translateY(.4em)', offset: 0 },
        { opacity: 1, transform: 'none', offset: .2, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: 'rotate(11deg)', offset: .34, easing: 'ease-out' }, { transform: 'rotate(6deg)', offset: .42, easing: 'ease-in-out' },
        { transform: 'rotate(8deg)', offset: .5 }, { transform: 'rotate(8deg)', offset: fixAt, easing: BACK },
        { opacity: 1, transform: 'none', offset: .88 }, { opacity: 1, transform: 'none', offset: 1 }]); }
      if (k.contains('stuck')) return run(el, [
        { opacity: 0, transform: 'translateY(.6em)', offset: 0 }, { opacity: 1, transform: 'translateY(.22em)', offset: .22 },
        { transform: 'translateY(.14em)', offset: .3 }, { transform: 'translateY(.22em)', offset: .34 },
        { transform: 'translateY(.12em)', offset: .44 }, { transform: 'translateY(.22em)', offset: .48 },
        { opacity: 1, transform: 'translateY(.22em)', offset: fixAt, easing: BACK },
        { opacity: 1, transform: 'none', offset: .85 }, { opacity: 1, transform: 'none', offset: 1 }]);
      run(el, [{ opacity: 0, transform: 'translateY(.4em)', offset: 0 }, { opacity: 0, transform: 'translateY(.4em)', offset: o, easing: OUT },
        { opacity: 1, transform: 'none', offset: o + .28 }, { opacity: 1, transform: 'none', offset: 1 }]);
    });
  }

  /* ---------- Intro: fulgerul lovește, numele iese din el, pagina se crapă ---------- */
  const intro = $('#intro');
  function play() {
    const q = s => intro.querySelector(s), all = [], bolt = q('.ib');
    const a = (el, frames, delay, duration, easing = 'linear') => { const x = el.animate(frames, { delay, duration, easing, fill: 'both' }); all.push(x); return x; };
    const navLogo = $('.home .logo'), to = navLogo.querySelector('.lb').getBoundingClientRect(), from = bolt.querySelector('path').getBoundingClientRect();
    const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2, sc = to.height / from.height;
    const big = innerHeight * 1.12 / from.height, T = 1650;

    a(bolt, [{ clipPath: 'inset(0 -20% 100% -20%)' }, { clipPath: 'inset(0 -20% 0% -20%)' }], 150, 170, 'cubic-bezier(.5,0,1,.6)');
    a(q('.flash'), [{ opacity: 0 }, { opacity: .55, offset: .15 }, { opacity: 0 }], 290, 620, 'ease-out');
    a(bolt, [
      { transform: `scale(${big})`, offset: 0 }, { transform: `scale(${big})`, offset: .2, easing: 'cubic-bezier(.7,0,.2,1)' },
      { transform: 'scale(.9)', offset: .42, easing: BACK }, { transform: 'scale(1)', offset: .52 },
      { transform: 'scale(1)', offset: T / 2320, easing: 'cubic-bezier(.65,0,.2,1)' },
      { transform: `translate(${dx}px,${dy}px) scale(${sc})`, offset: 1 }], 0, 2320);
    a(q('.iwa svg'), [{ transform: 'translateX(101%)' }, { transform: 'none' }], 860, 560, OUT);
    a(q('.iwc svg'), [{ transform: 'translateX(-101%)' }, { transform: 'none' }], 860, 560, OUT);
    a(q('.cover'), [{ opacity: 1 }, { opacity: 0 }], T, 1, 'steps(1,start)');
    const gap = 'cubic-bezier(.7,0,.25,1)';
    [['.hl', -62], ['.iwa', -62], ['.hr', 62], ['.iwc', 62]].forEach(([s, v]) => a(q(s), [{ transform: 'none' }, { transform: `translateX(${v}vw)` }], T, 820, gap));
    navLogo.querySelectorAll('.lw').forEach(w => a(w, [{ opacity: 0 }, { opacity: 1 }], 2250, 260));
    a(navLogo.querySelector('.lb'), [{ opacity: 0 }, { opacity: 0 }], 0, 2320).finished.then(x => x.cancel()).catch(() => {});

    let started = false, done = false;
    const startHero = () => { if (!started) { started = true; hero(); } };
    const h = setTimeout(startHero, T + 330);
    const end = () => { if (done) return; done = true; clearTimeout(h); startHero(); root.classList.remove('intro'); all.forEach(x => x.cancel()); off(); try { sessionStorage.setItem('intro', '1'); } catch (e) {} };
    const skip = () => { startHero(); all.forEach(x => { x.playbackRate = 5; }); };
    const ev = ['pointerdown', 'keydown', 'wheel', 'touchmove'], off = () => ev.forEach(n => removeEventListener(n, skip));
    ev.forEach(n => addEventListener(n, skip, { passive: true }));
    Promise.all(all.map(x => x.finished)).then(end, end);
    setTimeout(end, 3600);
  }

  /* ---------- Apariții la scroll ---------- */
  let items = [];
  const prepare = () => {
    items = $$('.shot,.info,.prices li,.track,.foot').filter(el => el.getBoundingClientRect().top > innerHeight * .85);
    items.forEach(el => el.classList.add('pre'));
  };
  let tick = false;
  // pornesc abia când elementul a urcat bine în ecran (partea de sus la 65% din înălțime)
  const check = () => { tick = false; items = items.filter(el => {
    if (el.getBoundingClientRect().top > innerHeight * .65 && scrollY + innerHeight < root.scrollHeight - 4) return true;
    el.classList.add('go'); el.classList.remove('pre'); return false; }); };
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(check); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);

  $('.replay').addEventListener('click', () => { if (root.classList.contains('intro')) return; scrollTo({ top: 0, behavior: 'instant' }); root.classList.add('intro', 'wait'); play(); });

  // Fonturile pot muta pagina: așteptăm puțin, dar nu blocăm intro-ul.
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 500))]).then(() => { prepare(); root.classList.contains('intro') ? play() : hero(); });
})();
