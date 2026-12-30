/* Telas em 3D presas à rolagem (Hub de Suporte e Paideia).
   Regras para não travar: por quadro só mudam transform e opacity; medidas ficam guardadas e só são
   refeitas quando a largura muda; as imagens são decodificadas antes de a seção chegar; nada roda fora da tela. */
(() => {
  'use strict';
  const RM = document.documentElement.classList.contains('calmo');
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const ss = t => t * t * t * (t * (t * 6 - 15) + 10);          // começa e termina sem tranco
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const flow = u => u - Math.sin(u * 2 * Math.PI) * .13;        // desacelera em cada tela, mas nunca para
  const ABRE = .1, FECHA = [.9, .972];
  // onde cada tela flutua antes de se juntar (fração do palco, profundidade, giros)
  const SOLTAS = [[-.42, -.3, -260, 14, -7], [.41, -.34, -420, -18, 6], [-.45, .33, -120, 20, 5], [.43, .27, -200, -16, -6], [-.15, -.56, -700, 8, 4], [.2, .52, -520, -10, -4], [-.02, .7, -900, 4, 7], [-.3, .66, -760, 12, -5], [.24, -.6, -860, -8, 5], [-.47, .04, -640, 16, -4], [.47, -.03, -780, -14, 4], [.05, -.72, -980, 6, -6]];

  const decks = [...document.querySelectorAll('[data-deck]')].map(sec => {
    const q = s => sec.querySelector(s), qa = s => [...sec.querySelectorAll(s)];
    const arco = sec.dataset.deck === 'arco', cards = qa('.h3-card'), N = cards.length;
    const o = { sec, cards, N, on: false, target: 0, cur: 0, cap: null, px: 0, py: 0, sx: 0, sy: 0 };
    const stage = q('.h3-stage'), scene = q('.h3-scene'), head = q('.h3-head'), foot = q('.h3-foot'), cap = q('.h3-cap'), pin = q('.h3-pin');
    const steps = qa('.h3-steps li'), bars = steps.map(li => li.querySelector('.bar i')), labs = cards.map(c => c.querySelector('.h3-lab'));
    const wallCap = [cap.dataset.fim, (FINE ? 'Clique' : 'Toque') + ' em uma tela para ampliar.'];
    // controles para o dedo (aparecem só na tela estreita)
    const ctl = document.createElement('div'); ctl.className = 'h3-ctl';
    ctl.innerHTML = '<button type="button" class="h3-ant" aria-label="Tela anterior"><svg aria-hidden="true"><use href="#i-chev-l"/></svg></button><span class="h3-num" aria-live="off"></span><button type="button" class="h3-prox" aria-label="Próxima tela"><svg aria-hidden="true"><use href="#i-chev-r"/></svg></button><button type="button" class="h3-pula">Pular</button>';
    foot.append(ctl); const num = ctl.children[1];
    const last = cards.map(() => ({ t: '', o: -1, v: '', f: null, w: null })), lastBar = steps.map(() => -1);
    let lastHead = -1, lastCap = -1, lastAct = -1;

    o.size = () => {
      if (RM) return;
      sec.style.setProperty('--sb', foot.offsetHeight + 'px');
      const sw = o.sw = stage.clientWidth, sh = o.sh = stage.clientHeight, ar = sw < 560 ? 1.12 : 1440 / 820;
      const cw = o.cw = Math.round(Math.min(sw * (sw < 760 ? .9 : arco ? .74 : .88), (sh - (arco ? 90 : 28)) * ar, 1320)), ch = o.ch = Math.round(cw / ar);
      scene.style.setProperty('--cw', cw + 'px'); scene.style.setProperty('--ch', ch + 'px');
      const cols = sw < 760 ? (N > 9 ? 3 : 2) : N === 9 ? 3 : 4, rows = Math.ceil(N / cols), cell = Math.min(sw * .92 / cols, sh * .92 / rows * ar);
      o.wall = { cols, rows, w: cell, h: cell / ar, s: cell * .93 / cw };
      scene.style.setProperty('--inv', (1 / o.wall.s).toFixed(3));
      o.pinH = pin.offsetHeight; o.total = sec.offsetHeight - o.pinH;
      o.top = sec.getBoundingClientRect().top + scrollY;
    };
    o.read = y => { o.target = clamp((y - o.top) / o.total, 0, 1); };

    // cada roteiro escreve em P: x, y, z, rx, ry, rz, escala, opacidade
    const P = [0, 0, 0, 0, 0, 0, 1, 1];
    const pilha = (i, d, k, s) => {               // Hub: pilha inclinada → uma tela por vez
      const rel = i - d, ch = o.ch, fl = Math.sin(s * 1.1 + i * 1.1) * 8 * (1 - k);
      let y, z, rx, op;
      if (rel >= 0) { y = rel * ch * .055; z = -rel * 190; rx = 0; op = 1 - seg(rel, 1.6, 2.6); }
      else { const v = Math.min(-rel, 1.2); y = -v * ch * 1.15; z = -v * 150; rx = v * 24; op = 1 - ss(clamp(v * 1.35, 0, 1)); }
      P[0] = 0; P[1] = mix(ch * .15, y, k); P[2] = mix(((N - 1) / 2 - i) * 44 + fl, z, k);
      P[3] = mix(57 + o.sy * 5, rx, k); P[4] = 0; P[5] = mix(-33 + o.sx * 6, 0, k); P[6] = mix(.57, 1, k); P[7] = mix(1, op, k);
    };
    const orbita = (i, d, k, s) => {              // Paideia: telas soltas no ar → arco contínuo
      const rel = i - d, a = Math.sqrt(rel * rel + .12) - .3464, S = SOLTAS[i % 12], fl = 1 - k, narrow = o.sw < 760;
      const par = 1 + S[2] / 1000;
      P[0] = mix(S[0] * o.sw * (narrow ? .8 : 1) + Math.sin(s * .5 + i * 1.9) * 16 + o.sx * 70 * par, rel * o.cw * (narrow ? .98 : .8) / (1 + a * .16), k);
      P[1] = mix(S[1] * o.sh * (narrow ? 1.22 : 1) + Math.cos(s * .62 + i * 1.3) * 18 + o.sy * 46 * par, -a * 6 + Math.sin(s * .8 + i) * 3, k);
      P[2] = mix(S[2], -a * 330, k);
      P[3] = mix(-S[4] * .6 + Math.sin(s * .45 + i) * 3, 0, k);
      P[4] = mix(S[3] + Math.cos(s * .4 + i * 2) * 4, -rel / Math.sqrt(rel * rel + .7) * (narrow ? 26 : 42), k) + o.sx * 3 * k;
      P[5] = mix(S[4] + Math.sin(s * .35 + i * 1.7) * 2, 0, k);
      P[6] = mix(narrow ? .4 : .3, 1, k); P[7] = mix(1, 1 - seg(Math.abs(rel), 1.5, 2.5), k) * (fl > .98 ? 1 : 1);
    };
    const pose = arco ? orbita : pilha;

    o.render = t => {
      const p = o.cur, s = t / 1000, k = ss(seg(p, .005, ABRE)), w = ss(seg(p, FECHA[0], FECHA[1]));
      const u = seg(p, ABRE, FECHA[0] - .02) * (N - 1), d = clamp(flow(u), 0, N - 1), W = o.wall;
      const hk = seg(p, .01, .055);
      if (hk !== lastHead) { lastHead = hk; head.style.opacity = 1 - hk; head.style.transform = `translate3d(0,${(-30 * hk).toFixed(1)}px,0)`; }
      const ck = seg(k, .7, 1); if (ck !== lastCap) { lastCap = ck; cap.style.opacity = ck; }
      for (let i = 0; i < N; i++) {
        const c = cards[i], L = last[i], rel = i - d;
        pose(i, d, k, s);
        if (w > 0) {
          const gx = (i % W.cols - (Math.min(W.cols, N - Math.floor(i / W.cols) * W.cols) - 1) / 2) * W.w, gy = (Math.floor(i / W.cols) - (W.rows - 1) / 2) * W.h + Math.sin(s * .9 + i * 1.4) * 4;
          P[0] = mix(P[0], gx, w); P[1] = mix(P[1], gy, w); P[2] = mix(P[2], 0, w); P[3] = mix(P[3], 0, w); P[4] = mix(P[4], 0, w); P[5] = mix(P[5], 0, w); P[6] = mix(P[6], W.s, w); P[7] = mix(P[7], 1, w);
        }
        const v = P[7] < .012 ? 'hidden' : 'visible';
        if (v !== L.v) { L.v = v; c.style.visibility = v; }
        if (v === 'hidden') { if (L.f) { L.f = false; c.classList.remove('front'); } continue; }
        const tr = `translate3d(${P[0].toFixed(2)}px,${P[1].toFixed(2)}px,0) rotateX(${P[3].toFixed(3)}deg) rotateY(${P[4].toFixed(3)}deg) rotateZ(${P[5].toFixed(3)}deg) translateZ(${P[2].toFixed(2)}px) scale(${P[6].toFixed(4)})`;
        if (tr !== L.t) { L.t = tr; c.style.transform = tr; }
        const op = Math.round(P[7] * 200) / 200; if (op !== L.o) { L.o = op; c.style.opacity = op; }
        const f = k > .97 && w < .02 && Math.abs(rel) < .16, wl = w > .98;
        if (f !== L.f) { L.f = f; c.classList.toggle('front', f); }
        if (wl !== L.w) { L.w = wl; c.classList.toggle('wall', wl); labs[i].style.opacity = wl ? 1 : 0; }
      }
      const act = w > .5 ? N : Math.round(d);
      if (act !== lastAct) {
        lastAct = act; num.textContent = act === N ? 'Todas' : `${act + 1} de ${N}`; const fc = act === N ? null : cards[act].querySelector('figcaption');
        cap.children[0].textContent = fc ? fc.children[0].textContent : wallCap[0]; cap.children[1].textContent = fc ? fc.children[1].textContent : wallCap[1];
        if (k > .9) cap.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.75,.25,1)' });
        steps.forEach((li, i) => li.classList.toggle('on', act === N || i === act));
        cards.forEach((c, i) => c.setAttribute('aria-hidden', act !== N && i !== act ? 'true' : 'false'));
      }
      for (let i = 0; i < N; i++) { const b = Math.round(clamp(u - i + 1, 0, 1) * 250) / 250; if (b !== lastBar[i]) { lastBar[i] = b; bars[i].style.transform = `scaleX(${b})`; } }
    };

    o.frame = (t, dt) => {
      o.read(scrollY);
      o.cur += (o.target - o.cur) * (1 - Math.exp(-dt / (FINE ? 95 : 55)));   // mesmo ritmo a 60, 90 ou 120 Hz
      if (Math.abs(o.target - o.cur) < .00004) o.cur = o.target;
      const e = 1 - Math.exp(-dt / 160); o.sx += (o.px - o.sx) * e; o.sy += (o.py - o.sy) * e;
      o.render(t);
    };
    if (FINE && !RM) pin.addEventListener('pointermove', e => { o.px = e.clientX / innerWidth - .5; o.py = e.clientY / innerHeight - .5; }, { passive: true });
    const amplia = (i, el) => document.dispatchEvent(new CustomEvent('ampliar', { detail: { gal: sec.dataset.gal, i, el } }));
    cards.forEach((c, i) => {
      const z = c.querySelector('.h3-zoom');
      z.addEventListener('click', e => { e.stopPropagation(); amplia(i, z); });
      c.addEventListener('click', () => { if (c.classList.contains('front') || c.classList.contains('wall')) amplia(i, z); else if (!RM && arco && o.cur > ABRE) o.goto(i); });
    });
    o.goto = i => { o.size(); scrollTo({ top: o.top + mix(ABRE, FECHA[0] - .02, i / (N - 1)) * o.total + 2, behavior: RM ? 'auto' : 'smooth' }); };
    steps.forEach((li, i) => li.querySelector('button').addEventListener('click', () => o.goto(i)));
    o.fora = () => { o.size(); scrollTo({ top: o.top + sec.offsetHeight - 40, behavior: 'instant' }); };
    o.passo = v => {
      if (o.cur < ABRE * .8) return o.goto(v > 0 ? 0 : 0);
      const i = (lastAct === N ? N : lastAct) + v;
      if (i > N) return o.fora();
      if (i === N) { o.size(); return scrollTo({ top: o.top + mix(FECHA[1], 1, .5) * o.total, behavior: 'smooth' }); }
      if (i >= 0) o.goto(i);
    };
    ctl.children[0].addEventListener('click', () => o.passo(-1)); ctl.children[2].addEventListener('click', () => o.passo(1)); ctl.children[3].addEventListener('click', o.fora);

    // baixa e decodifica as telas bem antes, uma de cada vez, para não travar na primeira aparição
    new IntersectionObserver((es, io) => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); (async () => { for (const c of cards) { const im = c.querySelector('img'); im.loading = 'eager'; try { await im.decode(); } catch { /* segue sem a imagem */ } } })(); }, { rootMargin: '250% 0px' }).observe(sec);
    if (!RM) new IntersectionObserver(es => { o.on = es[es.length - 1].isIntersecting; if (o.on) { o.size(); o.read(scrollY); o.cur = o.target; ligar(); } }, { rootMargin: '10% 0px' }).observe(sec);
    return o;
  });

  let raf = 0, lt = 0;
  const loop = t => { const dt = Math.min(64, t - lt || 16); lt = t; let vivo = false; for (const o of decks) if (o.on) { vivo = true; o.frame(t, dt); } raf = vivo ? requestAnimationFrame(loop) : 0; };
  function ligar() { if (!raf) { lt = performance.now(); raf = requestAnimationFrame(loop); } }
  const medir = () => decks.forEach(o => o.size());
  // no celular a barra do navegador muda só a altura: refazer as medidas aí daria um salto
  let lw = innerWidth, lh = innerHeight;
  addEventListener('resize', () => { if (innerWidth === lw && !FINE && Math.abs(innerHeight - lh) < 160) return; lw = innerWidth; lh = innerHeight; medir(); }, { passive: true });
  // o que está acima pode mudar de altura (fontes, imagens): atualiza só a posição
  new ResizeObserver(() => decks.forEach(o => { if (o.sec.isConnected && !RM) { o.top = o.sec.getBoundingClientRect().top + scrollY; } })).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
  medir();
  window.__decks = decks;
})();
