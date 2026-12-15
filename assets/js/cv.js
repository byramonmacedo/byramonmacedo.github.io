/* Ramon Macedo · currículo — navegação, índice e animações */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- aviso rápido ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ---------- navegação ---------- */
  const nav = $('#nav'), navWrap = $('#navWrap'), ind = $('#navInd');
  const navLinks = $$('#nav > a:not(.brand)');
  const here = $('#nav > a.on');
  function moveInd(a) {
    if (!a || !a.offsetWidth) return;
    navLinks.forEach(l => l.classList.toggle('on', l === a));
    ind.style.left = a.offsetLeft + 'px';
    ind.style.width = a.offsetWidth + 'px';
    ind.classList.add('ready');
  }
  navLinks.forEach(a => {
    a.addEventListener('focus', () => moveInd(a));
    a.addEventListener('click', () => moveInd(a));
    if (FINE) a.addEventListener('mouseenter', () => moveInd(a));
  });
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) moveInd(here); });
  if (FINE) nav.addEventListener('mouseleave', () => moveInd(here));
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open;
  }
  burger.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#navWrap')) setMenu(false); });

  /* ---------- revelar ao rolar ---------- */
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.rv').forEach(el => revealIO.observe(el));

  /* ---------- índice lateral, linha do tempo e menu ---------- */
  const tocLinks = $$('#cvToc ol a');
  const secs = tocLinks.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  const tocBar = $('#cvToc .toc-bar');
  const cvMain = $('.cv-main');
  const xp = $('#xp');
  const xpItems = $$('.xp-it', xp);
  let lastY = scrollY, navHidden = false, ticking = false, curSec = -1;

  function update() {
    ticking = false;
    const y = scrollY, h = innerHeight;

    // menu some ao descer e volta ao subir
    const hide = menu.hidden && y > 320 && y > lastY + 2;
    const show = y < lastY - 2 || y <= 320;
    if (hide && !navHidden) { navWrap.classList.add('hide'); navHidden = true; }
    else if (show && navHidden) { navWrap.classList.remove('hide'); navHidden = false; }
    lastY = y;

    // seção atual no índice
    const probe = h * .32;
    let k = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= probe) k = i; });
    if (k !== curSec) {
      curSec = k;
      tocLinks.forEach((a, i) => {
        a.classList.toggle('on', i === k);
        if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    // progresso de leitura
    const r = cvMain.getBoundingClientRect();
    tocBar.style.setProperty('--tp', clamp((probe - r.top) / Math.max(1, r.height - h * .5), 0, 1).toFixed(4));

    // linha da experiência anterior
    const xr = xp.getBoundingClientRect();
    const line = h * .62;
    xp.style.setProperty('--tp', clamp((line - xr.top - 24) / Math.max(1, xr.height - 48), 0, 1).toFixed(4));
    xpItems.forEach(it => it.classList.toggle('on', it.getBoundingClientRect().top + 32 <= line));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { moveInd(here); onScroll(); }, { passive: true });

  /* ---------- copiar e-mail ---------- */
  const copyBtn = $('#copyMail'), mail = 'ramon.macedo.1999@gmail.com';
  copyBtn.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(mail); ok = true; } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = mail; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
      ta.remove();
    }
    const label = $('span', copyBtn);
    if (ok) {
      copyBtn.classList.add('ok'); label.textContent = 'Copiado';
      toast('E-mail copiado: ' + mail);
    } else {
      const rg = document.createRange(); rg.selectNodeContents($('#mailAddr'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg);
      label.textContent = 'Selecionado';
      toast('Use Ctrl+C para copiar o e-mail');
    }
    setTimeout(() => { copyBtn.classList.remove('ok'); label.textContent = 'Copiar'; }, 2200);
  });

  /* ---------- download do PDF ---------- */
  $$('a[download]').forEach(a => a.addEventListener('click', () => toast('Baixando o currículo em PDF')));

  const start = () => { moveInd(here); update(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  if (RM) $$('.rv').forEach(el => el.classList.add('in'));
})();
