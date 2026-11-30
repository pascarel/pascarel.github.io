/* Client cabinet — PROTOTYPE ONLY.
   Codul demo și OTP-ul sunt verificate în browser doar pentru demonstrație.
   În WordPress: verificarea se face pe server (cod aleator + telefon din contract → OTP pe WhatsApp/Telegram,
   rate-limit, sesiune cu cookie HttpOnly), iar pozele/documentele sunt servite doar după autentificare. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const DEMO_CODE = 'RVG-7K4M-92QX', DEMO_OTP = '123456', KEY = 'rvg_cab_demo';
  const login = $('#cab-login'), dash = $('#cab-dash');
  const stepCode = $('#step-code'), stepOtp = $('#step-otp');
  const code = $('#f-code'), phone = $('#f-phone'), otpBox = $('#otp'), otp = $$('input', otpBox);

  const store = {
    get() { try { const v = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY)); return v && v.exp > Date.now() ? v : null; } catch { return null; } },
    set(remember) {
      const v = JSON.stringify({ exp: Date.now() + (remember ? 30 : 1) * 864e5 });
      try { (remember ? localStorage : sessionStorage).setItem(KEY, v); } catch {}
    },
    clear() { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch {} },
  };

  const showErr = (el, msg) => { el.textContent = msg; el.hidden = !msg; };

  // Code mask: RVG-XXXX-XXXX
  code.addEventListener('input', () => {
    let v = code.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.startsWith('RVG')) v = v.slice(3);
    v = v.slice(0, 8);
    code.value = v ? 'RVG-' + v.slice(0, 4) + (v.length > 4 ? '-' + v.slice(4) : '') : '';
  });
  phone.addEventListener('input', () => { phone.value = phone.value.replace(/[^\d ]/g, '').slice(0, 11); });
  $('[data-fill]').addEventListener('click', () => { code.value = DEMO_CODE; if (!phone.value) phone.value = '68 266 226'; });

  stepCode.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#err-code');
    if (!/^RVG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code.value)) return showErr(err, 'Codul are formatul RVG-XXXX-XXXX.');
    if (phone.value.replace(/\D/g, '').length < 8) return showErr(err, 'Introdu numărul de telefon din contract.');
    if (code.value !== DEMO_CODE) return showErr(err, 'Nu am găsit un proiect cu acest cod și telefon.');
    showErr(err, '');
    const d = phone.value.replace(/\D/g, '');
    $('#otp-phone').textContent = '+373 ' + d.slice(0, 2) + ' ••• ' + d.slice(-3);
    stepCode.hidden = true; stepOtp.hidden = false;
    otp.forEach(i => (i.value = '')); otp[0].focus();
    startResend();
  });

  $('[data-back]').addEventListener('click', () => { stepOtp.hidden = true; stepCode.hidden = false; code.focus(); });

  // OTP inputs: auto-advance, backspace, paste
  otp.forEach((inp, k) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D/g, '').slice(-1);
      if (inp.value && otp[k + 1]) otp[k + 1].focus();
      if (otp.every(i => i.value)) stepOtp.requestSubmit();
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && otp[k - 1]) otp[k - 1].focus(); });
    inp.addEventListener('paste', e => {
      const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
      if (!t) return; e.preventDefault();
      t.split('').forEach((c, j) => { if (otp[j]) otp[j].value = c; });
      (otp[t.length] || otp[5]).focus();
      if (t.length === 6) stepOtp.requestSubmit();
    });
  });
  $('[data-otp]').addEventListener('click', () => { DEMO_OTP.split('').forEach((c, j) => (otp[j].value = c)); stepOtp.requestSubmit(); });

  let timer;
  const startResend = () => {
    const b = $('[data-resend]'), t = $('#resend-t'); let s = 30;
    b.disabled = true; clearInterval(timer);
    const tick = () => { t.textContent = s > 0 ? `(${s}s)` : ''; if (s-- <= 0) { clearInterval(timer); b.disabled = false; } };
    tick(); timer = setInterval(tick, 1000);
  };
  $('[data-resend]').addEventListener('click', startResend);

  stepOtp.addEventListener('submit', e => {
    e.preventDefault();
    const v = otp.map(i => i.value).join(''), err = $('#err-otp');
    if (v !== DEMO_OTP) {
      showErr(err, 'Cod incorect. Verifică mesajul și încearcă din nou.');
      otpBox.classList.remove('is-error'); void otpBox.offsetWidth; otpBox.classList.add('is-error');
      otp.forEach(i => (i.value = '')); otp[0].focus();
      return;
    }
    showErr(err, '');
    store.set($('#f-remember').checked);
    openDash();
  });

  // Dashboard
  const countUp = el => {
    const to = +el.dataset.count, t0 = performance.now(), dur = 1500;
    const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / dur)); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  function openDash() {
    login.hidden = true; dash.hidden = false;
    scrollTo({ top: 0 });
    requestAnimationFrame(() => requestAnimationFrame(() => dash.classList.add('is-ready')));
    $$('[data-count]', dash).forEach(countUp);
  }
  $('[data-logout]').addEventListener('click', () => {
    store.clear(); dash.hidden = true; dash.classList.remove('is-ready'); login.hidden = false;
    stepOtp.hidden = true; stepCode.hidden = false; code.value = ''; scrollTo({ top: 0 });
  });

  // Demo: documents are not real files
  $$('[data-demo]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const t = $('#toast'); if (!t) return;
    t.textContent = 'Demo: în versiunea finală documentul se descarcă securizat.';
    t.classList.add('is-show'); setTimeout(() => t.classList.remove('is-show'), 3000);
  }));

  // Lightbox for site photos
  const lb = $('#lb');
  const closeLb = () => { lb.hidden = true; document.documentElement.classList.remove('vmodal-open'); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]'); if (!b) return;
    $('img', lb).src = b.dataset.lb; $('figcaption', lb).textContent = b.dataset.cap || '';
    lb.hidden = false; document.documentElement.classList.add('vmodal-open');
  });
  $('[data-lbclose]', lb).addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  if (store.get()) openDash();
})();
