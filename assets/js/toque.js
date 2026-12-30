/* Navegação por toque: menu do celular, parada nas seções, botão voltar do aparelho e gesto de arrastar. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ESTREITO = matchMedia('(max-width: 900px)');
  const TOQUE = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  const menu = $('#menu'), burger = $('#burger'), navWrap = $('#navWrap');

  /* ---------- ir para uma seção ----------
     No celular a página é longa e tem duas animações presas à rolagem: rolar tudo suavemente cansa e trava.
     O salto é direto, com o título logo abaixo da barra. */
  const alvoY = el => {
    const y = scrollY;
    if (el.id === 'inicio') return 0;
    if (el.matches('[data-deck]')) return el.getBoundingClientRect().top + y + 1;
    const t = $('.kicker, .po-brand, .h2, .sec-head, .cv-h, h2', el) || el;
    return Math.max(0, t.getBoundingClientRect().top + y - (el.id === 'rodape' ? 60 : 104));
  };
  function ir(el) {
    let mexeu = false;
    const solta = () => { mexeu = true; };
    addEventListener('touchstart', solta, { once: true, passive: true }); addEventListener('wheel', solta, { once: true, passive: true });
    const vai = () => { if (!mexeu) scrollTo({ top: alvoY(el), behavior: 'instant' }); };
    // o que é revelado ao rolar já aparece pronto no destino
    $$('.rv', el).slice(0, 6).forEach(x => x.classList.add('in'));
    vai(); setTimeout(vai, 260); setTimeout(vai, 800);       // corrige se algo acima mudou de altura
    setTimeout(() => { if (!mexeu && !el.matches('[data-deck]')) navWrap.classList.remove('hide'); }, 320);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !ESTREITO.matches || a.classList.contains('skip')) return;
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    history.replaceState(history.state, '', a.getAttribute('href'));
    ir(el);
  });
  if (location.hash.length > 1) addEventListener('load', () => { const el = document.getElementById(location.hash.slice(1)); if (el && ESTREITO.matches) ir(el); });

  /* ---------- menu: seção atual e fundo ---------- */
  const itens = $$('a[href*="#"]', menu).map(a => [document.getElementById(a.hash.slice(1)), a]).filter(x => x[0] && !x[1].pathname.replace(/\/$/, '/index.html').endsWith(location.pathname.endsWith('curriculo.html') ? 'index.html' : '\u0000'));
  const DENTRO = { paideiatudo: 'paideia', hubtudo: 'hub', porque: 'sobre' };
  const marca = () => {
    let atual = null, topo = -Infinity;
    const cand = itens.concat(Object.entries(DENTRO).map(([de, para]) => [document.getElementById(de), (itens.find(i => i[0].id === para) || [])[1]]).filter(x => x[0] && x[1]));
    for (const [sec, a] of cand) { const t = sec.getBoundingClientRect().top; if (t <= innerHeight * .4 && t > topo) { topo = t; atual = a; } }
    itens.forEach(([, a]) => { if (a === atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  const fundo = document.createElement('div'); fundo.className = 'mn-fundo'; fundo.hidden = true; document.body.append(fundo);
  new MutationObserver(() => { fundo.hidden = menu.hidden; if (!menu.hidden) { marca(); menu.scrollTop = 0; } }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', () => { if (!ESTREITO.matches && !menu.hidden) burger.click(); }, { passive: true });

  /* ---------- botão voltar do aparelho fecha a janela aberta em vez de sair do site ---------- */
  if (TOQUE) {
    const pilha = []; let ignora = 0;
    const abre = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      abre.call(this);
      const item = { d: this, voltou: false }; pilha.push(item);
      history.pushState({ janela: pilha.length }, '');
      this.addEventListener('close', () => { const k = pilha.indexOf(item); if (k >= 0) pilha.splice(k, 1); if (!item.voltou) { ignora++; history.back(); } }, { once: true });
    };
    addEventListener('popstate', () => {
      if (ignora) { ignora--; return; }
      const item = pilha[pilha.length - 1];
      if (item) { item.voltou = true; item.d.close(); }
    });
  }

  /* ---------- menos movimento: escolha no rodapé ---------- */
  const calmo = document.documentElement.classList.contains('calmo'), rod = $('#rodape .wrap');
  if (rod) {
    const p = document.createElement('p'); p.className = 'ft-calmo';
    p.innerHTML = `<button type="button">${calmo ? 'Ligar as animações' : 'Reduzir as animações'}</button>`;
    p.firstChild.addEventListener('click', () => { try { localStorage.setItem('calmo', calmo ? '0' : '1'); } catch (_) {} location.reload(); });
    rod.append(p);
  }

  /* ---------- trilhos horizontais nunca rolam para cima ou para baixo ---------- */
  $$('.sv-cards, .au-track, .pv-list').forEach(t => t.addEventListener('scroll', () => { if (t.scrollTop) t.scrollTop = 0; }, { passive: true }));

  /* ---------- arrastar para o lado ---------- */
  const arrasta = (el, fn, pode = () => true) => {
    let x = 0, y = 0, t = 0;
    el.addEventListener('touchstart', e => { t = e.touches.length === 1 && pode() ? Date.now() : 0; x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (!t || Date.now() - t > 700) return;
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.6) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  };
  const lb = $('#lbScroll');
  if (lb) arrasta(lb, d => $(d > 0 ? '#lbNext' : '#lbPrev').click(), () => !lb.classList.contains('zoomed'));
  (window.__decks || []).forEach(o => arrasta(o.sec.querySelector('.h3-stage'), d => o.passo(d)));
})();
