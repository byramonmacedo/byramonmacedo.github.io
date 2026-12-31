/* Site de pedidos · demonstração. Loja, produtos, preços e endereços fictícios. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const IC = {"store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /> <path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /> <path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />","search":"<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />","send":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />","drum":"<path d=\"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23\" /> <path d=\"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59\" />","pizza":"<path d=\"m12 14-1 1\" /> <path d=\"m13.75 18.25-1.25 1.42\" /> <path d=\"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12\" /> <path d=\"M18.8 9.3a1 1 0 0 0 2.1 7.7\" /> <path d=\"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z\" />","croi":"<path d=\"M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487\" /> <path d=\"M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132\" /> <path d=\"M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42\" /> <path d=\"M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14\" /> <path d=\"M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676\" />","sand":"<path d=\"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777\" /> <path d=\"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25\" /> <path d=\"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9\" /> <path d=\"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\" /> <rect width=\"20\" height=\"4\" x=\"2\" y=\"11\" rx=\"1\" />","wrap":"<path d=\"M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25\" /> <path d=\"M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2\" /> <path d=\"M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2\" /> <path d=\"m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\" />","cake":"<path d=\"M16 13H3\" /> <path d=\"M16 17H3\" /> <path d=\"m7.2 7.9-3.388 2.5A2 2 0 0 0 3 12.01V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8.654c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L10.4 5.6\" /> <circle cx=\"9\" cy=\"7\" r=\"2\" />","cookie":"<path d=\"M11 17h.01\" /> <path d=\"M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2\" /> <path d=\"M12 12h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M16 3h.01\" /> <path d=\"M21 4h.01\" /> <path d=\"M21 8h.01\" /> <path d=\"M7 14h.01\" /> <path d=\"M9 8h.01\" />","cup":"<path d=\"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8\" /> <path d=\"M5 8h14\" /> <path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\" /> <path d=\"m12 8 1-6h2\" />","coffee":"<path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" />","juice":"<path d=\"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z\" /> <path d=\"M19.65 15.66A8 8 0 0 1 8.35 4.34\" /> <path d=\"m14 10-5.5 5.5\" /> <path d=\"M14 17.85V10H6.15\" />","combo":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\" />","box":"<path d=\"M12 22v-9\" /> <path d=\"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.66 1.66 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z\" /> <path d=\"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13\" /> <path d=\"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.64 1.64 0 0 0 1.63 0z\" />","salad":"<path d=\"M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4\" /> <path d=\"M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z\" /> <path d=\"M7 21h10\" /> <path d=\"M9.85 6.907A3.5 3.5 0 0 0 5.05 12\" />"};
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const DEMO = new URLSearchParams(location.search).has('demo'), FOTO = new URLSearchParams(location.search).has('foto');

  // [categoria, nome, descrição, preço em centavos, ícone, fundo, cor]
  const MENU = [
    ['Salgados', 'Coxinha', 'Massa de batata e frango desfiado', 750, 'drum', '#fdeccb', '#a35a00'],
    ['Salgados', 'Esfiha de carne', 'Massa macia, assada na hora', 600, 'pizza', '#fbded8', '#b3291f'],
    ['Salgados', 'Croissant de queijo', 'Folhado, servido quente', 900, 'croi', '#fdeccb', '#a35a00'],
    ['Lanches', 'Sanduíche da casa', 'Frango, queijo e salada no pão artesanal', 2200, 'sand', '#e4f3dc', '#3d7a24'],
    ['Lanches', 'Hambúrguer', 'Carne, queijo e molho da casa', 1900, 'wrap', '#fbded8', '#b3291f'],
    ['Lanches', 'Salada completa', 'Folhas, grãos e legumes', 1800, 'salad', '#e4f3dc', '#3d7a24'],
    ['Doces', 'Torta de limão', 'Fatia generosa', 1200, 'cake', '#fdeccb', '#a35a00'],
    ['Doces', 'Cookie', 'Com gotas de chocolate', 800, 'cookie', '#f1e2d4', '#7a4a22'],
    ['Bebidas', 'Suco natural', 'Laranja, 400 ml', 1000, 'juice', '#fdeccb', '#c46a00'],
    ['Bebidas', 'Refrigerante', 'Copo de 400 ml', 650, 'cup', '#dfeaf8', '#28579b'],
    ['Bebidas', 'Café', 'Coado na hora', 500, 'coffee', '#f1e2d4', '#7a4a22'],
    ['Combos', 'Combo da tarde', '4 coxinhas e 2 sucos', 4400, 'combo', '#fbded8', '#b3291f'],
    ['Combos', 'Combo lanche', 'Sanduíche, refrigerante e cookie', 3400, 'box', '#e4f3dc', '#3d7a24'],
  ].map(([cat, name, desc, price, ic, bg, fg], id) => ({ id, cat, name, desc, price, ic, bg, fg }));
  const CATS = ['Todos', ...new Set(MENU.map(p => p.cat))];
  const RUAS = { '10000001': 'Rua das Acácias, Centro', '10000002': 'Avenida do Lago, Jardim Norte' };
  // O que o dono define no painel. No cartão automático, tudo segue normal.
  const NORMAL = { dias: {}, disp: {}, frete: { pix: 500, volta: 800 } };
  let loja = DEMO ? NORMAL : Loja.ler();

  const S = { cat: 'Todos', q: '', cart: new Map(), mode: 'retirar', pay: 'Pix', fee: 0, addr: '' };
  $('#logo').innerHTML = icon('store');
  $('#icSearch').innerHTML = icon('search');
  $('#send').innerHTML = icon('send') + 'Enviar pedido no WhatsApp';

  const qty = id => S.cart.get(id) || 0;
  const items = () => [...S.cart].map(([id, n]) => ({ ...MENU[id], n }));
  const subtotal = () => items().reduce((t, i) => t + i.n * i.price, 0);
  const stepper = p => `<div class="qt"><button type="button" data-d="-1" data-id="${p.id}" aria-label="Tirar um ${p.name}">−</button><span>${qty(p.id)}</span><button type="button" data-d="1" data-id="${p.id}" aria-label="Mais um ${p.name}">+</button></div>`;

  const frete = () => S.pay === 'Pix' ? loja.frete.pix : loja.frete.volta;
  const taxa = () => S.fee === null ? null : S.addr ? frete() : 0;
  const nomeDia = d => d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
  const hj = () => loja.dias[Loja.iso(Loja.hoje())]; // o pedido é sempre para hoje
  function renderDias() {
    const h = Loja.hoje(), e = hj(), bt = $('[data-m=entrega]');
    bt.disabled = !!e && e.s === 'sem_entrega';
    if (bt.disabled && S.mode === 'entrega') setMode('retirar');
    $('#send').disabled = !!e && e.s === 'fechado';
    const l = Array.from({ length: 14 }, (_, i) => Loja.addDays(h, i + 1)).map(d => [d, loja.dias[Loja.iso(d)]]).filter(x => x[1]);
    const mot = x => x.m ? ` (${x.m})` : '', t = [];
    if (e) t.push(e.s === 'fechado' ? `Fechado hoje${mot(e)}. Dá para olhar o cardápio à vontade.` : `Hoje sem entrega, só retirada${mot(e)}.`);
    const p = l.find(x => !e || x[1].s !== e.s || x[1].m !== e.m);
    if (p) t.push(`${nomeDia(p[0]).replace(/^./, c => c.toUpperCase())}: ${p[1].s === 'fechado' ? 'fechado' : 'sem entrega'}${mot(p[1])}.`);
    $('#aviso').hidden = !t.length; $('#aviso').textContent = t.join(' ');
  }
  function renderMenu() {
    $('#chips').innerHTML = CATS.map(c => `<button type="button" data-c="${c}" class="${c === S.cat ? 'on' : ''}" aria-pressed="${c === S.cat}">${c}</button>`).join('');
    const list = MENU.filter(p => (S.cat === 'Todos' || p.cat === S.cat) && norm(p.name + ' ' + p.desc).includes(norm(S.q)));
    const cats = [...new Set(list.map(p => p.cat))];
    $('#list').innerHTML = cats.map(c => `<h2>${c}</h2><div class="grid">${list.filter(p => p.cat === c).map(p => `<article class="p ${qty(p.id) ? 'in' : ''} ${loja.disp[p.id] === 'indisponivel' ? 'out' : ''}"><div class="pic" style="background:${p.bg};color:${p.fg}">${icon(p.ic)}</div><div class="pb"><h3>${p.name}</h3><p>${p.desc}</p>${loja.disp[p.id] === 'sob_encomenda' ? '<span class="sob">Sob encomenda</span>' : ''}<div class="pf"><b>${brl(p.price)}</b>${loja.disp[p.id] === 'indisponivel' ? '<span class="off">Indisponível</span>' : qty(p.id) ? stepper(p) : `<button type="button" class="add" data-d="1" data-id="${p.id}" aria-label="Adicionar ${p.name}">Adicionar</button>`}</div></div></article>`).join('')}</div>`).join('') || '<p class="none">Nenhum item encontrado.</p>';
  }
  function renderCart() {
    const l = items(), n = l.reduce((t, i) => t + i.n, 0);
    $('#count').textContent = n === 1 ? '1 item' : n + ' itens';
    $('#cart').innerHTML = l.map(i => `<li><div>${i.name}<small>${brl(i.price * i.n)}</small></div>${stepper(i)}</li>`).join('') || '<li class="empty">Escolha os itens do cardápio para montar o pedido.</li>';
    $('#sub').textContent = brl(subtotal());
    $('#fee').textContent = S.mode === 'retirar' ? 'Retirada' : taxa() === null ? 'A combinar' : S.addr ? brl(taxa()) : 'Informe o CEP';
    $('#tot').textContent = brl(subtotal() + (S.mode === 'entrega' ? taxa() || 0 : 0));
    $('#porque').textContent = S.mode !== 'entrega' || S.fee === null ? '' : S.pay === 'Pix' ? `No Pix o pagamento é antes, então o entregador só vai: frete de ${brl(frete())}.` : `No ${S.pay.toLowerCase()} o entregador leva o pedido e volta com o pagamento: frete de ${brl(frete())}.`;
    const fab = $('#fab');
    fab.hidden = DEMO || !n || innerWidth > 820 || pedidoNaTela;
    fab.textContent = `Ver pedido · ${$('#tot').textContent}`;
  }
  let pedidoNaTela = false; // com o pedido à vista, o botão que leva até ele some para não cobrir o formulário
  new IntersectionObserver(es => { pedidoNaTela = es[es.length - 1].isIntersecting; renderCart(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('#order'));
  const render = () => { renderDias(); renderMenu(); renderCart(); };
  function atualizar() { // o painel mudou: item indisponível sai do carrinho
    if (DEMO) return;
    loja = Loja.ler();
    [...S.cart.keys()].forEach(id => { if (loja.disp[id] === 'indisponivel') S.cart.delete(id); });
    render();
  }
  function change(id, d) {
    const n = qty(id) + d;
    if (n > 0) S.cart.set(id, n); else S.cart.delete(id);
    $('#err').textContent = '';
    render();
  }
  function setMode(m) {
    S.mode = m;
    $$('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m); });
    $('#addr').hidden = m !== 'entrega';
    renderCart();
  }
  function setPay(p) {
    S.pay = p;
    $$('[data-p]').forEach(b => { b.classList.toggle('on', b.dataset.p === p); b.setAttribute('aria-pressed', b.dataset.p === p); });
    if (S.addr) setCep(); else renderCart();
  }
  function setCep() {
    const v = $('#cep').value.replace(/\D/g, '').slice(0, 8);
    $('#cep').value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
    if (v.length < 8) { S.fee = 0; S.addr = ''; } else {
      const f = RUAS[v];
      S.fee = f ? 0 : null;
      S.addr = f ? f : 'CEP ' + $('#cep').value;
      $('#addrOut').textContent = f ? `${f} · frete ${brl(frete())}` : 'Fora da área de entrega: frete a combinar com a loja.';
    }
    renderCart();
  }
  const message = () => {
    const l = items(), fee = S.mode === 'entrega' ? taxa() : 0;
    return ['Pedido pelo site · Cód. A7K2', `Cliente: ${$('#name').value.trim()}`, '', ...l.map(i => `${i.n}x ${i.name} · ${brl(i.price * i.n)}${loja.disp[i.id] === 'sob_encomenda' ? ' (sob encomenda)' : ''}`), '',
      S.mode === 'retirar' ? 'Retirada na loja' : `Entrega: ${S.addr} (${fee === null ? 'frete a combinar' : 'frete ' + brl(fee)})`, `Pagamento: ${S.pay}`, `Total: ${brl(subtotal() + (fee || 0))}`].join('\n');
  };
  let tImp = [];
  function comanda(ja) { // o app busca o pedido, abre a comanda e imprime
    tImp.forEach(clearTimeout); tImp = [];
    const fee = S.mode === 'entrega' ? taxa() || 0 : 0, c = $('#com');
    c.innerHTML = `<p class="fx">PEDIDO DO SITE</p><h3>Sua Loja</h3><hr><h3>Comanda #128</h3><p class="ce">Cliente<br><b></b></p><hr>${items().map(i => `<div class="it"><b>${i.n}x</b><span>${i.name}</span><span>${brl(i.price * i.n)}</span></div>`).join('')}${fee ? `<div class="kv"><span>Frete</span><span>${brl(fee)}</span></div>` : ''}<hr><div class="kv to"><span>TOTAL</span><span>${brl(subtotal() + fee)}</span></div><hr><p>${S.mode === 'retirar' ? 'Retirada na loja' : 'Entrega: ' + S.addr}</p><p>Pagamento: ${S.pay}</p><p>Pedido do site A7K2</p>`;
    $('.ce b', c).textContent = $('#name').value.trim();
    c.hidden = false; c.classList.remove('sai');
    const st = t => { $('#imst').textContent = t; }, sai = () => { c.classList.add('sai'); st('Comanda #128 impressa na loja.'); };
    if (ja) { sai(); return; }
    st('Enviando para o app da loja…');
    tImp.push(setTimeout(() => st('O app abriu a comanda #128. Imprimindo…'), 900), setTimeout(sai, 1700));
  }
  function submit() {
    const err = !DEMO && hj() && hj().s === 'fechado' ? 'A loja está fechada hoje.' : !S.cart.size ? 'Escolha pelo menos um item.' : !$('#name').value.trim() ? 'Escreva seu nome.' : S.mode === 'entrega' && !S.addr ? 'Informe o CEP da entrega.' : '';
    $('#err').textContent = err;
    if (err) return false;
    $('#txt').textContent = message();
    if (!$('#msg').open) { if (DEMO) $('#msg').show(); else $('#msg').showModal(); }
    comanda(FOTO);
    return true;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.id) change(+b.dataset.id, +b.dataset.d);
    else if (b.dataset.c) { S.cat = b.dataset.c; renderMenu(); }
    else if (b.dataset.m) setMode(b.dataset.m);
    else if (b.dataset.p) setPay(b.dataset.p);
  });
  $('#q').addEventListener('input', e => { S.q = e.target.value; renderMenu(); });
  $('#cep').addEventListener('input', setCep);
  addEventListener('storage', e => { if (e.key === Loja.KEY) atualizar(); });
  addEventListener('pageshow', atualizar);
  $('#form').addEventListener('submit', e => { e.preventDefault(); submit(); });
  $('#close').addEventListener('click', () => $('#msg').close());
  $('#fab').addEventListener('click', () => $('#order').scrollIntoView({ behavior: 'smooth' }));
  addEventListener('resize', renderCart, { passive: true });
  render();

  /* demonstração automática no cartão do portfólio */
  if (!DEMO) return;
  document.body.classList.add('demo');
  document.body.style.overflow = 'hidden';
  let playing = false, step = 0, timer;
  const reset = () => { if ($('#msg').open) $('#msg').close(); S.cart.clear(); $('#name').value = ''; $('#cep').value = ''; S.cat = 'Todos'; setCep(); setMode('retirar'); setPay('Pix'); render(); };
  const type = (el, t, i = 1) => { el.value = t.slice(0, i); if (el.id === 'cep') setCep(); if (i < t.length) setTimeout(type, 60, el, t, i + 1); };
  const STEPS = [
    [reset, 1200], [() => change(0, 1), 700], [() => change(0, 1), 800], [() => change(1, 1), 900],
    [() => { S.cat = 'Bebidas'; renderMenu(); }, 900], [() => change(8, 1), 700], [() => change(8, 1), 900],
    [() => type($('#name'), 'Marina'), 1100], [() => setMode('entrega'), 700], [() => type($('#cep'), '10000-001'), 1500],
    [submit, 6500],
  ];
  function run() { if (!playing) return; STEPS[step][0](); timer = setTimeout(run, STEPS[step][1]); step = (step + 1) % STEPS.length; }
  function play(on) { if (on === playing) return; playing = on; clearTimeout(timer); if (on) run(); }
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches && !/Android/i.test(navigator.userAgent)) || FOTO) {
    change(0, 2); change(1, 1); change(8, 2); $('#name').value = 'Marina'; setMode('entrega'); $('#cep').value = '10000001'; setCep();
  } else {
    addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.demo) play(e.data.demo === 'play'); });
    if (window.parent === window) play(true);
  }
})();
