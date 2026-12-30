/* Ramon Macedo · portfólio — interações e animações */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const vh = () => window.innerHeight;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
  const spyLinks = $$('#nav > a[data-spy]');
  const navLinks = $$('#nav > a:not(.brand)');
  let navHover = false;
  const spyMap = [
    ['inicio', 'inicio'], ['servicos', 'servicos'], ['sobre', 'sobre'], ['porque', 'sobre'],
    ['projetos', 'projetos'], ['hub', 'projetos'], ['hubtudo', 'projetos'], ['poiesis', 'projetos'], ['pedidos', 'projetos'], ['automacoes', 'projetos'],
    ['contato', 'contato'], ['formacao', 'contato'], ['rodape', 'contato'],
  ].map(([id, key]) => [document.getElementById(id), spyLinks.find(a => a.dataset.spy === key)]).filter(x => x[0] && x[1]);
  let curLink = spyLinks[0];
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
    if (FINE) a.addEventListener('mouseenter', () => { navHover = true; moveInd(a); });
  });
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) moveInd(curLink); });
  if (FINE) nav.addEventListener('mouseleave', () => { navHover = false; moveInd(curLink); });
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

  /* ---------- contadores ---------- */
  function countUp(el, delay = 0) {
    const to = +el.dataset.count;
    if (RM) { el.textContent = to; return; }
    setTimeout(() => {
      const t0 = performance.now(), dur = 1300;
      const tick = now => {
        const t = clamp((now - t0) / dur, 0, 1);
        el.textContent = Math.round(to * easeOut(t));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
  }
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { countUp(e.target, e.target.closest('.hero') ? 700 : 150); countIO.unobserve(e.target); }
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => { if (!RM) el.textContent = '0'; countIO.observe(el); });

  /* ---------- hero: parallax suave ---------- */
  const hero = $('#inicio'), heroImg = $('.hero-photo img'), arc = $('.hero-photo .arc');
  const heroQuote = $('.hero-quote'), heroStat = $('.hero-stat'), dd1 = $('.dd-1'), dd2 = $('.dd-2');
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  if (FINE && !RM) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });
  let heroIntroDone = RM;
  setTimeout(() => { heroIntroDone = true; }, 1700);
  function heroFrame() {
    const y = scrollY;
    if (y > hero.offsetHeight + 200) return;
    mouse.sx = lerp(mouse.sx, mouse.x, .07); mouse.sy = lerp(mouse.sy, mouse.y, .07);
    if (!heroIntroDone) return;
    const mx = mouse.sx, my = mouse.sy;
    heroImg.style.transform = `translate3d(${mx * 14}px, ${y * .1 + my * 8}px, 0)`;
    arc.style.transform = `translate3d(${-mx * 22}px, ${y * .04 - my * 10}px, 0) scale(${1 + y * .00025})`;
    heroQuote.style.transform = `translate3d(${mx * -10}px, ${y * -.06 + my * -6}px, 0)`;
    heroStat.style.transform = `translate3d(${mx * -10}px, ${y * -.06 + my * -6}px, 0)`;
    if (dd1) dd1.style.transform = `translate(${mx * 16}px, ${my * 12}px)`;
    if (dd2) dd2.style.transform = `scaleX(-1) translate(${mx * -18}px, ${my * 14}px)`;
  }

  /* ---------- serviços: formas flutuando ---------- */
  const services = $('#servicos');
  const blobs = $$('.blob').map((el, i) => ({ el, ph: i * 2.1, amp: [16, 12, 20][i], rot: [8, 14, 6][i], depth: [1, .6, 1.3][i] }));
  let servicesOn = false;
  new IntersectionObserver(es => es.forEach(e => { servicesOn = e.isIntersecting; }), { rootMargin: '100px' }).observe(services);
  function blobsFrame(t) {
    if (!servicesOn || RM) return;
    const r = services.getBoundingClientRect();
    const p = (vh() - r.top) / (vh() + r.height) - .5;
    blobs.forEach(b => {
      const s = t / 1000;
      const y = Math.sin(s * .9 + b.ph) * b.amp - p * 160 * b.depth + mouse.sy * 26 * b.depth;
      const x = Math.cos(s * .6 + b.ph) * b.amp * .6 + mouse.sx * 30 * b.depth;
      const r2 = Math.sin(s * .5 + b.ph) * b.rot;
      b.el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${r2}deg)`;
    });
  }
  // pontos dos cartões de serviço
  const svCards = $('#svCards'), svItems = $$('.sv-card'), svDots = $$('#svDots button');
  function setSvDot(i) { svDots.forEach((d, k) => d.classList.toggle('on', k === i)); }
  svItems.forEach((c, i) => c.addEventListener('mouseenter', () => setSvDot(i)));
  svDots.forEach((d, i) => d.addEventListener('click', () => {
    setSvDot(i);
    const c = svItems[i];
    if (svCards.scrollWidth > svCards.clientWidth + 4) svCards.scrollTo({ left: c.offsetLeft - (svCards.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
    else { c.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 600, easing: 'cubic-bezier(.2,.75,.25,1)' }); }
  }));
  svCards.addEventListener('scroll', () => {
    if (svCards.scrollWidth <= svCards.clientWidth + 4) return;
    const mid = svCards.scrollLeft + svCards.clientWidth / 2;
    let best = 0, bd = 1e9;
    svItems.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
    setSvDot(best);
  }, { passive: true });

  /* ---------- linha do tempo ---------- */
  const tl = $('#tl'), tlItems = $$('.tl-item');
  function timelineFrame() {
    const r = tl.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh() + 100) return;
    const line = vh() * .58;
    tl.style.setProperty('--tp', clamp((line - r.top) / r.height, 0, 1).toFixed(4));
    tlItems.forEach(it => it.classList.toggle('on', it.getBoundingClientRect().top + 28 < line));
  }

  /* ---------- projetos ---------- */
  const PJ = [
    {
      key: 'hub', name: 'Hub interno de suporte', tags: ['Power Automate', 'Supabase', 'API', 'Excel', 'TypeScript'],
      desc: '<b>Problema:</b> chamados abertos à mão no Discord e copiados um a um para planilhas. <b>Solução:</b> site interno que reúne chamados, planejador em kanban, calendário, treinamentos, painéis e auditoria, com bot, PostgreSQL e Power Automate por trás. <b>Resultado:</b> 3.019 atividades reunidas no hub, em uso real.',
      note: 'Vídeo: tour pelas telas com dados e nomes fictícios.',
    },
    {
      key: 'bi', name: 'BI · uso do AVA pelos professores', tags: ['Figma', 'Design de dashboard', 'Dados educacionais', 'HTML, CSS e JS'],
      desc: '<b>Problema:</b> acompanhar o uso do ambiente virtual pelos professores, escola por escola. <b>Solução:</b> painel que desenhei no Figma, com meta da rede, uso mês a mês, segmentos e ranking de escolas, filtrável por período e unidade. Aqui ele está recriado em código: clique e navegue.',
      note: 'Dados, escolas e rede fictícios.',
    },
    {
      key: 'poiesis', name: 'Poiesis · app para pequenos negócios', tags: ['Flutter', 'Dart', 'Supabase', 'PostgreSQL', 'GitHub Actions'],
      desc: '<b>Problema:</b> vendas, fiado e encomendas anotados em caderno ou planilha, com erro de conta. <b>Solução:</b> app que funciona sem internet, sincroniza com o Supabase e calcula fluxo de caixa e capital de giro pela planilha do Sebrae. <b>Resultado:</b> regras de acesso testadas antes de cada APK, publicado sem passo manual.',
      note: 'Vídeo: telas redesenhadas com loja e valores de exemplo.',
    },
    {
      key: 'pedidos', name: 'Site de pedidos · ligado ao Poiesis', tags: ['JavaScript', 'Supabase', 'PostgreSQL', 'API'],
      desc: '<b>Problema:</b> trocar o preço no app de gestão e de novo no site. <b>Solução:</b> cardápio digital que lê preços e itens ativos do Poiesis e monta o pedido para o WhatsApp, com painel para agenda, disponibilidade e frete. <b>Resultado:</b> o preço muda em um lugar só, e o dono cuida da rotina sem pedir ajuda.',
      note: 'Clique e use. Painel: usuário teste, senha teste. Loja e valores fictícios.',
    },
  ];
  const pjCards = $$('.pj-card'), pjDots = $$('#pjDots button'), pjSwap = $('#pjSwap');
  const pjTags = $('#pjTags'), pjName = $('#pjName'), pjDesc = $('#pjDesc'), pjNote = $('#pjNote'), pjGo = $('#pjGo');
  let pjActive = -1, pjSwapT;
  function fillProject(i) {
    const p = PJ[i];
    pjTags.innerHTML = p.tags.map(t => `<li>${esc(t)}</li>`).join('');
    pjName.textContent = p.name;
    pjDesc.innerHTML = p.desc;
    pjNote.textContent = p.note;
    pjGo.setAttribute('aria-label', 'Abrir ' + p.name);
  }
  function setProject(i, animate = true) {
    if (i === pjActive) return;
    pjActive = i;
    pjCards.forEach((c, k) => c.classList.toggle('is-on', k === i));
    pjDots.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-selected', k === i); });
    clearTimeout(pjSwapT);
    if (!animate || RM) { fillProject(i); return; }
    pjSwap.classList.add('out');
    pjSwapT = setTimeout(() => { fillProject(i); pjSwap.classList.remove('out'); }, 240);
  }
  setProject(0, false);
  let pjTouched = 0, pjHover = false, pjVisible = false;
  pjCards.forEach((c, i) => {
    if (FINE) c.addEventListener('mouseenter', () => { pjTouched = Date.now(); setProject(i); });
    c.addEventListener('focus', () => { pjTouched = Date.now(); setProject(i); });
    c.addEventListener('click', () => openViewer(c.dataset.open, c));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(c.dataset.open, c); } });
  });
  pjDots.forEach((d, i) => d.addEventListener('click', () => { pjTouched = Date.now(); setProject(i); }));
  pjGo.addEventListener('click', () => openViewer(PJ[pjActive].key, pjGo));
  const pjGrid = $('#pjGrid');
  pjGrid.addEventListener('mouseenter', () => { pjHover = true; });
  pjGrid.addEventListener('mouseleave', () => { pjHover = false; });
  new IntersectionObserver(es => es.forEach(e => { pjVisible = e.isIntersecting; }), { threshold: .3 }).observe(pjGrid);
  if (!RM) setInterval(() => {
    if (!pjVisible || pjHover || viewer.open || Date.now() - pjTouched < 14000) return;
    setProject((pjActive + 1) % PJ.length);
  }, 6500);

  // vídeos dos cartões: tocam só quando aparecem
  const cardVideos = $$('.pj-card video');
  cardVideos.forEach(v => { v.muted = true; v.defaultMuted = true; });
  const vidIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    v._vis = e.isIntersecting;
    if (e.isIntersecting && !RM && !viewer.open) { const pr = v.play(); if (pr) pr.catch(() => {}); }
    else v.pause();
  }), { threshold: .35 });
  cardVideos.forEach(v => vidIO.observe(v));

  // demonstrações ao vivo nos cartões: carregam perto da tela e tocam só quando aparecem
  const LIVE = [['.pj-bi', 'bi'], ['.pj-ped', 'demo']].map(([sel, key]) => {
    const card = $(sel), frame = $('iframe', card);
    const o = { visible: false };
    o.scale = () => card.style.setProperty('--s', (card.clientWidth / 636 * .48).toFixed(4));
    o.sync = () => { try { frame.contentWindow.postMessage({ [key]: o.visible && !viewer.open ? 'play' : 'pause' }, location.origin); } catch (_) { /* ainda sem página */ } };
    o.scale();
    new ResizeObserver(o.scale).observe(card);
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !frame.src) frame.src = frame.dataset.src;
    }), { rootMargin: '700px 0px' }).observe(card);
    new IntersectionObserver(es => es.forEach(e => { o.visible = e.isIntersecting; o.sync(); }), { threshold: .2 }).observe(card);
    frame.addEventListener('load', o.sync);
    return o;
  });
  const syncLive = () => LIVE.forEach(o => o.sync());

  /* ---------- galerias e ampliação ---------- */
  const GAL = {
    hub: [
      { src: 'assets/img/hub-painel@2x.webp', thumb: 'assets/img/hub-painel.webp', label: 'Painel', cap: 'Painel de chamados: quanto foi resolvido, prazo, módulos, meses e mapa de calor, lidos das próprias planilhas e filtrados por município. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-chamado@2x.webp', thumb: 'assets/img/hub-chamado.webp', label: 'Chamado', cap: 'Chamado sem copiar e colar: sai daqui para o canal da equipe técnica com o responsável já marcado e entra na fila que o Power Automate grava no Excel. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-atividade@2x.webp', thumb: 'assets/img/hub-atividade.webp', label: 'Atividade', cap: 'Atividades com missões e níveis: registro do que foi feito, com prazo e prioridade. Missões do dia, pontos e conquistas mantêm o hábito. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-kanban@2x.webp', thumb: 'assets/img/hub-kanban.webp', label: 'Kanban', cap: 'Planejador em kanban: cada ação vira um tópico no canal da equipe. O bot atualiza a barra de progresso e avisa quando ela termina. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-cronograma@2x.webp', thumb: 'assets/img/hub-cronograma.webp', label: 'Cronograma', cap: 'O mesmo planejador em cronograma: início, fim e andamento de cada ação na linha do tempo. O bot lembra, nos dias úteis às 8h, o que começa e o que vence. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-calendario@2x.webp', thumb: 'assets/img/hub-calendario.webp', label: 'Calendário', cap: 'Calendário com avisos do bot: eventos por categoria, com aviso 1 semana antes, 3 dias antes e no dia. O que cairia no fim de semana sai na sexta. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-treinamentos@2x.webp', thumb: 'assets/img/hub-treinamentos.webp', label: 'Treinamentos', cap: 'Trilhas de treinamento: vídeos em etapas, quiz por etapa, prova final com nota mínima e certificado. A gestão vê quem concluiu. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-executivo@2x.webp', thumb: 'assets/img/hub-executivo.webp', label: 'Executivo', cap: 'Painel executivo: atividades e planejador da equipe em uma tela, por pessoa, com relatório mensal em Excel. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-checklist@2x.webp', thumb: 'assets/img/hub-checklist.webp', label: 'Checklist', cap: 'Checklist de implantação: cada etapa com responsável, prazo, documentos recebidos e quem pode ver. Dados e nomes fictícios.' },
      { src: 'assets/img/hub-auditoria@2x.webp', thumb: 'assets/img/hub-auditoria.webp', label: 'Auditoria', cap: 'Log e auditoria: quem entrou, o que mudou e o que foi enviado, com acesso definido por pessoa. Dados e nomes fictícios.' },
    ],
    poiesis: [
      { src: 'assets/img/poiesis-inicio.webp', label: 'Início', cap: 'Início: vendas, lucro e fiado do dia, e o que está marcado para hoje.', phone: true },
      { src: 'assets/img/poiesis-agenda.webp', label: 'Agenda', cap: 'Agenda de encomendas e serviços, sincronizada com o Google Agenda.', phone: true },
      { src: 'assets/img/poiesis-caixa.webp', label: 'Capital de giro', cap: 'Capital de giro calculado pela planilha do Sebrae.', phone: true },
      { src: 'assets/img/poiesis-comandas.webp', label: 'Comandas', cap: 'Comandas abertas e fiado a receber.', phone: true },
      { src: 'assets/img/poiesis-estoque.webp', label: 'Estoque', cap: 'Estoque com dinheiro parado em mercadoria e itens acabando.', phone: true },
    ],
  };
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbScroll = $('#lbScroll'), lbPrev = $('#lbPrev'), lbNext = $('#lbNext');
  let lbList = [], lbI = 0, lbOpener = null;
  function lbRender() {
    const it = lbList[lbI];
    lbScroll.classList.remove('zoomed');
    lbScroll.style.cursor = it.phone ? 'default' : '';
    lbImg.src = it.src;
    lbImg.alt = it.cap;
    lbCap.textContent = lbList.length > 1 ? `${it.cap}  ·  ${lbI + 1} de ${lbList.length}` : it.cap;
    lbPrev.hidden = lbNext.hidden = lbList.length < 2;
  }
  function openLB(list, i, opener) {
    lbList = list; lbI = i; lbOpener = opener || document.activeElement;
    lbRender();
    if (!lb.open) lb.showModal();
    document.body.classList.add('lock');
  }
  const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; lbRender(); };
  lbPrev.addEventListener('click', () => lbStep(-1));
  lbNext.addEventListener('click', () => lbStep(1));
  lbImg.addEventListener('click', e => {
    if (lbList[lbI].phone) return;
    const r = lbImg.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    const z = !lbScroll.classList.contains('zoomed');
    lbScroll.style.setProperty('--zw', Math.max(1500, innerWidth * 1.5) + 'px');
    lbScroll.classList.toggle('zoomed', z);
    if (z) requestAnimationFrame(() => {
      lbScroll.scrollLeft = fx * lbScroll.scrollWidth - lbScroll.clientWidth / 2;
      lbScroll.scrollTop = fy * lbScroll.scrollHeight - lbScroll.clientHeight / 2;
    });
  });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') lbStep(-1); else if (e.key === 'ArrowRight') lbStep(1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });
  lb.addEventListener('close', () => {
    if (!viewer.open) document.body.classList.remove('lock');
    if (lbOpener && lbOpener.focus) lbOpener.focus({ preventScroll: true });
  });

  /* ---------- visualizador de projeto ---------- */
  const viewer = $('#viewer'), vwBody = $('#vwBody'), vwTitle = $('#vwTitle'), vwKicker = $('#vwKicker');
  const META = {
    hub: { kicker: 'Projeto 1 · em uso real', title: 'Hub interno de suporte' },
    bi: { kicker: 'Projeto 2 · painel desenhado no Figma', title: 'BI · uso do AVA pelos professores' },
    poiesis: { kicker: 'Projeto 3 · produto próprio', title: 'Poiesis · gestão de pequenos negócios' },
    pedidos: { kicker: 'Projeto 4 · ligado ao Poiesis', title: 'Site de pedidos' },
  };
  let vwOpener = null;
  function openViewer(alvo, opener) {
    const painel = alvo === 'painel', key = painel ? 'pedidos' : alvo; // o painel abre dentro do projeto do site de pedidos
    const tpl = document.getElementById('tpl-' + key);
    if (!tpl) return;
    vwOpener = opener || document.activeElement;
    vwKicker.textContent = META[key].kicker;
    vwTitle.textContent = META[key].title;
    vwBody.replaceChildren(tpl.content.cloneNode(true));
    vwBody.scrollTop = 0;
    $$('[data-gal]', vwBody).forEach(g => {
      const list = GAL[g.dataset.gal];
      g.innerHTML = list.map((it, i) => `<button type="button" data-i="${i}" aria-label="Ampliar: ${esc(it.label)}"><img src="${it.thumb || it.src}" alt="" loading="lazy"><span>${esc(it.label)}</span></button>`).join('');
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openLB(list, +b.dataset.i, b); });
    });
    const fr = $('iframe[data-src]', vwBody);
    const sw = $$('[data-vw]', vwBody);
    const troca = b => {
      sw.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      fr.src = b.dataset.vw;
      const cheia = $('.vw-actions a', vwBody);
      if (cheia) cheia.href = b.dataset.vw;
    };
    sw.forEach(b => b.addEventListener('click', () => troca(b)));
    if (sw.length) troca(sw[painel ? 1 : 0]); else if (fr) fr.src = fr.dataset.src;
    cardVideos.forEach(v => v.pause());
    viewer.showModal();
    syncLive();
    document.body.classList.add('lock');
    const v = $('video', vwBody);
    if (v) { v.muted = true; const pr = v.play(); if (pr) pr.catch(() => {}); }
  }
  viewer.addEventListener('click', e => { if (e.target === viewer || e.target.closest('[data-close]')) viewer.close(); });
  viewer.addEventListener('close', () => {
    $$('video', vwBody).forEach(v => { v.pause(); v.removeAttribute('src'); });
    $$('iframe', vwBody).forEach(f => { f.src = 'about:blank'; });
    vwBody.replaceChildren();
    document.body.classList.remove('lock');
    cardVideos.forEach(v => { if (v._vis && !RM) { const pr = v.play(); if (pr) pr.catch(() => {}); } });
    syncLive();
    if (vwOpener && vwOpener.focus) vwOpener.focus({ preventScroll: true });
  });
  $$('[data-open]').forEach(b => { if (!b.classList.contains('pj-card')) b.addEventListener('click', () => openViewer(b.dataset.open, b)); });

  /* ---------- hub em 3D, preso ao rolar ---------- */
  const hub = $('#hub'), h3Stage = $('#h3Stage'), h3Scene = $('#h3Scene'), h3Head = $('.h3-head');
  const h3Cards = $$('.h3-card'), h3Steps = $$('#h3Steps li'), h3Foot = $('#h3Foot'), h3Cap = $('#h3Cap');
  const H3 = { target: 0, cur: 0, on: false, sized: false, cap: null };
  const N = h3Cards.length;
  // roteiro: pilha → uma tela por vez → mural com todas
  const DECK = [.12, .9], STEP = (DECK[1] - DECK[0]) / N, MOVE = .38;
  const HOLD = h3Cards.map((_, i) => DECK[0] + STEP * (i + .68));
  function h3Size() {
    hub.style.setProperty('--sb', h3Foot.offsetHeight + 'px');
    const sw = h3Stage.clientWidth, sh = h3Stage.clientHeight;
    // no celular o cartão fica mais alto e mostra a parte esquerda da tela, maior e legível
    const ar = sw < 560 ? 1.12 : 1440 / 820;
    const cw = Math.min(sw * (sw < 760 ? .92 : .88), (sh - 28) * ar, 1320), ch = cw / ar;
    h3Scene.style.setProperty('--cw', cw.toFixed(1) + 'px');
    h3Scene.style.setProperty('--ch', ch.toFixed(1) + 'px');
    H3.ch = ch;
    const cols = sw < 760 ? 2 : 4, rows = Math.ceil(N / cols);
    const cell = Math.min(sw * .92 / cols, (sh * .92 / rows) * ar);
    H3.wall = { cols, rows, w: cell, h: cell / ar, s: cell * .93 / cw };
    h3Scene.style.setProperty('--inv', (1 / H3.wall.s).toFixed(3));
    H3.sized = true;
  }
  function h3Progress() {
    const r = hub.getBoundingClientRect();
    const total = hub.offsetHeight - vh();
    return clamp(-r.top / total, 0, 1);
  }
  new IntersectionObserver(es => es.forEach(e => { H3.on = e.isIntersecting; }), { rootMargin: '200px 0px' }).observe(hub);
  function deckPos(p) {
    const x = clamp((p - DECK[0]) / STEP, 0, N - .001), i = Math.floor(x);
    return i === 0 ? 0 : i - 1 + easeIO(clamp((x - i) / MOVE, 0, 1));
  }
  function setCap(key, title, text) {
    if (H3.cap === key) return;
    H3.cap = key;
    $('b', h3Cap).textContent = title;
    $('span', h3Cap).textContent = text;
    if (!RM) h3Cap.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.25,1)' });
  }
  function h3Render(p, t) {
    if (!H3.sized) h3Size();
    const k = easeIO(seg(p, .015, .11));        // pilha → plano
    const w = easeIO(seg(p, .905, .975));       // telas → mural
    const d = deckPos(p);
    const ch = H3.ch, W = H3.wall, s = t / 1000;
    const hk = seg(p, .02, .06);                // título sai antes de as telas crescerem
    const ks = easeIO(seg(k, .45, 1));          // escala só cresce depois de a pilha girar
    h3Head.style.opacity = (1 - hk).toFixed(3);
    h3Head.style.transform = `translateY(${(-24 * hk).toFixed(1)}px)`;
    h3Cap.style.opacity = seg(k, .7, 1).toFixed(3); // a legenda entra quando a pilha termina de abrir
    h3Cards.forEach((c, i) => {
      // pose em pilha (intro)
      const sZ = ((N - 1) / 2 - i) * 44 + Math.sin(s * 1.3 + i * 1.1) * 8 * (1 - k);
      const sY = ch * .1;
      // pose plana (uma por vez)
      const rel = i - d;
      let fY, fZ, fRX, fS, fOp;
      if (rel >= 0) {
        fY = rel * ch * .055; fZ = -rel * 190; fRX = 0; fS = 1;
        fOp = rel > 1.5 ? clamp(1 - (rel - 1.5) * 2, 0, 1) : 1;
      } else {
        const q = Math.min(-rel, 1.4);
        fY = -q * ch * 1.2; fZ = -q * 160; fRX = q * 28; fS = 1 - q * .06; fOp = 1 - smooth(clamp(q * 1.7, 0, 1));
      }
      // pose no mural (todas juntas, flutuando de leve)
      const gx = (i % W.cols - (W.cols - 1) / 2) * W.w;
      const gy = (Math.floor(i / W.cols) - (W.rows - 1) / 2) * W.h + Math.sin(s * .9 + i * 1.4) * 4;
      const x = lerp(0, gx, w), y = lerp(lerp(sY, fY, k), gy, w), z = lerp(lerp(sZ, fZ, k), 0, w);
      const rx = lerp(lerp(57, fRX, k), 0, w), rz = lerp(-33, 0, k), sc = lerp(lerp(.62, fS, ks), W.s, w);
      const op = lerp(lerp(1, fOp, k), 1, w);
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) translateZ(${z.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      c.style.opacity = op.toFixed(3);
      c.style.visibility = op < .01 ? 'hidden' : 'visible';
      c.style.zIndex = String(N + 2 - i);
      c.style.setProperty('--gl', (.9 * (1 - k)).toFixed(3));
      c.style.setProperty('--lb', seg(w, .7, 1).toFixed(3));
      c.style.filter = rel > 0 && k > .5 && w < 1 ? `brightness(${(1 - Math.min(rel, 1.5) * .28 * (1 - w)).toFixed(3)})` : 'none';
      c.classList.toggle('front', k > .97 && w < .02 && Math.abs(rel) < .12);
      c.classList.toggle('wall', w > .98);
      c.setAttribute('aria-hidden', Math.abs(rel) > .5 && w < .98 ? 'true' : 'false');
    });
    const wall = w > .5, act = Math.round(d);
    if (wall) setCap('mural', 'Tudo no mesmo hub', 'Clique em uma tela para ampliar.');
    else { const f = $('figcaption', h3Cards[act]); setCap(act, f.children[0].textContent, f.children[1].textContent); }
    h3Steps.forEach((li, i) => {
      li.classList.toggle('on', wall || i === act);
      li.style.setProperty('--p', seg(p, DECK[0] + STEP * i, DECK[0] + STEP * (i + 1)).toFixed(3));
    });
  }

  h3Steps.forEach((li, i) => $('button', li).addEventListener('click', () => {
    const total = hub.offsetHeight - vh();
    window.scrollTo({ top: hub.offsetTop + HOLD[i] * total, behavior: RM ? 'auto' : 'smooth' });
  }));
  $$('.h3-zoom').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openLB(GAL.hub, +b.dataset.zoom, b); }));
  h3Cards.forEach((c, i) => c.addEventListener('click', e => { if ((c.classList.contains('front') || c.classList.contains('wall')) && !e.target.closest('.h3-zoom')) openLB(GAL.hub, i, $('.h3-zoom', c)); }));

  /* ---------- Poiesis: celulares em 3D ---------- */
  const poStage = $('#poStage'), phones = $$('.ph', poStage);
  const PO = { on: false, tx: 0, ty: 0, sx: 0, sy: 0 };
  new IntersectionObserver(es => es.forEach(e => { PO.on = e.isIntersecting; }), { rootMargin: '120px 0px' }).observe(poStage);
  if (FINE && !RM) {
    poStage.addEventListener('pointermove', e => {
      const r = poStage.getBoundingClientRect();
      PO.tx = (e.clientX - r.left) / r.width - .5; PO.ty = (e.clientY - r.top) / r.height - .5;
    });
    poStage.addEventListener('pointerleave', () => { PO.tx = 0; PO.ty = 0; });
  }
  function poFrame(t) {
    if (!PO.on || RM) return;
    const r = poStage.getBoundingClientRect();
    const p = clamp((vh() - r.top) / (vh() + r.height), 0, 1);
    const k = easeOut(seg(p, .08, .5));
    PO.sx = lerp(PO.sx, PO.tx, .08); PO.sy = lerp(PO.sy, PO.ty, .08);
    const w = poStage.clientWidth, s = t / 1000;
    const dx = w * (w < 560 ? .29 : .33) * k;
    const par = (p - .5) * 60;
    const tiltY = PO.sx * 16, tiltX = -PO.sy * 10;
    const bob = i => Math.sin(s * 1.15 + i * 2.1) * 9;
    phones[0].style.transform = `translate3d(${-dx}px, ${36 * k + bob(0) + par * .6}px, ${-140 * k}px) rotateY(${24 * k + tiltY}deg) rotateX(${tiltX}deg) rotateZ(${-5 * k}deg) scale(.9)`;
    phones[1].style.transform = `translate3d(0, ${bob(1) - 14 * k - par * .4}px, ${60 * k}px) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`;
    phones[2].style.transform = `translate3d(${dx}px, ${36 * k + bob(2) + par * .6}px, ${-140 * k}px) rotateY(${-24 * k + tiltY}deg) rotateX(${tiltX}deg) rotateZ(${5 * k}deg) scale(.9)`;
  }
  if (RM) {
    // sem animação: deixa os três celulares abertos em leque, parados
    const poStatic = () => {
      const w = poStage.clientWidth, dx = w * (w < 560 ? .29 : .33);
      phones[0].style.transform = `translate3d(${-dx}px, 36px, -140px) rotateY(24deg) rotateZ(-5deg) scale(.9)`;
      phones[1].style.transform = 'translate3d(0, -14px, 60px)';
      phones[2].style.transform = `translate3d(${dx}px, 36px, -140px) rotateY(-24deg) rotateZ(5deg) scale(.9)`;
    };
    poStatic(); addEventListener('resize', poStatic, { passive: true });
  }
  const PO_IDX = [1, 0, 2];
  phones.forEach((ph, i) => ph.addEventListener('click', () => openLB(GAL.poiesis, PO_IDX[i], ph)));

  /* ---------- app → site: demonstração do preço ---------- */
  const lk = $('#lk'), lkMsg = $('#lkMsg'), lkNodes = $$('#lkPath li'), lkNet = $('#lkNet');
  const lkApp = $$('.lk-list li'), lkSite = $$('.lk-menu li');
  const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const LK = { app: [[750, true], [1000, true], [1200, true]], site: [[750, true], [1000, true], [1200, true]], run: 0, queued: false, touched: false };
  const lkPause = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
  function lkRender() {
    lkApp.forEach((li, i) => {
      const [c, on] = LK.app[i];
      $('output', li).textContent = brl(c);
      $('input', li).checked = on;
      $('.sw span', li).textContent = on ? 'Ativo' : 'Inativo';
      li.classList.toggle('dirty', c !== LK.site[i][0] || on !== LK.site[i][1]);
    });
    lkSite.forEach((li, i) => { $('output', li).textContent = brl(LK.site[i][0]); li.classList.toggle('off', !LK.site[i][1]); });
  }
  function lkStep(n, msg) {
    lkNodes.forEach((li, i) => { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n); });
    lkMsg.textContent = msg;
  }
  async function lkSync() {
    const id = ++LK.run, snap = LK.app.map(x => [...x]);
    const ok = () => id === LK.run;
    lkStep(0, 'Gravado no aparelho.');
    await lkPause(750); if (!ok()) return;
    if (!lkNet.checked) { LK.queued = true; lkStep(0, 'Sem internet: a alteração está na fila. Ligue a internet para enviar.'); return; }
    LK.queued = false;
    lkStep(1, 'Sincronizado com o Supabase.');
    await lkPause(850); if (!ok()) return;
    lkStep(2, 'A função devolve só o cardápio: nome, preço e se está ativo.');
    await lkPause(850); if (!ok()) return;
    lkStep(3, 'O cliente abre ou volta ao site: os preços são conferidos.');
    await lkPause(850); if (!ok()) return;
    lkSite.forEach((li, i) => {
      if (snap[i][0] !== LK.site[i][0] || snap[i][1] !== LK.site[i][1]) { li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); }
    });
    LK.site = snap;
    lkRender();
    lkStep(4, 'Pronto: o site mostra o mesmo preço do app.');
  }
  function lkChanged() { LK.touched = true; LK.run++; lkStep(-1, 'Alteração feita. Toque em salvar.'); lkRender(); }
  lkApp.forEach((li, i) => {
    $$('button', li).forEach(b => b.addEventListener('click', () => { LK.app[i][0] = clamp(LK.app[i][0] + +b.dataset.d, 50, 9950); lkChanged(); }));
    $('input', li).addEventListener('change', e => { LK.app[i][1] = e.target.checked; lkChanged(); });
  });
  $('#lkSave').addEventListener('click', () => { LK.touched = true; lkSync(); });
  lkNet.addEventListener('change', () => { LK.touched = true; if (lkNet.checked && LK.queued) lkSync(); });
  lkRender();
  // mostra uma troca de preço sozinha na primeira vez que aparece
  const lkIO = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return;
    lkIO.disconnect();
    if (RM) return;
    await lkPause(900);
    if (LK.touched) return;
    LK.app[0][0] = 800; lkRender();
    await lkPause(700);
    if (!LK.touched) lkSync();
  }), { threshold: .6 });
  lkIO.observe(lk);

  /* ---------- automações ---------- */
  const AUTO = [
    ['zo', 'Chamado direto no canal certo', 'Site com login pelo Discord envia o chamado ao canal da equipe técnica pelo servidor, sem expor webhooks no navegador.', 'A cada envio'],
    ['zo', 'Chamado e demanda gravados no Excel', 'Cada envio entra numa fila no PostgreSQL; o Power Automate lê o feed e grava na aba do município, sem licença Premium.', 'A cada 30 min'],
    ['zo', 'Responsável definido pelo município', 'Demandas abertas no site já saem com o responsável certo marcado no Discord.', 'A cada envio'],
    ['zo', 'Entrega detectada no canal de novidades', 'O bot encontra números de ticket nas publicações de novidades e marca a entrega na planilha.', 'A cada minuto'],
    ['zo', 'Aviso de "disponível em homologação"', 'Mensagens com número de protocolo geram alerta para quem valida, roteado por palavras-chave para cada município.', 'A cada minuto'],
    ['zo', 'Demanda que virou chamado interno', 'O bot lê a menção ao responsável e avisa no bate-papo da equipe.', 'A cada minuto'],
    ['zo', 'Confirmação por reação', 'Reações de confirmação nos canais de suporte confirmam demandas e atualizam o controle.', 'A cada 2 min'],
    ['zo', 'Lembretes de registro de atividade', 'Mensagem para a equipe registrar o que fez no dia.', 'Dias úteis, 8h, 11h, 14h e 17h'],
    ['zo', 'Lembretes do calendário', 'Avisos 1 semana, 3 dias e no dia de cada evento; o que cairia no fim de semana vai na sexta.', 'Dias úteis, 8h'],
    ['zo', 'Ação do planejador vira tópico', 'Cada ação criada no kanban ganha um tópico no canal da equipe; o bot atualiza o progresso e avisa quando ela termina.', 'A cada mudança'],
    ['zo', 'Lembretes do planejador', 'O bot avisa o que começa, termina ou vence hoje e amanhã; o que cairia no fim de semana sai na sexta.', 'Dias úteis, 8h'],
    ['zo', 'Ranking mensal em imagem', 'O servidor calcula o top 3, gera a imagem e posta marcando o pódio, sem risco de postar duas vezes.', 'Dia 1, 9h'],
    ['zo', 'Painel que se atualiza sozinho', 'Indicadores de Zendesk, consolidado de chamados e atividades lidos das próprias planilhas, com filtros por município.', 'Sempre que abre'],
    ['zo', 'Registro de atividades com relatório', 'Atividades registradas no site vão para o Excel e geram relatório semanal e mensal em PDF ou PNG.', 'A cada registro'],
    ['zo', 'Comunicados com anexo', 'Página para enviar avisos com arquivos aos canais e servidores escolhidos.', 'Sob demanda'],
    ['zo', 'Conferência de chamados manuais', 'Compara chamados postados à mão no Discord com a planilha e a fila para achar o que faltou.', 'Sob demanda'],
    ['zo', 'Otimização em produção', 'Leituras em lote acabaram com os erros de chave duplicada (de 8 por minuto para zero) e cortaram 75% das requisições no pico.', 'Correção única'],
    ['po', 'Sincronização entre aparelho e nuvem', 'Envio e baixa automáticos, com detecção de conflito e fila de pendências quando falta rede.', 'A cada 2 min e em tempo real'],
    ['po', 'Preço do app no site de pedidos', 'O site lê do Poiesis os preços e os itens ativos por uma função de leitura; trocou no app, muda no cardápio e no carrinho.', 'Ao abrir ou voltar ao site'],
    ['po', 'Pedido do site vira comanda', 'O app lê a mensagem do WhatsApp, reconhece os produtos do catálogo e monta a comanda, com aviso se algo não bate.', 'A cada pedido'],
    ['po', 'Agenda no calendário do celular', 'Encomendas e serviços vão para o Google Agenda, com aviso antes do horário.', 'A cada agendamento'],
    ['po', 'Testes e build a cada mudança', 'Testes de acesso em PostgreSQL, análise, testes Dart e geração dos APKs e do AAB no GitHub Actions.', 'A cada push'],
    ['po', 'Publicação do APK', 'A versão nova vai para a release "APK mais recente" sem passo manual.', 'A cada merge'],
    ['po', 'Resumo e alertas automáticos', 'Resumo diário do fiado, aviso de estoque baixo e de vendas lançadas em outro aparelho.', 'Diário e em tempo real'],
    ['po', 'Criação de contas da equipe', 'O dono cria acessos de funcionários por uma função no servidor, com permissões já definidas.', 'Sob demanda'],
  ];
  const SYS = { zo: ['Hub de Suporte', 'assets/img/suporte-mark.svg'], po: ['Poiesis', 'assets/img/poiesis-mark.png'] };
  const auTrack = $('#auTrack'), auBtns = $$('.au-filter button');
  const AU = { paused: false, hover: false, half: 0, resumeAt: 0, drag: null };
  const cardHTML = ([k, t, d, w], hidden) => `<article class="au-card"${hidden ? ' aria-hidden="true"' : ''}><svg class="au-q" aria-hidden="true"><use href="#i-quote"/></svg><div class="au-top"><span class="au-logo ${k}"><img src="${SYS[k][1]}" alt="" width="52" height="52"></span><div><h3>${esc(t)}</h3><small>${SYS[k][0]}</small></div></div><p class="au-when">${esc(w)}</p><p>${esc(d)}</p></article>`;
  function renderAuto(f) {
    const list = AUTO.filter(a => f === 'all' || a[0] === f);
    auTrack.innerHTML = list.map(a => cardHTML(a)).join('') + (RM ? '' : list.map(a => cardHTML(a, true)).join(''));
    auTrack.scrollLeft = 0;
    requestAnimationFrame(measureHalf);
  }
  function measureHalf() {
    const cards = auTrack.children, n = cards.length / 2;
    AU.half = !RM && n >= 1 && cards[n] ? cards[n].offsetLeft - cards[0].offsetLeft : 0;
  }
  auBtns.forEach(b => b.addEventListener('click', () => {
    auBtns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    renderAuto(b.dataset.f);
  }));
  renderAuto('all');
  addEventListener('resize', measureHalf);
  auTrack.addEventListener('pointerenter', () => { AU.hover = true; });
  auTrack.addEventListener('pointerleave', () => { AU.hover = false; AU.resumeAt = performance.now() + 600; });
  auTrack.addEventListener('focusin', () => { AU.hover = true; });
  auTrack.addEventListener('focusout', () => { AU.hover = false; });
  auTrack.addEventListener('touchstart', () => { AU.resumeAt = performance.now() + 4000; }, { passive: true });
  auTrack.addEventListener('wheel', () => { AU.resumeAt = performance.now() + 2500; }, { passive: true });
  auTrack.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    AU.drag = { x: e.clientX, left: auTrack.scrollLeft, moved: false };
  });
  addEventListener('pointermove', e => {
    if (!AU.drag) return;
    const dx = e.clientX - AU.drag.x;
    if (Math.abs(dx) > 4) { AU.drag.moved = true; auTrack.classList.add('drag'); }
    auTrack.scrollLeft = AU.drag.left - dx;
  });
  addEventListener('pointerup', () => {
    if (!AU.drag) return;
    const moved = AU.drag.moved; AU.drag = null; auTrack.classList.remove('drag');
    AU.resumeAt = performance.now() + 1500;
    if (moved) auTrack.addEventListener('click', ev => ev.preventDefault(), { capture: true, once: true });
  });
  function auWrap() {
    if (!AU.half) return;
    if (auTrack.scrollLeft >= AU.half) auTrack.scrollLeft -= AU.half;
    else if (auTrack.scrollLeft <= 0) auTrack.scrollLeft += AU.half;
  }
  function auStep(dir) {
    const c = auTrack.children[0];
    if (!c) return;
    const step = c.offsetWidth + 24;
    AU.resumeAt = performance.now() + 5000;
    if (AU.half && dir < 0 && auTrack.scrollLeft < step) auTrack.scrollLeft += AU.half;
    auTrack.scrollBy({ left: dir * step, behavior: 'smooth' });
  }
  $('#auPrev').addEventListener('click', () => auStep(-1));
  $('#auNext').addEventListener('click', () => auStep(1));
  let auVisible = false;
  new IntersectionObserver(es => es.forEach(e => { auVisible = e.isIntersecting; }), { rootMargin: '100px' }).observe(auTrack);
  let auAcc = 0;
  function autoFrame(t, dt) {
    if (RM || !auVisible || AU.hover || AU.drag || t < AU.resumeAt || !AU.half) return;
    auAcc += dt * .035;
    const px = Math.floor(auAcc);
    if (px >= 1) { auAcc -= px; auTrack.scrollLeft += px; auWrap(); }
  }
  auTrack.addEventListener('scroll', () => { if (!AU.drag && performance.now() > AU.resumeAt - 4000) auWrap(); }, { passive: true });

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
      const r = document.createRange(); r.selectNodeContents($('#mailAddr'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      label.textContent = 'Selecionado';
      toast('Use Ctrl+C para copiar o e-mail');
    }
    setTimeout(() => { copyBtn.classList.remove('ok'); label.textContent = 'Copiar'; }, 2200);
  });

  /* ---------- faixa de ferramentas ---------- */
  const mqRun = $('#mqRun');
  const TOOLS = ['Power Automate', 'Excel', 'Power BI', 'Supabase'];
  const unit = TOOLS.map(t => `<svg aria-hidden="true"><use href="#i-star4"/></svg><span>${t}</span>`).join('');
  mqRun.innerHTML = unit.repeat(8);
  const MQ = { x: 0, w: 0, dir: -1, lastY: scrollY, v: 0 };
  function mqMeasure() {
    const items = mqRun.children; const n = TOOLS.length * 2;
    MQ.w = items[n] ? items[n].offsetLeft - items[0].offsetLeft : 0;
  }
  function mqFrame(dt) {
    if (RM || !MQ.w) return;
    const dy = scrollY - MQ.lastY; MQ.lastY = scrollY;
    if (dy) MQ.dir = dy > 0 ? -1 : 1;
    MQ.v = lerp(MQ.v, Math.min(Math.abs(dy), 60), .1);
    MQ.x += MQ.dir * (dt * .05 + MQ.v * .5);
    if (MQ.x <= -MQ.w) MQ.x += MQ.w;
    if (MQ.x > 0) MQ.x -= MQ.w;
    mqRun.style.transform = `translate3d(${MQ.x.toFixed(1)}px,0,0)`;
  }

  /* ---------- laço principal ---------- */
  let lastY = scrollY, navHidden = false, lastT = performance.now();
  function onScrollUI() {
    const y = scrollY;
    // menu: some ao descer, volta ao subir; fica escondido no 3D
    const r = hub.getBoundingClientRect();
    const inPin = r.top <= 1 && r.bottom >= vh() - 1;
    const hide = !menu.hidden ? false : inPin || (y > 320 && y > lastY + 2);
    const show = !inPin && (y < lastY - 2 || y < 320);
    if (hide && !navHidden) { navWrap.classList.add('hide'); navHidden = true; }
    else if (show && navHidden) { navWrap.classList.remove('hide'); navHidden = false; }
    lastY = y;
    // link ativo
    const probe = vh() * .38;
    let cur = spyMap[0][1];
    for (const [sec, link] of spyMap) { if (sec.getBoundingClientRect().top <= probe) cur = link; }
    if (cur !== curLink) { curLink = cur; if (!navHover) moveInd(cur); }
  }
  function loop(t) {
    const dt = Math.min(64, t - lastT); lastT = t;
    heroFrame();
    blobsFrame(t);
    timelineFrame();
    poFrame(t);
    autoFrame(t, dt);
    mqFrame(dt);
    if (H3.on && !RM) {
      H3.target = h3Progress();
      H3.cur = Math.abs(H3.target - H3.cur) < .0004 ? H3.target : lerp(H3.cur, H3.target, .14);
      h3Render(H3.cur, t);
    }
    requestAnimationFrame(loop);
  }
  addEventListener('scroll', onScrollUI, { passive: true });
  addEventListener('resize', () => { moveInd(curLink); h3Size(); mqMeasure(); LIVE.forEach(o => o.scale()); }, { passive: true });
  const start = () => { moveInd(curLink); h3Size(); mqMeasure(); measureHalf(); onScrollUI(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  start();
  if (!RM) { H3.cur = H3.target = h3Progress(); }
  requestAnimationFrame(loop);
})();
