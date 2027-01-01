/* Ramon Macedo · portfólio — interações e animações */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = document.documentElement.classList.contains('calmo');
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
    ['projetos', 'projetos'], ['paideia', 'projetos'], ['paideiatudo', 'projetos'], ['nous', 'projetos'], ['hub', 'projetos'], ['hubtudo', 'projetos'], ['poiesis', 'projetos'], ['pedidos', 'projetos'], ['automacoes', 'projetos'],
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
      key: 'paideia', name: 'Paideia · plataforma de gestão escolar', tags: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Figma'],
      desc: '<b>Problema:</b> matrícula, diário, notas e horários em planilhas e sistemas separados. <b>Solução:</b> uma plataforma com 16 módulos, quadro de horários automático, diário ligado à BNCC, painéis da rede e um espaço gamificado para o aluno. <b>Resultado:</b> do diário ao painel sem digitar duas vezes, em homologação.',
      note: 'Vídeos do sistema com escolas, pessoas e números fictícios.',
    },
    {
      key: 'hub', name: 'Hub interno de suporte', tags: ['Power Automate', 'Supabase', 'API', 'Excel', 'TypeScript'],
      desc: '<b>Problema:</b> chamados abertos à mão no Discord e copiados um a um para planilhas. <b>Solução:</b> site interno que reúne chamados, planejador em kanban, calendário, treinamentos, painéis e auditoria, com bot, PostgreSQL e Power Automate por trás. <b>Resultado:</b> 3.019 atividades reunidas no hub, em uso real.',
      note: 'Vídeo: tour pelas telas com dados e nomes fictícios.',
    },
    {
      key: 'bi', name: 'BI · uso do AVA pelos professores', tags: ['Figma', 'Design de dashboard', 'Dados educacionais', 'HTML, CSS e JS'],
      desc: '<b>Problema:</b> acompanhar o uso do ambiente virtual pelos professores, escola por escola. <b>Solução:</b> painel que desenhei no Figma, com meta da rede, uso mês a mês, segmentos e ranking de escolas, filtrável por período e unidade. Aqui ele está recriado em código: abra e use.',
      note: 'Dados, escolas e rede fictícios.',
    },
    {
      key: 'poiesis', name: 'Poiesis · app para pequenos negócios', tags: ['Flutter', 'Dart', 'Supabase', 'PostgreSQL', 'GitHub Actions'],
      desc: '<b>Problema:</b> vendas, fiado e encomendas anotados em caderno ou planilha, com erro de conta. <b>Solução:</b> app que funciona sem internet, sincroniza com o Supabase e calcula fluxo de caixa e capital de giro pela planilha do Sebrae. O pedido feito no site sai sozinho na impressora térmica. <b>Resultado:</b> regras de acesso testadas antes de cada APK, publicado sem passo manual.',
      note: 'Vídeo: telas redesenhadas com loja e valores de exemplo.',
    },
    {
      key: 'pedidos', name: 'Site de pedidos · ligado ao Poiesis', tags: ['JavaScript', 'Supabase', 'PostgreSQL', 'API'],
      desc: '<b>Problema:</b> trocar o preço no app de gestão e de novo no site. <b>Solução:</b> cardápio digital que lê preços e itens ativos do Poiesis e envia o pedido ao WhatsApp e ao app, onde a comanda sai impressa, com painel para agenda, disponibilidade e frete. <b>Resultado:</b> o preço muda em um lugar só, e o dono cuida da rotina sem pedir ajuda.',
      note: 'Clique e use. Painel: usuário teste, senha teste. Loja e valores fictícios.',
    },
  ];
  // no celular não há mouse para trocar o texto: cada cartão leva o próprio resumo logo abaixo
  $$('.pj-card').forEach((c, i) => {
    const p = PJ[i], m = p.desc.match(/<b>Solução:<\/b> (.*?)(?: <b>|$)/), d = document.createElement('div');
    d.className = 'pj-cap';
    d.innerHTML = `<p>${m[1][0].toUpperCase() + m[1].slice(1)}</p><ul class="tags">${p.tags.slice(0, 4).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
    c.after(d);
  });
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

  // BI dentro da página: basta levar o mouse até ele. Rolar a página com o mouse parado passa direto
  {
    const box = $('#biLive'), fr = $('iframe', box), lock = $('#biLock');
    let some = 0;
    const usar = (on, suave) => {
      clearTimeout(some); box.classList.toggle('on', on); fr.tabIndex = on ? 0 : -1;
      // ao passar o mouse, o aviso some aos poucos e segura um clique dado nele, para não acertar o cartão de trás
      lock.classList.toggle('sai', !!suave); lock.hidden = on && !suave;
      if (suave) some = setTimeout(() => { lock.hidden = true; }, 900);
    };
    fr.addEventListener('load', () => { try { const w = fr.contentWindow; w.document.documentElement.classList.add('na-pagina'); const m = w.document.querySelector('.mission'); if (m && fr.clientWidth < 700) w.scrollTo(0, m.getBoundingClientRect().top + w.scrollY - 12); } catch (_) { /* mostra do início */ } });
    // na tela pequena um painel dentro da página prenderia a rolagem: abre em tela cheia, com botão de voltar
    lock.addEventListener('click', () => { if (innerWidth <= 900) { openViewer('bi', lock); return; } usar(true); fr.focus({ preventScroll: true }); });
    let rolou = 0, andou = 0;
    addEventListener('wheel', () => { rolou = performance.now(); andou = 0; }, { passive: true, capture: true });
    lock.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || innerWidth <= 900 || performance.now() - rolou < 250) return;
      andou += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (andou > 5 && !box.classList.contains('on')) usar(true, true);
    });
    box.addEventListener('pointerleave', e => { andou = 0; if (e.pointerType === 'mouse') usar(false); });
    // logo após o clique o navegador ainda pode mandar a roda para a página: repassa ao painel
    box.addEventListener('wheel', e => { if (box.classList.contains('on') && !e.ctrlKey && fr.contentWindow.rolaPainel?.(e)) e.preventDefault(); }, { passive: false });
    new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fr.src = fr.dataset.src; } }, { rootMargin: '900px 0px' }).observe(box);
    new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) usar(false); }).observe(box);
  }

  /* ---------- galerias e ampliação ---------- */
  const GAL = {
    paideia: [
      { src: 'assets/img/paideia-login@2x.webp?v=5', thumb: 'assets/img/paideia-login.webp?v=5', label: 'Entrada', cap: 'Tela de entrada: um só login: equipe, família e aluno entram pela mesma porta e cada um vê o que é seu. Dados fictícios.' },
      { src: 'assets/img/paideia-inicio@2x.webp?v=5', thumb: 'assets/img/paideia-inicio.webp?v=5', label: 'Início', cap: 'O dia de cada pessoa: pendências, metas e atalhos mudam conforme o perfil de quem entra. Dados fictícios.' },
      { src: 'assets/img/paideia-executivo@2x.webp?v=5', thumb: 'assets/img/paideia-executivo.webp?v=5', label: 'Rede', cap: 'A rede inteira em uma tela: frequência, médias, equipe e atendimentos, com filtro por escola e período. Dados fictícios.' },
      { src: 'assets/img/paideia-ver@2x.webp?v=5', thumb: 'assets/img/paideia-ver.webp?v=5', label: 'Quadro', cap: 'Quadro de horários automático: as aulas são distribuídas respeitando jornada, disponibilidade e acúmulo entre escolas. Dados fictícios.' },
      { src: 'assets/img/paideia-d1@2x.webp?v=5', thumb: 'assets/img/paideia-d1.webp?v=5', label: 'Diário', cap: 'Diário de classe: a chamada parte de todos presentes e o professor marca só as faltas. Dados fictícios.' },
      { src: 'assets/img/paideia-cobertura@2x.webp?v=5', thumb: 'assets/img/paideia-cobertura.webp?v=5', label: 'BNCC', cap: 'Cobertura da BNCC: mostra o quanto cada turma já trabalhou, pelo que foi registrado no diário. Dados fictícios.' },
      { src: 'assets/img/paideia-boletim@2x.webp?v=5', thumb: 'assets/img/paideia-boletim.webp?v=5', label: 'Boletim', cap: 'Boletim com QR Code: notas, faltas e observações, com código para conferir se o documento é verdadeiro. Dados fictícios.' },
      { src: 'assets/img/paideia-pessoas@2x.webp?v=5', thumb: 'assets/img/paideia-pessoas.webp?v=5', label: 'Pessoas', cap: 'Gestão de pessoas: afastamentos, contratos a vencer e decisões do RH reunidos no mesmo painel. Dados fictícios.' },
      { src: 'assets/img/paideia-manutencao@2x.webp?v=5', thumb: 'assets/img/paideia-manutencao.webp?v=5', label: 'Serviços', cap: 'Pedidos de manutenção: a escola abre o pedido e a Secretaria acompanha coluna a coluna até concluir. Dados fictícios.' },
      { src: 'assets/img/paideia-paineis@2x.webp?v=5', thumb: 'assets/img/paideia-paineis.webp?v=5', label: 'Uso', cap: 'Uso da plataforma: quem entrou, o que foi lançado e onde a equipe precisa de apoio. Dados fictícios.' },
      { src: 'assets/img/paideia-jornada@2x.webp?v=5', thumb: 'assets/img/paideia-jornada.webp?v=5', label: 'Jornada', cap: 'A jornada do aluno: XP, níveis e conquistas pelo que ele faz na escola. Dados fictícios.' },
      { src: 'assets/img/paideia-loja@2x.webp?v=5', thumb: 'assets/img/paideia-loja.webp?v=5', label: 'Loja', cap: 'Loja da Ágora: as dracmas ganhas viram avatares, molduras e placas de nome. Dados fictícios.' },
      { src: 'assets/img/paideia-fecha@2x.webp?v=5', thumb: 'assets/img/paideia-fecha.webp?v=5', label: 'Fechamento', cap: 'Fechamento do rendimento: seis passos, das notas lançadas à situação final publicada. Dados fictícios.' },
      { src: 'assets/img/paideia-arcade@2x.webp?v=5', thumb: 'assets/img/paideia-arcade.webp?v=5', label: 'Jogos', cap: 'Jogos do dia: desafios rápidos de raciocínio e vocabulário. Dados fictícios.' },
      { src: 'assets/img/paideia-modulos@2x.webp?v=5', thumb: 'assets/img/paideia-modulos.webp?v=5', label: 'Módulos', cap: 'Mapa dos módulos: todo o sistema em uma página, com o que cada perfil pode abrir. Dados fictícios.' },
      { src: 'assets/img/paideia-escolas@2x.webp?v=5', thumb: 'assets/img/paideia-escolas.webp?v=5', label: 'Escolas', cap: 'Escolas da rede: cadastro, contatos e situação de cada unidade. Dados fictícios.' },
      { src: 'assets/img/paideia-turmas@2x.webp?v=5', thumb: 'assets/img/paideia-turmas.webp?v=5', label: 'Turmas', cap: 'Turmas: lotação, professores, diário e horário a um toque. Dados fictícios.' },
      { src: 'assets/img/paideia-vagas@2x.webp?v=5', thumb: 'assets/img/paideia-vagas.webp?v=5', label: 'Vagas', cap: 'Vagas escolares: a capacidade e a fila de cada turma. Dados fictícios.' },
      { src: 'assets/img/paideia-rematriculas@2x.webp?v=5', thumb: 'assets/img/paideia-rematriculas.webp?v=5', label: 'Rematrículas', cap: 'Rematrículas: quem respondeu e quem falta, por escola. Dados fictícios.' },
      { src: 'assets/img/paideia-ponto@2x.webp?v=5', thumb: 'assets/img/paideia-ponto.webp?v=5', label: 'Ponto', cap: 'Ponto do servidor: a folha do mês com jornada, faltas e abonos. Dados fictícios.' },
      { src: 'assets/img/paideia-protocolo@2x.webp?v=5', thumb: 'assets/img/paideia-protocolo.webp?v=5', label: 'Protocolo', cap: 'Protocolo da Secretaria: ofícios e requerimentos com situação e prazo. Dados fictícios.' },
      { src: 'assets/img/paideia-planejador@2x.webp?v=5', thumb: 'assets/img/paideia-planejador.webp?v=5', label: 'Planejador', cap: 'Planejador da rede: cada ação com responsável, prazo e andamento. Dados fictícios.' },
      { src: 'assets/img/paideia-mensagens@2x.webp?v=5', thumb: 'assets/img/paideia-mensagens.webp?v=5', label: 'Mensagens', cap: 'Mensagens: conversas entre equipe, alunos e famílias. Dados fictícios.' },
      { src: 'assets/img/paideia-cardapios@2x.webp?v=5', thumb: 'assets/img/paideia-cardapios.webp?v=5', label: 'Cardápios', cap: 'Cardápios: a semana da alimentação escolar em colunas. Dados fictícios.' },
      { src: 'assets/img/paideia-transporte@2x.webp?v=5', thumb: 'assets/img/paideia-transporte.webp?v=5', label: 'Transporte', cap: 'Transporte escolar: rotas, veículos, motoristas e alunos por rota. Dados fictícios.' },
    ],
    nous: [
      { src: 'assets/img/nous-conversa.webp', label: 'Conversa', cap: 'Conversa com a Nous: passo a passo, link para a tela e os artigos usados na resposta. Dados fictícios.' },
      { src: 'assets/img/nous-base.webp', label: 'Base de conhecimento', cap: 'Base de conhecimento: artigos por categoria e situação, com quem pode ver cada um. Dados fictícios.' },
      { src: 'assets/img/nous-ajuda.webp', label: 'Ajuda', cap: 'Ajuda: a mesma base aberta a todos os usuários, com busca e categorias. Dados fictícios.' },
    ],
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
    paideia: { kicker: 'Projeto 1 · meu maior projeto', title: 'Paideia · plataforma de gestão escolar' },
    hub: { kicker: 'Projeto 2 · em uso real', title: 'Hub interno de suporte' },
    bi: { kicker: 'Projeto 3 · painel desenhado no Figma', title: 'BI · uso do AVA pelos professores' },
    poiesis: { kicker: 'Projeto 4 · produto próprio', title: 'Poiesis · gestão de pequenos negócios' },
    pedidos: { kicker: 'Projeto 5 · ligado ao Poiesis', title: 'Site de pedidos' },
  };
  let vwOpener = null;
  function openViewer(alvo, opener) {
    const painel = alvo === 'painel', key = painel ? 'pedidos' : alvo; // o painel abre dentro do projeto do site de pedidos
    const tpl = document.getElementById('tpl-' + key);
    if (!tpl) return;
    vwOpener = opener || document.activeElement;
    vwKicker.textContent = META[key].kicker;
    vwTitle.textContent = META[key].title;
    viewer.classList.toggle('vw-app', key === 'bi' || key === 'pedidos');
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
      try { fr.contentWindow.location.replace(new URL(b.dataset.vw, location.href)); } catch (_) { fr.src = b.dataset.vw; }
      const cheia = $('.vw-actions a', vwBody);
      if (cheia) cheia.href = b.dataset.vw;
    };
    sw.forEach(b => b.addEventListener('click', () => troca(b)));
    if (sw.length) troca(sw[painel ? 1 : 0]); else if (fr) fr.src = fr.dataset.src;
    cardVideos.forEach(v => v.pause());
    viewer.showModal();
    pvV.pause();
    syncLive();
    document.body.classList.add('lock');
    const v = $('video', vwBody);
    if (v) { v.muted = true; const pr = v.play(); if (pr) pr.catch(() => {}); }
  }
  viewer.addEventListener('click', e => { if (e.target === viewer || e.target.closest('[data-close]')) viewer.close(); });
  viewer.addEventListener('close', () => {
    $$('video', vwBody).forEach(v => { v.pause(); v.removeAttribute('src'); });
    vwBody.replaceChildren();
    document.body.classList.remove('lock');
    cardVideos.forEach(v => { if (v._vis && !RM) { const pr = v.play(); if (pr) pr.catch(() => {}); } });
    syncLive();
    if (vwOpener && vwOpener.focus) vwOpener.focus({ preventScroll: true });
  });
  $$('[data-open]').forEach(b => { if (!b.classList.contains('pj-card')) b.addEventListener('click', () => openViewer(b.dataset.open, b)); });

  /* ---------- Paideia: vídeos por tema ---------- */
  const pvV = $('#pvVideo'), pvB = $$('#pvList button');
  let pvVis = false, pvMao = false;   // pvMao: a pessoa pausou, então não volta a tocar sozinho
  const pvToca = () => { const pr = pvV.play(); if (pr) pr.catch(() => {}); };
  function pvTroca(b, tocar) {
    pvB.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); $('.pv-p', x).style.transform = 'scaleX(0)'; });
    pvV.poster = `assets/img/poster-paideia-${b.dataset.v}.webp?v=5`;
    pvV.src = `assets/video/paideia-${b.dataset.v}.mp4?v=5`;
    $('#pvLeg').innerHTML = $('.pv-t', b).innerHTML;
    const ul = b.closest('ul');
    if (ul.scrollWidth > ul.clientWidth + 4) ul.scrollTo({ left: b.parentElement.offsetLeft - ul.offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' });
    if (tocar) pvToca();
  }
  pvB.forEach(b => b.addEventListener('click', () => {
    pvMao = false; pvTroca(b, true);
    const r = pvV.getBoundingClientRect();   // escolhido lá embaixo: traz o player de volta para a tela
    if (r.top < 90 || r.bottom > vh()) scrollTo({ top: r.top + scrollY - Math.max(100, (vh() - r.height) / 2), behavior: RM ? 'auto' : 'smooth' });
  }));
  pvV.addEventListener('ended', () => { const i = pvB.findIndex(b => b.classList.contains('on')); pvTroca(pvB[(i + 1) % pvB.length], !RM); });
  pvV.addEventListener('timeupdate', () => { const b = pvB.find(x => x.classList.contains('on')); if (b && pvV.duration) $('.pv-p', b).style.transform = `scaleX(${pvV.currentTime / pvV.duration})`; });
  pvV.addEventListener('pause', () => { if (pvVis && !pvV.ended && !viewer.open) pvMao = true; });
  pvV.addEventListener('play', () => { pvMao = false; });
  new IntersectionObserver(es => { pvVis = es[es.length - 1].isIntersecting; if (pvVis && !RM && !pvMao && !viewer.open) pvToca(); else if (!pvVis) pvV.pause(); }, { threshold: .45 }).observe(pvV);

  /* ---------- telas em 3D (deck.js) ---------- */
  const pins = $$('[data-deck]');
  document.addEventListener('ampliar', e => openLB(GAL[e.detail.gal], e.detail.i, e.detail.el));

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
  const lkApp = $$('.lk-list li', lk), lkSite = $$('.lk-menu li', lk);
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
  $('#lkSave').addEventListener('click', () => {
    LK.touched = true; lkSync();
    if (innerWidth <= 900) scrollTo({ top: $('.lk-path', lk).getBoundingClientRect().top + scrollY - 88, behavior: RM ? 'auto' : 'smooth' }); // mostra o preço chegando ao site
  });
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
  }), { threshold: innerWidth <= 900 ? .25 : .6 });
  lkIO.observe(lk);

  /* ---------- pedido do site → comanda impressa: demonstração ---------- */
  const im = $('#im'), imMsg = $('#imMsg'), imNodes = $$('#imPath li'), imOn = $('#imOn'), imRe = $('#imRe'), imPaper = $('#imPaper'), imSend = $('#imSend');
  const IM = { itens: [['Coxinha', 750, 2], ['Esfiha de carne', 600, 1], ['Suco natural', 1000, 2]], frete: 500, num: 128, cod: 'A7K2', run: 0, fila: null, tocou: false };
  const imTotal = l => l.reduce((t, x) => t + x[1] * x[2], IM.frete);
  function imPedido() {
    $$('#imList li').forEach((li, i) => {
      const [, c, n] = IM.itens[i];
      $('output', li).textContent = n; $('div span', li).textContent = brl(c); $('button', li).disabled = !n;
    });
    const vazio = !IM.itens.some(x => x[2]);
    $('#imTot').textContent = vazio ? brl(0) : brl(imTotal(IM.itens));
    imSend.disabled = vazio;
  }
  function imRecibo(p) {
    const agora = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
    imPaper.innerHTML = `<p class="rc-faixa">PEDIDO DO SITE</p><p class="rc-loja">Sua Loja</p><hr><p class="rc-num">Comanda #${p.num}</p><p class="rc-c">${agora}</p><p class="rc-c">Cliente</p><p class="rc-cli">Marina</p><hr>`
      + p.itens.map(([n, c, q]) => `<div class="rc-it"><b>${q}x</b><div><strong>${n}</strong><span><i>${q > 1 ? brl(c) + ' cada' : ''}</i>${brl(c * q)}</span></div></div>`).join('')
      + `<div class="rc-kv"><span>Frete</span><span>${brl(IM.frete)}</span></div><hr><div class="rc-kv rc-tot"><span>TOTAL</span><span>${brl(imTotal(p.itens))}</span></div><hr><p>Entrega: Rua das Acácias, Centro</p><p>Pagamento: Pix</p><p>Pedido do site ${p.cod}</p><hr><p class="rc-cli">Pague com Pix</p><img src="assets/img/qr-exemplo.svg" alt="QR Code de exemplo, sem cobrança" width="112" height="112">`;
  }
  function imStep(n, msg) {
    imNodes.forEach((li, i) => { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n); });
    imMsg.textContent = msg;
  }
  async function imImprime(p, ok) {
    IM.fila = null; imRe.hidden = true;
    imStep(3, `Imprimindo a comanda #${p.num}.`);
    imRecibo(p);
    imPaper.classList.remove('sai'); void imPaper.offsetWidth; imPaper.classList.add('sai');
    if (IM.tocou && innerWidth <= 900) $('.im-out').scrollIntoView({ block: 'end', behavior: RM ? 'auto' : 'smooth' }); // no celular a impressora fica abaixo
    await lkPause(2700); if (!ok()) return;
    imStep(4, `Comanda #${p.num} impressa. Ninguém precisou digitar.`);
  }
  async function imEnvia() {
    const id = ++IM.run, ok = () => id === IM.run;
    const p = { num: IM.num++, cod: IM.cod, itens: IM.itens.filter(x => x[2]).map(x => [...x]) };
    IM.cod = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
    IM.fila = null; imRe.hidden = true; imPaper.classList.remove('sai');
    imStep(0, 'Pedido enviado. O WhatsApp abre com a mesma mensagem.');
    await lkPause(1100); if (!ok()) return;
    imStep(1, 'O banco conferiu o pedido e colocou na fila.');
    await lkPause(1100); if (!ok()) return;
    imStep(2, `O app buscou o pedido e abriu a comanda #${p.num}.`);
    await lkPause(1100); if (!ok()) return;
    if (!imOn.checked) { IM.fila = p; imStep(2, `A comanda #${p.num} está aberta no app, mas a impressora está desligada. O celular avisa.`); return; }
    await imImprime(p, ok);
  }
  $$('#imList li').forEach((li, i) => $$('button', li).forEach(b => b.addEventListener('click', () => { IM.tocou = true; IM.itens[i][2] = clamp(IM.itens[i][2] + +b.dataset.d, 0, 20); imPedido(); })));
  imSend.addEventListener('click', () => {
    IM.tocou = true; imEnvia();
    if (innerWidth <= 900) scrollTo({ top: $('.lk-path', im).getBoundingClientRect().top + scrollY - 88, behavior: RM ? 'auto' : 'smooth' });
  });
  imOn.addEventListener('change', () => {
    IM.tocou = true;
    imOn.parentElement.lastElementChild.textContent = imOn.checked ? 'Ligada' : 'Desligada';
    if (!IM.fila) return;
    imRe.hidden = !imOn.checked;
    if (imOn.checked) imMsg.textContent = `Impressora ligada. A comanda #${IM.fila.num} pode ser impressa pelo app.`;
  });
  imRe.addEventListener('click', () => { const id = ++IM.run; if (IM.fila) imImprime(IM.fila, () => id === IM.run); });
  imPedido();
  imRecibo({ num: IM.num, cod: IM.cod, itens: IM.itens });
  if (RM) imEnvia(); // sem animação: já mostra a comanda impressa
  else { // imprime um pedido sozinha na primeira vez que aparece
    const imIO = new IntersectionObserver(es => es.forEach(async e => {
      if (!e.isIntersecting) return;
      imIO.disconnect();
      await lkPause(900);
      if (!IM.tocou) imEnvia();
    }), { threshold: innerWidth <= 900 ? .25 : .5 });
    imIO.observe(im);
  }

  /* ---------- Nous: o caminho da resposta ---------- */
  const nx = $('#nx'), nxMsgs = $('#nxMsgs'), nxMsg = $('#nxMsg'), nxNodes = $$('#nxPath li'), nxB = $$('#nxQ button');
  const NX = { run: 0, tocou: false, casos: [
    { p: 'Como faço a chamada?', passos: ['É dúvida de uso do Paideia: pode seguir.', 'Encontrou 2 artigos publicados que esta pessoa pode ver.', 'Não há dado pessoal na pergunta.', 'Resposta escrita só com os 2 artigos, que aparecem como fonte.'],
      r: '<ol><li>Abra o <b>Diário de Classe</b> da turma.</li><li>Marque só quem faltou.</li><li>Clique em <b>Gravar chamada</b>.</li><li>Confira as habilidades da BNCC e clique em <b>Registrar aula</b>.</li></ol>', f: ['Fazer a chamada e registrar a aula', 'Fazer a chamada do AEE'] },
    { p: 'Como analiso a inscrição do CPF 000.000.000-00?', passos: ['É dúvida de uso do Paideia: pode seguir.', 'Encontrou o artigo sobre as inscrições recebidas.', 'O Google recebe: “Como analiso a inscrição do CPF [documento]?”', 'O Google recebeu “CPF [documento]” no lugar do número. Resposta escrita só com o artigo.'],
      r: '<ol><li>Abra a inscrição em <b>Inscrições recebidas</b>.</li><li>Passe de <b>Recebida</b> para <b>Em análise</b> e depois <b>Deferida</b>.</li><li>Use <b>Matricular</b> para escolher a turma.</li></ol>', f: ['Analisar as inscrições recebidas'] },
    { p: 'Escreva uma redação sobre o meio ambiente', fora: true, passos: ['Não é sobre o Paideia: a Nous para aqui e o Google nem é chamado.'],
      r: 'Só respondo dúvidas sobre o uso do Paideia, com o que está na base de conhecimento. Não achei isso por aqui e registrei a pergunta para a equipe.' },
  ] };
  const nxResp = c => `<div class="nx-m">${c.r}${c.f ? `<span class="nx-go">Abrir a tela →</span><div class="nx-f"><small>Artigos usados</small>${c.f.map(x => `<span>${x}</span>`).join('')}</div>` : ''}</div>`;
  function nxStep(n, msg, fora) {
    nxNodes.forEach((li, i) => { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n); li.classList.toggle('nao', !!fora && i === 0); li.classList.toggle('pula', !!fora && i > 0); });
    nxMsg.textContent = msg;
  }
  async function nxToca(k) {
    const id = ++NX.run, c = NX.casos[k], ok = () => id === NX.run;
    nxB.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); });
    const eu = `<div class="nx-m eu">${c.p}</div>`;
    nxMsgs.innerHTML = eu + '<div class="nx-m nx-dig" aria-hidden="true"><i></i><i></i><i></i></div>';
    for (let i = 0; i < c.passos.length; i++) { nxStep(i, c.passos[i], c.fora); await lkPause(c.fora ? 900 : 1250); if (!ok()) return; }
    if (!c.fora) nxStep(4, c.passos[3]);
    nxMsgs.innerHTML = eu + nxResp(c);
  }
  nxB.forEach((b, i) => b.addEventListener('click', () => { NX.tocou = true; nxToca(i); }));
  $$('[data-nous]').forEach(b => b.addEventListener('click', () => openLB(GAL.nous, +b.dataset.nous, b)));
  nxMsgs.innerHTML = `<div class="nx-m eu">${NX.casos[0].p}</div>` + nxResp(NX.casos[0]);
  nxStep(4, NX.casos[0].passos[3]); nxB[0].classList.add('on');
  if (RM) $$('.nx-av img').forEach(i => { i.src = i.dataset.parada; }); // sem animação: o logo fica parado
  if (!RM) { // refaz o caminho sozinha na primeira vez que aparece
    const nxIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      nxIO.disconnect();
      if (!NX.tocou) nxToca(0);
    }), { threshold: innerWidth <= 900 ? .25 : .5 });
    nxIO.observe(nx);
  }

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
    ['po', 'Pedido do site sai impresso', 'O app busca o pedido, reconhece os produtos do catálogo, abre a comanda e imprime na térmica, mesmo com o app fechado.', 'A cada 15 segundos'],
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
    const items = mqRun.querySelectorAll("span"), n = TOOLS.length; // svg não tem offsetLeft
    MQ.w = items[n] ? items[n].offsetLeft - items[0].offsetLeft : 0;
  }
  function mqFrame(dt) {
    if (!MQ.w) return;
    if (RM) { MQ.x -= dt * .03; if (MQ.x <= -MQ.w) MQ.x += MQ.w; mqRun.style.transform = `translate3d(${MQ.x.toFixed(1)}px,0,0)`; return; } // movimento reduzido: só passa devagar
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
    const inPin = !RM && innerWidth > 900 && pins.some(s => { const r = s.getBoundingClientRect(); return r.top <= 1 && r.bottom >= vh() - 1; });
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
    requestAnimationFrame(loop);
  }
  addEventListener('scroll', onScrollUI, { passive: true });
  addEventListener('resize', () => { moveInd(curLink); mqMeasure(); LIVE.forEach(o => o.scale()); }, { passive: true });
  const start = () => { moveInd(curLink); mqMeasure(); measureHalf(); onScrollUI(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  start();
  requestAnimationFrame(loop);
})();
